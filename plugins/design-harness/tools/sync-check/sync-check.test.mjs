/**
 * sync-check, run in throwaway repositories holding the fixture project: the default branch, the
 * record a sync leaves, a README's status and the command.
 */
import { spawnSync } from 'node:child_process';
import { appendFileSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

import { afterAll, describe, expect, test } from 'vitest';

import { projectContext } from '../../lib/projectRoot.mjs';
import { BIN, addWorktree, cleanup, git, makeRepo } from '../../tests/helpers.mjs';
import { defaultBranch, parseArgs, withRecord } from './syncCheckLib.mjs';
import { gitIn, readReadmes, today } from './syncState.mjs';

afterAll(cleanup);

const run = (repo, ...args) => spawnSync(process.execPath, [BIN, 'sync-check', ...args], { cwd: repo, encoding: 'utf8' });

function commit(repo, message) {
  git(['add', '-A'], repo);
  git(['commit', '-q', '-m', message], repo);
}

function change(repo, file, message = 'change') {
  appendFileSync(join(repo, file), '\n<!-- changed -->\n');
  commit(repo, message);
}

describe('the default branch', () => {
  /** A project whose remote copy of `main` is the clone's own, as after a pull. */
  function cloned() {
    const repo = makeRepo({ fixture: true });
    const fetched = () => git(['update-ref', 'refs/remotes/origin/main', 'HEAD'], repo);
    fetched();
    git(['symbolic-ref', 'refs/remotes/origin/HEAD', 'refs/remotes/origin/main'], repo);
    return { repo, fetched, branch: () => defaultBranch(gitIn(repo)) };
  }

  test("the remote's copy where the clone's own is only behind it", () => {
    const { repo, fetched, branch } = cloned();
    expect(branch()).toBe('main');
    change(repo, 'app/package.json');
    fetched();
    expect(branch()).toBe('main');
    git(['reset', '-q', '--hard', 'HEAD~1'], repo);
    expect(branch()).toBe('origin/main');
    git(['symbolic-ref', '--delete', 'refs/remotes/origin/HEAD'], repo);
    expect(branch()).toBe('origin/main');
  });

  test('its own where it holds commits the remote lacks', () => {
    const { repo, fetched, branch } = cloned();
    change(repo, 'app/package.json', 'merged here, not pushed');
    expect(branch()).toBe('main');
    fetched();
    git(['reset', '-q', '--hard', 'HEAD~1'], repo);
    change(repo, 'README.md', 'diverged');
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

describe("a README's status", () => {
  const readme = (repo) => readReadmes(projectContext(repo))[0];
  const head = (repo) => git(['rev-parse', '--short', 'HEAD'], repo);
  const record = (repo, sha, ...branch) => run(repo, '--record', '--surface', 'readme', '--sha', sha, ...branch);

  test('never, then in step until any commit, the README\'s own included', () => {
    const repo = makeRepo({ fixture: true });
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
    const repo = makeRepo({ fixture: true });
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
    const repo = makeRepo({ fixture: true });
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

  test('the record is shared by every worktree, and keeps the others', () => {
    const repo = makeRepo({ fixture: true });
    const sha = head(repo);
    record(addWorktree(repo, 'sync-readme'), sha);
    expect(JSON.parse(readFileSync(join(repo, '.design-harness', 'sync.json'), 'utf8'))).toEqual({ readme: { date: today(), sha } });
    expect(withRecord({ docs: { date: '2026-01-01', sha: 'aaaa' } }, 'readme', { date: '2026-12-01', sha: 'bbbb' })).toEqual({
      docs: { date: '2026-01-01', sha: 'aaaa' },
      readme: { date: '2026-12-01', sha: 'bbbb' },
    });
    expect(withRecord(null, 'readme', { date: '2026-12-01', sha: 'bbbb', branch: 'b' })).toEqual({ readme: { date: '2026-12-01', sha: 'bbbb', branch: 'b' } });
  });
});

describe('the command', () => {
  test('prints a line per README, or JSON', () => {
    const repo = makeRepo({ fixture: true });
    expect(run(repo).stdout).toMatch(/^readme: never — never checked against the repository in this clone \[main at [0-9a-f]+\]\n$/);
    expect(JSON.parse(run(repo, '--json').stdout)).toMatchObject([{ readme: 'readme', status: 'never', path: 'README.md' }]);
  });

  test('refuses bad arguments, a surface that is not a README, and a project without settings', () => {
    const repo = makeRepo({ fixture: true });
    expect(run(repo, '--nope').status).toBe(1);
    expect(run(repo, '--record', '--sha', 'aaaa').stderr).toContain('--record needs --surface');
    expect(run(repo, '--surface', 'app').status).toBe(2);
    expect(run(makeRepo()).status).toBe(2);
    expect(parseArgs(['--record']).error).toContain('--sha');
    expect(parseArgs(['--sha', 'aaaa']).error).toContain('--record');
    expect(gitIn(makeRepo())(['rev-parse', 'nope'])).toBeNull();
  });
});
