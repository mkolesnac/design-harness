/**
 * Pure halves of `measure`: argument parsing, the width sweep, the Playwright
 * code `playwright-cli run-code` runs, reading its result back, and the printed
 * report, and the census (`--census`): the run code that reads a page's sizes, faces,
 * colours and spacing, and the summary and the token check made of them. Tested by
 * `measure.test.mjs`.
 *
 * The dev chrome hidden on every page comes from the surface's framework
 * preset (`lib/browser/devStrip.mjs`); the CLI passes it in.
 */
import { hideCssLines } from '../../lib/browser/devStrip.mjs';
import { normalizeHex } from '../contrast/contrastLib.mjs';
import { injectedCssLines, pageUrl, parseViewport } from '../mock-shots/mockShotsLib.mjs';
import { oklab } from '../vision/visionLib.mjs';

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

/** How many pages a sweep takes at once, each in a browser session of its own. */
export const SWEEP_SESSIONS = 4;

/** The census reads at most this many elements of a page (a long page's tail is left out, and the report says so). */
export const CENSUS_MAX_ELEMENTS = 4000;
/** Two font sizes this close (the larger over the smaller) are a near pair: one step of a scale, or two? */
export const NEAR_SIZE_RATIO = 1.1;
/** Two spacing values this close are a near pair, from this many pixels up (below it a pixel is a step). */
export const NEAR_SPACING_RATIO = 1.1;
export const NEAR_SPACING_FROM = 4;
/** A size or a spacing value within this many pixels of a token is that token. */
export const TOKEN_PX_TOLERANCE = 0.5;
/** A colour within this OKLab distance of a token is that token (a rounding, a canvas read). */
export const TOKEN_COLOUR_TOLERANCE = 0.02;
/** The windows `--hold` compares a viewport with, those wider than it: a large monitor, and a 4K one at its full width. */
export const HOLD_WINDOWS = ['2560x1440', '3840x2160'];
/** How far an element may be off the way a page takes a wider window, in px, or as a share of that window where that is more (a page that grows rounds its sizes). */
export const HOLD_TOLERANCE_PX = 4;
export const HOLD_TOLERANCE_SHARE = 0.005;
/** The listed elements of each kind: the largest first. */
export const HOLD_LIST = 5;
/** A gap, or a lean to one side, is marked from this share of the window up, where its share grew by at least `HOLD_GROWN`. */
export const HOLD_GAP_SHARE = 0.25;
export const HOLD_GROWN = 0.05;
/** A line of running text longer than this many characters is marked. */
export const HOLD_LINE_CHARS = 90;
/** Text of more than this many px that grew with the window is marked: the page looks zoomed in. */
export const HOLD_TEXT_PX = 28;
/** Up to this many times its size in the narrower window, text counts as having kept it. */
export const HOLD_TEXT_GROWN = 1.1;
/** At most this many elements are read on a page for `--hold`. */
export const HOLD_MAX_ELEMENTS = 6000;
/** The wait between `--hold`'s two reads of a page: an element whose box moved between them is moving. */
export const HOLD_MOTION_MS = 250;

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
 * census, tokens, out, session, waitMs, limit }`, or `{ error }`.
 * `--select` repeats; a value starting with `text=` matches by visible text
 * instead of CSS. A bare first argument is a folder of local pages (mocks)
 * to serve instead of `--base`; its `--pages` are file paths in it, each given
 * a leading slash. `viewports` is the default when `--viewports` is absent.
 */
export function parseArgs(argv, { viewports = DEFAULT_VIEWPORTS } = {}) {
  const opts = {
    dir: null,
    base: null,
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
    census: false,
    tokens: null,
    hold: false,
  };
  const withValue = ['--base', '--pages', '--viewports', '--select', '--props', '--sweep', '--out', '--session', '--wait', '--limit', '--css', '--css-file', '--tokens'];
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
    else if (arg === '--css') opts.css.push(value);
    else if (arg === '--css-file') opts.cssFiles.push(value);
    else if (arg === '--census') opts.census = true;
    else if (arg === '--hold') opts.hold = true;
    else if (arg === '--tokens') opts.tokens = value;
    else if (i === 0 && !arg.startsWith('-')) opts.dir = arg;
    else return { error: `unknown argument ${arg}` };
  }
  if (opts.dir !== null) {
    if (opts.base) return { error: 'give a folder or --base, not both' };
    opts.pages = opts.pages.map((p) => (p.startsWith('/') ? p : `/${p}`));
  }
  if (!opts.base && opts.dir === null) {
    return { error: '--base is required (the running site or app, e.g. http://localhost:4321), or a folder of mocks as the first argument' };
  }
  if (opts.base && !/^https?:\/\//.test(opts.base)) return { error: `--base must be an http(s) URL, got ${opts.base}` };
  if (opts.pages.length === 0) return { error: '--pages is required (paths on that site, e.g. /,/pricing/)' };
  const bad = opts.viewports.find((v) => !parseViewport(v));
  if (bad) return { error: `bad viewport ${bad} (expected WIDTHxHEIGHT)` };
  if (opts.tokens !== null && !opts.census) return { error: '--tokens needs --census' };
  if (opts.selectors.length === 0 && !opts.overflow && !opts.sweep && !opts.census && !opts.hold) {
    return { error: 'nothing to measure: give --select, --overflow, --sweep, --census or --hold' };
  }
  if (opts.hold && opts.viewports.length > 0 && opts.viewports.every((v) => holdWider(parseViewport(v)).length === 0)) {
    return { error: `--hold needs a viewport narrower than ${parseViewport(HOLD_WINDOWS.at(-1)).width} px to compare with a wider window` };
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

/** The windows `--hold` compares a viewport with: each of `HOLD_WINDOWS` wider than it. */
export function holdWider({ width }) {
  return HOLD_WINDOWS.map(parseViewport).filter((w) => w.width > width);
}

/**
 * The jobs the browser runs: one `measure` job per viewport × page (selectors,
 * props and overflow, after a scroll-through so anything that plays on entry
 * has played) where any of those is asked for, one `hold` job per viewport ×
 * page with `--hold` that has a wider window to compare with (the page read at
 * the viewport and at each `holdWider` of it),
 * then one `sweep` job per page × sweep width (overflow only).
 * A page's first sweep job loads it (`load: true`); the rest resize the loaded
 * page, unless `sweepReload` asks for a fresh load at every width (a page whose
 * layout is decided when it loads).
 */
export function buildJobs({ base, pages, viewports, sweep, sweepReload = false, hold = false, measure = true }) {
  const jobs = [];
  for (const v of viewports) {
    const vp = parseViewport(v);
    for (const page of pages) {
      if (measure) jobs.push({ kind: 'measure', key: resultKey(page, vp.width), width: vp.width, height: vp.height, url: pageUrl(page, { base }) });
      if (hold) {
        const wider = holdWider(vp);
        if (wider.length > 0) jobs.push({ kind: 'hold', key: resultKey(page, vp.width), url: pageUrl(page, { base }), width: vp.width, height: vp.height, wider });
      }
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
 * The runs a call is split into. A sweep waits after each of its ~200 widths, so its pages go side
 * by side, one run a page, each in a session of its own. Everything else is one run, and so is a
 * signed-in sweep: two sessions renewing one saved sign-in could sign each other out.
 */
export function splitRuns(opts, { signedIn = false } = {}) {
  const pages = [...new Set(opts.pages)];
  if (!opts.sweep || signedIn || pages.length < 2) return [opts];
  return pages.map((page, i) => ({ ...opts, pages: [page], session: `${opts.session}-${i + 1}` }));
}

/** The results of `splitRuns`' runs as one, in the order a single run gives them; null where no run has any. */
export function joinResults(list, { pages, viewports, sweep }) {
  const found = list.filter(Boolean);
  if (found.length === 0) return null;
  const atViewports = viewports.flatMap((v) => pages.map((page) => resultKey(page, parseViewport(v).width)));
  const atWidths = pages.flatMap((page) => (sweep || []).map((width) => resultKey(page, width)));
  const pick = (kind, keys) => {
    const all = Object.assign({}, ...found.map((r) => r[kind]));
    return Object.fromEntries(keys.filter((k) => k in all).map((k) => [k, all[k]]));
  };
  return { measure: pick('measure', atViewports), sweep: pick('sweep', atWidths), hold: pick('hold', atViewports) };
}

/** Runs `fn` on every item, at most `limit` at once; the results in the items' order. */
export async function mapLimited(items, limit, fn) {
  const results = [];
  let next = 0;
  const worker = async () => {
    while (next < items.length) {
      const i = next;
      next += 1;
      results[i] = await fn(items[i]);
    }
  };
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, worker));
  return results;
}

/**
 * What the census looks for in a computed value that may hold several colours
 * (a gradient, a shadow): each colour function or hex colour in it. Computed
 * values serialise colours as functions (`rgb(…)`, `oklch(…)`, `color(srgb …)`).
 */
export const COLOUR_TOKEN_SOURCE = '#[0-9a-fA-F]{3,8}\\b|\\b(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch|color)\\([^()]*\\)';

/** The colours named in a computed value, in order (`censusInPage` runs the same pattern). */
export function colourTokens(value) {
  return String(value || '').match(new RegExp(COLOUR_TOKEN_SOURCE, 'g')) ?? [];
}

/** Families that name no face of their own: the browser's or the system's. */
export const GENERIC_FAMILIES = [
  'serif', 'sans-serif', 'monospace', 'cursive', 'fantasy', 'system-ui', 'math', 'emoji', 'fangsong',
  'ui-serif', 'ui-sans-serif', 'ui-monospace', 'ui-rounded', '-apple-system', 'blinkmacsystemfont',
];

/**
 * The census, run in the page (`page.evaluate`; never called in Node): every
 * visible element's text style, colours and spacing, each distinct value once
 * with how often it is used and the first element that uses it. A face is
 * `loaded` (a web font the page loaded for that weight and style), `not loaded`
 * (the page serves it, but it failed or never loaded: the text shows a
 * fallback), `not served` (no @font-face for it: shown only on a machine that
 * has it installed) or `generic`. It waits for the page's fonts first.
 */
export async function censusInPage({ colourSource, generic, maxElements }) {
  await document.fonts.ready;
  const served = new Set([...document.fonts].map((f) => f.family.replace(/^["']|["']$/g, '').toLowerCase()));
  const canvas = document.createElement('canvas');
  canvas.width = 1;
  canvas.height = 1;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  const rgba = (value) => {
    if (!value || !CSS.supports('color', value)) return null;
    ctx.clearRect(0, 0, 1, 1);
    ctx.fillStyle = value;
    ctx.fillRect(0, 0, 1, 1);
    const d = ctx.getImageData(0, 0, 1, 1).data;
    return d[3] === 0 ? null : [d[0], d[1], d[2], Math.round((d[3] / 255) * 100) / 100];
  };
  const describe = (el) => {
    const id = el.id ? '#' + el.id : '';
    const cls = typeof el.className === 'string' && el.className.trim() ? '.' + el.className.trim().split(/\s+/).slice(0, 2).join('.') : '';
    return el.tagName.toLowerCase() + id + cls;
  };
  const type = new Map();
  const colours = new Map();
  const spacing = new Map();
  const add = (map, key, entry) => {
    const had = map.get(key);
    if (had) had.count += 1;
    else map.set(key, { ...entry, count: 1 });
  };
  const addColour = (value, role, el) => {
    const c = rgba(value);
    if (c) add(colours, c.join(',') + '|' + role, { rgba: c, role, element: describe(el) });
  };
  // The root and the body first: the page's ground is often theirs.
  const all = [document.documentElement, document.body, ...document.body.querySelectorAll('*')];
  let scanned = 0;
  for (const el of all) {
    if (scanned >= maxElements) break;
    const r = el.getBoundingClientRect();
    const cs = getComputedStyle(el);
    if (r.width === 0 || r.height === 0 || cs.visibility === 'hidden' || cs.display === 'none' || Number(cs.opacity) === 0) continue;
    scanned += 1;
    const ownText = [...el.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent).join('').replace(/\s+/g, ' ').trim();
    if (ownText) {
      const stack = cs.fontFamily.split(',').map((f) => f.trim().replace(/^["']|["']$/g, '')).filter(Boolean);
      const family = stack[0] || '';
      let state = 'generic';
      if (!generic.includes(family.toLowerCase())) {
        if (!served.has(family.toLowerCase())) state = 'not served';
        else state = document.fonts.check(cs.fontStyle + ' ' + cs.fontWeight + ' 16px "' + family + '"', ownText) ? 'loaded' : 'not loaded';
      }
      const size = Math.round(parseFloat(cs.fontSize) * 100) / 100;
      add(type, [size, cs.fontWeight, cs.lineHeight, family, state].join('|'), {
        size, weight: cs.fontWeight, lineHeight: cs.lineHeight, family, state, element: describe(el), text: ownText.slice(0, 40),
      });
      addColour(cs.color, 'text', el);
    }
    addColour(cs.backgroundColor, 'fill', el);
    if (cs.backgroundImage && cs.backgroundImage !== 'none') {
      for (const token of cs.backgroundImage.match(new RegExp(colourSource, 'g')) || []) addColour(token, 'gradient', el);
    }
    for (const side of ['top', 'right', 'bottom', 'left']) {
      if (parseFloat(cs.getPropertyValue('border-' + side + '-width')) > 0 && cs.getPropertyValue('border-' + side + '-style') !== 'none') {
        addColour(cs.getPropertyValue('border-' + side + '-color'), 'border', el);
      }
    }
    if (cs.boxShadow && cs.boxShadow !== 'none') {
      for (const token of cs.boxShadow.match(new RegExp(colourSource, 'g')) || []) addColour(token, 'shadow', el);
    }
    if (el instanceof SVGElement && !(el instanceof SVGSVGElement)) {
      if (cs.fill && cs.fill !== 'none') addColour(cs.fill, 'svg', el);
      if (cs.stroke && cs.stroke !== 'none') addColour(cs.stroke, 'svg', el);
    }
    // Horizontal margins are left out: an auto margin computes to whatever centres the box.
    const props = ['padding-top', 'padding-right', 'padding-bottom', 'padding-left', 'margin-top', 'margin-bottom'];
    if (/flex|grid/.test(cs.display)) props.push('row-gap', 'column-gap');
    for (const prop of props) {
      const px = parseFloat(cs.getPropertyValue(prop));
      if (px > 0) add(spacing, String(Math.round(px * 100) / 100) + '|' + prop, { px: Math.round(px * 100) / 100, prop, element: describe(el) });
    }
  }
  return {
    elements: scanned,
    capped: all.length > scanned && scanned >= maxElements,
    type: [...type.values()],
    colours: [...colours.values()],
    spacing: [...spacing.values()],
  };
}

/** `[r, g, b]` (0–255) → `#rrggbb`. */
export function hexOfRgb([r, g, b]) {
  return `#${[r, g, b].map((v) => Math.round(v).toString(16).padStart(2, '0')).join('')}`;
}

