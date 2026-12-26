/**
 * Pure halves of `app-shots` — no browser, no file system — so they can be
 * unit-tested (`app-shots.test.mjs`): the argument parsing, the states file's
 * validation, the capture plan and file names, and the Playwright code the CLI
 * hands to `playwright-cli run-code`.
 *
 * The CLI exists because every design pass and verification captures routes
 * state by state, and each session would otherwise write that loop again by
 * hand: set the viewport, scroll the page through so lazy content renders,
 * screenshot. The run hides the dev chrome of the surface's framework preset
 * (`hideCss`) on every page it opens.
 */

import { pathOfUrl } from '../../lib/browser/signIn.mjs';
import { INSTANT_SCROLL_CSS, MOTION_INSTANT_MS, parseViewport } from '../mock-shots/mockShotsLib.mjs';

/** Viewports captured when neither the run, a state nor the surface names any. */
export const DEFAULT_VIEWPORTS = ['1366x768'];

/** What is captured per viewport: the first screen at rest, the whole page after scrolling. */
export const CAPTURE_KINDS = ['first', 'full'];

/**
 * The lines that hide the framework's dev chrome on every page the run opens,
 * from an init script (so a page opened by a click is covered too); nothing
 * when the framework has none.
 */
export function hideDevChromeCode(hideCss) {
  if (!hideCss) return '';
  return [
    '  await page.addInitScript((css) => {',
    "    const hide = () => { const s = document.createElement('style'); s.textContent = css; document.documentElement.appendChild(s); };",
    "    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', hide); else hide();",
    `  }, ${JSON.stringify(hideCss)});`,
  ].join('\n');
}

/**
 * Parse `argv` (without node and the script) into the run's options.
 * `viewports` is the default when `--viewports` is absent (the CLI passes the
 * surface's judging viewport). Returns `{ error }` for anything the CLI should
 * refuse, so the caller prints usage without this module touching `process`.
 */
export function parseArgs(argv, { viewports = DEFAULT_VIEWPORTS } = {}) {
  const opts = {
    base: null,
    out: null,
    routes: [],
    statesFile: null,
    viewports: [...viewports],
    kinds: [...CAPTURE_KINDS],
    session: `app-shots-${process.pid}`, // per process: session names are machine-wide
    keepOpen: false,
    reducedMotion: false,
    controls: false,
    against: null,
  };
  let sessionNamed = false;
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    const next = () => {
      i += 1;
      return i < argv.length ? argv[i] : undefined;
    };
    if (arg === '--base') {
      const v = next();
      if (!v || !/^https?:\/\//.test(v)) return { error: '--base needs the app URL, e.g. http://localhost:5173' };
      opts.base = v.replace(/\/+$/, '');
    } else if (arg === '--out') {
      const v = next();
      if (!v) return { error: '--out needs a directory' };
      opts.out = v;
    } else if (arg === '--routes') {
      const v = next();
      if (!v) return { error: '--routes needs a comma-separated list of paths' };
      opts.routes = splitList(v);
    } else if (arg === '--states') {
      const v = next();
      if (!v) return { error: '--states needs a JSON file' };
      opts.statesFile = v;
    } else if (arg === '--viewports') {
      const v = next();
      if (!v) return { error: '--viewports needs a comma-separated list like 1366x768,390x844' };
      opts.viewports = splitList(v);
    } else if (arg === '--kinds') {
      const v = next();
      if (!v) return { error: '--kinds needs first, full or first,full' };
      opts.kinds = splitList(v);
    } else if (arg === '--session') {
      const v = next();
      if (!v) return { error: '--session needs a name' };
      opts.session = v;
      sessionNamed = true;
    } else if (arg === '--keep-open') {
      opts.keepOpen = true;
    } else if (arg === '--reduced-motion') {
      opts.reducedMotion = true;
    } else if (arg === '--controls') {
      opts.controls = true;
    } else if (arg === '--against') {
      const v = next();
      if (!v) return { error: '--against needs the folder of an earlier --controls run' };
      opts.against = v;
    } else {
      return { error: `unknown argument: ${arg}` };
    }
  }
  if (!opts.base) return { error: '--base is required' };
  if (!opts.out) return { error: '--out is required' };
  if (opts.routes.length === 0 && !opts.statesFile) return { error: 'give --routes or --states' };
  if (opts.routes.length > 0 && opts.statesFile) return { error: 'give --routes or --states, not both' };
  if (opts.against && !opts.controls) return { error: '--against compares lists of controls: it needs --controls' };
  // The caller goes on in the session with its own playwright-cli calls, so it
  // must know the name beforehand: the default one carries this process's pid.
  if (opts.keepOpen && !sessionNamed) return { error: '--keep-open needs --session <name>, the session the caller continues in' };
  for (const r of opts.routes) if (!r.startsWith('/')) return { error: `a route starts with "/": ${r}` };
  for (const v of opts.viewports) if (!parseViewport(v)) return { error: `bad viewport: ${v}` };
  for (const k of opts.kinds) if (!CAPTURE_KINDS.includes(k)) return { error: `bad kind: ${k} (first or full)` };
  return opts;
}

