/**
 * The pure half of `design-harness app-reel`: the reel script's checks, the
 * Playwright code that records each shot frame by frame on a held clock, the
 * page that composes the shots into one picture per output frame, and the
 * timeline that says, for every output frame, which recorded frame of which
 * shot stands where. Tested by app-reel.test.mjs; app-reel.mjs runs
 * playwright-cli and ffmpeg with what these return.
 *
 * What an app reel is for: docs/site/pictures.md → „App reels".
 */

import { hideCssLines } from '../../lib/browser/devStrip.mjs';
import { parseViewport } from '../mock-shots/mockShotsLib.mjs';

/** Frames per second of the recording and of the reel. */
export const DEFAULT_FPS = 25;

/** The recording's device pixel ratio: zooms stay sharp to twice the frame's size. */
export const DEFAULT_SCALE = 2;

/** Seconds two neighbouring shots cross-fade. */
export const DEFAULT_TRANSITION = 0.6;

/** The reel's two sizes: the wide one for a desktop window, the tall one for a phone held upright. */
export const DEFAULT_SIZES = { wide: '1920x1080', tall: '1080x1440' };

/** How the app's window stands on its ground. */
export const DEFAULT_FRAME = {
  inset: 0.08,
  radius: 18,
  shadow: '0 40px 100px rgba(0, 0, 0, 0.35), 0 8px 24px rgba(0, 0, 0, 0.18)',
  border: '1px solid rgba(255, 255, 255, 0.14)',
};

/** What stands behind the window where the script names no ground. */
export const DEFAULT_GROUND = '#111318';

/** Milliseconds the recording runs on after each kind of step, so its answer is seen. */
export const PACE_MS = { click: 700, hover: 500, fill: 500, press: 500, scroll: 600, glide: 600, typeKey: 70, hold: 1200 };

/** The longest a reel may run, in seconds: a hero loop, not a film. */
export const MAX_REEL_SECONDS = 40;

const NAME_PATTERN = /^[A-Za-z0-9._-]+$/;
const KEY_PATTERN = /^(?:(?:Shift|Control|Alt|Meta|ControlOrMeta)\+)*(?:[A-Z][A-Za-z0-9]+|.)$/u;
const ACTION_KEYS = ['click', 'hover', 'fill', 'type', 'press', 'scroll', 'wait', 'waitFor'];
const TEXT_MODES = ['keep', 'soft'];

const USAGE_LINES = [
  'usage: design-harness app-reel record <script.json> --out <dir> [--surface <name>] [--signed-out] [--base <url>] [--session <name>]',
  '       design-harness app-reel compose <script.json> --out <dir> [--only wide|tall] [--session <name>]',
];
export const USAGE = USAGE_LINES.join('\n');

/** A click, hover or zoom target: a role + name, a visible text, a placeholder or a CSS selector. */
function hasTarget(t) {
  return Boolean(t && typeof t === 'object' && (t.name || t.text || t.placeholder || t.selector));
}

/** `--flag value` pairs and the positionals, for the two subcommands. */
export function parseArgs(argv) {
  const [command, ...rest] = argv;
  if (!['record', 'compose'].includes(command)) return { error: 'the first argument is record or compose' };
  const opts = { command, script: null, out: null, base: null, session: `app-reel-${process.pid}`, only: null };
  for (let i = 0; i < rest.length; i += 1) {
    const arg = rest[i];
    const value = rest[i + 1];
    if (arg === '--out') {
      opts.out = value;
      i += 1;
    } else if (arg === '--base') {
      opts.base = value;
      i += 1;
    } else if (arg === '--session') {
      opts.session = value;
      i += 1;
    } else if (arg === '--only') {
      if (!['wide', 'tall'].includes(value)) return { error: '--only takes wide or tall' };
      opts.only = value;
      i += 1;
    } else if (arg.startsWith('--')) {
      return { error: `unknown option ${arg}` };
    } else if (!opts.script) {
      opts.script = arg;
    } else {
      return { error: `unexpected argument ${arg}` };
    }
  }
  if (!opts.script) return { error: 'name the reel script (a JSON file)' };
  if (!opts.out) return { error: '--out <dir> is required' };
  if (opts.command === 'compose' && opts.base) return { error: '--base is for record' };
  return opts;
}