const sortedDistinct = (values) => [...new Set(values)].sort((a, b) => a - b);

/** Neighbouring values of a sorted scale that sit closer than `ratio` (and from `from` up): `[[a, b], …]`. */
export function nearPairs(values, { ratio, from = 0 }) {
  const v = sortedDistinct(values).filter((x) => x >= from);
  const pairs = [];
  for (let i = 1; i < v.length; i += 1) if (v[i] / v[i - 1] < ratio) pairs.push([v[i - 1], v[i]]);
  return pairs;
}

/**
 * The page's census as read (`censusInPage`) → what the report prints:
 * `{ elements, capped, sizes, faces, colours, spacing, near }`. Sizes and
 * spacing values are grouped by value, colours by hex and alpha with every role
 * they play, faces by family and state; each with its count and one example.
 */
export function summariseCensus(census) {
  const sizes = new Map();
  const faces = new Map();
  for (const t of census.type || []) {
    const s = sizes.get(t.size) ?? { size: t.size, count: 0, weights: new Set(), example: t };
    s.count += t.count;
    s.weights.add(t.weight);
    sizes.set(t.size, s);
    const key = `${t.family}|${t.state}`;
    const f = faces.get(key) ?? { family: t.family, state: t.state, count: 0, weights: new Set() };
    f.count += t.count;
    f.weights.add(t.weight);
    faces.set(key, f);
  }
  const colours = new Map();
  for (const c of census.colours || []) {
    const hex = hexOfRgb(c.rgba);
    const alpha = c.rgba[3] ?? 1;
    const key = `${hex}|${alpha}`;
    const e = colours.get(key) ?? { hex, alpha, rgb: c.rgba.slice(0, 3), count: 0, roles: new Map(), example: c.element };
    e.count += c.count;
    e.roles.set(c.role, (e.roles.get(c.role) ?? 0) + c.count);
    colours.set(key, e);
  }
  const spacing = new Map();
  for (const sp of census.spacing || []) {
    const e = spacing.get(sp.px) ?? { px: sp.px, count: 0, props: new Set(), example: sp.element };
    e.count += sp.count;
    e.props.add(sp.prop);
    spacing.set(sp.px, e);
  }
  const bySize = [...sizes.values()].sort((a, b) => b.size - a.size);
  const bySpace = [...spacing.values()].sort((a, b) => a.px - b.px);
  return {
    elements: census.elements ?? 0,
    capped: Boolean(census.capped),
    sizes: bySize.map((s) => ({ ...s, weights: [...s.weights].sort() })),
    faces: [...faces.values()].sort((a, b) => b.count - a.count).map((f) => ({ ...f, weights: [...f.weights].sort() })),
    colours: [...colours.values()].sort((a, b) => b.count - a.count).map((c) => ({ ...c, roles: Object.fromEntries(c.roles) })),
    spacing: bySpace.map((s) => ({ ...s, props: [...s.props].sort() })),
    near: {
      sizes: nearPairs(bySize.map((s) => s.size), { ratio: NEAR_SIZE_RATIO }),
      spacing: nearPairs(bySpace.map((s) => s.px), { ratio: NEAR_SPACING_RATIO, from: NEAR_SPACING_FROM }),
    },
  };
}

