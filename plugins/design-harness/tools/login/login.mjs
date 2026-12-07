#!/usr/bin/env node
/**
 * login — sign in to a `ui` surface once and save the browser state, so every
 * browser tool run for that surface in this tree captures it signed in.
 *
 *   design-harness login <surface> [--user <u> --password <p>] [--path <sign-in path>]
 *        [--base <url>] [--timeout <s>] [--session <name>]
 *
 *   <surface>   a `ui` surface of the settings file (`--surface <name>` works too).
 *   --user, --password
 *               the account to sign in as, given together. The run opens the
 *               sign-in page in its own playwright-cli session (headless), fills
 *               the first visible e-mail or text field and the password field
 *               (a form that asks the e-mail first is sent, then the password
 *               field filled), sends the form, and waits until the page is not
 *               the sign-in page. Pass them from the session's variables
 *               (`--user "$DEMO_USER" --password "$DEMO_PASSWORD"`) where it
 *               has them.
 *   (neither)   the owner signs in: a headed browser opens on the sign-in page,
 *               the run prints „Sign in, then press Enter" and saves the state on
 *               Enter. Without a terminal (stdin closed) it saves once the
 *               browser has left the sign-in page, waiting at most --timeout
 *               seconds (600).
 *   --path      the sign-in page's path, in place of `surfaces.<s>.signIn`.
 *   --base      the running app's URL; else `surfaces.<s>.url` (its urlCommand's
 *               answer where it has one). A URL with an unfilled {port} needs
 *               --base: the URL the run's server answers at.
 *   --timeout   seconds to wait for the page after the form is sent (20).
 *
 * The state — the browser's cookies and each origin's local storage after
 * sign-in, nothing else — is saved to
 * `<main tree>/.design-harness/sign-in/<tree>/<surface>.json` (owner-only; the
 * `sign-in/` folder ignores itself in git). `app-shots`, `measure`,
 * `detect-overlay`, `site-walks` and `mock-shots` run with `--surface <surface>`
 * load it.
 * Signing in again replaces it.
 *
 * The credentials are never written anywhere: not to the state, a file, a log
 * or the output. The run code fetches them once from a one-shot server of this
 * process on 127.0.0.1; nothing printed names the account.
 *
 * Exit codes: 0 signed in and saved · 1 bad usage, an invalid settings file, or
 * a surface that signs no one in · 2 not signed in (still on the sign-in page,
 * or an error message: the page's text is printed) or the browser failed.
 */
import { randomBytes } from 'node:crypto';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createInterface } from 'node:readline';

import { pwAsync as pw } from '../../lib/browser/playwright.mjs';
import { prepareStateFolder, protectStateFile, statePath } from '../../lib/browser/signIn.mjs';
import { resolveSurface, runMain } from '../../lib/browser/surface.mjs';
import { loadConfig } from '../../lib/config.mjs';
import { HarnessError, UsageError } from '../../lib/errors.mjs';
import {
  buildSignInCode,
  buildWhereCode,
  DEFAULT_TIMEOUT_S,
  failureLines,
  HEADED_TIMEOUT_S,
  headedCommands,
  headedPrompt,
  parseArgs,
  parseResult,
  signInUrl,
  stillSigningIn,
} from './loginLib.mjs';

const USAGE =
  'usage: design-harness login <surface> [--user <u> --password <p>] [--path <sign-in path>] [--base <url>] [--timeout <s>] [--session <name>]';

/** Anything printed has the credentials cut out, should a page or an error ever echo them. */
function redactor(secrets) {
  const words = secrets.filter((s) => typeof s === 'string' && s.length >= 3);
  return (text) => words.reduce((t, w) => t.split(w).join('[redacted]'), String(text ?? ''));
}

/** A server on 127.0.0.1 that answers the credentials once, at an unguessable path. */
function credentialServer(credentials) {
  const token = randomBytes(24).toString('hex');
  let answered = false;
  const server = createServer((req, res) => {
    if (req.url !== `/${token}` || answered) {
      res.writeHead(404).end();
      return;
    }
    answered = true;
    res.writeHead(200, { 'content-type': 'application/json', 'cache-control': 'no-store' }).end(JSON.stringify(credentials));
  });
  return new Promise((resolveServer, reject) => {
    server.on('error', reject);
    server.listen(0, '127.0.0.1', () => resolveServer({ url: `http://127.0.0.1:${server.address().port}/${token}`, close: () => server.close() }));
  });
}

/** The URL the surface's server answers at: --base, else its resolved `url`. */
async function baseFor(found, base) {
  if (base) return base;
  const { config } = await loadConfig({ surface: found.name, runUrl: true });
  const s = config.surfaces[found.name];
  if (!s.url && s.urlCommand?.includes('{port}')) {
    throw new HarnessError(`surfaces.${found.name}.urlCommand needs the run's {port}: give --base <the URL the surface's server answers at>`);
  }
  if (!s.url) throw new HarnessError(`surfaces.${found.name}.url: ${s.urlError ?? 'no URL'}; start the surface's server, or give --base <its URL>`);
  if (s.url.includes('{port}')) {
    throw new HarnessError(`surfaces.${found.name}.url is ${s.url}: give --base <the URL the surface's server answers at> (its {port} is the run's)`);
  }
  return s.url.replace(/\/+$/, '');
}

