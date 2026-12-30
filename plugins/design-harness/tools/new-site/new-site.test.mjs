import { spawn, spawnSync } from 'node:child_process';
import { chmodSync, existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { delimiter, join } from 'node:path';

import { afterAll, describe, expect, test } from 'vitest';

import { BIN, PLUGIN_ROOT, addWorktree, cleanup, git, makeRepo, tempDir } from '../../tests/helpers.mjs';
import { fill, freeFolder, parseArgs, starterValues, targetPath, worktreeName } from './newSiteLib.mjs';

afterAll(cleanup);

const START = ['start', 'site', '--product', 'Wordbill', '--language', 'en'];

/** An `npm` that installs an `astro` which serves one line, so no test needs the network; with `broken`, it fails. */
function fakeNpm({ broken = false } = {}) {
  const dir = tempDir('dh-npm-');
  const astro = `#!/usr/bin/env node
require('node:http').createServer((q, r) => r.end('the site')).listen(Number(process.argv[process.argv.indexOf('--port') + 1]), '127.0.0.1');
`;
  const npm = `#!/usr/bin/env node
const { mkdirSync, writeFileSync } = require('node:fs');
if (${broken}) { console.error('npm error network'); process.exit(1); }
const bin = process.argv[process.argv.indexOf('--prefix') + 1] + '/node_modules/.bin';
mkdirSync(bin, { recursive: true });
writeFileSync(bin + '/astro', ${JSON.stringify(astro)}, { mode: 0o755 });
`;
  writeFileSync(join(dir, 'npm'), npm);
  chmodSync(join(dir, 'npm'), 0o755);
  return dir;
}

const env = (npm) => ({
  ...process.env,
  PATH: `${npm}${delimiter}${process.env.PATH}`,
  GIT_AUTHOR_NAME: 'Test', GIT_AUTHOR_EMAIL: 'test@example.com', GIT_COMMITTER_NAME: 'Test', GIT_COMMITTER_EMAIL: 'test@example.com',
});

function run(cwd, args, npm = fakeNpm()) {
  const r = spawnSync(process.execPath, [BIN, 'new-site', ...args], { cwd, encoding: 'utf8', env: env(npm), timeout: 30_000 });
  return { code: r.status, out: r.stdout, err: r.stderr };
}

/** Runs it until it says where the site is served; `stop` ends it as a stopped background command is. */
async function served(cwd, args) {
  const child = spawn(process.execPath, [BIN, 'new-site', ...args], { cwd, env: env(fakeNpm()) });
  const closed = new Promise((ok) => child.on('close', ok));
  let out = '';
  child.stderr.on('data', (d) => (out += d));
  const url = await new Promise((ok, no) => {
    child.stdout.on('data', (d) => {
      out += d;
      const found = /served at (\S+)/.exec(out);
      if (found) ok(found[1]);
    });
    closed.then(() => no(new Error(out)));
  });
  return {
    url,
    out: () => out,
    stop: () => {
      child.kill('SIGTERM');
      return closed;
    },
  };
}

describe('parseArgs', () => {
  test('takes the three commands', () => {
    expect(parseArgs(['name'])).toEqual({ command: 'name' });
    expect(parseArgs(['name', './apps/www/'])).toEqual({ command: 'name', folder: 'apps/www' });
    expect(parseArgs(START)).toEqual({ command: 'start', folder: 'site', product: 'Wordbill', language: 'en' });
    expect(parseArgs(['serve', 'site-2'])).toEqual({ command: 'serve', folder: 'site-2' });
    expect(parseArgs(['serve', 'site', '--port', '4321'])).toEqual({ command: 'serve', folder: 'site', port: 4321 });
  });

  test.each([
    [[], 'say what to do'],
    [['make'], 'unknown command'],
    [['name', '../out'], 'is no folder for a site'],
    [['name', '/abs'], 'is no folder for a site'],
    [['name', '.git'], 'is no folder for a site'],
    [['name', 'my site'], 'is no folder for a site'],
    [['serve'], 'name the folder'],
    [['start', 'site', '--product', 'Wordbill'], '--language is missing'],
    [['start', 'site', '--product', '--language', 'en'], '--product needs a value'],
    [['start', 'site', '--product', 'Wordbill', '--language', 'English'], 'is no language code'],
    [['serve', 'site', '--port', '0'], '--port must be'],
    [['name', '--port', '4321'], 'unknown option'],
    [['name', 'a', 'b'], 'unexpected argument'],
  ])('%j is refused', (argv, message) => {
    expect(parseArgs(argv).error).toContain(message);
  });
});

describe('the names', () => {
  test('the folder wanted where it is free, else the first free of site, site-2 …', () => {
    const taken = (...names) => (f) => names.includes(f);
    expect(freeFolder(undefined, taken())).toBe('site');
    expect(freeFolder('www', taken('site'))).toBe('www');
    expect(freeFolder('www', taken('www', 'site', 'site-2'))).toBe('site-3');
    expect(freeFolder('www', () => true)).toBe(null);
    expect(worktreeName('apps/www')).toBe('create-apps-www');
  });

  test("a package name of the product's name and the folder, in any script", () => {
    expect(starterValues({ folder: 'site-2', product: 'Účtárna Plus', language: 'cs' }).packageName).toBe('uctarna-plus-site-2');
    expect(starterValues({ folder: 'site', product: '請求書', language: 'ja' }).packageName).toBe('site');
  });
});

describe('the starter', () => {
  const root = join(PLUGIN_ROOT, 'setup', 'scaffold');
  const files = readdirSync(root, { recursive: true, withFileTypes: true }).filter((e) => e.isFile()).map((e) => join(e.parentPath, e.name).slice(root.length + 1));

  test('every placeholder it holds is filled, whatever the product is called', () => {
    const values = starterValues({ folder: 'site', product: 'Q&A "Pro" {x} <b> $& it\'s', language: 'en' });
    for (const file of files) expect(fill(readFileSync(join(root, file), 'utf8'), values), file).not.toContain('{{');
    expect(fill(readFileSync(join(root, 'src/pages/index.astro'), 'utf8'), values)).toContain(`const productName = ${JSON.stringify('Q&A "Pro" {x} <b> $& it\'s')};`);
    expect(() => fill('{{unknown}}', values)).toThrow('{{unknown}}');
  });

  test('its gitignore becomes .gitignore', () => {
    expect(files.map(targetPath)).toContain('.gitignore');
    expect(targetPath('src/pages/index.astro')).toBe('src/pages/index.astro');
  });
});

describe('design-harness new-site', () => {
  test('name: a folder, a worktree or a branch of another run, or a line of .gitignore, makes a name taken', () => {
    const repo = makeRepo();
    const head = git(['rev-parse', 'HEAD'], repo);
    expect(run(repo, ['name']).out).toBe(`folder: site\nworktree: create-site\ncommit: ${head}\n`);
    mkdirSync(join(repo, 'site'));
    addWorktree(repo, 'create-site-2');
    git(['branch', 'worktree-create-site-3'], repo);
    mkdirSync(join(repo, '.claude', 'worktrees', 'create-site-4'), { recursive: true });
    expect(run(repo, ['name']).out).toContain('folder: site-5\nworktree: create-site-5\n');
    expect(run(repo, ['name', 'www']).out).toContain('folder: www\n');
    writeFileSync(join(repo, '.gitignore'), '/www/\n');
    expect(run(repo, ['name', 'www']).out).toContain('folder: site-5\n');
    writeFileSync(join(repo, '.gitignore'), '/*\n');
    const none = run(repo, ['name']);
    expect(none.code).toBe(2);
    expect(none.err).toContain('.gitignore');
  });

  test('start: the site is filled in, committed alone and served until it is stopped; serve serves it again', async () => {
    const tree = addWorktree(makeRepo(), 'create-site');
    writeFileSync(join(tree, 'other.txt'), "the owner's");
    git(['add', 'other.txt'], tree);
    const first = await served(tree, START);
    expect(await (await fetch(first.url)).text()).toBe('the site');
    expect(git(['log', '-1', '--format=%s'], tree)).toBe('Add the starter of the Wordbill website');
    const committed = git(['show', '--name-only', '--format=', 'HEAD'], tree).split('\n');
    expect(committed).toContain('site/.gitignore');
    expect(committed.every((f) => f.startsWith('site/') && !f.includes('node_modules'))).toBe(true);
    expect(git(['status', '--porcelain'], tree)).toBe('A  other.txt');
    expect(JSON.parse(readFileSync(join(tree, 'site', 'package.json'), 'utf8')).name).toBe('wordbill-site');
    await first.stop();
    await expect(fetch(first.url)).rejects.toThrow();

    const again = run(tree, START);
    expect(again.code).toBe(3);
    expect(again.err).toContain('is there already');
    const port = new URL(first.url).port;
    const second = await served(tree, ['serve', 'site', '--port', port]);
    expect(second.url).toBe(first.url);
    expect((await fetch(second.url)).ok).toBe(true);
    const third = run(tree, ['serve', 'site', '--port', port]);
    expect(third.code).toBe(2);
    expect(third.err).toContain(`port ${port} is in use`);
    await second.stop();
  });

  test('start: where a step fails, nothing is left of the site', () => {
    const tree = addWorktree(makeRepo(), 'create-site');
    const r = run(tree, START, fakeNpm({ broken: true }));
    expect(r.code).toBe(2);
    expect(r.err).toContain('npm install failed');
    expect(existsSync(join(tree, 'site'))).toBe(false);
    expect(git(['status', '--porcelain'], tree)).toBe('');
  });

  test('start: a project whose hook refuses the message is given another', async () => {
    const repo = makeRepo();
    const tree = addWorktree(repo, 'create-site');
    mkdirSync(join(repo, '.git', 'hooks'), { recursive: true });
    writeFileSync(join(repo, '.git', 'hooks', 'commit-msg'), '#!/bin/sh\ngrep -q "^feat: " "$1" || { echo "feat: only" >&2; exit 1; }\n', { mode: 0o755 });
    const refused = run(tree, START);
    expect(refused.code).toBe(2);
    expect(refused.err).toContain('--message');
    expect(refused.err).toContain('feat: only');
    expect(existsSync(join(tree, 'site'))).toBe(false);
    const site = await served(tree, [...START, '--message', 'feat: add the website']);
    await site.stop();
    expect(git(['log', '-1', '--format=%s'], tree)).toBe('feat: add the website');
  });

  test('start: the packages an interrupted one left are cleared away, files git does not hold are not', async () => {
    const tree = addWorktree(makeRepo(), 'create-site');
    mkdirSync(join(tree, 'site', 'node_modules', 'old'), { recursive: true });
    const site = await served(tree, START);
    await site.stop();
    expect(existsSync(join(tree, 'site', 'node_modules', 'old'))).toBe(false);

    const other = addWorktree(makeRepo(), 'create-site');
    mkdirSync(join(other, 'site'));
    writeFileSync(join(other, 'site', 'package.json'), '{}');
    const r = run(other, START);
    expect(r.code).toBe(3);
    expect(r.err).toContain('delete it and run this again');
    expect(readFileSync(join(other, 'site', 'package.json'), 'utf8')).toBe('{}');
  });

  test('start is refused in the main tree, and serve where there is no site', () => {
    const repo = makeRepo();
    expect(run(repo, START).code).toBe(4);
    expect(existsSync(join(repo, 'site'))).toBe(false);
    expect(run(repo, ['serve', 'site']).code).toBe(3);
  });
});
