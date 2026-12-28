/**
 * Keeping the machine awake while a creation works. A stand-in for `caffeinate` on the PATH writes
 * down what it was started with and then sleeps, so these run on any system.
 */
import { chmodSync, existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

import { afterAll, beforeEach, describe, expect, test } from 'vitest';

import { makeRepo, tempDir } from '../../tests/helpers.mjs';
import { HOLD_HOURS, awakeLine, holdAwake, letSleep, processStart } from './awake.mjs';
import { endAll, note, record, session, start, windowProcess } from './runTestHelpers.mjs';

afterAll(endAll);

const hold = (dir) => JSON.parse(readFileSync(join(dir, 'awake.json'), 'utf8'));

async function until(what) {
  for (let i = 0; i < 100 && !what(); i += 1) await new Promise((r) => setTimeout(r, 50));
  expect(what()).toBe(true);
}

describe('holding the machine awake', () => {
  let dir;
  let calls;
  let env;
  beforeEach(() => {
    dir = tempDir('dh-awake-');
    const bin = tempDir('dh-awake-bin-');
    calls = join(bin, 'calls');
    writeFileSync(join(bin, 'caffeinate'), `#!/bin/sh\necho "$@" >> '${calls}'\nexec sleep 600\n`);
    chmodSync(join(bin, 'caffeinate'), 0o755);
    env = { PATH: `${bin}:${process.env.PATH}` };
  });

  test('a run holds it until its Claude process ends, for a limited time, and lets go when told', async () => {
    const pid = windowProcess();
    expect(holdAwake(dir, pid, { env, platform: 'darwin' })).toBe(true);
    const { pid: held } = hold(dir);
    expect(processStart(held)).toBeTruthy();
    await until(() => existsSync(calls));
    expect(readFileSync(calls, 'utf8').trim()).toBe(`-i -t ${HOLD_HOURS * 3600} -w ${pid}`);
    letSleep(dir);
    await until(() => processStart(held) === null);
    expect(existsSync(join(dir, 'awake.json'))).toBe(false);
  });

  test('a save leaves a young hold as it is, renews an old one, and ends the one it replaces', async () => {
    const pid = windowProcess();
    const at = Date.now();
    holdAwake(dir, pid, { env, platform: 'darwin', now: at });
    const first = hold(dir).pid;
    expect(holdAwake(dir, pid, { env, platform: 'darwin', renew: true, now: at + 60000 })).toBe(true);
    expect(hold(dir).pid).toBe(first);
    expect(holdAwake(dir, pid, { env, platform: 'darwin', renew: true, now: at + 2 * 3600000 })).toBe(true);
    expect(hold(dir).pid).not.toBe(first);
    await until(() => processStart(first) === null);
    letSleep(dir);
  });

  test('once the owner stopped the work a save does not hold it again, and going on does', () => {
    const pid = windowProcess();
    holdAwake(dir, pid, { env, platform: 'darwin' });
    letSleep(dir, { paused: true });
    expect(holdAwake(dir, pid, { env, platform: 'darwin', renew: true })).toBe(false);
    expect(holdAwake(dir, pid, { env, platform: 'darwin' })).toBe(true);
    letSleep(dir);
  });

  test('nothing is held on another system, without the command, switched off, or for a process that has ended', () => {
    const pid = windowProcess();
    expect(holdAwake(dir, pid, { env, platform: 'linux' })).toBe(false);
    expect(holdAwake(dir, pid, { env: { PATH: dir }, platform: 'darwin' })).toBe(false);
    expect(holdAwake(dir, pid, { env: { ...env, DESIGN_HARNESS_KEEP_AWAKE: '0' }, platform: 'darwin' })).toBe(false);
    expect(holdAwake(dir, 2 ** 22 + 77, { env, platform: 'darwin' })).toBe(false);
    expect(existsSync(join(dir, 'awake.json'))).toBe(false);
  });

  test('the line for the owner says which, and says nothing in a cloud session', () => {
    expect(awakeLine(true, { env: {} })).toMatch(/^awake: .*closing its lid/);
    expect(awakeLine(false, { env: {} })).toMatch(/^awake: nothing here keeps/);
    expect(awakeLine(false, { env: { CLAUDE_CODE_REMOTE: 'true' } })).toBeNull();
  });
});

test('`run pause` keeps the run saved, from the creation and from one of its jobs', () => {
  const repo = makeRepo();
  const s = session('sess-pause', { pid: windowProcess() });
  const { id } = start(s, repo);
  const paused = s.run(repo, 'pause');
  expect(paused.err).toBe('');
  expect(paused.out).toContain(`run ${id} is paused and stays saved`);
  s.run(repo, 'start', '--command', 'homepage', '--part-of', id, '--scratch', s.scratch);
  expect(s.run(repo, 'pause').out).toContain(`run ${id} is paused`);
  expect(JSON.parse(readFileSync(join(record(repo, id), 'awake.json'), 'utf8'))).toEqual({ paused: true });
  expect(s.run(repo, 'list').out).toContain(id);
});

test('a report saved with `--goes-on` lets go only once the next step is saved', () => {
  const repo = makeRepo();
  const s = session('sess-goes-on', { pid: windowProcess() });
  const { id, folder } = start(s, repo);
  const file = join(record(repo, id), 'awake.json');
  // A hold whose process has ended: what is tested is whether a save drops it.
  writeFileSync(file, JSON.stringify({ pid: 2 ** 22 + 77, start: 'gone' }));
  note(folder, '7 — Report', '8 — The last pass');
  expect(s.run(repo, 'save', '--step', '7 — Report', '--goes-on').err).toBe('');
  expect(s.run(repo, 'save').err).toBe('');
  expect(existsSync(file)).toBe(true);
  expect(s.run(repo, 'list').out).toContain('no unfinished run');
  expect(s.run(repo, 'save', '--step', '8 — The last pass').err).toBe('');
  expect(existsSync(file)).toBe(false);
});

test('a run gone on with after its report is not held for what followed it', () => {
  const repo = makeRepo();
  const s = session('sess-back', { pid: windowProcess() });
  const { id, folder } = start(s, repo);
  note(folder, '7 — Report');
  s.run(repo, 'save', '--step', '7 — Report', '--goes-on');
  const file = join(record(repo, id), 'awake.json');
  writeFileSync(file, JSON.stringify({ pid: 2 ** 22 + 77, start: 'gone' }));
  expect(s.run(repo, 'resume', id, '--scratch', s.scratch).err).toBe('');
  expect(existsSync(file)).toBe(false);
});
