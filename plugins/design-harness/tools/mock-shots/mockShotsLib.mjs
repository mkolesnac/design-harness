/**
 * Pure halves of `mock-shots` — no browser, no server, no file system — so
 * they can be unit-tested (`mock-shots.test.mjs`): the argument parsing, the
 * viewport list, the capture file names, the comparison sheet's HTML and the
 * Playwright code the CLI hands to `playwright-cli run-code`.
 *
 * The CLI exists because a design run draws its screens as standalone HTML pages
 * and must capture them at the surface's viewports, some beside the current page or
 * a reference; written by hand, that is a capture script and a comparison sheet per
 * pass.
 */

import { hideCssLines } from '../../lib/browser/devStrip.mjs';

/**
 * Viewports captured when neither the run nor the surface names any (the CLI
 * passes `surfaces.<s>.viewports.default` in their place), as `WIDTHxHEIGHT`.
 */
export const DEFAULT_VIEWPORTS = ['1366x768', '390x844'];

/** The comparison sheet is captured this wide so three columns stay readable. */
export const COMPARE_SHEET_WIDTH = 1800;

/**
 * The longest `--element` waits after scrolling a match into view before its
 * capture: a piece that plays an entry motion shows its rewound start until it
 * has been in view, so the capture waits for the piece at rest — until
 * nothing on the page animates (`settleLines`), at most this long. A piece whose
 * motion has already played on the scroll-through is captured at once.
 */
export const DEFAULT_ELEMENT_WAIT_MS = 3000;

/** The longest the scroll-through waits at its end for entry motions to finish. */
export const SCROLL_SETTLE_CAP_MS = 2000;

/**
 * Time between two frames of `--frames`. On our own page the animations are held
 * while a frame is taken, so this is the motion's own time between them; on
 * another site's, the capture's time comes on top.
 */
export const DEFAULT_FRAME_INTERVAL_MS = 400;

/**
 * How long `--sweep` lets a piece settle after the pointer reaches each of its
 * stations: a picture that eases after the pointer comes to rest within about
 * a second.
 */
export const SWEEP_SETTLE_MS = 1500;

/**
 * The step of `--scroll-frames`' walk down the page, in px: fine enough that a
 * piece held while the page scrolls is measured to within a step.
 */
export const SCROLL_WALK_STEP_PX = 20;

/**
 * How long `--scroll-frames` waits at each position for a piece the scroll redraws: long
 * enough for one whose drawing eases toward the scroll position to have arrived.
 */
export const SCROLL_SETTLE_MS = 1000;

/** How long `--scroll-frames` watches a piece at one scroll position to say whether it moves with the page at rest. */
export const SCROLL_REST_WATCH_MS = 1000;

/**
 * The wheel pass of `--scroll-frames`: the page is scrolled through the piece by
 * wheel notches of this many px, this many ms apart, as a visitor's mouse wheel
 * does, while every display frame's interval is recorded.
 */
export const WHEEL_NOTCH_PX = 100;
export const WHEEL_NOTCH_MS = 300;

/** A display frame longer than this (ms) is a frame the visitor sees stall: a 60 Hz frame is 16.7. */
export const SLOW_FRAME_MS = 25;

/**
 * Whether the browser draws without a graphics processor, from its WebGL renderer's
 * name (SwiftShader, llvmpipe, a software rasterizer, or '' for no WebGL at all): a cloud
 * container's browser does, and there a canvas that runs smoothly on a visitor's
 * machine can take several frames to draw, so its frame times judge the machine, not
 * the page. Pure.
 */
export function softwareRenderer(renderer) {
  if (renderer === null || renderer === undefined) return false; // not read: judged as before
  return renderer === '' || /swiftshader|llvmpipe|softpipe|software|microsoft basic render/i.test(String(renderer));
}

/**
 * What the wheel pass's frame intervals (ms) come to: how many frames, the 95th
 * percentile interval, the slowest, and the share of frames slower than
 * `SLOW_FRAME_MS`. Pure.
 */
export function frameStats(intervals) {
  const iv = intervals.filter((x) => Number.isFinite(x) && x > 0).sort((a, b) => a - b);
  if (iv.length === 0) return { frames: 0, p95: 0, slowest: 0, slowShare: 0 };
  const p95 = iv[Math.min(iv.length - 1, Math.ceil(iv.length * 0.95) - 1)];
  const slow = iv.filter((x) => x > SLOW_FRAME_MS).length;
  return { frames: iv.length, p95: Math.round(p95), slowest: Math.round(iv[iv.length - 1]), slowShare: slow / iv.length };
}

/** The stations of `--sweep`, as a share of the piece's width, at half its height. */
export const SWEEP_STATIONS = [
  ['left', 0.1],
  ['centre', 0.5],
  ['right', 0.9],
];

/**
 * Parse `argv` (without node and the script) into the run's options.
 * Returns `{ error }` for anything the CLI should refuse, so the caller prints
 * usage without this module touching `process`.
 */
export function parseArgs(argv, { viewports = DEFAULT_VIEWPORTS } = {}) {
  const opts = {
    dir: null,
    pages: [],
    viewports: [...viewports],
    // Per process: playwright-cli session names are machine-wide, so two runs at
    // once (two agents, two worktree sessions) under one fixed name share a browser
    // and the first to finish closes the other's.
    session: `mock-shots-${process.pid}`,
    port: 0,
    compare: null,
    out: null,
    base: null,
    slices: false,
    element: null,
    elements: [],
    elementWait: DEFAULT_ELEMENT_WAIT_MS,
    frames: 0,
    frameInterval: DEFAULT_FRAME_INTERVAL_MS,
    keepFixed: false,
    css: [],
    cssFiles: [],
    dismissConsent: false,
    reducedMotion: false,
    sweep: false,
    scrollFrames: 0,
  };
  const rest = [];
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    const next = () => {
      i += 1;
      if (i >= argv.length) return undefined;
      return argv[i];
    };
    if (arg === '--pages') {
      const v = next();
      if (!v) return { error: '--pages needs a comma-separated list of files' };
      opts.pages = splitList(v);
    } else if (arg === '--viewports') {
      const v = next();
      if (!v) return { error: '--viewports needs a comma-separated list like 1366x768,390x844' };
      opts.viewports = splitList(v);
    } else if (arg === '--session') {
      const v = next();
      if (!v) return { error: '--session needs a name' };
      opts.session = v;
    } else if (arg === '--port') {
      const v = Number(next());
      if (!Number.isInteger(v) || v < 0 || v > 65535) return { error: '--port needs an integer 0–65535 (0 picks a free one)' };
      opts.port = v;
    } else if (arg === '--out') {
      const v = next();
      if (!v) return { error: '--out needs a directory' };
      opts.out = v;
    } else if (arg === '--compare') {
      const v = next();
      if (!v) return { error: '--compare needs NAME:image1,image2,… (images are paths or page captures like d1@1366-first)' };
      if (opts.compare) return { error: 'one --compare per call: a second one in the same call overwrote the first sheet, so run each as its own call' };
      const parsed = parseCompareSpec(v);
      if (parsed.error) return parsed;
      opts.compare = parsed;
    } else if (arg === '--base') {
      const v = next();
      if (!v || !/^https?:\/\/[^\s/]+/.test(v)) return { error: '--base needs a server URL like http://localhost:4321' };
      opts.base = v.replace(/\/+$/, '');
    } else if (arg === '--slices') {
      opts.slices = true;
    } else if (arg === '--element') {
      const v = next();
      if (!v) return { error: '--element needs a CSS selector, e.g. "figure.win"' };
      const group = parseElementGroup(v);
      if (group.error) return group;
      if (opts.elements.some((g) => g.name === group.name)) {
        return { error: `--element group "${group.name}" is given twice; name each group (NAME=SELECTOR)` };
      }
      opts.elements.push(group);
      if (!opts.element) opts.element = group.selector;
    } else if (arg === '--dismiss-consent') {
      opts.dismissConsent = true;
    } else if (arg === '--reduced-motion') {
      opts.reducedMotion = true;
    } else if (arg === '--sweep') {
      opts.sweep = true;
    } else if (arg === '--keep-fixed') {
      opts.keepFixed = true;
    } else if (arg === '--element-wait') {
      const v = Number(next());
      if (!Number.isInteger(v) || v < 0 || v > 60000) return { error: '--element-wait needs milliseconds 0–60000' };
      opts.elementWait = v;
    } else if (arg === '--frames') {
      const v = Number(next());
      if (!Number.isInteger(v) || v < 2 || v > 60) return { error: '--frames needs a frame count 2–60' };
      opts.frames = v;
    } else if (arg === '--scroll-frames') {
      const v = Number(next());
      if (!Number.isInteger(v) || v < 2 || v > 60) return { error: '--scroll-frames needs a frame count 2–60' };
      opts.scrollFrames = v;
    } else if (arg === '--frame-interval') {
      const v = Number(next());
      if (!Number.isInteger(v) || v < 50 || v > 10000) return { error: '--frame-interval needs milliseconds 50–10000' };
      opts.frameInterval = v;
    } else if (arg === '--css') {
      const v = next();
      if (!v) return { error: '--css needs CSS rules, e.g. ".hero h1{visibility:hidden!important}"' };
      opts.css.push(v);
    } else if (arg === '--css-file') {
      const v = next();
      if (!v) return { error: '--css-file needs the path of a stylesheet' };
      opts.cssFiles.push(v);
    } else if (arg.startsWith('--')) {
      return { error: `unknown option ${arg}` };
    } else {
      rest.push(arg);
    }
  }
  if (rest.length !== 1) return { error: 'exactly one <dir> is required' };
  opts.dir = rest[0];
  for (const vp of opts.viewports) {
    if (!parseViewport(vp)) return { error: `viewport "${vp}" is not WIDTHxHEIGHT` };
  }
  if (opts.pages.length === 0 && !opts.compare) {
    return { error: 'nothing to do: pass --pages and/or --compare' };
  }
  if (opts.frames > 0 && !opts.element) {
    return { error: '--frames needs --element: the frames follow each matching piece as it moves' };
  }
  if (opts.sweep && !opts.element) {
    return { error: '--sweep needs --element: the pointer crosses each matching piece' };
  }
  if (opts.sweep && (opts.frames > 0 || opts.dismissConsent)) {
    return { error: '--sweep is a capture of its own: give it without --frames and --dismiss-consent' };
  }
  if (opts.scrollFrames > 0 && !opts.element) {
    return { error: '--scroll-frames needs --element: the frames follow each matching piece as the page scrolls past it' };
  }
  if (opts.scrollFrames > 0 && (opts.frames > 0 || opts.sweep || opts.dismissConsent)) {
    return { error: '--scroll-frames is a capture of its own: give it without --frames, --sweep and --dismiss-consent' };
  }
  if (opts.reducedMotion && opts.dismissConsent) {
    return { error: '--reduced-motion checks our own page; --dismiss-consent is for another site: give one of them' };
  }
  if (opts.base) {
    for (const p of opts.pages) {
      if (!p.startsWith('/')) return { error: `with --base every page is a path starting with "/", not "${p}"` };
    }
  }
  return opts;
}