const pxOf = (v) => (typeof v === 'number' ? v : /^\s*\d+(\.\d+)?\s*(px)?\s*$/.test(String(v)) ? parseFloat(v) : NaN);

/**
 * A tokens file's text → `{ fontSizes, faces, colours, spacing }` (each list
 * absent where the file gives none), or `{ error }`. Sizes and spacing are
 * pixels at the viewport measured (`16` or `"16px"`); colours are hex.
 */
export function parseTokens(text) {
  let raw;
  try {
    raw = JSON.parse(text);
  } catch (err) {
    return { error: `the tokens file is not JSON: ${err.message}` };
  }
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return { error: 'the tokens file must be an object: { "fontSizes": […], "faces": […], "colours": […], "spacing": […] }' };
  const known = ['fontSizes', 'faces', 'colours', 'spacing'];
  const unknown = Object.keys(raw).filter((k) => !known.includes(k));
  if (unknown.length) return { error: `unknown key(s) in the tokens file: ${unknown.join(', ')} (known: ${known.join(', ')})` };
  const tokens = {};
  for (const key of ['fontSizes', 'spacing']) {
    if (raw[key] === undefined) continue;
    if (!Array.isArray(raw[key])) return { error: `${key} must be a list of pixel sizes` };
    const px = raw[key].map(pxOf);
    const bad = raw[key].find((_, i) => !Number.isFinite(px[i]));
    if (bad !== undefined) return { error: `${key}: not a pixel size: ${JSON.stringify(bad)}` };
    tokens[key] = px;
  }
  if (raw.faces !== undefined) {
    if (!Array.isArray(raw.faces) || raw.faces.some((f) => typeof f !== 'string' || !f.trim())) return { error: 'faces must be a list of family names' };
    tokens.faces = raw.faces.map((f) => f.trim());
  }
  if (raw.colours !== undefined) {
    if (!Array.isArray(raw.colours)) return { error: 'colours must be a list of hex colours' };
    const hex = raw.colours.map((c) => (typeof c === 'string' ? normalizeHex(c) : null));
    const bad = raw.colours.find((_, i) => !hex[i]);
    if (bad !== undefined) return { error: `colours: not a hex colour: ${JSON.stringify(bad)}` };
    tokens.colours = hex;
  }
  return tokens;
}

