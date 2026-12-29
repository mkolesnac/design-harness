import { spawnSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

import { afterAll, describe, expect, test } from 'vitest';

import { BIN, cleanup, makeRepo } from '../../tests/helpers.mjs';
import {
  buildSignInCode,
  buildWhereCode,
  DEFAULT_TIMEOUT_S,
  failureLines,
  headedCommands,
  headedPrompt,
  parseArgs,
  parseResult,
  pickSignInFields,
  PROMPT,
  signInUrl,
  stillSigningIn,
} from './loginLib.mjs';

afterAll(cleanup);

describe('parseArgs', () => {
  test('the surface, and nothing else, is the owner signing in', () => {
    expect(parseArgs(['app'])).toMatchObject({ surface: 'app', user: null, password: null, path: null, base: null, timeoutS: null, session: `login-${process.pid}` });
    expect(parseArgs(['--surface', 'app']).surface).toBe('app');
    expect(parseArgs(['app', '--surface=app']).surface).toBe('app');
  });

  test('the account, the sign-in path, the server and the wait', () => {
    const opts = parseArgs(['app', '--user', 'demo@example.com', '--password', '--x-y', '--path', '/sign-in', '--base', 'http://localhost:5173/', '--timeout', '45', '--session', 's']);
    expect(opts).toMatchObject({ surface: 'app', user: 'demo@example.com', password: '--x-y', path: '/sign-in', base: 'http://localhost:5173', timeoutS: 45, session: 's' });
    expect(parseArgs(['app', '--user=a@b.c', '--password=p']).password).toBe('p');
  });

  test.each([
    [[], 'name the surface'],
    [['app', '--user', 'a@b.c'], '--user and --password go together'],
    [['app', '--password', 'p'], '--user and --password go together'],
    [['app', '--user'], '--user needs a value'],
    [['app', '--path', 'login'], 'starts with "/"'],
    [['app', '--base', 'localhost:5173'], '--base needs'],
    [['app', '--timeout', '0'], '--timeout is seconds'],
    [['app', 'crm'], 'two surfaces given'],
    [['app', '--account', 'x'], 'unknown argument: --account'],
  ])('refuses %j', (argv, message) => {
    expect(parseArgs(argv).error).toContain(message);
  });
});

describe('the sign-in page', () => {
  test('signInUrl joins the server and the path', () => {
    expect(signInUrl('http://localhost:5173/', '/login')).toBe('http://localhost:5173/login');
    expect(signInUrl('http://localhost:5173', 'login')).toBe('http://localhost:5173/login');
  });

  test('stillSigningIn: the sign-in path, or the page the form was found on (a sign-in that redirected elsewhere)', () => {
    const at = { signInPath: '/login', formUrl: 'https://id.example.com/u/login?state=x' };
    expect(stillSigningIn('http://localhost:5173/login/?error=1', at)).toBe(true);
    expect(stillSigningIn('https://id.example.com/u/login?state=y', at)).toBe(true);
    expect(stillSigningIn('http://localhost:5173/invoices', at)).toBe(false);
    expect(stillSigningIn('http://localhost:5173/invoices', { signInPath: '/login', formUrl: null })).toBe(false);
  });
});

/** An input as the run code describes it. */
const field = (type, more = {}) => ({ type, visible: true, disabled: false, autocomplete: '', name: '', id: '', ...more });

describe('pickSignInFields', () => {
  test("the fixture's form: a hidden search field, then the e-mail and the password", () => {
    expect(pickSignInFields([field('search', { visible: false }), field('email', { autocomplete: 'username' }), field('password', { autocomplete: 'current-password' })])).toEqual({ user: 1, password: 2 });
  });

  test('a plain text field before the password is the user', () => {
    expect(pickSignInFields([field('text', { name: 'login' }), field('password')])).toEqual({ user: 0, password: 1 });
    expect(pickSignInFields([field(''), field('password')])).toEqual({ user: 0, password: 1 });
  });

  test('a field marked username or email wins over the first text field; an e-mail field over a text field', () => {
    expect(pickSignInFields([field('text', { name: 'q' }), field('text', { autocomplete: 'username' }), field('password')])).toEqual({ user: 1, password: 2 });
    expect(pickSignInFields([field('text', { name: 'company' }), field('email'), field('password')])).toEqual({ user: 1, password: 2 });
  });

  test('a text field after the password is not the user when one comes before it', () => {
    expect(pickSignInFields([field('text', { name: 'user' }), field('password'), field('text', { name: 'otp' })])).toEqual({ user: 0, password: 1 });
  });

  test('the current password where the form also asks a new one', () => {
    expect(pickSignInFields([field('email'), field('password', { autocomplete: 'new-password' }), field('password', { autocomplete: 'current-password' })])).toEqual({ user: 0, password: 2 });
  });

  test('hidden, disabled and non-text fields are skipped', () => {
    expect(pickSignInFields([field('email', { visible: false }), field('text', { disabled: true }), field('checkbox'), field('email'), field('password', { visible: false }), field('password')])).toEqual({ user: 3, password: 5 });
  });

  test('a sign-in that asks the e-mail first has no password field yet; a page with no form has neither', () => {
    expect(pickSignInFields([field('email')])).toEqual({ user: 0, password: null });
    expect(pickSignInFields([field('search'), field('checkbox')])).toEqual({ user: null, password: null });
    expect(pickSignInFields([])).toEqual({ user: null, password: null });
  });

  test('its source runs on its own (it is put into the page)', () => {
    // eslint-disable-next-line no-new-func
    const inPage = new Function(`const pickSignInFields = ${pickSignInFields.toString()}; return pickSignInFields;`)();
    expect(inPage([field('email'), field('password')])).toEqual({ user: 0, password: 1 });
  });
});

describe('buildSignInCode', () => {
  const code = buildSignInCode({ url: 'http://localhost:4321/login/', signInPath: '/login/', credentialsUrl: 'http://127.0.0.1:5000/token' });

  test('opens the sign-in page, fetches the credentials once, fills both fields and sends the form', () => {
    expect(code).toContain('await page.goto("http://localhost:4321/login/"');
    expect(code).toContain('const signInPath = "/login";');
    expect(code).toContain('await page.context().request.get("http://127.0.0.1:5000/token")');
    expect(code).toContain("page.locator('[data-dh-sign-in=user]').first().fill(credentials.user)");
    expect(code).toContain("page.locator('[data-dh-sign-in=password]').first().fill(credentials.password)");
    expect(code).toContain("button[type=submit],button:not([type]),input[type=submit]");
    expect(code).toContain(".press('Enter')");
    expect(code).toContain(`const pickSignInFields = ${pickSignInFields.toString()}`);
  });

  test('waits for a page that is not the sign-in page, and fails on an error message or the timeout', () => {
    expect(code).toContain(`const deadline = Date.now() + ${DEFAULT_TIMEOUT_S * 1000};`);
    expect(code).toContain("reason: 'signed-in'");
    expect(code).toContain("reason: 'error-message'");
    expect(code).toContain("reason: 'still-on-sign-in-page'");
    expect(code).toContain("reason: 'no-form'");
    expect(code).toContain("reason: 'no-password-field'");
    expect(code).toContain('[role=alert]');
    expect(buildSignInCode({ url: 'u', signInPath: '/l', credentialsUrl: 'c', timeoutS: 5 })).toContain('Date.now() + 5000;');
  });

  test('is valid JavaScript and holds no credential (it is never given one)', () => {
    // eslint-disable-next-line no-new-func
    expect(() => new Function(`return (${code});`)).not.toThrow();
    expect(buildSignInCode.length).toBe(1);
    expect(code).not.toMatch(/demo@example\.com/);
  });

  test('the where code reads the URL, marked', () => {
    // eslint-disable-next-line no-new-func
    const where = new Function(`return (${buildWhereCode()});`)();
    return where({ url: () => 'http://h/invoices' }).then((out) => expect(parseResult(out)).toEqual({ url: 'http://h/invoices' }));
  });
});

describe('the result', () => {
  const result = { ok: false, reason: 'error-message', url: 'http://h/login/', alerts: ['That e-mail and password do not match an account.'], text: 'Sign in to Wordbill E-mail Password' };

  test('parseResult reads the JSON-encoded string under ### Result, or the raw marked text', () => {
    const marked = `@@LOGIN@@${JSON.stringify(result)}@@END-LOGIN@@`;
    expect(parseResult(`### Result\n${JSON.stringify(marked)}\n### Ran Playwright code\n`)).toEqual(result);
    expect(parseResult(marked)).toEqual(result);
    expect(parseResult('### Error\nTimeout')).toBeNull();
  });

  test('a failure prints why, where, the messages and the page text', () => {
    expect(failureLines(result)).toEqual([
      'not signed in: the sign-in page showed an error message',
      'page: http://h/login/',
      'message: That e-mail and password do not match an account.',
      'page text: Sign in to Wordbill E-mail Password',
    ]);
    expect(failureLines({ ...result, reason: 'still-on-sign-in-page', alerts: [] }, { timeoutS: 7 })[0]).toBe('not signed in: still on the sign-in page after the form was sent (waited 7 s)');
  });
});

describe('the owner signing in', () => {
  test('a headed browser on the sign-in page; on Enter, where it is; then the state saved; then closed', () => {
    const c = headedCommands({ url: 'http://localhost:4321/login', file: '/p/.design-harness/sign-in/main/app.json' });
    expect(c.open).toEqual(['open', '--headed', 'http://localhost:4321/login']);
    expect(c.where[0]).toBe('run-code');
    expect(c.save).toEqual(['state-save', '/p/.design-harness/sign-in/main/app.json']);
    expect(c.close).toEqual(['close']);
  });

  test('the prompt names the page and asks for Enter', () => {
    expect(PROMPT).toBe('Sign in, then press Enter');
    expect(headedPrompt({ surface: 'app', url: 'http://localhost:4321/login' })).toEqual([
      'A browser window shows http://localhost:4321/login — the sign-in page of surface "app".',
      'Sign in, then press Enter.',
    ]);
  });
});

describe('the CLI, before any browser opens', () => {
  const repo = makeRepo({ fixture: true });
  const login = (args) => spawnSync(BIN, ['login', ...args], { cwd: repo, encoding: 'utf8' });

  test('a README surface signs no one in', () => {
    const r = login(['readme', '--base', 'http://localhost:9']);
    expect(r.status).toBe(1);
    expect(r.stderr).toContain('surface "readme" is a readme surface: only an app signs anyone in');
  });

  test('bad usage names the problem and the usage', () => {
    const r = login(['app', '--user', 'demo@example.com']);
    expect(r.status).toBe(1);
    expect(r.stderr).toContain('--user and --password go together');
    expect(r.stderr).toContain('usage: design-harness login <surface>');
  });

  /** Rewrites the repository's `app` surface (never reaching a server that may run on this machine). */
  const setApp = (values) => {
    const settings = JSON.parse(readFileSync(join(repo, 'design-harness.json'), 'utf8'));
    Object.assign(settings.surfaces.app, values);
    writeFileSync(join(repo, 'design-harness.json'), JSON.stringify(settings));
  };

  test('without --base, the URL comes from the surface: a urlCommand that finds no server, or an unfilled {port}', () => {
    setApp({ urlCommand: 'echo "no server answers" >&2; exit 1' });
    let r = login(['app', '--user', 'demo@example.com', '--password', 'demo']);
    expect(r.status).toBe(1);
    expect(r.stderr).toContain('surfaces.app.url: urlCommand exited 1: no server answers');
    expect(r.stderr).toContain('give --base');
    expect(r.stderr + r.stdout).not.toContain('demo@example.com');
    setApp({ urlCommand: 'node scripts/dev-url.mjs {tree} {port}' });
    r = login(['app', '--user', 'demo@example.com', '--password', 'demo']);
    expect(r.status).toBe(1);
    expect(r.stderr).toContain("surfaces.app.urlCommand needs the run's {port}: give --base");
    setApp({ urlCommand: null });
    r = login(['app', '--user', 'demo@example.com', '--password', 'demo']);
    expect(r.status).toBe(1);
    expect(r.stderr).toContain('surfaces.app.url is http://localhost:{port}: give --base');
  });

  test('a surface with no sign-in page needs --path', () => {
    setApp({ signIn: null });
    const r = login(['app', '--base', 'http://localhost:9']);
    expect(r.status).toBe(1);
    expect(r.stderr).toContain('surfaces.app.signIn is null: give --path');
  });

  test('--help prints the header', () => {
    const r = login(['--help']);
    expect(r.status).toBe(0);
    expect(r.stdout).toContain('design-harness login <surface>');
  });
});
