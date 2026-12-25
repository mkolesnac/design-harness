/**
 * Pure halves of `interaction-check` — no file system, no process — so they can be
 * unit-tested (`interaction-check.test.mjs`): the arguments, the states file, the code the
 * CLI hands to `playwright-cli run-code`, and the verdicts read off the run's facts.
 */
import { INSTANT_SCROLL_CSS, MOTION_INSTANT_MS, parseViewport } from '../mock-shots/mockShotsLib.mjs';

export const DEFAULT_JUDGING = '1366x768';
export const DEFAULT_PHONE = '390x844';

/**
 * The limits of a calm element, over the judging window: one use changes at most this share
 * of it (past the first figure it is said, past the second it is a `look`, no miss), moves the
 * section's mean lightness by at most this many of 255 (a `look` too), and a finger's target is at least this
 * wide and high on a phone, in CSS pixels. Read off well-made sites and the elements an owner
 * accepted: those sites mostly change under 3 %, five accepted elements 0.6 to 5.5 %, and one
 * turned down as startling 16 %.
 */
export const SAY_SHARE = 4;
export const MAX_SHARE = 8;
export const MAX_LIGHTNESS_STEP = 6;
export const MIN_TARGET = 24;

/** A change this strong in one channel counts whole; a fainter one, a tint of a row, by its part of it. */
export const FULL_STEP = 64;

/** How long an action's change is given before its picture is taken. */
export const DEFAULT_WAIT_MS = 1200;

/**
 * An element that plays by itself stops while the pointer or the focus is on it, and plays
 * again no sooner than `RESUME_MS` after they leave (`docs/site/interactive.md` → „How it
 * behaves"). `HOLD_MS` is how far apart the two pictures of a held state are taken, shorter
 * than that, so a stop that holds shows them alike; a pause is pictured `RESUME_MS` and more
 * after the focus has left its control, so the element would have played again by then.
 */
export const HOLD_MS = 2000;
export const RESUME_MS = 3000;

/**
 * How far apart the two pictures at rest are taken, with the mouse and with less motion asked
 * for: long enough for a loop that steps at a pace a visitor can follow to take a step.
 */
export const REST_APART_MS = 2500;

/**
 * A step an element plays by itself is told over 500 to 1600 ms (`docs/site/interactive.md` →
 * „A step it plays by itself is told, not switched"), mostly; its longest motion under
 * `SWITCH_MS` is a switch, a miss, and one between the two a `look`. A step is waited for
 * `STEP_WATCH_MS` at most.
 */
export const SWITCH_MS = 250;
export const MIN_LOOP_STEP_MS = 500;
/** Past this a step may drag: a `look`, not a miss. */
export const MAX_LOOP_STEP_MS = 1600;
/** A visitor scrolling past gives it a second or two: its first step starts within this of its arrival. */
export const MAX_FIRST_STEP_MS = 1200;
export const STEP_WATCH_MS = 8000;

/** The room kept over and under the section in the window its pictures are taken in. */
export const SECTION_MARGIN = 60;

/** A pixel counts as changed past this step in one channel; a picture, past this many pixels. */
export const CHANNEL_STEP = 12;
export const CHANGED_PIXELS = 40;

const ACTIONS = ['hover', 'click', 'drag'];
const STATE_KEYS = ['label', ...ACTIONS, 'by', 'at', 'wait', 'keyboard'];