/** A zoom target: „full", a rectangle [x, y, w, h] in the window's CSS pixels, or an element with an optional padding. */
function checkZoom(value, where) {
  if (value === undefined || value === 'full') return null;
  if (Array.isArray(value)) {
    if (value.length === 4 && value.every((n) => Number.isFinite(n)) && value[2] > 0 && value[3] > 0 && value[0] >= 0 && value[1] >= 0) return null;
    return `${where} is [x, y, width, height] in the window's pixels`;
  }
  if (hasTarget(value)) {
    if (value.pad !== undefined && !(Number.isFinite(value.pad) && value.pad >= 0)) return `${where} "pad" is pixels, 0 or more`;
    return null;
  }
  return `${where} is "full", [x, y, width, height], or an element: { selector | text | role + name | placeholder, pad? }`;
}

/** What is wrong with one step of a shot, or null. */
function checkStep(step, where) {
  const keys = step && typeof step === 'object' ? Object.keys(step) : [];
  if (keys.length !== 1 || !ACTION_KEYS.includes(keys[0])) return `${where}: one of ${ACTION_KEYS.join(', ')}`;
  const [key] = keys;
  const value = step[key];
  if ((key === 'click' || key === 'hover') && !hasTarget(value)) return `${where}: ${key} needs "name" (with optional "role"), "text", "placeholder" or "selector"`;
  if ((key === 'fill' || key === 'type') && !(value && (value.label || value.placeholder || value.selector || (value.role && value.name)) && typeof value.value === 'string')) {
    return `${where}: ${key} needs "label", "placeholder", "selector" or "role" with "name", and a string "value"`;
  }
  if (key === 'press' && !(typeof value === 'string' && KEY_PATTERN.test(value))) return `${where}: press needs a key name such as "Enter"`;
  if (key === 'wait' && !(Number.isInteger(value) && value >= 0 && value <= 10_000)) return `${where}: wait is milliseconds, 0–10000`;
  if ((key === 'scroll' || key === 'waitFor') && !(typeof value === 'string' && value)) return `${where}: ${key} needs a string`;
  return null;
}

/** `WxH` with even sides, as a reel size. */
function parseReelSize(value) {
  const m = /^(\d{3,4})x(\d{3,4})$/.exec(String(value));
  if (!m) return null;
  const width = Number(m[1]);
  const height = Number(m[2]);
  if (width % 2 || height % 2) return null;
  return { width, height };
}

/**
 * Checks a reel script and fills in its defaults. Returns `{ script }` with
 * `viewport` and `sizes` parsed, or `{ error }`.
 *
 *   { "viewport": "1366x768", "scale": 2, "fps": 25, "text": "keep" | "soft",
 *     "cursor": true, "ground": "<CSS background>", "frame": { inset, radius, shadow, border },
 *     "transition": 0.6, "sizes": { "wide": "1920x1080", "tall": "1080x1440" },
 *     "shots": [{ "name", "route", "setup": [steps], "steps": [steps], "hold": 1200,
 *                 "from": zoom, "to": zoom }] }
 */
