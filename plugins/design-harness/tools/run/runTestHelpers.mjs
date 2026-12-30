/**
 * What the tool run's test files share: sessions, throwaway repositories and a run cut short.
 * The tests are in several files because vitest runs files side by side and the tests of one
 * file one after another, and each of these starts git and node many times.
 */
import { spawn, spawnSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';

import { expect } from 'vitest';

import { BIN, addWorktree, cleanup, git, makeRepo, tempDir } from '../../tests/helpers.mjs';

/** The identity git takes for a commit the tool makes (`run merge`'s merge commit): CI has none of its own. */
const GIT_IDENTITY = { GIT_AUTHOR_NAME: 'Test', GIT_AUTHOR_EMAIL: 'test@example.com', GIT_COMMITTER_NAME: 'Test', GIT_COMMITTER_EMAIL: 'test@example.com' };

/** The processes a test leaves standing, ended by `endAll`. */
export const children = [];

/** What each test file calls once its tests are done: the standing processes end, the folders go. */
export function endAll() {
  for (const c of children) c.kill();
  cleanup();
}

/** A process that stays alive, standing in for a Claude window. */
export function windowProcess() {
  const c = spawn(process.execPath, ['-e', 'setInterval(() => {}, 1000)'], { stdio: 'ignore' });
  children.push(c);
  return c.pid;
}

/** Process numbers no system gives out, one per session that has ended. */
let gone = 2 ** 22;
export const GONE = gone;

/** One Claude session: its id, its process, its scratchpad. */
export function session(name, { pid = (gone += 1) } = {}) {
  const scratch = tempDir('dh-scratch-');
  const run = (cwd, ...args) => {
    const r = spawnSync(process.execPath, [BIN, 'run', ...args], {
      cwd, encoding: 'utf8', env: { ...process.env, ...GIT_IDENTITY, CLAUDE_CODE_SESSION_ID: name, CLAUDE_PID: String(pid) },
    });
    return { code: r.status, out: r.stdout, err: r.stderr };
  };
  return { name, scratch, run };
}

export const idOf = (out) => /^run: (\S+)$/m.exec(out)[1];
export const folderOf = (out) => /^folder: (.+)$/m.exec(out)[1];
export const record = (repo, id) => join(repo, '.design-harness', 'runs', id);

/** A creation saved by session `s`. */
export function start(s, repo, ...args) {
  const r = s.run(repo, 'start', '--command', 'create-site', '--scratch', s.scratch, '--surface', 'web', '--words', 'invoicing for freelance translators', ...args);
  expect(r.err).toBe('');
  return { id: idOf(r.out), folder: folderOf(r.out), out: r.out };
}

/** One screens job of the creation `whole`, saved by session `s`. */
export function startPart(s, cwd, whole) {
  const r = s.run(cwd, 'start', '--command', 'screens', '--scratch', s.scratch, '--surface', 'web', '--scope', 'pricing', '--part-of', whole);
  expect(r.err).toBe('');
  return { id: idOf(r.out), folder: folderOf(r.out), out: r.out };
}

export function note(folder, ...steps) {
  writeFileSync(join(folder, 'run.md'), steps.map((x) => `## ${x}\n\nWhat it found.\n`).join('\n'));
}

/** A run that made a worktree, finished a step with an uncommitted edit, then was cut short in the next. */
export function interrupted() {
  const repo = makeRepo();
  writeFileSync(join(repo, 'page.html'), 'today\n');
  git(['add', '-A'], repo);
  git(['commit', '-q', '-m', 'page'], repo);
  const one = session('one');
  const { id, folder } = start(one, repo);
  const tree = addWorktree(repo, 'create-site');
  note(folder, '1 — Worktree', '5 — Build, phase 1');
  expect(one.run(tree, 'save', '--step', '1 — Worktree', '--entered-tree').code).toBe(0);
  writeFileSync(join(tree, 'page.html'), 'phase 1\n');
  writeFileSync(join(tree, 'record.md'), 'kept\n');
  expect(one.run(tree, 'save', '--step', '5 — Build, phase 1').code).toBe(0);
  return { repo, id, tree, one };
}