/** `--url U --section CSS --frame CSS --states FILE --out DIR [--pause CSS] [--moves] [--viewport WxH] [--phone WxH] [--session NAME]`. */
export function parseArgs(argv, { judging = DEFAULT_JUDGING, phone = DEFAULT_PHONE, pid = process.pid } = {}) {
  const opts = { url: null, section: null, frame: null, states: null, out: null, pause: null, moves: false, viewport: judging, phone, session: `interaction-check-${pid}` };
  for (let i = 0; i < argv.length; i += 1) {
    const name = /^--([a-z]+)$/.exec(argv[i])?.[1];
    if (!name || !(name in opts)) return { error: `unknown argument ${argv[i]}` };
    if (name === 'moves') {
      opts.moves = true;
      continue;
    }
    i += 1;
    if (argv[i] === undefined || argv[i].startsWith('--')) return { error: `--${name} needs a value` };
    opts[name] = argv[i];
  }
  for (const name of ['url', 'section', 'frame', 'states', 'out']) if (!opts[name]) return { error: `--${name} is required` };
  if (!/^https?:\/\//.test(opts.url)) return { error: "--url is a page's whole address, http://…" };
  for (const name of ['viewport', 'phone']) if (!parseViewport(opts[name])) return { error: `bad --${name}: ${opts[name]}` };
  return opts;
}

/**
 * The states file: a JSON array, each state one thing the visitor does, after the one
 * before it. Returns `{ states }` or `{ error }`.
 */
export function validateStates(json) {
  if (!Array.isArray(json) || json.length === 0) return { error: 'the states file is a JSON array of at least one state' };
  const labels = new Set();
  for (const [i, s] of json.entries()) {
    const where = `state ${i + 1}`;
    if (!s || typeof s !== 'object' || Array.isArray(s)) return { error: `${where} is not an object` };
    for (const k of Object.keys(s)) if (!STATE_KEYS.includes(k)) return { error: `${where}: unknown key "${k}" (${STATE_KEYS.join(', ')})` };
    if (!/^[a-z0-9][a-z0-9-]*$/.test(s.label ?? '')) return { error: `${where} needs a "label" in small letters, figures and dashes` };
    if (labels.has(s.label)) return { error: `${where}: the label "${s.label}" is used twice` };
    labels.add(s.label);
    const acts = ACTIONS.filter((a) => s[a] !== undefined);
    if (acts.length !== 1 || typeof s[acts[0]] !== 'string' || !s[acts[0]]) return { error: `${where} does one thing: "hover", "click" or "drag", a CSS selector` };
    const pair = (v) => Array.isArray(v) && v.length === 2 && v.every(Number.isFinite);
    if (s.drag && !pair(s.by)) return { error: `${where}: "drag" needs "by", [x, y] in pixels` };
    if (!s.drag && s.by !== undefined) return { error: `${where}: "by" goes with "drag"` };
    if (s.at !== undefined && !(pair(s.at) && s.at.every((n) => n >= 0 && n <= 1))) return { error: `${where}: "at" is [x, y], each 0 to 1 across the target` };
    if (s.wait !== undefined && !(Number.isInteger(s.wait) && s.wait >= 0 && s.wait <= 10000)) return { error: `${where}: "wait" is whole milliseconds, 0–10000` };
    const k = s.keyboard;
    const way = k && typeof k === 'object' && !Array.isArray(k) && typeof k.tabTo === 'string' && k.tabTo && (k.press === undefined || (Array.isArray(k.press) && k.press.every((p) => typeof p === 'string' && p)));
    if (!way && !(typeof k === 'string' && k.trim())) {
      return { error: `${where} needs "keyboard": { "tabTo": CSS, "press": ["Enter"] }, or in words why a keyboard visitor misses nothing without it` };
    }
  }
  return { states: json.map((s) => ({ wait: DEFAULT_WAIT_MS, at: [0.5, 0.5], ...s })) };
}

/**
 * What runs in the browser, handed over as text: it opens each pass in a context of its
 * own, plays the states and returns facts and picture files. It judges nothing.
 * It must use nothing from outside itself but `page` and `plan`.
 */
/* v8 ignore start */
export async function interactionRun(page, plan) {
  const browser = page.context().browser();
  const passes = {};
  const settleAt = async (p) => {
    // The section's own entry motion plays out: two pictures half a second apart alike, 8 s at most.
    let last = null;
    for (let i = 0; i < 16; i += 1) {
      const now = await p.locator(plan.section).first().evaluate((el) => {
        const own = document.getAnimations().filter((a) => a.playState === 'running' && el.contains(a.effect?.target) && Number.isFinite(a.effect.getComputedTiming().endTime));
        return own.length;
      });
      if (now === 0 && last === 0) return;
      last = now;
      await p.waitForTimeout(500);
    }
  };
  const open = async (name, url, viewport, context = {}) => {
    const c = await browser.newContext({ viewport, ...context });
    const p = await c.newPage();
    const errors = [];
    p.on('pageerror', (e) => errors.push(String(e).slice(0, 200)));
    await p.addInitScript(({ css }) => {
      const add = () => { const s = document.createElement('style'); s.textContent = css; document.documentElement.appendChild(s); };
      if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', add); else add();
    }, { css: plan.css });
    await p.goto(url, { waitUntil: 'load' });
    await p.waitForLoadState('networkidle', { timeout: 10000 }).catch(() => {});
    for (const sel of [plan.section, plan.frame]) if ((await p.locator(sel).count()) === 0) throw new Error(`no element matches ${sel} on ${url}`);
    // What floats over the page stands in no picture of the section.
    await p.evaluate((sel) => {
      const root = document.querySelector(sel);
      for (const el of document.querySelectorAll('body *')) {
        const pos = getComputedStyle(el).position;
        if ((pos === 'fixed' || pos === 'sticky') && !root.contains(el) && !el.contains(root)) el.style.setProperty('visibility', 'hidden', 'important');
      }
    }, plan.section);
    // The window is made as high as the section needs, so every picture is of the window as
    // it stands: a capture that reaches past it resizes the page for a moment, which takes
    // the pointer off what it rests on.
    const high = await p.locator(plan.section).first().evaluate((el) => Math.ceil(el.getBoundingClientRect().height));
    if (high + 2 * plan.margin > viewport.height) await p.setViewportSize({ width: viewport.width, height: high + 2 * plan.margin });
    await p.locator(plan.section).first().evaluate((el, margin) => window.scrollTo({ top: el.getBoundingClientRect().top + scrollY - margin, behavior: 'instant' }), plan.margin);
    await p.waitForTimeout(700);
    await settleAt(p);
    const pass = { errors, shots: [], states: [] };
    passes[name] = pass;
    return { c, p, pass, name };
  };
  const shoot = async ({ p, pass, name }, label) => {
    const box = await p.evaluate((sel) => {
      const r = document.querySelector(sel).getBoundingClientRect();
      const top = Math.max(0, Math.floor(r.top));
      return { top, height: Math.min(innerHeight, Math.ceil(r.bottom)) - top, width: document.documentElement.clientWidth, page: document.documentElement.scrollHeight, sideways: document.documentElement.scrollWidth - document.documentElement.clientWidth };
    }, plan.section);
    const file = `${plan.out}/${name}-${pass.shots.length}-${label}.png`;
    pass.buffer = await p.screenshot({ path: file, clip: { x: 0, y: box.top, width: box.width, height: box.height } });
    const frame = await p.evaluate((sel) => { const r = document.querySelector(sel).getBoundingClientRect(); return { x: r.x, y: r.y, width: r.width, height: r.height }; }, plan.frame);
    pass.shots.push({ label, file, pageHeight: box.page, sideways: box.sideways, frame: { ...frame, y: frame.y - box.top }, window: box.width });
    return file;
  };
  const point = async (p, s) => {
    const sel = s.hover ?? s.click ?? s.drag;
    if ((await p.locator(sel).count()) === 0) throw new Error(`no element matches ${sel}`);
    const target = p.locator(sel).first();
    const r = await target.evaluate((el) => { const q = el.getClientRects(); const b = q.length > 1 ? q[0] : el.getBoundingClientRect(); return { x: b.x, y: b.y, width: b.width, height: b.height }; });
    if (!(r.width > 0 && r.height > 0)) throw new Error(`${sel} takes up no room on the page`);
    return { x: r.x + r.width * s.at[0], y: r.y + r.height * s.at[1], width: r.width, height: r.height };
  };
  const byMouse = async (p, s) => {
    const { x, y } = await point(p, s);
    await p.mouse.move(x, y, { steps: 8 });
    if (s.click) { await p.mouse.down(); await p.mouse.up(); }
    if (s.drag) { await p.mouse.down(); await p.mouse.move(x + s.by[0], y + s.by[1], { steps: 12 }); await p.mouse.up(); }
  };
  const play = async (run, act, after, then) => {
    for (const s of plan.states) {
      const state = { label: s.label, kind: s.hover ? 'hover' : s.click ? 'click' : 'drag' };
      run.pass.states.push(state);
      try {
        // An element that plays goes on playing under the mouse, so a use is read against the
        // moment just before it, not against a picture taken at rest.
        if (plays && run.name === 'mouse') state.before = await shoot(run, `${s.label}-before`);
        const said = await act(run.p, s);
        if (said) Object.assign(state, said);
        if (said?.skipped) continue;
        if (after) Object.assign(state, await after(run, s));
        await run.p.waitForTimeout(s.wait);
        state.file = await shoot(run, s.label);
        if (then) Object.assign(state, await then(run, s));
      } catch (e) {
        state.error = String(e.message ?? e).split('\n')[0].slice(0, 200);
      }
    }
  };

  // Whether it plays by itself, as the browser sees it: two pictures at rest not byte for byte
  // alike. Only a hint, for which pictures to take: the verdicts read the pictures.
  let plays = false;
  // After a state is pictured, an element that plays is given time to play on, and pictured again.
  const holds = async (run, s) => {
    await run.p.waitForTimeout(plan.hold);
    return { held: await shoot(run, `${s.label}-held`) };
  };
  const focusName = (p) => p.evaluate(() => { const a = document.activeElement; return (a.getAttribute('aria-label') || a.labels?.[0]?.innerText || a.labels?.[0]?.getAttribute('aria-label') || a.innerText || a.getAttribute('title') || (a.getAttribute('aria-labelledby') ?? '').split(/\s+/).map((id) => document.getElementById(id)?.innerText ?? '').join(' ')).replace(/\s+/g, ' ').trim().slice(0, 80); });
  const tabTo = async (p, sel) => {
    const on = () => p.evaluate((x) => Boolean(document.activeElement?.closest(x) ?? null), sel);
    if (await on()) return true;
    await p.evaluate(() => { document.activeElement?.blur(); getSelection()?.removeAllRanges(); });
    for (let tabs = 0; tabs < 200 && !(await on()); tabs += 1) await p.keyboard.press('Tab');
    return on();
  };

  { // The mouse, then a pointer that crosses the section fast and leaves it.
    const run = await open('mouse', plan.url, plan.judging);
    run.pass.rest = await shoot(run, 'rest');
    const restBuffer = run.pass.buffer;
    await run.p.waitForTimeout(plan.restApart);
    run.pass.restAgain = await shoot(run, 'rest-again');
    plays = !restBuffer.equals(run.pass.buffer);
    if (plays) { // How long a step it plays by itself moves: the longest CSS or Web Animations motion in its frame, delay included.
      const longest = () => run.p.evaluate((sel) => {
        const frame = document.querySelector(sel);
        return Math.max(0, ...document.getAnimations().filter((a) => a.playState === 'running' && frame.contains(a.effect?.target)).map((a) => { const t = a.effect.getComputedTiming(); return Number.isFinite(t.endTime) ? t.endTime : 0; }));
      }, plan.frame);
      let step = 0;
      for (let waited = 0; waited < plan.stepWatch && step === 0; waited += 50) { step = await longest(); if (step === 0) await run.p.waitForTimeout(50); }
      for (let i = 0; i < 30 && step > 0; i += 1) { await run.p.waitForTimeout(50); step = Math.max(step, await longest()); }
      run.pass.loopStep = Math.round(step);
      await settleAt(run.p);
    }
    if (plays) { // The pointer comes to rest just inside the frame's corner, and it plays on there.
      const f = await run.p.locator(plan.frame).first().boundingBox();
      await run.p.mouse.move(f.x + Math.min(12, f.width / 2), f.y + Math.min(12, f.height / 2), { steps: 8 });
      await run.p.waitForTimeout(600);
      await settleAt(run.p); // a step under way when the pointer came finishes its own motion first
      run.pass.held = await shoot(run, 'held');
      await run.p.waitForTimeout(plan.restApart);
      run.pass.heldAgain = await shoot(run, 'held-again');
    }
    await play(run, byMouse, null, plays ? holds : null);
    const box = await run.p.locator(plan.section).first().boundingBox();
    for (let i = 0; i < 40; i += 1) {
      const f = (n) => ((i * n) % 17) / 17;
      await run.p.mouse.move(box.x + box.width * f(7), Math.max(1, box.y + box.height * f(5)));
    }
    await run.p.mouse.move(1, 1);
    await run.p.waitForTimeout(2000);
    run.pass.left = await shoot(run, 'left');
    if (plays) { // Some while after the pointer left, it plays again.
      await run.p.waitForTimeout(plan.resume);
      run.pass.resumed = await shoot(run, 'resumed');
      await run.p.waitForTimeout(1500);
      run.pass.resumedAgain = await shoot(run, 'resumed-again');
    }
    await run.c.close();
  }
  if (plays) { // Arrived at by the wheel, the pointer standing still mid-window: a page scrolled under it is not use, so it plays.
    const run = await open('arrive', plan.url, plan.judging);
    await run.p.setViewportSize(plan.judging); // a visitor's window, not one made as high as the section
    await run.p.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
    const mid = { x: plan.judging.width / 2, y: plan.judging.height / 2 };
    await run.p.mouse.move(mid.x, mid.y, { steps: 8 });
    await run.p.waitForTimeout(300);
    const under = () => run.p.evaluate(({ sel, x, y }) => { const r = document.querySelector(sel).getBoundingClientRect(); return x >= r.left && x <= r.right && y >= r.top && y <= r.bottom; }, { sel: plan.frame, ...mid });
    for (let i = 0; i < 200 && !(await under()); i += 1) { await run.p.mouse.wheel(0, 120); await run.p.waitForTimeout(40); }
    run.pass.underPointer = await under();
    if (run.pass.underPointer) { // How soon it first moves once it is in view.
      const moving = () => run.p.evaluate((sel) => { const frame = document.querySelector(sel); return document.getAnimations().some((a) => a.playState === 'running' && frame.contains(a.effect?.target)); }, plan.frame);
      const since = Date.now();
      run.pass.firstMotion = -1;
      while (Date.now() - since < plan.stepWatch) { if (await moving()) { run.pass.firstMotion = Date.now() - since; break; } await run.p.waitForTimeout(50); }
      await settleAt(run.p);
      await run.p.waitForTimeout(700);
      run.pass.arrived = await shoot(run, 'arrived');
      await run.p.waitForTimeout(plan.restApart);
      run.pass.arrivedMid = await shoot(run, 'arrived-mid');
      await run.p.waitForTimeout(plan.resume);
      run.pass.arrivedAgain = await shoot(run, 'arrived-again');
    }
    await run.c.close();
  }
  { // A finger on a phone: a tap does what the pointer does, and a swipe begun on the element scrolls the page.
    const run = await open('touch', plan.url, plan.phone, { hasTouch: true, isMobile: true, deviceScaleFactor: 2 });
    run.pass.rest = await shoot(run, 'rest');
    const cdp = await run.c.newCDPSession(run.p);
    const touch = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] });
    await play(run, async (p, s) => {
      const { x, y, width, height } = await point(p, s);
      if (!s.drag) { await p.touchscreen.tap(x, y); return { target: { width, height }, kind: 'tap' }; }
      await touch('touchStart', x, y);
      for (let i = 1; i <= 12; i += 1) { await touch('touchMove', x + (s.by[0] * i) / 12, y + (s.by[1] * i) / 12); await p.waitForTimeout(16); }
      await touch('touchEnd');
      return { target: { width, height }, kind: 'drag' };
    }, null, plays ? holds : null);
    const { x, y } = await point(run.p, plan.states[0]);
    const before = await run.p.evaluate(() => scrollY);
    const up = (await run.p.evaluate(() => document.documentElement.scrollHeight - innerHeight - scrollY)) > 120 ? -1 : 1;
    await touch('touchStart', x, y);
    for (let i = 1; i <= 12; i += 1) { await touch('touchMove', x, y + up * 14 * i); await run.p.waitForTimeout(16); }
    await touch('touchEnd');
    await run.p.waitForTimeout(700);
    run.pass.swipe = Math.abs((await run.p.evaluate(() => scrollY)) - before);
    await run.c.close();
  }
  { // The keyboard: Tab from the page's start, so what it meets is what a keyboard visitor meets.
    const run = await open('keyboard', plan.url, plan.judging);
    run.pass.rest = await shoot(run, 'rest');
    await play(run, async (p, s) => {
      if (typeof s.keyboard === 'string') return { skipped: s.keyboard };
      if (!(await tabTo(p, s.keyboard.tabTo))) return { unreachable: s.keyboard.tabTo, skipped: 'not reached' };
      const name = await focusName(p);
      await p.waitForTimeout(400);
      const focused = await shoot(run, `${s.label}-focus`);
      let focusedAgain; // An element that plays stops while the focus is in it.
      if (plays) {
        await p.waitForTimeout(plan.hold);
        focusedAgain = await shoot(run, `${s.label}-focus-again`);
      }
      await p.evaluate(() => { const a = document.activeElement; a.dataset.dhFocus = '1'; a.blur(); });
      await p.waitForTimeout(400);
      const unfocused = await shoot(run, `${s.label}-nofocus`);
      await p.evaluate(() => { const a = document.querySelector('[data-dh-focus]'); delete a.dataset.dhFocus; a.focus({ focusVisible: true, preventScroll: true }); });
      for (const key of s.keyboard.press ?? []) await p.keyboard.press(key);
      return { name, focused, focusedAgain, unfocused };
    });
    await run.c.close();
  }
  if (plays && plan.pause) { // Its pause control, from the keyboard: pressed, and the focus gone, it stays still.
    const run = await open('pause', plan.url, plan.judging);
    if (!(await tabTo(run.p, plan.pause))) run.pass.unreachable = plan.pause;
    else {
      run.pass.name = await focusName(run.p);
      await run.p.keyboard.press('Enter');
      await run.p.evaluate(() => document.activeElement?.blur());
      await run.p.mouse.move(1, 1);
      await run.p.waitForTimeout(plan.resume + 1500);
      run.pass.paused = await shoot(run, 'paused');
      await run.p.waitForTimeout(plan.hold);
      run.pass.pausedAgain = await shoot(run, 'paused-again');
    }
    await run.c.close();
  }
  { // Less motion asked for: it stands still at rest, and answers at once.
    const run = await open('reduced', plan.url, plan.judging, { reducedMotion: 'reduce' });
    run.pass.rest = await shoot(run, 'rest');
    await run.p.waitForTimeout(plan.restApart);
    run.pass.restAgain = await shoot(run, 'rest-again');
    await play(run, byMouse, async ({ p }) => {
      await p.waitForTimeout(80);
      const moving = await p.evaluate(({ sel, instant }) => {
        const root = document.querySelector(sel);
        return document.getAnimations().filter((a) => a.playState === 'running' && root.contains(a.effect?.target) && a.effect.getComputedTiming().endTime > instant).length;
      }, { sel: plan.section, instant: plan.instant });
      return { moving, atOnce: await shoot(run, `${plan.states[run.pass.states.length - 1].label}-at-once`) };
    });
    await run.c.close();
  }
  { // No script: the section at rest is whole without it.
    const run = await open('noscript', plan.url, plan.judging, { javaScriptEnabled: false });
    run.pass.rest = await shoot(run, 'rest');
    await run.c.close();
  }
  return passes;
}
/* v8 ignore stop */