function splitList(value) {
  return value.split(',').map((s) => s.trim()).filter(Boolean);
}

/** `/team/abc?x=1` → `team-abc-x-1`; `/` → `home`. A file-name-safe stem for a route. */
export function routeStem(route) {
  const stem = route
    .replace(/^\/+/, '')
    .replace(/[^A-Za-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .toLowerCase();
  return stem || 'home';
}

/** States for a plain `--routes` run: one per route, named by its stem, no steps. */
export function statesFromRoutes(routes) {
  return routes.map((route) => ({ name: routeStem(route), route, steps: [] }));
}

const STEP_KEYS = ['click', 'hover', 'fill', 'type', 'press', 'measure', 'shot', 'film', 'report', 'scroll', 'wait', 'waitFor'];

/**
 * An animation that ends within this many milliseconds is instant: one display frame,
 * so it is not counted or stepped through. Reduced-motion styles often shorten every
 * animation to 0.01 ms rather than remove it.
 */
export const FILM_INSTANT_MS = MOTION_INSTANT_MS;

/** A `film` step's frame count when it names none, and the most it may name. */
export const FILM_FRAMES_DEFAULT = 6;
export const FILM_FRAMES_MAX = 24;

/** A computed-style property a `measure` step may read: camelCase, as `getComputedStyle` names it. */
const STYLE_PROP = /^[a-z][A-Za-z]*$/;

/** A `shot` or `report` step's label: it names a file or a printed block. */
const LABEL_PATTERN = /^[A-Za-z0-9._-]+$/;

/** A `report` step's limits, so a long dialog cannot flood the caller's context. */
export const REPORT_TEXT_CAP = 400;
export const REPORT_LIST_CAP = 12;

/** How many names of each kind a failed step prints — what is on screen when a locator missed. */
export const ON_SCREEN_LIST_CAP = 40;

/** A key Playwright's `keyboard.press` takes: a named key or one character, `+`-joined for chords. */
const KEY_PATTERN = /^(?:(?:Shift|Control|Alt|Meta|ControlOrMeta)\+)*(?:[A-Z][A-Za-z0-9]+|.)$/u;

/** A click or measure target: a role + name, a visible text, or a field's placeholder. */
function hasTarget(value) {
  return Boolean(value && (value.name || value.text || value.placeholder));
}

/** What is wrong with a `film` step's value, or null. */
function checkFilm(value) {
  const v = value && typeof value === 'object' && !Array.isArray(value) ? value : null;
  if (!v) return 'film takes { label, frames?, click | press }';
  for (const k of Object.keys(v)) if (!['label', 'frames', 'click', 'press'].includes(k)) return `film takes label, frames and click or press, not "${k}"`;
  if (!(typeof v.label === 'string' && LABEL_PATTERN.test(v.label))) return 'film needs a file-name-safe "label"';
  if (v.frames !== undefined && !(Number.isInteger(v.frames) && v.frames >= 2 && v.frames <= FILM_FRAMES_MAX)) {
    return `film "frames" is a whole number, 2–${FILM_FRAMES_MAX}`;
  }
  if (Boolean(v.click) === Boolean(v.press)) return 'film makes one press: "click" (a target) or "press" (a key)';
  if (v.click && !hasTarget(v.click)) return 'film "click" needs "name" (with optional "role"), "text" or "placeholder"';
  if (v.press && !(typeof v.press === 'string' && KEY_PATTERN.test(v.press))) return 'film "press" needs a key name such as "Enter"';
  return null;
}

/**
 * Validate a states file's parsed JSON. A state is
 * `{ name, route, viewports?, kinds?, steps? }`; a step is one of
 * `{ click: { role?, name?, text?, placeholder?, nth? } }`,
 * `{ hover: { role?, name?, text?, placeholder?, nth? } }` (rests the pointer
 * on the element and leaves it there, so later `shot`, `measure` and the
 * captures show the hovered state),
 * `{ fill: { label | placeholder | role + name, nth?, value } }` (a field by its
 * label, its placeholder, or its role and accessible name — the name a table's
 * headings give a cell's field; `nth` picks among fields that share it, from 0),
 * `{ type: { …as fill } }` (focuses the field and types key by
 * key, so an autocomplete opens as it does for a person),
 * `{ press: 'Enter' | 'ArrowDown' | 'Shift+Tab' | … }` (a key on whatever has
 * focus — walking a keyboard flow),
 * `{ measure: { role?, name?, text?, placeholder?, nth?, props? } }` (prints the
 * element's page box at that moment, and the page height; `props` — e.g.
 * `["backgroundColor", "boxShadow"]` — adds those computed styles),
 * `{ shot: <label> }` (a screenshot of the screen at that moment, written as
 * `<name>-<label>-<width>.png` — several moments of one flow from one run),
 * `{ film: { label, frames?, click: {…as click} | press: <key> } }` (makes the
 * press with the page's animations held, then steps every CSS animation,
 * transition and Web Animation it started from its start to its end in
 * `frames` evenly spaced moments (6; 2–24), a screenshot at each, written as
 * `<name>-<label>-<width>-f01.png` … — a filmstrip of motion a press starts,
 * however short, but for one that ends within a display frame (16 ms), which
 * is instant; motion a script draws frame by frame is not held, and the
 * capture's JSON line says how many animations were stepped through),
 * `{ report: <label> }` (prints what the screen says at that moment: the focused
 * field, each open dialog's text and field values, toasts, lit rows and the
 * scroll position, each clipped),
 * `{ scroll: 'top' | 'bottom' | <css selector> }`, `{ wait: <ms> }`,
 * `{ waitFor: <text> }`. `"kinds": []` measures without capturing.
 * Returns `{ states }` or `{ error }`.
 */
export function validateStates(json) {
  if (!Array.isArray(json) || json.length === 0) return { error: 'the states file must be a non-empty JSON array' };
  const names = new Set();
  for (const [i, s] of json.entries()) {
    const where = `state ${i + 1}`;
    if (!s || typeof s !== 'object') return { error: `${where} is not an object` };
    if (typeof s.name !== 'string' || !/^[A-Za-z0-9._-]+$/.test(s.name)) {
      return { error: `${where}: "name" must be a file-name-safe string` };
    }
    if (names.has(s.name)) return { error: `${where}: duplicate name "${s.name}"` };
    names.add(s.name);
    if (typeof s.route !== 'string' || !s.route.startsWith('/')) return { error: `${where}: "route" must start with "/"` };
    for (const v of s.viewports ?? []) if (!parseViewport(v)) return { error: `${where}: bad viewport ${v}` };
    for (const k of s.kinds ?? []) if (!CAPTURE_KINDS.includes(k)) return { error: `${where}: bad kind ${k}` };
    const shots = new Set();
    for (const [j, step] of (s.steps ?? []).entries()) {
      const keys = step && typeof step === 'object' ? Object.keys(step) : [];
      if (keys.length !== 1 || !STEP_KEYS.includes(keys[0])) {
        return { error: `${where}, step ${j + 1}: one of ${STEP_KEYS.join(', ')}` };
      }
      const [key] = keys;
      const value = step[key];
      if ((key === 'click' || key === 'hover' || key === 'measure') && !hasTarget(value)) {
        return { error: `${where}, step ${j + 1}: ${key} needs "name" (with optional "role"), "text" or "placeholder"` };
      }
      if (key === 'measure' && value.props !== undefined) {
        if (!Array.isArray(value.props) || value.props.length === 0 || !value.props.every((p) => typeof p === 'string' && STYLE_PROP.test(p))) {
          return { error: `${where}, step ${j + 1}: measure "props" is a list of camelCase style names such as "backgroundColor"` };
        }
      }
      if ((key === 'fill' || key === 'type') && !(value && (value.label || value.placeholder || (value.role && value.name)) && typeof value.value === 'string')) {
        return { error: `${where}, step ${j + 1}: ${key} needs "label", "placeholder" or "role" with "name", and a string "value"` };
      }
      if ((key === 'fill' || key === 'type') && value.nth !== undefined && !(Number.isInteger(value.nth) && value.nth >= 0)) {
        return { error: `${where}, step ${j + 1}: ${key} "nth" is a whole number from 0` };
      }
      if (key === 'press' && !(typeof value === 'string' && KEY_PATTERN.test(value))) {
        return { error: `${where}, step ${j + 1}: press needs a key name such as "Enter", "ArrowDown" or "Shift+Tab"` };
      }
      if ((key === 'shot' || key === 'report') && !(typeof value === 'string' && LABEL_PATTERN.test(value))) {
        return { error: `${where}, step ${j + 1}: ${key} needs a file-name-safe label` };
      }
      if (key === 'film') {
        const filmError = checkFilm(value);
        if (filmError) return { error: `${where}, step ${j + 1}: ${filmError}` };
      }
      if (key === 'shot' || key === 'film') {
        // A shot's and a film's labels name files side by side, so they share one set.
        const label = key === 'shot' ? value : value.label;
        if (CAPTURE_KINDS.includes(label)) return { error: `${where}, step ${j + 1}: ${key} "${label}" is the name of a capture kind` };
        if (shots.has(label)) return { error: `${where}, step ${j + 1}: duplicate ${key} "${label}"` };
        shots.add(label);
      }
      if (key === 'wait' && !(Number.isInteger(value) && value >= 0 && value <= 30_000)) {
        return { error: `${where}, step ${j + 1}: wait is milliseconds, 0–30000` };
      }
      if ((key === 'scroll' || key === 'waitFor') && (typeof value !== 'string' || !value)) {
        return { error: `${where}, step ${j + 1}: ${key} needs a string` };
      }
    }
  }
  return { states: json };
}

/** `<name>-<width>-<kind>.png` — the width alone names the viewport, as `mock-shots` does. */
export function captureName(name, viewport, kind) {
  return `${name}-${viewport.width}-${kind}.png`;
}

/** `<name>-<label>-<width>-f01.png` — one frame of a `film` step, numbered as `mock-shots` numbers its filmstrips. */
export function filmFrameName(name, label, viewport, frame) {
  return `${name}-${label}-${viewport.width}-f${String(frame).padStart(2, '0')}.png`;
}

/**
 * The capture plan: one entry per state × viewport, carrying the files it
 * writes. A state's own viewports and kinds win over the run's.
 */
export function planCaptures(states, { viewports, kinds, outDir, base }) {
  const plan = [];
  for (const s of states) {
    for (const v of s.viewports ?? viewports) {
      const viewport = parseViewport(v);
      const files = {};
      for (const kind of s.kinds ?? kinds) files[kind] = `${outDir}/${captureName(s.name, viewport, kind)}`;
      // A `shot` step's file sits beside the state's own captures, under a key no kind can take.
      for (const step of s.steps ?? []) {
        if (step.shot) files[`shot:${step.shot}`] = `${outDir}/${s.name}-${step.shot}-${viewport.width}.png`;
        if (step.film) {
          for (let f = 1; f <= (step.film.frames ?? FILM_FRAMES_DEFAULT); f += 1) {
            files[`film:${step.film.label}:${f}`] = `${outDir}/${filmFrameName(s.name, step.film.label, viewport, f)}`;
          }
        }
      }
      plan.push({ name: s.name, url: `${base}${s.route}`, viewport, steps: s.steps ?? [], files });
    }
  }
  return plan;
}

/** The run's returned JSON as its list of entries; empty where it cannot be read. */
function resultsOf(resultJson) {
  try {
    let results = JSON.parse(resultJson);
    if (typeof results === 'string') results = JSON.parse(results);
    return Array.isArray(results) ? results : [];
  } catch {
    return [];
  }
}

/**
 * The warning lines of the captures whose page broke: one that stood blank at the
 * capture's end, and one that threw an error no code caught (an app that crashes while
 * it draws often leaves both), whose pictures are written all the same.
 */
export function brokenPageWarnings(resultJson) {
  const lines = [];
  for (const r of resultsOf(resultJson)) {
    const at = `app-shots: warning: ${r?.name} at ${r?.width}:`;
    if (r?.blank) lines.push(`${at} the page is blank: no text, picture or control on it`);
    if (r?.errors?.length) {
      const more = r.errors.length - 1;
      lines.push(`${at} the page threw an error no code caught: ${r.errors[0]}${more ? ` (and ${more} more, under „errors" in its line)` : ''}`);
    }
  }
  return lines;
}

/**
 * One warning line per capture whose page ended on another path than the
 * route asked for (the server redirected: a sign-in page, a canonical path),
 * whose picture is saved under the requested route's name all the same.
 * `resultJson` is the run's returned JSON (one entry per planned capture, in
 * order); an entry it cannot read is skipped.
 */
export function redirectWarnings(plan, resultJson) {
  const lines = [];
  resultsOf(resultJson).forEach((r, i) => {
    const asked = plan[i] ? pathOfUrl(plan[i].url) : null;
    const got = r && r.url ? pathOfUrl(r.url) : null;
    if (asked === null || got === null || asked === got) return;
    lines.push(`app-shots: warning: ${r.name} at ${r.width}: asked for ${asked}, the page ended on ${got} (a redirect); the captures are saved under „${r.name}"`);
  });
  return lines;
}

/**
 * A `film` step's lines in the run code. The document's timeline is held first
 * (Chromium's DevTools protocol), so whatever the press starts waits at its
 * first moment; where the protocol is not there, the motion is caught a few
 * milliseconds in. Only what the press starts is filmed: an animation the page
 * already held (one still running, or one that ended and keeps its last frame,
 * which the browser goes on listing) is left out unless the press set it going
 * again. Every animation the press started is paused and set to each frame's
 * moment in turn, the longest one's end spread over the frames (an animation
 * that ended sooner shows its end), then finished, and the timeline let go. An
 * endless one is filmed for one round, counted apart too, and then plays on.
 */
const FILM_STEP_CODE = [
  '        const f = step.film;',
  `        const count = f.frames ?? ${FILM_FRAMES_DEFAULT};`,
  '        const cdp = await page.context().newCDPSession(page).catch(() => null);',
  "        if (cdp) { await cdp.send('Animation.enable').catch(() => {}); await cdp.send('Animation.setPlaybackRate', { playbackRate: 0 }).catch(() => {}); }",
  '        await page.evaluate(() => { window.__appShotsBefore = new Map(document.getAnimations().map((a) => [a, a.playState])); });',
  '        if (f.click) await locate(f.click).nth(f.click.nth ?? 0).click(); else await page.keyboard.press(f.press);',
  '        const held = await page.evaluate(() => {',
  // An endless animation's length is its delay and one round.
  "          const lengthOf = window.__appShotsLength = (a) => { const t = a.effect.getComputedTiming(); return Number.isFinite(t.endTime) ? t.endTime : t.delay + (Number(t.duration) || 0); };",
  '          const before = window.__appShotsBefore ?? new Map();',
  "          const started = (a) => !before.has(a) || (before.get(a) !== 'running' && a.playState === 'running');",
  `          const all = document.getAnimations().filter(started).filter((a) => a.effect && lengthOf(a) > ${FILM_INSTANT_MS});`,
  '          all.forEach((a) => a.pause());',
  '          window.__appShotsFilm = all;',
  '          return { count: all.length, endless: all.filter((a) => !Number.isFinite(a.effect.getComputedTiming().endTime)).length, end: all.reduce((m, a) => Math.max(m, lengthOf(a)), 0) };',
  '        });',
  '        for (let i = 1; i <= count; i += 1) {',
  '          await page.evaluate((t) => {',
  '            for (const a of window.__appShotsFilm) a.currentTime = Math.min(t, window.__appShotsLength(a));',
  '            return new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));',
  '          }, (held.end * (i - 1)) / (count - 1));',
  "          await page.screenshot({ path: c.files['film:' + f.label + ':' + i] });",
  '        }',
  '        await page.evaluate(() => { for (const a of window.__appShotsFilm) { try { if (Number.isFinite(a.effect.getComputedTiming().endTime)) a.finish(); else a.play(); } catch {} } delete window.__appShotsFilm; delete window.__appShotsLength; delete window.__appShotsBefore; });',
  "        if (cdp) { await cdp.send('Animation.setPlaybackRate', { playbackRate: 1 }).catch(() => {}); await cdp.detach().catch(() => {}); }",
  '        await page.waitForTimeout(300);',
  '        films.push({ label: f.label, animations: held.count, ...(held.endless > 0 ? { endless: held.endless } : {}), durationMs: Math.round(held.end), frames: count });',
].join('\n');

/**
 * `--controls`: every control that can be seen when the capture is taken, one string each:
 * its role, its name as a user has it, and where a link leads. Playwright's own selectors
 * reach into shadow roots; a control in a frame is not read.
 */
const CONTROLS_CODE = [
  "    entry.controls = await page.locator('a[href],button,input:not([type=hidden]),select,textarea,summary,[contenteditable=\"\"],[contenteditable=true],[role=button],[role=link],[role=tab],[role=menuitem],[role=menuitemradio],[role=menuitemcheckbox],[role=option],[role=checkbox],[role=radio],[role=switch],[role=combobox],[role=slider]').evaluateAll((all) => {",
  "      const clean = (s) => String(s ?? '').replace(/\\s+/g, ' ').trim().slice(0, 120);",
  "      const byId = (n) => (n.getAttribute('aria-labelledby') || '').split(/\\s+/).filter(Boolean).map((id) => n.getRootNode().getElementById?.(id)?.textContent || '').join(' ');",
  "      const roles = { a: 'link', select: 'select', textarea: 'field', summary: 'button' };",
  "      const roleOf = (n) => { const t = n.localName; const k = (n.getAttribute('type') || 'text').toLowerCase();",
  "        return n.getAttribute('role') || (t === 'input' ? (['button', 'submit', 'reset', 'image'].includes(k) ? 'button' : ['checkbox', 'radio'].includes(k) ? k : 'field') : roles[t] || (t === 'button' ? 'button' : 'field')); };",
  "      const pictured = (n) => [...n.querySelectorAll('img[alt],svg title,[aria-label]')].map((m) => m.getAttribute('alt') || m.getAttribute('aria-label') || m.textContent).join(' ');",
  "      return all.filter((n) => { const r = n.getBoundingClientRect(); return r.width > 0 && r.height > 0 && n.checkVisibility({ visibilityProperty: true }); }).map((n) => {",
  "        const role = roleOf(n);",
  "        const own = role === 'field' || role === 'select' ? '' : n.localName === 'input' ? n.value : n.innerText;",
  "        const name = clean(byId(n)) || clean(n.getAttribute('aria-label')) || clean([...(n.labels || [])].map((l) => l.innerText).join(' ')) || clean(own) || clean(pictured(n)) || clean(n.getAttribute('placeholder')) || clean(n.getAttribute('title')) || clean(n.getAttribute('name'));",
  "        const to = n.localName === 'a' && n.href ? (n.origin === location.origin ? n.pathname + n.search + n.hash : n.href) : '';",
  "        return role + (name ? ' „' + name + '\"' : ' (no name)') + (to ? ' → ' + to : '');",
  '      });',
  '    });',
].join('\n');

/** A capture's controls as the lines of its file, in order of name, those that stand several times once with their count. */
export function controlLines(controls) {
  const counts = new Map();
  for (const c of controls) counts.set(c, (counts.get(c) ?? 0) + 1);
  return [...counts].sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0)).map(([c, n]) => (n > 1 ? `${c} ×${n}` : c));
}

/** `<name>-<width>-controls.txt`, beside the capture's pictures. */
export function controlsName(name, width) {
  return `${name}-${width}-controls.txt`;
}

/** What two lists of one capture differ in: `gone`, `more` (new ones), each as `controlLines` writes it. */
export function compareControls(before, after) {
  const read = (text) => new Map(text.split('\n').filter(Boolean).map((l) => {
    const m = / ×(\d+)$/.exec(l);
    return m ? [l.slice(0, m.index), Number(m[1])] : [l, 1];
  }));
  const [b, a] = [read(before), read(after)];
  const less = (x, y) => [...x].flatMap(([c, n]) => { const d = n - (y.get(c) ?? 0); return d > 0 ? [d > 1 ? `${c} ×${d}` : c] : []; });
  return { gone: less(b, a), more: less(a, b) };
}

/** The run's captures, `[{ name, width, controls }]`, and its JSON without the lists, which go into files. */
export function takeControls(resultJson) {
  const results = resultsOf(resultJson);
  const lists = results.filter((r) => Array.isArray(r?.controls)).map(({ name, width, controls }) => ({ name, width, controls }));
  return { lists, printed: JSON.stringify(results.map(({ controls, ...r }) => (controls ? { ...r, controls: controls.length } : r))) };
}

/**
 * The Playwright code `playwright-cli run-code` runs: hide the dev chrome
 * (`hideCss`), then for each planned capture set the viewport, open the route,
 * scroll the page through so lazy content renders, return to the top, play the
 * state's steps, and write the captures. With `reducedMotion` every page is
 * opened as by a browser that asks for reduced motion
 * (`prefers-reduced-motion: reduce`).
 */
export function buildRunCode({ hideCss = '', plan, reducedMotion = false, controls = false }) {
  return [
    'async page => {',
    ...(hideCss ? [hideDevChromeCode(hideCss)] : []),
    ...(reducedMotion ? ["  await page.emulateMedia({ reducedMotion: 'reduce' });"] : []),
    `  const plan = ${JSON.stringify(plan)};`,
    '  const locate = (t) => t.placeholder',
    '    ? page.getByPlaceholder(t.placeholder, { exact: true })',
    '    : t.role ? page.getByRole(t.role, { name: t.name, exact: true }) : page.getByText(t.text ?? t.name, { exact: true });',
    // A field: by its placeholder, its role and accessible name (a name a table's headings
    // give it), or its label; `nth` picks among fields that share it (a form's lines).
    '  const fieldOf = (f) => (f.placeholder',
    '    ? page.getByPlaceholder(f.placeholder, { exact: true })',
    '    : f.role ? page.getByRole(f.role, { name: f.name, exact: true }) : page.getByLabel(f.label, { exact: true })).nth(f.nth ?? 0);',
    // What the page throws and nothing catches, each message once per capture.
    '  let thrown = new Set();',
    `  const onThrown = (err) => { if (thrown.size < ${REPORT_LIST_CAP}) thrown.add(String((err && err.message) || err).split('\\n')[0].slice(0, ${REPORT_TEXT_CAP})); };`,
    "  page.on('pageerror', onThrown);",
    '  const results = [];',
    '  for (const c of plan) {',
    '    const measured = [];',
    '    const reports = [];',
    '    const films = [];',
    '    thrown = new Set();',
    '    await page.setViewportSize({ width: c.viewport.width, height: c.viewport.height });',
    "    await page.goto(c.url, { waitUntil: 'load' });",
    "    await page.waitForLoadState('networkidle', { timeout: 10000 }).catch(() => {});",
    // The page's smooth scrolling off: under it every scroll below holds
    // Playwright ~400 ms (`INSTANT_SCROLL_CSS` in mockShotsLib.mjs says more).
    `    await page.addStyleTag({ content: ${JSON.stringify(INSTANT_SCROLL_CSS)} });`,
    '    await page.waitForTimeout(500);',
    '    const total = await page.evaluate(() => document.documentElement.scrollHeight);',
    '    for (let y = 0; y < total; y += Math.floor(c.viewport.height * 0.8)) {',
    '      await page.evaluate((yy) => window.scrollTo(0, yy), y);',
    '      await page.waitForTimeout(120);',
    '    }',
    '    await page.evaluate(() => window.scrollTo(0, 0));',
    '    await page.waitForTimeout(300);',
    '    for (const step of c.steps) {',
    '      try {',
    '      if (step.click) {',
    '        await locate(step.click).nth(step.click.nth ?? 0).click();',
    '        await page.waitForTimeout(500);',
    '      } else if (step.hover) {',
    '        await locate(step.hover).nth(step.hover.nth ?? 0).hover();',
    '        await page.waitForTimeout(300);',
    '      } else if (step.fill) {',
    '        await fieldOf(step.fill).fill(step.fill.value);',
    '        await page.waitForTimeout(300);',
    '      } else if (step.type) {',
    '        await fieldOf(step.type).click();',
    '        await page.keyboard.type(step.type.value, { delay: 40 });',
    '        await page.waitForTimeout(600);',
    '      } else if (step.press) {',
    '        await page.keyboard.press(step.press);',
    '        await page.waitForTimeout(300);',
    '      } else if (step.measure) {',
    '        const t = step.measure;',
    '        const box = await locate(t).nth(t.nth ?? 0).evaluate((n, props) => {',
    '          const r = n.getBoundingClientRect();',
    '          const out = { x: Math.round(r.left + window.scrollX), y: Math.round(r.top + window.scrollY), width: Math.round(r.width), height: Math.round(r.height) };',
    '          if (props) { const cs = window.getComputedStyle(n); out.styles = Object.fromEntries(props.map((p) => [p, cs[p]])); }',
    '          return out;',
    '        }, t.props ?? null);',
    '        measured.push({ target: t.placeholder ?? t.name ?? t.text, ...box });',
    '      } else if (step.shot) {',
    "        await page.screenshot({ path: c.files['shot:' + step.shot] });",
    '      } else if (step.film) {',
    FILM_STEP_CODE,
    '      } else if (step.report) {',
    '        const facts = await page.evaluate(({ cap, max }) => {',
    "          const clip = (s) => String(s ?? '').replace(/\\s+/g, ' ').trim().slice(0, cap);",
    "          const labelOf = (n) => n.getAttribute('aria-label') || n.getAttribute('placeholder') || (n.labels && n.labels[0] && n.labels[0].innerText) || '';",
    '          const a = document.activeElement;',
    "          const dialogs = [...document.querySelectorAll('[role=dialog],[role=alertdialog]')].slice(0, max);",
    '          return {',
    '            focus: !a || a === document.body ? null : clip(labelOf(a) || a.innerText || a.tagName),',
    '            dialogs: dialogs.map((d) => clip(d.innerText)),',
    "            fields: dialogs.flatMap((d) => [...d.querySelectorAll('input:not([type=hidden]),textarea')]).slice(0, max)",
    "              .map((i) => clip((labelOf(i) || i.type) + '=' + (i.type === 'checkbox' || i.type === 'radio' ? i.checked : i.value))),",
    "            toasts: [...document.querySelectorAll('.mantine-Notification-root,[role=alert]')].slice(0, max).map((n) => clip(n.innerText)).filter(Boolean),",
    "            lit: [...document.querySelectorAll('[data-lit=\"true\"]')].slice(0, max).map((n) => clip(n.innerText)),",
    '            scrollY: Math.round(window.scrollY),',
    '          };',
    `        }, { cap: ${REPORT_TEXT_CAP}, max: ${REPORT_LIST_CAP} });`,
    '        reports.push({ label: step.report, ...facts });',
    "      } else if (step.scroll === 'top') {",
    '        await page.evaluate(() => window.scrollTo(0, 0));',
    "      } else if (step.scroll === 'bottom') {",
    '        await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));',
    '      } else if (step.scroll) {',
    "        await page.locator(step.scroll).first().scrollIntoViewIfNeeded();",
    '      } else if (step.wait !== undefined) {',
    '        await page.waitForTimeout(step.wait);',
    '      } else if (step.waitFor) {',
    '        await page.getByText(step.waitFor).first().waitFor({ timeout: 15000 });',
    '      }',
    '      } catch (err) {',
    // A missed locator is almost always a name written differently from the screen;
    // print what IS there so the caller corrects it in one run instead of probing.
    '        const onScreen = await page.evaluate((max) => {',
    '          const vis = (n) => { const r = n.getBoundingClientRect(); return r.width > 0 && r.height > 0; };',
    "          const name = (n) => (n.getAttribute('aria-label') || n.getAttribute('placeholder') || n.innerText || '').replace(/\\s+/g, ' ').trim().slice(0, 80);",
    '          const pick = (sel) => [...new Set([...document.querySelectorAll(sel)].filter(vis).map(name).filter(Boolean))].slice(0, max);',
    "          return { dialogs: pick('[role=dialog] h2,.mantine-Modal-title,.mantine-Drawer-title'), buttons: pick('button,[role=button]'), links: pick('a[href]'), fields: pick('input:not([type=hidden]),textarea') };",
    `        }, ${ON_SCREEN_LIST_CAP}).catch(() => null);`,
    "        const first = String((err && err.message) || err).split('\\n')[0];",
    "        throw new Error(first + '\\nOn screen at step ' + JSON.stringify(step) + ': ' + JSON.stringify(onScreen)",
    "          + (thrown.size > 0 ? '\\nThe page threw: ' + [...thrown].join(' · ') : ''));",
    '      }',
    '    }',
    '    await page.waitForTimeout(300);',
    '    if (c.files.first) await page.screenshot({ path: c.files.first });',
    '    if (c.files.full) await page.screenshot({ path: c.files.full, fullPage: true });',
    '    const size = await page.evaluate(() => ({ scrollWidth: document.documentElement.scrollWidth, docHeight: document.documentElement.scrollHeight }));',
    '    const entry = { name: c.name, width: c.viewport.width, url: page.url(), ...size };',
    '    if (measured.length > 0) entry.measured = measured;',
    '    if (reports.length > 0) entry.reports = reports;',
    '    if (films.length > 0) entry.films = films;',
    '    if (await page.evaluate(() => {',
    '      const seen = (n) => { const r = n.getBoundingClientRect(); return r.width > 0 && r.height > 0; };',
    // A web component keeps its words in its shadow root, where innerText does not read them.
    "      return document.body.innerText.trim() === '' && ![...document.body.querySelectorAll('*')]",
    "        .some((n) => (n.shadowRoot || n.matches('img,svg,canvas,video,iframe,object,embed,input:not([type=hidden]),textarea,select,button')) && seen(n));",
    '    })) entry.blank = true;',
    '    if (thrown.size > 0) entry.errors = [...thrown];',
    ...(controls ? [CONTROLS_CODE] : []),
    '    results.push(entry);',
    '  }',
    "  page.off('pageerror', onThrown);",
    '  return JSON.stringify(results);',
    '}',
  ].join('\n');
}
