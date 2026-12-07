/**
 * Pure halves of `measure`: argument parsing, the width sweep, the Playwright
 * code `playwright-cli run-code` runs, reading its result back, and the printed
 * report. Tested by `measure.test.mjs`.
 *
 * The sign-in lines for `--account` come from the surface's login provider
 * (`lib/browser/login.mjs`) and the dev chrome hidden on every page from its
 * framework preset (`lib/browser/devStrip.mjs`); the CLI passes both in.
 */
import { hideCssLines } from '../../lib/browser/devStrip.mjs';
import { injectedCssLines, pageUrl, parseViewport } from '../mock-shots/mockShotsLib.mjs';

/** Viewports measured when neither the run nor the surface names any. */
export const DEFAULT_VIEWPORTS = ['1366x768', '390x844'];
export const DEFAULT_WAIT_MS = 300;
export const DEFAULT_LIMIT = 20;
/** The height every sweep width is measured at; only the width decides overflow. */
export const SWEEP_HEIGHT = 900;
/**
 * How long a sweep waits after resizing a page it has already loaded, for the
 * layout (and any media-query hook) to settle. A sweep loads each page once and
 * resizes it through the range: loading a signed-in app route at each of ~200
 * widths takes over twenty minutes, resizing it takes about one.
 */
export const SWEEP_SETTLE_MS = 150;

const RESULT_START = '@@MEASURE@@';
const RESULT_END = '@@END@@';

function splitList(value) {
  return value
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
}

/** `"320-1920:8"` → every width from 320 to 1920 in steps of 8 (the last one included), or null. */
export function parseSweep(value) {
  const m = /^(\d+)-(\d+)(?::(\d+))?$/.exec(String(value).trim());
  if (!m) return null;
  const from = Number(m[1]);
  const to = Number(m[2]);
  const step = m[3] ? Number(m[3]) : 8;
  if (from < 200 || to < from || step < 1) return null;
  const widths = [];
  for (let w = from; w <= to; w += step) widths.push(w);
  if (widths[widths.length - 1] !== to) widths.push(to);
  return widths;
}

/**
 * argv → `{ dir, base, pages, viewports, selectors, props, overflow, sweep,
 * out, session, waitMs, limit, account, password, workspace }`, or `{ error }`.
 * `--select` repeats; a value starting with `text=` matches by visible text
 * instead of CSS. `--account` (with `--password` and `--workspace`, whose
 * meaning is the login provider's) signs an account in first, for a route of a
 * product-UI surface. A bare first argument is a folder of local pages (mocks)
 * to serve instead of `--base`; its `--pages` are file paths in it, each given
 * a leading slash. `viewports` is the default when `--viewports` is absent.
 */
