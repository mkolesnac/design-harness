import { spawnSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

import { afterAll, describe, expect, test } from 'vitest';

import { BIN, cleanup, git, makeRepo } from '../../tests/helpers.mjs';
import { countNbsp, lostNbsp, parseArgs, srcPathspec } from './nbspDiffLib.mjs';

afterAll(cleanup);

const NB = ' ';

describe('countNbsp', () => {
  test('counts the character, the JS escape and the HTML entity', () => {
    expect(countNbsp(`10${NB}GB`)).toBe(1);
    expect(countNbsp("{'10\\u00a0GB'} and {'5\\u00A0min'}")).toBe(2);
    expect(countNbsp('per&nbsp;word and per&NBSP;page')).toBe(2);
    expect(countNbsp('10 GB')).toBe(0);
    expect(countNbsp('')).toBe(0);
    expect(countNbsp(undefined)).toBe(0);
  });
});

describe('lostNbsp', () => {
  test('names a file whose count fell, with the counts', () => {
    const before = { 'a.astro': `10${NB}GB and 5${NB}min`, 'b.astro': `x${NB}y` };
    const after = { 'a.astro': `10 GB and 5${NB}min`, 'b.astro': `x${NB}y` };
    expect(lostNbsp(before, after)).toEqual([{ path: 'a.astro', before: 2, after: 1, lost: 1 }]);
  });

  test('a new file and a grown count are not losses; a deleted file is skipped', () => {
    const before = { 'gone.astro': `a${NB}b`, 'grew.astro': 'a b' };
    const after = { 'gone.astro': null, 'grew.astro': `a${NB}b`, 'new.astro': `c${NB}d` };
    expect(lostNbsp(before, after)).toEqual([]);
  });

  test('a rewrite that turned escapes into plain spaces is caught', () => {
    expect(lostNbsp({ 'p.astro': "{'10\\u00a0GB'}" }, { 'p.astro': "{'10 GB'}" })).toEqual([{ path: 'p.astro', before: 1, after: 0, lost: 1 }]);
  });
});

describe('parseArgs and the pathspec', () => {
  test('defaults to HEAD and no paths; takes a base ref and paths', () => {
    expect(parseArgs([])).toEqual({ base: 'HEAD', paths: [] });
    expect(parseArgs(['--base', 'main', 'site/src/pages/index.astro'])).toEqual({ base: 'main', paths: ['site/src/pages/index.astro'] });
  });

  test.each([
    [['--base'], '--base needs a git ref'],
    [['--base', '--x'], '--base needs a git ref'],
    [['--frob'], 'unknown argument'],
  ])('refuses %j', (argv, message) => {
    expect(parseArgs(argv).error).toContain(message);
  });

  test("a surface's srcGlob becomes a git glob pathspec", () => {
    expect(srcPathspec('site/src/**')).toBe(':(glob)site/src/**');
    expect(srcPathspec('./app/src/**')).toBe(':(glob)app/src/**');
  });
});

describe('the CLI against the fixture project', () => {
  const run = (args, cwd) => spawnSync(process.execPath, [BIN, 'nbsp-diff', ...args], { cwd, encoding: 'utf8' });

  test("checks the changed files under the surface's srcGlob only", () => {
    const repo = makeRepo({ fixture: true });
    const page = join(repo, 'site', 'src', 'pages', 'pricing.astro');
    writeFileSync(page, `<p>From 9${NB}USD a month, 10${NB}000 words free.</p>\n`);
    writeFileSync(join(repo, 'app', 'src', 'routes', 'invoices.html'), `<p>5${NB}min</p>\n`);
    git(['add', '-A'], repo);
    git(['commit', '-q', '-m', 'nbsp'], repo);
    expect(run([], repo).stdout).toMatch(/no file lost a non-breaking space against HEAD \(0 checked, surfaces\.web\.srcGlob \(site\/src\/\*\*\)\)/);

    writeFileSync(page, '<p>From 9 USD a month, 10 000 words free.</p>\n');
    writeFileSync(join(repo, 'app', 'src', 'routes', 'invoices.html'), '<p>5 min</p>\n');
    mkdirSync(join(repo, 'site', 'src', 'components'), { recursive: true });
    writeFileSync(join(repo, 'site', 'src', 'components', 'New.astro'), '<p>new</p>\n');
    const web = run([], repo);
    expect(web.status).toBe(1);
    expect(web.stdout.trim()).toBe('site/src/pages/pricing.astro: 2 → 0 (lost 2)');
    const app = run(['--surface', 'app'], repo);
    expect(app.status).toBe(1);
    expect(app.stdout.trim()).toBe('app/src/routes/invoices.html: 1 → 0 (lost 1)');
    expect(run(['app/src/routes/invoices.html'], repo).stdout).toMatch(/lost 1/);
  });
});
