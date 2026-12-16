/**
 * run: the pure half (arguments, the answers that are never saved, the moved paths), then
 * the tool run as a session runs it, in throwaway repositories: a run saved by one session
 * and resumed, finished or thrown away by another.
 */
import { spawn, spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

import { afterAll, describe, expect, test } from 'vitest';

import { BIN, addWorktree, cleanup, git, makeRepo, tempDir } from '../../tests/helpers.mjs';
import { WITHHELD, ago, answersOf, formatRun, holderOf, isPick, isReported, mayHoldSecret, movePaths, newId, notesHoldStep, parseArgs, withStep } from './runLib.mjs';
import { copyFolder, processStart } from './runStore.mjs';

const children = [];
afterAll(() => {
  for (const c of children) c.kill();
  cleanup();
});

/** A process that stays alive, standing in for a Claude window. */
function windowProcess() {
  const c = spawn(process.execPath, ['-e', 'setInterval(() => {}, 1000)'], { stdio: 'ignore' });
  children.push(c);
  return c.pid;
}
/** Process numbers no system gives out, one per session that has ended. */
let gone = 2 ** 22;
const GONE = gone;

/** One Claude session: its id, its process, its scratchpad. */
function session(name, { pid = (gone += 1) } = {}) {
  const scratch = tempDir('dh-scratch-');
  const run = (cwd, ...args) => {
    const r = spawnSync(process.execPath, [BIN, 'run', ...args], {
      cwd, encoding: 'utf8', env: { ...process.env, CLAUDE_CODE_SESSION_ID: name, CLAUDE_PID: String(pid) },
    });
    return { code: r.status, out: r.stdout, err: r.stderr };
  };
  return { name, scratch, run };
}

const idOf = (out) => /^run: (\S+)$/m.exec(out)[1];
const folderOf = (out) => /^folder: (.+)$/m.exec(out)[1];
const record = (repo, id) => join(repo, '.design-harness', 'runs', id);

function start(s, repo, ...args) {
  const r = s.run(repo, 'start', '--command', 'improve', '--scratch', s.scratch, '--surface', 'web', '--scope', 'web/pricing', '--words', "the price doesn't convince", ...args);
  expect(r.err).toBe('');
  return { id: idOf(r.out), folder: folderOf(r.out), out: r.out };
}

function note(folder, ...steps) {
  writeFileSync(join(folder, 'run.md'), steps.map((x) => `## ${x}\n\nWhat it found.\n`).join('\n'));
}

describe('the arguments', () => {
  test('each command takes its own options', () => {
    expect(parseArgs(['start', '--command', 'improve', '--scratch', '/s', '--auto'])).toEqual({ verb: 'start', command: 'improve', scratch: '/s', auto: true });
    expect(parseArgs(['resume', '20261214-7f3a', '--scratch', '/s', '--take-over'])).toEqual({ verb: 'resume', id: '20261214-7f3a', scratch: '/s', 'take-over': true });
    expect(parseArgs(['finish'])).toEqual({ verb: 'finish' });
    expect(parseArgs(['start', '--command', 'create-site', '--scratch', '/s', '--part-of', '20261214-7f3a']).command).toBe('create-site');
    expect(parseArgs(['list', '--part-of', '20261214-7f3a'])).toEqual({ verb: 'list', 'part-of': '20261214-7f3a' });
  });

  test.each([
    [[], 'no command'], [['begin'], 'unknown command'], [['start', '--scratch', '/s'], '--command'], [['start', '--command', 'lessons', '--scratch', '/s'], '--command'],
    [['start', '--command', 'setup'], '--scratch'], [['resume', '--scratch', '/s'], 'id'], [['resume', '../x', '--scratch', '/s'], 'not a run'], [['discard'], 'id'],
    [['save', '--step', ' '], 'name'], [['save', '--all'], 'unknown option'], [['start', '--command', 'setup', '--scratch', '/s', '--replace', '..'], 'not a run'],
    [['list', '--part-of', 'x'], 'not a run'],
  ])('%j is refused', (argv, message) => {
    expect(parseArgs(argv).error).toContain(message);
  });
});

describe('what is never saved', () => {
  const ask = (question, options = [], header = '') => ({ question, header, options: options.map((label) => ({ label })) });

  test.each([
    ["The account's e-mail and password?", []],
    ['Which account should the run use?', ["I'll sign in myself in the browser"]],
    ['Image generation needs keys of your own. Paste them into the file, then answer.', ["I've pasted them (Recommended)"]],
  ])('the answer to „%s"', (question, options) => {
    expect(mayHoldSecret(ask(question, options), 'x')).toBe(true);
  });

  test('an answer that looks like a key, whatever was asked', () => {
    expect(mayHoldSecret(ask('Which argument?'), 'sk-proj-abcdefghijklmnop')).toBe(true);
  });

  test('a design choice is saved', () => {
    for (const q of ['Which argument?', 'Which design language?', 'Which of the sites on sheet 1 look well made to you? Tick any.', 'What can a convinced visitor do today?']) {
      expect(mayHoldSecret(ask(q, ['Start using it', 'Keep exploring']), 'the second, quieter'), q).toBe(false);
    }
  });

  test("the owner's words are kept whole; a withheld answer says only that it was given", () => {
    const input = { questions: [ask('Which argument?', ['A', 'B']), ask('The password?'), ask('Not answered?')] };
    const response = { answers: { 'Which argument?': 'A, but „shorter"\nand no exclamation marks', 'The password?': 'hunter2' }, annotations: { 'Which argument?': { notes: 'see my draft' }, 'The password?': { notes: 'hunter2' } } };
    const saved = answersOf(input, response);
    expect(saved).toEqual([
      { question: 'Which argument?', options: ['A', 'B'], answer: 'A, but „shorter"\nand no exclamation marks', note: 'see my draft' },
      { question: 'The password?', options: [], answer: WITHHELD },
    ]);
    expect(JSON.stringify(saved)).not.toContain('hunter2');
    expect(answersOf(input, 'The user declined')).toEqual([]);
  });
});

describe('a pick', () => {
  const labels = ['A, the two lanes', 'B', "I'll sign in myself in the browser"];

  test('is the labels offered and nothing else', () => {
    for (const a of ['B', 'A, the two lanes', 'A, the two lanes, B']) expect(isPick(a, labels), a).toBe(true);
    for (const a of ['', 'B, but calmer', 'C', 'A', 'ann@example.com hunter2']) expect(isPick(a, labels), a).toBe(false);
  });

  test('is saved whatever was asked; typed words on such a question are not', () => {
    const save = (question, answer, notes) => answersOf(
      { questions: [{ question, options: labels.map((label) => ({ label })) }] },
      { answers: { [question]: answer }, annotations: { [question]: { notes } } },
    )[0];
    expect(save('Which design for the sign-in page?', 'B').answer).toBe('B');
    expect(save('How should runs sign in?', labels[2]).answer).toBe(labels[2]);
    expect(save('Which parts of the sign-in page?', ['A, the two lanes', 'B']).answer).toBe('A, the two lanes, B');
    expect(save('How should runs sign in?', 'ann@example.com hunter2').answer).toBe(WITHHELD);
    expect(save('How should runs sign in?', 'B', 'hunter2')).toEqual({ question: 'How should runs sign in?', options: labels, answer: 'B' });
  });
});

describe('the pure rest', () => {
  test('a listed run names its surface, so a setup cut short is matched to what it was setting up', () => {
    const run = { id: 'r1', command: 'setup', surface: 'web', scope: null, words: '', auto: false, created: '2026-12-15T10:00:00Z', steps: [], tree: null };
    const rest = { holder: 'free', saved: Date.parse(run.created), now: Date.parse(run.created), answers: [] };
    expect(formatRun(run, rest)).toContain('\n  surface: web\n  request: (none)\n');
    expect(formatRun({ ...run, surface: null }, rest)).not.toContain('surface:');
  });

  test('paths move, a longer name that starts alike does not', () => {
    expect(movePaths('<img src="/a/r1/x.png"> /a/r1-old/y /a/r1', ['/a/r1'], '/b/r1')).toBe('<img src="/b/r1/x.png"> /a/r1-old/y /b/r1');
    expect(movePaths('/private/t/r1/x /t/r1/x', ['/t/r1', '/private/t/r1'], '/n')).toBe('/n/x /n/x');
  });

  test("a run's id says nothing of the page", () => expect(newId(new Date(2026, 11, 14), '7f3a')).toBe('20261214-7f3a'));

  test('a step is recorded once, where it was last finished', () => {
    expect(withStep([{ name: '2' }, { name: '3' }], { name: '2', at: 'x' })).toEqual([{ name: '3' }, { name: '2', at: 'x' }]);
  });

  test('only the report ends a run, whatever its number', () => {
    const at = (...names) => isReported({ steps: names.map((name) => ({ name })) });
    expect([at('7 — Report'), at('7 — web: Check', '8 — Report')]).toEqual([true, true]);
    expect([at('7 — web: Check'), at('6 — Verify'), at('8 — Record')]).toEqual([false, false, false]);
  });

  test("the notes hold a step only under its own heading", () => {
    expect(notesHoldStep('## 3 — Diagnose\n\ntext', '3 — Diagnose')).toBe(true);
    expect(notesHoldStep('then 3 — Diagnose ran', '3 — Diagnose')).toBe(false);
  });

  test('who holds a run', () => {
    const run = { session: 'a', pid: 5, pidStart: 'x' };
    const me = { session: 'b', pid: 9, pidStart: 'y' };
    const yes = () => true;
    expect(holderOf(run, { session: 'a', pid: 9, alive: yes })).toBe('here');
    expect(holderOf(run, { session: 'b', pid: 5, pidStart: 'x', alive: yes })).toBe('here');
    expect(holderOf(run, { session: 'b', pid: 5, pidStart: 'after a restart', alive: () => false })).toBe('free');
    expect(holderOf(run, { ...me, alive: yes })).toBe('elsewhere');
    expect(holderOf(run, { ...me, alive: () => false })).toBe('free');
  });

  test('how long ago', () => {
    expect([60e3, 59 * 60e3, 3 * 3600e3, 4 * 86400e3].map(ago)).toEqual(['1 minute ago', '59 minutes ago', '3 hours ago', '4 days ago']);
  });

  test('a copy skips installed packages, and copies a file once', () => {
    const from = tempDir();
    const to = tempDir();
    mkdirSync(join(from, 'a', 'node_modules'), { recursive: true });
    writeFileSync(join(from, 'a', 'x.txt'), 'x');
    writeFileSync(join(from, 'a', 'node_modules', 'y.js'), 'y');
    expect(copyFolder(from, to)).toBe(1);
    expect(copyFolder(from, to)).toBe(0);
    expect(existsSync(join(to, 'a', 'node_modules'))).toBe(false);
  });

  test('a running process has a start time', () => {
    expect(processStart(process.pid)).toBeTruthy();
    expect(processStart(GONE)).toBeNull();
  });
});

describe('a run saved by one session and resumed by another', () => {
  test('its request, steps and files come back, under the new session\'s paths', () => {
    const repo = makeRepo();
    const one = session('one');
    const { id, folder } = start(one, repo);
    mkdirSync(join(folder, 'mocks'));
    writeFileSync(join(folder, 'mocks', 'a.html'), `<img src="${folder}/shot.png">`);
    writeFileSync(join(folder, 'shot.png'), Buffer.from([0x89, 0x50, 0, 1]));
    note(folder, '2 — Capture');
    expect(one.run(repo, 'save', '--step', '2 — Capture').code).toBe(0);
    rmSync(one.scratch, { recursive: true });

    const two = session('two');
    const listed = two.run(repo, 'list', '--command', 'improve').out;
    expect(listed).toContain(id);
    expect(listed).toContain("the price doesn't convince");
    expect(listed).toContain('free to resume');

    const r = two.run(repo, 'resume', id, '--scratch', two.scratch);
    expect(r.err).toBe('');
    expect(r.out).toContain('finished steps: 2 — Capture');
    const there = folderOf(r.out);
    expect(there.startsWith(two.scratch)).toBe(true);
    expect(readFileSync(join(there, 'mocks', 'a.html'), 'utf8')).toBe(`<img src="${there}/shot.png">`);
    expect(readFileSync(join(there, 'shot.png'))).toEqual(Buffer.from([0x89, 0x50, 0, 1]));

    // The old session no longer holds it; a third can take it up after the second ends.
    expect(one.run(repo, 'save', '--id', id).code).toBe(3);
    rmSync(two.scratch, { recursive: true });
    const three = session('three');
    const last = three.run(repo, 'resume', id, '--scratch', three.scratch).out;
    expect(readFileSync(join(folderOf(last), 'mocks', 'a.html'), 'utf8')).toBe(`<img src="${folderOf(last)}/shot.png">`);
  });

  test('the same scratchpad, emptied meanwhile, is filled again', () => {
    const repo = makeRepo();
    const one = session('one');
    const { id, folder } = start(one, repo);
    note(folder, '2 — Capture');
    expect(one.run(repo, 'save', '--step', '2 — Capture').code).toBe(0);
    rmSync(folder, { recursive: true });
    const r = session('two').run(repo, 'resume', id, '--scratch', one.scratch);
    expect(r.err).toBe('');
    expect(folderOf(r.out)).toBe(folder);
    expect(readFileSync(join(folder, 'run.md'), 'utf8')).toContain('## 2 — Capture');
  });

  test('a step is not recorded until the notes say what it found', () => {
    const repo = makeRepo();
    const one = session('one');
    const { folder } = start(one, repo);
    const r = one.run(repo, 'save', '--step', '3 — Diagnose');
    expect(r.code).toBe(1);
    expect(r.err).toContain('run.md');
    note(folder, '3 — Diagnose');
    expect(one.run(repo, 'save', '--step', '3 — Diagnose').code).toBe(0);
  });

  test('a run open in another window is not taken without being told to', () => {
    const repo = makeRepo();
    const one = session('one', { pid: windowProcess() });
    const { id } = start(one, repo);
    const two = session('two');
    expect(two.run(repo, 'list').out).toContain('STILL OPEN');
    expect(two.run(repo, 'resume', id, '--scratch', two.scratch).code).toBe(3);
    expect(two.run(repo, 'discard', id).code).toBe(3);
    expect(two.run(repo, 'resume', id, '--scratch', two.scratch, '--take-over').code).toBe(0);
  });

  test("the project's changes since the start are named", () => {
    const repo = makeRepo();
    const one = session('one');
    const { id } = start(one, repo);
    writeFileSync(join(repo, 'price.txt'), '1');
    git(['add', '-A'], repo);
    git(['commit', '-q', '-m', 'price'], repo);
    const two = session('two');
    expect(two.run(repo, 'resume', id, '--scratch', two.scratch).out).toMatch(/changed in the project since the run started: 1\n- price\.txt/);
  });
});

describe("the run's own worktree", () => {
  /** A run that made a worktree, finished a step with an uncommitted edit, then was cut short in the next. */
  function interrupted() {
    const repo = makeRepo();
    writeFileSync(join(repo, 'page.html'), 'today\n');
    git(['add', '-A'], repo);
    git(['commit', '-q', '-m', 'page'], repo);
    const one = session('one');
    const { id, folder } = start(one, repo);
    const tree = addWorktree(repo, 'pricing');
    note(folder, '1 — Worktree', '5 — Build, phase 1');
    expect(one.run(tree, 'save', '--step', '1 — Worktree', '--entered-tree').code).toBe(0);
    writeFileSync(join(tree, 'page.html'), 'phase 1\n');
    writeFileSync(join(tree, 'record.md'), 'kept\n');
    expect(one.run(tree, 'save', '--step', '5 — Build, phase 1').code).toBe(0);
    return { repo, id, tree, one };
  }

  test("goes back to what a part's last finished step left there, not only its own", () => {
    const repo = makeRepo();
    const one = session('one');
    const whole = idOf(one.run(repo, 'start', '--command', 'create-site', '--scratch', one.scratch).out);
    const tree = addWorktree(repo, 'create-site');
    const wholeFolder = join(one.scratch, whole);
    note(wholeFolder, '2 — The worktree');
    expect(one.run(tree, 'save', '--step', '2 — The worktree', '--entered-tree').code).toBe(0);
    const part = start(one, tree, '--part-of', whole);
    note(part.folder, '3 — Diagnose');
    writeFileSync(join(tree, 'copy-examples.md'), 'written by the part\n');
    expect(one.run(tree, 'save', '--step', '3 — Diagnose').code).toBe(0);
    writeFileSync(join(tree, 'half.css'), 'x\n');
    const two = session('two');
    const r = two.run(repo, 'resume', whole, '--scratch', two.scratch);
    expect(r.err).toBe('');
    expect(readFileSync(join(tree, 'copy-examples.md'), 'utf8')).toBe('written by the part\n');
    expect(existsSync(join(tree, 'half.css'))).toBe(false);
    expect(git(['show', `refs/design-harness/aside/${whole}:half.css`], repo)).toBe('x');
  });

  test("a creation taken over from another window brings its parts with it", () => {
    const repo = makeRepo();
    const one = session('one', { pid: windowProcess() });
    const whole = idOf(one.run(repo, 'start', '--command', 'create-site', '--scratch', one.scratch).out);
    const page = start(one, repo, '--part-of', whole);
    const other = start(one, repo, '--part-of', whole);
    const two = session('two');
    expect(two.run(repo, 'resume', page.id, '--scratch', two.scratch).code).toBe(3);
    expect(two.run(repo, 'discard', other.id).code).toBe(3);
    expect(two.run(repo, 'resume', whole, '--scratch', two.scratch, '--take-over').code).toBe(0);
    expect(two.run(repo, 'resume', page.id, '--scratch', two.scratch).code).toBe(0);
    expect(two.run(repo, 'discard', other.id).code).toBe(0);
  });

  test("the files a creation's own setup committed are not the project's changes since", () => {
    const repo = makeRepo();
    const one = session('one');
    const whole = idOf(one.run(repo, 'start', '--command', 'create-site', '--scratch', one.scratch).out);
    writeFileSync(join(repo, 'PRODUCT.md'), 'set up\n');
    git(['add', '-A'], repo);
    git(['commit', '-q', '-m', 'set up'], repo);
    const tree = addWorktree(repo, 'create-site-3');
    note(join(one.scratch, whole), '2 — The worktree');
    expect(one.run(tree, 'save', '--step', '2 — The worktree', '--entered-tree').code).toBe(0);
    const two = session('two');
    expect(two.run(repo, 'resume', whole, '--scratch', two.scratch).out).toContain('since the run started: 0');
    writeFileSync(join(repo, 'later.md'), 'x\n');
    git(['add', '-A'], repo);
    git(['commit', '-q', '-m', 'later'], repo);
    const three = session('three');
    const later = three.run(repo, 'resume', whole, '--scratch', three.scratch).out;
    expect(later).toContain('since the run started: 1\n- later.md');
  });

  test("a part resumed in a tree it did not make names the commits made after its last step", () => {
    const repo = makeRepo();
    const one = session('one');
    const whole = idOf(one.run(repo, 'start', '--command', 'create-site', '--scratch', one.scratch).out);
    const tree = addWorktree(repo, 'create-site-2');
    note(join(one.scratch, whole), '2 — The worktree');
    expect(one.run(tree, 'save', '--step', '2 — The worktree', '--entered-tree').code).toBe(0);
    const part = start(one, tree, '--part-of', whole);
    note(part.folder, '3 — Diagnose');
    expect(one.run(tree, 'save', '--step', '3 — Diagnose').code).toBe(0);
    writeFileSync(join(tree, 'page.html'), 'phase 1\n');
    git(['add', '-A'], tree);
    git(['commit', '-q', '-m', 'build phase 1'], tree);
    const two = session('two');
    expect(two.run(repo, 'resume', whole, '--scratch', two.scratch).out).toContain('build phase 1');
    expect(two.run(repo, 'resume', part.id, '--scratch', two.scratch).out).toContain('build phase 1');
  });

  test('goes back to what the last finished step left, the interrupted edits put aside', () => {
    const { repo, id, tree } = interrupted();
    writeFileSync(join(tree, 'page.html'), 'half of phase 2\n');
    writeFileSync(join(tree, 'half.css'), 'x\n');
    const two = session('two');
    const r = two.run(repo, 'resume', id, '--scratch', two.scratch);
    expect(r.err).toBe('');
    expect(readFileSync(join(tree, 'page.html'), 'utf8')).toBe('phase 1\n');
    expect(readFileSync(join(tree, 'record.md'), 'utf8')).toBe('kept\n');
    expect(existsSync(join(tree, 'half.css'))).toBe(false);
    expect(r.out).toContain(`put aside: refs/design-harness/aside/${id}`);
    expect(git(['show', `refs/design-harness/aside/${id}:half.css`], repo)).toBe('x');
    expect(git(['show', `refs/design-harness/aside/${id}:page.html`], repo)).toBe('half of phase 2');
    expect(git(['diff', '--cached', '--name-only'], tree)).toBe('');
  });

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

describe('a server the earlier session left running', () => {
  const ended = (c) => c.exitCode !== null || c.signalCode !== null || new Promise((done) => { c.on('exit', () => done(true)); });

  /** A server listening from `cwd`, in a process of its own; resolves once it listens. */
  async function server(cwd) {
    const c = spawn(process.execPath, ['-e', "const s = require('http').createServer().listen(0, '127.0.0.1', () => console.log(s.address().port))"], { cwd, stdio: ['ignore', 'pipe', 'ignore'], detached: true });
    children.push(c);
    const port = await new Promise((done) => { c.stdout.once('data', (d) => done(String(d).trim())); });
    return { c, port };
  }

  function made() {
    const repo = makeRepo();
    const one = session('one');
    const { id } = start(one, repo);
    const tree = addWorktree(repo, 'served');
    one.run(tree, 'save', '--entered-tree');
    return { repo, id, tree };
  }

  test("is stopped where it runs from the run's own worktree, and no other is", async () => {
    const { repo, id, tree } = made();
    mkdirSync(join(tree, 'site'));
    const left = await server(join(tree, 'site'));
    const other = await server(repo);
    const two = session('two');
    const { out, err } = two.run(repo, 'resume', id, '--scratch', two.scratch);
    expect(err).toBe('');
    expect(out).toContain(`stopped the server the earlier session left running: 127.0.0.1:${left.port}`);
    expect(await ended(left.c)).toBe(true);
    expect(other.c.exitCode).toBeNull();
    expect(out).not.toContain(other.port);
  });

  test('is stopped before its worktree is thrown away', async () => {
    const { repo, id, tree } = made();
    const left = await server(tree);
    expect(session('two').run(repo, 'discard', id).out).toContain(`the server at 127.0.0.1:${left.port}`);
    expect(await ended(left.c)).toBe(true);
    expect(existsSync(tree)).toBe(false);
  });

  test('is left alone in a worktree the run did not make', async () => {
    const repo = makeRepo();
    const tree = addWorktree(repo, 'theirs');
    const one = session('one');
    const { id } = start(one, tree);
    one.run(tree, 'save');
    const theirs = await server(tree);
    const two = session('two');
    expect(two.run(repo, 'resume', id, '--scratch', two.scratch).out).not.toContain('stopped');
    expect(two.run(repo, 'discard', id).code).toBe(0);
    expect(theirs.c.exitCode).toBeNull();
  });
});

describe('the end of a run', () => {
  test('a reported run is not offered, and goes once its branch is merged', () => {
    const repo = makeRepo();
    const one = session('one');
    const { id, folder } = start(one, repo);
    const tree = addWorktree(repo, 'done');
    note(folder, '1 — Worktree', '7 — Report');
    expect(one.run(tree, 'save', '--step', '1 — Worktree', '--entered-tree').code).toBe(0);
    writeFileSync(join(tree, 'page.html'), 'new\n');
    git(['add', '-A'], tree);
    git(['commit', '-q', '-m', 'built'], tree);
    expect(one.run(tree, 'save', '--step', '7 — Report').code).toBe(0);
    const two = session('two');
    expect(two.run(repo, 'list').out).toContain('no unfinished run');
    expect(two.run(repo, 'list', '--all').out).toContain(id);
    git(['merge', '-q', '--ff-only', 'wt-done'], repo);
    expect(two.run(repo, 'list', '--all').out).toContain('no unfinished run');
    expect(existsSync(record(repo, id))).toBe(false);
    expect(existsSync(tree)).toBe(true);
  });

  test("a run that replaces another starts with that one's answers", () => {
    const repo = makeRepo();
    const one = session('one');
    const { id } = start(one, repo);
    writeFileSync(join(record(repo, id), 'answers.jsonl'), `${JSON.stringify({ question: 'The price?', answer: '9 dollars' })}\n`);
    const two = session('two');
    const next = start(two, repo, '--replace', id);
    expect(next.out).toContain('- The price?\n  → 9 dollars');
    expect(existsSync(record(repo, id))).toBe(false);
    const three = session('three');
    expect(three.run(repo, 'resume', next.id, '--scratch', three.scratch).out).toContain('→ 9 dollars');
  });

  test("a creation's parts are gone on with through it, and go with it", () => {
    const repo = makeRepo();
    const one = session('one');
    const whole = one.run(repo, 'start', '--command', 'create-site', '--scratch', one.scratch);
    const wholeId = idOf(whole.out);
    const setup = one.run(repo, 'start', '--command', 'setup', '--scratch', one.scratch, '--part-of', wholeId);
    const setupId = idOf(setup.out);
    const page = start(one, repo, '--part-of', wholeId);
    expect(one.run(repo, 'start', '--command', 'setup', '--scratch', one.scratch, '--part-of', '20200101-0000').code).toBe(2);

    const two = session('two');
    const listed = two.run(repo, 'list').out;
    expect(listed).toContain(wholeId);
    expect(listed).not.toContain(setupId);
    expect(listed).not.toContain(page.id);
    expect(two.run(repo, 'list', '--command', 'improve').out).toContain('no unfinished run');
    const parts = two.run(repo, 'list', '--part-of', wholeId).out;
    expect(parts).toContain(`part of: ${wholeId}`);
    expect(parts).toContain(setupId);
    expect(parts).toContain(page.id);
    expect(two.run(repo, 'resume', page.id, '--scratch', two.scratch).out).toContain(`part of: ${wholeId}`);

    // The part saved last is the one a bare save goes to; once it is finished, the whole again.
    note(page.folder.replace(one.scratch, two.scratch), '3 — Diagnose');
    expect(two.run(repo, 'save', '--step', '3 — Diagnose').out).toContain(page.id);
    expect(two.run(repo, 'finish').code).toBe(0);
    expect(two.run(repo, 'resume', wholeId, '--scratch', two.scratch).code).toBe(0);
    expect(two.run(repo, 'save').out).toContain(wholeId);

    expect(two.run(repo, 'discard', wholeId).out).toContain('thrown away');
    expect(existsSync(record(repo, setupId))).toBe(false);
    expect(existsSync(record(repo, wholeId))).toBe(false);

    const again = idOf(one.run(repo, 'start', '--command', 'create-site', '--scratch', one.scratch).out);
    const part = idOf(one.run(repo, 'start', '--command', 'setup', '--scratch', one.scratch, '--part-of', again).out);
    expect(one.run(repo, 'finish', again).code).toBe(0);
    expect(existsSync(record(repo, part))).toBe(false);
  });

  test('a session on no run is told so', () => {
    expect(session('x').run(makeRepo(), 'save').code).toBe(2);
  });

  test('git never sees the records', () => {
    const repo = makeRepo();
    start(session('one'), repo);
    expect(git(['status', '--porcelain'], repo)).toBe('');
  });
});
