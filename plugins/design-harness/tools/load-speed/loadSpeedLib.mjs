/**
 * Pure half of `load-speed`: the arguments, the Playwright code that loads a page on a
 * slow phone, the run that stands for a page, and the printed report. Tested by
 * `load-speed.test.mjs`.
 */

/** When the main content must be there, and how far a page may jump: Google's „good" for each. */
export const TARGETS = { lcpMs: 2500, cls: 0.1 };

/**
 * The phone and the connection: what Lighthouse's mobile run applies through the browser
 * (a mid-range phone on slow 4G: 150 ms a round trip, 1.6 Mbps down, a processor four
 * times slower), so a figure compares with one taken there.
 */
export const PHONE = { width: 412, height: 823, deviceScaleFactor: 1.75 };
export const NETWORK = { latency: 562.5, downloadThroughput: (1.6 * 1024 * 1024 * 0.9) / 8, uploadThroughput: (750 * 1024 * 0.9) / 8 };
export const CPU_RATE = 4;

export const DEFAULT_RUNS = 3;
/** The files printed per page, the heaviest first. */
export const HEAVIEST = 5;

const USAGE_HINT = 'design-harness load-speed --pages /,/pricing/ [--surface NAME | --site FOLDER] [--dir <built folder>] [--runs 3] [--out FILE.json]';
const RESULT_START = '@@LOAD@@';
const RESULT_END = '@@END@@';

/** argv → `{ pages, dir, runs, out, session }`, or `{ error }`. */
export function parseArgs(argv) {
  const opts = { pages: null, dir: null, runs: DEFAULT_RUNS, out: null, session: `load-speed-${process.pid}` };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (!['--pages', '--dir', '--runs', '--out', '--session'].includes(arg)) return { error: `unknown argument ${arg} (${USAGE_HINT})` };
    const value = argv[i + 1];
    if (value === undefined || value.startsWith('--')) return { error: `${arg} needs a value (${USAGE_HINT})` };
    i += 1;
    if (arg === '--pages') opts.pages = value.split(',').map((s) => s.trim()).filter(Boolean);
    else if (arg === '--runs') opts.runs = Number(value);
    else opts[arg.slice(2)] = value;
  }
  if (!opts.pages?.length) return { error: `--pages is required (${USAGE_HINT})` };
  const bad = opts.pages.find((p) => !p.startsWith('/'));
  if (bad) return { error: `each page is a site path starting with /, got ${bad}` };
  if (!Number.isInteger(opts.runs) || opts.runs < 1 || opts.runs > 9) return { error: '--runs takes a whole number from 1 to 9' };
  return opts;
}

/**
 * The Playwright code: each page loaded `runs` times from an empty cache. A request to
 * another host is stopped, and named in the result, unless it is a stylesheet or a font,
 * which the page cannot be drawn without: the built page carries the live site's visitor
 * counters and chats, and measuring it must not send them a visit.
 */
export function buildRunCode({ base, pages, runs }) {
  return `async (page) => {
  const cfg = ${JSON.stringify({ base, pages, runs, phone: PHONE, network: NETWORK, cpu: CPU_RATE })};
  // No URL in playwright-cli's run-code: a host is read by pattern.
  const host = (url) => (/^https?:\\/\\/([^/?#]+)/.exec(url) || [])[1] || null;
  const own = host(cfg.base);
  let stopped = [];
  await page.route('**/*', (route) => {
    const request = route.request();
    const to = host(request.url());
    if (!to || to === own || ['stylesheet', 'font'].includes(request.resourceType())) return route.continue();
    stopped.push(to);
    return route.abort();
  });
  await page.addInitScript(() => {
    const seen = (window.__loadSpeed = { lcp: null, shifts: [] });
    const name = (el) => (el ? el.tagName.toLowerCase() + (el.id ? '#' + el.id : typeof el.className === 'string' && el.className.trim() ? '.' + el.className.trim().split(/\\s+/)[0] : '') : null);
    new PerformanceObserver((list) => {
      for (const e of list.getEntries()) seen.lcp = { ms: Math.round(e.startTime), element: name(e.element), url: e.url || null, text: (e.element?.textContent || '').replace(/\\s+/g, ' ').trim().slice(0, 60) };
    }).observe({ type: 'largest-contentful-paint', buffered: true });
    new PerformanceObserver((list) => {
      for (const e of list.getEntries()) if (!e.hadRecentInput) seen.shifts.push({ at: e.startTime, value: e.value, elements: (e.sources || []).map((s) => name(s.node)).filter(Boolean) });
    }).observe({ type: 'layout-shift', buffered: true });
  });
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Network.enable');
  await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });
  await cdp.send('Emulation.setDeviceMetricsOverride', { ...cfg.phone, mobile: true });
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: cfg.cpu });
  await cdp.send('Network.emulateNetworkConditions', { offline: false, ...cfg.network });
  const requests = new Map();
  cdp.on('Network.responseReceived', (e) => requests.set(e.requestId, { url: e.response.url, type: e.type, status: e.response.status, bytes: 0 }));
  cdp.on('Network.loadingFinished', (e) => { const r = requests.get(e.requestId); if (r) r.bytes = e.encodedDataLength; });
  const out = {};
  for (const path of cfg.pages) {
    out[path] = [];
    for (let i = 0; i < cfg.runs; i += 1) {
      await page.goto('about:blank');
      requests.clear();
      stopped = [];
      try {
        const response = await page.goto(cfg.base + path, { waitUntil: 'load', timeout: 60000 });
        if (!response || response.status() >= 400) { out[path].push({ error: 'the built site answers ' + (response ? response.status() : 'nothing') }); break; }
        await page.waitForLoadState('networkidle', { timeout: 15000 }).catch(() => {});
        await page.waitForTimeout(1000);
        const seen = await page.evaluate(() => window.__loadSpeed);
        out[path].push({ ...seen, files: [...requests.values()].filter((r) => /^https?:/.test(r.url)), stopped });
      } catch (err) {
        out[path].push({ error: String(err && err.message ? err.message : err).split('\\n')[0] });
        break;
      }
    }
  }
  return '${RESULT_START}' + JSON.stringify(out) + '${RESULT_END}';
}`;
}

