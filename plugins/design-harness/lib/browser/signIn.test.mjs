import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

import { afterAll, describe, expect, test } from 'vitest';

import { BIN, cleanup, makeRepo, tempDir } from '../../tests/helpers.mjs';
import { HarnessError } from '../errors.mjs';
import {
  checkSignedIn,
  isSignInUrl,
  loadSignIn,
  loadsSignIn,
  normalisePath,
  pathOfUrl,
  prepareStateFolder,
  protectStateFile,
  retargetState,
  savedSignIn,
  SIGN_IN_EXIT,
  SIGNED_OUT_END,
  SIGNED_OUT_START,
  signedOutLandings,
  statePath,
  takeSignedOutOption,
  wrapForSignIn,
  wrapSignedInCode,
} from './signIn.mjs';

afterAll(cleanup);

const STATE = {
  cookies: [{ name: 'wordbill_session', value: '1', domain: 'localhost', path: '/', expires: -1, httpOnly: true, secure: false, sameSite: 'Lax' }],
  origins: [{ origin: 'http://localhost:4321', localStorage: [{ name: 'wordbill.workspace', value: 'Demo translations' }] }],
};

/** A resolved surface as `resolveSurface` returns it, with its state folder under `dir`. */
function foundFor(dir, surface = {}, { name = 'app', tree = 'main' } = {}) {
  return { name, surface: { kind: 'ui', signIn: '/login', ...surface }, config: { stateDir: join(dir, '.design-harness'), tree } };
}

function saveState(found, state = STATE) {
  const file = statePath({ stateDir: found.config.stateDir, tree: found.config.tree, surface: found.name });
  prepareStateFolder(file, found.config.stateDir);
  writeFileSync(file, JSON.stringify(state));
  return file;
}

describe('the state path', () => {
  test('<state folder>/sign-in/<tree>/<surface>.json, one per tree and surface', () => {
    expect(statePath({ stateDir: '/p/.design-harness', tree: 'main', surface: 'app' })).toBe('/p/.design-harness/sign-in/main/app.json');
    expect(statePath({ stateDir: '/p/.design-harness', tree: 'fix-nav', surface: 'crm' })).toBe('/p/.design-harness/sign-in/fix-nav/crm.json');
  });

  test('refuses a name that would leave the folder', () => {
    expect(() => statePath({ stateDir: '/s', tree: 'main', surface: '../x' })).toThrow(/not a surface name/);
    expect(() => statePath({ stateDir: '/s', tree: '..', surface: 'app' })).toThrow(/not a tree name/);
    expect(() => statePath({ stateDir: '/s', tree: 'a/b', surface: 'app' })).toThrow(/not a tree name/);
  });

  test('the folder is owner-only and ignores itself in git; the file is owner-only', () => {
    const dir = tempDir();
    const found = foundFor(dir);
    const file = saveState(found);
    protectStateFile(file);
    expect(readFileSync(join(dir, '.design-harness', 'sign-in', '.gitignore'), 'utf8')).toMatch(/^\*$/m);
    expect(statSync(dirname(file)).mode & 0o777).toBe(0o700);
    expect(statSync(file).mode & 0o777).toBe(0o600);
  });

  test('git does not see a saved state even where the project ignores nothing', () => {
    const repo = makeRepo();
    const file = saveState(foundFor(repo));
    const r = spawnSync('git', ['status', '--porcelain', '--untracked-files=all'], { cwd: repo, encoding: 'utf8' });
    expect(existsSync(file)).toBe(true);
    expect(r.stdout).not.toContain('app.json');
  });
});

describe('paths and URLs', () => {
  test.each([
    ['/login', '/login'],
    ['login/', '/login'],
    ['/login?next=/x', '/login'],
    ['/', '/'],
  ])('normalisePath(%j) is %j', (input, out) => {
    expect(normalisePath(input)).toBe(out);
  });

  test('pathOfUrl reads the path of an absolute URL only', () => {
    expect(pathOfUrl('http://localhost:4321/login/?next=%2Finvoices%2F')).toBe('/login');
    expect(pathOfUrl('https://app.example.com')).toBe('/');
    expect(pathOfUrl('about:blank')).toBeNull();
  });

  test('isSignInUrl: the sign-in path with any query, with or without its trailing slash', () => {
    expect(isSignInUrl('http://localhost:4321/login/?next=%2Finvoices%2F', '/login')).toBe(true);
    expect(isSignInUrl('http://localhost:4321/login', '/login/')).toBe(true);
    expect(isSignInUrl('http://localhost:4321/login-help', '/login')).toBe(false);
    expect(isSignInUrl('http://localhost:4321/invoices/', '/login')).toBe(false);
  });
});

