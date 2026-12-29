import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

import { afterAll, describe, expect, test } from 'vitest';

import { main } from '../lib/cli.mjs';
import { loadConfig } from '../lib/config.mjs';
import { SITE_MARK } from '../lib/defaults.mjs';
import { HarnessError } from '../lib/errors.mjs';
import { detectSurfaces, htmlLang, notCarriedOver, parseSetupArgs, recordsLanguage, runSetup, scriptCommand } from '../lib/setup.mjs';
import cs from '../lib/languages/cs.mjs';
import en from '../lib/languages/en.mjs';
import { BIN, cleanup, FIXTURE_PROFILE, makeRepo, PLUGIN_ROOT } from './helpers.mjs';

afterAll(cleanup);

/** Writes `files` (path → text, or an object written as JSON) into `root`. */
function write(root, files) {
  for (const [path, content] of Object.entries(files)) {
    mkdirSync(dirname(join(root, path)), { recursive: true });
    writeFileSync(join(root, path), typeof content === 'string' ? content : JSON.stringify(content, null, 2));
  }
  return root;
}

const ENGLISH = 'Who the product is for, and what it does for them. The user is a translator who bills agencies; it is for them that the app exists, and what they need is a bill sent in a minute.';

/** setup with captured output. */
async function setup(cwd, args) {
  const out = [];
  const io = {
    cwd,
    pluginRoot: PLUGIN_ROOT,
    out: (s) => out.push(s),
    err: (s) => out.push(s),
  };
  let code;
  let error = null;
  try {
    code = await runSetup(args, io);
  } catch (err) {
    if (!(err instanceof HarnessError)) throw err;
    error = err;
    code = err.exitCode;
  }
  return { code, out: out.join('\n'), error, file: existsSync(join(cwd, 'design-harness.json')) ? JSON.parse(readFileSync(join(cwd, 'design-harness.json'), 'utf8')) : null };
}

const singleApp = () =>
  write(makeRepo(), {
    'package.json': { name: 'app', scripts: { dev: 'astro dev', build: 'astro build', test: 'node --test', lint: 'eslint .' }, dependencies: { astro: '^5' } },
    'PRODUCT.md': `# Product\n\n${ENGLISH}\n`,
    'src/layouts/Base.astro': '---\n---\n<html lang="cs-CZ"><body><slot /></body></html>\n',
    'src/pages/index.astro': '<h1>x</h1>\n',
  });

const monorepo = () =>
  write(makeRepo(), {
    'package.json': { name: 'mono', private: true, workspaces: ['packages/*'], devDependencies: { vite: '^7' } },
    'pnpm-lock.yaml': 'lockfileVersion: 9\n',
    'docs/product-facts.md': '# What Wordbill does — the facts\n',
    'packages/web/package.json': { scripts: { dev: 'astro dev', check: 'astro check', build: 'astro build' }, dependencies: { astro: '^5' } },
    'packages/web/CLAUDE.md': `${SITE_MARK}\n# The Wordbill website\n`,
    'packages/web/src/pages/index.astro': '<h1>x</h1>\n',
    'packages/web/src/layouts/Base.astro': '<html lang="en"><slot /></html>\n',
    'packages/app/package.json': { scripts: { dev: 'vite dev', typecheck: 'svelte-check', test: 'vitest run', build: 'vite build' }, devDependencies: { '@sveltejs/kit': '^2', vite: '^7' } },
    'packages/app/PRODUCT.md': '# Product\n\nThe signed-in app for translators: what they see is their invoices and their clients, and what it does is bill.\n',
    'packages/app/DESIGN.md': '# Design\n',
    'packages/app/src/app.html': '<!doctype html><html lang="en"><body>%sveltekit.body%</body></html>\n',
    'packages/app/src/routes/+page.svelte': '<h1>Invoices</h1>\n',
    'packages/app/src/routes/(auth)/sign-in/+page.svelte': '<form></form>\n',
  });

