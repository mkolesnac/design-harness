/**
 * run merge: a run's branch merged into the branch the main tree has checked out, and what
 * stops it. `project()` saves no run: an improve run merges its branch without one. The pure half (`porcelainPaths`, `mergeBlockers`) first, then the command on
 * throwaway repositories.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

import { afterAll, describe, expect, test } from 'vitest';

import { addWorktree, git, makeRepo } from '../../tests/helpers.mjs';
import { mergeBlockers, porcelainPaths } from './runLib.mjs';
import { endAll, session } from './runTestHelpers.mjs';

afterAll(endAll);

describe('porcelainPaths', () => {
  test("reads every path, a rename's both sides included", () => {
    const out = ' M site/index.html\0?? design-harness.json\0R  new.md\0old.md\0';
    expect(porcelainPaths(out)).toEqual(['site/index.html', 'design-harness.json', 'new.md', 'old.md']);
  });

  test('reads nothing from a clean tree', () => {
    expect(porcelainPaths('')).toEqual([]);
  });
});

describe('mergeBlockers', () => {
  test("puts aside a file already what the branch makes of it, and blocks on any other the branch changes", () => {
    const same = new Set(['design-harness.json']);
    const r = mergeBlockers(['site/index.html', 'design-harness.json', 'site/a.css'], ['design-harness.json', 'site/a.css', 'notes.txt'], (p) => same.has(p));
    expect(r).toEqual({ setAside: ['design-harness.json'], blocking: ['site/a.css'] });
  });

  test('a change the branch does not touch stands in nothing', () => {
    expect(mergeBlockers(['site/index.html'], ['notes.txt'], () => false)).toEqual({ setAside: [], blocking: [] });
  });
});

/** A project with one page, and a run's worktree that changed it in a commit. */
function project() {
  const repo = makeRepo();
  writeFileSync(join(repo, 'index.html'), 'today\n');
  git(['add', '-A'], repo);
  git(['commit', '-q', '-m', 'page'], repo);
  const tree = addWorktree(repo, 'improve-homepage');
  writeFileSync(join(tree, 'index.html'), 'built\n');
  git(['commit', '-q', '-am', 'build'], tree);
  return { repo, tree, me: session('one') };
}

describe('run merge', () => {
  test('fast-forwards the main tree where its branch has not moved', () => {
    const { repo, tree, me } = project();
    const r = me.run(tree, 'merge');
    expect(r.err).toBe('');
    expect(r.code).toBe(0);
    expect(r.out).toMatch(/^merged wt-improve-homepage into main \(fast-forward\)/);
    expect(readFileSync(join(repo, 'index.html'), 'utf8')).toBe('built\n');
    expect(git(['rev-parse', 'HEAD'], repo)).toBe(git(['rev-parse', 'HEAD'], tree));
  });

  test('makes one merge commit where the main tree has moved on', () => {
    const { repo, tree, me } = project();
    writeFileSync(join(repo, 'other.md'), 'meanwhile\n');
    git(['add', '-A'], repo);
    git(['commit', '-q', '-m', 'meanwhile'], repo);
    const r = me.run(tree, 'merge');
    expect(r.code).toBe(0);
    expect(r.out).toMatch(/\(merge commit\)/);
    expect(git(['log', '-1', '--format=%s'], repo)).toBe('Merge wt-improve-homepage (design-harness)');
    expect(readFileSync(join(repo, 'index.html'), 'utf8')).toBe('built\n');
    expect(readFileSync(join(repo, 'other.md'), 'utf8')).toBe('meanwhile\n');
  });

  test('says so where it is merged already, and a later commit merges the same way', () => {
    const { repo, tree, me } = project();
    expect(me.run(tree, 'merge').code).toBe(0);
    const again = me.run(tree, 'merge');
    expect(again.code).toBe(0);
    expect(again.out).toMatch(/merged into main already/);
    writeFileSync(join(tree, 'index.html'), 'corrected\n');
    git(['commit', '-q', '-am', 'correction'], tree);
    expect(me.run(tree, 'merge').code).toBe(0);
    expect(readFileSync(join(repo, 'index.html'), 'utf8')).toBe('corrected\n');
  });

  test("puts aside the main tree's copy of a file that is already what the branch makes of it", () => {
    const { repo, tree, me } = project();
    writeFileSync(join(tree, 'design-harness.json'), '{"version":2}\n');
    git(['add', '-A'], tree);
    git(['commit', '-q', '-m', 'settings'], tree);
    writeFileSync(join(repo, 'design-harness.json'), '{"version":2}\n');
    const r = me.run(tree, 'merge');
    expect(r.err).toBe('');
    expect(r.out).toMatch(/put aside in the main tree, being what the branch makes of it: design-harness\.json/);
    expect(git(['status', '--porcelain'], repo)).toBe('');
  });

  test('merges nothing where the main tree changed a file the branch changes too', () => {
    const { repo, tree, me } = project();
    writeFileSync(join(repo, 'index.html'), 'my own edit\n');
    const r = me.run(tree, 'merge');
    expect(r.code).toBe(4);
    expect(r.err).toMatch(/- index\.html/);
    expect(readFileSync(join(repo, 'index.html'), 'utf8')).toBe('my own edit\n');
    expect(git(['log', '-1', '--format=%s'], repo)).toBe('page');
  });

  test('merges nothing, and leaves no merge under way, where the merge conflicts', () => {
    const { repo, tree, me } = project();
    writeFileSync(join(repo, 'index.html'), 'committed meanwhile\n');
    git(['commit', '-q', '-am', 'meanwhile'], repo);
    const r = me.run(tree, 'merge');
    expect(r.code).toBe(4);
    expect(r.err).toMatch(/undone and nothing was merged/);
    expect(existsSync(join(repo, '.git', 'MERGE_HEAD'))).toBe(false);
    expect(readFileSync(join(repo, 'index.html'), 'utf8')).toBe('committed meanwhile\n');
  });

  test('merges nothing while the worktree holds edits not committed', () => {
    const { tree, me } = project();
    writeFileSync(join(tree, 'index.html'), 'half done\n');
    const r = me.run(tree, 'merge');
    expect(r.code).toBe(4);
    expect(r.err).toMatch(/not committed/);
  });

  test('merges nothing where the main tree is on no branch', () => {
    const { repo, tree, me } = project();
    git(['checkout', '-q', '--detach'], repo);
    expect(me.run(tree, 'merge').code).toBe(4);
  });

  test('is refused in the main tree', () => {
    const { repo, me } = project();
    const r = me.run(repo, 'merge');
    expect(r.code).toBe(1);
    expect(r.err).toMatch(/run it in the run's worktree/);
  });

  test('puts back a set-aside file where the merge then fails', () => {
    const { repo, tree, me } = project();
    mkdirSync(join(tree, 'conf'), { recursive: true });
    writeFileSync(join(tree, 'conf', 'a.json'), 'same\n');
    git(['add', '-A'], tree);
    git(['commit', '-q', '-m', 'conf'], tree);
    mkdirSync(join(repo, 'conf'), { recursive: true });
    writeFileSync(join(repo, 'conf', 'a.json'), 'same\n');
    writeFileSync(join(repo, 'index.html'), 'committed meanwhile\n');
    git(['commit', '-q', '-am', 'meanwhile'], repo);
    expect(me.run(tree, 'merge').code).toBe(4);
    expect(readFileSync(join(repo, 'conf', 'a.json'), 'utf8')).toBe('same\n');
  });
});