/**
 * The URL one page is loaded from: a mock is served from this run's static
 * server as `<serverUrl>/<file>`; with `--base`, a page is a path on that site.
 */
export function pageUrl(page, { base, serverUrl }) {
  return base ? `${base}${page}` : `${serverUrl}/${page}`;
}

function splitList(value) {
  return value
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
}

/** `1366x768` → `{ width: 1366, height: 768 }`; anything else → null. */
export function parseViewport(value) {
  const m = /^(\d{3,4})x(\d{3,4})$/.exec(value);
  if (!m) return null;
  return { width: Number(m[1]), height: Number(m[2]) };
}

/**
 * `NAME:a.png,b.png` → `{ name, images }`. An image may be a path, or a
 * reference to a capture this run makes, `page@WIDTH-first` / `page@WIDTH-full`,
 * which `resolveCompareImages` turns into the capture's path.
 */
export function parseCompareSpec(value) {
  const idx = value.indexOf(':');
  if (idx <= 0) return { error: '--compare needs NAME:image1,image2,…' };
  const name = value.slice(0, idx).trim();
  const images = splitList(value.slice(idx + 1));
  if (!/^[A-Za-z0-9_.-]+$/.test(name)) return { error: `comparison name "${name}" may use letters, digits, dot, dash and underscore` };
  if (images.length === 0) return { error: '--compare needs at least one image' };
  return { name, images };
}

/**
 * The stem a page's captures are named after: `d1.html` → `d1`, `sub/x.html` →
 * `sub-x`; a site path `/features/invoices/` → `features-invoices`, `/` → `index`,
 * and a query string is dropped (`/check?v=1` → `check`).
 */
export function pageStem(page) {
  const stem = page
    .replace(/[?#].*$/, '')
    .replace(/\.html?$/i, '')
    .replace(/^[\\/]+|[\\/]+$/g, '')
    .replace(/[\\/]+/g, '-')
    .replace(/[^A-Za-z0-9_.-]+/g, '_');
  return stem || 'index';
}

/** File name of one capture: `<stem>-<width>-first.png` or `-full.png`. */
export function captureName(page, viewport, kind) {
  const vp = typeof viewport === 'string' ? parseViewport(viewport) : viewport;
  return `${pageStem(page)}-${vp.width}-${kind}.png`;
}

/**
 * Prefix of one page's element captures: `<stem>-<width>-el` + `01.png`, `02.png`
 * … in document order (the count depends on the page, so files are listed after
 * the run, as slices are).
 */
export function elementPrefix(page, viewport, name = 'el') {
  const vp = typeof viewport === 'string' ? parseViewport(viewport) : viewport;
  return `${pageStem(page)}-${vp.width}-${name}`;
}

/**
 * Whether a file name is one of a prefix's numbered captures (`<prefix>01.png`,
 * or a filmstrip frame `<prefix>01-f03.png`) — exact, so the `el` group never
 * lists a group named `elements`, nor the slices' `-s` prefix a group `sections`.
 */
export function isNumberedCapture(fileName, prefix) {
  if (!fileName.startsWith(prefix)) return false;
  return /^\d{2}(-f\d{2}|-s\d{2}|-(left|centre|right))?\.png$/.test(fileName.slice(prefix.length));
}

/** Every capture a run produces, in order, as `{ page, viewport, kind, file }`. */
export function planCaptures(pages, viewports) {
  const out = [];
  for (const page of pages) {
    for (const vpText of viewports) {
      const viewport = parseViewport(vpText);
      for (const kind of ['first', 'full']) {
        out.push({ page, viewport, kind, file: captureName(page, viewport, kind) });
      }
    }
  }
  return out;
}

/**
 * Turn each `--compare` image into a path. A `page@WIDTH-kind` reference points
 * at this run's capture under `shotsDir`; anything else is taken as a path.
 */
export function resolveCompareImages(images, shotsDir) {
  return images.map((img) => {
    const m = /^([^@]+)@(\d{3,4})-(first|full)$/.exec(img);
    if (!m) return img;
    return `${shotsDir}/${captureName(m[1], { width: Number(m[2]) }, m[3])}`;
  });
}

/** A grid of labelled images, three to a row, on a neutral ground. */
export function buildCompareHtml(entries) {
  const cells = entries
    .map(
      ({ label, src }) =>
        `<div class="c"><h4>${escapeHtml(label)}</h4><img src="${escapeAttr(src)}" alt=""></div>`,
    )
    .join('\n');
  return `<!doctype html><html><head><meta charset="utf-8"><title>compare</title><style>
body{margin:0;background:#ddd;font-family:system-ui}
.r{display:grid;grid-template-columns:repeat(3,1fr);gap:16px;padding:16px}
.c h4{margin:0 0 6px;font-size:14px;font-weight:600;color:#222}
.c img{width:100%;display:block;box-shadow:0 2px 10px rgba(0,0,0,.3)}
</style></head><body><div class="r">
${cells}
</div></body></html>
`;
}

/** The label a comparison cell shows for an image path: its file name without extension. */
export function compareLabel(src) {
  const base = src.split(/[\\/]/).pop() || src;
  return base.replace(/\.(png|jpe?g|webp)$/i, '');
}

export function escapeHtml(s) {
  return String(s).replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]);
}

