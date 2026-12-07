/**
 * The login-provider interface: how a browser tool reaches a signed-in route of
 * a product-UI surface. A provider is a module the profile names as
 * `surfaces.<s>.login` (a path relative to the project root). It exports:
 *
 *   loginCode({ base, account, password, workspace })   required
 *       → string (or a promise of one): Playwright lines that open `base`,
 *         sign `account` in and land on the app. They run at the top of the
 *         `async page => { … }` body a tool hands to `playwright-cli run-code`,
 *         so they use `page` and may declare `const`/`let` names of their own
 *         (a tool's own names never start with `login`). `password` and
 *         `workspace` are null when the run did not pass them: the provider
 *         fills its own default password, and decides what a workspace is.
 *         Throw an Error to refuse an argument (a malformed workspace id, …):
 *         the tool prints its message and exits 1.
 *
 *   checkEnv({ cwd, projectRoot })                       optional
 *       → nothing when the provider can run here, or a string (or a list of
 *         strings) naming what is missing (an env file, a key). The tool prints
 *         them and exits 1 before it opens a browser.
 *
 *   afterGotoCode()                                      optional
 *       → Playwright lines run after each route is opened (app-shots), with
 *         `requested` the URL the run asked for and `page` on the URL it landed
 *         on; they throw to fail the run (the app sent the account somewhere
 *         else than asked). They see the names `loginCode` declared.
 *
 * `app-shots`, `measure` and `detect-overlay` load the provider only when
 * `--account` is passed, and fail with a clear message when the surface has no
 * `login` (Rewrite rules → 8: no login, no account flags).
 */
import { existsSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

import { HarnessError, UsageError } from '../errors.mjs';

/**
 * Loads and checks the login provider of a resolved surface (`resolveSurface`'s
 * result). Throws a HarnessError when there is no profile, the surface names no
 * provider, the file is missing or it does not export `loginCode`.
 */
export async function loadLoginProvider(found, { tool = 'this tool' } = {}) {
  if (!found) {
    throw new UsageError(
      `--account signs in through the surface's login provider (surfaces.<s>.login), and there is no design-harness.json here; run ${tool} inside the project, or without --account`,
    );
  }
  const file = found.surface.login;
  if (!file) {
    throw new UsageError(
      `--account: surfaces.${found.name}.login is not set, so this surface has no login provider (pass --surface <a surface with one>, or run without --account)`,
    );
  }
  if (!existsSync(file)) throw new HarnessError(`surfaces.${found.name}.login: ${file} does not exist`);
  let mod;
  try {
    mod = await import(pathToFileURL(file).href);
  } catch (err) {
    throw new HarnessError(`surfaces.${found.name}.login: ${file} could not be loaded: ${err.message}`);
  }
  const problems = providerProblems(mod);
  if (problems.length) {
    throw new HarnessError(`surfaces.${found.name}.login: ${file} is not a login provider:`, { details: problems });
  }
  return { file, surface: found.name, loginCode: mod.loginCode, checkEnv: mod.checkEnv ?? null, afterGotoCode: mod.afterGotoCode ?? null };
}

/** What is wrong with a module as a login provider: [] when nothing. */
export function providerProblems(mod) {
  const problems = [];
  if (typeof mod?.loginCode !== 'function') problems.push('it must export a function loginCode({ base, account, password, workspace })');
  if (mod?.checkEnv !== undefined && typeof mod.checkEnv !== 'function') problems.push('checkEnv, when exported, must be a function');
  if (mod?.afterGotoCode !== undefined && typeof mod.afterGotoCode !== 'function') problems.push('afterGotoCode, when exported, must be a function');
  return problems;
}

/** Runs the provider's checkEnv; throws a HarnessError listing what is missing. */
export async function checkProviderEnv(provider, { cwd, projectRoot }) {
  if (!provider.checkEnv) return;
  const got = await provider.checkEnv({ cwd, projectRoot });
  const problems = (Array.isArray(got) ? got : [got]).filter((p) => typeof p === 'string' && p.trim());
  if (problems.length) {
    throw new HarnessError(`the login provider (${provider.file}) cannot run here:`, { details: problems });
  }
}

/**
 * The provider's sign-in lines (and its after-goto lines, or ''), checked to be
 * a string that parses inside an async function. An Error the provider throws
 * is a UsageError (a refused argument).
 */
export async function providerCode(provider, { base, account, password = null, workspace = null }) {
  let code;
  try {
    code = await provider.loginCode({ base, account, password: password ?? null, workspace: workspace ?? null });
  } catch (err) {
    throw new UsageError(err && err.message ? err.message : String(err));
  }
  if (typeof code !== 'string' || !code.trim()) throw new HarnessError(`the login provider (${provider.file}) returned no code from loginCode()`);
  const afterGoto = provider.afterGotoCode ? await provider.afterGotoCode() : '';
  if (typeof afterGoto !== 'string') throw new HarnessError(`the login provider (${provider.file}): afterGotoCode() must return a string`);
  for (const [what, text] of [['loginCode()', code], ['afterGotoCode()', afterGoto]]) {
    try {
      // eslint-disable-next-line no-new-func
      new Function(`return (async (page, requested) => {\n${text}\n});`);
    } catch (err) {
      throw new HarnessError(`the login provider (${provider.file}): ${what} is not valid JavaScript: ${err.message}`);
    }
  }
  return { code, afterGoto };
}

/**
 * Everything a tool does with `--account`: load the provider of the surface,
 * check its environment, and build its code. Returns `{ code, afterGoto }`, or
 * `{ code: '', afterGoto: '' }` when no account was passed.
 */
export async function signInCode(found, { account, password, workspace, base, cwd, projectRoot, tool }) {
  if (!account) return { code: '', afterGoto: '' };
  const provider = await loadLoginProvider(found, { tool });
  await checkProviderEnv(provider, { cwd, projectRoot: projectRoot ?? found?.config.projectRoot });
  return providerCode(provider, { base, account, password, workspace });
}
