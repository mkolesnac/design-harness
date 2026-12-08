/**
 * Pure halves of `site-walks`, the plugin's built-in walker: argument parsing,
 * the decisions it makes on what a page shows (which parts it has, which
 * control goes forward, which would send, what to type into a field), file
 * names and manifest lines, the walk engine and the Playwright code that runs
 * it, and reading the result back out of `playwright-cli run-code`'s output.
 * Tested by `site-walks.test.mjs`.
 *
 * The walker needs no project definitions. On each page it finds:
 *
 * - **forms** — every `<form>`;
 * - **flows** — a container whose buttons advance a sequence of screens without
 *   leaving the page (a question flow, a calculator, a multi-step form). The
 *   container of a button is its nearest custom element (an island), section,
 *   article, aside, dialog or region; a flow is told from a container that only
 *   holds buttons by walking it: its primary button is pressed and the container's
 *   content must change, without navigation;
 * - **header menus** — every `<details>` and `button[aria-expanded]` in the
 *   header or navigation;
 * - **disclosures** — every other closed `<details>` and `button[aria-expanded]`.
 *
 * A form or a flow is walked twice from a fresh load of its page — once taking
 * the first option at every choice, once the last — screen by screen: each screen
 * is shot at rest, its fields filled with plausible values from the language
 * preset (`fillValues`) and its choices made (shot again, „filled"), its closed
 * folds opened (shot again), then the way forward pressed: the one option of a
 * choice group, or the primary button. When the first walk met no choice with two
 * or more options, the second is not run. A walk ends at a screen with nothing
 * left to press, or before a control that would send data off the page — the
 * submit of a `<form>` with an `action` or a `method`, or a button whose label
 * matches the preset's `sendWords` — which is never pressed: that state is named
 * „sent state not walked". A press that navigates away is undone (back) and the
 * part named a link, not a flow. Menus and disclosures are opened, shot and
 * closed again.
 *
 * The browser half is in two layers: small collectors that run in the page
 * (`page.evaluate`, plain DOM reads that mark the elements they describe with
 * `data-dh-*` attributes and return plain data), and the engine (`runSiteWalks`,
 * inlined into the run-code) that calls the pure deciders below on that data and
 * drives the page by the marks.
 */
import { routeStem } from '../app-shots/appShotsLib.mjs';
import { INSTANT_SCROLL_CSS, parseViewport } from '../mock-shots/mockShotsLib.mjs';

/** Viewports walked when neither the run nor the surface names any. */
export const DEFAULT_VIEWPORTS = ['1366x768', '390x844'];

/** The pages walked when the run names none: the surface's index page. */
export const DEFAULT_PAGES = ['/'];

/**
 * A walk that has not reached its end after this many screens stops there
 * (`--max-screens N` sets it). High enough for a real questionnaire — a score
 * of questions, the lists after them, the result — while a flow that never ends
 * still stops.
 */
export const MAX_SCREENS = 60;

/** The most `--max-screens` takes. */
export const MAX_SCREENS_LIMIT = 500;

/** At most this many disclosures are opened on one page (each is a capture per viewport). */
export const MAX_DISCLOSURES = 12;

/** The reasons a part, or the rest of a walk, is not walked, as the manifest names them. */
export const REASONS = {
  sent: 'sent state not walked',
  nochange: 'no screen change after the primary button',
  link: 'the primary button leaves the page: a link, not a flow',
  max: 'no end within the screen limit',
  repeat: 'the way forward goes back to a screen already walked',
  gone: 'not found again after a reload',
  hidden: 'hidden at this width',
  cap: `more than ${MAX_DISCLOSURES} disclosures on the page: the first ${MAX_DISCLOSURES} opened`,
  error: 'the walk stopped',
};

/** Parses the command line; returns the options or `{ error }`. */
export function parseArgs(argv, { viewports = DEFAULT_VIEWPORTS } = {}) {
  const opts = {
    base: null,
    out: null,
    pages: [...DEFAULT_PAGES],
    viewports: [...viewports],
    maxScreens: MAX_SCREENS,
    session: `site-walks-${process.pid}`, // per process: session names are machine-wide
  };
  const withValue = ['--base', '--out', '--pages', '--viewports', '--session', '--max-screens'];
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
    else if (a === '--pages') opts.pages = splitList(v);
    else if (a === '--viewports') opts.viewports = splitList(v);
    else if (a === '--session') opts.session = v;
    else if (a === '--max-screens') {
      opts.maxScreens = Number(v);
      if (!/^\d+$/.test(v) || opts.maxScreens < 1 || opts.maxScreens > MAX_SCREENS_LIMIT) return { error: `--max-screens takes a whole number from 1 to ${MAX_SCREENS_LIMIT}, got ${v}` };
    } else return { error: `unknown argument ${a}` };
  }
  if (!opts.base) return { error: '--base <site url> is required' };
  if (!/^https?:\/\//.test(opts.base)) return { error: `--base must be an http(s) URL, got ${opts.base}` };
  opts.base = opts.base.replace(/\/+$/, '');
  if (!opts.out) return { error: '--out <dir> is required' };
  if (opts.pages.length === 0) return { error: '--pages needs at least one path' };
  for (const p of opts.pages) if (!p.startsWith('/')) return { error: `a page path starts with "/": ${p}` };
  for (const v of opts.viewports) if (!parseViewport(v)) return { error: `bad viewport ${v} (want WIDTHxHEIGHT)` };
  return opts;
}

function splitList(s) {
  return String(s ?? '').split(',').map((x) => x.trim()).filter(Boolean);
}

/**
 * The words the walker goes by: the surface's language preset's send, back and
 * field words and its fill values. English send and back words are always added
 * (a site in any language may label a button in English); without a surface,
 * every preset's send and back words are taken, and English fill values.
 */
export function walkerWords(preset, allPresets = []) {
  const en = allPresets.find((p) => p.code === 'en') ?? null;
  const from = preset ? [preset, ...(en && en !== preset && en.code !== preset.code ? [en] : [])] : allPresets;
  const uniq = (xs) => [...new Set(xs)];
  const base = preset ?? en ?? allPresets[0] ?? {};
  return {
    send: uniq(from.flatMap((p) => p.sendWords ?? [])),
    back: uniq(from.flatMap((p) => p.backWords ?? [])),
    fill: { ...(base.fillValues ?? {}) },
    fieldWords: base.fieldWords ?? {},
  };
}

// ---------------------------------------------------------------------------
// The deciders. Each is self-contained but for the others it names, so the
// engine inlines them all into the run-code by their source.

/** Lower case, accents and punctuation off, single spaces: `„Sign-up!"` → `sign up`. */
export function normaliseLabel(s) {
  return String(s ?? '')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim();
}

/** True when one of the label's words begins one of `words` (a phrase: its words in order). */
export function matchesWords(label, words) {
  const l = ` ${normaliseLabel(label)}`;
  return (words || []).some((w) => {
    const n = normaliseLabel(w);
    return n !== '' && l.includes(` ${n}`);
  });
}

