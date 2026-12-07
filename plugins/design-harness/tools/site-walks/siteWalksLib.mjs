/**
 * Pure halves of `site-walks`: argument parsing, the walk definitions' check,
 * file naming, the walk engine and the Playwright code that runs it, and
 * reading the walk's file list back out of `playwright-cli run-code`'s output.
 * Tested by `site-walks.test.mjs`.
 *
 * The walks themselves are the project's: a module named by `surfaces.<s>.walks`
 * (or `--definitions`) declares them as data, and this engine walks them like a
 * wizard, capturing every screen. The module's default export (or its named
 * exports of the same names):
 *
 *   {
 *     walks: [{ name, perProfile?, steps: [step…] }],   // in the order they run
 *     profiles?: { <name>: { label, rules: [{ heading, option }], choiceDefault, tick } },
 *     defaultProfiles?: [<name>…],                       // the runs without --profiles (default: all)
 *     fullSuffix?: ' (full page)',                       // added to a whole-page capture's description
 *   }
 *
 * A walk with `perProfile: true` runs once per answer profile, its files named
 * `<walk>-<profile>-<nn>-<state>-<width>.png`; any other walk once,
 * `<walk>-<nn>-<state>-<width>.png` (`-full` before `.png` for a whole page).
 *
 * A target names an element by selector or accessible name: a CSS selector
 * string, or `{ selector }`, `{ role, name }` (exact), `{ role, nameRe, flags? }`,
 * `{ label }`, `{ placeholder }`, `{ text }` (exact), `{ textRe, flags? }`, or
 * `{ self: true }` (the element a `within`/`forEach` is on); each may carry
 * `nth` (default the first match). Inside `within` and `forEach` a target is
 * looked up inside that element.
 *
 * A step is one of:
 *   { goto: '/path' }                    load a page of --base (the dev chrome hidden, smooth scrolling off)
 *   { reload: true }                     reload the page (styles added again)
 *   { waitFor: target & { timeout?, orNote? } }  wait for it; with orNote, a timeout adds that note instead of failing
 *   { click: target } · { hover: target } · { check: target }
 *   { fill: target & { value } } · { press: 'Enter' } · { wait: ms } · { scrollTo: target }
 *   { open: 'details.selector' }         set every matching <details> open
 *   { shot: state | { state, what?, full?: false|true|'only', textOf?: target } }
 *                                        a screen-shot point; `what` may use {heading}, {previous}, {n},
 *                                        {label}, {text} (textOf's text), {run}, {walk}, {profile}
 *   { step: [step…] }                    one numbered step: every shot inside shares its number
 *   { note: text } · { noteUrl: label }  a line of the manifest; noteUrl adds `<run|walk> <label> · <url>`
 *   { unjudged: { state, why } }         a state unreachable locally, named unjudged in the manifest
 *   { sends: [step…] }                   steps that send something (a form); skipped with --no-send
 *   { ifPresent: target, then: [step…], else?: [step…] }
 *   { within: target, prefix?, steps: [step…] }   steps inside one element; prefix renames the files
 *   { forEach: target, visibleOnly?, label?: target, steps: [step…] }   steps inside each match ({label})
 *   { fresh: [step…] }                   the current URL opened in a fresh browser (a forwarded link)
 *   { media: 'print', steps: [step…] }   steps under an emulated media type
 *   { wizard: { heading, count?, done, maxScreens?, screens: [screen…], back? } }
 *
 * A wizard is a question flow walked to its end (`done` present): each screen is
 * named by its `heading` text (with `count`'s text after it), takes one number,
 * and is the first of `screens` whose `when` is present:
 *   { type: 'choice', when, options, shot? }    picks an option by the run's answer profile
 *   { type: 'ticks', when, rows, next, shot?, ticked? }   ticks the profile's `tick` rows, then `next`
 *   { type: 'steps', when, steps }              runs its own steps (a details form)
 * A screen it does not recognise stops the walk with the heading it saw.
 * `back: { after: <screen name>, from: 2, button, forward, shot? }` goes back
 * once from the `from`-th such screen and forward again (are the answers kept?).
 * An answer profile picks, on a choice screen, the first option matching the
 * first rule whose `heading` pattern matches the heading, else `choiceDefault`,
 * else the first option; on a tick screen it ticks its first `tick` rows ('all'
 * = every row). Patterns are case-insensitive regular expressions.
 */
import { INSTANT_SCROLL_CSS, parseViewport } from '../mock-shots/mockShotsLib.mjs';

/** Viewports walked when neither the run nor the surface names any. */
export const DEFAULT_VIEWPORTS = ['1366x768', '390x844'];
export const DEFAULT_FULL_SUFFIX = ' (full page)';

