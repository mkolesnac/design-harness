/**
 * The pure half of `md-preview`: its arguments, the repository a README belongs to (for
 * GitHub's renderer to resolve `#123` and `@name` as it does on the repository's page),
 * the page that shows GitHub's rendered HTML as a repository's README box, the captures
 * it plans and the Playwright code `playwright-cli run-code` runs to take them.
 */
import { DEFAULTS } from '../../lib/defaults.mjs';

/** Mermaid, as GitHub draws a ```mermaid block; pinned, loaded by the preview page. */
export const MERMAID = 'https://cdn.jsdelivr.net/npm/mermaid@11.4.1/dist/mermaid.esm.min.mjs';

/** The served path of the vendored GitHub stylesheet. */
export const CSS_PATH = '/__md-preview/github-markdown.css';

export const THEMES = ['light', 'dark'];
export const CAPTURE_KINDS = ['first', 'full'];

/** GitHub's page grounds and the README box's line, by theme. */
export const PAGE = {
  light: { ground: '#ffffff', line: '#d1d9e0', muted: '#59636e' },
  dark: { ground: '#0d1117', line: '#3d444d', muted: '#9198a1' },
};

const splitList = (v) =>
  String(v)
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

/**
 * `<file.md> [--out <dir>] [--serve] [--port N] [--viewports WxH,…] [--themes light,dark]
 * [--kinds first,full] [--open-folds] [--session NAME]`. Returns the options, or `{ error }`.
 */
export function parseArgs(argv) {
  const opts = {
    file: null,
    out: null,
    serve: false,
    port: 0,
    viewports: [...DEFAULTS.viewports.readme.default],
    themes: [...THEMES],
    kinds: [...CAPTURE_KINDS],
    session: null,
    openFolds: false,
    help: false,
  };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    const value = () => {
      const v = argv[++i];
      if (v === undefined || v === '') throw new Error(`${a} needs a value`);
      return v;
    };
    try {
      if (a === '--help' || a === '-h') opts.help = true;
      else if (a === '--out') opts.out = value();
      else if (a === '--serve') opts.serve = true;
      else if (a === '--open-folds') opts.openFolds = true;
      else if (a === '--port') {
        opts.port = Number(value());
        if (!Number.isInteger(opts.port) || opts.port < 0 || opts.port > 65535) return { error: '--port takes 0–65535' };
      } else if (a === '--viewports') opts.viewports = splitList(value());
      else if (a === '--themes') opts.themes = splitList(value());
      else if (a === '--kinds') opts.kinds = splitList(value());
      else if (a === '--session') opts.session = value();
      else if (a.startsWith('--')) return { error: `unknown option ${a}` };
      else if (opts.file === null) opts.file = a;
      else return { error: `one Markdown file only (got ${opts.file} and ${a})` };
    } catch (err) {
      return { error: err.message };
    }
  }
  if (opts.help) return opts;
  if (!opts.file) return { error: 'name the Markdown file to show' };
  if (!opts.serve && !opts.out) return { error: 'give --out <dir> for the captures, or --serve to keep the preview open' };
  if (opts.serve && opts.out) return { error: '--serve shows the preview until stopped and captures nothing: give --out or --serve, not both' };
  if (opts.serve && opts.openFolds) return { error: '--open-folds is for captures (--out); the served preview opens a fold at ?folds=open' };
  for (const v of opts.viewports) if (!/^\d{2,5}x\d{2,5}$/.test(v)) return { error: `bad viewport ${v} (WIDTHxHEIGHT)` };
  for (const t of opts.themes) if (!THEMES.includes(t)) return { error: `bad theme ${t} (light or dark)` };
  for (const k of opts.kinds) if (!CAPTURE_KINDS.includes(k)) return { error: `bad kind ${k} (first or full)` };
  if (!opts.viewports.length || !opts.themes.length || !opts.kinds.length) return { error: 'every list needs at least one entry' };
  return opts;
}

/** `owner/repo` of a GitHub remote URL (https or ssh), else null. */
export function githubRepo(remoteUrl) {
  const m = String(remoteUrl ?? '')
    .trim()
    .match(/^(?:https?:\/\/(?:[^@/]+@)?github\.com\/|git@github\.com:|ssh:\/\/git@github\.com\/)([A-Za-z0-9_.-]+)\/([A-Za-z0-9_.-]+?)(?:\.git)?\/?$/);
  return m ? `${m[1]}/${m[2]}` : null;
}

/** The body `gh api markdown --input -` is sent: GitHub-flavoured, in the repository's context where known. */
export function renderRequest(text, repo = null) {
  return JSON.stringify({ text, mode: 'gfm', ...(repo ? { context: repo } : {}) });
}

const escapeHtml = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

/**
 * The preview page: GitHub's rendered `bodyHtml` in a README box as wide as a
 * repository page's README column (`columnWidth`), on GitHub's ground for the reader's
 * colour scheme. `baseHref` is the README's folder as served, so its relative images and
 * links resolve as they do on GitHub. Mermaid blocks are drawn in the page's theme; the
 * body gets `data-md-preview="ready"` once they are (or at once, with none).
 */