const rgbOfHex = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const labDistance = (p, q) => {
  const a = oklab(...p);
  const b = oklab(...q);
  return Math.hypot(a.L - b.L, a.a - b.a, a.b - b.b);
};

/**
 * What a page's census uses that the tokens do not name: `{ sizes, faces,
 * colours, spacing }`, each the summary's entries off their list (none where
 * the tokens give no list). A colour is on its list where its RGB is within
 * `TOKEN_COLOUR_TOLERANCE` of a token's, whatever its alpha (a token laid
 * thinner is that token); a face is on its list by name, any case.
 */
export function offTokens(summary, tokens) {
  const nearPx = (list) => (v) => list.some((t) => Math.abs(t - v) <= TOKEN_PX_TOLERANCE);
  const faces = tokens.faces?.map((f) => f.toLowerCase());
  const colours = tokens.colours?.map(rgbOfHex);
  return {
    sizes: tokens.fontSizes ? summary.sizes.filter((s) => !nearPx(tokens.fontSizes)(s.size)) : [],
    faces: faces ? summary.faces.filter((f) => !faces.includes(f.family.toLowerCase())) : [],
    colours: colours ? summary.colours.filter((c) => !colours.some((t) => labDistance(t, c.rgb) <= TOKEN_COLOUR_TOLERANCE)) : [],
    spacing: tokens.spacing ? summary.spacing.filter((s) => !nearPx(tokens.spacing)(s.px)) : [],
  };
}

const roleList = (roles) => Object.entries(roles).map(([r, n]) => `${r} ×${n}`).join(', ');
const colourName = (c) => (c.alpha < 1 ? `${c.hex} at ${Math.round(c.alpha * 100)} %` : c.hex);

/** The census's lines under a page × viewport block of the report, indented by two spaces. */
export function formatCensus(census, { tokens = null } = {}) {
  if (census.error) return [`  census · read failed: ${census.error}`];
  const s = summariseCensus(census);
  const out = [`  census · ${s.elements} visible element(s)${s.capped ? ` (the first ${s.elements}: the page has more)` : ''}`];
  out.push(`    type · ${s.sizes.length} size(s)`);
  for (const z of s.sizes) out.push(`      ${z.size}px ×${z.count} · weight ${z.weights.join('/')} · ${z.example.family}, line ${z.example.lineHeight} · ${z.example.element} „${z.example.text}"`);
  out.push(`    faces · ${s.faces.map((f) => `${f.family || '(none)'} ${f.state} (weight ${f.weights.join('/')}, ×${f.count})`).join(' · ') || 'no text'}`);
  out.push(`    colours · ${s.colours.length}`);
  for (const c of s.colours) out.push(`      ${colourName(c)} · ${roleList(c.roles)} · ${c.example}`);
  out.push(`    spacing · ${s.spacing.length} value(s)`);
  for (const sp of s.spacing) out.push(`      ${sp.px}px ×${sp.count} · ${sp.props.join(', ')} · ${sp.example}`);
  const near = [
    ...s.near.sizes.map(([a, b]) => `font sizes ${a}px and ${b}px`),
    ...s.near.spacing.map(([a, b]) => `spacing ${a}px and ${b}px`),
  ];
  out.push(`    near · ${near.length ? `${near.join(' · ')} (one step of a scale, or two?)` : 'none'}`);
  const fellBack = s.faces.filter((f) => f.state === 'not loaded' || f.state === 'not served');
  const why = { 'not loaded': 'its text shows another face', 'not served': 'only a machine with it installed shows it' };
  if (fellBack.length) out.push(`    fallback · ${fellBack.map((f) => `${f.family} ${f.state}: ${why[f.state]}`).join(' · ')}`);
  if (tokens) {
    const off = offTokens(s, tokens);
    const lines = [
      ...off.sizes.map((z) => `font size ${z.size}px (${z.example.element} „${z.example.text}")`),
      ...off.faces.map((f) => `face ${f.family || '(none)'} (×${f.count})`),
      ...off.colours.map((c) => `colour ${colourName(c)} (${roleList(c.roles)}; ${c.example})`),
      ...off.spacing.map((sp) => `spacing ${sp.px}px (${sp.props.join(', ')}; ${sp.example})`),
    ];
    out.push(`    off the tokens · ${lines.length ? lines.length : 'none'}`);
    for (const l of lines) out.push(`      ${l}`);
  }
  return out;
}

