/**
 * sync-check: the pure half (the lines read from the facts, the app's pathspec, the
 * record), then the tool run in throwaway repositories holding the fixture project.
 */
import { spawnSync } from 'node:child_process';
import { appendFileSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

import { afterAll, describe, expect, test } from 'vitest';

import { BIN, addWorktree, cleanup, git, makeRepo } from '../../tests/helpers.mjs';
import { appPathspec, daysBetween, defaultBranch, factsPathOf, formatSite, parseArgs, readFacts, withRecord } from './syncCheckLib.mjs';
import { gitIn, readReadmes, readSites, today } from './syncState.mjs';
import { projectContext } from '../../lib/projectRoot.mjs';

afterAll(cleanup);

const FACTS = 'docs/product-facts.md';

/** The fixture project with the facts' stamp on its first commit, and the site's line where given. */
function project({ stamped = '2026-12-01', checked } = {}) {
  const repo = makeRepo({ fixture: true });
  const sha = git(['rev-parse', '--short', 'HEAD'], repo);
  const path = join(repo, FACTS);
  const line = checked ? `\n\nSite web checked against these facts: ${checked}, at commit ${sha}.` : '';
  writeFileSync(path, readFileSync(path, 'utf8').replace(/\*\*Verified .*\*\*/, `**Verified against the code: ${stamped}, at commit ${sha}.**${line}`));
  commit(repo, 'facts');
  return { repo, sha };
}

function commit(repo, message) {
  git(['add', '-A'], repo);
  git(['commit', '-q', '-m', message], repo);
}

function change(repo, file, message = 'change') {
  appendFileSync(join(repo, file), '\n<!-- changed -->\n');
  commit(repo, message);
}

const site = (repo, date = '2026-12-10') => readSites(projectContext(repo), { date })[0];
const run = (repo, ...args) => spawnSync(process.execPath, [BIN, 'sync-check', ...args], { cwd: repo, encoding: 'utf8' });

describe('what the product facts say', () => {
  test("the stamp, the named site's line and the stage", () => {
    const text = [
      '**Verified against the code: 2026-12-01, at commit 0a1b2c3d4.**',
      '**Site web checked against these facts: 2026-11-20, at commit 1111111.**',
      'Site docs checked against these facts: 2026-11-25.',
      'Stage: launched, 2026-10-01.',
    ].join('\n\n');
    expect(readFacts(text, 'web')).toEqual({ stamp: { date: '2026-12-01', sha: '0a1b2c3d4' }, checked: { date: '2026-11-20', sha: '1111111' }, planned: false });
    expect(readFacts(text, 'docs').checked).toEqual({ date: '2026-11-25', sha: null });
    expect(readFacts(text, 'shop').checked).toBeNull();
    expect(readFacts('Stage: early access, 2026-12-14. A visitor asks for access and cannot start alone yet.', 'web').planned).toBe(true);
    expect(readFacts('Stage: waitlist, 2026-12-14. A visitor leaves their address and cannot start alone yet.', 'web').planned).toBe(true);
    expect(readFacts('Stage: being built, 2026-10-01. Not available to customers yet.', 'web').planned).toBe(true);
    expect(readFacts('**Stage: an idea, 2026-10-01.**', 'web').planned).toBe(true);
  });

  test('where they are', () => {
    expect(factsPathOf({ records: 'site', recordPaths: { facts: FACTS } })).toBe(FACTS);
    expect(factsPathOf({ records: 'site' })).toBe('site/product-facts.md');
    expect(factsPathOf({ records: '.' })).toBe('product-facts.md');
  });
});

describe("the app's code", () => {
  const ui = (root) => ({ kind: 'ui', root });
  const web = (root) => ({ kind: 'site', root });

  test("every ui surface's root, without a site or the facts inside one", () => {
    expect(appPathspec({ web: web('site'), app: ui('app') }, FACTS)).toEqual(['app', ':(exclude)app/CLAUDE.md']);
    expect(appPathspec({ web: web('site/'), app: ui('.') }, FACTS)).toEqual(['.', ':(exclude)site', `:(exclude)${FACTS}`, ':(exclude)CLAUDE.md']);
    expect(appPathspec({ web: web('site'), a: ui('apps/a'), b: ui('apps/b') }, 'apps/a/product-facts.md')).toEqual(['apps/a', 'apps/b', ':(exclude)apps/a/product-facts.md', ':(exclude)apps/a/CLAUDE.md', ':(exclude)apps/b/CLAUDE.md']);
  });

  test('a site that holds the app, or shares its root, is not excluded', () => {
    expect(appPathspec({ web: web('.'), app: ui('app') }, FACTS)).toEqual(['app', ':(exclude)app/CLAUDE.md']);
    expect(appPathspec({ web: web('.'), app: ui('.') }, 'product-facts.md')).toEqual(['.', ':(exclude)product-facts.md', ':(exclude)CLAUDE.md']);
  });

  test('null without a ui surface', () => {
    expect(appPathspec({ web: web('site') }, FACTS)).toBeNull();
  });
});

describe("a site's status", () => {
  test('never synced: the commits to the app since the facts were verified', () => {
    const { repo } = project();
    expect(site(repo)).toMatchObject({ site: 'web', branch: 'main', status: 'never', commits: 0, ageDays: 9, planned: false });
    change(repo, 'app/CLAUDE.md');
    expect(site(repo)).toMatchObject({ commits: 0 });
    change(repo, 'app/package.json');
    expect(site(repo)).toMatchObject({ status: 'never', commits: 1 });
  });

  test('changed only by a commit to the app, on the default branch', () => {
    const { repo } = project({ checked: '2026-12-01' });
    expect(site(repo).status).toBe('in-step');
    change(repo, 'site/PRODUCT.md');
    expect(site(repo).status).toBe('in-step');
    git(['switch', '-q', '-c', 'feature'], repo);
    change(repo, 'app/package.json');
    expect(site(repo).status).toBe('in-step');
    git(['switch', '-q', 'main'], repo);
    git(['merge', '-q', '--no-ff', '-m', 'merge', 'feature'], repo);
    expect(site(repo)).toMatchObject({ status: 'changed', commits: 1 });
  });

  test('changed where the commit checked is gone', () => {
    const { repo } = project({ checked: '2026-12-01' });
    const path = join(repo, FACTS);
    writeFileSync(path, readFileSync(path, 'utf8').replace(/(Site web .* commit )[0-9a-f]+/, '$1deadbee'));
    commit(repo, 'rewritten history');
    expect(site(repo)).toMatchObject({ status: 'changed', commits: null });
  });

  test('facts: they were brought up to date after the site was checked', () => {
    const { repo } = project({ stamped: '2026-12-05', checked: '2026-12-01' });
    expect(site(repo).status).toBe('facts');
  });

  test('aged: no app code here, and the last check is past its age', () => {
    const { repo } = project({ checked: '2026-12-01' });
    const path = join(repo, 'design-harness.json');
    const settings = JSON.parse(readFileSync(path, 'utf8'));
    delete settings.surfaces.app;
    writeFileSync(path, JSON.stringify(settings));
    expect(site(repo, '2026-12-10').status).toBe('in-step');
    expect(site(repo, '2027-03-01')).toMatchObject({ status: 'aged', app: false, commits: null });
  });

  test('no-facts: they are not on the default branch', () => {
    const { repo } = project();
    git(['rm', '-q', FACTS], repo);
    git(['commit', '-q', '-m', 'gone'], repo);
    expect(site(repo).status).toBe('no-facts');
  });
});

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

describe('the command', () => {
  test('prints a line per site, or JSON', () => {
    const { repo } = project({ checked: '2026-12-01' });
    const line = run(repo, '--surface', 'web');
    expect(line.status).toBe(0);
    expect(line.stdout).toMatch(/^web: in-step — nothing changed since 2026-12-01 \([0-9a-f]+\) \[main at [0-9a-f]+\]\n$/);
    expect(run(repo).stdout).toMatch(/\nreadme: never — never checked against the repository in this clone \[main at [0-9a-f]+\]\n$/);
    expect(JSON.parse(run(repo, '--json').stdout)).toMatchObject([{ site: 'web', status: 'in-step', appRoots: ['app', ':(exclude)app/CLAUDE.md'] }, { readme: 'readme', status: 'never', path: 'README.md' }]);
    expect(formatSite({ site: 'web', status: 'never', app: true, commits: 2, last: null, branch: 'main', commit: 'aaaa', planned: true })).toBe(
      'web: never — never synced; 2 commits to the app [main at aaaa] (the product is not open yet)',
    );
  });

  test('refuses bad arguments, a surface that is neither a site nor a README, and a project without settings', () => {
    const { repo } = project();
    expect(run(repo, '--nope').status).toBe(1);
    expect(run(repo, '--record', '--sha', 'aaaa').stderr).toContain('--record needs --surface');
    expect(run(repo, '--surface', 'app').status).toBe(2);
    expect(run(makeRepo()).status).toBe(2);
    expect(parseArgs(['--record']).error).toContain('--sha');
    expect(parseArgs(['--sha', 'aaaa']).error).toContain('--record');
  });

  test('counts days, and git answers null where it fails', () => {
    expect(daysBetween('2026-12-01', '2026-12-10')).toBe(9);
    expect(daysBetween('2026-02-28', '2026-03-01')).toBe(1);
    expect(gitIn(makeRepo())(['rev-parse', 'nope'])).toBeNull();
  });
});
