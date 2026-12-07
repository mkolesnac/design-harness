/**
 * Pure halves of `detect-overlay`: argument parsing, reading the live server's
 * connection line, file names, the Playwright code `playwright-cli run-code`
 * runs, and reading its result back. Tested by `detect-overlay.test.mjs`.
 *
 * The sign-in lines for `--account` come from the surface's login provider and
 * the dev chrome hidden on every page from its framework preset; the CLI passes
 * both in.
 */
import { createHash } from 'node:crypto';

import { hideCssLines } from '../../lib/browser/devStrip.mjs';
import { INSTANT_SCROLL_CSS, pageStem, pageUrl, parseViewport } from '../mock-shots/mockShotsLib.mjs';

/** Viewports overlaid when neither the run nor the surface names any. */
export const DEFAULT_VIEWPORTS = ['1366x768', '390x844'];
export const DEFAULT_WAIT_MS = 3000;

const RESULT_START = '@@DETECT@@';
const RESULT_END = '@@END@@';

function splitList(value) {
  return value
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
}

/**
 * argv → `{ base, pages, viewports, out, session, waitMs, account, password,
 * workspace }`, or `{ error }`. `--account` (with `--password` and
 * `--workspace`, read by the login provider) signs an account in first, for a
 * route of a product-UI surface. `viewports` is the default when `--viewports`
 * is absent.
 */
export function parseArgs(argv, { viewports = DEFAULT_VIEWPORTS } = {}) {
  const opts = {
    base: null,
    account: null,
    password: null,
    workspace: null,
    pages: [],
    viewports: [...viewports],
    out: null,
    session: `detect-overlay-${process.pid}`, // per process: session names are machine-wide
    waitMs: DEFAULT_WAIT_MS,
  };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    const value = argv[i + 1];
    if (['--base', '--pages', '--viewports', '--out', '--session', '--wait', '--account', '--password', '--workspace'].includes(arg)) {
      if (value === undefined) return { error: `${arg} needs a value` };
      i += 1;
    }
    if (arg === '--base') opts.base = value.replace(/\/+$/, '');
    else if (arg === '--pages') opts.pages = splitList(value);
    else if (arg === '--viewports') opts.viewports = splitList(value);
    else if (arg === '--out') opts.out = value;
    else if (arg === '--session') opts.session = value;
    else if (arg === '--wait') opts.waitMs = Number(value);
    else if (arg === '--account') opts.account = value;
    else if (arg === '--password') opts.password = value;
    else if (arg === '--workspace') opts.workspace = value;
    else return { error: `unknown argument ${arg}` };
  }
  if (opts.account !== null && !opts.account.trim()) return { error: '--account needs the account to sign in' };
  if (opts.workspace !== null && opts.account === null) return { error: '--workspace needs --account' };
  if (!opts.base) return { error: '--base is required (the running site, e.g. http://localhost:4321)' };
  if (!/^https?:\/\//.test(opts.base)) return { error: `--base must be an http(s) URL, got ${opts.base}` };
  if (opts.pages.length === 0) return { error: '--pages is required (paths on that site, e.g. /,/pricing/)' };
  if (!opts.out) return { error: '--out is required (the folder for the overlay screenshots and findings)' };
  const bad = opts.viewports.find((v) => !parseViewport(v));
  if (bad) return { error: `bad viewport ${bad} (expected WIDTHxHEIGHT)` };
  if (!Number.isFinite(opts.waitMs) || opts.waitMs < 0) return { error: '--wait must be a number of milliseconds' };
  return opts;
}

/**
 * `impeccable live-server --background` prints one JSON line,
 * `{"pid":…,"port":…,"token":"…"}`. Returns `{ pid, port }`, or null.
 */
