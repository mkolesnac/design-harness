// The app's login provider (lib/browser/login.mjs documents the interface):
// signs an account in on the app's own login page and, with a workspace,
// switches to it. Read by app-shots, measure and detect-overlay with --account.

/** The password the app's demo accounts share; --password overrides it. */
const DEMO_PASSWORD = 'demo-password';

export function loginCode({ base, account, password, workspace }) {
  if (workspace !== null && !/^[a-z0-9-]+$/.test(workspace)) throw new Error('--workspace needs a workspace slug (lower-case letters, digits, dashes)');
  const login = { base, account, password: password ?? DEMO_PASSWORD, workspace };
  return [
    `  const login = ${JSON.stringify(login)};`,
    "  await page.goto(login.base + '/login', { waitUntil: 'domcontentloaded' });",
    "  await page.getByLabel('Email', { exact: true }).fill(login.account);",
    "  await page.getByLabel('Password', { exact: true }).fill(login.password);",
    "  await page.getByRole('button', { name: 'Sign in', exact: true }).click();",
    "  await page.waitForURL((url) => !/^\\/login(\\/|$)/.test(url.pathname), { timeout: 20000 });",
    "  if (login.workspace) await page.goto(login.base + '/w/' + login.workspace, { waitUntil: 'domcontentloaded' });",
  ].join('\n');
}

/** Nothing to check: the demo accounts need no environment. */
export function checkEnv() {
  return [];
}

/** A route that lands back on /login means the session was lost. */
export function afterGotoCode() {
  return "    if (/\\/login(\\/|\\?|$)/.test(page.url())) throw new Error(requested + ' opened the login page: the session was lost');";
}
