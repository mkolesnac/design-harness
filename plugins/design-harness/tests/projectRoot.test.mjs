import { mkdirSync } from 'node:fs';
import { join } from 'node:path';

import { afterAll, describe, expect, test } from 'vitest';

import { HarnessError } from '../lib/errors.mjs';
import { mainTree, projectContext, projectRoot, projectSlug, treeName } from '../lib/projectRoot.mjs';
import { addWorktree, cleanup, makeRepo, tempDir } from './helpers.mjs';

afterAll(cleanup);

describe('project root and main tree', () => {
  test('the project root is the top level from any folder inside the repository', () => {
    const repo = makeRepo();
    const deep = join(repo, 'a', 'b');
    mkdirSync(deep, { recursive: true });
    expect(projectRoot(deep)).toBe(repo);
    expect(mainTree(deep)).toBe(repo);
    expect(treeName(deep)).toBe('main');
  });

  test('in a worktree the project root is the worktree and the main tree is the main checkout', () => {
    const repo = makeRepo();
    const wt = addWorktree(repo, 'feature-x');
    const inside = join(wt, 'sub');
    mkdirSync(inside);
    expect(projectRoot(inside)).toBe(wt);
    expect(mainTree(inside)).toBe(repo);
    expect(treeName(inside)).toBe('feature-x');
    const ctx = projectContext(inside);
    expect(ctx).toMatchObject({
      projectRoot: wt,
      mainTree: repo,
      tree: 'feature-x',
      settingsPath: join(wt, 'design-harness.json'),
      stateDir: join(repo, '.design-harness'),
    });
  });

  test('outside a git repository it fails with a HarnessError that says why', () => {
    const dir = tempDir();
    expect(() => projectRoot(dir)).toThrow(HarnessError);
    expect(() => projectRoot(dir)).toThrow(/not inside a git repository/);
  });

  test('the project slug is a file-system-safe form of the main tree folder name', () => {
    expect(projectSlug('/x/My Site (v2)')).toBe('my-site-v2');
    expect(projectSlug('/x/---')).toBe('project');
  });
});
