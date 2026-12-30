/**
 * The pure half of `design-harness app-reel`: the script's checks, the Playwright code that
 * records each shot frame by frame on a held clock, and the timeline that says, for every
 * frame of the loop, which recorded frame of which shot stands there and what part of it.
 * Tested by app-reel.test.mjs; app-reel.mjs runs playwright-cli, sharp and ffmpeg with what
 * these return.
 */

import { hideCssLines } from '../../lib/browser/devStrip.mjs';
import { parseViewport } from '../mock-shots/mockShotsLib.mjs';

/** Frames per second of the recording and of the loop. */
export const DEFAULT_FPS = 25;

/** The recording's device pixel ratio: zooms stay sharp to twice the frame's size. */
export const DEFAULT_SCALE = 2;

/** Seconds one shot fades into the next, and the last into the first. */
export const DEFAULT_TRANSITION = 0.6;

/** The loop's own size: the part of the app's window it shows, in the file's pixels. */
export const DEFAULT_SIZE = '1200x900';

/** Milliseconds the recording runs on after each kind of step, so its answer is seen. */
export const PACE_MS = { click: 700, hover: 500, fill: 500, press: 500, scroll: 600, leave: 200, glide: 600, typeKey: 70, hold: 1800 };

/** The longest a loop runs before the tool warns, in seconds. */
export const MAX_SECONDS = 15;

/** What a page can carry of one loop before the tool warns, in kilobytes. */
export const MAX_KB = 1500;

const NAME_PATTERN = /^[A-Za-z0-9._-]+$/;
const KEY_PATTERN = /^(?:(?:Shift|Control|Alt|Meta|ControlOrMeta)\+)*(?:[A-Z][A-Za-z0-9]+|.)$/u;
const ACTION_KEYS = ['click', 'hover', 'fill', 'type', 'press', 'scroll', 'leave', 'wait', 'waitFor'];

export const USAGE =
  'usage: design-harness app-reel <script.json> --out <file.mp4> [--surface <name>] [--signed-out] [--base <url>] [--session <name>]';

/** A click, hover or zoom target: a role + name, a visible text, a placeholder or a CSS selector. */
function hasTarget(t) {
  return Boolean(t && typeof t === 'object' && (t.name || t.text || t.placeholder || t.selector));
}

/** The run's options, or `{ error }`. */
export function parseArgs(argv) {
  const opts = { script: null, out: null, base: null, session: `app-reel-${process.pid}` };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (['--out', '--base', '--session'].includes(arg)) {
      const value = argv[(i += 1)];
      if (!value) return { error: `${arg} needs a value` };
      opts[arg.slice(2)] = value;
    } else if (arg.startsWith('--')) {
      return { error: `unknown option ${arg}` };
    } else if (!opts.script) {
      opts.script = arg;
    } else {
      return { error: `unexpected argument ${arg}` };
    }
  }
  if (!opts.script) return { error: 'name the script (a JSON file)' };
  if (!opts.out || !opts.out.endsWith('.mp4')) return { error: '--out <file.mp4> is required' };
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
  if (key === 'leave' && value !== true) return `${where}: leave is true`;
  if ((key === 'scroll' || key === 'waitFor') && !(typeof value === 'string' && value)) return `${where}: ${key} needs a string`;
  return null;
}

/** Checks a script and fills in its defaults: `{ script }`, `viewport` and `size` parsed, or `{ error }`. */
export function validateScript(json, { viewport: defaultViewport = '1366x768' } = {}) {
  if (!json || typeof json !== 'object' || Array.isArray(json)) return { error: 'the script is a JSON object' };
  const viewport = parseViewport(json.viewport ?? defaultViewport);
  if (!viewport) return { error: '"viewport" is WIDTHxHEIGHT, e.g. 1366x768' };
  const scale = json.scale ?? DEFAULT_SCALE;
  if (![1, 2, 3].includes(scale)) return { error: '"scale" is 1, 2 or 3' };
  const fps = json.fps ?? DEFAULT_FPS;
  if (!(Number.isInteger(fps) && fps >= 12 && fps <= 30)) return { error: '"fps" is a whole number, 12–30' };
  if (json.cursor !== undefined && typeof json.cursor !== 'boolean') return { error: '"cursor" is true or false' };
  const transition = json.transition ?? DEFAULT_TRANSITION;
  if (!(Number.isFinite(transition) && transition >= 0 && transition <= 2)) return { error: '"transition" is seconds, 0–2' };
  const size = parseViewport(json.size ?? DEFAULT_SIZE);
  if (!size || size.width % 2 || size.height % 2) return { error: '"size" is WIDTHxHEIGHT with even sides' };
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
  return { script: { viewport, scale, fps, cursor: json.cursor ?? true, transition, size, shots } };
}

/**
 * A rectangle grown round its centre to `aspect` (width / height), kept inside
 * the window. One that cannot fit at that aspect is shrunk, and then centred on
 * `focus` (the point the shot is about) where one is given, so that an upright
 * loop of a wide window keeps what the shot shows, not the middle of the screen.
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

/** Slow in, slow out. */
export function ease(p) {
  const t = Math.min(1, Math.max(0, p));
  return t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
}

/**
 * Every frame of the loop: for each, the one recorded frame it shows, or the two it fades
 * between, the later one `opacity` over the earlier. `shots` are the recorded ones:
 * `{ frames, from: rect, to: rect }`, rectangles in the window's CSS pixels; each shot's zoom
 * runs from its first frame to its last, and `rect` comes back fitted to `aspect`. The last shot
 * fades into the first, so the loop closes with no jump, and it opens on the last shot's end:
 * the finished state is the first frame, which is also the poster.
 */