/** A control that holds a state rather than acting: a toggle, a tab, a radio-like option. */
export function isStateControl(c) {
  return (c.pressed !== null && c.pressed !== undefined) || ['checkbox', 'switch', 'radio', 'tab', 'option', 'menuitemradio', 'menuitemcheckbox'].includes(c.role);
}

/** A control that opens or closes something on the page: `aria-expanded`, a `<summary>`. */
export function isDisclosureControl(c) {
  return c.tag === 'summary' || (c.expanded !== null && c.expanded !== undefined);
}

/** The submit of its form: a `<button>` of type submit (the default inside a form) or an input of type submit or image. */
export function isSubmit(c) {
  if (!c.form) return false;
  if (c.tag === 'button') return !c.type || c.type === 'submit';
  return c.tag === 'input' && (c.type === 'submit' || c.type === 'image');
}

/**
 * Would pressing it send data off the page? The submit of a form with an
 * `action` or a `method`, or any button whose label has a send word — but never
 * a control that only holds a state (a toggle's label is an answer, not an act).
 */
export function isSendControl(c, words) {
  if (isStateControl(c)) return false;
  if (isSubmit(c) && (c.formAction || c.formMethod)) return true;
  return matchesWords(c.label, words.send);
}

/** A button that goes back a step: a back word, or a label that starts with a left arrow. */
export function isBackControl(c, words) {
  return /^\s*[←‹«⟵⇠<]/.test(String(c.label ?? '')) || matchesWords(c.label, words.back);
}

/** Styled as the way forward: a submit, or a class naming a primary button. */
export function looksPrimary(c) {
  return isSubmit(c) || /(^|[\s_-])(primary|cta|btn|button|next|continue)([\s_-]|$)/i.test(String(c.cls ?? ''));
}

/**
 * Sorts a screen's controls (visible, enabled; from the scope collector) into
 * what the walker does with them: `toggles` (state controls, one ticked), `choices`
 * (two or more sibling buttons alike — the options of a question), `primary` (the
 * way forward, or null), `sends` (never pressed), `backs`. Disclosure controls
 * are left out: the walker opens folds itself.
 */
export function classifyScreen(controls, words) {
  const live = controls.filter((c) => c.visible !== false && !c.disabled && !isDisclosureControl(c));
  const toggles = live.filter((c) => isStateControl(c));
  const acting = live.filter((c) => !isStateControl(c));
  const sends = acting.filter((c) => isSendControl(c, words));
  const backs = acting.filter((c) => !sends.includes(c) && isBackControl(c, words));
  const rest = acting.filter((c) => !sends.includes(c) && !backs.includes(c));
  const groups = new Map();
  for (const c of [...rest, ...sends.filter((s) => !isSubmit(s))]) {
    const key = `${c.parent}|${c.cls ?? ''}|${c.tag}`;
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(c);
  }
  let choices = [];
  for (const g of groups.values()) if (g.length >= 2 && g.length > choices.length && !g.some((c) => isSubmit(c))) choices = g;
  const others = rest.filter((c) => !choices.includes(c));
  const styled = others.filter((c) => looksPrimary(c));
  const primary = styled.length ? styled[styled.length - 1] : others.length ? others[others.length - 1] : null;
  return { toggles, choices, primary, sends, backs };
}

/**
 * What tells a screen from another: the page's address and the words on it
 * (`identity`, from the scope collector) without the labels of the buttons that
 * act — the way forward, a back button, a send — which change with what was
 * ticked ("None of these yet" becomes "Continue"). A walk that arrives on a
 * screen with a key it has met has gone back.
 */
export function screenKey(identity, screen) {
  const squash = (x) => String(x ?? '').replace(/\s+/g, ' ').trim();
  // a control's label can be an `aria-label` that is not the words it shows: both are taken off
  const labels = [screen.primary, ...screen.backs, ...screen.sends]
    .filter(Boolean)
    .flatMap((c) => [squash(c.label), squash(c.text)])
    .filter((l) => l !== '')
    .sort((a, b) => b.length - a.length);
  let key = squash(identity);
  for (const l of labels) key = key.split(l).join(' ');
  return squash(key);
}

/** Index of the first or the last of `n` items. */
export function pickIndex(n, pass) {
  return pass === 'last' ? n - 1 : 0;
}

/**
 * The way forward on a screen: `{ kind: 'choice', control, options }` (press an
 * option; never one that would send), `{ kind: 'primary', control }`,
 * `{ kind: 'send', control }` (only a send is left: not pressed) or
 * `{ kind: 'none' }` (the end). Where a choice group and a primary button are
 * both there, the option is chosen first (`choose`) and the primary goes forward.
 */
export function chooseAdvance(screen, pass, words) {
  const options = screen.choices.filter((c) => !isSendControl(c, words));
  const choose = options.length ? options[pickIndex(options.length, pass)] : null;
  if (screen.primary) return { kind: 'primary', control: screen.primary, choose, options: options.length };
  if (choose) return { kind: 'choice', control: choose, options: options.length };
  const send = screen.sends.length ? screen.sends[screen.sends.length - 1] : screen.choices.find((c) => isSendControl(c, words));
  if (send) return { kind: 'send', control: send };
  return { kind: 'none' };
}

/** The toggle a walk ticks on a screen: the first or the last of them (null when none). */
export function chooseToggle(screen, pass) {
  return screen.toggles.length ? screen.toggles[pickIndex(screen.toggles.length, pass)] : null;
}

/**
 * The value the walker types into a text-like field (`{ tag, type, name, id,
 * autocomplete, label, placeholder, min, max, maxLength, value }`), or null for a
 * field it leaves alone (a password, a file, one already filled).
 */
export function fieldValue(f, words) {
  const fill = words.fill || {};
  const type = String(f.type || (f.tag === 'textarea' ? 'textarea' : 'text')).toLowerCase();
  if (f.value) return null;
  if (['password', 'file', 'hidden', 'range', 'color', 'submit', 'button', 'image', 'reset', 'checkbox', 'radio'].includes(type)) return null;
  const clip = (v) => (f.maxLength && f.maxLength > 0 ? String(v).slice(0, f.maxLength) : String(v));
  if (type === 'email') return clip(fill.email);
  if (type === 'tel') return clip(fill.phone);
  if (type === 'url') return 'https://example.com';
  if (type === 'date') return '2026-06-15';
  if (type === 'time') return '10:30';
  if (type === 'datetime-local') return '2026-06-15T10:30';
  if (type === 'month') return '2026-06';
  if (type === 'week') return '2026-W24';
  if (type === 'number') {
    let n = Number(fill.number ?? 12);
    if (f.min !== null && f.min !== undefined && f.min !== '' && n < Number(f.min)) n = Number(f.min);
    if (f.max !== null && f.max !== undefined && f.max !== '' && n > Number(f.max)) n = Number(f.max);
    return String(n);
  }
  if (type === 'textarea') return clip(fill.sentence);
  const hint = ` ${normaliseLabel([f.autocomplete, f.name, f.id, f.label, f.placeholder].filter(Boolean).join(' '))}`;
  const fw = words.fieldWords || {};
  const has = (re, extra) => re.test(hint) || matchesWords(hint, extra || []);
  if (has(/mail/, fw.email)) return clip(fill.email);
  if (has(/phone|\btel\b|mobile/, fw.phone)) return clip(fill.phone);
  if (has(/compan|organi[sz]|business|employer/, fw.company)) return clip(fill.company);
  if (has(/name/, fw.name)) return clip(fill.name);
  if (has(/message|comment|note|question|detail|descri|about|tell us/, fw.sentence)) return clip(fill.sentence);
  if (/quantit|\bqty\b|amount|count|number of|how many/.test(hint)) return clip(fill.number);
  return clip(fill.text);
}