export function escapeAttr(s) {
  return escapeHtml(s).replace(/"/g, '&quot;');
}

/**
 * Turns the page's smooth scrolling off for the capture. Under a site's
 * `scroll-behavior: smooth` every `window.scrollTo` and `scrollIntoView`
 * animates and holds Playwright's next call ~400 ms, which made a long page's
 * scroll-through three to four times slower than its own waits. A page at rest
 * looks the same either way.
 *
 * The dev server's own chrome (a framework's dev toolbar) is hidden by the CSS
 * of the surface's framework preset (`lib/browser/devStrip.mjs`), passed in as
 * `hideCss`.
 */
export const INSTANT_SCROLL_CSS = 'html,body{scroll-behavior:auto!important}';

/**
 * Waits until nothing on the page animates, at most `timeoutMs`: two animation
 * frames first, so an entry motion an IntersectionObserver starts on the scroll
 * just made has begun, then until `document.getAnimations()` holds nothing
 * running. A motion that never ends (a loop) waits the whole cap, as the fixed
 * hold it replaces always did.
 */
export function settleLines(timeoutMs, indent) {
  return [
    `${indent}await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));`,
    `${indent}await page.waitForFunction(() => !document.getAnimations().some((a) => a.playState === 'running'), null, { timeout: ${Number(timeoutMs)} }).catch(() => {});`,
  ];
}

/**
 * Names of an `--element` group that would collide with a capture's own file
 * names (`-first`, `-full`, the slices' `-s01`).
 */
const RESERVED_GROUP_NAMES = new Set(['s', 'first', 'full']);

/**
 * Reads one `--element` value: `NAME=SELECTOR` names the group its captures are
 * filed under (`index-1366-NAME01.png`), a bare selector files them under `el`.
 * A CSS selector never starts with a bare word followed by `=` — an attribute
 * test sits in brackets — so the prefix cannot be mistaken for one.
 */
export function parseElementGroup(value) {
  const m = /^([a-z][a-z0-9-]*)=(.+)$/.exec(value);
  const name = m ? m[1] : 'el';
  const selector = (m ? m[2] : value).trim();
  if (!selector) return { error: '--element needs a CSS selector, e.g. "figure.win" or "sections=section.x"' };
  if (RESERVED_GROUP_NAMES.has(name)) return { error: `--element group name "${name}" is reserved` };
  return { name, selector };
}

/**
 * Run on an `--element` match right before it is captured: hides every element
 * that is `position: fixed` or `sticky` at that moment and neither is the match
 * nor contains it (a floating header that sits over the piece once the page has
 * scrolled), and returns how many it hid. `RESTORE_FIXED_FN` undoes it after
 * the shot. A floating header painted over a captured piece is otherwise read
 * by a blind reader as part of the piece. `--keep-fixed` turns it off.
 */
export const HIDE_FIXED_OUTSIDE_FN = `(target) => {
  let n = 0;
  for (const node of document.querySelectorAll('body *')) {
    if (node === target || node.contains(target) || target.contains(node)) continue;
    const pos = getComputedStyle(node).position;
    if (pos !== 'fixed' && pos !== 'sticky') continue;
    node.setAttribute('data-mockshots-hidden', node.style.getPropertyValue('visibility') || '');
    node.style.setProperty('visibility', 'hidden', 'important');
    n += 1;
  }
  return n;
}`;

export const RESTORE_FIXED_FN = `() => {
  for (const node of document.querySelectorAll('[data-mockshots-hidden]')) {
    const prev = node.getAttribute('data-mockshots-hidden');
    if (prev) node.style.setProperty('visibility', prev); else node.style.removeProperty('visibility');
    node.removeAttribute('data-mockshots-hidden');
  }
}`;

/**
 * The stylesheet `--css` and `--css-file` add to every page before it is
 * captured or measured: the rules given on the command line, then each file's
 * text, in the order given. This is how a run hides the words over a photograph
 * to read the ground under them, or shows a page under a changed token, without
 * a hand-written `run-code` script. Empty when neither option was passed.
 */
export function joinInjectedCss(rules = [], fileTexts = []) {
  return [...rules, ...fileTexts].map((t) => String(t).trim()).filter(Boolean).join('\n');
}

/**
 * The line that adds the run's own stylesheet to a freshly loaded page, or
 * nothing when the run has none. `measureLib.mjs` uses it too.
 */
export function injectedCssLines(css, indent) {
  return css ? [`${indent}await page.addStyleTag({ content: ${JSON.stringify(css)} });`] : [];
}

/**
 * How plainly a button's words close a cookie or consent dialog: 3 for a
 * refusal (reject, decline, necessary only), 2 for an acceptance, 1 for a bare
 * close, 0 for anything else (settings, a policy link, a choice that pays or
 * subscribes, a sentence). The
 * refusal is pressed first: it closes the dialog without consenting to the
 * tracking a capture does not need. Run inside the page by `consentPass`.
 */
export function consentButtonRank(text) {
  const t = String(text ?? '').replace(/\s+/g, ' ').trim().toLowerCase();
  if (!t || t.length > 48) return 0;
  if (/settings|preferences|manage|customi[sz]e|options|learn more|more info|policy|details|choices/.test(t)) return 0;
  // A choice that costs or signs up ("Reject all and subscribe") leads to a paywall, not past the dialog.
  if (/subscri|\bpay|purchase|\bbuy\b|sign (in|up)|log ?in|register|account/.test(t)) return 0;
  if (/^(reject|decline|deny|refuse|disagree|disallow|do not accept|don't accept|no,? thanks)\b/.test(t)) return 3;
  if (/\b(only|just) (the )?(strictly )?(necessary|essential|required)\b|\b(necessary|essential|required) (cookies )?only\b|^continue without\b/.test(t)) return 3;
  if (/^(accept|allow|agree|i agree|i accept|i understand|understood|ok|okay|got it|consent|yes)\b/.test(t)) return 2;
  if (/^(close|dismiss|×|✕|✖|x)$/.test(t) || /^(close|dismiss) (the )?(cookie|consent|banner|notice|dialog)/.test(t)) return 1;
  return 0;
}

/**
 * One pass over a page's frame for a cookie or consent dialog, run in the page
 * (with `consentButtonRank` beside it, `CONSENT_PASS_FN`). A dialog is an element
 * that floats over the page (`position: fixed`, an open `<dialog>`, `aria-modal`),
 * or one whose id, class or label names a cookie or consent and that holds a
 * button that closes it, and whose words speak of cookies, consent or privacy
 * choices; open shadow roots are searched too, so a consent tool drawn in one is
 * found. With `click`, the best button of each dialog is pressed (a refusal
 * before an acceptance before a close). Without, every dialog still showing is
 * hidden, with a frame (an `<iframe>` a consent tool draws in, floating over
 * the page) and a dimmed backdrop left over the page once one is hidden. A
 * frame's own document, a consent tool's iframe, is one dialog where it speaks
 * of cookies and holds little else. Returns what it pressed and how many
 * elements it hid.
 */
export function consentPass({ click, main }) {
  const WORDS = /\b(cookies?|consent|gdpr|ccpa|tracking technolog\w*|your privacy|privacy (choices|preferences|settings))\b/i;
  const NAMED = /cookie|consent|gdpr|\bcmp\b|onetrust|cookiebot|didomi|usercentrics|truste|osano|quantcast|iubenda|termly|cookieyes|sp_message/i;
  const els = [];
  const walk = (root) => {
    for (const el of root.querySelectorAll('*')) {
      els.push(el);
      if (el.shadowRoot) walk(el.shadowRoot);
    }
  };
  walk(document);
  const shown = (el) => {
    const r = el.getBoundingClientRect();
    if (r.width < 2 || r.height < 2) return false;
    const cs = getComputedStyle(el);
    return cs.display !== 'none' && cs.visibility !== 'hidden' && Number(cs.opacity) > 0.05;
  };
  const words = (el) => String(el.innerText || '').replace(/\s+/g, ' ').trim();
  const floats = (el) => getComputedStyle(el).position === 'fixed' || (el.tagName === 'DIALOG' && el.open) || el.getAttribute('aria-modal') === 'true';
  const named = (el) => NAMED.test([el.id, typeof el.className === 'string' ? el.className : '', el.getAttribute('aria-label') || ''].join(' '));
  const buttonsIn = (root) => {
    const out = [];
    const take = (r) => {
      for (const b of r.querySelectorAll('button, [role="button"], a, input[type="button"], input[type="submit"]')) {
        if (b.tagName === 'A') {
          const href = b.getAttribute('href');
          if (href && !href.startsWith('#') && !href.startsWith('javascript:')) continue;
        }
        if (!shown(b)) continue;
        const label = words(b) || b.value || b.getAttribute('aria-label') || b.title || '';
        const rank = consentButtonRank(label);
        if (rank > 0) out.push({ b, label: label.trim(), rank });
      }
      for (const el of r.querySelectorAll('*')) if (el.shadowRoot) take(el.shadowRoot);
    };
    take(root);
    if (root.shadowRoot) take(root.shadowRoot);
    return out;
  };
  const dialogs = [];
  for (const el of els) {
    if (el === document.body || el === document.documentElement) continue;
    const isFloat = floats(el);
    if (!isFloat && !named(el)) continue;
    if (!shown(el)) continue;
    const text = words(el);
    if (!WORDS.test(text) || text.length > (isFloat ? 3000 : 1500)) continue;
    if (!isFloat && !buttonsIn(el).some((x) => x.rank >= 2)) continue;
    dialogs.push(el);
  }
  const outer = dialogs.filter((d) => !dialogs.some((o) => o !== d && o.contains(d)));
  if (!main && outer.length === 0 && document.body) {
    const text = words(document.body);
    if (WORDS.test(text) && text.length <= 3000) outer.push(document.body);
  }
  let pressed = null;
  let hidden = 0;
  if (click) {
    for (const d of outer) {
      if (d !== document.body && !shown(d)) continue;
      const best = buttonsIn(d).sort((a, b) => b.rank - a.rank)[0];
      if (!best) continue;
      best.b.click();
      if (!pressed) pressed = best.label;
    }
    return { pressed, hidden };
  }
  if (!main) return { pressed, hidden };
  const hide = (el) => {
    el.style.setProperty('display', 'none', 'important');
    hidden += 1;
  };
  for (const d of outer) if (shown(d)) hide(d);
  for (const f of els) {
    if (f.tagName !== 'IFRAME' || !shown(f)) continue;
    if (!NAMED.test([f.id, f.name, f.title, f.getAttribute('src') || '', typeof f.className === 'string' ? f.className : ''].join(' '))) continue;
    let top = null;
    for (let n = f; n && n !== document.body; n = n.parentElement) if (getComputedStyle(n).position === 'fixed') top = n;
    if (top) hide(top);
  }
  if (hidden > 0) {
    for (const el of els) {
      if (!el.isConnected || getComputedStyle(el).position !== 'fixed' || !shown(el) || words(el)) continue;
      if (el.querySelector('img, picture, video, canvas, svg, iframe')) continue;
      const r = el.getBoundingClientRect();
      if (r.width < innerWidth * 0.9 || r.height < innerHeight * 0.9) continue;
      const alpha = /rgba?\(([^)]+)\)/.exec(getComputedStyle(el).backgroundColor);
      const a = alpha ? Number(alpha[1].split(',')[3] ?? 1) : 0;
      if (a > 0.05 && a < 0.95) hide(el);
    }
  }
  return { pressed, hidden };
}

/** `consentPass` with the ranking it calls, as one function the run code holds. */
export const CONSENT_PASS_FN = `(args) => {\n${consentButtonRank.toString()}\nreturn (${consentPass.toString()})(args);\n}`;

/** Leads the run code's returned report of `--dismiss-consent`. */
export const CONSENT_REPORT_MARK = 'mock-shots-consent:';

/**
 * The run code's `dismissConsent(s, click)`: `consentPass` in every frame of
 * the page, a pause for the dialog to go (or the page to reload) after a
 * press, and each page's outcome kept for the report.
 */
function consentHelperLines() {
  return [
    `  const consentPassFn = ${CONSENT_PASS_FN};`,
    '  const consentReport = [];',
    '  const dismissConsent = async (s, click) => {',
    '    let pressed = null;',
    '    let hidden = 0;',
    '    for (const frame of page.frames()) {',
    '      const r = await frame.evaluate(consentPassFn, { click, main: frame === page.mainFrame() }).catch(() => null);',
    '      if (!r) continue;',
    '      pressed = pressed || r.pressed;',
    '      hidden += r.hidden;',
    '    }',
    '    if (pressed) {',
    "      await page.waitForLoadState('load').catch(() => {});",
    '      await page.waitForTimeout(800);',
    '    }',
    '    if (!pressed && !hidden) return;',
    '    const key = { url: s.url, width: s.viewport.width };',
    '    let e = consentReport.find((x) => x.url === key.url && x.width === key.width);',
    '    if (!e) { e = { ...key, pressed: null, hidden: 0 }; consentReport.push(e); }',
    '    e.pressed = e.pressed || pressed;',
    '    e.hidden += hidden;',
    '  };',
  ];
}

/**
 * The calls of `--dismiss-consent` at one point of a page's capture: with
 * `press`, a pass that presses each dialog's button and then one that hides
 * what is left; without, the hiding pass alone. Nothing without the option.
 */
function consentCallLines(on, indent, press) {
  if (!on) return [];
  return [...(press ? [`${indent}await dismissConsent(s, true);`] : []), `${indent}await dismissConsent(s, false);`];
}

/**
 * The report of `--dismiss-consent` read from `playwright-cli run-code`'s
 * output (JSON-encoded under `### Result`, or raw): one entry per page and
 * width where a dialog was pressed or hidden, or null when the output holds
 * none.
 */
export function parseConsentReport(stdout) {
  return parseMarkedReport(stdout, CONSENT_REPORT_MARK);
}

/** A JSON list the run code returned behind `mark`, from `playwright-cli`'s output; null where it is not there. */
function parseMarkedReport(stdout, mark) {
  const text = String(stdout ?? '');
  const candidates = [text];
  const at = text.indexOf('### Result');
  if (at !== -1) {
    const line = text.slice(at + '### Result'.length).trimStart().split('\n')[0];
    try {
      const decoded = JSON.parse(line);
      if (typeof decoded === 'string') candidates.unshift(decoded);
    } catch {
      // the raw text below
    }
  }
  for (const c of candidates) {
    const start = c.indexOf(mark);
    if (start === -1) continue;
    const rest = c.slice(start + mark.length);
    const end = rest.lastIndexOf(']');
    try {
      return JSON.parse(rest.slice(0, end + 1));
    } catch {
      return null;
    }
  }
  return null;
}

/** One line per page and width the report names, for the caller's notes. */
export function consentReportLines(report) {
  return (report || []).map((e) => {
    const did = [e.pressed ? `pressed "${e.pressed}"` : null, e.hidden ? `hid ${e.hidden} element${e.hidden === 1 ? '' : 's'}` : null].filter(Boolean);
    return `consent dialog on ${e.url} at ${e.width}: ${did.join(', ')}`;
  });
}

/** What the run code puts before its report of `--scroll-frames`. */
export const SCROLL_REPORT_MARK = 'mock-shots-scroll:';

/**
 * Where `--scroll-frames` films a piece, from its walk down the page: `seen` holds,
 * for each scroll position walked (in order, from the top), `[scrollY, top, bottom]`
 * of the piece in the window, and `vh` is the window's height. The piece is filmed
 * from the first position where it shows to the last, at `frames` positions evenly
 * apart; `heldPx` is the longest stretch of scrolling over which it stood at one
 * place in the window (a part held while the page scrolls past, as a sticky stage
 * is), 0 where it never did, and `heldFrom` the scroll position it began at; where
 * it held, a frame is added at 0.85 of the hold and one at its end, where the rules
 * that call it judge a held piece. Pure; the run code holds it as its text.
 */
export function scrollWalk(seen, vh, frames) {
  const shown = seen.filter(([, top, bottom]) => bottom > 0 && top < vh);
  if (shown.length === 0) return null;
  const start = shown[0][0];
  const end = shown[shown.length - 1][0];
  const positions = [];
  for (let f = 0; f < frames; f += 1) positions.push(Math.round(start + ((end - start) * f) / Math.max(1, frames - 1)));
  let heldPx = 0;
  let heldFrom = null;
  let run = 0;
  let runFrom = null;
  for (let i = 1; i < seen.length; i += 1) {
    const [y0, t0] = seen[i - 1];
    const [y1, t1, b1] = seen[i];
    const showing = b1 > 0 && t1 < vh;
    if (showing && y1 > y0 && Math.abs(t1 - t0) < 1) {
      if (run === 0) runFrom = y0;
      run += y1 - y0;
      if (run > heldPx) {
        heldPx = run;
        heldFrom = runFrom;
      }
    } else {
      run = 0;
    }
  }
  // A hold is judged at 0.85 of it and at its end: a frame is always taken there.
  if (heldPx > 0) {
    for (const y of [heldFrom + Math.round(heldPx * 0.85), heldFrom + heldPx]) if (!positions.includes(y)) positions.push(y);
    positions.sort((a, b) => a - b);
  }
  return { start, end, positions, heldPx, heldFrom };
}

/**
 * One line per piece `--scroll-frames` filmed: how long the page held it, whether
 * it moved with the page at rest, and the scroll position of each frame, so a
 * frame can be read against how far into the hold it was taken.
 */
export function scrollLine({ tag, heldPx, heldFrom = null, vh, still, positions = [], intervals = null, renderer = null }) {
  const screens = vh > 0 ? (heldPx / vh).toFixed(2) : '0.00';
  const span = heldPx > 0 && heldFrom !== null ? `, from ${Math.round(heldFrom)} to ${Math.round(heldFrom + heldPx)} px` : '';
  const at = positions.length ? `; frames at ${positions.map((y) => `${Math.round(y)}`).join(', ')} px` : '';
  let wheel = '';
  if (intervals) {
    const f = frameStats(intervals);
    const share = Math.round(f.slowShare * 100);
    const stalls = f.slowShare > 0.02 || f.p95 > SLOW_FRAME_MS;
    const verdict = softwareRenderer(renderer)
      ? ` (not judged: this browser draws without a graphics processor, ${renderer || 'no WebGL'})`
      : stalls ? ' (STALLS)' : '';
    wheel = `; wheel-scrolled: ${f.frames} display frames, 95% within ${f.p95} ms, slowest ${f.slowest} ms, ${share}% over ${SLOW_FRAME_MS} ms${verdict}`;
  }
  return `scroll, ${tag}: held for ${Math.round(heldPx)} px of scroll (${screens} screens${span}); ${still ? 'still at rest' : 'MOVES at rest'}${wheel}${at}`;
}

/** What the run code puts before its report of what moved under `--reduced-motion`. */
export const MOTION_REPORT_MARK = 'mock-shots-motion:';

/** An animation that ends within a display frame is instant: no motion (as `app-shots`' film step counts it). */
export const MOTION_INSTANT_MS = 16;

/**
 * Run in every page before its own scripts (`--reduced-motion`): notes each CSS
 * animation, transition and Web Animation the page starts, and each of SVG's own
 * (`<animate>`, `<animateTransform>`, `<animateMotion>`) on a shape that is
 * shown, with its element, from the first moment on. Nothing is held there, so the frames begin about a
 * second after the load and a short motion can be over before the first one; this
 * catches it all the same.
 */
export const WATCH_MOTION_FN = `(instant) => {
  const seen = new WeakSet();
  const ran = window.__mockShotsRan = [];
  const note = (a) => {
    if (!a || seen.has(a)) return;
    seen.add(a);
    const t = a.effect && a.effect.getComputedTiming();
    if (t && t.endTime > instant) ran.push({ el: a.effect.target, ms: t.endTime });
  };
  const scan = (e) => { if (e.target && e.target.getAnimations) e.target.getAnimations({ subtree: true }).forEach(note); };
  document.addEventListener('animationstart', scan, true);
  document.addEventListener('transitionrun', scan, true);
  document.addEventListener('beginEvent', (e) => {
    const a = e.target;
    const el = a && a.targetElement;
    if (!el || seen.has(a) || el.getClientRects().length === 0) return;
    let ms = 0;
    try { ms = a.getSimpleDuration() * 1000; } catch { return; } // <set>: a change, no motion
    if (!(ms > instant)) return;
    seen.add(a);
    ran.push({ el, ms: a.getAttribute('repeatCount') === 'indefinite' || a.getAttribute('repeatDur') === 'indefinite' ? Infinity : ms });
  }, true);
  const animate = Element.prototype.animate;
  Element.prototype.animate = function (...args) { const a = animate.apply(this, args); note(a); return a; };
}`;

/** What moved under `--reduced-motion`, as the run code reported it: `[{ tag, count, longest }]`, longest null for an endless one. */
export function parseMotionReport(stdout) {
  return parseMarkedReport(stdout, MOTION_REPORT_MARK);
}

/**
 * One line per filmed piece: whether it stood still for a visitor who asks for
 * reduced motion. It moved where an animation ran on it, in it or on what holds
 * it, or where its frames are not all alike (a script that draws frame by frame).
 */
export function motionLine({ tag, count, longest }, framesAlike) {
  if (count === 0 && framesAlike) return `reduced motion, ${tag}: stands still`;
  const why = [];
  if (count > 0) why.push(`${count} animation${count === 1 ? '' : 's'} ran, the longest ${longest === null ? 'endless' : `${Math.round(longest)} ms`}`);
  if (!framesAlike) why.push('its frames differ');
  return `reduced motion, ${tag}: MOVES (${why.join('; ')})`;
}

/**
 * The Playwright code `playwright-cli run-code` runs: for every capture, set
 * the viewport, load the page, hide the dev chrome (`hideCss`), scroll through it so
 * anything that plays on entry has played, return to the top, and take the
 * first screen and the full page. Where the page stands still and a box in it
 * scrolls, the box is scrolled instead (`PAGE_SCROLLER_FN`). Pure: the captures and paths are baked into
 * the returned string.
 */
export function buildRunCode({
  baseUrl,
  base = null,
  slices = false,
  element = null,
  elements = null,
  elementWait = DEFAULT_ELEMENT_WAIT_MS,
  frames = 0,
  frameInterval = DEFAULT_FRAME_INTERVAL_MS,
  keepFixed = false,
  css = '',
  hideCss = '',
  dismissConsent = false,
  reducedMotion = false,
  sweep = false,
  scrollFrames = 0,
  captures,
  shotsDir,
  compare,
}) {
  // Every --element group is captured from the same load of each page × viewport:
  // one scroll-through, then each group's matches in turn.
  const groups = elements && elements.length ? elements : element ? [{ name: 'el', selector: element }] : [];
  const byPage = new Map();
  for (const c of captures) {
    const key = `${c.page}|${c.viewport.width}x${c.viewport.height}`;
    if (!byPage.has(key)) {
      byPage.set(key, {
        page: c.page,
        url: pageUrl(c.page, { base, serverUrl: baseUrl }),
        viewport: c.viewport,
        files: {},
        slicePrefix: slices ? `${shotsDir}/${pageStem(c.page)}-${c.viewport.width}-s` : null,
        elGroups: groups.length
          ? groups.map((g) => ({ selector: g.selector, prefix: `${shotsDir}/${elementPrefix(c.page, c.viewport, g.name)}` }))
          : null,
      });
    }
    byPage.get(key).files[c.kind] = `${shotsDir}/${c.file}`;
  }
  const steps = [...byPage.values()];
  const lines = [
    'async page => {',
    `  const steps = ${JSON.stringify(steps)};`,
    // A page that answers 4xx/5xx (a mistyped path in --pages, a mock file not
    // written) is skipped rather than captured as if it were the page, and named
    // once every other page is done — otherwise the dev server's 404 page is
    // filed under the page's name.
    '  const missing = [];',
    `  await page.addInitScript(${PAGE_SCROLLER_FN});`,
    ...(dismissConsent ? consentHelperLines() : []),
    ...(reducedMotion
      ? [
          "  await page.emulateMedia({ reducedMotion: 'reduce' });",
          `  await page.addInitScript(${WATCH_MOTION_FN}, ${MOTION_INSTANT_MS});`,
          '  const motionReport = [];',
        ]
      : []),
    ...(scrollFrames > 0 ? ['  const scrollReport = [];'] : []),
    '  for (const s of steps) {',
    '    await page.setViewportSize({ width: s.viewport.width, height: s.viewport.height });',
    // Load, then wait for the network to go quiet for at most ten seconds: a page
    // that never goes quiet (analytics, a socket — most live sites the craft bar
    // names) is captured once loaded rather than failing on the goto's timeout.
    "    const resp = await page.goto(s.url, { waitUntil: 'load' });",
    "    await page.waitForLoadState('networkidle', { timeout: 10000 }).catch(() => {});",
    "    if (resp && resp.status() >= 400) { missing.push(resp.status() + ' ' + s.url); continue; }",
    // Before any stylesheet goes in: a press may make the site reload the page.
    ...consentCallLines(dismissConsent, '    ', true),
    ...hideCssLines(hideCss, '    '),
    `    await page.addStyleTag({ content: ${JSON.stringify(INSTANT_SCROLL_CSS)} });`,
    ...injectedCssLines(css, '    '),
    '    await page.waitForTimeout(400);',
    '    const total = await page.evaluate(() => window.__mockShotsScroll.height());',
    '    const view = await page.evaluate(() => window.__mockShotsScroll.view());',
    '    for (let y = 0; y < total; y += Math.floor(view * 0.8)) {',
    '      await page.evaluate((yy) => window.__mockShotsScroll.to(yy), y);',
    '      await page.waitForTimeout(120);',
    '    }',
    ...settleLines(SCROLL_SETTLE_CAP_MS, '    '),
    // A dialog that only came up during the scroll-through is hidden, not pressed.
    ...consentCallLines(dismissConsent, '    ', false),
    '    await page.evaluate(() => window.__mockShotsScroll.to(0));',
    '    await page.waitForTimeout(300);',
    '    if (s.files.first) await page.screenshot({ path: s.files.first });',
    ...fullPageLines(),
    // Viewport-height slices: the page read at its rendered size, one screen at a
    // time, which a full-page capture shrunk to a thumbnail cannot give.
    '    if (s.slicePrefix) {',
    '      let i = 0;',
    '      for (let y = 0; y < total; y += Math.floor(view * 0.9)) {',
    '        i += 1;',
    '        await page.evaluate((yy) => window.__mockShotsScroll.to(yy), y);',
    '        await page.waitForTimeout(250);',
    "        await page.screenshot({ path: s.slicePrefix + String(i).padStart(2, '0') + '.png' });",
    '      }',
    '      await page.evaluate(() => window.__mockShotsScroll.to(0));',
    '    }',
    // Each match of --element alone, scrolled to the middle of the screen and
    // held until its entry motion has played, so it is captured at rest.
    '    if (s.elGroups) {',
    '     for (const g of s.elGroups) {',
    ...(scrollFrames > 0 ? scrollLoop(scrollFrames) : elementLoop({ elementWait, frames, frameInterval, keepFixed, css, hideCss, dismissConsent, reducedMotion, sweep })),
    '      await page.evaluate(() => window.__mockShotsScroll.to(0));',
    '     }',
    '    }',
    '  }',
  ];
  if (compare) {
    lines.push(
      `  await page.setViewportSize({ width: ${COMPARE_SHEET_WIDTH}, height: 1000 });`,
      `  await page.goto(${JSON.stringify(baseUrl)} + '/' + ${JSON.stringify(compare.htmlFile)}, { waitUntil: 'load' });`,
      "  await page.waitForLoadState('networkidle', { timeout: 10000 }).catch(() => {});",
      '  await page.waitForTimeout(800);',
      `  await page.screenshot({ path: ${JSON.stringify(compare.pngPath)}, fullPage: true });`,
    );
  }
  lines.push("  if (missing.length) throw new Error('page not found: ' + missing.join(' · '));");
  if (dismissConsent) lines.push(`  return ${JSON.stringify(CONSENT_REPORT_MARK)} + JSON.stringify(consentReport);`);
  if (scrollFrames > 0) lines.push(`  return ${JSON.stringify(SCROLL_REPORT_MARK)} + JSON.stringify(scrollReport);`);
  else if (reducedMotion && frames > 0) lines.push(`  return ${JSON.stringify(MOTION_REPORT_MARK)} + JSON.stringify(motionReport);`);
  lines.push('}');
  return lines.join('\n');
}

/**
 * Run in every page before its own scripts: `window.__mockShotsScroll`, what the
 * captures scroll by. It is the window, or, where the page itself stands still
 * and a box covering most of the window scrolls instead (an app shell, a site
 * with `overflow: auto` on its outermost element), that box; scrolling the window
 * there would capture the first screen again and again. Found at the first call,
 * so once the page has loaded, and kept until the next load.
 */
export const PAGE_SCROLLER_FN = `() => {
  let found;
  const shown = (el) => {
    const r = el.getBoundingClientRect();
    const left = Math.max(0, r.left);
    const top = Math.max(0, r.top);
    return { left, top, width: Math.min(innerWidth, r.right) - left, height: Math.min(innerHeight, r.bottom) - top };
  };
  const find = () => {
    if (document.documentElement.scrollHeight - innerHeight > innerHeight / 2) return null;
    let best = null;
    let most = innerWidth * innerHeight * 0.5;
    for (const el of document.querySelectorAll('body, body *')) {
      if (el.scrollHeight - el.clientHeight < 50 || !/auto|scroll|overlay/.test(getComputedStyle(el).overflowY)) continue;
      const r = shown(el);
      if (r.width <= 0 || r.height <= 0 || r.width * r.height < most) continue;
      if (el.checkVisibility && !el.checkVisibility({ opacityProperty: true, visibilityProperty: true })) continue;
      const before = el.scrollTop;
      el.style.setProperty('scroll-behavior', 'auto', 'important');
      el.scrollTop = before + 1;
      const moves = el.scrollTop !== before;
      el.scrollTop = before;
      if (!moves) continue;
      best = el;
      most = r.width * r.height;
    }
    return best;
  };
  const box = () => (found === undefined || (found && !found.isConnected) ? (found = find()) : found);
  window.__mockShotsScroll = {
    box,
    y: () => (box() ? box().scrollTop : window.scrollY),
    to: (y) => (box() ? void (box().scrollTop = y) : window.scrollTo(0, y)),
    max: () => (box() ? box().scrollHeight - box().clientHeight : Math.max(0, document.documentElement.scrollHeight - innerHeight)),
    view: () => (box() ? Math.floor(shown(box()).height) : innerHeight),
    height: () => (box() ? window.__mockShotsScroll.max() + window.__mockShotsScroll.view() : document.documentElement.scrollHeight),
    shown: () => (box() ? shown(box()) : null),
  };
}`;

/**
 * Hides what floats over a scrolling box (a header or a button, fixed or sticky,
 * under 40 % of the window's height), so that it is not repeated down the full
 * capture; `RESTORE_FIXED_FN` shows it again.
 */
export const HIDE_FLOATING_FN = `() => {
  const box = window.__mockShotsScroll.box();
  for (const n of document.querySelectorAll('body *')) {
    if (n.contains(box) || !/fixed|sticky/.test(getComputedStyle(n).position)) continue;
    if (n.getBoundingClientRect().height >= innerHeight * 0.4) continue;
    n.setAttribute('data-mockshots-hidden', n.style.getPropertyValue('visibility'));
    n.style.setProperty('visibility', 'hidden', 'important');
  }
}`;

/**
 * The lines that take `-full.png`. Playwright's own full-page capture ends at the
 * window where a box scrolls, so there the box is captured one screen after
 * another and the screens are laid under each other on a blank page of the same
 * session, which is captured whole.
 */
function fullPageLines() {
  return [
    '    if (s.files.full) {',
    '      const at = await page.evaluate(() => window.__mockShotsScroll.shown());',
    '      if (!at) await page.screenshot({ path: s.files.full, fullPage: true });',
    '      else {',
    '        const max = await page.evaluate(() => window.__mockShotsScroll.max());',
    '        const screens = [];',
    '        for (let y = 0; ; y = Math.min(max, y + Math.floor(at.height))) {',
    '          await page.evaluate((yy) => window.__mockShotsScroll.to(yy), y);',
    '          await page.waitForTimeout(250);',
    "          screens.push({ y, src: 'data:image/png;base64,' + (await page.screenshot()).toString('base64') });",
    `          if (y === 0) await page.evaluate(${HIDE_FLOATING_FN});`,
    '          if (y >= max) break;',
    '        }',
    `        await page.evaluate(${RESTORE_FIXED_FN});`,
    '        await page.evaluate(() => window.__mockShotsScroll.to(0));',
    '        const { width: w, height: h } = s.viewport;',
    '        const bottom = at.top + at.height;',
    // Each piece is one screenshot shown through a window onto the part it gives.
    "        const piece = (src, top, x, y, pw, ph) => '<div style=\"position:absolute;overflow:hidden;left:' + x + 'px;top:' + top + 'px;width:' + pw + 'px;height:' + ph + 'px\"><img src=\"' + src + '\" style=\"position:absolute;left:' + -x + 'px;top:' + -y + 'px;width:' + w + 'px;height:' + h + 'px\"></div>';",
    "        const html = piece(screens[0].src, 0, 0, 0, w, bottom)",
    "          + screens.slice(1).map((c) => piece(c.src, at.top + c.y, at.left, at.top, at.width, at.height)).join('')",
    "          + (bottom < h ? piece(screens[0].src, bottom + max, 0, bottom, w, h - bottom) : '');",
    '        const sheet = await page.context().newPage();',
    '        try {',
    '          await sheet.setViewportSize({ width: w, height: h });',
    "          await sheet.setContent('<body style=\"margin:0;position:relative;height:' + (h + max) + 'px\">' + html, { waitUntil: 'load' });",
    '          await sheet.screenshot({ path: s.files.full, fullPage: true });',
    '        } finally {',
    '          await sheet.close();',
    '        }',
    '      }',
    '    }',
  ];
}

/**
 * The lines that film every `--element` match of our own page (`--frames`). Each
 * match is scrolled to and let come to rest, and where it rests is read. Then, for each match, the page is loaded afresh, since an entry motion
 * plays once, with its animations held from the load on (Chromium's DevTools
 * protocol; a motion shorter than the load's own waits would otherwise be over
 * before the first frame), and scrolled to the match. The first frame is the
 * motion's first moment; between two frames the animations run for
 * `frameInterval` ms and are held again, so the time a screenshot takes is none
 * of theirs. A frame is the part of the page where the match rests, not the
 * match itself: an element's own screenshot waits for it to stop moving. Then
 * everything runs on and the match is captured once at rest. What a script draws
 * frame by frame is not held, and is filmed as it plays. Under `reducedMotion`
 * nothing is held: the frames show what such a visitor sees.
 */
function filmLoop({ elementWait, frames, frameInterval, keepFixed, css, hideCss, reducedMotion }) {
  const rest = Math.max(0, Number(elementWait) - (frames - 1) * Number(frameInterval));
  const rate = (r) => (reducedMotion ? [] : [`        if (cdp) await cdp.send('Animation.setPlaybackRate', { playbackRate: ${r} }).catch(() => {});`]);
  return [
    '      const els = page.locator(g.selector);',
    '      const n = await els.count();',
    '      const rests = [];',
    '      for (let i = 0; i < n; i += 1) {',
    "        await els.nth(i).evaluate((node) => node.scrollIntoView({ block: 'center' }));",
    ...settleLines(elementWait, '        '),
    '        rests.push(await els.nth(i).evaluate((node) => {',
    '          const r = node.getBoundingClientRect();',
    // A piece taller than the window is taken from the whole page, in its coordinates.
    '          const whole = r.height > window.innerHeight && !window.__mockShotsScroll.box();',
    '          const x = Math.max(0, Math.floor(r.left));',
    '          const y = Math.max(0, Math.floor(r.top + (whole ? window.scrollY : 0)));',
    '          const width = Math.min(window.innerWidth, Math.ceil(r.right)) - x;',
    '          const height = (whole ? Math.ceil(r.bottom + window.scrollY) : Math.min(window.innerHeight, Math.ceil(r.bottom))) - y;',
    '          return { top: window.__mockShotsScroll.y(), whole, clip: width > 0 && height > 0 ? { x, y, width, height } : null };',
    '        }));',
    '      }',
    ...(reducedMotion
      ? []
      : [
          '      const cdp = await page.context().newCDPSession(page).catch(() => null);',
          "      if (cdp) await cdp.send('Animation.enable').catch(() => {});",
        ]),
    '      for (let i = 0; i < n; i += 1) {',
    "        const tag = g.prefix + String(i + 1).padStart(2, '0');",
    '        const el = els.nth(i);',
    '        const { top, clip, whole } = rests[i];',
    "        if (!clip) throw new Error('--frames: ' + g.selector + ' (match ' + (i + 1) + ') takes up no room at rest on ' + s.url);",
    ...rate(0),
    "        await page.goto(s.url, { waitUntil: 'load' });",
    "        await page.waitForLoadState('networkidle', { timeout: 10000 }).catch(() => {});",
    ...hideCssLines(hideCss, '        '),
    `        await page.addStyleTag({ content: ${JSON.stringify(INSTANT_SCROLL_CSS)} });`,
    ...injectedCssLines(css, '        '),
    '        await page.waitForTimeout(400);',
    '        await page.evaluate((y) => window.__mockShotsScroll.to(y), top);',
    // What starts on coming into view starts within a frame or two, and is held there.
    '        await page.waitForTimeout(100);',
    ...(keepFixed ? [] : [`        await el.evaluate(${HIDE_FIXED_OUTSIDE_FN});`]),
    `        for (let f = 0; f < ${Number(frames)}; f += 1) {`,
    '          if (f > 0) {',
    ...rate(1).map((l) => `    ${l}`),
    `            await page.waitForTimeout(${Number(frameInterval)});`,
    ...rate(0).map((l) => `    ${l}`),
    '          }',
    "          await page.screenshot({ path: tag + '-f' + String(f + 1).padStart(2, '0') + '.png', clip, fullPage: whole });",
    '        }',
    ...rate(1),
    `        await page.waitForTimeout(${rest});`,
    "        await page.screenshot({ path: tag + '.png', clip, fullPage: whole });",
    ...(reducedMotion
      ? [
          '        motionReport.push(await el.evaluate((node, t) => {',
          '          const on = (window.__mockShotsRan ?? []).filter((r) => r.el && (node.contains(r.el) || r.el.contains(node)));',
          '          const longest = on.reduce((m, r) => Math.max(m, r.ms), 0);',
          '          return { tag: t, count: on.length, longest: Number.isFinite(longest) ? longest : null };',
          '        }, tag));',
        ]
      : []),
    ...(keepFixed ? [] : [`        await page.evaluate(${RESTORE_FIXED_FN});`]),
    '      }',
    ...(reducedMotion ? [] : ['      if (cdp) await cdp.detach().catch(() => {});']),
  ];
}

/**
 * The lines of `--scroll-frames N`, inside the loop over a group's matches. Each
 * match is walked down the page in `SCROLL_WALK_STEP_PX` steps, reading where it
 * stands in the window at each (`scrollWalk`), then the window is captured at N
 * positions evenly apart from where it first shows to where it last does, plus
 * one at 0.85 of a hold and one at its end (`scrollWalk`) (`…-el01-s01.png` …), each after `SCROLL_SETTLE_MS`, so what the
 * scroll redraws (a canvas drawn on the next frame) has drawn. At the middle
 * position the part of the window the piece covers is captured twice,
 * `SCROLL_REST_WATCH_MS` apart: alike, it is still while the page stands. Then the
 * page is wheel-scrolled through the piece (`WHEEL_NOTCH_PX` every `WHEEL_NOTCH_MS`)
 * while each display frame's interval is recorded, for `frameStats`. How a
 * session that cannot scroll judges a piece the scroll drives, and how long the
 * page holds it.
 */
function scrollLoop(frames) {
  return [
    `      const scrollWalk = ${scrollWalk.toString()};`,
    '      const els = page.locator(g.selector);',
    '      const n = await els.count();',
    '      for (let i = 0; i < n; i += 1) {',
    "        const tag = g.prefix + String(i + 1).padStart(2, '0');",
    '        const el = els.nth(i);',
    '        const { seen, vh } = await el.evaluate((node, step) => {',
    '          const max = window.__mockShotsScroll.max();',
    '          const seen = [];',
    '          for (let y = 0; ; y = Math.min(max, y + step)) {',
    '            window.__mockShotsScroll.to(y);',
    '            const r = node.getBoundingClientRect();',
    '            seen.push([window.__mockShotsScroll.y(), r.top, r.bottom]);',
    '            if (y >= max) break;',
    '          }',
    '          window.__mockShotsScroll.to(0);',
    '          return { seen, vh: window.innerHeight };',
    `        }, ${SCROLL_WALK_STEP_PX});`,
    `        const walk = scrollWalk(seen, vh, ${Number(frames)});`,
    "        if (!walk) throw new Error('--scroll-frames: ' + g.selector + ' (match ' + (i + 1) + ') never shows in the window on ' + s.url);",
    '        let still = true;',
    '        for (let f = 0; f < walk.positions.length; f += 1) {',
    '          await page.evaluate((y) => window.__mockShotsScroll.to(y), walk.positions[f]);',
    `          await page.waitForTimeout(${SCROLL_SETTLE_MS});`,
    "          await page.screenshot({ path: tag + '-s' + String(f + 1).padStart(2, '0') + '.png' });",
    '          if (f === Math.floor((walk.positions.length - 1) / 2)) {',
    '            const clip = await el.evaluate((node) => {',
    '              const r = node.getBoundingClientRect();',
    '              const x = Math.max(0, Math.floor(r.left));',
    '              const y = Math.max(0, Math.floor(r.top));',
    '              const width = Math.min(window.innerWidth, Math.ceil(r.right)) - x;',
    '              const height = Math.min(window.innerHeight, Math.ceil(r.bottom)) - y;',
    '              return width > 0 && height > 0 ? { x, y, width, height } : null;',
    '            });',
    '            if (clip) {',
    '              const a = await page.screenshot({ clip });',
    `              await page.waitForTimeout(${SCROLL_REST_WATCH_MS});`,
    '              const b = await page.screenshot({ clip });',
    '              still = a.equals(b);',
    '            }',
    '          }',
    '        }',
    // The wheel pass: from where the piece first shows to where it last does, in notches,
    // every display frame's interval recorded in the page.
    '        await page.evaluate((y) => window.__mockShotsScroll.to(y), walk.start);',
    `        await page.waitForTimeout(${SCROLL_SETTLE_MS});`,
    '        await page.mouse.move(Math.floor((page.viewportSize() || { width: 800 }).width / 2), Math.floor(vh / 2));',
    '        await page.evaluate(() => {',
    '          const iv = (window.__mockShotsFrames = []);',
    '          window.__mockShotsFramesOn = true;',
    '          let last = performance.now();',
    '          const tick = (t) => { iv.push(t - last); last = t; if (window.__mockShotsFramesOn) requestAnimationFrame(tick); };',
    '          requestAnimationFrame(tick);',
    '        });',
    `        for (let y = walk.start; y < walk.end; y += ${WHEEL_NOTCH_PX}) {`,
    `          await page.mouse.wheel(0, ${WHEEL_NOTCH_PX});`,
    `          await page.waitForTimeout(${WHEEL_NOTCH_MS});`,
    '        }',
    `        await page.waitForTimeout(${SCROLL_SETTLE_MS});`,
    '        const intervals = await page.evaluate(() => { window.__mockShotsFramesOn = false; return window.__mockShotsFrames.slice(1); });',
    '        const renderer = await page.evaluate(() => {',
    '          try {',
    "            const gl = document.createElement('canvas').getContext('webgl');",
    "            if (!gl) return '';",
    "            const ext = gl.getExtension('WEBGL_debug_renderer_info');",
    '            return String(ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER));',
    "          } catch { return ''; }",
    '        });',
    '        scrollReport.push({ tag, heldPx: walk.heldPx, heldFrom: walk.heldFrom, vh, still, positions: walk.positions, intervals, renderer });',
    '      }',
  ];
}

/**
 * The lines of `--sweep`, inside the loop over a group's matches: the pointer
 * moves across the match at half its height, from the left to its centre to the
 * right (`SWEEP_STATIONS`), in small steps, as a visitor's hand would; at each
 * station the piece settles `SWEEP_SETTLE_MS` and is captured alone
 * (`…-el01-left.png`, `-centre.png`, `-right.png`). How a session that cannot move a mouse sees what a picture drawn with depth
 * does as the pointer crosses it: a near edge that smears over what is behind it.
 */
function sweepLines() {
  return [
    '        {',
    '          const box = await el.boundingBox();',
    '          if (box) {',
    `            for (const [name, at] of ${JSON.stringify(SWEEP_STATIONS)}) {`,
    '              await page.mouse.move(box.x + box.width * at, box.y + box.height / 2, { steps: 12 });',
    `              await page.waitForTimeout(${SWEEP_SETTLE_MS});`,
    "              await el.screenshot({ path: g.prefix + String(i + 1).padStart(2, '0') + '-' + name + '.png' });",
    '            }',
    '          }',
    '        }',
  ];
}

/**
 * The lines that capture every `--element` match. Without `--frames`: each match
 * scrolled to the screen's middle, held `elementWait` ms, captured once at rest
 * (`…-el01.png`). With `--frames N`: `N` captures of each, `frameInterval` ms
 * apart (`…-el01-f01.png` … `-f0N.png`), a filmstrip of its motion for a session
 * that cannot watch it, then one at rest: `filmLoop` on our own page. On another
 * site's (`--dismiss-consent`) nothing is held, since a held consent dialog would
 * never fade, and its layout may differ from load to load: the page is loaded
 * afresh once and each match captured as it plays from the moment it enters view.
 */
function elementLoop({ elementWait, frames, frameInterval, keepFixed = false, css = '', hideCss = '', dismissConsent = false, reducedMotion = false, sweep = false }) {
  if (frames > 0 && !dismissConsent) return filmLoop({ elementWait, frames, frameInterval, keepFixed, css, hideCss, reducedMotion });
  const out = [];
  const hide = keepFixed ? [] : [`        await el.evaluate(${HIDE_FIXED_OUTSIDE_FN});`];
  const restore = keepFixed ? [] : [`        await page.evaluate(${RESTORE_FIXED_FN});`];
  if (frames > 0) {
    out.push(
      "      await page.goto(s.url, { waitUntil: 'load' });",
      "      await page.waitForLoadState('networkidle', { timeout: 10000 }).catch(() => {});",
      ...consentCallLines(dismissConsent, '      ', true),
      ...hideCssLines(hideCss, '      '),
      `      await page.addStyleTag({ content: ${JSON.stringify(INSTANT_SCROLL_CSS)} });`,
      ...injectedCssLines(css, '      '),
      '      await page.waitForTimeout(400);',
    );
  }
  out.push(
    '      const els = page.locator(g.selector);',
    '      const n = await els.count();',
    '      for (let i = 0; i < n; i += 1) {',
    '        const el = els.nth(i);',
    "        await el.evaluate((node) => node.scrollIntoView({ block: 'center' }));",
  );
  if (frames > 0) {
    const rest = Math.max(0, Number(elementWait) - (frames - 1) * Number(frameInterval));
    out.push(
      "        const tag = g.prefix + String(i + 1).padStart(2, '0');",
      ...hide,
      `        for (let f = 0; f < ${Number(frames)}; f += 1) {`,
      `          if (f > 0) await page.waitForTimeout(${Number(frameInterval)});`,
      "          await el.screenshot({ path: tag + '-f' + String(f + 1).padStart(2, '0') + '.png' });",
      '        }',
      `        await page.waitForTimeout(${rest});`,
      "        await el.screenshot({ path: tag + '.png' });",
      ...restore,
    );
  } else {
    out.push(
      ...settleLines(elementWait, '        '),
      ...hide,
      "        await el.screenshot({ path: g.prefix + String(i + 1).padStart(2, '0') + '.png' });",
      ...(sweep ? sweepLines() : []),
      ...restore,
    );
  }
  out.push('      }');
  return out;
}

/** What `--scroll-frames` reported, as the run code returned it: `[{ tag, heldPx, vh, still }]`, or null where the output holds none. */
export function parseScrollReport(stdout) {
  return parseMarkedReport(stdout, SCROLL_REPORT_MARK);
}