/** Resolves 'enter' on a line from stdin, 'eof' when stdin ends without one. */
function waitForEnter() {
  return new Promise((done) => {
    const rl = createInterface({ input: process.stdin });
    let settled = false;
    const finish = (how) => {
      if (settled) return;
      settled = true;
      rl.close();
      done(how);
    };
    rl.once('line', () => finish('enter'));
    rl.once('close', () => finish('eof'));
  });
}

async function where(session) {
  const run = await pw(session, ['run-code', buildWhereCode()]);
  return parseResult(run.stdout)?.url ?? null;
}

async function save(session, file, stateDir) {
  prepareStateFolder(file, stateDir);
  const saved = await pw(session, ['state-save', file]);
  if (saved.status !== 0 || /### Error/.test(saved.stdout || '')) {
    throw new HarnessError(`playwright-cli state-save failed:\n${saved.stdout}${saved.stderr}`, { exitCode: 2 });
  }
  protectStateFile(file);
}

async function withCredentials({ opts, url, signInPath, file, found }) {
  const redact = redactor([opts.user, opts.password]);
  const server = await credentialServer({ user: opts.user, password: opts.password });
  const codeDir = mkdtempSync(join(tmpdir(), 'login-'));
  const timeoutS = opts.timeoutS ?? DEFAULT_TIMEOUT_S;
  try {
    const opened = await pw(opts.session, ['open', 'about:blank']);
    if (opened.status !== 0) {
      console.error(redact(`${opened.stdout}${opened.stderr}`));
      return 2;
    }
    // The code holds no credential: it fetches them from the one-shot server.
    const codeFile = join(codeDir, 'sign-in.js');
    writeFileSync(codeFile, buildSignInCode({ url, signInPath, credentialsUrl: server.url, timeoutS }));
    const run = await pw(opts.session, ['run-code', `--filename=${codeFile}`]);
    const result = parseResult(run.stdout);
    if (!result) {
      console.error(redact(`login: the sign-in run failed:\n${run.stdout}${run.stderr}`));
      return 2;
    }
    if (!result.ok) {
      for (const line of failureLines(result, { timeoutS })) console.error(redact(line));
      return 2;
    }
    await save(opts.session, file, found.config.stateDir);
    console.log(`signed in to ${found.name}: landed on ${result.url}`);
    console.log(`saved the browser state for tree "${found.config.tree}": ${file}`);
    return 0;
  } finally {
    await pw(opts.session, ['close']);
    server.close();
    rmSync(codeDir, { recursive: true, force: true });
  }
}

async function byOwner({ opts, url, signInPath, file, found }) {
  const commands = headedCommands({ url, file });
  const timeoutS = opts.timeoutS ?? HEADED_TIMEOUT_S;
  try {
    const opened = await pw(opts.session, commands.open);
    if (opened.status !== 0) {
      console.error(`${opened.stdout}${opened.stderr}`);
      return 2;
    }
    for (const line of headedPrompt({ surface: found.name, url })) console.log(line);
    const how = await waitForEnter();
    let at = await where(opts.session);
    if (how === 'eof') {
      console.log(`No terminal to press Enter in: saving once the browser has left the sign-in page (at most ${timeoutS} s).`);
      const deadline = Date.now() + timeoutS * 1000;
      while (at && stillSigningIn(at, { signInPath, formUrl: url }) && Date.now() < deadline) {
        await new Promise((r) => setTimeout(r, 2000));
        at = await where(opts.session);
      }
    }
    if (!at) {
      console.error('login: the browser was closed before the state was saved; nothing saved');
      return 2;
    }
    if (stillSigningIn(at, { signInPath, formUrl: url })) {
      console.error(`login: still on the sign-in page (${at}); nothing saved`);
      return 2;
    }
    await save(opts.session, file, found.config.stateDir);
    console.log(`signed in to ${found.name}: the browser is on ${at}`);
    console.log(`saved the browser state for tree "${found.config.tree}": ${file}`);
    return 0;
  } finally {
    await pw(opts.session, commands.close);
  }
}

async function main() {
  const argv = process.argv.slice(2);
  if (argv.includes('--help') || argv.includes('-h')) {
    console.log(USAGE);
    return 0;
  }
  const opts = parseArgs(argv);
  if (opts.error) throw new UsageError(`${opts.error}\n${USAGE}`);
  const found = await resolveSurface({ surface: opts.surface });
  if (!found) throw new HarnessError('no settings file: run `design-harness setup` first (login signs in to a surface it names)');
  const s = found.surface;
  if (s.kind !== 'ui') throw new HarnessError(`surface "${found.name}" is a ${s.kind} surface: a marketing site signs no one in (login is for ui surfaces)`);
  const signInPath = opts.path ?? s.signIn;
  if (!signInPath) {
    throw new HarnessError(
      `surfaces.${found.name}.signIn is null: give --path <the sign-in page's path>, or record it with \`design-harness setup --surface ${found.name} --set ${found.name}.signIn=/login\``,
    );
  }
  const base = await baseFor(found, opts.base);
  const url = signInUrl(base, signInPath);
  const file = statePath({ stateDir: found.config.stateDir, tree: found.config.tree, surface: found.name });
  const run = opts.user !== null ? withCredentials : byOwner;
  return run({ opts, url, signInPath, file, found });
}

runMain('login', main);
