/**
 * Pure halves of `mock-shots` — no browser, no server, no file system — so
 * they can be unit-tested (`mock-shots.test.mjs`): the argument parsing, the
 * viewport list, the capture file names, the comparison sheet's HTML and the
 * Playwright code the CLI hands to `playwright-cli run-code`.
 *
 * The CLI exists because a design rework builds two or three direction mocks as
 * standalone HTML pages and must show them to the owner as screenshots beside
 * the current page and a reference; written by hand, that is a capture script
 * and a comparison sheet per pass.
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
 * Time between two frames of `--frames`. A frame is a screenshot, which itself
 * takes a moment, so the real spacing is this plus the capture's own time.
 */
export const DEFAULT_FRAME_INTERVAL_MS = 400;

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
  return /^\d{2}(-f\d{2})?\.png$/.test(fileName.slice(prefix.length));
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
 * The Playwright code `playwright-cli run-code` runs: for every capture, set
 * the viewport, load the page, hide the dev chrome (`hideCss`), scroll through it so
 * anything that plays on entry has played, return to the top, and take the
 * first screen and the full page. Pure: the captures and paths are baked into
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
    '  for (const s of steps) {',
    '    await page.setViewportSize({ width: s.viewport.width, height: s.viewport.height });',
    // Load, then wait for the network to go quiet for at most ten seconds: a page
    // that never goes quiet (analytics, a socket — most live sites the craft bar
    // names) is captured once loaded rather than failing on the goto's timeout.
    "    const resp = await page.goto(s.url, { waitUntil: 'load' });",
    "    await page.waitForLoadState('networkidle', { timeout: 10000 }).catch(() => {});",
    "    if (resp && resp.status() >= 400) { missing.push(resp.status() + ' ' + s.url); continue; }",
    ...hideCssLines(hideCss, '    '),
    `    await page.addStyleTag({ content: ${JSON.stringify(INSTANT_SCROLL_CSS)} });`,
    ...injectedCssLines(css, '    '),
    '    await page.waitForTimeout(400);',
    '    const total = await page.evaluate(() => document.documentElement.scrollHeight);',
    '    for (let y = 0; y < total; y += Math.floor(s.viewport.height * 0.8)) {',
    '      await page.evaluate((yy) => window.scrollTo(0, yy), y);',
    '      await page.waitForTimeout(120);',
    '    }',
    ...settleLines(SCROLL_SETTLE_CAP_MS, '    '),
    '    await page.evaluate(() => window.scrollTo(0, 0));',
    '    await page.waitForTimeout(300);',
    '    if (s.files.first) await page.screenshot({ path: s.files.first });',
    '    if (s.files.full) await page.screenshot({ path: s.files.full, fullPage: true });',
    // Viewport-height slices: the page read at its rendered size, one screen at a
    // time, which a full-page capture shrunk to a thumbnail cannot give.
    '    if (s.slicePrefix) {',
    '      let i = 0;',
    '      for (let y = 0; y < total; y += Math.floor(s.viewport.height * 0.9)) {',
    '        i += 1;',
    '        await page.evaluate((yy) => window.scrollTo(0, yy), y);',
    '        await page.waitForTimeout(250);',
    "        await page.screenshot({ path: s.slicePrefix + String(i).padStart(2, '0') + '.png' });",
    '      }',
    '      await page.evaluate(() => window.scrollTo(0, 0));',
    '    }',
    // Each match of --element alone, scrolled to the middle of the screen and
    // held until its entry motion has played, so it is captured at rest.
    '    if (s.elGroups) {',
    '     for (const g of s.elGroups) {',
    ...elementLoop({ elementWait, frames, frameInterval, keepFixed, css, hideCss }),
    '      await page.evaluate(() => window.scrollTo(0, 0));',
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
  lines.push("  if (missing.length) throw new Error('page not found: ' + missing.join(' · '));", '}');
  return lines.join('\n');
}

/**
 * The lines that capture every `--element` match. Without `--frames`: each match
 * scrolled to the screen's middle, held `elementWait` ms, captured once at rest
 * (`…-el01.png`). With `--frames N`: the page is loaded afresh first — the
 * scroll-through above has already played every entry motion, and a payoff plays
 * once — then each match is captured `N` times from the moment it enters view,
 * `frameInterval` ms apart (`…-el01-f01.png` … `-f0N.png`), a filmstrip of its
 * motion for a session that cannot watch it, and then once more at rest after
 * whatever is left of `elementWait`.
 */
function elementLoop({ elementWait, frames, frameInterval, keepFixed = false, css = '', hideCss = '' }) {
  const out = [];
  const hide = keepFixed ? [] : [`        await el.evaluate(${HIDE_FIXED_OUTSIDE_FN});`];
  const restore = keepFixed ? [] : [`        await page.evaluate(${RESTORE_FIXED_FN});`];
  if (frames > 0) {
    out.push(
      "      await page.goto(s.url, { waitUntil: 'load' });",
      "      await page.waitForLoadState('networkidle', { timeout: 10000 }).catch(() => {});",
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
      ...restore,
    );
  }
  out.push('      }');
  return out;
}
