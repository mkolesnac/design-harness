import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

import { afterEach, describe, expect, test } from 'vitest';

import { BIN, cleanup, makeRepo, tempDir } from '../../tests/helpers.mjs';
import { lacks, parseSellersArgs, whatItSells } from './sellersLib.mjs';

afterEach(cleanup);

test('the command line: list, or save with a folder', () => {
  expect(parseSellersArgs(['list'])).toEqual({ command: 'list', dir: null });
  expect(parseSellersArgs(['save', 'x'])).toEqual({ command: 'save', dir: 'x' });
  expect(parseSellersArgs([]).error).toMatch(/list or save/);
  expect(parseSellersArgs(['save']).error).toMatch(/takes the folder/);
  expect(parseSellersArgs(['list', 'x']).error).toMatch(/unexpected argument x/);
});

test('a folder is kept with a host for its name, a picture and its notes', () => {
  expect(lacks('example.com', ['home/1.png', 'notes.md'])).toBe(null);
  expect(lacks('example', ['1.png', 'notes.md'])).toMatch(/not named for/);
  expect(lacks('example.com', ['notes.md'])).toMatch(/no picture/);
  expect(lacks('example.com', ['1.png'])).toMatch(/no notes\.md/);
});

test("what a seller sells is its notes' first line", () => {
  expect(whatItSells('\n# A coach for freelance writers\n\nThe page opens on …')).toBe('A coach for freelance writers');
  expect(whatItSells('')).toBe('');
});

describe('through the dispatcher', () => {
  const run = (cwd, ...args) => spawnSync(process.execPath, [BIN, 'sellers', ...args, '--surface', 'web'], { cwd, encoding: 'utf8' });
  const seller = (dir, site, notes) => {
    const file = join(dir, site, 'home', '1.png');
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, 'png');
    if (notes) writeFileSync(join(dir, site, 'notes.md'), notes);
  };

  test('what one run saved, the next finds, until it is too old', () => {
    const repo = makeRepo({ fixture: true });
    const none = run(repo, 'list');
    expect(none.status).toBe(0);
    expect(none.stdout).toMatch(/none kept/);

    const dir = tempDir();
    seller(dir, 'coach.example', 'A coach for freelance writers\n\nOpens on one story.');
    seller(dir, 'bare.example');
    const saved = run(repo, 'save', dir);
    expect(saved.status).toBe(1);
    expect(saved.stderr).toMatch(/bare\.example is left out: it holds no notes\.md/);

    const listed = run(repo, 'list');
    const [line, folder] = listed.stdout.trim().split('\n');
    expect(line).toMatch(/^coach\.example · \d{4}-\d\d-\d\d · A coach for freelance writers$/);
    expect(readFileSync(join(folder.trim(), 'notes.md'), 'utf8')).toMatch(/Opens on one story/);
    expect(existsSync(join(folder.trim(), 'home', '1.png'))).toBe(true);

    const old = join(dirname(folder.trim()), '2020-01-02');
    renameSync(folder.trim(), old);
    expect(run(repo, 'list').stdout).toMatch(/none kept/);
    rmSync(join(dir, 'bare.example'), { recursive: true });
    expect(run(repo, 'save', dir).status).toBe(0);
    expect(existsSync(old)).toBe(false);
    expect(run(repo, 'list').stdout).toMatch(/^coach\.example/);
  });

  test('an empty folder saves nothing and says so', () => {
    const res = run(makeRepo({ fixture: true }), 'save', tempDir());
    expect(res.status).toBe(1);
    expect(res.stderr).toMatch(/no folder of a seller/);
  });
});