/**
 * Runs inside the page for `--hold`: every element that shows something, as
 * `{ p, k, l, x0, x1, y0, y1 }` — `p` its place in the document (child numbers from
 * the body down, the same on every load of the page), `k` `box` (a picture, a
 * control, or an element that paints a fill, a border or a shadow) or `text`
 * (the element's own text, its glyphs' extent), `l` a label, `x0`/`x1` its left
 * and right edge and `y0`/`y1` its top and bottom in page pixels, `f` a text's
 * font size, `c` on one of more than `lineChars` characters those on its longest line,
 * `row: true` on what stands in a row wider than the window (three things or more side
 * by side in one element), `frame: true` on what stands in the page's own header,
 * footer or navigation. Hidden elements, and the inside of an svg, are
 * skipped. Returns `{ vw, items }`, `vw` the viewport's width without a scrollbar.
 */
export function holdInPage({ maxElements, lineChars }) {
  const vw = document.documentElement.clientWidth;
  const sx = window.scrollX;
  const sy = window.scrollY;
  const canvas = document.createElement('canvas');
  canvas.width = 1;
  canvas.height = 1;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  const shows = (value) => {
    if (!value || value === 'transparent' || !CSS.supports('color', value)) return false;
    ctx.clearRect(0, 0, 1, 1);
    ctx.fillStyle = value;
    ctx.fillRect(0, 0, 1, 1);
    return ctx.getImageData(0, 0, 1, 1).data[3] > 0;
  };
  const replaced = new Set(['img', 'video', 'canvas', 'svg', 'iframe', 'input', 'button', 'select', 'textarea', 'embed', 'object']);
  const paints = (cs) =>
    cs.backgroundImage !== 'none' ||
    shows(cs.backgroundColor) ||
    (cs.boxShadow && cs.boxShadow !== 'none') ||
    ['top', 'right', 'bottom', 'left'].some((side) =>
      parseFloat(cs.getPropertyValue(`border-${side}-width`)) > 0 &&
      cs.getPropertyValue(`border-${side}-style`) !== 'none' &&
      shows(cs.getPropertyValue(`border-${side}-color`)));
  const placeOf = (el) => {
    const parts = [];
    for (let e = el; e && e !== document.body; e = e.parentElement) {
      let n = 1;
      for (let s = e.previousElementSibling; s; s = s.previousElementSibling) n += 1;
      parts.push(n);
    }
    return parts.reverse().join('.');
  };
  const isRow = (el) => {
    const kids = [...el.children].map((c) => c.getBoundingClientRect()).filter((k) => k.width >= 1 && k.height >= 1).sort((a, b) => a.left - b.left);
    if (kids.length < 3 || kids.at(-1).right - kids[0].left <= vw) return false;
    // Side by side, though a row may curve or its things lap: each shares half its height with the one before and starts past its middle.
    return kids.every((k, i) => {
      if (i === 0) return true;
      const b = kids[i - 1];
      return Math.min(k.bottom, b.bottom) - Math.max(k.top, b.top) >= Math.min(k.height, b.height) / 2 && k.left >= (b.left + b.right) / 2;
    });
  };
  const rows = new Set();
  const inRow = (el) => {
    for (let e = el.parentElement; e; e = e.parentElement) if (rows.has(e)) return true;
    return false;
  };
  const labelOf = (el) => {
    const id = el.id ? '#' + el.id : '';
    const cls = typeof el.className === 'string' && el.className.trim() ? '.' + el.className.trim().split(/\s+/).slice(0, 2).join('.') : '';
    const text = (el.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 30);
    return el.localName + id + cls + (text ? ` „${text}"` : '');
  };
  const inFrame = (el) => {
    const f = el.closest('header, footer, nav');
    return Boolean(f) && !f.closest('main, section, article');
  };
  const range = document.createRange();
  // The characters on a text's longest line: all its characters, shared among its lines by their widths.
  const longestLine = (el) => {
    const chars = (el.innerText || '').replace(/\s+/g, ' ').trim().length;
    if (chars <= lineChars) return 0;
    range.selectNodeContents(el);
    const lines = [];
    for (const q of range.getClientRects()) {
      if (q.width < 1 || q.height < 1) continue;
      const mid = (q.top + q.bottom) / 2;
      const line = lines.find((l) => mid > l.top && mid < l.bottom);
      if (!line) lines.push({ top: q.top, bottom: q.bottom, x0: q.left, x1: q.right });
      else {
        line.x0 = Math.min(line.x0, q.left);
        line.x1 = Math.max(line.x1, q.right);
      }
    }
    const widths = lines.map((l) => l.x1 - l.x0);
    const all = widths.reduce((sum, w) => sum + w, 0);
    return all > 0 ? Math.round((chars * Math.max(...widths)) / all) : 0;
  };
  const items = [];
  let read = 0;
  for (const el of document.body.querySelectorAll('*')) {
    if (read >= maxElements) break;
    if (el.ownerSVGElement) continue;
    if (el.checkVisibility && !el.checkVisibility({ opacityProperty: true, visibilityProperty: true })) continue;
    const r = el.getBoundingClientRect();
    if (r.width < 1 || r.height < 1) continue;
    read += 1;
    const cs = getComputedStyle(el);
    const p = placeOf(el);
    if (isRow(el)) rows.add(el);
    const marks = { ...(inRow(el) ? { row: true } : {}), ...(inFrame(el) ? { frame: true } : {}) };
    if (replaced.has(el.localName) || paints(cs)) {
      items.push({ p, k: 'box', l: labelOf(el), x0: Math.round(r.left + sx), x1: Math.round(r.right + sx), y0: Math.round(r.top + sy), y1: Math.round(r.bottom + sy), ...marks });
    }
    let x0 = Infinity;
    let x1 = -Infinity;
    let y0 = Infinity;
    let y1 = -Infinity;
    for (const node of el.childNodes) {
      if (node.nodeType !== 3 || !/\S/.test(node.data)) continue;
      range.selectNodeContents(node);
      for (const q of range.getClientRects()) {
        if (q.width < 1 || q.height < 1) continue;
        x0 = Math.min(x0, q.left + sx);
        x1 = Math.max(x1, q.right + sx);
        y0 = Math.min(y0, q.top + sy);
        y1 = Math.max(y1, q.bottom + sy);
      }
    }
    if (x1 <= x0) continue;
    // A block's lines are read with the inline elements in them; one that holds other blocks is no one text.
    const c = cs.display !== 'inline' && [...el.children].every((k) => getComputedStyle(k).display.startsWith('inline')) ? longestLine(el) : 0;
    items.push({ p, k: 'text', l: labelOf(el), x0: Math.round(x0), x1: Math.round(x1), y0: Math.round(y0), y1: Math.round(y1), f: Math.round(parseFloat(cs.fontSize)), ...(c ? { c } : {}), ...marks });
  }
  return { vw, items };
}

