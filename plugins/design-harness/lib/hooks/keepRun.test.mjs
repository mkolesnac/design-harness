/**
 * The keep-run hook, run as Claude Code runs it (a JSON payload on stdin) in throwaway
 * repositories, with a run started by `design-harness run`.
 */
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

import { afterAll, describe, expect, test } from 'vitest';

import { BIN, PLUGIN_ROOT, addWorktree, cleanup, makeRepo, tempDir } from '../../tests/helpers.mjs';

afterAll(cleanup);

function runHook(payload, env = {}) {
  const base = { ...process.env };
  delete base.CLAUDE_CODE_REMOTE;
  delete base.CLAUDE_PROJECT_DIR;
  const r = spawnSync(process.execPath, [join(PLUGIN_ROOT, 'hooks', 'keep-run.mjs')], {
    input: JSON.stringify(payload), encoding: 'utf8', cwd: payload.cwd, env: { ...base, ...env },
  });
  return { code: r.status, said: r.stdout + r.stderr };
}

function started(session = 's1') {
  const repo = makeRepo();
  const r = spawnSync(process.execPath, [BIN, 'run', 'start', '--command', 'create-site', '--scratch', tempDir()], {
    cwd: repo, encoding: 'utf8', env: { ...process.env, CLAUDE_CODE_SESSION_ID: session, CLAUDE_PID: '' },
  });
  const id = /^run: (\S+)$/m.exec(r.stdout)[1];
  return { repo, folder: /^folder: (.+)$/m.exec(r.stdout)[1], dir: join(repo, '.design-harness', 'runs', id) };
}

const asked = (cwd, question, answer, session = 's1') => ({
  session_id: session, cwd, hook_event_name: 'PostToolUse', tool_name: 'AskUserQuestion',
  tool_input: { questions: [{ question, header: 'Q', options: [{ label: 'One' }, { label: 'Two' }] }] },
  tool_response: { questions: [], answers: { [question]: answer } },
});
const answers = (dir) => (existsSync(join(dir, 'answers.jsonl')) ? readFileSync(join(dir, 'answers.jsonl'), 'utf8') : '');

describe('keep-run', () => {
  test("saves the owner's answer in their words, and the run's folder, before the settings exist", () => {
    const { repo, folder, dir } = started();
    writeFileSync(join(folder, 'sheet.txt'), 'x');
    expect(runHook(asked(repo, 'Which look?', 'Two, but „calmer"'))).toEqual({ code: 0, said: '' });
    expect(JSON.parse(answers(dir))).toMatchObject({ question: 'Which look?', answer: 'Two, but „calmer"' });
    expect(readdirSync(join(dir, 'files'))).toEqual(['sheet.txt']);
  });

  test('finds the run from a worktree of the project', () => {
    const { repo, dir } = started();
    runHook(asked(addWorktree(repo, 'w'), 'Which look?', 'One'));
    expect(answers(dir)).toContain('One');
  });

  test('a password never reaches the disk', () => {
    const { repo, dir } = started();
    runHook(asked(repo, "The account's e-mail and password?", 'ann@example.com hunter2'));
    expect(answers(dir)).not.toMatch(/hunter2|ann@example/);
    expect(answers(dir)).toContain('not saved');
  });

  test("saves the folder when an agent returns and when the session ends", () => {
    const { repo, folder, dir } = started();
    for (const [event, file] of [['SubagentStop', 'a.txt'], ['SessionEnd', 'b.txt']]) {
      writeFileSync(join(folder, file), 'x');
      runHook({ session_id: 's1', cwd: repo, hook_event_name: event });
      expect(existsSync(join(dir, 'files', file)), event).toBe(true);
    }
  });

  test('another session, a cloud session and a broken payload save nothing and say nothing', () => {
    const { repo, dir } = started();
    expect(runHook(asked(repo, 'Which look?', 'One', 's2'))).toEqual({ code: 0, said: '' });
    expect(runHook(asked(repo, 'Which look?', 'One'), { CLAUDE_CODE_REMOTE: 'true' })).toEqual({ code: 0, said: '' });
    expect(runHook({ cwd: repo })).toEqual({ code: 0, said: '' });
    expect(answers(dir)).toBe('');
    expect(runHook(asked(tempDir(), 'Which look?', 'One'))).toEqual({ code: 0, said: '' });
  });

  test('hooks.json starts it on the three events', () => {
    const { hooks, description } = JSON.parse(readFileSync(join(PLUGIN_ROOT, 'hooks', 'hooks.json'), 'utf8'));
    const starts = (event) => hooks[event].filter((h) => h.hooks.some((x) => x.command.includes('keep-run.mjs'))).map((h) => h.matcher);
    expect([starts('PostToolUse'), starts('SubagentStop'), starts('SessionEnd')]).toEqual([['AskUserQuestion'], [undefined], [undefined]]);
    expect(description).toContain('keep-run');
  });
});
