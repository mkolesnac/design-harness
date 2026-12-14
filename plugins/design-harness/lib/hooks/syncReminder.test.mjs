/**
 * The sync reminder: when a site is due one and what it says, then the hook run as
 * Claude Code runs it, in throwaway repositories holding the fixture project.
 */
import { spawnSync } from 'node:child_process';
import { appendFileSync, existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

import { afterAll, describe, expect, test } from 'vitest';

import { PLUGIN_ROOT, addWorktree, cleanup, git, makeRepo } from '../../tests/helpers.mjs';
import { isDue, reminder } from './syncReminderLib.mjs';

afterAll(cleanup);

const row = (over = {}) => ({ site: 'web', status: 'changed', app: true, commits: 3, ageDays: 12, planned: false, waiting: null, last: { date: '2026-12-01', sha: 'aaaa' }, ...over });

describe('when a reminder is due', () => {
  test('the app changed and the last check is a week old', () => {
    expect(isDue(row())).toBe(true);
    expect(isDue(row({ ageDays: 7 }))).toBe(true);
    expect(isDue(row({ ageDays: 6 }))).toBe(false);
    expect(isDue(row({ commits: null }))).toBe(true);
  });

  test('never synced: only where the app changed since the facts were verified', () => {
    expect(isDue(row({ status: 'never' }))).toBe(true);
    expect(isDue(row({ status: 'never', commits: 0 }))).toBe(false);
    expect(isDue(row({ status: 'never', app: false, commits: null, ageDays: 59 }))).toBe(false);
    expect(isDue(row({ status: 'never', app: false, commits: null, ageDays: 61 }))).toBe(true);
    expect(isDue(row({ status: 'never', last: null, ageDays: null }))).toBe(false);
  });

  test('not where nothing changed, the facts are missing, or the product is not available yet', () => {
    expect(isDue(row({ status: 'in-step', commits: 0 }))).toBe(false);
    expect(isDue(row({ status: 'no-facts', last: undefined }))).toBe(false);
    expect(isDue(row({ planned: true }))).toBe(false);
  });
});

describe('what it says', () => {
  const at = { today: '2026-12-13' };

  test('what changed, the command alone, and that nothing is known to be wrong', () => {
    const text = reminder([row()], at);
    expect(text).toContain('the app has changed (3 commits) since the site `web` was last checked against it, on 2026-12-01');
    expect(text).toContain('`/design-harness:sync`, typed with nothing after it');
    expect(text).toContain('do not say that the site is wrong');
    expect(text).toContain('Do not start the command yourself');
    expect(reminder([row({ commits: null })], at)).toContain('the app has changed since');
  });

  test('an update that waits asks for its merge', () => {
    const text = reminder([row({ status: 'waiting', waiting: 'worktree-sync-web' })], at);
    expect(text).toContain('waits on the branch `worktree-sync-web`');
    expect(text).toContain('merging that branch');
    expect(text).not.toContain('/design-harness:sync');
  });

  test('once a day, and nothing where no site is due', () => {
    expect(reminder([row()], { ...at, remindedOn: '2026-12-13' })).toBeNull();
    expect(reminder([row()], { ...at, remindedOn: '2026-12-12' })).not.toBeNull();
    expect(reminder([row({ ageDays: 1 })], at)).toBeNull();
    expect(reminder([], at)).toBeNull();
  });
});

describe('the hook', () => {
  /** The fixture project, its facts verified long ago, its app changed since. */
  function behind() {
    const repo = makeRepo({ fixture: true });
    const sha = git(['rev-parse', '--short', 'HEAD'], repo);
    const facts = join(repo, 'docs/product-facts.md');
    writeFileSync(facts, readFileSync(facts, 'utf8').replace(/\*\*Verified .*\*\*/, `**Verified against the code: 2026-01-10, at commit ${sha}.**`));
    appendFileSync(join(repo, 'app/package.json'), '\n');
    git(['add', '-A'], repo);
    git(['commit', '-q', '-m', 'wip'], repo);
    return repo;
  }
  function start(cwd, { source = 'startup', env = {} } = {}) {
    const base = { ...process.env };
    delete base.CLAUDE_CODE_REMOTE;
    delete base.CLAUDE_PROJECT_DIR;
    const r = spawnSync(process.execPath, [join(PLUGIN_ROOT, 'hooks', 'remind-sync.mjs')], {
      input: JSON.stringify({ hook_event_name: 'SessionStart', source, cwd }),
      encoding: 'utf8',
      cwd,
      env: { ...base, ...env },
    });
    expect(r.status).toBe(0);
    expect(r.stderr).toBe('');
    return r.stdout;
  }

  test('reminds a new session once a day', () => {
    const repo = behind();
    const out = JSON.parse(start(repo)).hookSpecificOutput;
    expect(out.hookEventName).toBe('SessionStart');
    expect(out.additionalContext).toContain('1 commit)');
    expect(start(repo)).toBe('');
  });

  test('is silent in a resumed session, a worktree, a cloud session, and a project without settings', () => {
    const repo = behind();
    expect(start(repo, { source: 'resume' })).toBe('');
    expect(start(addWorktree(repo, 'other'))).toBe('');
    expect(start(repo, { env: { CLAUDE_CODE_REMOTE: 'true' } })).toBe('');
    expect(start(makeRepo())).toBe('');
    expect(existsSync(join(repo, '.design-harness'))).toBe(false);
    expect(start(repo)).not.toBe('');
  });

  test('is installed on the start of a new session', () => {
    const hooks = JSON.parse(readFileSync(join(PLUGIN_ROOT, 'hooks', 'hooks.json'), 'utf8')).hooks.SessionStart;
    expect(hooks).toHaveLength(1);
    expect(hooks[0].matcher).toBe('startup');
    expect(hooks[0].hooks[0].command).toContain('hooks/remind-sync.mjs');
  });
});
