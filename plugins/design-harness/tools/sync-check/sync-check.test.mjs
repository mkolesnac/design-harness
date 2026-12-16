/**
 * sync-check: the pure half (the lines read from the facts, the app's pathspec, the
 * record), then the tool run in throwaway repositories holding the fixture project: a site's
 * status and the command. The branches, the record and a README: `syncRecord.test.mjs`.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

import { afterAll, describe, expect, test } from 'vitest';

import { cleanup, git, makeRepo } from '../../tests/helpers.mjs';
import { appPathspec, daysBetween, factsPathOf, formatSite, parseArgs, readFacts } from './syncCheckLib.mjs';
import { gitIn } from './syncState.mjs';
import { FACTS, change, commit, project, run, site } from './syncCheckTestHelpers.mjs';

afterAll(cleanup);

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