/**
 * What a walk does with a screen's fields (from the scope collector): fills each
 * text-like field, checks the first or last radio of each group and of each
 * group of two or more checkboxes (a lone checkbox — a consent — is checked),
 * picks the first or last real option of each select. Returns `{ actions:
 * [{ c, do: 'fill'|'check'|'select', value?, index?, label }], varied }`;
 * `varied` is true when a choice had two or more options.
 */
export function planFields(fields, pass, words) {
  const actions = [];
  let varied = false;
  const groups = new Map();
  for (const f of fields) {
    if (f.disabled || f.readOnly || f.visible === false) continue;
    const type = String(f.type || '').toLowerCase();
    if (f.tag === 'select') {
      const real = (f.options || []).map((o, i) => ({ ...o, i })).filter((o) => !o.disabled && o.value !== '');
      if (!real.length) continue;
      if (real.length >= 2) varied = true;
      const o = real[pickIndex(real.length, pass)];
      actions.push({ c: f.c, do: 'select', index: o.i, label: o.label });
    } else if (type === 'radio' || type === 'checkbox') {
      const key = `${type}|${f.name || `#${f.c}`}`;
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(f);
    } else {
      const value = fieldValue(f, words);
      if (value !== null && value !== undefined) actions.push({ c: f.c, do: 'fill', value, label: f.label || f.name || f.placeholder || '' });
    }
  }
  for (const [key, g] of groups) {
    if (g.length >= 2) varied = true;
    const kind = key.startsWith('radio') ? 'radio' : 'checkbox';
    if (kind === 'checkbox' && g.length === 1) {
      if (!g[0].checked) actions.push({ c: g[0].c, do: 'check', kind, label: g[0].label || '' });
      continue;
    }
    const f = g[pickIndex(g.length, pass)];
    if (!f.checked) actions.push({ c: f.c, do: 'check', kind, label: f.label || '' });
  }
  return { actions, varied };
}

/**
 * The parts of a page, from the page collector's snapshot, in the order they
 * are walked: forms, flows (a container with at least one visible button that
 * acts — not only toggles, folds or sends — outside the header, navigation and
 * forms), header menus, disclosures. Each part: `{ key, kind, n, label, visible,
 * sel }`, `sel` the selector of its scope (or of its control, for a menu or a
 * disclosure). Disclosures past the cap are dropped and `capped` is set.
 */
export function planParts(snap) {
  const parts = [];
  const clip = (s) => {
    const t = String(s ?? '').replace(/\s+/g, ' ').trim();
    return t.length > 60 ? `${t.slice(0, 57)}…` : t;
  };
  snap.forms.forEach((f, i) => {
    parts.push({ key: `form${i + 1}`, kind: 'form', n: i + 1, label: clip(f.label), visible: f.visible, tab: f.tab ? clip(f.tab) : null, sel: `[data-dh-f="${f.f}"]` });
  });
  let n = 0;
  for (const s of snap.scopes) {
    if (s.chrome || s.tag === 'form') continue;
    const own = snap.controls.filter((c) => c.scope === s.s && (c.form === null || c.form === undefined) && !c.chrome && !isDisclosureControl(c));
    if (!own.length) continue;
    const visible = own.filter((c) => c.visible);
    n += 1;
    parts.push({ key: `flow${n}`, kind: 'flow', n, label: clip(s.label), visible: visible.length > 0, sel: `[data-dh-s="${s.s}"]`, outer: s.outer ? `[data-dh-o="${s.s}"]` : null });
  }
  snap.menus.forEach((m, i) => {
    parts.push({ key: `menu${i + 1}`, kind: 'menu', n: i + 1, label: clip(m.label), visible: m.visible, sel: `[data-dh-m="${m.m}"]` });
  });
  const discs = snap.disclosures.filter((d) => !d.inPart);
  discs.slice(0, MAX_DISCLOSURES).forEach((d, i) => {
    parts.push({ key: `disclosure${i + 1}`, kind: 'disclosure', n: i + 1, label: clip(d.label), visible: d.visible, sel: `[data-dh-d="${d.d}"]` });
  });
  return { parts, capped: discs.length > MAX_DISCLOSURES };
}

/** `estimate-flow1-first-02-filled-1366.png`; a menu's `home-menu1-open-390.png`. */
export function walkFileName({ page, part, pass = null, screen = null, state, width, whole = false }) {
  const bits = [page, part];
  if (pass) bits.push(pass);
  if (screen !== null && screen !== undefined) bits.push(String(screen).padStart(2, '0'));
  bits.push(state, String(width));
  if (whole) bits.push('whole');
  return `${bits.join('-')}.png`;
}

/** A part as the output names it: `flow 1 „Estimate your invoicing time"`. */
export function partName(part) {
  return `${part.kind} ${part.n}${part.label ? ` „${part.label}"` : ''}`;
}

