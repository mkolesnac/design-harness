import { copyFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

import { afterAll, describe, expect, test } from 'vitest';

import { cleanup, makeRepo, PLUGIN_ROOT } from '../../tests/helpers.mjs';
import { HarnessError, UsageError } from '../errors.mjs';
import { checkProviderEnv, loadLoginProvider, providerCode, providerProblems, signInCode } from './login.mjs';
import { resolveSurface } from './surface.mjs';

afterAll(cleanup);

/**
 * The fixture project's app surface with a login module: the fixture provider
 * (tests/fixtures/login-provider.mjs), or `source`. The version-2 settings file names
 * no login module, so the module is put on the resolved surface here, as the
 * login provider's callers find it.
 */
async function appSurface(source) {
  const repo = makeRepo({ fixture: true });
  const file = join(repo, 'app', 'login.mjs');
  if (source !== undefined) writeFileSync(file, source);
  else copyFileSync(join(PLUGIN_ROOT, 'tests', 'fixtures', 'login-provider.mjs'), file);
  const found = await resolveSurface({ cwd: repo, surface: 'app' });
  found.surface.login = file;
  return { repo, found };
}

describe('loadLoginProvider', () => {
  test("loads the surface's provider: loginCode, and the optional checkEnv and afterGotoCode", async () => {
    const { repo, found } = await appSurface();
    const p = await loadLoginProvider(found);
    expect(p.file).toBe(join(repo, 'app', 'login.mjs'));
    expect(p.surface).toBe('app');
    expect(typeof p.loginCode).toBe('function');
    expect(typeof p.checkEnv).toBe('function');
    expect(typeof p.afterGotoCode).toBe('function');
  });

  test('without a profile, --account is refused with what to do', async () => {
    await expect(loadLoginProvider(null, { tool: 'app-shots' })).rejects.toThrow(UsageError);
    await expect(loadLoginProvider(null, { tool: 'app-shots' })).rejects.toThrow(/run app-shots inside the project, or without --account/);
  });

  test('a surface with no login refuses --account, naming the key', async () => {
    const repo = makeRepo({ fixture: true });
    const web = await resolveSurface({ cwd: repo, surface: 'web' });
    await expect(loadLoginProvider(web)).rejects.toThrow(/surfaces\.web\.login is not set, so this surface has no login provider/);
  });

  test('a module that is not a provider is named with what it lacks', async () => {
    const { found } = await appSurface('export function login() { return {}; }\nexport const checkEnv = 3;\n');
    const err = await loadLoginProvider(found).catch((e) => e);
    expect(err).toBeInstanceOf(HarnessError);
    expect(err.message).toMatch(/is not a login provider/);
    expect(err.details).toEqual(['it must export a function loginCode({ base, account, password, workspace })', 'checkEnv, when exported, must be a function']);
  });

  test('a module that does not load is named with the reason', async () => {
    const { found } = await appSurface('export function loginCode( {\n');
    await expect(loadLoginProvider(found)).rejects.toThrow(/could not be loaded/);
  });

  test('providerProblems accepts the minimal provider', () => {
    expect(providerProblems({ loginCode: () => '' })).toEqual([]);
    expect(providerProblems({})).toHaveLength(1);
  });
});

describe('checkProviderEnv', () => {
  test('nothing returned is fine; a string or a list of strings is a HarnessError listing them', async () => {
    const base = { file: '/p/login.mjs' };
    await expect(checkProviderEnv({ ...base, checkEnv: null }, {})).resolves.toBeUndefined();
    await expect(checkProviderEnv({ ...base, checkEnv: () => [] }, {})).resolves.toBeUndefined();
    const err = await checkProviderEnv({ ...base, checkEnv: ({ cwd }) => [`no .env in ${cwd}`, 'no API key'] }, { cwd: '/w' }).catch((e) => e);
    expect(err).toBeInstanceOf(HarnessError);
    expect(err.message).toMatch(/cannot run here/);
    expect(err.details).toEqual(['no .env in /w', 'no API key']);
    await expect(checkProviderEnv({ ...base, checkEnv: () => 'missing key' }, {})).rejects.toThrow(HarnessError);
  });
});

describe('providerCode and signInCode', () => {
  test("the fixture provider's code signs in, fills its own default password, and parses", async () => {
    const { found } = await appSurface();
    const p = await loadLoginProvider(found);
    const { code, afterGoto } = await providerCode(p, { base: 'http://h', account: 'demo@wordbill.example' });
    expect(code).toContain('"password":"demo-password"');
    expect(code).toContain("name: 'Sign in'");
    expect(afterGoto).toContain('the session was lost');
    const withPw = await providerCode(p, { base: 'http://h', account: 'a', password: 'pw', workspace: 'studio-2' });
    expect(withPw.code).toContain('"password":"pw"');
    expect(withPw.code).toContain('"workspace":"studio-2"');
  });

  test("an argument the provider refuses is a usage error with the provider's message", async () => {
    const { found } = await appSurface();
    const p = await loadLoginProvider(found);
    await expect(providerCode(p, { base: 'http://h', account: 'a', workspace: 'Not A Slug' })).rejects.toThrow(UsageError);
    await expect(providerCode(p, { base: 'http://h', account: 'a', workspace: 'Not A Slug' })).rejects.toThrow(/workspace slug/);
  });

  test('code that is empty, not a string or not JavaScript is refused', async () => {
    const p = (loginCode, afterGotoCode = null) => ({ file: '/p/login.mjs', loginCode, afterGotoCode });
    await expect(providerCode(p(() => ''), { base: 'b', account: 'a' })).rejects.toThrow(/returned no code/);
    await expect(providerCode(p(() => 'await page.goto(('), { base: 'b', account: 'a' })).rejects.toThrow(/loginCode\(\) is not valid JavaScript/);
    await expect(providerCode(p(() => 'await page.goto("x");', () => 42), { base: 'b', account: 'a' })).rejects.toThrow(/must return a string/);
    await expect(providerCode(p(async () => 'await page.goto("x");'), { base: 'b', account: 'a' })).resolves.toEqual({ code: 'await page.goto("x");', afterGoto: '' });
  });

  test('signInCode: nothing without an account; the whole chain with one', async () => {
    expect(await signInCode(null, { account: null })).toEqual({ code: '', afterGoto: '' });
    const { repo, found } = await appSurface();
    const got = await signInCode(found, { account: 'demo@wordbill.example', base: 'http://h', cwd: repo, tool: 'measure' });
    expect(got.code).toContain('demo@wordbill.example');
    await expect(signInCode(null, { account: 'a', tool: 'measure' })).rejects.toThrow(/run measure inside the project/);
  });
});