describe('which runs load a sign-in', () => {
  test('a ui surface does, unless --signed-out; a site never does', () => {
    const dir = tempDir();
    expect(loadsSignIn(foundFor(dir))).toBe(true);
    expect(loadsSignIn(foundFor(dir), { signedOut: true })).toBe(false);
    expect(loadsSignIn(foundFor(dir, { kind: 'site', signIn: null }))).toBe(false);
    expect(loadsSignIn(null)).toBe(false);
  });

  test('--signed-out is taken out of the arguments', () => {
    expect(takeSignedOutOption(['--base', 'x', '--signed-out'])).toEqual({ signedOut: true, rest: ['--base', 'x'] });
    expect(takeSignedOutOption(['--base', 'x'])).toEqual({ signedOut: false, rest: ['--base', 'x'] });
  });
});

describe('savedSignIn', () => {
  test('a ui surface with a sign-in page and no saved state stops with exit 3, naming design-harness login', () => {
    const dir = tempDir();
    let err;
    try {
      savedSignIn(foundFor(dir), { base: 'http://localhost:4321' });
    } catch (e) {
      err = e;
    }
    expect(err).toBeInstanceOf(HarnessError);
    expect(err.exitCode).toBe(SIGN_IN_EXIT);
    expect(err.message).toContain('run `design-harness login app`');
    expect(err.message).toContain('tree "main"');
    expect(err.message).toContain(join(dir, '.design-harness', 'sign-in', 'main', 'app.json'));
    expect(err.message).toContain('--signed-out');
  });

  test('none for a site, for --signed-out, and for a ui surface with no sign-in page and nothing saved', () => {
    const dir = tempDir();
    expect(savedSignIn(foundFor(dir, { kind: 'site', signIn: null }))).toBeNull();
    expect(savedSignIn(foundFor(dir), { signedOut: true })).toBeNull();
    expect(savedSignIn(foundFor(dir, { signIn: null }))).toBeNull();
    expect(savedSignIn(null)).toBeNull();
  });

  test('the saved state of this tree, loaded as it is on the same server', () => {
    const dir = tempDir();
    const found = foundFor(dir);
    const file = saveState(found);
    const s = savedSignIn(found, { base: 'http://localhost:4321' });
    expect(s).toMatchObject({ file, loadFile: file, signInPath: '/login', surface: 'app', tree: 'main' });
    s.cleanup();
    expect(existsSync(file)).toBe(true);
  });

  test("another tree's state is not this tree's", () => {
    const dir = tempDir();
    saveState(foundFor(dir, {}, { tree: 'other' }));
    expect(() => savedSignIn(foundFor(dir), { base: 'http://localhost:4321' })).toThrow(/no saved sign-in/);
  });

  test('on a server started on another port, a retargeted copy is loaded and removed after', () => {
    const dir = tempDir();
    const found = foundFor(dir);
    const file = saveState(found);
    const s = savedSignIn(found, { base: 'http://localhost:5999' });
    expect(s.loadFile).not.toBe(file);
    expect(dirname(s.loadFile)).toBe(dirname(file));
    expect(JSON.parse(readFileSync(s.loadFile, 'utf8')).origins[0].origin).toBe('http://localhost:5999');
    expect(statSync(s.loadFile).mode & 0o777).toBe(0o600);
    s.cleanup();
    expect(existsSync(s.loadFile)).toBe(false);
    expect(JSON.parse(readFileSync(file, 'utf8')).origins[0].origin).toBe('http://localhost:4321');
  });

  test('a surface with no sign-in page still loads a state saved with login --path, and cannot tell it expired', () => {
    const dir = tempDir();
    const found = foundFor(dir, { signIn: null });
    saveState(found);
    const s = savedSignIn(found, { base: 'http://localhost:4321' });
    expect(s.signInPath).toBeNull();
    expect(wrapForSignIn(s, 'async (page) => 1', [])).toBe('async (page) => 1');
  });

  test('an unreadable state file stops with exit 3 too', () => {
    const dir = tempDir();
    const found = foundFor(dir);
    const file = saveState(found);
    writeFileSync(file, '{');
    expect(() => savedSignIn(found)).toThrow(/cannot be read/);
  });
});

