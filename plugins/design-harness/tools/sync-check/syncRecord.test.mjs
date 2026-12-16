/**
 * sync-check: the default branch, the record a sync leaves, and a README's status, in
 * throwaway repositories holding the fixture project.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

import { afterAll, describe, expect, test } from 'vitest';

import { addWorktree, cleanup, git } from '../../tests/helpers.mjs';
import { defaultBranch, withRecord } from './syncCheckLib.mjs';
import { gitIn, readReadmes, today } from './syncState.mjs';
import { projectContext } from '../../lib/projectRoot.mjs';
import { FACTS, change, commit, project, run, site } from './syncCheckTestHelpers.mjs';

afterAll(cleanup);

describe('the default branch', () => {
  /** A project whose remote copy of `main` is the clone's own, as after a pull. */
  function cloned(opts) {
    const { repo } = project(opts);
    const fetched = () => git(['update-ref', 'refs/remotes/origin/main', 'HEAD'], repo);
    fetched();
    git(['symbolic-ref', 'refs/remotes/origin/HEAD', 'refs/remotes/origin/main'], repo);
    return { repo, fetched, branch: () => defaultBranch(gitIn(repo)) };
  }

  test("the remote's copy where the clone's own is only behind it", () => {
    const { repo, fetched, branch } = cloned({ checked: '2026-12-01' });
    expect(branch()).toBe('main');
    change(repo, 'app/package.json');
    fetched();
    expect(branch()).toBe('main');
    git(['reset', '-q', '--hard', 'HEAD~1'], repo);
    expect(branch()).toBe('origin/main');
    expect(site(repo)).toMatchObject({ status: 'changed', commits: 1, branch: 'origin/main', commit: git(['rev-parse', '--short', 'origin/main'], repo) });
    git(['symbolic-ref', '--delete', 'refs/remotes/origin/HEAD'], repo);
    expect(branch()).toBe('origin/main');
  });

  test("behind, not in step, where the tree lacks the facts a sync brought up to date there", () => {
    const { repo, fetched } = cloned({ checked: '2026-12-01' });
    change(repo, 'app/package.json');
    const sha = git(['rev-parse', '--short', 'HEAD'], repo);
    const path = join(repo, FACTS);
    writeFileSync(path, readFileSync(path, 'utf8').replace(/Site web .*/, `Site web checked against these facts: 2026-12-05, at commit ${sha}.`).replace(/Verified .*\.\*\*/, `Verified against the code: 2026-12-05, at commit ${sha}.**`));
    commit(repo, 'the sync, merged on the host');
    fetched();
    expect(site(repo).status).toBe('in-step');
    git(['reset', '-q', '--hard', 'HEAD~2'], repo);
    expect(site(repo)).toMatchObject({ status: 'behind', branch: 'origin/main' });
    expect(run(repo).stdout).toContain('bring origin/main into it');
    git(['merge', '-q', '--ff-only', 'origin/main'], repo);
    expect(site(repo)).toMatchObject({ status: 'in-step', branch: 'main' });
    git(['switch', '-q', '-c', 'feature'], repo);
    change(repo, FACTS, 'the facts edited on a branch that lacks nothing');
    expect(site(repo).status).toBe('in-step');
  });

  test('its own where it holds commits the remote lacks', () => {
    const { repo, fetched, branch } = cloned();
    change(repo, 'app/package.json', 'merged here, not pushed');
    expect(branch()).toBe('main');
    fetched();
    git(['reset', '-q', '--hard', 'HEAD~1'], repo);
    change(repo, 'site/PRODUCT.md', 'diverged');
    expect(branch()).toBe('main');
  });

  test("the remote's where the clone has no copy, and HEAD where there is neither", () => {
    const { repo, branch } = cloned();
    git(['switch', '-q', '-c', 'feature'], repo);
    git(['branch', '-q', '-D', 'main'], repo);
    expect(branch()).toBe('origin/main');
    git(['symbolic-ref', '--delete', 'refs/remotes/origin/HEAD'], repo);
    git(['update-ref', '-d', 'refs/remotes/origin/main'], repo);
    expect(branch()).toBe('HEAD');
  });
});

