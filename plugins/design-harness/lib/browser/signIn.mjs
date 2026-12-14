/**
 * The saved sign-in of a `ui` surface: where `design-harness login <surface>`
 * keeps the browser state, and how a browser tool loads it.
 *
 * - The state is the browser's storage state after sign-in (cookies and each
 *   origin's local storage, Playwright's `storageState` format), saved by
 *   `playwright-cli state-save` to
 *   `<main tree>/.design-harness/sign-in/<tree>/<surface>.json` — one per tree,
 *   so two worktrees signed in as different accounts never share one. No
 *   credential is ever written: only what the browser holds after signing in.
 *   The folder `sign-in/` carries its own `.gitignore` (`*`), so the session
 *   cookies stay out of git even where the project does not ignore
 *   `.design-harness/`.
 * - A browser tool (`app-shots`, `measure`, `detect-overlay`, `mock-shots`,
 *   `find-path`) run for a `ui` surface loads the state into its own session (`playwright-cli
 *   state-load`) before it opens a page; where the surface's `signIn` is set
 *   and no state is saved, it stops naming `design-harness login <surface>`. `--signed-out` captures as an
 *   anonymous visitor instead (the sign-in page itself, a public page).
 * - A state the app no longer honours shows as a page that lands on the
 *   sign-in page: the tool's run code is wrapped (`wrapSignedInCode`) so such a
 *   landing ends the run with a marked result, and the tool stops the same way.
 *
 * The pure halves are tested by `signIn.test.mjs`.
 */
import { chmodSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

import { HarnessError } from '../errors.mjs';

/** The folder under the project's state folder that holds the saved sign-ins. */
export const SIGN_IN_DIR = 'sign-in';

/** The exit code of a tool that needs a sign-in it does not have (none saved, or expired). */
export const SIGN_IN_EXIT = 3;

/** The marker the wrapped run code returns when a page landed on the sign-in page. */
export const SIGNED_OUT_START = '@@SIGNED-OUT@@';
export const SIGNED_OUT_END = '@@END-SIGNED-OUT@@';

/**
 * `<stateDir>/sign-in/<tree>/<surface>.json`. The surface name is the settings
 * file's (`^[a-z][a-z0-9-]*$`); the tree is a worktree's folder name.
 */
export function statePath({ stateDir, tree, surface }) {
  if (!/^[a-z][a-z0-9-]*$/.test(String(surface))) throw new HarnessError(`not a surface name: ${JSON.stringify(surface)}`);
  if (!tree || /[/\\]/.test(tree) || tree === '.' || tree === '..') throw new HarnessError(`not a tree name: ${JSON.stringify(tree)}`);
  return join(stateDir, SIGN_IN_DIR, tree, `${surface}.json`);
}

/** Makes the folder of a state file (owner-only) and the sign-in folder's `.gitignore`. */
export function prepareStateFolder(file, stateDir) {
  mkdirSync(dirname(file), { recursive: true, mode: 0o700 });
  const ignore = join(stateDir, SIGN_IN_DIR, '.gitignore');
  if (!existsSync(ignore)) {
    writeFileSync(ignore, '# Saved sign-ins (design-harness login): browser session cookies, never committed.\n*\n');
  }
}

/** Makes a saved state file readable by its owner only. */
export function protectStateFile(file) {
  chmodSync(file, 0o600);
}

/**
 * The sign-in page's path, normalised: a leading slash, no trailing one, no
 * query or fragment (`login/` → `/login`, `/` stays `/`).
 */
export function normalisePath(path) {
  const bare = String(path).split(/[?#]/)[0].trim();
  const withSlash = bare.startsWith('/') ? bare : `/${bare}`;
  return withSlash.replace(/\/+$/, '') || '/';
}

/** The path of an absolute URL (`http://h:1/a/b?x` → `/a/b`), or null for anything else. */
export function pathOfUrl(url) {
  const m = /^[a-z][a-z0-9+.-]*:\/\/[^/?#]*(\/[^?#]*)?/i.exec(String(url));
  return m ? normalisePath(m[1] || '/') : null;
}

/** The origin of an absolute http(s) URL (`http://localhost:4321`), or null. */
export function originOfUrl(url) {
  const m = /^(https?:\/\/[^/?#]+)/i.exec(String(url));
  return m ? m[1].toLowerCase() : null;
}

/** True when `url` is the sign-in page `signInPath` (any query, with or without a trailing slash). */
export function isSignInUrl(url, signInPath) {
  const p = pathOfUrl(url);
  return p !== null && p === normalisePath(signInPath);
}

/**
 * Whether a tool run loads a saved sign-in: a `ui` surface, unless the run is
 * `--signed-out`. `found` is `resolveSurface`'s result.
 */
export function loadsSignIn(found, { signedOut = false } = {}) {
  return Boolean(!signedOut && found && found.surface && found.surface.kind === 'ui');
}

/** Takes `--signed-out` out of `argv`: `{ signedOut, rest }`. */
export function takeSignedOutOption(argv) {
  const rest = argv.filter((a) => a !== '--signed-out');
  return { signedOut: rest.length !== argv.length, rest };
}

/** The line a tool prints when it has no usable sign-in. */
export function signInNeededMessage({ surface, tree, file, reason }) {
  return `${reason} — run \`design-harness login ${surface}\` (it saves the browser state for tree "${tree}" to ${file}), then run this again; or add --signed-out to capture as an anonymous visitor`;
}

/**
 * The storage state retargeted to the server a run uses: a local-storage entry
 * saved for the same host on another port (a dev server started on a new port,
 * `config show --port auto`) is moved to `base`'s origin. Cookies need no
 * change: a cookie belongs to a host, not a port. Returns `{ state, changed }`.
 */
export function retargetState(state, base) {
  const target = originOfUrl(base);
  if (!target || !state || !Array.isArray(state.origins)) return { state, changed: false };
  const host = (o) => o.replace(/^https?:\/\//, '').replace(/:\d+$/, '');
  const scheme = (o) => o.split('://')[0];
  if (state.origins.some((o) => String(o.origin).toLowerCase() === target)) return { state, changed: false };
  let changed = false;
  const origins = state.origins.map((o) => {
    const origin = String(o.origin).toLowerCase();
    if (!changed && host(origin) === host(target) && scheme(origin) === scheme(target)) {
      changed = true;
      return { ...o, origin: target };
    }
    return o;
  });
  return { state: changed ? { ...state, origins } : state, changed };
}

/**
 * The saved sign-in a tool run loads, or null when it loads none: a `ui`
 * surface's state for this tree. Where the surface records its sign-in page
 * (`signIn`) and no state is saved, it throws a HarnessError (exit 3) naming
 * `design-harness login <surface>`; where it records none, a saved state (from
 * `login --path`) is still loaded, and a missing one is no error. Returns
 * `{ file, loadFile, signInPath, surface, tree, cleanup() }`: `loadFile` is the
 * file to `state-load` — the saved one, or a copy retargeted to `base` beside
 * it, removed by `cleanup()`; `signInPath` is null where the surface records
 * none (an expired state then cannot be told).
 */
export function savedSignIn(found, { base, signedOut = false } = {}) {
  if (!loadsSignIn(found, { signedOut })) return null;
  const signInPath = found.surface.signIn || null;
  const { stateDir, tree } = found.config;
  const file = statePath({ stateDir, tree, surface: found.name });
  if (!existsSync(file)) {
    if (!signInPath) return null;
    throw new HarnessError(signInNeededMessage({ surface: found.name, tree, file, reason: `surface "${found.name}" signs in at ${signInPath} and has no saved sign-in` }), {
      exitCode: SIGN_IN_EXIT,
    });
  }
  let loadFile = file;
  let state;
  try {
    state = JSON.parse(readFileSync(file, 'utf8'));
  } catch (err) {
    throw new HarnessError(signInNeededMessage({ surface: found.name, tree, file, reason: `the saved sign-in ${file} cannot be read (${err.message})` }), {
      exitCode: SIGN_IN_EXIT,
    });
  }
  const moved = base ? retargetState(state, base) : { changed: false };
  if (moved.changed) {
    loadFile = join(dirname(file), `.${found.name}.load-${process.pid}.json`);
    writeFileSync(loadFile, JSON.stringify(moved.state), { mode: 0o600 });
  }
  return {
    file,
    loadFile,
    signInPath,
    surface: found.name,
    tree,
    cleanup() {
      if (loadFile !== file) rmSync(loadFile, { force: true });
    },
  };
}

/**
 * Wraps a tool's run code (`async page => { … }`) so a page that lands on the
 * sign-in page ends the run with a marked result instead of the tool's own:
 * the state was not honoured. Navigations are watched on the main frame only.
 * A run whose own pages include the sign-in page (`allowSignInPage`) is not
 * watched: landing there is what it asked for.
 */
export function wrapSignedInCode(code, { signInPath, allowSignInPage = false }) {
  if (!signInPath || allowSignInPage) return code;
  return [
    'async (page) => {',
    `  const signInPath = ${JSON.stringify(normalisePath(signInPath))};`,
    // The run-code sandbox has no URL global: the path is read with a pattern.
    "  const pathOf = (u) => { const m = /^[a-z][a-z0-9+.-]*:\\/\\/[^/?#]*(\\/[^?#]*)?/i.exec(String(u)); return m ? ((m[1] || '/').replace(/\\/+$/, '') || '/') : null; };",
    '  const landed = [];',
    '  const onNavigated = (frame) => { if (frame === page.mainFrame() && pathOf(frame.url()) === signInPath && landed.length < 5) landed.push(frame.url()); };',
    "  page.on('framenavigated', onNavigated);",
    '  let result;',
    '  let failure = null;',
    '  try {',
    `    result = await (${code.trim()})(page);`,
    '  } catch (err) {',
    '    failure = err;',
    '  }',
    "  page.off('framenavigated', onNavigated);",
    `  if (landed.length > 0) return ${JSON.stringify(SIGNED_OUT_START)} + JSON.stringify({ landed }) + ${JSON.stringify(SIGNED_OUT_END)};`,
    '  if (failure) throw failure;',
    '  return result;',
    '}',
  ].join('\n');
}

/**
 * The pages that landed on the sign-in page, read from `playwright-cli
 * run-code`'s output (the marked result, JSON-encoded under `### Result` or
 * raw), or null when none did.
 */
export function signedOutLandings(stdout) {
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
    const start = c.indexOf(SIGNED_OUT_START);
    const end = c.indexOf(SIGNED_OUT_END, start + SIGNED_OUT_START.length);
    if (start === -1 || end === -1) continue;
    try {
      return JSON.parse(c.slice(start + SIGNED_OUT_START.length, end)).landed;
    } catch {
      return [];
    }
  }
  return null;
}

/** The HarnessError (exit 3) of a run whose pages landed on the sign-in page. */
export function expiredSignInError(signIn, landed) {
  const where = landed && landed.length ? ` (a page went to ${landed[0]})` : '';
  return new HarnessError(
    signInNeededMessage({ surface: signIn.surface, tree: signIn.tree, file: signIn.file, reason: `the saved sign-in of surface "${signIn.surface}" has expired: the app sent the run to its sign-in page${where}` }),
    { exitCode: SIGN_IN_EXIT },
  );
}

/**
 * Loads a run's saved sign-in into an open session: `playwright-cli -s <session>
 * state-load <file>`, through the tool's own `pw` (sync or async). Throws when
 * playwright-cli refuses the file.
 */
export async function loadSignIn(pw, session, signIn) {
  if (!signIn) return;
  try {
    const loaded = await pw(session, ['state-load', signIn.loadFile]);
    if (loaded.status !== 0 || /### Error/.test(loaded.stdout || '')) {
      throw new HarnessError(`playwright-cli state-load ${signIn.file} failed:\n${loaded.stdout}${loaded.stderr}`, { exitCode: 2 });
    }
  } finally {
    signIn.cleanup();
  }
}

/**
 * A tool's run code, wrapped to watch for the sign-in page when the run loads
 * a sign-in whose page is known; `targets` are the URLs the run opens itself.
 */
export function wrapForSignIn(signIn, code, targets = []) {
  if (!signIn || !signIn.signInPath) return code;
  const allowSignInPage = targets.some((u) => isSignInUrl(u, signIn.signInPath));
  return wrapSignedInCode(code, { signInPath: signIn.signInPath, allowSignInPage });
}

/**
 * Throws the expired-sign-in error when a wrapped run's output says a page
 * landed on the sign-in page, first removing `written` — the files the run
 * wrote, which may show the sign-in page under the names of the pages asked for.
 */
export function checkSignedIn(signIn, stdout, written = []) {
  if (!signIn || !signIn.signInPath) return;
  const landed = signedOutLandings(stdout);
  if (!landed) return;
  for (const file of written) rmSync(file, { force: true });
  throw expiredSignInError(signIn, landed);
}