/** The result out of `playwright-cli run-code`'s output, or null. */
export function parseRunResult(stdout) {
  const text = String(stdout ?? '');
  const at = text.indexOf('### Result');
  if (at === -1) return null;
  try {
    const value = JSON.parse(text.slice(at + '### Result'.length).trimStart().split('\n')[0]);
    const start = value.indexOf(RESULT_START);
    const end = value.lastIndexOf(RESULT_END);
    return start === -1 || end === -1 ? null : JSON.parse(value.slice(start + RESULT_START.length, end));
  } catch {
    return null;
  }
}

/**
 * How far a page jumped, as Google counts it: the worst burst of shifts, each within a
 * second of the one before it and the burst within five, with what moved in it.
 */
export function layoutShift(shifts) {
  let worst = { value: 0, elements: [] };
  let burst = null;
  for (const s of [...shifts].sort((a, b) => a.at - b.at)) {
    if (!burst || s.at - burst.last > 1000 || s.at - burst.first > 5000) burst = { first: s.at, value: 0, elements: [] };
    burst.last = s.at;
    burst.value += s.value;
    burst.elements.push(...s.elements);
    if (burst.value > worst.value) worst = { value: burst.value, elements: [...new Set(burst.elements)] };
  }
  return { value: Math.round(worst.value * 1000) / 1000, elements: worst.elements };
}

const middle = (values) => [...values].sort((a, b) => a - b)[Math.floor((values.length - 1) / 2)];

const KINDS = { Document: 'page', Stylesheet: 'styles', Script: 'scripts', Image: 'pictures', Media: 'video', Font: 'fonts' };

/** A file as the report names it: its path on the built site, or host and path elsewhere. */
function fileName(url, base) {
  const u = new URL(url);
  return u.origin === new URL(base).origin ? u.pathname : `${u.host}${u.pathname}`;
}

/** One page's runs → its figures: the middle run's, and which targets they miss. */
export function pageFigures(runs, base) {
  const failed = runs.find((r) => r.error);
  if (failed) return { error: failed.error };
  if (runs.some((r) => !r.lcp)) return { error: 'the page drew no content to time' };
  const lcpMs = middle(runs.map((r) => r.lcp.ms));
  const run = runs.find((r) => r.lcp.ms === lcpMs);
  const shifts = runs.map((r) => layoutShift(r.shifts));
  const cls = middle(shifts.map((s) => s.value));
  const weight = {};
  for (const f of run.files) weight[KINDS[f.type] ?? 'other'] = (weight[KINDS[f.type] ?? 'other'] ?? 0) + f.bytes;
  const files = run.files.map((f) => ({ file: fileName(f.url, base), kind: KINDS[f.type] ?? 'other', bytes: f.bytes, status: f.status }));
  return {
    lcpMs,
    lcpRuns: runs.map((r) => r.lcp.ms),
    main: { element: run.lcp.element, file: run.lcp.url ? fileName(run.lcp.url, base) : null, text: run.lcp.text },
    cls,
    moved: shifts.find((s) => s.value === cls).elements,
    weight,
    total: files.reduce((sum, f) => sum + f.bytes, 0),
    heaviest: [...files].sort((a, b) => b.bytes - a.bytes).slice(0, HEAVIEST),
    missing: files.filter((f) => f.status >= 400).map((f) => f.file),
    stopped: [...new Set(run.stopped)],
    misses: [...(lcpMs > TARGETS.lcpMs ? ['main content'] : []), ...(cls >= TARGETS.cls ? ['jumps'] : [])],
  };
}

const kb = (bytes) => `${Math.max(1, Math.round(bytes / 1024))} KB`;
const seconds = (ms) => `${(ms / 1000).toFixed(1)} s`;

/** The report, page by page. */
export function formatReport(pages) {
  const lines = [];
  for (const [path, p] of Object.entries(pages)) {
    if (lines.length) lines.push('');
    lines.push(path);
    if (p.error) {
      lines.push(`  not measured: ${p.error}`);
      continue;
    }
    const what = [p.main.element, p.main.file ?? (p.main.text ? `„${p.main.text}"` : null)].filter(Boolean).join(' ');
    lines.push(`  main content  ${seconds(p.lcpMs)} ${p.misses.includes('main content') ? '✗' : '✓'} (at most ${seconds(TARGETS.lcpMs)}; runs ${p.lcpRuns.map(seconds).join(', ')})  ${what}`);
    lines.push(`  jumps         ${p.cls} ${p.misses.includes('jumps') ? '✗' : '✓'} (under ${TARGETS.cls})${p.cls > 0 && p.moved.length ? `  moved: ${p.moved.slice(0, 3).join(', ')}` : ''}`);
    lines.push(`  download      ${kb(p.total)}: ${Object.entries(p.weight).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k} ${kb(v)}`).join(', ')}`);
    lines.push(`  heaviest      ${p.heaviest.map((f) => `${f.file} ${kb(f.bytes)}`).join(' · ')}`);
    if (p.missing.length) lines.push(`  not found     ${p.missing.join(' · ')}`);
    if (p.stopped.length) lines.push(`  not loaded    other hosts, so no visit is counted: ${p.stopped.join(', ')}`);
  }
  return lines.join('\n');
}