describe('retargetState', () => {
  test("moves the same host's local storage to the run's port", () => {
    const { state, changed } = retargetState(STATE, 'http://localhost:6000/');
    expect(changed).toBe(true);
    expect(state.origins[0].origin).toBe('http://localhost:6000');
    expect(state.cookies).toBe(STATE.cookies);
  });

  test('leaves it where it is already the origin, or where the host differs', () => {
    expect(retargetState(STATE, 'http://localhost:4321').changed).toBe(false);
    expect(retargetState(STATE, 'http://app.localhost:4321').changed).toBe(false);
    expect(retargetState(STATE, 'https://localhost:6000').changed).toBe(false);
    expect(retargetState({ cookies: [] }, 'http://localhost:1').changed).toBe(false);
  });
});

/** A page object enough for the wrapper: navigation listeners and a main frame. */
function fakePage() {
  const main = { url: () => 'about:blank' };
  const listeners = new Set();
  return {
    mainFrame: () => main,
    on: (event, fn) => event === 'framenavigated' && listeners.add(fn),
    off: (event, fn) => listeners.delete(fn),
    /** The main frame navigates to `url`; with `subframe`, another frame does. */
    navigate(url, subframe) {
      if (subframe) {
        for (const fn of listeners) fn({ url: () => url });
        return;
      }
      main.url = () => url;
      for (const fn of listeners) fn(main);
    },
    listeners,
  };
}

function compile(code) {
  // eslint-disable-next-line no-new-func
  return new Function(`return (${code});`)();
}

describe('wrapSignedInCode', () => {
  test('returns the run\'s own result when no page lands on the sign-in page', async () => {
    const page = fakePage();
    const code = wrapSignedInCode("async (page) => { page.navigate('http://localhost:4321/invoices/'); return 'captured'; }", { signInPath: '/login' });
    expect(await compile(code)(page)).toBe('captured');
    expect(page.listeners.size).toBe(0);
  });

  test('a page that lands on the sign-in page ends the run with the marked landing, even when a step then fails', async () => {
    const page = fakePage();
    const code = wrapSignedInCode(
      "async (page) => { page.navigate('http://localhost:4321/invoices/'); page.navigate('http://localhost:4321/login/?next=%2Finvoices%2F'); throw new Error('no button Edit'); }",
      { signInPath: '/login' },
    );
    const out = await compile(code)(page);
    expect(out.startsWith(SIGNED_OUT_START)).toBe(true);
    expect(out.endsWith(SIGNED_OUT_END)).toBe(true);
    expect(signedOutLandings(out)).toEqual(['http://localhost:4321/login/?next=%2Finvoices%2F']);
  });

  test("a frame's navigation is not the page's; a run's own failure still fails", async () => {
    const page = fakePage();
    const code = wrapSignedInCode("async (page) => { page.navigate('http://x/login', {}); throw new Error('boom'); }", { signInPath: '/login' });
    await expect(compile(code)(page)).rejects.toThrow('boom');
  });

  test('unwrapped where the run opens the sign-in page itself, or no sign-in page is known', () => {
    const code = 'async (page) => 1';
    expect(wrapSignedInCode(code, { signInPath: '/login', allowSignInPage: true })).toBe(code);
    expect(wrapSignedInCode(code, { signInPath: null })).toBe(code);
    const signIn = { signInPath: '/login' };
    expect(wrapForSignIn(signIn, code, ['http://h/login/'])).toBe(code);
    expect(wrapForSignIn(signIn, code, ['http://h/invoices/'])).not.toBe(code);
    expect(wrapForSignIn(null, code, [])).toBe(code);
  });

  test('wraps each browser tool\'s code form and stays valid JavaScript', () => {
    for (const code of ['async page => {\n  return 1;\n}', 'async (page) => {\n  return 1;\n}\n']) {
      expect(() => compile(wrapSignedInCode(code, { signInPath: '/login' }))).not.toThrow();
    }
  });
});