const NAME = /^[A-Za-z0-9][A-Za-z0-9._-]*$/;

/** Parses the command line; returns the options or `{ error }`. */
export function parseArgs(argv, { viewports = DEFAULT_VIEWPORTS } = {}) {
  const opts = {
    base: null,
    out: null,
    viewports: [...viewports],
    walks: null,
    profiles: null,
    definitions: null,
    list: false,
    session: `site-walks-${process.pid}`, // per process: session names are machine-wide
    send: true,
  };
  const withValue = ['--base', '--out', '--viewports', '--walks', '--profiles', '--session', '--definitions'];
  for (let i = 0; i < argv.length; i += 1) {
    const a = argv[i];
    let v;
    if (withValue.includes(a)) {
      v = argv[i + 1];
      i += 1;
      if (v === undefined || v.startsWith('--')) return { error: `${a} needs a value` };
    }
    if (a === '--base') opts.base = v;
    else if (a === '--out') opts.out = v;
    else if (a === '--viewports') opts.viewports = splitList(v);
    else if (a === '--walks') opts.walks = splitList(v);
    else if (a === '--profiles') opts.profiles = splitList(v);
    else if (a === '--session') opts.session = v;
    else if (a === '--definitions') opts.definitions = v;
    else if (a === '--no-send') opts.send = false;
    else if (a === '--list') opts.list = true;
    else return { error: `unknown argument ${a}` };
  }
  if (opts.list) return opts;
  if (!opts.base) return { error: '--base <site url> is required' };
  if (!/^https?:\/\//.test(opts.base)) return { error: `--base must be an http(s) URL, got ${opts.base}` };
  opts.base = opts.base.replace(/\/+$/, '');
  if (!opts.out) return { error: '--out <dir> is required' };
  for (const v of opts.viewports) if (!parseViewport(v)) return { error: `bad viewport ${v} (want WIDTHxHEIGHT)` };
  return opts;
}

function splitList(s) {
  return String(s ?? '').split(',').map((x) => x.trim()).filter(Boolean);
}

/** `free-check-small-03-choice-1366.png` — walk (or prefix), run, step, state, width. */
export function walkFileName({ surface, run = null, step, state, width, full = false }) {
  const parts = [surface];
  if (run) parts.push(run);
  parts.push(String(step).padStart(2, '0'), state, String(width));
  if (full) parts.push('full');
  return `${parts.join('-')}.png`;
}

/** The manifest line of a `noteUrl` step: `small result link · <full url>`. */
export function urlNoteLine(who, label, url) {
  return `${who} ${label} · ${url}`;
}

/** The manifest line of an `unjudged` step. */
export function unjudgedLine(who, state, why) {
  return `unjudged · ${who} · ${state} · ${why}`;
}

// ---------------------------------------------------------------------------
// The definitions' check

const TARGET_KEYS = ['selector', 'role', 'label', 'placeholder', 'text', 'textRe', 'self'];
const SINGLE = ['goto', 'reload', 'waitFor', 'click', 'hover', 'check', 'fill', 'press', 'wait', 'scrollTo', 'open', 'shot', 'step', 'note', 'noteUrl', 'unjudged', 'sends', 'fresh', 'wizard'];
/** Steps whose object carries companion keys: the leading key, then the keys it allows. */
const COMPOUND = {
  ifPresent: { required: ['then'], optional: ['else'] },
  within: { required: ['steps'], optional: ['prefix'] },
  forEach: { required: ['steps'], optional: ['visibleOnly', 'label'] },
  media: { required: ['steps'], optional: [] },
};
const SCREEN_TYPES = ['choice', 'ticks', 'steps'];

function regexError(source, flags = '') {
  try {
    // eslint-disable-next-line no-new
    new RegExp(source, flags);
    return null;
  } catch (err) {
    return err.message;
  }
}

/** Problems with a target, as `where: message` strings. */
export function targetProblems(t, where) {
  if (typeof t === 'string') return t.trim() ? [] : [`${where}: an empty selector`];
  if (!t || typeof t !== 'object' || Array.isArray(t)) return [`${where}: a target is a CSS selector or an object`];
  const keys = TARGET_KEYS.filter((k) => t[k] !== undefined);
  if (keys.length !== 1) return [`${where}: a target needs exactly one of ${TARGET_KEYS.join(', ')}`];
  const out = [];
  if (t.self !== undefined && t.self !== true) out.push(`${where}: self is true or absent`);
  for (const k of ['selector', 'role', 'label', 'placeholder', 'text', 'textRe']) {
    if (t[k] !== undefined && (typeof t[k] !== 'string' || !t[k])) out.push(`${where}: ${k} is a non-empty string`);
  }
  if (t.name !== undefined && t.nameRe !== undefined) out.push(`${where}: name or nameRe, not both`);
  if ((t.name !== undefined || t.nameRe !== undefined) && t.role === undefined) out.push(`${where}: name and nameRe go with role`);
  if (t.name !== undefined && typeof t.name !== 'string') out.push(`${where}: name is a string`);
  for (const k of ['nameRe', 'textRe']) {
    if (typeof t[k] === 'string') {
      const e = regexError(t[k], t.flags ?? '');
      if (e) out.push(`${where}: ${k} does not compile: ${e}`);
    }
  }
  if (t.nth !== undefined && !(Number.isInteger(t.nth) && t.nth >= 0)) out.push(`${where}: nth is a whole number from 0`);
  return out;
}

function stepsProblems(steps, where, ctx) {
  if (!Array.isArray(steps) || steps.length === 0) return [`${where}: a non-empty list of steps`];
  return steps.flatMap((s, i) => stepProblems(s, `${where}[${i}]`, ctx));
}

function shotProblems(v, where) {
  const s = typeof v === 'string' ? { state: v } : v;
  if (!s || typeof s !== 'object') return [`${where}: a state name or { state, what?, full?, textOf? }`];
  const out = [];
  if (typeof s.state !== 'string' || !NAME.test(s.state)) out.push(`${where}: state is a file-name-safe name`);
  if (s.what !== undefined && typeof s.what !== 'string') out.push(`${where}: what is text`);
  if (s.full !== undefined && ![true, false, 'only'].includes(s.full)) out.push(`${where}: full is true, false or "only"`);
  if (s.textOf !== undefined) out.push(...targetProblems(s.textOf, `${where}.textOf`));
  return out;
}

function wizardProblems(w, where, ctx) {
  if (!w || typeof w !== 'object') return [`${where}: { heading, done, screens, … }`];
  const out = [];
  out.push(...targetProblems(w.heading, `${where}.heading`));
  if (w.count !== undefined) out.push(...targetProblems(w.count, `${where}.count`));
  out.push(...targetProblems(w.done, `${where}.done`));
  if (w.maxScreens !== undefined && !(Number.isInteger(w.maxScreens) && w.maxScreens > 0)) out.push(`${where}.maxScreens: a whole number above 0`);
  if (!Array.isArray(w.screens) || w.screens.length === 0) return [...out, `${where}.screens: a non-empty list`];
  const names = new Set();
  w.screens.forEach((sc, i) => {
    const at = `${where}.screens[${i}]`;
    if (!sc || !SCREEN_TYPES.includes(sc.type)) {
      out.push(`${at}: type is one of ${SCREEN_TYPES.join(', ')}`);
      return;
    }
    const name = sc.name ?? sc.type;
    if (names.has(name)) out.push(`${at}: two screens named "${name}" (give each a name)`);
    names.add(name);
    out.push(...targetProblems(sc.when, `${at}.when`));
    if (sc.type === 'choice') out.push(...targetProblems(sc.options, `${at}.options`));
    if (sc.type === 'ticks') out.push(...targetProblems(sc.rows, `${at}.rows`), ...targetProblems(sc.next, `${at}.next`));
    if (sc.type === 'steps') out.push(...stepsProblems(sc.steps, `${at}.steps`, ctx));
    for (const k of ['shot', 'ticked']) if (sc[k] !== undefined) out.push(...shotProblems(sc[k], `${at}.${k}`));
  });
  if (w.back !== undefined) {
    const b = w.back;
    if (!b || typeof b !== 'object') out.push(`${where}.back: { after, from?, button, forward, shot? }`);
    else {
      if (!names.has(b.after)) out.push(`${where}.back.after: names no screen (${[...names].join(', ')})`);
      if (b.from !== undefined && !(Number.isInteger(b.from) && b.from >= 1)) out.push(`${where}.back.from: a whole number from 1`);
      out.push(...targetProblems(b.button, `${where}.back.button`), ...targetProblems(b.forward, `${where}.back.forward`));
      if (b.shot !== undefined) out.push(...shotProblems(b.shot, `${where}.back.shot`));
    }
  }
  if (ctx.perProfile === false && w.screens.some((sc) => sc.type !== 'steps')) {
    ctx.warnings.push(`${where}: a wizard in a walk that is not perProfile answers with the first option and ticks nothing`);
  }
  return out;
}

/** Problems with one step. */
export function stepProblems(step, where, ctx = { warnings: [] }) {
  if (!step || typeof step !== 'object' || Array.isArray(step)) return [`${where}: a step is an object`];
  const keys = Object.keys(step);
  const lead = keys.find((k) => k in COMPOUND);
  if (lead) {
    const spec = COMPOUND[lead];
    const allowed = new Set([lead, ...spec.required, ...spec.optional]);
    const out = keys.filter((k) => !allowed.has(k)).map((k) => `${where}: ${lead} does not take "${k}"`);
    for (const r of spec.required) if (step[r] === undefined) out.push(`${where}: ${lead} needs "${r}"`);
    if (lead === 'media') {
      if (!['print', 'screen'].includes(step.media)) out.push(`${where}: media is "print" or "screen"`);
    } else {
      out.push(...targetProblems(step[lead], `${where}.${lead}`));
    }
    if (lead === 'ifPresent') {
      out.push(...stepsProblems(step.then, `${where}.then`, ctx));
      if (step.else !== undefined) out.push(...stepsProblems(step.else, `${where}.else`, ctx));
    } else if (step.steps !== undefined) {
      out.push(...stepsProblems(step.steps, `${where}.steps`, ctx));
    }
    if (lead === 'within' && step.prefix !== undefined && !(typeof step.prefix === 'string' && NAME.test(step.prefix))) out.push(`${where}: prefix is a file-name-safe name`);
    if (lead === 'forEach' && step.label !== undefined) out.push(...targetProblems(step.label, `${where}.label`));
    if (lead === 'forEach' && step.visibleOnly !== undefined && typeof step.visibleOnly !== 'boolean') out.push(`${where}: visibleOnly is true or false`);
    return out;
  }
  if (keys.length !== 1 || !SINGLE.includes(keys[0])) {
    return [`${where}: one of ${[...SINGLE, ...Object.keys(COMPOUND)].join(', ')} (got ${keys.join(', ') || 'nothing'})`];
  }
  const [key] = keys;
  const v = step[key];
  const at = `${where}.${key}`;
  switch (key) {
    case 'goto':
      return typeof v === 'string' && v.startsWith('/') ? [] : [`${at}: a path starting with "/"`];
    case 'reload':
      return v === true ? [] : [`${at}: true`];
    case 'waitFor': {
      const out = targetProblems(v, at);
      if (v && typeof v === 'object') {
        if (v.timeout !== undefined && !(Number.isInteger(v.timeout) && v.timeout > 0 && v.timeout <= 120000)) out.push(`${at}.timeout: milliseconds, 1–120000`);
        if (v.orNote !== undefined && typeof v.orNote !== 'string') out.push(`${at}.orNote: text`);
      }
      return out;
    }
    case 'click':
    case 'hover':
    case 'check':
    case 'scrollTo':
      return targetProblems(v, at);
    case 'fill': {
      const out = targetProblems(v, at);
      if (!v || typeof v.value !== 'string') out.push(`${at}: value is a string`);
      return out;
    }
    case 'press':
      return typeof v === 'string' && v ? [] : [`${at}: a key name such as "Enter"`];
    case 'wait':
      return Number.isInteger(v) && v >= 0 && v <= 60000 ? [] : [`${at}: milliseconds, 0–60000`];
    case 'open':
      return typeof v === 'string' && v ? [] : [`${at}: a selector of <details> elements`];
    case 'shot':
      return shotProblems(v, at);
    case 'note':
    case 'noteUrl':
      return typeof v === 'string' && v ? [] : [`${at}: text`];
    case 'unjudged':
      return v && typeof v.state === 'string' && v.state && typeof v.why === 'string' && v.why ? [] : [`${at}: { state, why }`];
    case 'step':
    case 'sends':
    case 'fresh':
      return stepsProblems(v, at, ctx);
    case 'wizard':
      return wizardProblems(v, at, ctx);
    default:
      return [`${at}: unknown step`];
  }
}

/**
 * Checks a walks module (its default export, or the module's named exports) and
 * fills its defaults. Returns `{ def, warnings }` or `{ errors }`.
 */
export function checkDefinitions(mod) {
  const def = mod && typeof mod === 'object' && mod.default && typeof mod.default === 'object' ? mod.default : mod;
  const errors = [];
  const warnings = [];
  if (!def || !Array.isArray(def.walks)) return { errors: ['the module exports no walks (a default export { walks: [...] }, or a named export walks)'] };
  if (def.walks.length === 0) return { errors: ['the module declares no walks (walks is empty)'] };
  const profiles = def.profiles ?? {};
  if (typeof profiles !== 'object' || Array.isArray(profiles)) errors.push('profiles: an object of answer profiles by name');
  for (const [name, p] of Object.entries(profiles || {})) {
    const at = `profiles.${name}`;
    if (!NAME.test(name)) errors.push(`${at}: a file-name-safe name`);
    if (!p || typeof p !== 'object') {
      errors.push(`${at}: { label, rules, choiceDefault, tick }`);
      continue;
    }
    if (typeof p.label !== 'string' || !p.label) errors.push(`${at}.label: text`);
    if (!Array.isArray(p.rules ?? [])) errors.push(`${at}.rules: a list`);
    for (const [i, r] of (Array.isArray(p.rules) ? p.rules : []).entries()) {
      for (const k of ['heading', 'option']) {
        const e = typeof r?.[k] === 'string' ? regexError(r[k], 'i') : 'not a string';
        if (e) errors.push(`${at}.rules[${i}].${k}: ${e}`);
      }
    }
    if (p.choiceDefault !== undefined && p.choiceDefault !== null) {
      const e = typeof p.choiceDefault === 'string' ? regexError(p.choiceDefault, 'i') : 'not a string';
      if (e) errors.push(`${at}.choiceDefault: ${e}`);
    }
    if (p.tick !== undefined && p.tick !== 'all' && !(Number.isInteger(p.tick) && p.tick >= 0)) errors.push(`${at}.tick: a whole number from 0, or "all"`);
  }
  const profileNames = Object.keys(profiles || {});
  const defaultProfiles = def.defaultProfiles ?? profileNames;
  if (!Array.isArray(defaultProfiles)) errors.push('defaultProfiles: a list of profile names');
  else for (const n of defaultProfiles) if (!profileNames.includes(n)) errors.push(`defaultProfiles: no profile "${n}"`);
  if (def.fullSuffix !== undefined && typeof def.fullSuffix !== 'string') errors.push('fullSuffix: text');
  const names = new Set();
  def.walks.forEach((w, i) => {
    const at = `walks[${i}]`;
    if (!w || typeof w !== 'object') {
      errors.push(`${at}: { name, steps, perProfile? }`);
      return;
    }
    if (typeof w.name !== 'string' || !NAME.test(w.name)) errors.push(`${at}.name: a file-name-safe name`);
    else if (names.has(w.name)) errors.push(`${at}.name: "${w.name}" is declared twice`);
    names.add(w.name);
    if (w.perProfile !== undefined && typeof w.perProfile !== 'boolean') errors.push(`${at}.perProfile: true or false`);
    if (w.perProfile && profileNames.length === 0) errors.push(`${at}: perProfile needs answer profiles (profiles is empty)`);
    errors.push(...stepsProblems(w.steps, `${at}.steps`, { warnings, perProfile: Boolean(w.perProfile) }));
  });
  if (errors.length) return { errors };
  return {
    def: { walks: def.walks, profiles: profiles || {}, defaultProfiles, fullSuffix: def.fullSuffix ?? DEFAULT_FULL_SUFFIX },
    warnings,
  };
}

/**
 * The walks and profile runs a call selects: `walks` (names; null = every walk)
 * and `profiles` (names; null = defaultProfiles). Returns `{ walks, runs }` or `{ error }`.
 */
export function selectRun(def, { walks = null, profiles = null } = {}) {
  const known = def.walks.map((w) => w.name);
  for (const w of walks ?? []) if (!known.includes(w)) return { error: `unknown walk ${w} (known: ${known.join(', ')})` };
  const chosen = walks ? def.walks.filter((w) => walks.includes(w.name)) : def.walks;
  const profileNames = Object.keys(def.profiles);
  for (const p of profiles ?? []) if (!def.profiles[p]) return { error: `unknown profile ${p} (known: ${profileNames.join(', ') || 'none'})` };
  const runNames = profiles ?? def.defaultProfiles;
  return { walks: chosen, runs: runNames.map((name) => ({ name, ...def.profiles[name] })) };
}

// ---------------------------------------------------------------------------
// The engine. `runWalks` is inlined into the run-code by its source, so it
// must use nothing outside its own body but its arguments.

/**
 * Walks `C.walks` on `page` at each of `C.viewports`, and returns the JSON
 * string `{ files: [{ file, what }], notes: [line], error? }`. `C` carries
 * base, outDir, viewports ([{ width, height }]), walks, runs, send, hideCss,
 * instantCss and fullSuffix; `helpers` carries `walkFileName`, `urlNoteLine`
 * and `unjudgedLine`, inlined beside it.
 */
export async function runWalks(page, C, helpers) {
  const files = [];
  const notes = [];
  const fileName = helpers.walkFileName;
  const fmt = (text, vars) => String(text ?? '').replace(/\{(\w+)\}/g, (m, k) => (vars && vars[k] !== undefined && vars[k] !== null ? String(vars[k]) : m));
  const styles = async (pg) => {
    if (C.hideCss) await pg.addStyleTag({ content: C.hideCss });
    await pg.addStyleTag({ content: C.instantCss });
  };
  const load = async (pg, path) => {
    await pg.goto(C.base + path, { waitUntil: 'networkidle' });
    await styles(pg);
    await pg.waitForTimeout(400);
  };
  const locate = (ctx, t) => {
    const target = typeof t === 'string' ? { selector: t } : t;
    const scope = ctx.scope;
    if (target.self) {
      if (scope === ctx.pg) throw new Error('{ self: true } names the element of a within or forEach, and there is none here');
      return scope;
    }
    if (target.selector) return scope.locator(target.selector);
    if (target.role) {
      const opts = target.nameRe ? { name: new RegExp(target.nameRe, target.flags || '') } : target.name !== undefined ? { name: target.name, exact: true } : {};
      return scope.getByRole(target.role, opts);
    }
    if (target.label) return scope.getByLabel(target.label, { exact: true });
    if (target.placeholder) return scope.getByPlaceholder(target.placeholder, { exact: true });
    if (target.text) return scope.getByText(target.text, { exact: true });
    if (target.textRe) return scope.getByText(new RegExp(target.textRe, target.flags || ''));
    throw new Error('a target needs selector, role, label, placeholder, text, textRe or self: ' + JSON.stringify(t));
  };
  const one = (ctx, t) => {
    const loc = locate(ctx, t);
    if (typeof t === 'object' && t.self) return loc;
    return loc.nth(typeof t === 'object' && Number.isInteger(t.nth) ? t.nth : 0);
  };
  const count = async (ctx, t) => locate(ctx, t).count();
  const textOf = async (ctx, t) => {
    const loc = typeof t === 'object' && t.self ? locate(ctx, t) : locate(ctx, t).first();
    if (!(typeof t === 'object' && t.self) && !(await locate(ctx, t).count())) return '';
    return (await loc.innerText()).trim().replace(/\s+/g, ' ');
  };
  const who = (ctx) => ctx.run || ctx.walk;
  const nextStep = (ctx) => {
    ctx.counters[ctx.prefix] = (ctx.counters[ctx.prefix] || 0) + 1;
    return ctx.counters[ctx.prefix];
  };
  const shot = async (ctx, spec, extraVars) => {
    const s = typeof spec === 'string' ? { state: spec } : spec;
    const step = ctx.group ? ctx.group.step : nextStep(ctx);
    let vars = { ...ctx.vars, ...(extraVars || {}) };
    if (s.textOf) vars = { ...vars, text: await textOf(ctx, s.textOf) };
    const what = fmt(s.what ?? s.state, vars);
    const o = { surface: ctx.prefix, run: ctx.run, step, state: s.state, width: ctx.vp.width };
    if (s.full !== 'only') {
      const file = C.outDir + '/' + fileName(o);
      await ctx.pg.screenshot({ path: file });
      files.push({ file, what });
    }
    if (s.full) {
      const file = C.outDir + '/' + fileName({ ...o, full: true });
      await ctx.pg.screenshot({ path: file, fullPage: true });
      files.push({ file, what: s.full === 'only' ? what : what + C.fullSuffix });
    }
  };

  const wizard = async (ctx, w) => {
    const pg = ctx.pg;
    const headingOf = async () => {
      const title = await textOf(ctx, w.heading);
      const n = w.count ? await textOf(ctx, w.count) : '';
      return n ? title + ' (' + n + ')' : title;
    };
    const isDone = async () => (await count(ctx, w.done)) > 0;
    const waitForChange = async (before) => {
      for (let i = 0; i < 40; i += 1) {
        await pg.waitForTimeout(150);
        if ((await isDone()) || (await headingOf()) !== before) return;
      }
      throw new Error(ctx.walk + ': did not move on from „' + before + '"');
    };
    await locate(ctx, w.heading).first().waitFor({ timeout: 15000 });
    const profile = ctx.profile || { rules: [], choiceDefault: null, tick: 0 };
    const seen = {};
    let backDone = false;
    const max = w.maxScreens || 60;
    let screens = 0;
    for (let guard = 0; guard < max; guard += 1) {
      if (await isDone()) break;
      screens += 1;
      const h = await headingOf();
      if (!h) throw new Error(ctx.walk + ': a screen with no heading after screen ' + (screens - 1));
      let screen = null;
      for (const sc of w.screens) {
        if ((await count(ctx, sc.when)) > 0) {
          screen = sc;
          break;
        }
      }
      if (!screen) throw new Error(ctx.walk + ': unknown screen „' + h + '"');
      const name = screen.name || screen.type;
      seen[name] = (seen[name] || 0) + 1;
      const sctx = { ...ctx, group: { step: nextStep(ctx) }, vars: { ...ctx.vars, heading: h } };
      if (screen.type === 'choice') {
        if (screen.shot) await shot(sctx, screen.shot);
        const options = locate(ctx, screen.options);
        const labels = await options.allInnerTexts();
        const rule = (profile.rules || []).find((r) => new RegExp(r.heading, 'i').test(h));
        const want = rule ? rule.option : profile.choiceDefault;
        let idx = want ? labels.findIndex((l) => new RegExp(want, 'i').test(l.trim())) : -1;
        if (idx < 0) idx = 0;
        await options.nth(idx).click();
        await waitForChange(h);
      } else if (screen.type === 'ticks') {
        const rows = locate(ctx, screen.rows);
        const next = locate(ctx, screen.next);
        if (!(await rows.count()) || !(await next.count())) throw new Error(ctx.walk + ': unknown screen „' + h + '"');
        if (screen.shot) await shot(sctx, screen.shot);
        const n = await rows.count();
        const tick = profile.tick === undefined ? 0 : profile.tick;
        const want = tick === 'all' ? n : Math.min(Number(tick) || 0, n);
        for (let i = 0; i < want; i += 1) await rows.nth(i).click();
        if (want > 0 && screen.ticked) await shot(sctx, screen.ticked, { n: want });
        await next.first().click();
        await waitForChange(h);
      } else {
        await runSteps(sctx, screen.steps);
        await waitForChange(h);
      }
      const b = w.back;
      if (b && !backDone && name === b.after && seen[name] >= (b.from || 2) && !(await isDone())) {
        const here = await headingOf();
        await one(ctx, b.button).click();
        await waitForChange(here);
        const previous = await headingOf();
        if (b.shot) await shot(sctx, b.shot, { previous });
        await one(ctx, b.forward).click();
        await waitForChange(previous);
        backDone = true;
      }
    }
    if (!(await isDone())) throw new Error(ctx.walk + ': no end after ' + max + ' screens');
  };

  const runStep = async (ctx, step) => {
    const pg = ctx.pg;
    if (step.ifPresent !== undefined) {
      if ((await count(ctx, step.ifPresent)) > 0) await runSteps(ctx, step.then);
      else if (step.else) await runSteps(ctx, step.else);
    } else if (step.within !== undefined) {
      const el = one(ctx, step.within);
      const prefix = step.prefix || ctx.prefix;
      await runSteps({ ...ctx, scope: el, prefix }, step.steps);
    } else if (step.forEach !== undefined) {
      const items = locate(ctx, step.forEach);
      const n = await items.count();
      for (let i = 0; i < n; i += 1) {
        const item = items.nth(i);
        if (step.visibleOnly && !(await item.isVisible())) continue;
        const ictx = { ...ctx, scope: item };
        const label = step.label ? await textOf(ictx, step.label) : '';
        await runSteps({ ...ictx, vars: { ...ctx.vars, label, index: i + 1 } }, step.steps);
      }
    } else if (step.media !== undefined) {
      await pg.emulateMedia({ media: step.media });
      try {
        await runSteps(ctx, step.steps);
      } finally {
        await pg.emulateMedia({ media: null });
      }
    } else if (step.goto !== undefined) {
      await load(pg, step.goto);
    } else if (step.reload) {
      await pg.reload({ waitUntil: 'networkidle' });
      await styles(pg);
    } else if (step.waitFor !== undefined) {
      const t = step.waitFor;
      const timeout = (typeof t === 'object' && t.timeout) || 15000;
      const waiting = locate(ctx, t).first().waitFor({ timeout });
      if (typeof t === 'object' && t.orNote) await waiting.catch(() => notes.push(fmt(t.orNote, ctx.vars)));
      else await waiting;
    } else if (step.click !== undefined) {
      await one(ctx, step.click).click();
    } else if (step.hover !== undefined) {
      await one(ctx, step.hover).hover();
    } else if (step.check !== undefined) {
      await one(ctx, step.check).check();
    } else if (step.fill !== undefined) {
      await one(ctx, step.fill).fill(step.fill.value);
    } else if (step.press !== undefined) {
      await pg.keyboard.press(step.press);
    } else if (step.wait !== undefined) {
      await pg.waitForTimeout(step.wait);
    } else if (step.scrollTo !== undefined) {
      await one(ctx, step.scrollTo).scrollIntoViewIfNeeded();
    } else if (step.open !== undefined) {
      const opener = (els) => els.forEach((d) => { d.open = true; });
      await (ctx.scope === pg ? pg.locator(step.open) : ctx.scope.locator(step.open)).evaluateAll(opener);
    } else if (step.shot !== undefined) {
      await shot(ctx, step.shot);
    } else if (step.step !== undefined) {
      await runSteps({ ...ctx, group: { step: nextStep(ctx) } }, step.step);
    } else if (step.note !== undefined) {
      notes.push(fmt(step.note, ctx.vars));
    } else if (step.noteUrl !== undefined) {
      notes.push(helpers.urlNoteLine(who(ctx), step.noteUrl, pg.url()));
    } else if (step.unjudged !== undefined) {
      notes.push(helpers.unjudgedLine(who(ctx), step.unjudged.state, fmt(step.unjudged.why, ctx.vars)));
    } else if (step.sends !== undefined) {
      if (C.send) await runSteps(ctx, step.sends);
    } else if (step.fresh !== undefined) {
      const url = pg.url();
      const browser = pg.context().browser();
      if (!browser) throw new Error('no browser to open ' + url + ' in a fresh context');
      const fresh = await browser.newContext({ viewport: { width: ctx.vp.width, height: ctx.vp.height } });
      try {
        const other = await fresh.newPage();
        await other.goto(url, { waitUntil: 'networkidle' });
        await styles(other);
        await runSteps({ ...ctx, pg: other, scope: other }, step.fresh);
      } finally {
        await fresh.close();
      }
    } else if (step.wizard !== undefined) {
      await wizard(ctx, step.wizard);
    } else {
      throw new Error('unknown step ' + JSON.stringify(step));
    }
  };
  async function runSteps(ctx, steps) {
    for (const step of steps) {
      try {
        await runStep(ctx, step);
      } catch (e) {
        if (e && !e.walkPlace) {
          const kind = Object.keys(step)[0];
          e.walkPlace = true;
          e.message = ctx.walk + (ctx.run ? ' (' + ctx.run + ')' : '') + ' at ' + ctx.vp.width + ' · ' + kind + ': ' + String(e.message).split('\n')[0];
        }
        throw e;
      }
    }
  }

  try {
    for (const vp of C.viewports) {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      for (const walk of C.walks) {
        const runs = walk.perProfile ? C.runs : [null];
        for (const run of runs) {
          const ctx = {
            walk: walk.name,
            prefix: walk.name,
            run: run ? run.name : null,
            profile: run,
            vp,
            pg: page,
            scope: page,
            counters: {},
            group: null,
            vars: { walk: walk.name, run: run ? run.name : '', profile: run ? run.label : '' },
          };
          await runSteps(ctx, walk.steps);
        }
      }
    }
  } catch (e) {
    return JSON.stringify({ files, notes, error: String(e && e.message ? e.message : e) });
  }
  return JSON.stringify({ files, notes });
}

/**
 * The Playwright code for one call (`async page => {…}`): the walks, the runs
 * and the settings baked in, the engine inlined. Returns the engine's JSON string.
 */
export function buildWalkCode({ base, outDir, viewports, walks, runs, send, hideCss = '', fullSuffix = DEFAULT_FULL_SUFFIX }) {
  const C = {
    base,
    outDir,
    viewports: viewports.map(parseViewport),
    walks,
    runs,
    send,
    hideCss,
    instantCss: INSTANT_SCROLL_CSS,
    fullSuffix,
  };
  return `async page => {
  const C = ${JSON.stringify(C)};
  const walkFileName = ${walkFileName.toString()};
  const urlNoteLine = ${urlNoteLine.toString()};
  const unjudgedLine = ${unjudgedLine.toString()};
  const runWalks = ${runWalks.toString()};
  return runWalks(page, C, { walkFileName, urlNoteLine, unjudgedLine });
}`;
}

/**
 * Reads the walk's `{ files, notes, error }` back out of `playwright-cli
 * run-code` stdout: the line after „### Result" is the returned string,
 * JSON-encoded once more. Returns null when there is no result (the walk threw).
 */
export function parseWalkResult(stdout) {
  const lines = String(stdout ?? '').split('\n');
  const i = lines.findIndex((l) => l.trim() === '### Result');
  if (i < 0 || i + 1 >= lines.length) return null;
  try {
    const inner = JSON.parse(lines[i + 1]);
    const value = typeof inner === 'string' ? JSON.parse(inner) : inner;
    return Array.isArray(value?.files) ? { files: value.files, notes: Array.isArray(value.notes) ? value.notes : [], error: value.error ?? null } : null;
  } catch {
    return null;
  }
}

/** The walk's error message from run-code stdout („### Error" and the line under it), or null. */
export function parseWalkError(stdout) {
  const lines = String(stdout ?? '').split('\n');
  const i = lines.findIndex((l) => l.trim() === '### Error');
  return i < 0 ? null : (lines[i + 1] ?? '').trim() || 'unknown error';
}