export function buildPage(bodyHtml, { title = 'README', columnWidth = DEFAULTS.readme.columnWidth, baseHref = '/' } = {}) {
  const css = `
:root { color-scheme: light dark; }
html, body { margin: 0; background: ${PAGE.light.ground}; }
main { box-sizing: border-box; max-width: ${columnWidth + 2}px; margin: 24px auto; padding: 0 16px; }
.readme { border: 1px solid ${PAGE.light.line}; border-radius: 6px; }
.readme-head { padding: 8px 16px; border-bottom: 1px solid ${PAGE.light.line}; font: 600 14px/20px -apple-system, BlinkMacSystemFont, "Segoe UI", "Noto Sans", Helvetica, Arial, sans-serif; color: ${PAGE.light.muted}; }
.markdown-body { box-sizing: border-box; padding: 32px; }
@media (prefers-color-scheme: dark) {
  html, body { background: ${PAGE.dark.ground}; }
  .readme { border-color: ${PAGE.dark.line}; }
  .readme-head { border-color: ${PAGE.dark.line}; color: ${PAGE.dark.muted}; }
}
@media (max-width: 767px) {
  main { margin: 0; padding: 0; max-width: none; }
  .readme { border-radius: 0; border-left: 0; border-right: 0; }
  .markdown-body { padding: 16px; }
}`;
  const script = `
// ?folds=open opens every fold (<details>), for a capture of what a closed one hides.
if (new URLSearchParams(location.search).get('folds') === 'open') for (const d of document.querySelectorAll('details')) d.open = true;
const done = () => { document.body.dataset.mdPreview = 'ready'; };
// GitHub sends a chart as a container its own page fills in (in a repository's context, with
// a loading spinner), as highlighted source, or as a bare block: each is replaced whole.
const blocks = [...new Set([...document.querySelectorAll('[data-type="mermaid"], .highlight-source-mermaid, pre[lang="mermaid"]')]
  .map((el) => el.closest('[data-type="mermaid"]') || el.closest('.highlight-source-mermaid') || el))];
if (!blocks.length) done();
else {
  try {
    const { default: mermaid } = await import(${JSON.stringify(MERMAID)});
    for (const b of blocks) {
      const pre = document.createElement('pre');
      pre.className = 'mermaid';
      const source = b.querySelector('pre') || b;
      pre.textContent = source.textContent;
      b.replaceWith(pre);
    }
    const dark = matchMedia('(prefers-color-scheme: dark)').matches;
    mermaid.initialize({ startOnLoad: false, theme: dark ? 'dark' : 'default' });
    await mermaid.run({ querySelector: 'pre.mermaid' });
  } catch (err) {
    document.body.dataset.mdPreviewError = String(err && err.message || err);
  }
  done();
}`;
  return [
    '<!doctype html>',
    '<html lang="en">',
    '<head>',
    '<meta charset="utf-8">',
    '<meta name="viewport" content="width=device-width, initial-scale=1">',
    `<title>${escapeHtml(title)}</title>`,
    `<base href="${escapeHtml(baseHref)}">`,
    `<link rel="stylesheet" href="${CSS_PATH}">`,
    `<style>${css}\n</style>`,
    '</head>',
    '<body>',
    '<main><div class="readme">',
    `<div class="readme-head">${escapeHtml(title)}</div>`,
    `<article class="markdown-body">\n${bodyHtml}\n</article>`,
    '</div></main>',
    `<script type="module">${script}\n</script>`,
    '</body>',
    '</html>',
    '',
  ].join('\n');
}

/** `<stem>-<width>-<theme>-<kind>.png`: one capture per viewport, theme and kind. */
export function planCaptures({ stem, viewports, themes, kinds, outDir }) {
  const out = [];
  for (const v of viewports) {
    const [width, height] = v.split('x').map(Number);
    for (const theme of themes) for (const kind of kinds) out.push({ viewport: { width, height }, theme, kind, file: `${outDir}/${stem}-${width}-${theme}-${kind}.png` });
  }
  return out;
}

/**
 * The Playwright code that takes the captures: per viewport and theme, emulate the
 * colour scheme before the page loads (Mermaid picks its theme then, and a `<picture>`
 * its dark source) and ask for reduced motion (a moving picture's `<picture>` then
 * shows its still, whole, never whatever frame was playing), wait until the page says it is ready, then take the first screen
 * and the full page. It prints one line per Mermaid failure so the caller can name it.
 */
export function buildRunCode({ url, captures }) {
  const steps = [];
  for (const c of captures) {
    const key = `${c.viewport.width}x${c.viewport.height}|${c.theme}`;
    let s = steps.find((x) => x.key === key);
    if (!s) steps.push((s = { key, viewport: c.viewport, theme: c.theme, files: {} }));
    s.files[c.kind] = c.file;
  }
  return [
    'async page => {',
    `  const steps = ${JSON.stringify(steps)};`,
    '  const problems = [];',
    '  for (const s of steps) {',
    '    await page.setViewportSize(s.viewport);',
    '    await page.emulateMedia({ colorScheme: s.theme, reducedMotion: \'reduce\' });',
    `    await page.goto(${JSON.stringify(url)}, { waitUntil: 'load' });`,
    "    await page.waitForSelector('body[data-md-preview=\"ready\"]', { timeout: 30000 });",
    "    await page.waitForLoadState('networkidle', { timeout: 10000 }).catch(() => {});",
    "    const err = await page.evaluate(() => document.body.dataset.mdPreviewError || '');",
    "    if (err) problems.push(s.theme + ' ' + s.viewport.width + ': mermaid: ' + err);",
    '    if (s.files.first) await page.screenshot({ path: s.files.first });',
    '    if (s.files.full) await page.screenshot({ path: s.files.full, fullPage: true });',
    '  }',
    "  return problems.join('\\n');",
    '}',
    '',
  ].join('\n');
}

/** What a request asks the preview server for: the page, the stylesheet, or a file of the served folder. */
export function routeOf(url) {
  const path = decodeURIComponent(String(url || '/').split('?')[0].split('#')[0]);
  if (path === '/__md-preview/' || path === '/__md-preview' || path === '/__md-preview/index.html') return { kind: 'page' };
  if (path === CSS_PATH) return { kind: 'css' };
  return { kind: 'file', path };
}