export function parseArgs(argv, { viewports = DEFAULT_VIEWPORTS } = {}) {
  const opts = {
    dir: null,
    base: null,
    account: null,
    password: null,
    workspace: null,
    pages: [],
    viewports: [...viewports],
    selectors: [],
    props: [],
    lines: false,
    overflow: false,
    sweep: null,
    sweepReload: false,
    out: null,
    session: `measure-${process.pid}`, // per process: session names are machine-wide
    waitMs: DEFAULT_WAIT_MS,
    limit: DEFAULT_LIMIT,
    css: [],
    cssFiles: [],
  };
  const withValue = ['--base', '--pages', '--viewports', '--select', '--props', '--sweep', '--out', '--session', '--wait', '--limit', '--account', '--password', '--workspace', '--css', '--css-file'];
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    const value = argv[i + 1];
    if (withValue.includes(arg)) {
      if (value === undefined) return { error: `${arg} needs a value` };
      i += 1;
    }
    if (arg === '--base') opts.base = value.replace(/\/+$/, '');
    else if (arg === '--pages') opts.pages = splitList(value);
    else if (arg === '--viewports') opts.viewports = splitList(value);
    else if (arg === '--select') opts.selectors.push(value);
    else if (arg === '--props') opts.props = splitList(value);
    else if (arg === '--overflow') opts.overflow = true;
    else if (arg === '--lines') opts.lines = true;
    else if (arg === '--sweep') {
      opts.sweep = parseSweep(value);
      if (!opts.sweep) return { error: `bad --sweep ${value} (expected FROM-TO[:STEP], e.g. 320-1920:8)` };
    } else if (arg === '--sweep-reload') opts.sweepReload = true;
    else if (arg === '--out') opts.out = value;
    else if (arg === '--session') opts.session = value;
    else if (arg === '--wait') opts.waitMs = Number(value);
    else if (arg === '--limit') opts.limit = Number(value);
    else if (arg === '--account') opts.account = value;
    else if (arg === '--password') opts.password = value;
    else if (arg === '--workspace') opts.workspace = value;
    else if (arg === '--css') opts.css.push(value);
    else if (arg === '--css-file') opts.cssFiles.push(value);
    else if (i === 0 && !arg.startsWith('-')) opts.dir = arg;
    else return { error: `unknown argument ${arg}` };
  }
  if (opts.dir !== null) {
    if (opts.base) return { error: 'give a folder or --base, not both' };
    if (opts.account !== null) return { error: '--account needs --base (a folder of mocks has no login)' };
    opts.pages = opts.pages.map((p) => (p.startsWith('/') ? p : `/${p}`));
  }
  if (opts.account !== null && !opts.account.trim()) return { error: '--account needs the account to sign in' };
  if (opts.workspace !== null && opts.account === null) return { error: '--workspace needs --account' };
  if (!opts.base && opts.dir === null) {
    return { error: '--base is required (the running site or app, e.g. http://localhost:4321), or a folder of mocks as the first argument' };
  }
  if (opts.base && !/^https?:\/\//.test(opts.base)) return { error: `--base must be an http(s) URL, got ${opts.base}` };
  if (opts.pages.length === 0) return { error: '--pages is required (paths on that site, e.g. /,/pricing/)' };
  const bad = opts.viewports.find((v) => !parseViewport(v));
  if (bad) return { error: `bad viewport ${bad} (expected WIDTHxHEIGHT)` };
  if (opts.selectors.length === 0 && !opts.overflow && !opts.sweep) {
    return { error: 'nothing to measure: give --select, --overflow or --sweep' };
  }
  if (opts.sweepReload && !opts.sweep) return { error: '--sweep-reload needs --sweep' };
  if (opts.props.length > 0 && opts.selectors.length === 0) return { error: '--props needs at least one --select' };
  if (opts.lines && opts.selectors.length === 0) return { error: '--lines needs at least one --select' };
  if (!Number.isFinite(opts.waitMs) || opts.waitMs < 0) return { error: '--wait must be a number of milliseconds' };
  if (!Number.isInteger(opts.limit) || opts.limit < 1) return { error: '--limit must be a positive whole number' };
  return opts;
}

/** The key one page × width's result is stored under: `<path>@<width>`. */
export function resultKey(page, width) {
  return `${page}@${width}`;
}

/**
 * The jobs the browser runs: one `measure` job per viewport × page (selectors,
 * props and overflow, after a scroll-through so anything that plays on entry
 * has played), then one `sweep` job per page × sweep width (overflow only).
 * A page's first sweep job loads it (`load: true`); the rest resize the loaded
 * page, unless `sweepReload` asks for a fresh load at every width (a page whose
 * layout is decided when it loads).
 */
export function buildJobs({ base, pages, viewports, sweep, sweepReload = false }) {
  const jobs = [];
  for (const v of viewports) {
    const vp = parseViewport(v);
    for (const page of pages) {
      jobs.push({ kind: 'measure', key: resultKey(page, vp.width), width: vp.width, height: vp.height, url: pageUrl(page, { base }) });
    }
  }
  for (const page of sweep ? pages : []) {
    sweep.forEach((width, index) => {
      jobs.push({
        kind: 'sweep', key: resultKey(page, width), page, width, height: SWEEP_HEIGHT, url: pageUrl(page, { base }),
        load: sweepReload || index === 0,
      });
    });
  }
  return jobs;
}