export function validateScript(json, { viewport: defaultViewport = '1366x768' } = {}) {
  if (!json || typeof json !== 'object' || Array.isArray(json)) return { error: 'the reel script is a JSON object' };
  const viewport = parseViewport(json.viewport ?? defaultViewport);
  if (!viewport) return { error: `"viewport" is WIDTHxHEIGHT, e.g. 1366x768` };
  const scale = json.scale ?? DEFAULT_SCALE;
  if (![1, 2].includes(scale)) return { error: '"scale" is 1 or 2' };
  const fps = json.fps ?? DEFAULT_FPS;
  if (!(Number.isInteger(fps) && fps >= 12 && fps <= 30)) return { error: '"fps" is a whole number, 12–30' };
  const text = json.text ?? 'keep';
  if (!TEXT_MODES.includes(text)) return { error: '"text" is "keep" or "soft"' };
  if (json.cursor !== undefined && typeof json.cursor !== 'boolean') return { error: '"cursor" is true or false' };
  if (json.ground !== undefined && !(typeof json.ground === 'string' && json.ground.trim() && !/[<>{};]/.test(json.ground))) {
    return { error: '"ground" is one CSS background value (a colour, a gradient), with no < > { } ;' };
  }
  const frame = { ...DEFAULT_FRAME, ...(json.frame ?? {}) };
  if (!(Number.isFinite(frame.inset) && frame.inset >= 0 && frame.inset < 0.4)) return { error: '"frame.inset" is a share of the reel, 0 to 0.4' };
  if (!(Number.isFinite(frame.radius) && frame.radius >= 0 && frame.radius <= 64)) return { error: '"frame.radius" is pixels, 0–64' };
  for (const k of ['shadow', 'border']) {
    if (typeof frame[k] !== 'string' || /[<>{};]/.test(frame[k])) return { error: `"frame.${k}" is one CSS value, with no < > { } ;` };
  }
  const transition = json.transition ?? DEFAULT_TRANSITION;
  if (!(Number.isFinite(transition) && transition >= 0 && transition <= 2)) return { error: '"transition" is seconds, 0–2' };
  const sizes = {};
  for (const [name, value] of Object.entries({ ...DEFAULT_SIZES, ...(json.sizes ?? {}) })) {
    if (!['wide', 'tall'].includes(name)) return { error: `"sizes" names wide and tall, not "${name}"` };
    const size = parseReelSize(value);
    if (!size) return { error: `"sizes.${name}" is WIDTHxHEIGHT with even sides` };
    sizes[name] = size;
  }
  if (!Array.isArray(json.shots) || json.shots.length === 0) return { error: '"shots" is a non-empty list' };
  const names = new Set();
  const shots = [];
  for (const [i, s] of json.shots.entries()) {
    const where = `shot ${i + 1}`;
    if (!s || typeof s !== 'object') return { error: `${where} is not an object` };
    if (!(typeof s.name === 'string' && NAME_PATTERN.test(s.name))) return { error: `${where}: "name" is a file-name-safe string` };
    if (names.has(s.name)) return { error: `${where}: duplicate name "${s.name}"` };
    names.add(s.name);
    if (!(typeof s.route === 'string' && s.route.startsWith('/'))) return { error: `${where}: "route" starts with "/"` };
    for (const [list, label] of [[s.setup ?? [], 'setup'], [s.steps ?? [], 'steps']]) {
      if (!Array.isArray(list)) return { error: `${where}: "${label}" is a list of steps` };
      for (const [j, step] of list.entries()) {
        const err = checkStep(step, `${where}, ${label} ${j + 1}`);
        if (err) return { error: err };
      }
    }
    const hold = s.hold ?? PACE_MS.hold;
    if (!(Number.isInteger(hold) && hold >= 0 && hold <= 10_000)) return { error: `${where}: "hold" is milliseconds, 0–10000` };
    for (const k of ['from', 'to']) {
      const err = checkZoom(s[k], `${where}: "${k}"`);
      if (err) return { error: err };
    }
    shots.push({ name: s.name, route: s.route, setup: s.setup ?? [], steps: s.steps ?? [], hold, from: s.from ?? 'full', to: s.to ?? s.from ?? 'full' });
  }
  return {
    script: { viewport, scale, fps, text, cursor: json.cursor ?? true, ground: json.ground ?? DEFAULT_GROUND, frame, transition, sizes, shots },
  };
}

