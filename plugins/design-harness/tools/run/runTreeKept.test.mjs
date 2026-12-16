/**
 * run: a run's own worktree left alone, made again, or thrown away.
 */
import { existsSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

import { afterAll, describe, expect, test } from 'vitest';

import { addWorktree, git, makeRepo } from '../../tests/helpers.mjs';
import { endAll, interrupted, note, record, session, start } from './runTestHelpers.mjs';

afterAll(endAll);

describe("the run's own worktree", () => {
  test('a session that ended before its first finished step leaves a worktree the next one finds', () => {
    const repo = makeRepo();
    const one = session('one');
    const { id } = start(one, repo);
    const tree = addWorktree(repo, 'early');
    expect(one.run(tree, 'save', '--entered-tree').code).toBe(0);
    const two = session('two');
    const { out } = two.run(repo, 'resume', id, '--scratch', two.scratch);
    expect(out).toContain('finished steps: none');
    expect(out).toContain(`worktree: ${tree} (branch wt-early)`);
    expect(two.run(repo, 'discard', id).code).toBe(0);
    expect(existsSync(tree)).toBe(false);
  });

  test('is left alone where nothing was edited since', () => {
    const { repo, id, tree } = interrupted();
    const two = session('two');
    expect(two.run(repo, 'resume', id, '--scratch', two.scratch).out).not.toContain('put aside');
    expect(readFileSync(join(tree, 'page.html'), 'utf8')).toBe('phase 1\n');
  });

  test('a commit made after the last finished step stays, and is named', () => {
    const { repo, id, tree } = interrupted();
    git(['add', '-A'], tree);
    git(['commit', '-q', '-m', 'phase two built'], tree);
    const two = session('two');
    const { out } = two.run(repo, 'resume', id, '--scratch', two.scratch);
    expect(out).toMatch(/after the last finished step:\n- \w+ phase two built/);
    expect(git(['log', '-1', '--format=%s'], tree)).toBe('phase two built');
  });

  test('its folder gone, it is made again from the branch', () => {
    const { repo, id, tree } = interrupted();
    git(['add', '-A'], tree);
    git(['commit', '-q', '-m', 'built'], tree);
    rmSync(tree, { recursive: true });
    const two = session('two');
    expect(two.run(repo, 'resume', id, '--scratch', two.scratch).out).toContain('made again from the branch');
    expect(readFileSync(join(tree, 'page.html'), 'utf8')).toBe('phase 1\n');
  });

  test('its branch gone, only the steps it was built in are to be done again', () => {
    const repo = makeRepo();
    const one = session('one');
    const { id, folder } = start(one, repo);
    // Its worktree starts at another commit than the session's, as a sync's does.
    const tree = addWorktree(repo, 'built');
    git(['commit', '-q', '--allow-empty', '-m', 'where it starts'], tree);
    note(folder, '1 — Worktree', '4 — Print', '5 — Build');
    expect(one.run(tree, 'save', '--step', '1 — Worktree', '--entered-tree').code).toBe(0);
    expect(one.run(tree, 'save', '--step', '4 — Print').code).toBe(0);
    git(['commit', '-q', '--allow-empty', '-m', 'built'], tree);
    expect(one.run(tree, 'save', '--step', '5 — Build').code).toBe(0);
    git(['worktree', 'remove', '--force', tree], repo);
    git(['branch', '-D', 'wt-built'], repo);
    const two = session('two');
    const { out } = two.run(repo, 'resume', id, '--scratch', two.scratch);
    expect(out).toContain('are gone');
    expect(out).toContain('finished steps: 1 — Worktree; 4 — Print\n');
  });

  test("a worktree the run did not make is never put back or removed", () => {
    const repo = makeRepo();
    const tree = addWorktree(repo, 'theirs');
    const one = session('one');
    const { id, folder } = start(one, tree);
    note(folder, '1 — Worktree');
    expect(one.run(tree, 'save', '--step', '1 — Worktree').code).toBe(0);
    writeFileSync(join(tree, 'mine.txt'), 'mine\n');
    const two = session('two');
    expect(two.run(repo, 'list').out).toContain("branch: wt-theirs (not the run's own)");
    expect(two.run(repo, 'resume', id, '--scratch', two.scratch).out).toContain("not the run's own");
    expect(existsSync(join(tree, 'mine.txt'))).toBe(true);
    expect(two.run(repo, 'discard', id).code).toBe(0);
    expect(existsSync(join(tree, 'mine.txt'))).toBe(true);
    expect(existsSync(record(repo, id))).toBe(false);
  });

  test('thrown away, it goes with its branch; finished, the branch stays', () => {
    const a = interrupted();
    const two = session('two');
    expect(two.run(a.tree, 'discard', a.id).err).toContain('leave it first');
    expect(two.run(a.repo, 'discard', a.id).code).toBe(0);
    expect(existsSync(a.tree)).toBe(false);
    expect(git(['branch', '--list', 'wt-pricing'], a.repo)).toBe('');
    expect(git(['for-each-ref', 'refs/design-harness'], a.repo)).toBe('');

    const b = interrupted();
    expect(b.one.run(b.tree, 'finish').code).toBe(0);
    expect(existsSync(b.tree)).toBe(true);
    expect(existsSync(record(b.repo, b.id))).toBe(false);
  });
});