export function timeline(shots, { fps, transition, aspect, viewport }) {
  const shortest = Math.min(...shots.map((s) => s.frames));
  const overlap = Math.min(Math.round(transition * fps), Math.floor(shortest / 2));
  const layer = (shot, frame, opacity) => {
    const s = shots[shot];
    const p = ease(s.frames > 1 ? frame / (s.frames - 1) : 1);
    const raw = s.from.map((v, j) => v + (s.to[j] - v) * p);
    const focus = [s.to[0] + s.to[2] / 2, s.to[1] + s.to[3] / 2];
    return { shot, frame, rect: fitRect(raw, aspect, viewport, focus), opacity };
  };
  const out = [];
  for (const [i, s] of shots.entries()) {
    const before = (i + shots.length - 1) % shots.length;
    for (let k = 0; k < s.frames - overlap; k += 1) {
      const layers = [layer(i, k, k < overlap ? k / overlap : 1)];
      if (k < overlap) layers.unshift(layer(before, shots[before].frames - overlap + k, 1));
      out.push(layers);
    }
  }
  return out;
}

/** `<shot>/00001.jpg` … as the recorder names a frame, under its folder. */
export function rawFrameName(shot, frame) {
  return `${shot}/${String(frame + 1).padStart(5, '0')}.jpg`;
}

/** A layer's rectangle in the raw picture's own pixels, whole and inside it, as sharp's `extract` takes it. */
export function extractOf([x, y, w, h], { viewport, scale }) {
  const width = Math.max(1, Math.min(Math.round(w * scale), viewport.width * scale));
  const height = Math.max(1, Math.min(Math.round(h * scale), viewport.height * scale));
  return {
    left: Math.min(Math.round(x * scale), viewport.width * scale - width),
    top: Math.min(Math.round(y * scale), viewport.height * scale - height),
    width,
    height,
  };
}

/** Two pictures' bytes, the second `opacity` over the first. */
export function blend(under, over, opacity) {
  const out = Buffer.allocUnsafe(under.length);
  for (let i = 0; i < under.length; i += 1) out[i] = Math.round(under[i] + (over[i] - under[i]) * opacity);
  return out;
}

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
 * played at the recorder's pace, so a loop moves as the app does, whatever
 * the machine's speed. Returns per shot its frame count and its zoom's two
 * rectangles, measured where they name an element: `from` when the shot
 * starts, `to` when it ends, or when it starts where the shot's steps took it
 * off the screen (a form sent, a page left).
 */
export function recordCode({ script, base, outDir, hideCss = '' }) {
  const { viewport, fps, cursor } = script;
  const shots = script.shots.map((s) => ({ ...s, url: base.replace(/\/$/, '') + s.route }));
  return [
    'async page => {',
    `  const shots = ${JSON.stringify(shots)};`,
    `  const step = ${(1000 / fps).toFixed(4)};`,
    `  const pace = ${JSON.stringify(PACE_MS)};`,
    `  const useCursor = ${JSON.stringify(cursor)};`,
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
    `    await page.screenshot({ path: ${JSON.stringify(outDir)} + '/' + cur.name + '/' + String(n).padStart(5, '0') + '.jpg', type: 'jpeg', quality: 90, caret: 'initial' });`,
    '  };',
    '  const run = async (ms) => { for (let t = 0; t < ms - 0.5; t += step) await frame(); };',
    '  const glide = async (loc) => {',
    '    if (!useCursor) return;',
    '    const box = await loc.boundingBox({ timeout: 5000 }).catch(() => null);',
    '    if (box) await glideTo(box.x + Math.min(box.width / 2, 40), box.y + box.height / 2);',
    '  };',
    '  const glideTo = async (x1, y1) => {',
    '    const x0 = px, y0 = py;',
    '    const k = Math.max(1, Math.round(pace.glide / step));',
    '    for (let i = 1; i <= k; i += 1) { const p = i / k; const e = p < 0.5 ? 4 * p * p * p : 1 - (-2 * p + 2) ** 3 / 2; px = x0 + (x1 - x0) * e; py = y0 + (y1 - y0) * e; await frame(); }',
    '  };',
    '  const dress = async () => {',
    ...hideCssLines(hideCss, '    '),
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
    // The pointer goes out of the window, so that what it stood on loses its hover.
    "      } else if (key === 'leave') {",
    '        if (live && useCursor) await glideTo(px, viewport.height + 40);',
    '        await page.mouse.move(0, viewport.height + 40);',
    '        if (live) await run(pace.leave);',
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

/** What the run is told of a loop that is too long, too short or too heavy for a page. */
export function warningsOf({ seconds, kb }) {
  const warnings = [];
  if (seconds > MAX_SECONDS) warnings.push(`it runs ${seconds.toFixed(1)} s: more than ${MAX_SECONDS} s is a film, not one moment; cut steps or holds`);
  if (seconds < 3) warnings.push(`it runs ${seconds.toFixed(1)} s: too short to follow; add a hold`);
  if (kb > MAX_KB) warnings.push(`it is ${kb} KB: more than ${MAX_KB} KB is heavy for a page; make "size" or the loop smaller`);
  return warnings;
}

/** Which frames the sheet shows: nine, evenly apart, the first and the last among them. */
export const sheetFrames = (count) => [...new Set(Array.from({ length: 9 }, (_, i) => Math.round((i * (count - 1)) / 8)))];