/**
 * The Playwright code `playwright-cli run-code` runs. It returns every job's
 * result as one marked JSON string, read by `parseRunResult`. `login` is the
 * login provider's sign-in lines ('' without `--account`); `hideCss` the
 * framework preset's dev-chrome CSS ('' for none).
 */
export function buildRunCode({ base, pages, viewports, selectors, props, lines, overflow, sweep, sweepReload, waitMs, limit, login = '', hideCss = '', css = '' }) {
  // `css` is the run's own stylesheet as one string (`joinInjectedCss`); the
  // CLI passes it in place of the parsed `--css` list.
  const loaded = [...hideCssLines(hideCss, '      '), ...injectedCssLines(typeof css === 'string' ? css : '', '      ')].join('\n');
  const jobs = buildJobs({ base, pages, viewports, sweep, sweepReload });
  const signIn = login ? `${login}\n` : '';
  return `async (page) => {
${signIn}  const jobs = ${JSON.stringify(jobs)};
  const selectors = ${JSON.stringify(selectors)};
  const props = ${JSON.stringify(props)};
  const wantOverflow = ${JSON.stringify(Boolean(overflow))};
  const wantLines = ${JSON.stringify(Boolean(lines))};
  const limit = ${Number(limit)};
  const results = { measure: {}, sweep: {} };
  for (const job of jobs) {
    await page.setViewportSize({ width: job.width, height: job.height });
    // A sweep job after its page's first only resizes the page already loaded.
    const resizeOnly = job.kind === 'sweep' && !job.load;
    if (!resizeOnly) {
      await page.goto(job.url, { waitUntil: 'load' });${loaded ? `\n${loaded}` : ''}
    }
    if (job.kind === 'measure') {
      // Instant scrolls: a site with smooth scrolling would still be moving
      // back up when it is measured, and a sticky element's page y would then
      // carry the leftover scroll.
      await page.evaluate(async () => {
        const to = (top) => window.scrollTo({ top, left: 0, behavior: 'instant' });
        const step = Math.max(200, Math.floor(window.innerHeight * 0.8));
        for (let y = 0; y < document.documentElement.scrollHeight; y += step) {
          to(y);
          await new Promise((r) => setTimeout(r, 120));
        }
        to(0);
        for (let i = 0; i < 20 && window.scrollY !== 0; i += 1) await new Promise((r) => setTimeout(r, 50));
      });
    }
    await page.waitForTimeout(resizeOnly ? ${Math.min(Number(waitMs), SWEEP_SETTLE_MS)} : ${Number(waitMs)});
    const read = await page.evaluate(({ kind, selectors, props, wantOverflow, wantLines, limit }) => {
      const describe = (el) => {
        const id = el.id ? '#' + el.id : '';
        const cls = typeof el.className === 'string' && el.className.trim() ? '.' + el.className.trim().split(/\\s+/).slice(0, 2).join('.') : '';
        return el.tagName.toLowerCase() + id + cls;
      };
      const overflowOf = () => {
        const doc = document.documentElement;
        const viewportWidth = doc.clientWidth;
        const offenders = [];
        for (const el of document.body.querySelectorAll('*')) {
          const r = el.getBoundingClientRect();
          if (r.width === 0 || r.height === 0) continue;
          if (r.right > viewportWidth + 0.5) offenders.push({ element: describe(el), right: Math.round(r.right), width: Math.round(r.width) });
        }
        offenders.sort((a, b) => b.right - a.right);
        return { scrollWidth: doc.scrollWidth, clientWidth: viewportWidth, overflowPx: Math.max(0, doc.scrollWidth - viewportWidth), offenders: offenders.slice(0, 5) };
      };
      if (kind === 'sweep') return { overflow: overflowOf() };
      const match = (selector) => {
        if (selector.startsWith('text=')) {
          const needle = selector.slice(5);
          const all = [...document.body.querySelectorAll('*')].filter((el) => (el.textContent || '').includes(needle));
          return all.filter((el) => ![...el.children].some((c) => (c.textContent || '').includes(needle)));
        }
        return [...document.querySelectorAll(selector)];
      };
      const elements = {};
      for (const selector of selectors) {
        let found;
        try {
          found = match(selector);
        } catch (e) {
          elements[selector] = { error: String(e && e.message || e) };
          continue;
        }
        elements[selector] = {
          count: found.length,
          items: found.slice(0, limit).map((el) => {
            const r = el.getBoundingClientRect();
            const cs = getComputedStyle(el);
            const style = {};
            for (const p of props) style[p] = cs.getPropertyValue(p);
            // The text's own rectangles (one or more per rendered line), merged
            // into lines on the Node side by mergeLineRects.
            let textRects;
            if (wantLines) {
              const range = document.createRange();
              range.selectNodeContents(el);
              textRects = [...range.getClientRects()]
                .filter((q) => q.width > 0 && q.height > 0)
                .map((q) => ({ x: q.left + window.scrollX, y: q.top + window.scrollY, w: q.width, h: q.height }));
            }
            return {
              textRects,
              element: describe(el),
              text: (el.textContent || '').replace(/\\s+/g, ' ').trim().slice(0, 60),
              x: Math.round(r.left + window.scrollX),
              y: Math.round(r.top + window.scrollY),
              w: Math.round(r.width),
              h: Math.round(r.height),
              visible: r.width > 0 && r.height > 0 && cs.visibility !== 'hidden' && cs.display !== 'none',
              style,
            };
          }),
        };
      }
      return { elements, overflow: wantOverflow ? overflowOf() : null };
    }, { kind: job.kind, selectors, props, wantOverflow, wantLines, limit }).catch((e) => ({ error: String(e && e.message || e) }));
    results[job.kind][job.key] = read;
  }
  return ${JSON.stringify(RESULT_START)} + JSON.stringify(results) + ${JSON.stringify(RESULT_END)};
}
`;
}

