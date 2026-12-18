#!/usr/bin/env node
/**
 * md-preview — show a Markdown file as GitHub shows it on a repository's page, and
 * capture it in GitHub's light and dark mode.
 *
 *   design-harness md-preview <file.md> --out <dir> [--viewports 1280x800,390x844]
 *                             [--themes light,dark] [--kinds first,full] [--open-folds]
 *                             [--session NAME]
 *   design-harness md-preview <file.md> --serve [--port N]
 *
 * The file is rendered by GitHub itself (`gh api markdown`, GitHub-flavoured, in the
 * context of the repository its `origin` remote names): the text is sent to GitHub, as
 * it is when the file is pushed. The HTML is laid out with GitHub's Markdown styles in a
 * README box as wide as a repository page's README column (`defaults.readme.columnWidth`),
 * on GitHub's ground for the colour scheme, its ```mermaid blocks drawn as GitHub draws
 * them (Mermaid is loaded from jsDelivr). The file's repository is served beside it,
 * so its relative images and links resolve as they do on GitHub, and a `<picture>`
 * shows its dark source in dark mode.
 *
 * --out: captures every viewport (`defaults.viewports.readme` by default) in each
 * theme, the first screen and the full page, as `<dir>/<stem>-<width>-<theme>-<kind>.png`,
 * in a playwright-cli session of its own, and prints each file's path. --open-folds
 * captures every fold (`<details>`) open, as `<stem>-open-<width>-<theme>-<kind>.png`
 * (the served page opens them at `?folds=open`). The captures ask for reduced motion,
 * so a moving picture shows the still its `<picture>` gives for it. --serve: prints
 * the preview's URL and serves until stopped, the file rendered again whenever it has
 * changed: the preview link of a README run's report. In a cloud session someone is there
 * to answer, that address opens nothing for the owner: --serve says so on stderr, and to
 * attach the captures --out makes instead (`lib/handover.mjs`).
 *
 * Exit codes: 0 done (or stopped, with --serve) · 1 bad arguments or no such file ·
 * 2 the port could not be taken · 3 GitHub could not render the file (gh missing or
 * signed out: `design-harness doctor` says which) · 4 a capture failed.
 */