/** The recording's milliseconds a shot's steps take, by the pace the recorder keeps. */
export function plannedShotMs(shot, { cursor = true } = {}) {
  let ms = 0;
  for (const step of shot.steps) {
    const [key] = Object.keys(step);
    const value = step[key];
    if (key === 'click' || key === 'hover') ms += (cursor ? PACE_MS.glide : 0) + PACE_MS[key];
    else if (key === 'type') ms += (cursor ? PACE_MS.glide : 0) + value.value.length * PACE_MS.typeKey + PACE_MS.fill;
    else if (key === 'fill') ms += PACE_MS.fill;
    else if (key === 'press') ms += PACE_MS.press;
    else if (key === 'scroll') ms += PACE_MS.scroll;
    else if (key === 'wait') ms += value;
  }
  return ms + shot.hold;
}

/** The seconds a reel runs: its shots, less the cross-fades between them. */
export function reelSeconds(shotSeconds, transition) {
  const total = shotSeconds.reduce((a, b) => a + b, 0);
  return Math.max(0, total - transition * Math.max(0, shotSeconds.length - 1));
}

/**
 * A rectangle grown round its centre to `aspect` (width / height), kept inside
 * the window. One that cannot fit at that aspect is shrunk, and then centred on
 * `focus` (the point the shot is about) where one is given: a tall reel cut from
 * a wide window keeps what the shot shows, not the middle of the screen.
 */
export function fitRect([x, y, w, h], aspect, viewport, focus = null) {
  let width = w;
  let height = h;
  if (width / height < aspect) width = height * aspect;
  else height = width / aspect;
  const shrink = Math.min(1, viewport.width / width, viewport.height / height);
  width *= shrink;
  height *= shrink;
  const [cx, cy] = shrink < 1 && focus ? focus : [x + w / 2, y + h / 2];
  const clamp = (v, max) => Math.min(Math.max(0, v), Math.max(0, max));
  return [clamp(cx - width / 2, viewport.width - width), clamp(cy - height / 2, viewport.height - height), width, height];
}

/** The window's box in a reel of `size`: the largest of the window's aspect inside the inset, centred; the tall reel's window takes the whole inset box. */
export function frameBox(size, viewport, inset, { fill = false } = {}) {
  const availW = size.width * (1 - 2 * inset);
  const availH = size.height * (1 - 2 * inset);
  const aspect = fill ? availW / availH : viewport.width / viewport.height;
  let width = availW;
  let height = width / aspect;
  if (height > availH) {
    height = availH;
    width = height * aspect;
  }
  return { x: (size.width - width) / 2, y: (size.height - height) / 2, width, height, aspect };
}

/** Slow in, slow out. */
export function ease(p) {
  const t = Math.min(1, Math.max(0, p));
  return t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
}

/**
 * Every output frame of a reel: for each, the shots that show and where.
 * `shots` are the recorded ones: `{ name, frames, from: rect, to: rect }`,
 * rectangles in the window's CSS pixels. A later shot fades in over the one
 * before it for `transition` seconds, and its zoom runs from its first frame
 * to its last. Returns `[{ layers: [{ shot, frame, rect, opacity }] }]`, the
 * lower layer first, with `rect` already fitted to the window's box.
 */
export function timeline(shots, { fps, transition, aspect, viewport }) {
  const overlap = Math.round(transition * fps);
  const starts = [];
  let at = 0;
  for (const [i, s] of shots.entries()) {
    starts.push(at);
    at += s.frames - (i < shots.length - 1 ? Math.min(overlap, s.frames - 1, shots[i + 1].frames - 1) : 0);
  }
  const total = at;
  const out = [];
  for (let k = 0; k < total; k += 1) {
    const layers = [];
    for (const [i, s] of shots.entries()) {
      const local = k - starts[i];
      if (local < 0 || local >= s.frames) continue;
      const p = ease(s.frames > 1 ? local / (s.frames - 1) : 1);
      const raw = s.from.map((v, j) => v + (s.to[j] - v) * p);
      const fadeIn = i > 0 ? Math.min(overlap, s.frames - 1, shots[i - 1].frames - 1) : 0;
      const opacity = fadeIn > 0 && local < fadeIn ? +(local / fadeIn).toFixed(4) : 1;
      const focus = [s.to[0] + s.to[2] / 2, s.to[1] + s.to[3] / 2];
      layers.push({ shot: i, frame: local, rect: fitRect(raw, aspect, viewport, focus).map((v) => +v.toFixed(2)), opacity });
    }
    out.push({ layers });
  }
  return out;
}