/** What a capture shows, one line; `whole` for the part shot alone, whole, beside its screen. */
export function describeShot({ path, part, pass = null, screen = null, state, heading = '', detail = '', whole = false }) {
  const bits = [`${path} · ${partName(part)}`];
  if (pass) bits.push(`${pass} options`);
  if (screen !== null && screen !== undefined) bits.push(`screen ${screen}${heading ? ` „${heading}"` : ''}`);
  const states = {
    empty: 'empty',
    screen: 'at rest',
    filled: 'filled',
    open: 'its folds open',
    opened: 'open',
  };
  bits.push(states[state] ?? state);
  if (detail) bits.push(detail);
  if (whole) bits.push('the whole part');
  return bits.join(' · ');
}

/**
 * The manifest: one line per outcome, the widths it holds at gathered —
 * `walked · /estimate/ · flow 1 „…" · first options · 4 screens · at 1366, 390`,
 * `not walked · /estimate/ · flow 1 „…" · first options · sent state not walked
 * („Send the estimate") · at 1366, 390`, `opened · / · menu 1 „Product" · at 1366`.
 */
export function manifestLines(events) {
  const order = [];
  const widths = new Map();
  const pages = [];
  const pageOf = new Map();
  for (const e of events) if (!pages.includes(e.path)) pages.push(e.path);
  for (const e of events) {
    const bits = [e.status, e.path, e.name ?? partName(e.part)];
    if (e.pass) bits.push(e.pass === 'first' && e.onePass ? 'first options (nothing to choose between: one walk)' : `${e.pass} options`);
    if (e.status === 'walked') bits.push(`${e.screens} screen${e.screens === 1 ? '' : 's'}`);
    else if (e.reason) bits.push(`${REASONS[e.reason] ?? e.reason}${e.detail ? ` (${e.detail})` : ''}`);
    const line = bits.join(' · ');
    if (!widths.has(line)) {
      widths.set(line, []);
      order.push(line);
      pageOf.set(line, pages.indexOf(e.path));
    }
    if (e.width && !widths.get(line).includes(e.width)) widths.get(line).push(e.width);
  }
  const sorted = order.map((l, i) => ({ l, i })).sort((a, b) => pageOf.get(a.l) - pageOf.get(b.l) || a.i - b.i);
  return sorted.map(({ l }) => (widths.get(l).length ? `${l} · at ${widths.get(l).join(', ')}` : l));
}

// ---------------------------------------------------------------------------
// The collectors: run in the page by `page.evaluate`, so each is self-contained.

/**
 * Describes the page's parts and marks them: every button-like control
 * (`data-dh-c`), each control's container (`data-dh-s`, and `data-dh-o` on the
 * container's own container, where the walk goes on when a container replaces
 * itself), every form (`data-dh-f`), each header menu's opener (`data-dh-m`) and
 * every other disclosure's (`data-dh-d`). Returns plain data.
 */
export function collectPage() {
  for (const a of ['c', 's', 'o', 'f', 'm', 'd']) {
    for (const el of document.querySelectorAll(`[data-dh-${a}]`)) el.removeAttribute(`data-dh-${a}`);
  }
  const text = (el) => (el ? (el.innerText || el.textContent || '').replace(/\s+/g, ' ').trim() : '');
  const visible = (el) => {
    const r = el.getBoundingClientRect();
    if (r.width <= 0 || r.height <= 0) return false;
    if (el.checkVisibility) return el.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true });
    const st = getComputedStyle(el);
    return st.visibility !== 'hidden' && st.display !== 'none';
  };
  const chrome = (el) => Boolean(el.closest('header, nav, [role=banner], [role=navigation]'));
  const isScope = (el) =>
    el.tagName.includes('-') || /^(SECTION|ARTICLE|ASIDE|DIALOG|MAIN|BODY|FORM)$/.test(el.tagName) || ['dialog', 'region', 'form'].includes(el.getAttribute('role'));
  const scopeOf = (el) => {
    let p = el.parentElement;
    while (p && !isScope(p)) p = p.parentElement;
    return p || document.body;
  };
  const headingIn = (el) => {
    const all = [...el.querySelectorAll('h1, h2, h3, h4, h5, h6, [role=heading]')];
    return text(all.find((h) => visible(h)) || all[0]);
  };
  const labelledBy = (el) => {
    const ids = (el.getAttribute('aria-labelledby') || '').split(/\s+/).filter(Boolean);
    return ids.map((id) => text(document.getElementById(id))).join(' ').trim();
  };
  const sectionHeading = (el) => {
    const sec = el.parentElement ? el.parentElement.closest('section, article, aside, dialog, [role=region], [role=dialog]') : null;
    return sec ? labelledBy(sec) || sec.getAttribute('aria-label') || headingIn(sec) : '';
  };
  const labelOfControl = (el) => (el.getAttribute('aria-label') || text(el) || el.value || el.getAttribute('title') || '').trim();
  const parents = new Map();
  const scopes = new Map();
  // The tab that shows a hidden tab panel: the tab naming it in aria-controls, or the one its aria-labelledby names.
  const tabOf = (el) => {
    const panel = el.closest('[role=tabpanel]');
    if (!panel) return null;
    const byControls = panel.id ? [...document.querySelectorAll('[role=tab]')].find((t) => (t.getAttribute('aria-controls') || '').split(/\s+/).includes(panel.id)) : null;
    const byLabel = (panel.getAttribute('aria-labelledby') || '').split(/\s+/).map((id) => document.getElementById(id)).find((t) => t && t.getAttribute('role') === 'tab');
    const tab = byControls || byLabel || null;
    return tab && visible(tab) ? tab : null;
  };
  const forms = [...document.querySelectorAll('form')];
  const formData = forms.map((f, i) => {
    f.setAttribute('data-dh-f', String(i));
    const firstLabel = text(f.querySelector('label'));
    const shown = visible(f);
    const tab = shown ? null : tabOf(f);
    return {
      f: i,
      hasAction: f.hasAttribute('action'),
      hasMethod: f.hasAttribute('method'),
      label: f.getAttribute('aria-label') || labelledBy(f) || headingIn(f) || sectionHeading(f) || firstLabel,
      visible: shown,
      tab: tab ? (tab.getAttribute('aria-label') || text(tab)) : null,
      chrome: chrome(f),
    };
  });
  const controls = [];
  const sel = 'button, [role=button], input[type=submit], input[type=button], input[type=image], [role=tab], [role=switch], [role=radio], [role=checkbox]';
  for (const el of document.querySelectorAll(sel)) {
    if (el.closest('[aria-hidden=true], [inert]')) continue;
    const c = controls.length;
    el.setAttribute('data-dh-c', String(c));
    const scope = scopeOf(el);
    if (!scopes.has(scope)) scopes.set(scope, scopes.size);
    const p = el.parentElement;
    if (!parents.has(p)) parents.set(p, parents.size);
    const form = el.closest('form');
    controls.push({
      c,
      label: labelOfControl(el),
      tag: el.tagName.toLowerCase(),
      type: (el.getAttribute('type') || '').toLowerCase(),
      role: el.getAttribute('role') || '',
      pressed: el.hasAttribute('aria-pressed') ? el.getAttribute('aria-pressed') : null,
      expanded: el.hasAttribute('aria-expanded') ? el.getAttribute('aria-expanded') : null,
      cls: el.getAttribute('class') || '',
      parent: parents.get(p),
      scope: scopes.get(scope),
      form: form ? forms.indexOf(form) : null,
      chrome: chrome(el),
      visible: visible(el),
      disabled: el.disabled === true || el.getAttribute('aria-disabled') === 'true',
    });
  }
  const scopeData = [...scopes.entries()].map(([el, s]) => {
    el.setAttribute('data-dh-s', String(s));
    let outer = el.parentElement ? scopeOf(el) : null;
    if (outer && /^(BODY|MAIN)$/.test(outer.tagName)) outer = null;
    if (outer) outer.setAttribute('data-dh-o', String(s));
    return {
      s,
      tag: el.tagName.toLowerCase(),
      label: el.getAttribute('aria-label') || labelledBy(el) || sectionHeading(el) || headingIn(el) || el.id || '',
      chrome: chrome(el),
      outer: Boolean(outer),
    };
  });
  const menus = [];
  const disclosures = [];
  const openers = [...document.querySelectorAll('details > summary, button[aria-expanded], [role=button][aria-expanded]')];
  for (const el of openers) {
    if (el.closest('[aria-hidden=true], [inert]')) continue;
    const details = el.tagName === 'SUMMARY' ? el.parentElement : null;
    const label = labelOfControl(el);
    if (chrome(el)) {
      el.setAttribute('data-dh-m', String(menus.length));
      menus.push({ m: menus.length, label, kind: details ? 'details' : 'button', visible: visible(el) });
    } else {
      const open = details ? details.open : el.getAttribute('aria-expanded') === 'true';
      if (open) continue;
      el.setAttribute('data-dh-d', String(disclosures.length));
      disclosures.push({ d: disclosures.length, label, kind: details ? 'details' : 'button', visible: visible(el), inPart: Boolean(el.closest('form')) });
    }
  }
  return { url: location.href, forms: formData, controls, scopes: scopeData, menus, disclosures };
}