/** The run code's `--hold` reader (`holdAt`), written in only where `--hold` is asked for. */
function holdLines(loaded, waitMs) {
  return `  const holdRead = ${holdInPage.toString()};
  // --hold: the page loaded afresh at a width, with less motion asked for so
  // what moves stands still, scrolled through, read twice; an element whose
  // box moved between the two reads is marked moving.
  const holdAt = async (url, width, height) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.setViewportSize({ width, height });
    await page.goto(url, { waitUntil: 'load' });${loaded ? `\n${loaded}` : ''}
    await page.evaluate(async () => {
      const step = Math.max(200, Math.floor(window.innerHeight * 0.8));
      for (let y = 0; y < document.documentElement.scrollHeight; y += step) {
        window.scrollTo({ top: y, left: 0, behavior: 'instant' });
        await new Promise((r) => setTimeout(r, 120));
      }
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    });
    await page.waitForTimeout(${Number(waitMs)});
    const args = ${JSON.stringify({ maxElements: HOLD_MAX_ELEMENTS, lineChars: HOLD_LINE_CHARS })};
    const first = await page.evaluate(holdRead, args);
    await page.waitForTimeout(${HOLD_MOTION_MS});
    const second = await page.evaluate(holdRead, args);
    const before = new Map(first.items.map((i) => [i.p + '|' + i.k, i]));
    for (const i of second.items) {
      const b = before.get(i.p + '|' + i.k);
      if (!b || Math.abs(b.x0 - i.x0) > 1 || Math.abs(b.x1 - i.x1) > 1) i.moving = true;
    }
    await page.emulateMedia({ reducedMotion: null });
    return second;
  };
`;
}

/**
 * The Playwright code `playwright-cli run-code` runs. It returns every job's
 * result as one marked JSON string, read by `parseRunResult`. `hideCss` is the
 * framework preset's dev-chrome CSS ('' for none).
 */