/** The whole `run-code` text for one check. */
export function buildRunCode({ opts, states, out, hideCss = '' }) {
  const plan = {
    url: opts.url,
    section: opts.section,
    frame: opts.frame,
    states,
    margin: SECTION_MARGIN,
    out,
    judging: parseViewport(opts.viewport),
    phone: parseViewport(opts.phone),
    css: `${INSTANT_SCROLL_CSS}\n${hideCss}`,
    instant: MOTION_INSTANT_MS,
    pause: opts.pause ?? null,
    hold: HOLD_MS,
    resume: RESUME_MS,
    restApart: REST_APART_MS,
    stepWatch: STEP_WATCH_MS,
  };
  return `async page => {\n  const run = ${interactionRun.toString()};\n  return JSON.stringify(await run(page, ${JSON.stringify(plan)}));\n}`;
}

/**
 * Two raw pictures of one section beside each other: how many pixels differ, how many that
 * is with a faint change counted by its strength (`weight`), the box they lie in, and each picture's mean lightness. Pictures of two sizes differ whole.
 */
export function compare(a, b) {
  const light = (p) => { let sum = 0; for (let i = 0; i < p.data.length; i += p.channels) sum += 0.2126 * p.data[i] + 0.7152 * p.data[i + 1] + 0.0722 * p.data[i + 2]; return sum / (p.width * p.height); };
  const step = Math.abs(light(a) - light(b));
  if (a.width !== b.width || a.height !== b.height) return { pixels: Math.max(a.width * a.height, b.width * b.height), weight: Math.max(a.width * a.height, b.width * b.height), box: null, resized: true, step };
  let pixels = 0;
  let weight = 0;
  let [x0, y0, x1, y1] = [Infinity, Infinity, -1, -1];
  for (let i = 0; i < a.data.length; i += a.channels) {
    let most = 0;
    for (let c = 0; c < 3; c += 1) most = Math.max(most, Math.abs(a.data[i + c] - b.data[i + c]));
    if (most <= CHANNEL_STEP) continue;
    pixels += 1;
    weight += Math.min(1, most / FULL_STEP);
    const k = i / a.channels;
    const x = k % a.width;
    const y = Math.floor(k / a.width);
    x0 = Math.min(x0, x);
    x1 = Math.max(x1, x);
    y0 = Math.min(y0, y);
    y1 = Math.max(y1, y);
  }
  return { pixels, weight, box: pixels ? { x0, y0, x1, y1 } : null, resized: false, step };
}