describe('reading the result and stopping', () => {
  const marked = `${SIGNED_OUT_START}${JSON.stringify({ landed: ['http://h/login'] })}${SIGNED_OUT_END}`;

  test('signedOutLandings reads the JSON-encoded string under ### Result, or the raw text', () => {
    expect(signedOutLandings(`### Result\n${JSON.stringify(marked)}\n### Ran Playwright code\n`)).toEqual(['http://h/login']);
    expect(signedOutLandings(marked)).toEqual(['http://h/login']);
    expect(signedOutLandings('### Result\n"[]"\n')).toBeNull();
  });

  test('checkSignedIn throws the expired message (exit 3) naming design-harness login', () => {
    const signIn = { signInPath: '/login', surface: 'app', tree: 'main', file: '/p/.design-harness/sign-in/main/app.json' };
    expect(() => checkSignedIn(signIn, '### Result\n"done"\n')).not.toThrow();
    expect(() => checkSignedIn(null, marked)).not.toThrow();
    let err;
    try {
      checkSignedIn(signIn, marked);
    } catch (e) {
      err = e;
    }
    expect(err.exitCode).toBe(SIGN_IN_EXIT);
    expect(err.message).toMatch(/saved sign-in of surface "app" has expired.*went to http:\/\/h\/login.*run `design-harness login app`/);
  });

  test("an expired run's files go before it stops: they show the sign-in page under the pages' names", () => {
    const dir = tempDir();
    const shot = join(dir, 'invoices-1440-first.png');
    const kept = join(dir, 'pricing-1440-first.png');
    writeFileSync(shot, 'png');
    writeFileSync(kept, 'png');
    const signIn = { signInPath: '/login', surface: 'app', tree: 'main', file: '/s' };
    expect(() => checkSignedIn(signIn, '### Result\n"ok"\n', [shot])).not.toThrow();
    expect(existsSync(shot)).toBe(true);
    expect(() => checkSignedIn(signIn, marked, [shot, join(dir, 'never-written.png')])).toThrow(/has expired/);
    expect(existsSync(shot)).toBe(false);
    expect(existsSync(kept)).toBe(true);
  });

  test('loadSignIn runs state-load with the file to load, then cleans up; a refusal is an error', async () => {
    const calls = [];
    let cleaned = 0;
    const signIn = { file: '/s/app.json', loadFile: '/s/.app.load.json', cleanup: () => (cleaned += 1) };
    await loadSignIn((session, args) => (calls.push([session, ...args]), { status: 0, stdout: '### Result\nStorage state restored' }), 'x', signIn);
    expect(calls).toEqual([['x', 'state-load', '/s/.app.load.json']]);
    expect(cleaned).toBe(1);
    await expect(loadSignIn(async () => ({ status: 1, stdout: '', stderr: 'no file' }), 'x', signIn)).rejects.toThrow(/state-load \/s\/app.json failed/);
    expect(cleaned).toBe(2);
    await loadSignIn(() => {
      throw new Error('never called');
    }, 'x', null);
  });
});

describe('the browser tools, run for a ui surface with no saved sign-in', () => {
  const repo = makeRepo({ fixture: true });
  mkdirSync(join(repo, 'out'));
  writeFileSync(join(repo, 'tasks.json'), '[{ "name": "t1", "task": "Find last month\'s invoice." }]');
  writeFileSync(join(repo, 'reader.md'), 'You are a translator who has just started using this app.');
  test.each([
    ['app-shots', ['--base', 'http://localhost:9', '--out', 'out', '--routes', '/invoices']],
    ['measure', ['--base', 'http://localhost:9', '--pages', '/invoices', '--overflow']],
    ['detect-overlay', ['--base', 'http://localhost:9', '--pages', '/invoices', '--out', 'out']],
    ['mock-shots', ['out', '--base', 'http://localhost:9', '--pages', '/invoices']],
    ['find-path', ['--base', 'http://localhost:9', '--tasks', 'tasks.json', '--reader', 'reader.md', '--out', 'out']],
  ])('%s stops with exit 3 before opening a browser, naming design-harness login app', (tool, args) => {
    const r = spawnSync(BIN, [tool, '--surface', 'app', ...args], { cwd: repo, encoding: 'utf8' });
    expect(r.status, r.stderr).toBe(SIGN_IN_EXIT);
    expect(r.stderr).toContain(`${tool}: surface "app" signs in at /login and has no saved sign-in — run \`design-harness login app\``);
  });
});