describe('detection', () => {
  test('a single-app repository: one ui surface at the root', async () => {
    const repo = singleApp();
    const { surfaces, websites } = await detectSurfaces(repo);
    expect(websites).toEqual([]);
    expect(surfaces).toHaveLength(1);
    const [app] = surfaces;
    expect(app.name).toBe('app');
    expect(app.settings).toEqual({
      kind: 'ui',
      root: '.',
      records: '.',
      recordPaths: {},
      start: 'npm run dev -- --port {port}',
      url: 'http://localhost:{port}',
      urlCommand: null,
      language: 'cs',
      checks: ['npm run lint', 'npm test', 'npm run build'],
      signIn: null,
    });
    expect(app.from.language).toBe('<html lang="cs"> in src/layouts/Base.astro');
  });

  test('a monorepo with a website and an app: one surface, the app, with its own records, checks and sign-in page', async () => {
    const repo = monorepo();
    const { surfaces, websites } = await detectSurfaces(repo);
    expect(websites).toEqual(['packages/web']);
    expect(surfaces.map((s) => s.name)).toEqual(['app']);
    expect(surfaces[0].settings).toMatchObject({
      kind: 'ui',
      root: 'packages/app',
      records: 'packages/app',
      start: 'pnpm --dir packages/app run dev --port {port}',
      language: 'en',
      checks: ['pnpm --dir packages/app run typecheck', 'pnpm --dir packages/app run test', 'pnpm --dir packages/app run build'],
      signIn: '/sign-in',
    });
    expect(surfaces[0].from.signIn).toBe('the route packages/app/src/routes/(auth)/sign-in');
    expect(surfaces[0].unsure).toEqual([]);
  });

  test("a website is left out by create-site's mark, by the records of an earlier version, and by the settings file that named it", async () => {
    const page = { 'package.json': { scripts: { dev: 'astro dev' }, dependencies: { astro: '^5' } }, 'src/layouts/Base.astro': '<html lang="en"></html>\n' };
    const at = (folder) => Object.fromEntries(Object.entries(page).map(([p, c]) => [`${folder}/${p}`, c]));
    const repo = write(makeRepo(), {
      ...at('site'), 'site/CLAUDE.md': `${SITE_MARK}\n# The site\n`,
      ...at('site-2'), 'site-2/IDENTITY.md': '# The site\'s identity\n',
      ...at('www'),
      ...at('app'), 'app/PRODUCT.md': `# Product\n\n${ENGLISH}\n`,
    });
    const previous = { version: 2, surfaces: { www: { kind: 'site', root: 'www', records: 'www' } } };
    const { surfaces, websites } = await detectSurfaces(repo, { previous });
    expect(surfaces.map((s) => s.name)).toEqual(['app']);
    expect([...websites].sort()).toEqual(['site', 'site-2', 'www']);
    writeFileSync(join(repo, 'design-harness.json'), JSON.stringify(previous));
    const r = await setup(repo, ['--yes']);
    expect(r.code).toBe(0);
    expect(r.out).toMatch(/Left out, .*website/);
    expect(Object.keys(r.file.surfaces)).toEqual(['app']);
  });

  test("a website nothing marks is a surface setup is unsure of", async () => {
    const repo = write(makeRepo(), {
      'www/package.json': { scripts: { dev: 'astro dev' }, dependencies: { astro: '^5' } },
      'www/src/layouts/Base.astro': '<html lang="en"></html>\n',
    });
    const { surfaces } = await detectSurfaces(repo);
    expect(surfaces[0].unsure).toContain('kind');
  });

  test('a repository with records but no framework: a ui surface with no server and no checks, its language read from the records', async () => {
    const repo = write(makeRepo(), {
      'docs/design/PRODUCT.md': `# Product\n\n${ENGLISH.replace('The visitor is', 'The user is').replace(', and what they need is a trial', '')} It is a tool that the team uses with care, and what it shows is the work of the day.\n`,
      'docs/design/DESIGN.md': '# Design\n',
    });
    const { surfaces } = await detectSurfaces(repo);
    expect(surfaces).toHaveLength(1);
    expect(surfaces[0].name).toBe('design');
    expect(surfaces[0].settings).toMatchObject({ kind: 'ui', root: 'docs/design', records: 'docs/design', start: null, checks: [], language: 'en', signIn: null });
    expect(surfaces[0].from.language).toBe('the records read as English (PRODUCT.md, DESIGN.md)');
    expect(surfaces[0].from.start).toMatch(/no dev script/);
  });

  test('records at the root of a one-app repository belong to that app; where they read like a website\'s, setup is unsure', async () => {
    const files = {
      'PRODUCT.md': `# Product\n\n${ENGLISH}\n`,
      'web/package.json': { scripts: { dev: 'next dev' }, dependencies: { next: '15' } },
      'web/app/layout.tsx': 'export default function L({ children }) { return <html lang="en"><body>{children}</body></html>; }\n',
    };
    const { surfaces } = await detectSurfaces(write(makeRepo(), files));
    expect(surfaces).toHaveLength(1);
    expect(surfaces[0].settings).toMatchObject({ root: 'web', records: '.', kind: 'ui', language: 'en' });
    expect(surfaces[0].unsure).not.toContain('kind');
    const marketing = await detectSurfaces(write(makeRepo(), { ...files, 'PRODUCT.md': '# Product\n\nThe visitor comes from a search, and the conversion path is the trial: what the page does is win them.\n' }));
    expect(marketing.surfaces[0].unsure).toContain('kind');
  });

  test('a second product with records of its own inside a surface\'s root, and no framework package, is a surface of its own', async () => {
    const repo = write(makeRepo(), {
      'package.json': { name: 'app', scripts: { dev: 'vite', test: 'vitest run' }, devDependencies: { vite: '^7' } },
      'PRODUCT.md': '# Product\n\nThe signed-in app for translators: what they see is their invoices and their clients, and what it does is bill.\n',
      'DESIGN.md': '# Design\n',
      'index.html': '<!doctype html><html lang="en"><body></body></html>\n',
      'workers/portal/PRODUCT.md': '# Product\n\nThe page each translator publishes for their clients: what they see is the rates and how to send a text, and what it does is answer them.\n',
      'workers/portal/DESIGN.md': '# Design\n',
      'src/components/DESIGN.md': '# Design notes of the components\n',
    });
    const { surfaces } = await detectSurfaces(repo);
    expect(surfaces.map((s) => s.name)).toEqual(['app', 'portal']);
    expect(surfaces[0].settings).toMatchObject({ root: '.', records: '.' });
    expect(surfaces[1].settings).toMatchObject({ kind: 'ui', root: 'workers/portal', records: 'workers/portal', start: null, checks: [] });
  });

  test('a sign-in route only in the code (a client router), and by a language preset\'s words', async () => {
    const repo = write(makeRepo(), {
      'app/package.json': { scripts: { dev: 'vite' }, devDependencies: { vite: '^7' } },
      'app/index.html': '<html lang="en"><body><div id="root"></div></body></html>\n',
      'app/src/main.tsx': "const routes = [{ path: '/', element: <Home /> }, { path: '/log-in', element: <SignIn /> }];\n",
      'app/PRODUCT.md': '# Product\n',
    });
    const { surfaces } = await detectSurfaces(repo);
    expect(surfaces[0].settings.signIn).toBe('/log-in');
    expect(surfaces[0].from.signIn).toBe('the route /log-in in app/src/main.tsx');
    const words = write(makeRepo(), {
      'app/package.json': { scripts: { dev: 'vite' }, devDependencies: { vite: '^7' } },
      'app/src/pages/account/logon.html': '<html lang="en"></html>\n',
    });
    expect((await detectSurfaces(words)).surfaces[0].settings.signIn).toBe('/account/logon');
  });

  test('the fixture project is detected as its settings file says, but for the URL command no detection can know', async () => {
    const repo = makeRepo({ fixture: true });
    const expected = JSON.parse(readFileSync(join(FIXTURE_PROFILE, 'design-harness.json'), 'utf8'));
    const { surfaces, websites } = await detectSurfaces(repo);
    expect(websites).toEqual(['site']);
    expect(surfaces.map((s) => s.name)).toEqual(['app', 'readme']);
    expected.surfaces.app.urlCommand = null;
    expect(surfaces.map((s) => s.settings)).toEqual(Object.values(expected.surfaces));
  });

  test("a README's records are a surface of their own, rooted at the README's folder, never another surface's records", async () => {
    const readmeProduct = `# The README\n\n## Who reads the README\n\n${ENGLISH}\n`;
    // A site at the project root whose only records are the README's: the site keeps none.
    const repo = write(makeRepo(), {
      'package.json': { name: 'site', scripts: { dev: 'astro dev' }, dependencies: { astro: '^5' } },
      'README.md': '# site\n',
      'src/layouts/Base.astro': '<html lang="en"><slot /></html>\n',
      'docs/readme/PRODUCT.md': readmeProduct,
      'docs/readme/DESIGN.md': '# Pictures\n',
      'docs/product-facts.md': '# What it does\n',
    });
    const { surfaces } = await detectSurfaces(repo);
    expect(surfaces.map((s) => [s.name, s.settings.kind, s.settings.root, s.settings.records])).toEqual([
      ['app', 'ui', '.', '.'],
      ['readme', 'readme', '.', 'docs/readme'],
    ]);
    const readme = surfaces[1];
    // No server, no checks, no sign-in; the language from the records; only its own kind's records looked for.
    expect(readme.settings).toMatchObject({ start: null, urlCommand: null, checks: [], signIn: null, language: 'en', recordPaths: {} });
    expect(readme.unsure).toEqual([]);
    expect(readme.from.kind).toMatch(/Who reads the README/);

    // A README in a package's folder roots its surface there; a second setup keeps the
    // name the current file gives a README's records, and the file's order.
    write(repo, { 'packages/lib/README.md': '# lib\n', 'packages/lib/docs/readme/PRODUCT.md': readmeProduct });
    const second = await detectSurfaces(repo, { previous: { version: 2, surfaces: { guide: { ...readme.settings } } } });
    expect(second.surfaces.map((s) => [s.name, s.settings.root, s.settings.records])).toEqual([
      ['guide', '.', 'docs/readme'],
      ['app', '.', '.'],
      ['readme', 'packages/lib', 'packages/lib/docs/readme'],
    ]);
  });

  test('pure helpers: the html lang, the records language, the package manager commands, the arguments', () => {
    expect(htmlLang('<!doctype html><html class="x" lang="en-GB">')).toBe('en');
    expect(htmlLang('<html lang={lang}>')).toBeNull();
    expect(htmlLang("export default { app: { head: { htmlAttrs: { lang: 'de' } } } }")).toBe('de');
    expect(recordsLanguage(ENGLISH, [cs, en])).toMatchObject({ code: 'en' });
    expect(recordsLanguage('Short.', [cs, en])).toBeNull();
    expect(scriptCommand('npm', 'site', 'test')).toBe('npm --prefix site test');
    expect(scriptCommand('npm', 'site', 'dev', '--port {port}')).toBe('npm --prefix site run dev -- --port {port}');
    expect(scriptCommand('yarn', 'site', 'build')).toBe('yarn --cwd site build');
    expect(scriptCommand('bun', '.', 'check')).toBe('bun run check');
    expect(parseSetupArgs(['--yes', '--set', 'web.kind=ui', '--drop=app', '--surface', 'web'])).toMatchObject({
      yes: true,
      surface: 'web',
      drop: ['app'],
      set: [{ surface: 'web', key: 'kind', value: 'ui' }],
    });
    expect(() => parseSetupArgs(['--set', 'kind=ui'])).toThrow(/<surface>\.<key>=<value>/);
    expect(() => parseSetupArgs(['--frobnicate'])).toThrow(/unknown argument/);
  });
});

