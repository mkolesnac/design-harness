import { spawn, spawnSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';

import { afterAll, describe, expect, test } from 'vitest';

import { BIN, cleanup, tempDir } from '../../tests/helpers.mjs';
import { DEFAULT_TIMEOUT, MAX_TIMEOUT, fileStatus, parseWaitArgs, statusLines } from './waitFilesLib.mjs';

afterAll(cleanup);

describe('parseWaitArgs', () => {
  test('takes files, and a timeout that defaults to under three minutes', () => {
    expect(parseWaitArgs(['/s/done/a', '/s/done/b'])).toEqual({ timeout: DEFAULT_TIMEOUT, files: ['/s/done/a', '/s/done/b'] });
    expect(parseWaitArgs(['--timeout', '30', '/s/done/a'])).toEqual({ timeout: 30, files: ['/s/done/a'] });
  });

  test('keeps the wait under the five minutes a prompt cache lives', () => {
    expect(MAX_TIMEOUT).toBeLessThan(180);
    expect(parseWaitArgs(['--timeout', String(MAX_TIMEOUT + 1), 'a']).error).toMatch(/1 to/);
    expect(parseWaitArgs(['--timeout', '0', 'a']).error).toMatch(/1 to/);
  });

  test('refuses no file, an unknown option, and a timeout that is not a number', () => {
    expect(parseWaitArgs([]).error).toMatch(/at least one file/);
    expect(parseWaitArgs(['--all', 'a']).error).toMatch(/unknown option/);
    expect(parseWaitArgs(['--timeout', 'soon', 'a']).error).toMatch(/whole number/);
    expect(parseWaitArgs(['--timeout']).error).toMatch(/whole number/);
  });
});

describe('fileStatus and statusLines', () => {
  test('splits the files into those there and those not, in the order given', () => {
    const there = new Set(['/s/b']);
    const status = fileStatus(['/s/a', '/s/b', '/s/c'], (f) => there.has(f));
    expect(status).toEqual({ done: ['/s/b'], waiting: ['/s/a', '/s/c'] });
    expect(statusLines(status)).toEqual(['done /s/b', 'waiting /s/a', 'waiting /s/c']);
  });

  test("prints each done file's text under its line, so the return needs no read of its own", () => {
    const status = { done: ['/s/a', '/s/b'], waiting: ['/s/c'] };
    const text = { '/s/a': 'captures: /s/shots/a.png\n\n', '/s/b': '' };
    expect(statusLines(status, (f) => text[f])).toEqual(['done /s/a', 'captures: /s/shots/a.png', 'done /s/b', 'waiting /s/c']);
  });
});

describe('the command', () => {
  test('returns at once with 0 where a file is already there', () => {
    const dir = tempDir();
    writeFileSync(join(dir, 'a'), 'the return\n');
    const out = spawnSync(BIN, ['wait-files', join(dir, 'a'), join(dir, 'b')], { encoding: 'utf8' });
    expect(out.status).toBe(0);
    expect(out.stdout.trim().split('\n')).toEqual([`done ${join(dir, 'a')}`, 'the return', `waiting ${join(dir, 'b')}`]);
  });

  test('exits 3 when nothing appeared before the timeout', () => {
    const dir = tempDir();
    const out = spawnSync(BIN, ['wait-files', '--timeout', '1', join(dir, 'a')], { encoding: 'utf8' });
    expect(out.status).toBe(3);
    expect(out.stdout.trim()).toBe(`waiting ${join(dir, 'a')}`);
  });

  test('returns as soon as a file appears while it waits', async () => {
    const dir = tempDir();
    const started = Date.now();
    const child = spawn(BIN, ['wait-files', '--timeout', '20', join(dir, 'a')], { encoding: 'utf8' });
    let stdout = '';
    child.stdout.on('data', (d) => (stdout += d));
    setTimeout(() => writeFileSync(join(dir, 'a'), 'the return\n'), 1500);
    const code = await new Promise((res) => child.on('close', res));
    expect(code).toBe(0);
    expect(stdout.trim()).toBe(`done ${join(dir, 'a')}\nthe return`);
    expect(Date.now() - started).toBeLessThan(10000);
  });

  test('exits 1 on bad arguments, with the usage', () => {
    const out = spawnSync(BIN, ['wait-files'], { encoding: 'utf8' });
    expect(out.status).toBe(1);
    expect(out.stderr).toMatch(/usage: design-harness wait-files/);
  });
});