import { spawnSync } from 'node:child_process';
import { mkdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { basename, dirname, extname, join, relative, resolve, sep } from 'node:path';

import { pwAsync as pw } from '../../lib/browser/playwright.mjs';
import { isAttendedCloud, servedNote } from '../../lib/handover.mjs';
import { contentTypeFor, listen, resolveRequest, servedFile } from '../static-server/staticServerLib.mjs';
import { buildPage, buildRunCode, githubRepo, parseArgs, planCaptures, renderRequest, routeOf } from './mdPreviewLib.mjs';

const USAGE =
  'usage: design-harness md-preview <file.md> --out <dir> [--viewports WxH,…] [--themes light,dark] [--kinds first,full] [--open-folds] [--session NAME]\n' +
  '       design-harness md-preview <file.md> --serve [--port N]';

const CSS = readFileSync(new URL('./github-markdown.css', import.meta.url), 'utf8');

function git(args, cwd) {
  const r = spawnSync('git', args, { cwd, encoding: 'utf8' });
  return r.status === 0 ? r.stdout.trim() : null;
}

/** GitHub's HTML for the file's text, or throws with the reason. */
function render(text, repo) {
  const r = spawnSync('gh', ['api', 'markdown', '--input', '-'], { input: renderRequest(text, repo), encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
  if (r.error) throw new Error(`gh could not run (${r.error.message}): install the GitHub CLI and sign in (\`gh auth login\`)`);
  if (r.status !== 0) throw new Error(`gh api markdown failed: ${(r.stderr || r.stdout).trim().split('\n').pop() || `exit ${r.status}`} (signed in? \`gh auth status\`)`);
  return r.stdout;
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  if (opts.error) {
    console.error(`md-preview: ${opts.error}\n${USAGE}`);
    return 1;
  }
  if (opts.help) {
    console.log(USAGE);
    return 0;
  }
  const file = resolve(opts.file);
  try {
    if (!statSync(file).isFile()) throw new Error();
  } catch {
    console.error(`md-preview: no such file: ${file}`);
    return 1;
  }
  // The served folder: the file's repository, so a link or image anywhere in it resolves.
  const root = git(['rev-parse', '--show-toplevel'], dirname(file)) ?? dirname(file);
  const relDir = relative(root, dirname(file)).split(sep).join('/');
  const baseHref = relDir ? `/${relDir}/` : '/';
  const repo = githubRepo(git(['remote', 'get-url', 'origin'], dirname(file)));

  let cache = { mtime: -1, html: '' };
  const page = () => {
    const mtime = statSync(file).mtimeMs;
    if (mtime !== cache.mtime) cache = { mtime, html: buildPage(render(readFileSync(file, 'utf8'), repo), { title: basename(file), baseHref }) };
    return cache.html;
  };
  try {
    page();
  } catch (err) {
    console.error(`md-preview: ${err.message}`);
    return 3;
  }

  const server = createServer((req, res) => {
    const route = routeOf(req.url);
    try {
      if (route.kind === 'page') {
        res.writeHead(200, { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' });
        res.end(page());
      } else if (route.kind === 'css') {
        res.writeHead(200, { 'content-type': 'text/css; charset=utf-8' });
        res.end(CSS);
      } else {
        const r = resolveRequest(root, route.path, { abs: false });
        const served = r.file ? servedFile(r.file) : null;
        if (!served) {
          res.writeHead(r.status ?? 404);
          res.end();
          return;
        }
        res.writeHead(200, { 'content-type': contentTypeFor(served), 'cache-control': 'no-store' });
        res.end(readFileSync(served));
      }
    } catch (err) {
      res.writeHead(500, { 'content-type': 'text/plain; charset=utf-8' });
      res.end(String(err.message));
    }
  });
  let port;
  try {
    port = await listen(server, opts.port);
  } catch (err) {
    console.error(`md-preview: could not listen on port ${opts.port}: ${err.message}`);
    return 2;
  }
  const url = `http://localhost:${port}/__md-preview/`;

  if (opts.serve) {
    console.log(url);
    console.error(`md-preview: showing ${file} as GitHub does; stop with Ctrl-C`);
    if (isAttendedCloud(process.env)) console.error(`md-preview: ${servedNote('to show the owner the file, capture it with --out and attach the captures to your message.')}`);
    await new Promise((stopped) => {
      const stop = () => server.close(() => stopped());
      process.on('SIGINT', stop);
      process.on('SIGTERM', stop);
    });
    return 0;
  }

  const outDir = resolve(opts.out);
  mkdirSync(outDir, { recursive: true });
  const stem = `${basename(file, extname(file)).toLowerCase()}${opts.openFolds ? '-open' : ''}`;
  const captures = planCaptures({ stem, viewports: opts.viewports, themes: opts.themes, kinds: opts.kinds, outDir });
  const session = opts.session ?? `md-preview-${process.pid}`;
  const codeFile = join(outDir, `_md-preview-${process.pid}.js`);
  let code = 0;
  try {
    const opened = await pw(session, ['open', 'about:blank']);
    if (opened.status !== 0) throw new Error(`playwright-cli open failed: ${(opened.stderr || opened.stdout).trim()}`);
    writeFileSync(codeFile, buildRunCode({ url: opts.openFolds ? `${url}?folds=open` : url, captures }));
    const run = await pw(session, ['run-code', `--filename=${codeFile}`]);
    if (run.status !== 0 || /### Error/.test(run.stdout || '')) throw new Error(`the capture failed:\n${run.stdout}${run.stderr}`);
    const problems = (run.stdout.match(/### Result\s*\n([\s\S]*?)(?:\n###|$)/)?.[1] ?? '').replace(/^"|"$/g, '').trim();
    if (problems) console.error(`md-preview: ${problems.replaceAll('\\n', '\n')}`);
    for (const c of captures) console.log(c.file);
  } catch (err) {
    console.error(`md-preview: ${err.message}`);
    code = 4;
  } finally {
    rmSync(codeFile, { force: true });
    await pw(session, ['close']);
    server.close();
  }
  return code;
}

process.exit(await main());
