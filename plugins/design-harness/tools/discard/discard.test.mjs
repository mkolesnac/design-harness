import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

import { afterAll, describe, expect, test } from 'vitest';

import { BIN, addWorktree, cleanup, git, makeRepo } from '../../tests/helpers.mjs';
import { backCommand, formatDiscard, isHosting, parseArgs, sharedWith, shownPictures, siteFiles, wayBack } from './discardLib.mjs';

afterAll(cleanup);

const IDENTITY = { GIT_AUTHOR_NAME: 'Test', GIT_AUTHOR_EMAIL: 'test@example.com', GIT_COMMITTER_NAME: 'Test', GIT_COMMITTER_EMAIL: 'test@example.com' };

function discard(cwd, ...args) {
  const r = spawnSync(process.execPath, [BIN, 'discard', ...args], { cwd, encoding: 'utf8', env: { ...process.env, ...IDENTITY } });
  return { code: r.status, out: r.stdout, err: r.stderr, json: () => JSON.parse(r.stdout) };
}

function write(dir, files) {
  for (const [path, text] of Object.entries(files)) {
    mkdirSync(dirname(join(dir, path)), { recursive: true });
    writeFileSync(join(dir, path), text);
  }
}

function commit(dir, files) {
  write(dir, files);
  git(['add', '-A'], dir);
  git(['commit', '-q', '-m', 'files'], dir);
}

describe('parseArgs', () => {
  test('takes a site, by its folder where given, or the README', () => {
    expect(parseArgs(['site'])).toEqual({ what: 'site', folder: null, dryRun: false, json: false });
    expect(parseArgs(['site', './website/', '--dry-run', '--json'])).toEqual({ what: 'site', folder: 'website', dryRun: true, json: true });
    expect(parseArgs(['site', '.']).folder).toBe('.');
    expect(parseArgs(['readme']).what).toBe('readme');
  });

  test.each([[[], 'say what goes'], [['app'], 'neither'], [['site', '../other'], 'not a folder of the project'], [['site', '--force'], 'unknown option'], [['site', 'a', 'b'], 'unexpected argument']])('%j is refused', (argv, message) => {
    expect(parseArgs(argv).error).toContain(message);
  });
});