/** `<out>/raw/<shot>/00001.jpg` … as the recorder names them, relative to `<out>`. */
export function rawFrameName(shot, frame) {
  return `raw/${shot}/${String(frame + 1).padStart(5, '0')}.jpg`;
}

/** The page a reel's frames are drawn on: the ground, the window, one layer per shot. */
export function composeHtml({ size, ground, frame, box, shots, viewport }) {
  const layers = shots
    .map((s, i) => `<div class="layer" id="l${i}"><img alt="" data-shot="${s.name}"></div>`)
    .join('\n      ');
  return `<!doctype html>
<html>
  <head>
    <meta charset="utf-8">
    <style>
      html, body { margin: 0; background: #000; }
      .reel { position: relative; width: ${size.width}px; height: ${size.height}px; overflow: hidden; background: ${ground}; }
      .window { position: absolute; left: ${box.x.toFixed(2)}px; top: ${box.y.toFixed(2)}px; width: ${box.width.toFixed(2)}px; height: ${box.height.toFixed(2)}px;
        border-radius: ${frame.radius}px; overflow: hidden; box-shadow: ${frame.shadow}; outline: ${frame.border}; outline-offset: -1px; background: #fff; }
      .layer { position: absolute; inset: 0; overflow: hidden; opacity: 0; }
      .layer img { position: absolute; left: 0; top: 0; width: ${viewport.width}px; height: ${viewport.height}px; transform-origin: 0 0; }
    </style>
  </head>
  <body>
    <div class="reel">
      <div class="window">
      ${layers}
      </div>
    </div>
    <script>
      const BOX = ${JSON.stringify({ width: box.width, height: box.height })};
      const SHOTS = ${JSON.stringify(shots.map((s) => s.name))};
      window.__reelFrame = async (layers) => {
        const shown = new Set(layers.map((l) => l.shot));
        SHOTS.forEach((_, i) => { if (!shown.has(i)) document.getElementById('l' + i).style.opacity = '0'; });
        await Promise.all(layers.map(async (l) => {
          const layer = document.getElementById('l' + l.shot);
          const img = layer.querySelector('img');
          const src = 'raw/' + SHOTS[l.shot] + '/' + String(l.frame + 1).padStart(5, '0') + '.jpg';
          if (img.getAttribute('src') !== src) { img.setAttribute('src', src); await img.decode(); }
          const [x, y, w] = l.rect;
          const s = BOX.width / w;
          img.style.transform = 'scale(' + s + ') translate(' + (-x) + 'px, ' + (-y) + 'px)';
          layer.style.opacity = String(l.opacity);
          layer.style.zIndex = String(l.shot);
        }));
      };
    </script>
  </body>
</html>
`;
}

/** The Playwright code that draws every output frame of one size and screenshots it. */
export function composeCode({ url, size, frames, outDir }) {
  return [
    'async page => {',
    `  await page.setViewportSize({ width: ${size.width}, height: ${size.height} });`,
    `  await page.goto(${JSON.stringify(url)});`,
    `  const frames = ${JSON.stringify(frames.map((f) => f.layers))};`,
    '  for (let k = 0; k < frames.length; k += 1) {',
    '    await page.evaluate((layers) => window.__reelFrame(layers), frames[k]);',
    `    await page.screenshot({ path: ${JSON.stringify(outDir)} + '/' + String(k + 1).padStart(5, '0') + '.jpg', type: 'jpeg', quality: 92 });`,
    '  }',
    '  return JSON.stringify({ frames: frames.length });',
    '}',
  ].join('\n');
}

/**
 * The text-softening script: every element that holds words keeps them as a
 * soft smudge of their own colour, so the screen reads as the app with no
 * word legible. Fields and placeholders too. The reel's own pointer is left.
 */
