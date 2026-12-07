/**
 * Pure halves of `login` — no browser, no file system — tested by
 * `login.test.mjs`: the argument parsing, the sign-in URL, the choice of the
 * form's fields, the Playwright code `playwright-cli run-code` runs to fill and
 * send the form, reading its result back, and the commands and prompt of the
 * owner's own sign-in (no credentials given).
 *
 * The credentials never enter the run code: the code fetches them once from a
 * one-shot server of the `login` process on 127.0.0.1 (`credentialsUrl`), so
 * no file, argument list or printed output of playwright-cli carries them.
 */
import { isSignInUrl, normalisePath, pathOfUrl } from '../../lib/browser/signIn.mjs';

/** Seconds the run waits, after sending the form, for a page that is not the sign-in page. */
export const DEFAULT_TIMEOUT_S = 20;

/** Seconds the owner's own sign-in may take when there is no terminal to press Enter in. */
export const HEADED_TIMEOUT_S = 600;

/** How long an error message must stay on the sign-in page before it counts as the answer. */
export const ERROR_SETTLE_MS = 1500;

/** How much of the page's text a failed sign-in prints. */
export const PAGE_TEXT_CAP = 1500;

/** The prompt of the owner's own sign-in. */
export const PROMPT = 'Sign in, then press Enter';

const RESULT_START = '@@LOGIN@@';
const RESULT_END = '@@END-LOGIN@@';

/**
 * argv → `{ surface, user, password, path, base, session, timeoutS }`, or
 * `{ error }`. The surface is the first bare argument (or `--surface`); the
 * user and the password are given together or not at all.
 */