describe('setup writes the settings file', () => {
  test('--yes takes the detection, writes the file, prints it, and the file loads', async () => {
    const repo = monorepo();
    const r = await setup(repo, ['--yes']);
    expect(r.code).toBe(0);
    expect(r.out).toContain('Left out, a website, which needs no settings: packages/web');
    expect(r.out).toContain('Surface "app":');
    expect(r.out).toContain(`Wrote ${join(repo, 'design-harness.json')}:`);
    expect(r.out).toContain('"version": 2');
    expect(Object.keys(r.file.surfaces)).toEqual(['app']);
    const { config } = await loadConfig({ cwd: repo, runUrl: false });
    expect(config.surfaces.app.signIn).toBe('/sign-in');
  });

  test('the folders runs write into a tree are ignored through the clone\'s own exclude file, once', async () => {
    const repo = singleApp();
    writeFileSync(join(repo, '.gitignore'), '.design-harness/\n');
    const first = await setup(repo, ['--yes']);
    expect(first.out).toContain('git now ignores .playwright-cli/, .claude/worktrees/');
    const exclude = readFileSync(join(repo, '.git', 'info', 'exclude'), 'utf8');
    expect(exclude).toContain('.playwright-cli/\n.claude/worktrees/\n');
    expect(exclude).not.toContain('.impeccable/');
    expect(exclude).not.toContain('.design-harness/');
    const again = await setup(repo, ['--yes']);
    expect(again.out).not.toContain('git now ignores');
    expect(readFileSync(join(repo, '.git', 'info', 'exclude'), 'utf8')).toBe(exclude);
    const dry = await setup(singleApp(), ['--dry-run', '--json']);
    expect(JSON.parse(dry.out).excluded).toEqual([]);
  });

  test('--dry-run writes nothing; --json prints the detection as JSON', async () => {
    const repo = singleApp();
    const dry = await setup(repo, ['--dry-run']);
    expect(dry.code).toBe(0);
    expect(dry.file).toBeNull();
    expect(dry.out).toContain('--dry-run: nothing written');
    const json = await setup(repo, ['--dry-run', '--json']);
    const parsed = JSON.parse(json.out);
    expect(parsed).toMatchObject({ previous: 'none', written: false, surfaces: { app: { settings: { kind: 'ui' } } }, websites: [], file: { version: 2 } });
  });

  test('unsure: only what the detection could not settle — the kind without records, a language nothing states, a sign-in page no route names, a missing dev script', async () => {
    const settled = JSON.parse((await setup(monorepo(), ['--dry-run', '--json'])).out);
    expect(settled.surfaces.app.unsure).toEqual([]);
    expect(settled.surfaces.app.problems).toEqual([]);
    expect(settled.websites).toEqual(['packages/web']);
    const bare = write(makeRepo(), {
      'app/package.json': { scripts: { build: 'vite build' }, devDependencies: { vite: '^7' } },
      'app/src/main.js': 'export {}\n',
    });
    const dry = await setup(bare, ['--dry-run', '--json']);
    const app = JSON.parse(dry.out).surfaces.app;
    expect(app.unsure).toEqual(['kind', 'language', 'signIn', 'start']);
    expect(app.problems[0]).toMatch(/^surfaces\.app\.language: not detected/);
    const text = await setup(bare, ['--dry-run']);
    expect(text.out).toMatch(/kind {8}ui .* — unsure: read the code, else ask the owner/);
    expect(text.out).toContain('to correct: surfaces.app.language: not detected');
    const answered = await setup(bare, ['--yes', '--set', 'app.kind=ui', '--set', 'app.language=en', '--set', 'app.signIn=null', '--set', 'app.start=npm --prefix app run preview -- --port {port}']);
    expect(answered.code).toBe(0);
    expect(answered.out).not.toContain('unsure');
    const again = JSON.parse((await setup(bare, ['--dry-run', '--json'])).out);
    expect(again.surfaces.app.unsure).toEqual([]);
  });

  test('a correction that does not hold is refused and names the key; an unknown key is a usage error', async () => {
    const repo = singleApp();
    const r = await setup(repo, ['--yes', '--set', 'app.language=xx']);
    expect(r.code).toBe(1);
    expect(r.error.details[0]).toBe('surfaces.app.language: no language preset "xx" (known: cs, en)');
    expect(r.file).toBeNull();
    await expect(runSetup(['--yes', '--set', 'app.colour=red'], { cwd: repo, out: () => {}, pluginRoot: PLUGIN_ROOT })).rejects.toThrow(/"colour" is no key of a surface/);
  });

  test('a language that cannot be detected: --yes refuses and writes nothing; --set supplies it', async () => {
    const repo = write(makeRepo(), {
      'app/package.json': { scripts: { dev: 'astro dev' }, dependencies: { astro: '^5' } },
      'app/DESIGN.md': '# Design\n',
    });
    const r = await setup(repo, ['--yes']);
    expect(r.code).toBe(1);
    expect(r.error.message).toMatch(/surface "app" cannot be written as detected; nothing was written/);
    expect(r.error.details[0]).toMatch(/^surfaces\.app\.language: not detected — answer language=<code> \(known: cs, en\)/);
    expect(r.file).toBeNull();
    const fixed = await setup(repo, ['--yes', '--set', 'app.language=en']);
    expect(fixed.code).toBe(0);
    expect(fixed.file.surfaces.app.language).toBe('en');
    expect(fixed.out).toMatch(/language {4}en {3}\(set on the command line\)/);
  });

  test('neither or both of --yes and --dry-run is a usage error: setup asks no one; nothing found is an error', async () => {
    const repo = singleApp();
    await expect(runSetup([], { cwd: repo, out: () => {}, pluginRoot: PLUGIN_ROOT })).rejects.toThrow(/takes one of --dry-run .* and --yes .*; it asks no one/);
    await expect(runSetup(['--yes', '--dry-run'], { cwd: repo, out: () => {}, pluginRoot: PLUGIN_ROOT })).rejects.toThrow(/takes one of/);
    const empty = await setup(makeRepo(), ['--yes']);
    expect(empty.code).toBe(1);
    expect(empty.error.message).toMatch(/no surface found .*no package\.json with a web framework .* and no folder holding PRODUCT\.md or DESIGN\.md/);
  });

  test('a second run keeps what the owner corrected and still holds; --surface redoes one surface and keeps the others', async () => {
    const repo = write(monorepo(), {
      'packages/admin/package.json': { scripts: { dev: 'vite', build: 'vite build' }, devDependencies: { vite: '^7' } },
      'packages/admin/PRODUCT.md': `# Product\n\n${ENGLISH}\n`,
      'packages/admin/index.html': '<html lang="en"></html>\n',
    });
    await setup(repo, ['--yes', '--set', 'app.checks=["pnpm --dir packages/app run build"]', '--set', 'app.urlCommand=node scripts/url.mjs {tree}']);
    const again = await setup(repo, ['--yes']);
    expect(again.file.surfaces.app.checks).toEqual(['pnpm --dir packages/app run build']);
    expect(again.file.surfaces.app.urlCommand).toBe('node scripts/url.mjs {tree}');
    expect(again.out).toMatch(/checks .* \(kept from the current file \(detected: \["pnpm --dir packages\/app run typecheck",/);
    const one = await setup(repo, ['--yes', '--surface', 'admin', '--set', 'admin.language=cs']);
    expect(one.file.surfaces.app).toEqual(again.file.surfaces.app);
    expect(one.file.surfaces.admin.language).toBe('cs');
    expect((await setup(repo, ['--yes', '--surface', 'blog'])).error.message).toMatch(/--surface blog: no such surface detected \(detected: /);
  });

  test('a version-1 file: refused by the loader, replaced by setup, kept in the state folder, what it held listed with where it goes', async () => {
    const repo = write(makeRepo(), {
      'app/package.json': { scripts: { dev: 'vite', build: 'vite build' }, devDependencies: { vite: '^7' } },
      'app/PRODUCT.md': `# Product\n\n${ENGLISH}\n`,
      'app/index.html': '<html lang="en"></html>\n',
      'site/package.json': { scripts: { dev: 'astro dev' }, dependencies: { astro: '^5' } },
      'design-harness.json': {
        language: 'en',
        market: 'us',
        copy: { examplesDir: 'docs/design/copy-examples', model: 'm', modes: { site: {}, replies: { rulesFile: 'r.md' } } },
        surfaces: {
          marketing: { kind: 'marketing-site', root: 'site' },
          product: {
            kind: 'product-ui',
            root: 'app',
            devServer: { start: 'x', url: 'y', urlCommand: 'node url.mjs {tree}' },
            viewports: { owner: ['2560x1440'] },
            canvasHex: '#fbfaf7',
          },
        },
        hooks: { isolation: 'worktree', landing: '/land', plan: ['/plan', '/build'] },
      },
    });
    await expect(loadConfig({ cwd: repo })).rejects.toThrow(/is a version-1 settings file .*: write it again as docs\/settings\.md → „Writing the settings" says \(setup replaces it\)/);
    const before = readFileSync(join(repo, 'design-harness.json'), 'utf8');
    const r = await setup(repo, ['--yes', '--set', 'product.signIn=null']);
    expect(r.error?.details ?? r.error).toBeNull();
    expect(r.code).toBe(0);
    expect(r.out).toContain('is version 1 (design-harness 1.x): it is replaced.');
    expect(r.file.surfaces).toEqual({
      product: {
        kind: 'ui',
        root: 'app',
        records: 'app',
        recordPaths: {},
        start: 'npm --prefix app run dev -- --port {port}',
        url: 'http://localhost:{port}',
        urlCommand: 'node url.mjs {tree}',
        language: 'en',
        checks: ['npm --prefix app run build'],
        signIn: null,
      },
    });
    const kept = join(repo, '.design-harness', 'design-harness.v1.json');
    expect(readFileSync(kept, 'utf8')).toBe(before);
    expect(r.out).toContain(`The version-1 file is kept as ${kept}.`);
    for (const line of [
      'surfaces.marketing',
      'surfaces.product.viewports.owner (2560x1440) → dropped',
      'surfaces.product.canvasHex (#fbfaf7) → DESIGN.md',
      'hooks.landing ("/land") → dropped',
      'hooks.plan (["/plan","/build"]) → dropped',
      'copy.modes.replies → dropped',
    ]) {
      expect(r.out).toContain(line);
    }
    expect(r.out).not.toContain('hooks.isolation');
    await expect(loadConfig({ cwd: repo, runUrl: false })).resolves.toBeTruthy();
  });

  test('notCarriedOver says nothing of a version-2 file or nothing', () => {
    expect(notCarriedOver(null)).toEqual([]);
    expect(notCarriedOver({ hooks: { isolation: 'worktree', landing: null } })).toEqual([]);
  });
});

describe('the dispatcher', () => {
  test('setup --help prints its usage; help lists setup', async () => {
    const r = spawnSync(BIN, ['setup', '--help'], { encoding: 'utf8' });
    expect(r.status).toBe(0);
    expect(r.stdout).toMatch(/^setup — detects the project's surfaces and writes design-harness\.json/);
    expect(r.stdout).toContain('design-harness setup (--dry-run | --yes) [--surface <name>] [--json]');
    const help = spawnSync(BIN, ['help'], { encoding: 'utf8' });
    expect(help.stdout).toContain('  setup (--dry-run | --yes) [--surface <name>]');
  });

  test('setup alone exits 2, even on a terminal; with --yes it writes; a wrong flag exits 2', async () => {
    const repo = singleApp();
    const alone = spawnSync(BIN, ['setup'], { cwd: repo, encoding: 'utf8', stdio: ['pipe', 'pipe', 'pipe'] });
    expect(alone.status).toBe(2);
    expect(alone.stderr).toMatch(/design-harness: setup takes one of --dry-run/);
    const out = [];
    const code = await main(['setup', '--yes'], { pluginRoot: PLUGIN_ROOT, cwd: repo, out: (s) => out.push(s), err: (s) => out.push(s) });
    expect(code).toBe(0);
    expect(JSON.parse(readFileSync(join(repo, 'design-harness.json'), 'utf8')).version).toBe(2);
    expect(await main(['setup', '--bogus'], { pluginRoot: PLUGIN_ROOT, cwd: repo, out: () => {}, err: () => {} })).toBe(2);
  });
});