export const SOFT_TEXT_FN = `() => {
  const style = document.createElement('style');
  style.setAttribute('data-reel-ui', '');
  style.textContent = '::placeholder { color: transparent !important; } input, textarea { caret-color: transparent !important; }';
  document.head.appendChild(style);
  const soften = () => {
    for (const el of document.querySelectorAll('body *')) {
      if (el.dataset.reelSoft || el.closest('[data-reel-ui]') || el.closest('svg')) continue;
      const field = el.matches('input, textarea, select');
      const words = [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim());
      if (!field && !words) continue;
      const colour = getComputedStyle(el).color;
      el.style.setProperty('text-shadow', '0 0 0.45em ' + colour, 'important');
      el.style.setProperty('color', 'transparent', 'important');
      el.dataset.reelSoft = '1';
    }
  };
  soften();
  new MutationObserver(soften).observe(document.body, { subtree: true, childList: true, characterData: true });
}`;

/** The pointer the reel draws: an arrow it moves itself, and a ring for each press. */
export const CURSOR_FN = `() => {
  const ui = document.createElement('div');
  ui.setAttribute('data-reel-ui', '');
  ui.style.cssText = 'position:fixed;left:0;top:0;width:0;height:0;z-index:2147483647;pointer-events:none;';
  ui.innerHTML = '<div id="reel-ring" style="position:absolute;width:36px;height:36px;margin:-18px 0 0 -18px;border-radius:50%;border:2px solid rgba(20,20,20,.55);opacity:0"></div>' +
    '<svg id="reel-arrow" width="22" height="28" viewBox="0 0 22 28" style="position:absolute;filter:drop-shadow(0 2px 3px rgba(0,0,0,.35))"><path d="M2 2 L2 22 L7.5 17 L11 25.5 L14.5 24 L11 16 L18.5 16 Z" fill="#fff" stroke="#111" stroke-width="1.6" stroke-linejoin="round"/></svg>';
  document.documentElement.appendChild(ui);
  window.__reelPointer = (x, y, ring) => {
    const arrow = document.getElementById('reel-arrow');
    arrow.style.left = (x - 2) + 'px';
    arrow.style.top = (y - 2) + 'px';
    const r = document.getElementById('reel-ring');
    r.style.left = x + 'px';
    r.style.top = y + 'px';
    r.style.opacity = ring ? String(0.9 * (1 - ring)) : '0';
    r.style.transform = 'scale(' + (0.5 + ring) + ')';
  };
}`;

/**
 * The Playwright code that records every shot: the route opened and its
 * setup played at full speed, then the page's clock and animations held and
 * stepped one frame at a time, a screenshot of each, while the steps are
 * played at the recorder's pace — so a reel moves as the app does, whatever
 * the machine's speed. Returns per shot its frame count and its zoom's two
 * rectangles, measured where they name an element: `from` when the shot
 * starts, `to` when it ends, or when it starts where the shot's steps took it
 * off the screen (a form sent, a page left).
 */
