import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

import { afterAll, describe, expect, test } from 'vitest';

import { BIN, addWorktree, cleanup, git, makeRepo } from '../../tests/helpers.mjs';
import { backCommand, formatDiscard, parseArgs, shownPictures, wayBack } from './discardLib.mjs';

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
  test('takes the README, and how to report', () => {
    expect(parseArgs(['readme'])).toEqual({ dryRun: false, json: false });
    expect(parseArgs(['readme', '--dry-run', '--json'])).toEqual({ dryRun: true, json: true });
  });

  test.each([[[], 'say what goes'], [['site'], 'is not "readme"'], [['readme', '--force'], 'unknown option'], [['readme', 'a'], 'unexpected argument']])('%j is refused', (argv, message) => {
    expect(parseArgs(argv).error).toContain(message);
  });
});

describe('what goes and the way back', () => {
  test('the way back names each file, and a folder of records once', () => {
    expect(wayBack({ goes: ['README.md', 'img/only.png', 'docs/readme/pictures/a.png', 'docs/readme/pictures/b.png'], records: ['docs/readme/pictures'] })).toEqual(['README.md', 'docs/readme/pictures', 'img/only.png']);
    expect(backCommand('def5678', ['README.md', "it's here/a b.png"])).toBe("git checkout def5678 -- README.md 'it'\\''s here/a b.png'");
  });

  test("the README's own pictures, in Markdown and in HTML, never one on another site", () => {
    const md = '![Hero](docs/hero.png "x")\n<picture><source srcset="./docs/dark.svg 2x"><img src="/docs/light.svg"></picture>\n![b](https://example.com/badge.svg)\n[ref]: img/a%20b.png';
    expect(shownPictures(md).sort()).toEqual(['docs/dark.svg', 'docs/hero.png', 'docs/light.svg', 'img/a b.png']);
  });
});

describe('formatDiscard', () => {
  test('names what goes by folder, and the way back', () => {
    const text = formatDiscard({ folder: 'README.md', goes: ['README.md', 'docs/readme/a.png', 'docs/readme/b.png'], stays: ['img/shared.png'], commit: 'abc1234', back: 'git checkout def5678 -- README.md' });
    expect(text).toContain('- docs/readme/ (2 files)');
    expect(text).toContain('- img/ (1 file)');
    expect(text).toContain('git checkout def5678 -- README.md');
  });
});

describe('design-harness discard', () => {
  const FILES = { 'README.md': '# Wordbill\n![a](img/only.png)\n![b](img/shared.png)\n', 'img/only.png': 'a', 'img/shared.png': 'b', 'docs/guide.md': '![b](../img/shared.png)' };

  test("takes the README, its records and the pictures only it shows out in one commit of the worktree; the main tree stays", () => {
    const repo = makeRepo({ fixture: true });
    commit(repo, FILES);
    expect(discard(repo, 'readme', '--dry-run', '--json').json()).toMatchObject({ surface: 'readme', folder: 'README.md', refused: null });
    expect(git(['status', '--porcelain'], repo)).toBe('');
    expect(discard(repo, 'readme').code).toBe(4);

    const tree = addWorktree(repo, 'create-readme');
    write(tree, { 'notes.txt': 'mine' });
    git(['add', 'notes.txt'], tree);
    const run = discard(tree, 'readme', '--json');
    expect(run.err).toBe('');
    const r = run.json();
    expect(r.goes).toEqual(expect.arrayContaining(['README.md', 'img/only.png', 'docs/readme/PRODUCT.md']));
    expect(r.stays).toEqual(['img/shared.png']);
    expect(existsSync(join(tree, 'README.md'))).toBe(false);
    expect(Object.keys(JSON.parse(readFileSync(join(tree, 'design-harness.json'), 'utf8')).surfaces)).toEqual(['app']);
    expect(git(['status', '--porcelain'], tree)).toBe('A  notes.txt');
    expect(git(['log', '-1', '--format=%s'], tree)).toBe('Discard the old README (README.md)');
    expect(existsSync(join(repo, 'README.md'))).toBe(true);
    git(r.back.split(' ').slice(1), tree);
    expect(existsSync(join(tree, 'img/only.png'))).toBe(true);
    expect(existsSync(join(tree, 'docs/readme/PRODUCT.md'))).toBe(true);
  }, 30_000);

  test('refuses what is not committed, and says there is none where git holds no README', () => {
    const repo = makeRepo({ fixture: true });
    commit(repo, FILES);
    write(repo, { 'README.md': 'changed', 'app/new.js': 'x' });
    const r = discard(repo, 'readme', '--dry-run', '--json');
    expect(r.code).toBe(3);
    expect(r.json().uncommitted).toEqual(['README.md']);
    expect(discard(makeRepo(), 'readme').code).toBe(2);
  });

  test('a README that is the only surface takes the settings file, and the way back names it', () => {
    const repo = makeRepo();
    commit(repo, { 'README.md': '# Wordbill\n', LICENSE: 'MIT\n', 'docs/readme/PRODUCT.md': '# The README\n', 'design-harness.json': '{ "version": 2, "surfaces": { "readme": { "kind": "readme", "root": ".", "records": "docs/readme", "start": null, "url": "http://localhost:{port}", "language": "en", "checks": [] } } }\n' });
    const tree = addWorktree(repo, 'create-readme');
    const run = discard(tree, 'readme', '--json');
    expect(run.err).toBe('');
    expect(existsSync(join(tree, 'design-harness.json'))).toBe(false);
    expect(run.json().back).toMatch(/ -- README\.md docs\/readme\/PRODUCT\.md design-harness\.json$/);
  });

  test('a commit the project refuses leaves everything as it was', () => {
    const repo = makeRepo({ fixture: true });
    commit(repo, FILES);
    const tree = addWorktree(repo, 'create-readme');
    mkdirSync(join(repo, '.git/hooks'), { recursive: true });
    writeFileSync(join(repo, '.git/hooks/pre-commit'), '#!/bin/sh\necho no >&2\nexit 1\n', { mode: 0o755 });
    const r = discard(tree, 'readme', '--json');
    expect(r.code).toBe(3);
    expect(r.json().refused).toContain('no');
    expect(git(['status', '--porcelain'], tree)).toBe('');
  });
});