/**
 * Describes one part's container as it is now (`sel`, else `outer` where the
 * container replaced itself): its heading, its `identity` (the page's path
 * and the container's text: the same screen whatever is typed or ticked on it,
 * so a walk tells a screen it has shot from a new one), a fingerprint of its content, its
 * visible controls and fields (marked `data-dh-c` afresh) and its closed folds.
 * Returns `{ found: false }` when neither is on the page.
 */
export function collectScope({ sel, outer }) {
  let el = document.querySelector(sel);
  if (!el && outer) el = document.querySelector(outer);
  if (!el) return { found: false };
  for (const m of document.querySelectorAll('[data-dh-c]')) m.removeAttribute('data-dh-c');
  const text = (x) => (x ? (x.innerText || x.textContent || '').replace(/\s+/g, ' ').trim() : '');
  const visible = (x) => {
    const r = x.getBoundingClientRect();
    if (r.width <= 0 || r.height <= 0) return false;
    if (x.checkVisibility) return x.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true });
    return getComputedStyle(x).visibility !== 'hidden';
  };
  const labelFor = (f) => {
    if (f.getAttribute('aria-label')) return f.getAttribute('aria-label');
    if (f.labels && f.labels.length) return text(f.labels[0]);
    return f.getAttribute('placeholder') || '';
  };
  const parents = new Map();
  let n = 0;
  const controls = [];
  const sel2 = 'button, [role=button], input[type=submit], input[type=button], input[type=image], [role=tab], [role=switch], [role=radio], [role=checkbox]';
  for (const x of el.querySelectorAll(sel2)) {
    if (!visible(x)) continue;
    x.setAttribute('data-dh-c', String(n));
    const p = x.parentElement;
    if (!parents.has(p)) parents.set(p, parents.size);
    const form = x.closest('form');
    controls.push({
      c: n,
      label: (x.getAttribute('aria-label') || text(x) || x.value || x.getAttribute('title') || '').trim(),
      text: text(x) || x.value || '',
      tag: x.tagName.toLowerCase(),
      type: (x.getAttribute('type') || '').toLowerCase(),
      role: x.getAttribute('role') || '',
      pressed: x.hasAttribute('aria-pressed') ? x.getAttribute('aria-pressed') : null,
      expanded: x.hasAttribute('aria-expanded') ? x.getAttribute('aria-expanded') : null,
      cls: x.getAttribute('class') || '',
      parent: parents.get(p),
      form: form ? 1 : null,
      formAction: form ? form.hasAttribute('action') : false,
      formMethod: form ? form.hasAttribute('method') : false,
      visible: true,
      disabled: x.disabled === true || x.getAttribute('aria-disabled') === 'true',
    });
    n += 1;
  }
  const fields = [];
  for (const f of el.querySelectorAll('input, textarea, select')) {
    const type = (f.getAttribute('type') || (f.tagName === 'INPUT' ? 'text' : '')).toLowerCase();
    if (['hidden', 'submit', 'button', 'image', 'reset'].includes(type)) continue;
    // A checkbox or radio drawn by its label (the input itself hidden) still counts.
    const shown = visible(f) || (f.labels && [...f.labels].some((l) => visible(l)));
    if (!shown) continue;
    f.setAttribute('data-dh-c', String(n));
    fields.push({
      c: n,
      tag: f.tagName.toLowerCase(),
      type,
      name: f.getAttribute('name') || '',
      id: f.id || '',
      autocomplete: f.getAttribute('autocomplete') || '',
      label: labelFor(f),
      placeholder: f.getAttribute('placeholder') || '',
      min: f.getAttribute('min'),
      max: f.getAttribute('max'),
      maxLength: f.maxLength > 0 ? f.maxLength : null,
      value: type === 'checkbox' || type === 'radio' ? '' : f.value || '',
      checked: Boolean(f.checked),
      disabled: Boolean(f.disabled),
      readOnly: Boolean(f.readOnly),
      options: f.tagName === 'SELECT' ? [...f.options].map((o) => ({ label: text(o), value: o.value, disabled: o.disabled })) : null,
    });
    n += 1;
  }
  const closed = [...el.querySelectorAll('details')].filter((d) => !d.open && visible(d)).length;
  const headings = [...el.querySelectorAll('h1, h2, h3, h4, h5, h6, [role=heading]')];
  const heading = text(headings.find((h) => visible(h)) || headings[0]);
  const values = [...el.querySelectorAll('input, textarea, select')].map((f) => `${f.value}:${f.checked ? 1 : 0}`).join(',');
  return {
    found: true,
    heading: heading.length > 60 ? `${heading.slice(0, 57)}…` : heading,
    // Which screen this is, apart from what was typed or ticked on it: the page's path (not its query: a site may keep the answers there) and the words on it.
    identity: `${location.pathname}|${text(el)}`,
    fingerprint: `${text(el)}|${el.querySelectorAll('*').length}|${values}`,
    controls,
    fields,
    closedFolds: closed,
  };
}

/**
 * Selects the tab that shows `sel`'s hidden tab panel (the tab naming the panel
 * in `aria-controls`, or the one its `aria-labelledby` names), as a user would
 * click it. Returns whether a tab was clicked.
 */
export function revealTab({ sel }) {
  const el = document.querySelector(sel);
  const panel = el ? el.closest('[role=tabpanel]') : null;
  if (!panel) return false;
  const tabs = [...document.querySelectorAll('[role=tab]')];
  const tab =
    (panel.id && tabs.find((t) => (t.getAttribute('aria-controls') || '').split(/\s+/).includes(panel.id))) ||
    (panel.getAttribute('aria-labelledby') || '').split(/\s+/).map((id) => document.getElementById(id)).find((t) => t && t.getAttribute('role') === 'tab');
  if (!tab) return false;
  tab.click();
  return true;
}

/**
 * Brings `sel` (or `outer`) into view: centred where it fits the window, its
 * top at the top where it does not. Returns `{ found, tall }` — `tall` when it is
 * taller than the window, so the walker shoots it whole as well.
 */