export function recordCode({ script, base, outDir, hideCss = '' }) {
  const { viewport, fps, text, cursor } = script;
  const shots = script.shots.map((s) => ({ ...s, url: base.replace(/\/$/, '') + s.route }));
  return [
    'async page => {',
    `  const shots = ${JSON.stringify(shots)};`,
    `  const step = ${(1000 / fps).toFixed(4)};`,
    `  const pace = ${JSON.stringify(PACE_MS)};`,
    `  const useCursor = ${JSON.stringify(cursor)};`,
    `  const soft = ${JSON.stringify(text === 'soft')};`,
    `  const viewport = ${JSON.stringify(viewport)};`,
    '  const locate = (t) => t.selector ? page.locator(t.selector)',
    '    : t.placeholder ? page.getByPlaceholder(t.placeholder, { exact: true })',
    '    : t.role ? page.getByRole(t.role, { name: t.name, exact: true }) : page.getByText(t.text ?? t.name, { exact: true });',
    '  const fieldOf = (f) => (f.selector ? page.locator(f.selector) : f.placeholder',
    '    ? page.getByPlaceholder(f.placeholder, { exact: true })',
    '    : f.role ? page.getByRole(f.role, { name: f.name, exact: true }) : page.getByLabel(f.label, { exact: true })).nth(f.nth ?? 0);',
    '  const rectOf = async (z) => {',
    "    if (z === 'full') return [0, 0, viewport.width, viewport.height];",
    '    if (Array.isArray(z)) return z;',
    "    const box = await locate(z).nth(z.nth ?? 0).boundingBox({ timeout: 2000 }).catch(() => null);",
    '    if (!box) return null;',
    '    const pad = z.pad ?? 24;',
    '    const x = Math.max(0, box.x - pad), y = Math.max(0, box.y - pad);',
    '    return [x, y, Math.min(viewport.width - x, box.width + 2 * pad), Math.min(viewport.height - y, box.height + 2 * pad)];',
    '  };',
    '  let cur = null, n = 0, px = 0, py = 0, ring = 0;',
    "  const pointer = () => useCursor ? page.evaluate(([x, y, r]) => window.__reelPointer && window.__reelPointer(x, y, r), [px, py, ring]) : null;",
    // A step that navigates (a form sent, a link followed) destroys the page the frame was reading: the frame waits for the new one.
    "  const settle = async (fn) => { try { return await fn(); } catch (err) { if (!/context was destroyed|navigat|Target closed/i.test(String(err && err.message))) throw err; await page.waitForLoadState('load').catch(() => {}); return null; } };",
    '  const frame = async () => {',
    '    await page.clock.runFor(step);',
    '    await settle(() => page.evaluate((ms) => { for (const a of document.getAnimations()) { if (a.playState === "running") a.pause(); if (a.playState !== "finished") a.currentTime = (Number(a.currentTime) || 0) + ms; } }, step));',
    '    if (ring > 0) ring = Math.min(1, ring + step / 400) % 1;',
    '    await settle(pointer);',
    "    n += 1;",
    `    await page.screenshot({ path: ${JSON.stringify(outDir)} + '/raw/' + cur.name + '/' + String(n).padStart(5, '0') + '.jpg', type: 'jpeg', quality: 90, caret: 'initial' });`,
    '  };',
    '  const run = async (ms) => { for (let t = 0; t < ms - 0.5; t += step) await frame(); };',
    '  const glide = async (loc) => {',
    '    if (!useCursor) return;',
    '    const box = await loc.boundingBox({ timeout: 5000 }).catch(() => null);',
    '    if (!box) return;',
    '    const x0 = px, y0 = py, x1 = box.x + Math.min(box.width / 2, 40), y1 = box.y + box.height / 2;',
    '    const k = Math.max(1, Math.round(pace.glide / step));',
    '    for (let i = 1; i <= k; i += 1) { const p = i / k; const e = p < 0.5 ? 4 * p * p * p : 1 - (-2 * p + 2) ** 3 / 2; px = x0 + (x1 - x0) * e; py = y0 + (y1 - y0) * e; await frame(); }',
    '  };',
    '  const dress = async () => {',
    ...hideCssLines(hideCss, '    '),
    `    if (soft) await page.evaluate(${SOFT_TEXT_FN});`,
    `    if (useCursor) await page.evaluate(${CURSOR_FN});`,
    '  };',
    "  page.on('load', () => { if (cur) dress().catch(() => {}); });",
    '  const result = [];',
    '  await page.clock.install();',
    '  for (const s of shots) {',
    "    await page.goto(s.url, { waitUntil: 'load' });",
    "    await page.waitForLoadState('networkidle', { timeout: 10000 }).catch(() => {});",
    ...hideCssLines(hideCss, '    '),
    '    await page.waitForTimeout(300);',
    '    for (const st of s.setup) await play(st, false);',
    '    await page.waitForTimeout(300);',
    '    await dress();',
    '    cur = s;',
    '    const from = await rectOf(s.from);',
    "    if (!from) throw new Error('shot ' + s.name + ': the zoom target ' + JSON.stringify(s.from) + ' is not on the screen when the shot starts');",
    '    const toAtStart = await rectOf(s.to);',
    '    await page.clock.pauseAt(await page.evaluate(() => Date.now() + 50));',
    '    n = 0; px = viewport.width * 0.62; py = viewport.height * 0.72; ring = 0;',
    '    await pointer();',
    '    await frame();',
    '    for (const st of s.steps) await play(st, true);',
    '    await run(s.hold);',
    '    const to = (await rectOf(s.to).catch(() => null)) || toAtStart;',
    "    if (!to) throw new Error('shot ' + s.name + ': the zoom target ' + JSON.stringify(s.to) + ' is on the screen neither when the shot starts nor when it ends');",
    '    cur = null;',
    '    await page.clock.resume();',
    '    result.push({ name: s.name, frames: n, from, to, url: page.url() });',
    '  }',
    '  return JSON.stringify(result);',
    '  async function play(st, live) {',
    '    const [key] = Object.keys(st);',
    '    const v = st[key];',
    '    try {',
    "      if (key === 'click' || key === 'hover') {",
    '        if (live) await glide(locate(v).nth(v.nth ?? 0));',
    "        if (key === 'click') { await locate(v).nth(v.nth ?? 0).click(); if (live) ring = 0.001; }",
    '        else await locate(v).nth(v.nth ?? 0).hover();',
    '        if (live) await run(pace[key]); else await page.waitForTimeout(400);',
    "      } else if (key === 'fill') {",
    '        await fieldOf(v).fill(v.value);',
    '        if (live) await run(pace.fill); else await page.waitForTimeout(300);',
    "      } else if (key === 'type') {",
    '        if (live) await glide(fieldOf(v));',
    '        await fieldOf(v).click();',
    '        for (let i = 0; i < v.value.length; i += 1) { await page.keyboard.type(v.value.charAt(i)); if (live) await run(pace.typeKey); }',
    '        if (live) await run(pace.fill); else await page.waitForTimeout(300);',
    "      } else if (key === 'press') {",
    '        await page.keyboard.press(v);',
    '        if (live) await run(pace.press); else await page.waitForTimeout(300);',
    "      } else if (key === 'scroll') {",
    "        if (v === 'top') await page.evaluate(() => window.scrollTo(0, 0));",
    "        else if (v === 'bottom') await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));",
    '        else await page.locator(v).first().scrollIntoViewIfNeeded();',
    '        if (live) await run(pace.scroll); else await page.waitForTimeout(300);',
    "      } else if (key === 'wait') {",
    '        if (live) await run(v); else await page.waitForTimeout(v);',
    "      } else if (key === 'waitFor') {",
    '        if (live) await page.clock.resume();',
    '        await page.getByText(v).first().waitFor({ timeout: 15000 });',
    '        if (live) { await page.clock.pauseAt(await page.evaluate(() => Date.now() + 50)); await run(step); }',
    '      }',
    '    } catch (err) {',
    "      const first = String((err && err.message) || err).split('\\n')[0];",
    "      throw new Error('shot ' + JSON.stringify(st) + ': ' + first);",
    '    }',
    '  }',
    '}',
  ].join('\n');
}

/** The configuration file of the recording's browser: the window's size and pixel ratio. */
export function recordConfig(script) {
  return { browser: { contextOptions: { viewport: script.viewport, deviceScaleFactor: script.scale } } };
}

/** The composing browser draws at one pixel per pixel. */
export function composeConfig() {
  return { browser: { contextOptions: { viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 } } };
}

/** What the run is told of a recording that will make a reel too long or too short. */
export function judgeLength(seconds) {
  if (seconds > MAX_REEL_SECONDS) return `The reel runs ${seconds.toFixed(1)} s: more than ${MAX_REEL_SECONDS} s is a film, not a hero loop; cut steps or holds.`;
  if (seconds < 4) return `The reel runs ${seconds.toFixed(1)} s: too short to show a task; add a step or a hold.`;
  return null;
}