/** The pairs of pictures `judge` needs compared, as `[a, b]`. */
export function comparisons(passes) {
  const pairs = [];
  const chain = (pass) => {
    let before = pass.rest;
    for (const s of pass.states) {
      const from = s.before ?? s.unfocused ?? before;
      if (s.file) {
        pairs.push([from, s.file]);
        before = s.file;
      }
      if (s.focused) pairs.push([s.focused, s.unfocused]);
      if (s.atOnce && s.file) pairs.push([s.atOnce, s.file]);
    }
  };
  for (const name of ['mouse', 'touch', 'keyboard', 'reduced']) chain(passes[name]);
  const { mouse, pause } = passes;
  pairs.push([passes.reduced.rest, passes.reduced.restAgain], [mouse.rest, mouse.restAgain]);
  for (const s of mouse.states) if (s.file) pairs.push([mouse.rest, s.file]);
  // What an element that plays by itself is judged on as well.
  if (mouse.held) pairs.push([mouse.held, mouse.heldAgain]);
  if (mouse.resumed) pairs.push([mouse.resumed, mouse.resumedAgain]);
  if (passes.arrive?.arrived) {
    pairs.push([passes.arrive.arrived, passes.arrive.arrivedAgain]);
    if (passes.arrive.arrivedMid) pairs.push([passes.arrive.arrived, passes.arrive.arrivedMid]);
  }
  for (const name of ['mouse', 'touch']) for (const s of passes[name].states) if (s.file && s.held) pairs.push([s.file, s.held]);
  for (const s of passes.keyboard.states) if (s.focused && s.focusedAgain) pairs.push([s.focused, s.focusedAgain]);
  if (pause?.paused) pairs.push([pause.paused, pause.pausedAgain]);
  return pairs;
}