describe('what goes and what stays', () => {
  test('a site in a folder of its own goes whole, but what publishes it and what git ignores there', () => {
    const files = ['site/src/pages/index.astro', 'site/package.json', 'site/CLAUDE.md', 'site/netlify.toml', 'site/public/CNAME', 'site/public/.well-known/security.txt', 'site/.gitignore', 'site/.env.example', 'app/main.js', 'sites/x.md'];
    expect(siteFiles({ files, root: 'site' })).toEqual({
      goes: ['site/src/pages/index.astro', 'site/package.json', 'site/CLAUDE.md'],
      stays: ['site/netlify.toml', 'site/public/CNAME', 'site/public/.well-known/security.txt', 'site/.gitignore', 'site/.env.example'],
    });
  });

  test("what publishes it from the project's root is named among what stays", () => {
    const files = ['site/a.astro', 'netlify.toml', '.github/workflows/deploy.yml', '.github/CODEOWNERS', '.gitignore', 'app/Dockerfile', 'README.md'];
    expect(siteFiles({ files, root: 'site' }).stays).toEqual(['netlify.toml', '.github/workflows/deploy.yml']);
  });

  test('the way back names the folder, each record outside it, and at the root only what went', () => {
    expect(wayBack({ goes: ['site/a.astro', 'site/b/c.png', 'docs/cal/x.png', 'docs/cal/y.png'], folder: 'site', records: ['docs/cal'] })).toEqual(['docs/cal', 'site']);
    expect(wayBack({ goes: ['src/a.astro', 'src/b.astro', 'package.json'], folder: '.' })).toEqual(['package.json', 'src']);
    expect(wayBack({ goes: ['README.md', 'img/only.png'], folder: 'README.md' })).toEqual(['README.md', 'img/only.png']);
    expect(backCommand('def5678', ['site', "it's here/a b.png"])).toBe("git checkout def5678 -- site 'it'\\''s here/a b.png'");
  });

  test("its records go wherever they are, but those another surface's records hold", () => {
    const files = ['site/a.astro', 'site/facts.md', 'docs/calibration/approved/hero.png', 'docs/facts.md', 'docs/other.md'];
    const { goes, stays } = siteFiles({ files, root: 'site', records: ['docs/calibration', 'docs/facts.md'], othersRecords: ['docs/facts.md', 'site/facts.md'] });
    expect(goes).toEqual(['site/a.astro', 'docs/calibration/approved/hero.png']);
    expect(stays).toEqual(['site/facts.md', 'docs/facts.md']);
  });

  test("at the project's root only what a site is made of goes", () => {
    const files = ['src/pages/index.astro', 'public/robots.txt', 'package.json', 'package-lock.json', 'astro.config.mjs', 'tsconfig.json', 'PRODUCT.md', 'README.md', 'LICENSE', 'CLAUDE.md', 'design-harness.json', '.github/workflows/deploy.yml', 'scripts/release.sh', 'vercel.json', 'server/main.go'];
    const { goes, stays } = siteFiles({ files, root: '.', records: ['PRODUCT.md'] });
    expect(goes).toEqual(['src/pages/index.astro', 'public/robots.txt', 'package.json', 'package-lock.json', 'astro.config.mjs', 'tsconfig.json', 'PRODUCT.md']);
    expect(stays).toEqual(['README.md', 'LICENSE', 'CLAUDE.md', 'design-harness.json', '.github/workflows/deploy.yml', 'scripts/release.sh', 'vercel.json', 'server/main.go']);
  });

  test('a key file and its ignore list are never taken for part of the site', () => {
    for (const f of ['.env', 'site/.env.local', '.gitignore', 'site/Dockerfile', 'fly.toml']) expect(isHosting(f), f).toBe(true);
    for (const f of ['site/src/env.ts', 'site/index.html', 'site/package.json']) expect(isHosting(f), f).toBe(false);
  });

  test('a folder shared with the app or another package is named', () => {
    const surfaces = { web: { kind: 'site', root: '.' }, app: { kind: 'ui', root: 'app' }, readme: { kind: 'readme', root: '.' } };
    expect(sharedWith({ files: [], root: '.', name: 'web', surfaces })).toContain('app is in the project');
    expect(sharedWith({ files: [], root: 'site', name: 'web', surfaces: { web: { kind: 'site', root: 'site' }, app: { kind: 'ui', root: 'site' } } })).toContain('both are in site');
    expect(sharedWith({ files: ['site/package.json', 'site/functions/package.json'], root: 'site', name: null, surfaces: {} })).toContain('site/functions');
    expect(sharedWith({ files: ['site/package.json', 'app/package.json'], root: 'site', name: 'web', surfaces: { web: { kind: 'site', root: 'site' }, app: { kind: 'ui', root: '.' } } })).toBe(null);
  });

  test("the README's own pictures, in Markdown and in HTML, never one on another site", () => {
    const md = '![Hero](docs/hero.png "x")\n<picture><source srcset="./docs/dark.svg 2x"><img src="/docs/light.svg"></picture>\n![b](https://example.com/badge.svg)\n[ref]: img/a%20b.png';
    expect(shownPictures(md).sort()).toEqual(['docs/dark.svg', 'docs/hero.png', 'docs/light.svg', 'img/a b.png']);
  });
});

describe('formatDiscard', () => {
  test('names every page, the rest by folder, and the way back', () => {
    const text = formatDiscard({ what: 'site', folder: 'site', pages: ['site/src/pages/terms.astro'], goes: ['site/src/pages/terms.astro', 'site/package.json'], stays: ['site/CNAME'], commit: 'abc1234', back: 'git checkout def5678 -- site' });
    expect(text).toContain('- site/src/pages/terms.astro');
    expect(text).toContain('- site/src/ (1 file)');
    expect(text).toContain('git checkout def5678 -- site');
  });
});