export function buildRunCode({ base, pages, viewports, selectors, props, lines, overflow, sweep, sweepReload, waitMs, limit, census = false, hold = false, hideCss = '', css = '' }) {
  // `css` is the run's own stylesheet as one string (`joinInjectedCss`); the
  // CLI passes it in place of the parsed `--css` list.
  const loaded = [...hideCssLines(hideCss, '      '), ...injectedCssLines(typeof css === 'string' ? css : '', '      ')].join('\n');
  const measure = !hold || selectors.length > 0 || Boolean(overflow) || census;
  const jobs = buildJobs({ base, pages, viewports, sweep, sweepReload, hold, measure });
  return `async (page) => {
  const jobs = ${JSON.stringify(jobs)};
  const selectors = ${JSON.stringify(selectors)};
  const props = ${JSON.stringify(props)};
  const wantOverflow = ${JSON.stringify(Boolean(overflow))};
  const wantLines = ${JSON.stringify(Boolean(lines))};
  const limit = ${Number(limit)};
  const wantCensus = ${JSON.stringify(Boolean(census))};
  const census = ${censusInPage.toString()};
  const results = { measure: {}, sweep: {}, hold: {} };
${hold ? holdLines(loaded, waitMs) : ''}  for (const job of jobs) {
    if (job.kind === 'hold') {
      try {
        results.hold[job.key] = {
          narrow: await holdAt(job.url, job.width, job.height),
          wider: [],
        };
        for (const w of job.wider) results.hold[job.key].wider.push(await holdAt(job.url, w.width, w.height));
      } catch (e) {
        results.hold[job.key] = { error: String(e && e.message || e) };
      }
      continue;
    }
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
    if (wantCensus && job.kind === 'measure' && !read.error) {
      read.census = await page.evaluate(census, ${JSON.stringify({ colourSource: COLOUR_TOKEN_SOURCE, generic: GENERIC_FAMILIES, maxElements: CENSUS_MAX_ELEMENTS })})
        .catch((e) => ({ error: String(e && e.message || e) }));
    }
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

/** Whether an item reaches a window's edge: a ground, a band or a picture bled off the page. */
function atEdge(item, vw) {
  return item.x0 <= 0 || item.x1 >= vw;
}

/** Whether one item stands inside the other in the document. */
function nested(a, b) {
  return a.p === b.p || a.p.startsWith(`${b.p}.`) || b.p.startsWith(`${a.p}.`);
}

/** The outermost of a list of entries `{ p, size }` (none inside another), the largest first, at most `list`. */
function outermost(entries, list) {
  const outer = [];
  for (const d of [...entries].sort((a, b) => a.p.split('.').length - b.p.split('.').length || b.size - a.size)) {
    if (!outer.some((o) => d.p === o.p || d.p.startsWith(`${o.p}.`))) outer.push(d);
  }
  return outer.sort((a, b) => b.size - a.size).slice(0, list);
}

/**
 * What stands beside an item of one read, in the same band of the page (they
 * share a quarter of the shorter one's height), the page's own header, footer
 * and navigation and what moves left out: the empty stretch to its right up to the
 * nearest thing there (`gap`, with that thing as `next`; null where nothing is
 * there or something lies across), and the extent of the band they make
 * together (`x0`, `x1`), with whether the item is the `first` of it from the left
 * and `alone` in it. What spans the whole window is the ground under it.
 */
function besideOf(item, read) {
  const near = read.items.filter((o) =>
    !o.moving && !o.frame && !(o.x0 <= 0 && o.x1 >= read.vw) &&
    Math.min(o.y1, item.y1) - Math.max(o.y0, item.y0) >= Math.min(o.y1 - o.y0, item.y1 - item.y0) / 4 && !nested(o, item));
  const right = near.filter((o) => o.x0 >= item.x1).sort((a, b) => a.x0 - b.x0)[0];
  const across = right && near.some((o) => o.x0 < item.x1 && o.x1 > item.x1);
  const band = [item, ...near];
  const x0 = Math.max(0, Math.min(...band.map((o) => o.x0)));
  const x1 = Math.min(read.vw, Math.max(...band.map((o) => o.x1)));
  return { next: right, gap: right && !across ? right.x0 - item.x1 : null, x0, x1, first: band.every((o) => o.x0 >= item.x0), alone: band.length === 1 };
}

/**
 * One viewport's read and one wider window's → how the page takes the wider
 * window, and what usually goes wrong there by accident.
 *
 * `way` is what most of what stands clear of the edges does: `centred` (it
 * keeps its width, the wider window adding ground at each side), `grows` (every
 * width and every distance from the middle multiplied by `times`, up to the
 * window's own ratio), or `widens` (its parts grow, move apart or rearrange, each
 * by its own measure: a page that grows its pictures more than its text goes
 * here, as one that spreads does);
 * `others` counts those that do otherwise, `listed` the outermost of them.
 *
 * `marks`, each `{ kind, p, label, size, … }`, are the accidents, the outermost
 * of each kind listed (`marked` counts them all):
 * - `gap`: an empty stretch between two things side by side that takes a larger
 *   share of the wider window than it took of the narrower one;
 * - `side`: a thing outside any card, with whatever stands beside it, left further to one side;
 * - `line`: running text on a line of more than `HOLD_LINE_CHARS` characters;
 * - `zoomed`: text, a headline's too, that grew with the window past `HOLD_TEXT_PX`, by more than `HOLD_TEXT_GROWN`;
 * - `short`: a ground or a picture that ran to an edge of the window and stops short of that edge of the wider one.
 *
 * The page's own header, footer and navigation, which may well stand at both ends of a
 * wide window, are not read for `gap` and `side`; nor are things in a row wider
 * than the window, and what moves is left out of everything.
 */
export function holdReport({ narrow, wide }, { list = HOLD_LIST } = {}) {
  const span = (read) => {
    const content = read.items.filter((i) => !i.moving && !i.row && !atEdge(i, read.vw));
    if (content.length === 0) return null;
    const x0 = Math.min(...content.map((i) => i.x0));
    const x1 = Math.max(...content.map((i) => i.x1));
    return { x0, x1, left: x0, right: read.vw - x1 };
  };
  const before = new Map(narrow.items.map((i) => [`${i.p}|${i.k}`, i]));
  let edge = 0;
  let moving = 0;
  const pairs = [];
  const marks = { gap: [], side: [], line: [], zoomed: [], short: [] };
  for (const w of wide.items) {
    const n = before.get(`${w.p}|${w.k}`);
    if (w.moving || (n && n.moving)) {
      moving += 1;
      continue;
    }
    if (w.c > HOLD_LINE_CHARS) marks.line.push({ p: w.p, label: w.l, size: w.c, chars: w.c });
    if (!n) continue;
    if (w.f > HOLD_TEXT_PX && w.f > n.f * HOLD_TEXT_GROWN) marks.zoomed.push({ p: w.p, label: w.l, size: w.f, was: n.f });
    const nEdge = atEdge(n, narrow.vw);
    const wEdge = atEdge(w, wide.vw);
    const short = (n.x0 <= 0 && w.x0 > 0) || (n.x1 >= narrow.vw && w.x1 < wide.vw);
    if (short && !n.row) marks.short.push({ p: w.p, label: w.l, size: Math.max(w.x0, wide.vw - w.x1), left: w.x0, right: wide.vw - w.x1 });
    if (nEdge && wEdge) edge += 1;
    else if (!(n.row && w.row)) pairs.push({ n, w });
  }

  // How the page takes the wider window: the way most of its things go.
  const ratio = wide.vw / narrow.vw;
  const middle = (i, vw) => (i.x0 + i.x1) / 2 - vw / 2;
  const goes = (times, tolerance) => ({ n, w }) =>
    Math.abs((w.x1 - w.x0) - times * (n.x1 - n.x0)) <= tolerance &&
    Math.abs(middle(w, wide.vw) - times * middle(n, narrow.vw)) <= tolerance;
  const ratios = pairs.filter(({ n }) => n.x1 - n.x0 >= 40).map(({ n, w }) => (w.x1 - w.x0) / (n.x1 - n.x0)).sort((a, b) => a - b);
  const times = Math.min(ratio, ratios.length > 0 ? ratios[Math.floor(ratios.length / 2)] : 1);
  const centred = goes(1, HOLD_TOLERANCE_PX);
  const grows = goes(times, Math.max(HOLD_TOLERANCE_PX, wide.vw * HOLD_TOLERANCE_SHARE));
  const count = (test) => pairs.filter(test).length;
  let way = 'widens';
  let test = () => true;
  if (count(centred) * 2 > pairs.length || pairs.length === 0) [way, test] = ['centred', centred];
  else if (times > 1.02 && count(grows) * 2 > pairs.length) [way, test] = ['grows', grows];
  const others = pairs.filter((pair) => !test(pair)).map(({ n, w }) => ({
    p: w.p, label: w.l, k: w.k, from: [n.x0, n.x1], to: [w.x0, w.x1],
    size: Math.max(Math.abs((w.x1 - w.x0) - (n.x1 - n.x0)), Math.abs(middle(w, wide.vw) - middle(n, narrow.vw))),
  }));

  const cards = pairs.map(({ w }) => w).filter((w) => w.k === 'box');
  for (const { n, w } of pairs) {
    if (w.frame) continue;
    const [nb, wb] = [besideOf(n, narrow), besideOf(w, wide)];
    if (wb.gap !== null && nb.gap !== null) {
      const [was, share] = [nb.gap / narrow.vw, wb.gap / wide.vw];
      if (share >= HOLD_GAP_SHARE && share - was >= HOLD_GROWN) marks.gap.push({ p: w.p, label: w.l, next: wb.next.l, size: wb.gap, was, share });
    }
    // What stands in a card goes where the card goes.
    if (!wb.first || cards.some((c) => w.p.startsWith(`${c.p}.`))) continue;
    // The share of the window by which one margin of the band is larger than the other.
    const lean = (2 * middle(wb, wide.vw)) / wide.vw;
    const leaned = (2 * middle(nb, narrow.vw)) / narrow.vw;
    const further = lean * leaned < 0 ? Math.abs(lean) : Math.abs(lean) - Math.abs(leaned);
    if (Math.abs(lean) >= HOLD_GAP_SHARE && further >= HOLD_GROWN) {
      marks.side.push({ p: w.p, label: w.l, alone: wb.alone, size: Math.abs(lean) * wide.vw, from: [nb.x0, narrow.vw - nb.x1], to: [wb.x0, wide.vw - wb.x1] });
    }
  }
  const marked = Object.values(marks).reduce((sum, m) => sum + m.length, 0);
  return {
    narrow: narrow.vw, wide: wide.vw, way, times: way === 'grows' ? times : 1, ratio, spans: [span(narrow), span(wide)],
    count: pairs.length, others: others.length, listed: outermost(others, list), edge, moving,
    marks: Object.entries(marks).flatMap(([kind, m]) => outermost(m, list).map((d) => ({ kind, ...d }))), marked, holds: marked === 0,
  };
}

const percent = (share) => `${Math.round(share * 100)} %`;

/** One mark in words. */
function markLine(m) {
  if (m.kind === 'gap') return `gap · ${m.label} | ${m.next} · ${m.size} px between them, ${percent(m.was)} → ${percent(m.share)} of the window`;
  if (m.kind === 'side') return `to one side · ${m.label} · ${m.alone ? 'nothing beside it' : 'with what stands beside it'}, margins ${m.from.join(' | ')} → ${m.to.join(' | ')}`;
  if (m.kind === 'line') return `long line · ${m.label} · about ${m.chars} characters on a line`;
  if (m.kind === 'zoomed') return `zoomed in · ${m.label} · text of ${m.was} px grew to ${m.size} px`;
  return `stops short · ${m.label} · at the window's edge before, now margins ${m.left} | ${m.right}`;
}