/**
 * The findings: `{ misses, looks, notes, passed }`, each line naming its pass and its state.
 * `between(a, b)` is `compare` of two pictures; `area` the judging window's, in pixels.
 * `moves`: its use moves the piece itself (a row dragged along), so neither the share of the
 * window a use changes, the lightness it shifts nor a frame as wide as the window is said.
 */
export function judge(passes, between, area, { moves = false } = {}) {
  const changed = (a, b) => between(a, b).resized || between(a, b).pixels > CHANGED_PIXELS;
  const misses = [];
  const looks = [];
  const notes = [];
  const passed = [];
  const { mouse } = passes;
  // It plays by itself: two pictures at rest differ. It may (docs/site/interactive.md → „How it
  // behaves"), but then it stops while it is used, and its uses are read from it held.
  const plays = changed(mouse.rest, mouse.restAgain);
  const firstFrame = mouse.shots[0].frame;
  /** What one change does past the calm limits, `say` putting its share of the window in words. */
  const calm = (c, say) => {
    const share = (100 * c.weight) / area;
    const said = say(share.toFixed(1));
    const found = [];
    const past = [];
    if (c.resized) found.push('the section changes its height');
    else {
      if (!moves && share > MAX_SHARE) past.push(`${said}, over ${MAX_SHARE}`);
      if (!moves && c.step > MAX_LIGHTNESS_STEP) past.push(`the section's lightness jumps by ${c.step.toFixed(0)} of 255, over ${MAX_LIGHTNESS_STEP}`);
      const f = firstFrame;
      if (c.box && (c.box.x0 < f.x - 2 || c.box.y0 < f.y - 2 || c.box.x1 > f.x + f.width + 2 || c.box.y1 > f.y + f.height + 2)) found.push('something changes outside its frame');
    }
    return { found, past, share, said };
  };
  const names = { mouse: 'mouse', touch: 'touch', keyboard: 'keyboard', reduced: 'less motion' };
  for (const [key, name] of Object.entries(names)) {
    const pass = passes[key];
    let before = pass.rest;
    for (const s of pass.states) {
      const at = `${name} · ${s.label}`;
      if (s.unreachable) {
        misses.push(`${at}: Tab never reaches ${s.unreachable}`);
        continue;
      }
      if (s.skipped) {
        notes.push(`${at}: no keyboard way, for this reason: ${s.skipped}`);
        continue;
      }
      if (s.error) {
        misses.push(`${at}: ${s.error}`);
        continue;
      }
      const found = [];
      // On an element that plays, a press on the item its loop already shows changes nothing
      // but stops it there: held still, it answered.
      const stopped = plays && s.kind && s.kind !== 'hover' && s.held && !changed(s.file, s.held);
      if (!changed(s.before ?? s.unfocused ?? before, s.file) && !stopped) found.push('nothing changed');
      if (s.focused && !changed(s.focused, s.unfocused)) found.push('the focus cannot be seen');
      if (s.focused && !s.name) found.push('the focused control has no name for a screen reader');
      if (key === 'reduced' && (s.moving > 0 || changed(s.atOnce, s.file))) found.push('it still moves');
      if (plays && s.held && s.kind !== 'hover' && changed(s.file, s.held)) found.push('it went on playing after it answered');
      if (plays && s.focusedAgain && changed(s.focused, s.focusedAgain)) found.push('it went on playing with the focus in it');
      before = s.file;
      if (found.length) misses.push(`${at}: ${found.join('; ')}`);
      else passed.push(at);
    }
    for (const e of pass.errors) misses.push(`${name}: a script error, ${e}`);
    const sideways = pass.shots.find((x) => x.sideways > 0);
    if (sideways) misses.push(`${name} · ${sideways.label}: the page scrolls sideways by ${sideways.sideways} px`);
    const grown = pass.shots.find((x) => x.pageHeight !== pass.shots[0].pageHeight);
    if (grown) notes.push(`${name} · ${grown.label}: the page's height changes by ${grown.pageHeight - pass.shots[0].pageHeight} px, moving what stands below`);
  }
  if (changed(passes.reduced.rest, passes.reduced.restAgain)) misses.push('less motion · at rest: it moves by itself');
  if (plays) {
    const loop = calm(between(mouse.rest, mouse.restAgain), (share) => `in 2.5 s it changes ${share} % of the window`);
    if (loop.found.length) misses.push(`calm · playing by itself: ${loop.found.join('; ')}`);
    if (loop.past.length) looks.push(`calm · playing by itself: ${loop.past.join('; ')}`);
    if (!loop.found.length && !loop.past.length) passed.push(`calm · playing by itself: ${loop.said}`);
    if (mouse.loopStep === 0) notes.push(`calm · its loop's step: no CSS or Web Animations motion was seen in ${STEP_WATCH_MS / 1000} s; a step that only switches looks cheap, so watch one`);
    else if (mouse.loopStep > 0 && mouse.loopStep < SWITCH_MS) misses.push(`calm · its loop's step: it switches in ${mouse.loopStep} ms; a step it plays by itself is told, mostly over 500 to 1600 ms, eased in and out`);
    else if (mouse.loopStep > 0 && mouse.loopStep < MIN_LOOP_STEP_MS) looks.push(`calm · its loop's step: it moves over ${mouse.loopStep} ms, under the ${MIN_LOOP_STEP_MS} a step mostly takes; watch that it can be followed`);
    else if (mouse.loopStep > MAX_LOOP_STEP_MS) looks.push(`calm · its loop's step: it moves over ${mouse.loopStep} ms, past the ${MAX_LOOP_STEP_MS} a step mostly takes; watch that it does not drag`);
    else if (mouse.loopStep > 0) passed.push(`calm · its loop's step: it moves over ${mouse.loopStep} ms`);
    if (!mouse.held) misses.push('mouse · resting: the pointer was not brought to rest on it');
    else if (!changed(mouse.held, mouse.heldAgain)) misses.push('mouse · resting: it stops under a resting pointer; only a press, a touch or the focus stops it');
    else passed.push('mouse · resting: it plays on under a resting pointer');
    if (mouse.resumed && !changed(mouse.resumed, mouse.resumedAgain)) notes.push('mouse · left: it had not played again 5 s after the pointer left');
    const { arrive } = passes;
    if (arrive && !arrive.underPointer) notes.push('mouse · arrived: the wheel never brought its frame under a pointer standing mid-window');
    else if (arrive?.arrived && !changed(arrive.arrived, arrive.arrivedAgain) && !(arrive.arrivedMid && changed(arrive.arrived, arrive.arrivedMid))) misses.push('mouse · arrived: scrolled to by the wheel under a pointer standing still mid-window, it stands still; a page scrolled under a still pointer is not use');
    else if (arrive?.arrived) passed.push('mouse · arrived: it plays when the page is scrolled to it under a still pointer');
    if (arrive?.firstMotion > MAX_FIRST_STEP_MS) misses.push(`mouse · arrived: it first moves ${arrive.firstMotion} ms after it is scrolled into view; a visitor scrolling past needs it moving within ${MAX_FIRST_STEP_MS} ms`);
    else if (arrive?.firstMotion === -1) notes.push(`mouse · arrived: no CSS or Web Animations motion was seen in ${STEP_WATCH_MS / 1000} s after it was scrolled into view; watch how soon it moves`);
    else if (arrive?.firstMotion >= 0) passed.push(`mouse · arrived: it first moves ${arrive.firstMotion} ms after it is scrolled into view`);
    for (const e of arrive?.errors ?? []) misses.push(`mouse · arrived: a script error, ${e}`);
    const { pause } = passes;
    if (!pause) misses.push('pause: it plays by itself, and no pause control was named (--pause)');
    else if (pause.unreachable) misses.push(`pause: Tab never reaches ${pause.unreachable}`);
    else {
      const found = [];
      if (!pause.name) found.push('the control has no name for a screen reader');
      if (changed(pause.paused, pause.pausedAgain)) found.push('it plays on once its pause control is pressed');
      if (found.length) misses.push(`pause: ${found.join('; ')}`);
      else passed.push('pause · it stays still once its pause control is pressed');
    }
  }
  if (!moves && firstFrame.x <= 1 && firstFrame.x + firstFrame.width >= mouse.shots[0].window - 1) looks.push("calm · the frame: it runs the window's full width, so a pointer meets it by accident");
  for (const s of mouse.states) {
    if (!s.file) continue;
    const { found, past, share, said } = calm(between(s.before ?? mouse.rest, s.file), (x) => `one use changes ${x} % of the window`);
    const at = `calm · ${s.label}`;
    if (found.length) misses.push(`${at}: ${found.join('; ')}`);
    if (past.length) looks.push(`${at}: ${past.join('; ')}`);
    if (!found.length && !past.length) passed.push(`${at}: ${said}${!moves && share > SAY_SHARE ? `, more than the ${SAY_SHARE} to aim under` : ''}`);
  }
  for (const s of passes.touch.states) {
    if (s.target && Math.min(s.target.width, s.target.height) < MIN_TARGET) misses.push(`touch · ${s.label}: its target is ${Math.round(s.target.width)} × ${Math.round(s.target.height)} px on a phone, under ${MIN_TARGET}`);
  }
  if (!(passes.touch.swipe > 40)) misses.push('touch: a swipe begun on it does not scroll the page');
  else passed.push('touch · a swipe begun on it scrolls the page');
  return { misses, looks, notes, passed };
}