/**
 * `playwright-cli run-code` prints the returned value as a JSON-encoded string
 * under `### Result`. Returns `{ measure, sweep }`, or null when the marked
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
 * Sweep results for one page → the widths where the page scrolls sideways,
 * merged into runs: `[{ from, to, maxOverflowPx, offender }]`.
 */
export function overflowRanges(sweepResults, page) {
  const rows = Object.entries(sweepResults || {})
    .filter(([key]) => key.startsWith(`${page}@`))
    .map(([key, r]) => ({ width: Number(key.slice(page.length + 1)), overflow: r && r.overflow }))
    .sort((a, b) => a.width - b.width);
  const ranges = [];
  let current = null;
  for (const row of rows) {
    const px = row.overflow ? row.overflow.overflowPx : 0;
    if (px > 0) {
      const offender = row.overflow.offenders[0]?.element ?? '?';
      if (current) {
        current.to = row.width;
        if (px > current.maxOverflowPx) {
          current.maxOverflowPx = px;
          current.offender = offender;
        }
      } else {
        current = { from: row.width, to: row.width, maxOverflowPx: px, offender };
      }
    } else if (current) {
      ranges.push(current);
      current = null;
    }
  }
  if (current) ranges.push(current);
  return ranges;
}

/**
 * A text's client rectangles (page coordinates; one or more per rendered line,
 * split wherever the text changes inline element or font) → one box per
 * rendered line, top to bottom: `[{ x, y, w, h }]`, rounded. Two rectangles
 * are on one line when their vertical centres are within half the smaller
 * height of each other.
 */