export function parseArgs(argv) {
  const opts = { surface: null, user: null, password: null, path: null, base: null, session: `login-${process.pid}`, timeoutS: null };
  const withValue = new Set(['--user', '--password', '--path', '--base', '--session', '--timeout', '--surface']);
  for (let i = 0; i < argv.length; i += 1) {
    let arg = argv[i];
    let value;
    if (arg.startsWith('--') && arg.includes('=')) {
      value = arg.slice(arg.indexOf('=') + 1);
      arg = arg.slice(0, arg.indexOf('='));
    } else if (withValue.has(arg)) {
      i += 1;
      value = argv[i];
    }
    if (withValue.has(arg) && (value === undefined || value === '' || (arg !== '--password' && value.startsWith('--')))) {
      return { error: `${arg} needs a value` };
    }
    if (arg === '--user') opts.user = value;
    else if (arg === '--password') opts.password = value;
    else if (arg === '--path') opts.path = value;
    else if (arg === '--base') {
      if (!/^https?:\/\//.test(value)) return { error: '--base needs the running app\'s URL, e.g. http://localhost:5173' };
      opts.base = value.replace(/\/+$/, '');
    } else if (arg === '--session') opts.session = value;
    else if (arg === '--timeout') {
      const n = Number(value);
      if (!Number.isInteger(n) || n < 1 || n > 3600) return { error: '--timeout is seconds, 1–3600' };
      opts.timeoutS = n;
    } else if (arg === '--surface' || !arg.startsWith('-')) {
      const name = arg === '--surface' ? value : arg;
      if (opts.surface !== null && opts.surface !== name) return { error: `two surfaces given: ${opts.surface} and ${name}` };
      opts.surface = name;
    } else {
      return { error: `unknown argument: ${arg}` };
    }
  }
  if (!opts.surface) return { error: 'name the surface to sign in to: design-harness login <surface>' };
  if ((opts.user === null) !== (opts.password === null)) return { error: '--user and --password go together (or give neither and sign in yourself in the browser)' };
  if (opts.path !== null && !opts.path.startsWith('/')) return { error: `--path is the sign-in page's path and starts with "/": ${opts.path}` };
  return opts;
}

/** The sign-in page's URL: `base` + the sign-in path. */
export function signInUrl(base, path) {
  return `${String(base).replace(/\/+$/, '')}${path.startsWith('/') ? path : `/${path}`}`;
}

/** True for a page that is still the sign-in form: the sign-in path, or the page the form was found on. */
export function stillSigningIn(url, { signInPath, formUrl }) {
  if (isSignInUrl(url, signInPath)) return true;
  return formUrl ? pathOfUrl(url) === pathOfUrl(formUrl) && originOf(url) === originOf(formUrl) : false;
}

function originOf(url) {
  const m = /^([a-z][a-z0-9+.-]*:\/\/[^/?#]*)/i.exec(String(url));
  return m ? m[1].toLowerCase() : null;
}

/**
 * Which fields of a sign-in form to fill, from the page's inputs in document
 * order, each `{ type, visible, disabled, autocomplete, name, id }`. Returns
 * `{ user, password }`, each an index into `fields` or null:
 *
 * - the password: the first visible, enabled `type=password` field
 *   (`autocomplete=current-password` first, where a form also asks a new one);
 * - the user: a visible, enabled e-mail or text field — one marked
 *   `autocomplete=username` or `email` first, else the first `type=email`,
 *   else the first text field before the password field (any text field when
 *   there is no password field yet: a sign-in that asks the e-mail first).
 *
 * Runs in the page too (its source is put into the run code), so it uses no
 * outside name.
 */
export function pickSignInFields(fields) {
  const usable = (f) => f && f.visible && !f.disabled;
  const kind = (f) => String(f.type || 'text').toLowerCase();
  const indexed = fields.map((f, i) => ({ f, i })).filter(({ f }) => usable(f));
  const passwords = indexed.filter(({ f }) => kind(f) === 'password');
  const current = passwords.find(({ f }) => /current-password/i.test(f.autocomplete || ''));
  const password = current ?? passwords.find(({ f }) => !/new-password/i.test(f.autocomplete || '')) ?? passwords[0];
  const texts = indexed.filter(({ f }) => ['email', 'text', 'tel'].includes(kind(f)));
  const before = password ? texts.filter(({ i }) => i < password.i) : texts;
  const marked = texts.find(({ f }) => /\b(username|email)\b/i.test(f.autocomplete || ''));
  const email = texts.find(({ f }) => kind(f) === 'email');
  const user = marked ?? email ?? before[0] ?? null;
  return { user: user ? user.i : null, password: password ? password.i : null };
}

/**
 * The Playwright code that signs in: open the sign-in page, fetch the
 * credentials once from `credentialsUrl`, fill the user field and the password
 * field (`pickSignInFields`; a form that asks the e-mail first is sent once
 * before the password field is looked for), send the form with its submit
 * button (else Enter), then wait until the page is not the sign-in page, an
 * error message has stayed on it for `ERROR_SETTLE_MS`, or `timeoutS` passes.
 * It returns `{ ok, reason, url, alerts, text }`, marked, never a credential.
 */
export function buildSignInCode({ url, signInPath, credentialsUrl, timeoutS = DEFAULT_TIMEOUT_S }) {
  return `async (page) => {
  const signInPath = ${JSON.stringify(normalisePath(signInPath))};
  const pathOf = (u) => { const m = /^[a-z][a-z0-9+.-]*:\\/\\/[^/?#]*(\\/[^?#]*)?/i.exec(String(u)); return m ? ((m[1] || '/').replace(/\\/+$/, '') || '/') : null; };
  const originOf = (u) => { const m = /^([a-z][a-z0-9+.-]*:\\/\\/[^/?#]*)/i.exec(String(u)); return m ? m[1].toLowerCase() : null; };
  const done = (r) => ${JSON.stringify(RESULT_START)} + JSON.stringify(r) + ${JSON.stringify(RESULT_END)};
  const readPage = async () => page.evaluate((cap) => {
    const visible = (n) => { const r = n.getBoundingClientRect(); const cs = getComputedStyle(n); return r.width > 0 && r.height > 0 && cs.visibility !== 'hidden' && cs.display !== 'none'; };
    const clip = (s) => String(s || '').replace(/\\s+/g, ' ').trim();
    const alerts = [...document.querySelectorAll('[role=alert],[aria-live=assertive],[aria-live=polite],[class*=error],[class*=Error]')]
      .filter(visible).map((n) => clip(n.innerText)).filter(Boolean);
    return { alerts: [...new Set(alerts)].slice(0, 5), text: clip(document.body ? document.body.innerText : '').slice(0, cap) };
  }, ${PAGE_TEXT_CAP}).catch(() => ({ alerts: [], text: '' }));
  // Marks the fields to fill and the button that sends them, so the locators below find exactly those.
  const mark = async () => page.evaluate(() => {
    const pickSignInFields = ${pickSignInFields.toString()};
    for (const n of document.querySelectorAll('[data-dh-sign-in]')) n.removeAttribute('data-dh-sign-in');
    const inputs = [...document.querySelectorAll('input')];
    const visible = (n) => { const r = n.getBoundingClientRect(); const cs = getComputedStyle(n); return r.width > 0 && r.height > 0 && cs.visibility !== 'hidden' && cs.display !== 'none'; };
    const fields = inputs.map((n) => ({ type: n.getAttribute('type') || 'text', visible: n.type !== 'hidden' && visible(n), disabled: n.disabled || n.readOnly, autocomplete: n.getAttribute('autocomplete') || '', name: n.name, id: n.id }));
    const picked = pickSignInFields(fields);
    if (picked.user !== null) inputs[picked.user].setAttribute('data-dh-sign-in', 'user');
    if (picked.password !== null) inputs[picked.password].setAttribute('data-dh-sign-in', 'password');
    const last = picked.password !== null ? inputs[picked.password] : picked.user !== null ? inputs[picked.user] : null;
    const scope = last && last.form ? last.form : document;
    const send = [...scope.querySelectorAll('button[type=submit],button:not([type]),input[type=submit]')].find(visible);
    if (send && last) send.setAttribute('data-dh-sign-in', 'send');
    return { user: picked.user !== null, password: picked.password !== null, send: Boolean(send && last) };
  });
  const send = async (found, field) => {
    if (found.send) await page.locator('[data-dh-sign-in=send]').first().click();
    else await page.locator('[data-dh-sign-in=' + field + ']').first().press('Enter');
  };
  await page.goto(${JSON.stringify(url)}, { waitUntil: 'load' });
  await page.waitForTimeout(500);
  const formUrl = page.url();
  const atForm = (u) => pathOf(u) === signInPath || (pathOf(u) === pathOf(formUrl) && originOf(u) === originOf(formUrl));
  let found = await mark();
  if (!found.user && !found.password) {
    return done({ ok: false, reason: 'no-form', url: page.url(), ...(await readPage()) });
  }
  const answer = await page.context().request.get(${JSON.stringify(credentialsUrl)});
  if (!answer.ok()) return done({ ok: false, reason: 'no-credentials', url: page.url(), alerts: [], text: '' });
  const credentials = await answer.json();
  if (found.user) await page.locator('[data-dh-sign-in=user]').first().fill(credentials.user);
  if (!found.password) {
    // A sign-in that asks the e-mail first: send it, then wait for the password field.
    await send(found, 'user');
    for (let waited = 0; waited < 10000 && !found.password; waited += 250) {
      await page.waitForTimeout(250);
      found = await mark().catch(() => ({ user: false, password: false, send: false }));
    }
    if (!found.password) return done({ ok: false, reason: 'no-password-field', url: page.url(), ...(await readPage()) });
  }
  await page.locator('[data-dh-sign-in=password]').first().fill(credentials.password);
  await send(found, 'password');
  const deadline = Date.now() + ${Number(timeoutS) * 1000};
  let alertSince = null;
  while (Date.now() < deadline) {
    await page.waitForTimeout(250);
    if (!atForm(page.url())) {
      // Left the sign-in page: let the page it landed on load and set what it sets.
      await page.waitForLoadState('load').catch(() => {});
      await page.waitForTimeout(1000);
      if (!atForm(page.url())) return done({ ok: true, reason: 'signed-in', url: page.url(), alerts: [], text: '' });
    }
    const seen = await readPage();
    if (seen.alerts.length > 0) {
      if (alertSince === null) alertSince = Date.now();
      if (Date.now() - alertSince >= ${ERROR_SETTLE_MS}) return done({ ok: false, reason: 'error-message', url: page.url(), ...seen });
    } else alertSince = null;
  }
  return done({ ok: false, reason: 'still-on-sign-in-page', url: page.url(), ...(await readPage()) });
}`;
}

/** The code that reads where the page is: its URL, marked. */
export function buildWhereCode() {
  return `async (page) => ${JSON.stringify(RESULT_START)} + JSON.stringify({ url: page.url() }) + ${JSON.stringify(RESULT_END)}`;
}

/**
 * The marked result of a run, read from `playwright-cli run-code`'s output (a
 * JSON-encoded string under `### Result`, or raw), or null.
 */
export function parseResult(stdout) {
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
    const start = c.indexOf(RESULT_START);
    const end = c.indexOf(RESULT_END, start + RESULT_START.length);
    if (start === -1 || end === -1) continue;
    try {
      return JSON.parse(c.slice(start + RESULT_START.length, end));
    } catch {
      return null;
    }
  }
  return null;
}

const REASONS = {
  'no-form': 'no sign-in form: the page has no visible e-mail or text field and no password field',
  'no-credentials': 'the run could not fetch the credentials from the login process',
  'no-password-field': 'the page asked for the e-mail first, and no password field followed it',
  'error-message': 'the sign-in page showed an error message',
  'still-on-sign-in-page': 'still on the sign-in page after the form was sent',
};

/** The lines a failed sign-in prints: what happened, where, the page's error messages and its text. */
export function failureLines(result, { timeoutS = DEFAULT_TIMEOUT_S } = {}) {
  const why = REASONS[result.reason] ?? result.reason;
  const lines = [`not signed in: ${why}${result.reason === 'still-on-sign-in-page' ? ` (waited ${timeoutS} s)` : ''}`, `page: ${result.url}`];
  for (const a of result.alerts ?? []) lines.push(`message: ${a}`);
  if (result.text) lines.push(`page text: ${result.text}`);
  return lines;
}

/**
 * The owner's own sign-in, as playwright-cli argument lists: a headed browser
 * on the sign-in page; after the owner's Enter, where the page is; then the
 * state saved to `file`; then the session closed.
 */
export function headedCommands({ url, file }) {
  return {
    open: ['open', '--headed', url],
    where: ['run-code', buildWhereCode()],
    save: ['state-save', file],
    close: ['close'],
  };
}

/** What the owner's own sign-in prints before it waits. */
export function headedPrompt({ surface, url }) {
  return [`A browser window shows ${url} — the sign-in page of surface "${surface}".`, `${PROMPT}.`];
}