describe('design-harness discard', () => {
  test('takes the website out in one commit of the worktree; the app, the shared facts and the main tree stay', () => {
    const repo = makeRepo({ fixture: true });
    commit(repo, { 'site/netlify.toml': '[build]\n', 'site/src/pages/terms.astro': 'Terms\n' });
    const dry = discard(repo, 'site', '--dry-run', '--json').json();
    expect(dry).toMatchObject({ surface: 'web', folder: 'site', refused: null });
    expect(dry.pages).toContain('site/src/pages/terms.astro');
    expect(dry.stays).toEqual(expect.arrayContaining(['site/netlify.toml', 'docs/product-facts.md']));
    expect(git(['status', '--porcelain'], repo)).toBe('');

    expect(discard(repo, 'site').code).toBe(4);

    const tree = addWorktree(repo, 'create-site');
    write(tree, { 'notes.txt': 'mine' });
    git(['add', 'notes.txt'], tree);
    const r = discard(tree, 'site', '--json');
    expect(r.err).toBe('');
    expect(r.code).toBe(0);
    expect(existsSync(join(tree, 'site/src'))).toBe(false);
    expect(existsSync(join(tree, 'site/netlify.toml'))).toBe(true);
    expect(existsSync(join(tree, 'docs/product-facts.md'))).toBe(true);
    expect(existsSync(join(tree, 'docs/design/site-calibration'))).toBe(false);
    expect(Object.keys(JSON.parse(readFileSync(join(tree, 'design-harness.json'), 'utf8')).surfaces)).toEqual(['app', 'readme']);
    expect(git(['status', '--porcelain'], tree)).toBe('A  notes.txt');
    expect(git(['log', '-1', '--format=%s'], tree)).toBe('Discard the old website (site)');
    expect(existsSync(join(repo, 'site/src'))).toBe(true);
    expect(r.json().back).toMatch(/^git checkout \w+ -- .*\bsite\b/);
    git(r.json().back.split(' ').slice(1), tree);
    expect(existsSync(join(tree, 'site/src/pages/terms.astro'))).toBe(true);
    expect(existsSync(join(tree, 'docs/design/site-calibration'))).toBe(true);
  }, 30_000);

  test('refuses what is not committed, a new file in its folder too', () => {
    const repo = makeRepo({ fixture: true });
    write(repo, { 'site/src/pages/new.astro': 'x', 'app/new.js': 'x' });
    const r = discard(repo, 'site', '--dry-run', '--json');
    expect(r.code).toBe(3);
    expect(r.json().uncommitted).toEqual(['site/src/pages/new.astro']);
  });

  test('a site the settings do not name goes by its folder; without one it is asked for', () => {
    const repo = makeRepo();
    commit(repo, { 'website/index.html': '<p>', 'website/style.css': '', 'main.go': '' });
    expect(discard(repo, 'site').code).toBe(2);
    const tree = addWorktree(repo, 'create-site');
    expect(discard(tree, 'site', 'website', '--json').json()).toMatchObject({ surface: null, pages: ['website/index.html'] });
    expect(existsSync(join(tree, 'website'))).toBe(false);
    expect(existsSync(join(tree, 'main.go'))).toBe(true);
    expect(discard(tree, 'site', 'website').code).toBe(2);
  });

  test('a site named by its folder goes though the settings are of an earlier version', () => {
    const repo = makeRepo();
    commit(repo, { 'website/index.html': '<p>', 'design-harness.json': '{ "version": 1 }' });
    expect(discard(repo, 'site', '--dry-run').code).toBe(1);
    expect(discard(repo, 'site', 'website', '--dry-run').code).toBe(0);
  });

  test("a site at the project's root that is the only surface takes the settings file, and the way back names it", () => {
    const repo = makeRepo();
    commit(repo, { 'package.json': '{ "name": "wordbill", "dependencies": { "astro": "5" }, "scripts": { "dev": "astro dev" } }', 'astro.config.mjs': 'export default {};\n', 'src/pages/index.astro': '<html lang="en"><p>Hi</p></html>\n', LICENSE: 'MIT\n', 'IDENTITY.md': '# Identity\n', 'PRODUCT.md': '# Product\n' });
    const made = spawnSync(process.execPath, [BIN, 'setup', '--yes'], { cwd: repo, encoding: 'utf8' });
    expect(made.status, made.stderr).toBe(0);
    commit(repo, {});
    const tree = addWorktree(repo, 'create-site');
    const run = discard(tree, 'site', '--json');
    expect(run.err).toBe('');
    const r = run.json();
    expect(r.stays).toEqual(['LICENSE']);
    expect(existsSync(join(tree, 'design-harness.json'))).toBe(false);
    expect(r.back).toMatch(/ -- IDENTITY\.md PRODUCT\.md astro\.config\.mjs package\.json src design-harness\.json$/);
  });

  test('the README goes with its records and the pictures only it shows', () => {
    const repo = makeRepo({ fixture: true });
    commit(repo, { 'README.md': '# Wordbill\n![a](img/only.png)\n![b](img/shared.png)\n', 'img/only.png': 'a', 'img/shared.png': 'b', 'docs/guide.md': '![b](../img/shared.png)' });
    const tree = addWorktree(repo, 'create-readme');
    const r = discard(tree, 'readme', '--json').json();
    expect(r.goes).toEqual(expect.arrayContaining(['README.md', 'img/only.png', 'docs/readme/PRODUCT.md']));
    expect(r.stays).toEqual(['img/shared.png']);
    expect(existsSync(join(tree, 'README.md'))).toBe(false);
    expect(Object.keys(JSON.parse(readFileSync(join(tree, 'design-harness.json'), 'utf8')).surfaces)).toEqual(['web', 'app']);
  });

  test('a commit the project refuses leaves everything as it was', () => {
    const repo = makeRepo({ fixture: true });
    const tree = addWorktree(repo, 'create-site');
    mkdirSync(join(repo, '.git/hooks'), { recursive: true });
    writeFileSync(join(repo, '.git/hooks/pre-commit'), '#!/bin/sh\necho no >&2\nexit 1\n', { mode: 0o755 });
    const r = discard(tree, 'site', '--json');
    expect(r.code).toBe(3);
    expect(r.json().refused).toContain('no');
    expect(git(['status', '--porcelain'], tree)).toBe('');
  });
});