describe('the record a sync leaves', () => {
  test('nothing to change: the site is in step from the commit checked on', () => {
    const { repo } = project();
    change(repo, 'app/package.json');
    const head = git(['rev-parse', '--short', 'HEAD'], repo);
    const r = run(repo, '--record', '--surface', 'web', '--sha', head);
    expect(r.status).toBe(0);
    expect(site(repo, today())).toMatchObject({ status: 'in-step', last: { date: today(), sha: head } });
    change(repo, 'app/package.json');
    expect(site(repo, today())).toMatchObject({ status: 'changed', commits: 1 });
  });

  test('a branch waits until the line it carries is on the default branch, or the branch is gone', () => {
    const { repo } = project({ checked: '2026-12-01' });
    change(repo, 'app/package.json');
    const sha = git(['rev-parse', '--short', 'HEAD'], repo);
    git(['branch', 'worktree-sync-web'], repo);
    expect(run(repo, '--record', '--surface', 'web', '--sha', sha, '--branch', 'worktree-sync-web').status).toBe(0);
    expect(site(repo, today())).toMatchObject({ status: 'waiting', waiting: 'worktree-sync-web', commits: 0, last: { date: today(), sha }, from: { date: '2026-12-01' } });
    expect(site(repo, today()).from.sha).not.toBe(sha);
    change(repo, 'app/package.json');
    expect(site(repo, today())).toMatchObject({ status: 'waiting', commits: 1 });
    expect(run(repo).stdout).toContain('1 commit to the app since');
    git(['branch', '-D', 'worktree-sync-web'], repo);
    expect(site(repo, today()).status).toBe('changed');
    git(['branch', 'worktree-sync-web'], repo);
    const head = git(['rev-parse', '--short', 'HEAD'], repo);
    const path = join(repo, FACTS);
    writeFileSync(path, readFileSync(path, 'utf8').replace(/Site web .*/, `Site web checked against these facts: ${today()}, at commit ${head}.`).replace(/Verified .*\.\*\*/, `Verified against the code: ${today()}, at commit ${head}.**`));
    commit(repo, 'the sync, merged');
    expect(site(repo, today()).status).toBe('in-step');
  });

  test('is shared by every worktree, and keeps the other sites', () => {
    const { repo, sha } = project();
    const tree = addWorktree(repo, 'sync-web');
    run(tree, '--record', '--surface', 'web', '--sha', sha);
    expect(JSON.parse(readFileSync(join(repo, '.design-harness', 'sync.json'), 'utf8'))).toEqual({ web: { date: today(), sha } });
    expect(withRecord({ docs: { date: '2026-01-01', sha: 'aaaa' } }, 'web', { date: '2026-12-01', sha: 'bbbb' })).toEqual({
      docs: { date: '2026-01-01', sha: 'aaaa' },
      web: { date: '2026-12-01', sha: 'bbbb' },
    });
    expect(withRecord(null, 'web', { date: '2026-12-01', sha: 'bbbb', branch: 'b' })).toEqual({ web: { date: '2026-12-01', sha: 'bbbb', branch: 'b' } });
  });
});

describe("a README's status", () => {
  const readme = (repo) => readReadmes(projectContext(repo))[0];
  const head = (repo) => git(['rev-parse', '--short', 'HEAD'], repo);
  const record = (repo, sha, ...branch) => run(repo, '--record', '--surface', 'readme', '--sha', sha, ...branch);

  test('never, then in step until any commit, the README\'s own included', () => {
    const { repo } = project();
    expect(readme(repo)).toMatchObject({ readme: 'readme', status: 'never', path: 'README.md', branch: 'main' });
    expect(record(repo, head(repo)).status).toBe(0);
    expect(readme(repo)).toMatchObject({ status: 'in-step', commits: 0 });
    change(repo, 'scripts/dev-url.mjs');
    expect(readme(repo)).toMatchObject({ status: 'changed', commits: 1 });
    record(repo, head(repo));
    change(repo, 'README.md');
    expect(readme(repo).status).toBe('changed');
  });

  /** A sync's branch that changed the README, recorded and left unmerged. */
  function synced() {
    const { repo } = project();
    const sha = head(repo);
    git(['switch', '-q', '-c', 'worktree-sync-readme'], repo);
    change(repo, 'README.md', 'the sync');
    git(['switch', '-q', 'main'], repo);
    record(repo, sha, '--branch', 'worktree-sync-readme');
    return repo;
  }

  test('a branch waits until the default branch holds its README, merged or squashed', () => {
    const repo = synced();
    expect(readme(repo)).toMatchObject({ status: 'waiting', waiting: 'worktree-sync-readme', commits: 0 });
    expect(run(repo, '--surface', 'readme').stdout).toContain('0 commits since');
    change(repo, 'app/package.json');
    expect(readme(repo)).toMatchObject({ status: 'waiting', commits: 1 });
    git(['merge', '-q', '--no-edit', 'worktree-sync-readme'], repo);
    expect(readme(repo)).toMatchObject({ status: 'changed', commits: 1, waiting: null });

    const squashed = synced();
    git(['merge', '-q', '--squash', 'worktree-sync-readme'], squashed);
    commit(squashed, 'squashed');
    change(squashed, 'README.md', 'edited since');
    expect(readme(squashed)).toMatchObject({ status: 'changed', waiting: null });
  });

  test('merged with nothing since is in step; a branch that is gone leaves nothing to go by', () => {
    const repo = synced();
    git(['merge', '-q', '--ff-only', 'worktree-sync-readme'], repo);
    expect(readme(repo)).toMatchObject({ status: 'in-step', lost: false });
    git(['branch', '-q', '-D', 'worktree-sync-readme'], repo);
    expect(readme(repo)).toMatchObject({ status: 'changed', lost: true });
  });

  test('its own spelling, a README in a folder, and none', () => {
    const { repo } = project();
    git(['mv', 'README.md', 'Readme.MD'], repo);
    git(['commit', '-q', '-m', 'renamed'], repo);
    expect(readme(repo).path).toBe('Readme.MD');
    const path = join(repo, 'design-harness.json');
    const settings = JSON.parse(readFileSync(path, 'utf8'));
    settings.surfaces.readme.root = 'app';
    writeFileSync(path, JSON.stringify(settings));
    expect(readme(repo)).toMatchObject({ status: 'no-readme', path: null });
    writeFileSync(join(repo, 'app', 'README.md'), '# The app\n');
    commit(repo, 'a README in a folder');
    expect(readme(repo).path).toBe('app/README.md');
  });
});