export function frameScope({ sel, outer = null, top = false }) {
  let el = document.querySelector(sel);
  if (!el && outer) el = document.querySelector(outer);
  if (!el) return { found: false, tall: false };
  if (top) {
    window.scrollTo(0, 0);
    return { found: true, tall: false };
  }
  // A header fixed or stuck at the top covers that much of the window.
  let inset = 0;
  for (const h of document.querySelectorAll('header, [role=banner]')) {
    const pos = getComputedStyle(h).position;
    const hr = h.getBoundingClientRect();
    if ((pos === 'fixed' || pos === 'sticky') && hr.height < window.innerHeight / 3 && !h.contains(el)) inset = Math.max(inset, hr.height);
  }
  const box = el.closest('details') || el;
  const r = box.getBoundingClientRect();
  const room = window.innerHeight - inset;
  const y = window.scrollY + r.top - inset - Math.max(0, (room - r.height) / 2);
  window.scrollTo(0, Math.max(0, y));
  return { found: true, tall: r.height > room };
}

/** The page box (document coordinates) of `sel` (or `outer`), or null. */
export function pageBox({ sel, outer = null }) {
  let el = document.querySelector(sel);
  if (!el && outer) el = document.querySelector(outer);
  if (!el) return null;
  const r = el.getBoundingClientRect();
  return { x: Math.max(0, r.left + window.scrollX), y: Math.max(0, r.top + window.scrollY), width: Math.max(1, r.width), height: Math.max(1, r.height) };
}

/** Opens every closed `<details>` inside `sel` (or `outer`); returns how many. */
export function openFolds({ sel, outer = null }) {
  let el = document.querySelector(sel);
  if (!el && outer) el = document.querySelector(outer);
  if (!el) return 0;
  const closed = [...el.querySelectorAll('details')].filter((d) => !d.open);
  for (const d of closed) d.open = true;
  return closed.length;
}

/**
 * Empties the origin's browser storage on a page that runs none of the site's
 * own code: localStorage (then `keep` — the `{ name, value }` entries a saved
 * sign-in holds — put back), sessionStorage, every IndexedDB database but
 * `keepDatabases`, the Cache Storage and the service workers. What a walk's
 * earlier screens saved must not reach the next walk.
 */
export async function clearBrowserState({ keep = [], keepDatabases = [] }) {
  try {
    window.localStorage.clear();
    for (const e of keep) window.localStorage.setItem(e.name, e.value);
  } catch (e) {
    // storage not available on this origin: nothing to clear
  }
  try {
    window.sessionStorage.clear();
  } catch (e) {
    // as above
  }
  try {
    const dbs = indexedDB.databases ? await indexedDB.databases() : [];
    await Promise.all(
      dbs
        .filter((d) => d.name && !keepDatabases.includes(d.name))
        .map(
          (d) =>
            new Promise((done) => {
              const request = indexedDB.deleteDatabase(d.name);
              request.onsuccess = done;
              request.onerror = done;
              request.onblocked = done;
              setTimeout(done, 1500);
            }),
        ),
    );
  } catch (e) {
    // no IndexedDB
  }
  try {
    if (window.caches) for (const k of await window.caches.keys()) await window.caches.delete(k);
  } catch (e) {
    // no Cache Storage
  }
  try {
    if (navigator.serviceWorker) for (const r of await navigator.serviceWorker.getRegistrations()) await r.unregister();
  } catch (e) {
    // no service workers
  }
  return true;
}

/** The content fingerprint of `sel` (or `outer`), or null when neither is on the page. */
export function fingerprintOf({ sel, outer = null }) {
  let el = document.querySelector(sel);
  if (!el && outer) el = document.querySelector(outer);
  if (!el) return null;
  const text = (el.innerText || el.textContent || '').replace(/\s+/g, ' ').trim();
  const values = [...el.querySelectorAll('input, textarea, select')].map((f) => `${f.value}:${f.checked ? 1 : 0}`).join(',');
  return `${text}|${el.querySelectorAll('*').length}|${values}`;
}

// ---------------------------------------------------------------------------
// The engine. `runSiteWalks` is inlined into the run-code by its source, so it
// uses nothing outside its own body but its arguments: `C` (the run's data) and
// `H` (the deciders, and `inPage(pg, name, arg)`, which runs a collector).

/**
 * Walks `C.pages` at each of `C.viewports` and returns the JSON string
 * `{ files: [{ file, what }], events: [manifest event], errors: [message] }`.
 */