export function mergeLineRects(rects) {
  const sorted = [...(rects || [])]
    .filter((r) => r && r.w > 0 && r.h > 0)
    .sort((a, b) => a.y + a.h / 2 - (b.y + b.h / 2) || a.x - b.x);
  const lines = [];
  for (const r of sorted) {
    const centre = r.y + r.h / 2;
    const line = lines.find((l) => Math.abs(l.y + l.h / 2 - centre) <= Math.min(l.h, r.h) / 2);
    if (line) {
      const right = Math.max(line.x + line.w, r.x + r.w);
      const bottom = Math.max(line.y + line.h, r.y + r.h);
      line.x = Math.min(line.x, r.x);
      line.y = Math.min(line.y, r.y);
      line.w = right - line.x;
      line.h = bottom - line.y;
    } else {
      lines.push({ x: r.x, y: r.y, w: r.w, h: r.h });
    }
  }
  return lines
    .sort((a, b) => a.y - b.y)
    .map((l) => ({ x: Math.round(l.x), y: Math.round(l.y), w: Math.round(l.w), h: Math.round(l.h) }));
}

/** The printed report: one block per page × viewport, then one line per page for the sweep. */
export function formatResults(results, { pages, sweep }) {
  const out = [];
  for (const [key, r] of Object.entries(results.measure || {})) {
    out.push(key + (r.error ? ` · read failed: ${r.error}` : ''));
    for (const [selector, m] of Object.entries(r.elements || {})) {
      if (m.error) {
        out.push(`  ${selector} · error: ${m.error}`);
        continue;
      }
      out.push(`  ${selector} · ${m.count} match(es)${m.count > m.items.length ? `, first ${m.items.length} shown` : ''}`);
      for (const it of m.items) {
        const style = Object.entries(it.style || {})
          .map(([k, v]) => `${k}: ${v}`)
          .join('; ');
        const hidden = it.visible ? '' : ' · hidden';
        out.push(`    ${it.element} x${it.x} y${it.y} ${it.w}×${it.h}${hidden}${it.text ? ` „${it.text}"` : ''}${style ? ` · ${style}` : ''}`);
        if (it.textRects) {
          const lines = mergeLineRects(it.textRects);
          if (lines.length === 0) out.push('      lines: no rendered text');
          lines.forEach((l, i) => out.push(`      line ${i + 1}: x${l.x}–${l.x + l.w} y${l.y}–${l.y + l.h} (${l.w}×${l.h})`));
        }
      }
    }
    if (r.overflow) {
      const o = r.overflow;
      out.push(
        o.overflowPx > 0
          ? `  overflow: scrolls sideways by ${o.overflowPx} px (scrollWidth ${o.scrollWidth}, viewport ${o.clientWidth}); widest: ${o.offenders.map((f) => `${f.element} → ${f.right}`).join(', ')}`
          : `  overflow: none (scrollWidth ${o.scrollWidth}, viewport ${o.clientWidth})`,
      );
    }
  }
  if (sweep) {
    for (const page of pages) {
      const ranges = overflowRanges(results.sweep, page);
      out.push(
        ranges.length === 0
          ? `sweep ${page} · ${sweep[0]}–${sweep[sweep.length - 1]} px: no sideways scroll at any width`
          : `sweep ${page} · scrolls sideways at ${ranges.map((g) => `${g.from}–${g.to} px (up to ${g.maxOverflowPx} px, widest ${g.offender})`).join('; ')}`,
      );
    }
  }
  return out.join('\n');
}

/**
 * Whether a run-code output failed because the page navigated while it was
 * measured (Playwright's „Execution context was destroyed"), as a dev server
 * does when it reloads a page after its first load: the run is worth one retry.
 */
export function isNavigationRace(stdout) {
  return /### Error/.test(stdout || '') && /Execution context was destroyed/.test(stdout || '');
}