export function parseLiveServerOutput(stdout) {
  for (const line of String(stdout).split('\n')) {
    const trimmed = line.trim();
    if (!trimmed.startsWith('{')) continue;
    try {
      const parsed = JSON.parse(trimmed);
      if (Number.isInteger(parsed.port)) return { pid: parsed.pid ?? null, port: parsed.port };
    } catch {
      // not the connection line
    }
  }
  return null;
}

const MAX_STEM_SUFFIX = 60;
const KEPT_SUFFIX = 40;

/**
 * The page's file stem with its query kept: `/invoices?add=1` →
 * `invoices_add-1`. `pageStem` drops the query, so a run over a page and the
 * same page opened with a parameter (an app overlay such as `?add=1`) would
 * write both screenshots to one file and lose the first. A suffix longer than
 * `MAX_STEM_SUFFIX` (a result link that carries its answers can hold ~900
 * characters of query) becomes its first 40 characters + `_` + 8 hex characters
 * of the full query's sha1, so the file name stays short and two long queries
 * stay apart.
 */
export function overlayStem(page) {
  const query = /\?([^#]*)/.exec(page)?.[1] ?? '';
  const suffix = query.replace(/[=&]+/g, '-').replace(/[^A-Za-z0-9_.-]+/g, '_').replace(/^-+|-+$/g, '');
  if (!suffix) return pageStem(page);
  if (suffix.length <= MAX_STEM_SUFFIX) return `${pageStem(page)}_${suffix}`;
  const hash = createHash('sha1').update(query).digest('hex').slice(0, 8);
  return `${pageStem(page)}_${suffix.slice(0, KEPT_SUFFIX)}_${hash}`;
}

/** File name of one overlay screenshot: `overlay-<stem>-<width>.png`, the query kept in the stem. */
export function overlayName(page, viewport) {
  const vp = typeof viewport === 'string' ? parseViewport(viewport) : viewport;
  return `overlay-${overlayStem(page)}-${vp.width}.png`;
}

/** The key one page × viewport's findings are stored under: `<path>@<width>`. */
export function resultKey(page, viewport) {
  const vp = typeof viewport === 'string' ? parseViewport(viewport) : viewport;
  return `${page}@${vp.width}`;
}

/**
 * The Playwright code `playwright-cli run-code` runs: for every viewport and
 * page, load the page, scroll through it (so anything that plays on entry has
 * played) and back to the top, inject the detector from the live server, wait,
 * save a full-page screenshot of the overlay and keep the `impeccable` console
 * lines. It returns them as one marked JSON string, read by `parseRunResult`.
 */
export function buildRunCode({ base, pages, viewports, out, detectUrl, waitMs, login = '', hideCss = '' }) {
  const jobs = [];
  for (const v of viewports) {
    const vp = parseViewport(v);
    for (const page of pages) {
      jobs.push({
        width: vp.width,
        height: vp.height,
        url: pageUrl(page, { base }),
        key: resultKey(page, vp),
        path: `${out.replace(/\/+$/, '')}/${overlayName(page, vp)}`,
      });
    }
  }
  const signIn = login ? `${login}\n` : '';
  const hide = hideCssLines(hideCss, '    ').join('\n');
  return `async (page) => {
${signIn}  const jobs = ${JSON.stringify(jobs)};
  const results = {};
  const lines = [];
  page.on('console', (m) => { const t = m.text(); if (/impeccable/i.test(t)) lines.push(t); });
  for (const job of jobs) {
    lines.length = 0;
    await page.setViewportSize({ width: job.width, height: job.height });
    await page.goto(job.url, { waitUntil: 'load' });${hide ? `\n${hide}` : ''}
    await page.addStyleTag({ content: ${JSON.stringify(INSTANT_SCROLL_CSS)} });
    await page.evaluate(async () => {
      const step = Math.max(200, Math.floor(window.innerHeight * 0.8));
      for (let y = 0; y < document.documentElement.scrollHeight; y += step) {
        window.scrollTo(0, y);
        await new Promise((r) => setTimeout(r, 120));
      }
      window.scrollTo(0, 0);
    });
    await page.addScriptTag({ url: ${JSON.stringify(detectUrl)} });
    await page.waitForTimeout(${Number(waitMs)});
    await page.screenshot({ path: job.path, fullPage: true });
    // detect.js exposes its findings and its contrast reads on window; the
    // console lines alone carry only a count.
    const read = await page.evaluate(async () => {
      const findings = window.impeccableDetectAsync ? await window.impeccableDetectAsync() : null;
      const contrast = window.impeccableGetLastVisualContrastAnalyses ? window.impeccableGetLastVisualContrastAnalyses() : null;
      return JSON.parse(JSON.stringify({ findings, contrast }));
    }).catch((e) => ({ findings: null, contrast: null, error: String(e && e.message || e) }));
    results[job.key] = { console: [...new Set(lines)], ...read };
  }
  return ${JSON.stringify(RESULT_START)} + JSON.stringify(results) + ${JSON.stringify(RESULT_END)};
}
`;
}

/**
 * `playwright-cli run-code` prints the returned value as a JSON-encoded string
 * under `### Result`. Returns the findings object, or null when the marked
 * result is not in the output.
 */
export function parseRunResult(stdout) {
  const text = String(stdout);
  const at = text.indexOf('### Result');
  const candidates = [];
  if (at !== -1) {
    const line = text.slice(at + '### Result'.length).trimStart().split('\n')[0];
    try {
      const decoded = JSON.parse(line);
      if (typeof decoded === 'string') candidates.push(decoded);
    } catch {
      // fall through to the raw text
    }
  }
  candidates.push(text);
  for (const c of candidates) {
    const start = c.indexOf(RESULT_START);
    const end = c.indexOf(RESULT_END, start + RESULT_START.length);
    if (start === -1 || end === -1) continue;
    try {
      return JSON.parse(c.slice(start + RESULT_START.length, end));
    } catch {
      // try the next candidate
    }
  }
  return null;
}

/**
 * Flattens detect.js's result — elements, each with its findings — into
 * `{ selector, type, severity, advisory, detail }` rows.
 */
export function flattenFindings(findings) {
  if (!Array.isArray(findings)) return [];
  const rows = [];
  for (const el of findings) {
    for (const f of el?.findings || []) {
      rows.push({
        selector: el.selector || el.tagName || '?',
        type: f.type,
        severity: f.severity,
        advisory: Boolean(f.advisory),
        detail: f.detail || '',
      });
    }
  }
  return rows;
}

/** Contrast reads that did not pass: `{ selector, ratio, threshold, status }`. */
export function failingContrast(contrast) {
  if (!Array.isArray(contrast)) return [];
  return contrast
    .filter((c) => c && c.status && c.status !== 'pass')
    .map((c) => ({ selector: c.selector || c.tagName || '?', ratio: c.ratio ?? null, threshold: c.threshold ?? null, status: c.status }));
}

/**
 * One header per page × viewport with its finding count, then each finding
 * (`type · selector · detail`, advisory ones marked) and each contrast read
 * that did not pass, indented.
 */
export function formatFindings(results) {
  const out = [];
  for (const [key, r] of Object.entries(results)) {
    const rows = flattenFindings(r.findings);
    const contrast = failingContrast(r.contrast);
    const note = r.error ? ` · read failed: ${r.error}` : r.findings == null ? ' · detect.js returned nothing' : '';
    out.push(`${key} · ${rows.length} finding(s) · ${contrast.length} contrast read(s) not passing${note}`);
    for (const f of rows) out.push(`    ${f.type}${f.advisory ? ' (advisory)' : ''} · ${f.selector} · ${f.detail}`);
    for (const c of contrast) out.push(`    contrast ${c.status} · ${c.selector} · ${c.ratio ?? '?'} : 1 (needs ${c.threshold ?? '?'})`);
  }
  return out.join('\n');
}
