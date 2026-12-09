#!/usr/bin/env node
/**
 * render-mermaid: renders every Mermaid diagram of the given Markdown files in Mermaid's
 * light and dark themes, in a playwright-cli session of its own, and saves one picture per
 * diagram and theme, for a maintainer to look at before a commit (`/commit` step 5;
 * CLAUDE.md → "Writing docs for people"). A maintainer's script, not a `design-harness`
 * tool: the plugin's runs never draw Mermaid.
 *
 *   node plugins/design-harness/tests/render-mermaid.mjs <file.md>... [--out <dir>]
 *
 * Prints one line per diagram (its file, its number, its first line, ok or the error) and
 * the folder of pictures: `<theme>-<n>.png`. Exit 1 when a diagram does not render or the
 * arguments are wrong. Needs `playwright-cli` on PATH and the network: Mermaid is loaded
 * from jsDelivr, pinned to MERMAID below.
 */
import { execFile } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { promisify } from 'node:util';

const MERMAID = 'https://cdn.jsdelivr.net/npm/mermaid@11.4.1/dist/mermaid.min.js';
/** GitHub's own page grounds: a diagram must read on both. */
const THEMES = [
  { name: 'light', mermaid: 'default', ground: '#ffffff' },
  { name: 'dark', mermaid: 'dark', ground: '#0d1117' },
];

/** The Mermaid blocks of a Markdown text, in order. */
export function mermaidBlocks(text) {
  return [...text.matchAll(/^```mermaid\n([\s\S]*?)^```/gm)].map((m) => m[1]);
}

/** The page that renders `blocks` in one theme and leaves `window.RES` as [{ ok, error }]. */
export function renderPage(blocks, theme) {
  return `<!DOCTYPE html><html><body style="margin:0;padding:16px;background:${theme.ground};width:960px">
<div id="out"></div>
<script src="${MERMAID}"></script>
<script>
const blocks = ${JSON.stringify(blocks).replace(/</g, '\\u003c')};
mermaid.initialize({ startOnLoad: false, theme: ${JSON.stringify(theme.mermaid)} });
(async () => {
  const res = [];
  for (let i = 0; i < blocks.length; i++) {
    const d = document.createElement('div');
    d.id = 'd' + i;
    d.style.margin = '0 0 24px';
    document.getElementById('out').appendChild(d);
    try {
      const { svg } = await mermaid.render('m' + i, blocks[i]);
      d.innerHTML = svg;
      d.querySelector('svg').style.maxWidth = '100%';
      res.push({ ok: true });
    } catch (e) {
      res.push({ ok: false, error: String(e && e.message || e) });
    }
  }
  window.RES = res;
})();
</script></body></html>`;
}

const sleep = (ms) => new Promise((ok) => setTimeout(ok, ms));
const run = promisify(execFile);

/** One playwright-cli command, asynchronous so this process's own server keeps answering. */
async function cli(session, ...args) {
  return (await run('playwright-cli', [`-s=${session}`, ...args], { encoding: 'utf8' })).stdout;
}

/** The value an `eval` printed under its "### Result" line. */
function evalResult(out) {
  const lines = out.split('\n');
  const at = lines.findIndex((l) => l.trim() === '### Result');
  if (at < 0) return undefined;
  const end = lines.findIndex((l, i) => i > at && l.startsWith('###'));
  return JSON.parse(lines.slice(at + 1, end < 0 ? undefined : end).join('\n'));
}

function serve(dir) {
  const server = createServer((req, res) => {
    try {
      const body = readFileSync(join(dir, decodeURIComponent(new URL(req.url, 'http://x').pathname).replace(/^\/+/, '')));
      res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
      res.end(body);
    } catch {
      res.writeHead(404);
      res.end();
    }
  });
  return new Promise((ok) => server.listen(0, '127.0.0.1', () => ok(server)));
}

async function main(argv) {
  const files = [];
  let out;
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === '--out') out = argv[++i];
    else files.push(argv[i]);
  }
  if (files.length === 0 || (argv.includes('--out') && !out)) {
    console.error('usage: render-mermaid.mjs <file.md>... [--out <dir>]');
    return 1;
  }
  const blocks = [];
  for (const file of files) {
    mermaidBlocks(readFileSync(file, 'utf8')).forEach((text, n) => blocks.push({ file, n: n + 1, text }));
  }
  if (blocks.length === 0) {
    console.log('No Mermaid diagram in the files given.');
    return 0;
  }
  out = out ? resolve(out) : mkdtempSync(join(tmpdir(), 'render-mermaid-'));
  mkdirSync(out, { recursive: true });
  for (const theme of THEMES) writeFileSync(join(out, `${theme.name}.html`), renderPage(blocks.map((b) => b.text), theme));

  const server = await serve(out);
  const base = `http://localhost:${server.address().port}`;
  const session = `render-mermaid-${process.pid}`;
  const results = {};
  try {
    await cli(session, 'open', `${base}/light.html`);
    await cli(session, 'resize', '1000', '900');
    for (const theme of THEMES) {
      await cli(session, 'goto', `${base}/${theme.name}.html`);
      let res;
      for (let tries = 0; tries < 120 && !res; tries++) {
        res = evalResult(await cli(session, 'eval', '() => window.RES || null'));
        if (!res) await sleep(250);
      }
      if (!res) throw new Error(`the ${theme.name} page did not finish rendering (is the network up?)`);
      results[theme.name] = res;
      for (const [i, r] of res.entries()) {
        if (r.ok) await cli(session, 'screenshot', `#d${i}`, `--filename=${join(out, `${theme.name}-${i + 1}.png`)}`);
      }
    }
  } finally {
    try {
      await cli(session, 'close');
    } catch {
      // already closed
    }
    server.close();
  }

  let failed = 0;
  blocks.forEach((b, i) => {
    const errors = THEMES.map((t) => results[t.name][i]).filter((r) => !r.ok).map((r) => r.error);
    if (errors.length) failed += 1;
    const head = b.text.split('\n')[0].trim();
    console.log(`${i + 1}. ${b.file} diagram ${b.n} (${head}): ${errors.length ? `ERROR ${errors[0]}` : 'ok'}`);
  });
  console.log(`Pictures: ${out}/light-<n>.png and dark-<n>.png`);
  return failed ? 1 : 0;
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  main(process.argv.slice(2)).then(
    (code) => process.exit(code),
    (err) => {
      console.error(`render-mermaid: ${err.message}`);
      process.exit(1);
    },
  );
}