export async function runSiteWalks(page, C, H) {
  const files = [];
  const events = [];
  const errors = [];
  const pg = page;
  // What the browser holds before the first page opens — a saved sign-in's cookies and storage — is what every
  // walk starts from; whatever a walk saves after that (progress in storage, a cookie, a database) is cleared.
  const ctx = pg.context();
  let baseline = { cookies: [], origins: [] };
  try {
    baseline = await ctx.storageState({ indexedDB: true });
  } catch (e) {
    try {
      baseline = await ctx.storageState();
    } catch (e2) {
      // no baseline: every walk starts from nothing
    }
  }
  const origin = ((/^(https?:\/\/[^/?#]+)/i.exec(C.base) || [])[1] || '').toLowerCase();
  const kept = (baseline.origins || []).find((o) => String(o.origin).toLowerCase() === origin) || {};
  const blank = C.base + '/__design-harness-blank__';
  /** A clean browser for the next page: on a blank page of the site's origin (none of its scripts run, so none writes state back as it unloads). */
  const freshBrowser = async () => {
    await ctx.route(blank, (r) => r.fulfill({ status: 200, contentType: 'text/html', body: '<!doctype html><title>.</title>' }));
    try {
      await pg.goto(blank, { waitUntil: 'load' });
      await ctx.clearCookies();
      await H.inPage(pg, 'clearBrowserState', { keep: kept.localStorage || [], keepDatabases: (kept.indexedDB || []).map((d) => d.name) });
      if ((baseline.cookies || []).length) await ctx.addCookies(baseline.cookies);
    } finally {
      await ctx.unroute(blank);
    }
  };
  const load = async (path) => {
    await freshBrowser();
    await pg.goto(C.base + path, { waitUntil: 'load' });
    await pg.waitForLoadState('networkidle', { timeout: 5000 }).catch(() => {});
    if (C.hideCss) await pg.addStyleTag({ content: C.hideCss });
    await pg.addStyleTag({ content: C.instantCss });
    await pg.waitForTimeout(C.settleMs);
  };
  const at = (c) => pg.locator(`[data-dh-c="${c}"]`).first();
  const shoot = async (o, info) => {
    const file = C.outDir + '/' + H.walkFileName(o);
    await pg.screenshot({ path: file });
    files.push({ file, what: H.describeShot(info) });
    return file;
  };
  // The part alone and whole, cut from the full page (a sticky header stays at the top, off the part).
  const shootWhole = async (o, info, where) => {
    const box = await H.inPage(pg, 'pageBox', where);
    if (!box) return;
    const file = C.outDir + '/' + H.walkFileName({ ...o, whole: true });
    await pg.screenshot({ path: file, fullPage: true, clip: box });
    files.push({ file, what: H.describeShot({ ...info, whole: true }) });
  };
  const mark = async () => {
    const token = 'dh' + Math.random().toString(36).slice(2);
    await pg.evaluate(`window.__dhMark = ${JSON.stringify(token)}`);
    return token;
  };
  const markHolds = async (token) => {
    try {
      return (await pg.evaluate('window.__dhMark')) === token;
    } catch (e) {
      return false;
    }
  };
  /** After a press: 'navigated', 'changed', 'gone' (the container left without a navigation) or 'same'. */
  const settle = async (token, where, before) => {
    let gone = false;
    for (let i = 0; i < C.changeTries; i += 1) {
      await pg.waitForTimeout(150);
      if (!(await markHolds(token))) {
        await pg.waitForLoadState('load', { timeout: 10000 }).catch(() => {});
        return 'navigated';
      }
      let now;
      try {
        now = await H.inPage(pg, 'fingerprintOf', where);
      } catch (e) {
        await pg.waitForLoadState('load', { timeout: 10000 }).catch(() => {});
        return 'navigated';
      }
      // The container missing is looked for again (a screen being swapped); only a container that stays away is 'gone'.
      if (now === null) {
        gone = true;
        continue;
      }
      gone = false;
      if (now !== before) {
        await pg.waitForTimeout(C.settleMs);
        // A screen that draws itself in steps is shot once it has stopped changing.
        let last = now;
        for (let k = 0; k < C.stableTries; k += 1) {
          await pg.waitForTimeout(150);
          let again;
          try {
            again = await H.inPage(pg, 'fingerprintOf', where);
          } catch (e) {
            break;
          }
          if (again === null || again === last) break;
          last = again;
        }
        return 'changed';
      }
    }
    return gone ? 'gone' : 'same';
  };

  const walkPart = async (path, stem, part, pass, vp) => {
    const base = { path, part: { kind: part.kind, n: part.n, label: part.label }, pass, width: vp.width };
    await load(path);
    let snap = await H.inPage(pg, 'collectPage', {});
    let again = H.planParts(snap).parts.find((p) => p.key === part.key);
    // A form behind a tab not selected: select its tab first, as a user would.
    if (again && !again.visible && again.tab) {
      await H.inPage(pg, 'revealTab', { sel: again.sel });
      await pg.waitForTimeout(C.settleMs);
      snap = await H.inPage(pg, 'collectPage', {});
      again = H.planParts(snap).parts.find((p) => p.key === part.key);
    }
    if (!again || !again.visible) {
      events.push({ ...base, status: 'not walked', reason: again ? 'hidden' : 'gone' });
      return { varied: false };
    }
    let where = { sel: again.sel, outer: again.outer || null };
    /**
     * The part's container as it is now. A site that swaps a screen for the next may leave neither the
     * container nor its outer one in the page for a moment, or draw them again as new elements (the marks
     * this walker put on them gone), or reload: that is not the end of the walk. It is looked for again
     * `C.foundTries` times, found again by its place among the page's parts after every third, and only
     * then counts as gone.
     */
    const collect = async () => {
      const read = async () => {
        try {
          return await H.inPage(pg, 'collectScope', where);
        } catch (e) {
          await pg.waitForLoadState('load', { timeout: 10000 }).catch(() => {});
          return { found: false };
        }
      };
      let s = await read();
      for (let k = 0; k < C.foundTries && !s.found; k += 1) {
        await pg.waitForTimeout(150);
        if (k % 3 === 2) {
          try {
            const moved = H.planParts(await H.inPage(pg, 'collectPage', {})).parts.find((p) => p.key === part.key);
            if (moved && moved.visible) where = { sel: moved.sel, outer: moved.outer || null };
          } catch (e) {
            // the page is loading: the next look tries again
          }
        }
        s = await read();
      }
      return s;
    };
    let varied = false;
    let screens = 0;
    let outcome = { reason: 'max' };
    // Each screen walked, by its identity: a press that lands on one of them again went back, and the walk is at its end.
    const seen = new Map();
    let arrivedOn = null;
    let pressed = '';
    for (let screen = 1; screen <= C.maxScreens; screen += 1) {
      let s = await collect(where);
      if (!s.found) {
        outcome = { reason: null };
        break;
      }
      const key = H.screenKey(s.identity, H.classifyScreen(s.controls, C.words));
      if (key !== arrivedOn && seen.has(key)) {
        outcome = { reason: 'repeat', detail: `„${pressed}" led back to screen ${seen.get(key)}` };
        break;
      }
      arrivedOn = key;
      if (!seen.has(key)) seen.set(key, screen);
      screens = screen;
      const name = (state) => ({ page: stem, part: part.key, pass, screen, state, width: vp.width });
      const info = (state, detail) => ({ path, part: base.part, pass, screen, state, heading: s.heading, detail });
      const framed = await H.inPage(pg, 'frameScope', where);
      const restState = screen === 1 && part.kind === 'form' ? 'empty' : 'screen';
      await shoot(name(restState), info(restState));
      if (framed.tall) await shootWhole(name(restState), info(restState), where);
      // Fields, then a toggle: the screen filled in.
      const plan = H.planFields(s.fields, pass, C.words);
      if (plan.varied) varied = true;
      const did = [];
      let typed = false;
      for (const a of plan.actions) {
        const loc = at(a.c);
        if (a.do === 'fill') await loc.fill(a.value, { timeout: 5000 });
        else if (a.do === 'check') await loc.check({ timeout: 5000, force: true });
        else if (a.do === 'select') await loc.selectOption({ index: a.index }, { timeout: 5000 });
        if (a.do === 'fill') typed = true;
        else did.push(a.do === 'select' || a.kind === 'radio' ? `chose „${a.label}"` : `ticked „${a.label}"`);
      }
      let cls = H.classifyScreen(s.controls, C.words);
      const toggle = H.chooseToggle(cls, pass);
      if (toggle) {
        if (cls.toggles.length >= 2) varied = true;
        await at(toggle.c).click({ timeout: 5000 });
        await pg.waitForTimeout(200);
        did.push(`ticked „${toggle.label}"`);
      }
      s = await collect(where);
      if (!s.found) {
        outcome = { reason: null };
        break;
      }
      cls = H.classifyScreen(s.controls, C.words);
      const adv = H.chooseAdvance(cls, pass, C.words);
      if (adv.kind === 'primary' && adv.choose) {
        if (adv.options >= 2) varied = true;
        await at(adv.choose.c).click({ timeout: 5000 });
        await pg.waitForTimeout(200);
        did.push(`chose „${adv.choose.label}"`);
        s = await collect(where);
        if (!s.found) {
          outcome = { reason: null };
          break;
        }
      }
      if (did.length || typed) {
        const f = await H.inPage(pg, 'frameScope', where);
        await shoot(name('filled'), info('filled', [...did, ...(typed ? ['text typed'] : [])].join(', ')));
        if (f.tall) await shootWhole(name('filled'), info('filled'), where);
      }
      if (s.closedFolds > 0) {
        await H.inPage(pg, 'openFolds', where);
        await pg.waitForTimeout(200);
        const f = await H.inPage(pg, 'frameScope', where);
        await shoot(name('open'), info('open'));
        if (f.tall) await shootWhole(name('open'), info('open'), where);
        s = await collect(where);
        if (!s.found) {
          outcome = { reason: null };
          break;
        }
      }
      cls = H.classifyScreen(s.controls, C.words);
      const go = H.chooseAdvance(cls, pass, C.words);
      if (go.kind === 'none') {
        outcome = { reason: null };
        break;
      }
      if (go.kind === 'send') {
        const off = H.isSubmit(go.control) && (go.control.formAction || go.control.formMethod);
        outcome = { reason: 'sent', detail: `„${go.control.label}" would ${off ? 'submit the form off the page' : 'send'}` };
        break;
      }
      if (screen >= C.maxScreens) {
        outcome = { reason: 'max', detail: `stopped on screen ${screen}${s.heading ? ` „${s.heading}"` : ''}; --max-screens raises the limit` };
        break;
      }
      if (go.kind === 'choice' && go.options >= 2) varied = true;
      pressed = go.control.label;
      const before = await H.inPage(pg, 'fingerprintOf', where);
      const token = await mark();
      await at(go.control.c).click({ timeout: 5000, noWaitAfter: true });
      const after = await settle(token, where, before);
      if (after === 'navigated') {
        await pg.goBack({ waitUntil: 'load', timeout: 10000 }).catch(() => {});
        outcome = { reason: 'link', detail: `„${go.control.label}"` };
        break;
      }
      if (after === 'same') {
        outcome = { reason: 'nochange', detail: `„${go.control.label}"` };
        break;
      }
      if (after === 'gone') {
        outcome = { reason: null };
        break;
      }
    }
    events.push({ ...base, status: 'walked', screens });
    if (outcome.reason) events.push({ ...base, status: 'not walked', reason: outcome.reason, detail: outcome.detail });
    return { varied };
  };

  const openPart = async (path, stem, part, vp) => {
    const base = { path, part: { kind: part.kind, n: part.n, label: part.label }, width: vp.width };
    await load(path);
    const snap = await H.inPage(pg, 'collectPage', {});
    const again = H.planParts(snap).parts.find((p) => p.key === part.key);
    if (!again || !again.visible) {
      events.push({ ...base, status: 'not walked', reason: again ? 'hidden' : 'gone' });
      return;
    }
    const where = { sel: again.sel, top: part.kind === 'menu' };
    await H.inPage(pg, 'frameScope', where);
    await pg.locator(again.sel).first().click({ timeout: 5000 });
    await pg.waitForTimeout(300);
    if (part.kind !== 'menu') await H.inPage(pg, 'frameScope', where);
    await shoot({ page: stem, part: part.key, state: 'open', width: vp.width }, { path, part: base.part, state: 'opened' });
    events.push({ ...base, status: 'opened' });
  };

  for (const vp of C.viewports) {
    await pg.setViewportSize({ width: vp.width, height: vp.height });
    for (const path of C.pages) {
      const stem = H.routeStem(path);
      let plan;
      try {
        await load(path);
        plan = H.planParts(await H.inPage(pg, 'collectPage', {}));
      } catch (e) {
        errors.push(`${path} at ${vp.width}: the page could not be read — ${String(e && e.message ? e.message : e).split('\n')[0]}`);
        continue;
      }
      if (!plan.parts.length) events.push({ path, name: 'no form, flow, menu or disclosure', status: 'nothing to walk', width: vp.width });
      for (const part of plan.parts) {
        const base = { path, part: { kind: part.kind, n: part.n, label: part.label }, width: vp.width };
        if (!part.visible && !part.tab) {
          if (part.kind !== 'flow') events.push({ ...base, status: 'not walked', reason: 'hidden' });
          continue;
        }
        try {
          if (part.kind === 'menu' || part.kind === 'disclosure') {
            await openPart(path, stem, part, vp);
          } else {
            const first = await walkPart(path, stem, part, 'first', vp);
            if (first.varied) await walkPart(path, stem, part, 'last', vp);
            else for (const e of events) if (e.path === path && e.part && e.part.kind === part.kind && e.part.n === part.n && e.width === vp.width && e.pass === 'first') e.onePass = true;
          }
        } catch (e) {
          events.push({ ...base, status: 'not walked', reason: 'error', detail: String(e && e.message ? e.message : e).split('\n')[0].slice(0, 200) });
        }
      }
      if (plan.capped) events.push({ path, name: 'disclosures', width: vp.width, status: 'not walked', reason: 'cap' });
    }
  }
  return JSON.stringify({ files, events, errors });
}

/** The deciders and helpers the engine is given, by name, inlined into the run-code. */
export const ENGINE_HELPERS = {
  normaliseLabel,
  matchesWords,
  isStateControl,
  isDisclosureControl,
  isSubmit,
  isSendControl,
  isBackControl,
  looksPrimary,
  classifyScreen,
  pickIndex,
  screenKey,
  chooseAdvance,
  chooseToggle,
  fieldValue,
  planFields,
  planParts,
  walkFileName,
  partName,
  describeShot,
  routeStem,
};

/** The collectors run in the page. */
const COLLECTORS = { collectPage, collectScope, revealTab, frameScope, pageBox, openFolds, fingerprintOf, clearBrowserState };

/**
 * The Playwright code for one call (`async page => {…}`): the pages, the
 * viewports, the words and the dev-chrome CSS baked in, the deciders and the
 * engine inlined, each collector handed to `page.evaluate` as an expression.
 * Returns the engine's JSON string.
 */
export function buildWalkCode({ base, outDir, pages, viewports, words, hideCss = '', maxScreens = MAX_SCREENS }) {
  const C = {
    base,
    outDir,
    pages,
    viewports: viewports.map(parseViewport),
    words,
    hideCss,
    instantCss: INSTANT_SCROLL_CSS,
    maxScreens,
    maxDisclosures: MAX_DISCLOSURES,
    settleMs: 400,
    changeTries: 20,
    stableTries: 8,
    foundTries: 14,
  };
  const MAX = `const MAX_DISCLOSURES = ${MAX_DISCLOSURES};`;
  const helperLines = Object.entries(ENGINE_HELPERS).map(([name, fn]) => `  const ${name} = ${fn.toString()};`);
  const collectorLines = Object.entries(COLLECTORS).map(([name, fn]) => `    ${name}: ${JSON.stringify(`(${fn.toString()})`)},`);
  return `async page => {
  const C = ${JSON.stringify(C)};
  ${MAX}
${helperLines.join('\n')}
  const SRC = {
${collectorLines.join('\n')}
  };
  const inPage = (pg, name, arg) => pg.evaluate(SRC[name] + '(' + JSON.stringify(arg) + ')');
  const runSiteWalks = ${runSiteWalks.toString()};
  return runSiteWalks(page, C, { ${Object.keys(ENGINE_HELPERS).join(', ')}, inPage });
}`;
}

/**
 * Reads the walk's `{ files, events, errors }` back out of `playwright-cli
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
    if (!Array.isArray(value?.files)) return null;
    return { files: value.files, events: Array.isArray(value.events) ? value.events : [], errors: Array.isArray(value.errors) ? value.errors : [] };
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