/** The printed lines for one page's `--hold` job: a verdict per wider window. */
export function formatHold(key, job) {
  if (job.error) return [`hold ${key} · read failed: ${job.error}`];
  const spanText = (sp) => (sp ? `x ${sp.x0}–${sp.x1} (${sp.x1 - sp.x0} px, margins ${sp.left} | ${sp.right})` : 'nothing clear of the edges');
  return job.wider.flatMap((wide) => {
    const r = holdReport({ narrow: job.narrow, wide });
    const way = r.way === 'centred' ? 'stays its size, centred' : r.way === 'grows' ? `grows ×${r.times.toFixed(2)} (the window ×${r.ratio.toFixed(2)})` : 'widens: its parts grow, move apart or rearrange, each by its own measure';
    const out = [`hold ${key.replace(/@\d+$/, '')} · ${r.narrow} → ${r.wide} px · ${way} · ${r.holds ? 'holds ✓' : `✗ ${r.marked} mark(s)`}`];
    out.push(`  content · ${spanText(r.spans[0])} → ${spanText(r.spans[1])}`);
    out.push(`  at the window's edges at both widths · ${r.edge} · moving, left out · ${r.moving}`);
    for (const m of r.marks) out.push(`  ✗ ${markLine(m)}`);
    if (r.marked > r.marks.length) out.push(`  … and ${r.marked - r.marks.length} more marks inside or smaller`);
    if (r.others > 0) out.push(`  ${r.others} of ${r.count} go another way: ${r.listed.map((d) => `${d.label}${d.k === 'text' ? ' (text)' : ''} x ${d.from[0]}–${d.from[1]} → ${d.to[0]}–${d.to[1]}`).join('; ')}`);
    return out;
  });
}

/** The printed report: one block per page × viewport, then one line per page for the sweep. */
export function formatResults(results, { pages, sweep, tokens = null }) {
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
    if (r.census) out.push(...formatCensus(r.census, { tokens }));
    if (r.overflow) {
      const o = r.overflow;
      out.push(
        o.overflowPx > 0
          ? `  overflow: scrolls sideways by ${o.overflowPx} px (scrollWidth ${o.scrollWidth}, viewport ${o.clientWidth}); widest: ${o.offenders.map((f) => `${f.element} → ${f.right}`).join(', ')}`
          : `  overflow: none (scrollWidth ${o.scrollWidth}, viewport ${o.clientWidth})`,
      );
    }
  }
  for (const [key, job] of Object.entries(results.hold || {})) out.push(...formatHold(key, job));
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
