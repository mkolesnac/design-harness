/**
 * Where `run` keeps a run, and what it does on disk and in git. One folder per run,
 * `<main tree>/.design-harness/runs/<id>/`:
 *
 *   run.json       the request, the session that holds it, the finished steps, the tree
 *   answers.jsonl  every question the owner answered, in their words (the keep-run hook)
 *   earlier.jsonl  the answers of the run this one replaced
 *   files/         a copy of the run's folder in the session's scratchpad
 *   saved          touched at each save
 *   awake.json     what keeps the machine from sleeping meanwhile (`awake.mjs`); a creation's only
 *
 * The run works in the scratchpad, which the session may write without asking and a
 * worktree's guard does not refuse; the copy outlives the session. `run.json` is written
 * by `run` alone and whole: the hook, which may run beside it, only adds answers, copies
 * files and touches `saved`.
 *
 * The state of the run's own worktree at its last finished step is kept under the ref
 * `refs/design-harness/runs/<id>` where it held uncommitted edits, so an interrupted step
 * is repeated from what the step before it left. What the interrupted step had edited is
 * put aside under `refs/design-harness/aside/<id>`, never thrown away.
 */
import { execFileSync } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import {
  appendFileSync, constants, copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, realpathSync,
  renameSync, rmSync, statSync, utimesSync, writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, join, resolve, sep } from 'node:path';

import { PLUGIN_ROOT } from '../../lib/config.mjs';
import { HarnessError } from '../../lib/errors.mjs';
import { awakeLine, holdAwake, letSleep, processStart } from './awake.mjs';
import { COMMANDS, NOTES_FILE, REPORTED_MAX_DAYS, holderOf, isReported, isTextFile, mergeBlockers, movePaths, newId, notesHoldStep, otherPluginRoots, porcelainPaths, withStep } from './runLib.mjs';

const RUNS = 'runs';
/** Folders never copied: installed packages and clones are fetched again, not saved. */
const SKIP = new Set(['node_modules', '.git']);
const MAX_REWRITE = 8 * 1024 * 1024;

// ---- files ------------------------------------------------------------------

function readText(path) {
  try {
    return readFileSync(path, 'utf8');
  } catch {
    return null;
  }
}

/** Writes a file whole or not at all: a session can end in the middle of any save. */
function writeWhole(path, text) {
  const part = `${path}.${process.pid}.part`;
  writeFileSync(part, text);
  renameSync(part, path);
}

/**
 * Copies what is new or changed under `from` into `to`; a file gone from `from` stays in
 * `to`. `rewrite(text, path)` changes a text file on its way, `path` being where it is
 * read. A file that goes while it is read (an agent at work) is passed over.
 */
export function copyFolder(from, to, rewrite = null) {
  let copied = 0;
  const walk = (dir, out) => {
    let entries;
    try {
      entries = readdirSync(dir, { withFileTypes: true });
    } catch {
      return;
    }
    mkdirSync(out, { recursive: true });
    for (const e of entries) {
      const src = join(dir, e.name);
      const dst = join(out, e.name);
      if (e.isDirectory()) {
        if (!SKIP.has(e.name)) walk(src, dst);
        continue;
      }
      if (!e.isFile() || e.name.endsWith('.part')) continue;
      try {
        const s = statSync(src);
        const d = existsSync(dst) ? statSync(dst) : null;
        const text = rewrite && isTextFile(e.name) && s.size <= MAX_REWRITE ? readFileSync(src, 'utf8') : null;
        const moved = text === null ? null : rewrite(text, src);
        if (moved !== null && moved !== text) {
          writeWhole(dst, moved);
          copied += 1;
          continue;
        }
        if (d && d.size === s.size && Math.abs(d.mtimeMs - s.mtimeMs) < 2) continue;
        const part = `${dst}.${process.pid}.part`;
        copyFileSync(src, part, constants.COPYFILE_FICLONE);
        utimesSync(part, s.atime, s.mtime);
        renameSync(part, dst);
        copied += 1;
      } catch (err) {
        if (err.code !== 'ENOENT') throw err;
      }
    }
  };
  walk(from, to);
  return copied;
}

// ---- the process that holds a run ---------------------------------------------

/** The session a command runs in, from the environment Claude Code gives it. */
export function sessionOf(env = process.env) {
  const pid = Number(env.CLAUDE_PID) || null;
  return { session: env.CLAUDE_CODE_SESSION_ID || null, pid, pidStart: pid ? processStart(pid) : null };
}

const alive = ({ pid, pidStart }) => {
  const start = processStart(pid);
  return start !== null && (!pidStart || start === pidStart);
};

const parentOf = (pid) => {
  try {
    return Number(execFileSync('ps', ['-o', 'ppid=', '-p', String(pid)], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], timeout: 5000 })) || null;
  } catch {
    return null;
  }
};

const isRunning = (pid) => {
  try {
    process.kill(pid, 0);
    return true;
  } catch {
    return false;
  }
};

/** `lsof`'s field output as one record per process: `[{ pid, names }]`. Without `lsof`, none. */
function lsof(args) {
  let out;
  try {
    out = execFileSync('lsof', ['-nP', ...args], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], timeout: 10000 });
  } catch (err) {
    // It exits 1 where one of several processes asked for is gone, with the others printed.
    out = typeof err.stdout === 'string' ? err.stdout : '';
  }
  const rows = [];
  for (const line of out.split('\n')) {
    if (line[0] === 'p') rows.push({ pid: Number(line.slice(1)), names: [] });
    else if (line[0] === 'n') rows.at(-1)?.names.push(line.slice(1));
  }
  return rows;
}

/**
 * Stops every server still running from `folder`, a worktree the run made, and returns
 * `[{ pid, at }]`. A session that ended leaves its dev server behind where the server
 * detached itself (Astro's does under an agent), and such a server refuses to be started
 * twice in one folder, so the session that goes on could not start its own. A server is a
 * process that listens on a port; it is the run's where its working folder is in the
 * worktree. This command and the processes it runs under are never stopped.
 */
export function stopServers(folder) {
  const listening = lsof(['-a', '-iTCP', '-sTCP:LISTEN', '-Fpn']);
  if (!listening.length) return [];
  const mine = new Set();
  for (let pid = process.pid; pid && pid > 1 && !mine.has(pid); pid = parentOf(pid)) mine.add(pid);
  const folders = lsof(['-a', '-d', 'cwd', '-Fpn', '-p', listening.map((r) => r.pid).join(',')]);
  const found = folders
    .filter((r) => !mine.has(r.pid) && r.names.some((n) => `${n}${sep}`.startsWith(`${folder}${sep}`)))
    .map((r) => ({ pid: r.pid, at: listening.find((l) => l.pid === r.pid).names.join(', ') }));
  const signal = (name) => {
    for (const { pid } of found) {
      try {
        process.kill(pid, name);
      } catch {
        // it has ended already
      }
    }
  };
  signal('SIGTERM');
  for (let waited = 0; waited < 3000 && found.some((r) => isRunning(r.pid)); waited += 100) {
    Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 100);
  }
  if (found.some((r) => isRunning(r.pid))) signal('SIGKILL');
  return found;
}

// ---- the store ----------------------------------------------------------------

export const runDir = (stateDir, id) => join(stateDir, RUNS, id);

export function readRun(stateDir, id) {
  try {
    return JSON.parse(readFileSync(join(runDir(stateDir, id), 'run.json'), 'utf8'));
  } catch {
    return null;
  }
}

function writeRun(stateDir, run) {
  mkdirSync(runDir(stateDir, run.id), { recursive: true });
  writeWhole(join(runDir(stateDir, run.id), 'run.json'), `${JSON.stringify(run, null, 2)}\n`);
  touch(stateDir, run.id);
}

function touch(stateDir, id) {
  writeFileSync(join(runDir(stateDir, id), 'saved'), `${new Date().toISOString()}\n`);
}

/** When a run was last saved, in ms. */
export function savedAt(stateDir, run) {
  try {
    return statSync(join(runDir(stateDir, run.id), 'saved')).mtimeMs;
  } catch {
    return Date.parse(run.created);
  }
}

export function readAnswers(stateDir, id, file = 'answers.jsonl') {
  return (readText(join(runDir(stateDir, id), file)) ?? '').split('\n').flatMap((line) => {
    try {
      return line ? [JSON.parse(line)] : [];
    } catch {
      return [];
    }
  });
}

/** Every saved run, the one saved last first. */
export function allRuns(stateDir) {
  let ids;
  try {
    ids = readdirSync(join(stateDir, RUNS));
  } catch {
    return [];
  }
  return ids
    .map((id) => readRun(stateDir, id))
    .filter(Boolean)
    .sort((a, b) => savedAt(stateDir, b) - savedAt(stateDir, a));
}

/** The run `session` is on: of those it holds, the one it took up last. */
export function currentRun(stateDir, session) {
  if (!session) return null;
  return allRuns(stateDir)
    .filter((r) => r.session === session)
    .sort((a, b) => Date.parse(b.taken) - Date.parse(a.taken))[0] ?? null;
}

/**
 * The machine is held awake for a creation, never for one of its jobs, whose saves renew the
 * creation's hold. A creation that has reported is let go, since what is left is the owner's to
 * say, unless its report was saved with `--goes-on`: then once the next step is.
 */
function stayAwake(stateDir, run, pid, { renew = false } = {}) {
  const whole = run.partOf ? readRun(stateDir, run.partOf) : run;
  if (!whole) return false;
  const dir = runDir(stateDir, whole.id);
  if (!isReported(whole) || whole.goesOn) return holdAwake(dir, pid, { renew });
  letSleep(dir);
  return false;
}

/** The owner stopped the work: the machine may sleep until the run is gone on with. */
export function pauseRun(ctx, { id }, me) {
  const run = heldRun(ctx.stateDir, id, me);
  letSleep(runDir(ctx.stateDir, run.partOf ?? run.id), { paused: true });
  return run;
}

/** What the hook saves beside `run`: the answers, then the files. */
export function keep(stateDir, run, answers = []) {
  const at = new Date().toISOString();
  if (answers.length) appendFileSync(join(runDir(stateDir, run.id), 'answers.jsonl'), answers.map((a) => `${JSON.stringify({ at, ...a })}\n`).join(''));
  copyFolder(run.folder, join(runDir(stateDir, run.id), 'files'));
  touch(stateDir, run.id);
  stayAwake(stateDir, run, run.pid, { renew: true });
}

// ---- git ------------------------------------------------------------------------

const IDENTITY = {
  GIT_AUTHOR_NAME: 'design-harness', GIT_AUTHOR_EMAIL: 'design-harness@localhost',
  GIT_COMMITTER_NAME: 'design-harness', GIT_COMMITTER_EMAIL: 'design-harness@localhost',
};

function git(args, cwd, env = {}) {
  return execFileSync('git', args, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], env: { ...process.env, ...env }, maxBuffer: 64 * 1024 * 1024 }).trim();
}

function tryGit(args, cwd, env) {
  try {
    return git(args, cwd, env);
  } catch {
    return null;
  }
}

const stepRef = (id) => `refs/design-harness/runs/${id}`;
const asideRef = (id) => `refs/design-harness/aside/${id}`;
const branchHead = (main, branch) => tryGit(['rev-parse', '-q', '--verify', `refs/heads/${branch}`], main);

/** The tree object of everything in the working tree git does not ignore; the index is left as it is. */
function workingTree(root) {
  const index = join(tmpdir(), `dh-index-${process.pid}-${randomBytes(4).toString('hex')}`);
  try {
    const env = { GIT_INDEX_FILE: index };
    git(['read-tree', 'HEAD'], root, env);
    git(['add', '-A', '--', '.'], root, env);
    return git(['write-tree'], root, env);
  } finally {
    rmSync(index, { force: true });
  }
}

/** Keeps the working tree's state under `ref` where it differs from `head`, else drops the ref. */
function keepTree(root, ref, message) {
  const tree = workingTree(root);
  const dirty = tree !== git(['rev-parse', 'HEAD^{tree}'], root);
  if (dirty) git(['update-ref', ref, git(['commit-tree', tree, '-p', 'HEAD', '-m', message], root, IDENTITY)], root);
  else tryGit(['update-ref', '-d', ref], root);
  return dirty;
}

/**
 * Puts the run's own worktree back to what its last finished step left. Edits made since
 * are kept under the aside ref; a commit made since stays on the branch. Returns
 * `{ aside, commits }`: the ref the edits are under, or null, and the commits.
 */
function restoreTree(run) {
  const { path, head } = run.tree;
  const now = git(['rev-parse', 'HEAD'], path);
  const commits = now === head ? [] : (tryGit(['log', '--format=%h %s', `${head}..HEAD`], path) ?? '').split('\n').filter(Boolean);
  // A commit made after the step took the step's uncommitted edits with it, or replaced them.
  const step = now === head ? tryGit(['rev-parse', '-q', '--verify', `${stepRef(run.id)}^{tree}`], path) : null;
  const want = step ?? git(['rev-parse', 'HEAD^{tree}'], path);
  if (workingTree(path) === want) return { aside: null, commits };
  const dirty = keepTree(path, asideRef(run.id), `design-harness: edits put aside when run ${run.id} was resumed`);
  git(['reset', '-q', '--hard', 'HEAD'], path);
  git(['clean', '-qfd'], path);
  if (step) {
    git(['read-tree', '-u', '--reset', step], path);
    git(['reset', '-q'], path);
  }
  return { aside: dirty ? asideRef(run.id) : null, commits };
}

// ---- the commands ------------------------------------------------------------------

function stillHeld(stateDir, run, me) {
  return holderOf(run, { ...me, alive });
}

/** Whether another window has `run` open. A part goes with its whole: once this session holds that, the part is its too. */
function openElsewhere(stateDir, run, me) {
  if (stillHeld(stateDir, run, me) !== 'elsewhere') return false;
  const whole = run.partOf ? readRun(stateDir, run.partOf) : null;
  return !whole || stillHeld(stateDir, whole, me) !== 'here';
}

/** The run `id` names, else the one this session is on; a session no longer holding it is told so. */
function heldRun(stateDir, id, me) {
  const run = id ? readRun(stateDir, id) : currentRun(stateDir, me.session);
  if (!run) throw new HarnessError(id ? `no saved run ${id}` : 'this session is on no saved run', { exitCode: 2 });
  if (run.session && me.session && run.session !== me.session) {
    throw new HarnessError(`run ${run.id} is held by another session now: stop here, it goes on there`, { exitCode: 3 });
  }
  return run;
}

export function startRun(ctx, { command, surface, scope, words, scratch, replace, 'part-of': partOf }, me, now = new Date()) {
  if (partOf && !readRun(ctx.stateDir, partOf)) throw new HarnessError(`no saved run ${partOf} to be part of`, { exitCode: 2 });
  const earlier = replace ? readAnswers(ctx.stateDir, replace) : [];
  if (replace) discardRun(ctx, replace, me);
  let id;
  do id = newId(now, randomBytes(2).toString('hex'));
  while (existsSync(runDir(ctx.stateDir, id)));
  const folder = join(resolve(scratch), id);
  mkdirSync(folder, { recursive: true });
  const run = {
    version: 1, id, command, surface: surface ?? null, scope: scope ?? null, words: words ?? '',
    partOf: partOf ?? null,
    created: now.toISOString(), taken: now.toISOString(),
    session: me.session, pid: me.pid, pidStart: me.pidStart,
    folder, folders: [folder, realpathSync(folder)],
    base: tryGit(['rev-parse', 'HEAD'], ctx.projectRoot), steps: [], tree: null,
  };
  writeRun(ctx.stateDir, run);
  if (earlier.length) writeWhole(join(runDir(ctx.stateDir, id), 'earlier.jsonl'), earlier.map((a) => `${JSON.stringify(a)}\n`).join(''));
  const awake = stayAwake(ctx.stateDir, run, me.pid, { renew: Boolean(partOf) });
  return { run, earlier, awake: partOf ? null : awakeLine(awake) };
}

export function saveRun(ctx, { id, step, enteredTree, goesOn }, me) {
  const run = heldRun(ctx.stateDir, id, me);
  if (step) {
    const notes = readText(join(run.folder, NOTES_FILE));
    if (notes === null || !notesHoldStep(notes, step)) {
      throw new HarnessError(`${join(run.folder, NOTES_FILE)} has no section headed „${step}": write there what the step found and decided, then save it`);
    }
  }
  // The files first: a step is never recorded as finished before what it made is saved.
  const copied = copyFolder(run.folder, join(runDir(ctx.stateDir, run.id), 'files'));
  if (ctx.tree !== 'main') {
    const same = run.tree?.path === ctx.projectRoot;
    run.tree = {
      path: ctx.projectRoot,
      branch: tryGit(['symbolic-ref', '--short', '-q', 'HEAD'], ctx.projectRoot),
      own: Boolean(enteredTree) || (same && run.tree.own),
      head: step || !same ? git(['rev-parse', 'HEAD'], ctx.projectRoot) : run.tree.head,
      // Where the run's commits begin: a creation's worktree starts after its record does.
      start: same ? run.tree.start : git(['rev-parse', 'HEAD'], ctx.projectRoot),
    };
    if (step && run.tree.own) keepTree(ctx.projectRoot, stepRef(run.id), `design-harness: run ${run.id} after ${step}`);
    // A part works in its whole's worktree: what its step left there is what the whole goes back to.
    const whole = step && !run.tree.own && run.partOf ? readRun(ctx.stateDir, run.partOf) : null;
    if (whole?.tree?.own && whole.tree.path === ctx.projectRoot) {
      keepTree(ctx.projectRoot, stepRef(whole.id), `design-harness: run ${whole.id} after ${run.id}'s ${step}`);
      whole.tree.head = run.tree.head;
      writeRun(ctx.stateDir, whole);
    }
  }
  if (step) run.goesOn = Boolean(goesOn);
  if (step) run.steps = withStep(run.steps, { name: step, at: new Date().toISOString(), head: run.tree?.head ?? null });
  writeRun(ctx.stateDir, run);
  stayAwake(ctx.stateDir, run, me.pid, { renew: true });
  return { run, copied };
}

/** Whether this version saves runs of the kind: a creation, or a part of one. */
const isKept = (run) => Boolean(run.partOf) || COMMANDS.includes(run.command);

/**
 * A reported run whose branch is merged or gone, or that nobody came back to, is over: its
 * record goes, its branch stays. A branch `run merge` merged is the run's own doing, at its
 * report, while the owner may still ask for changes: that run is over once its branch is gone
 * (or `run finish` drops it), or nobody came back to it. A run of a kind that is not saved
 * (an earlier version of the plugin's) cannot be gone on with, and goes after the same days.
 */
function isOver(ctx, run, now) {
  if (!isReported(run) && isKept(run)) return false;
  if (now - savedAt(ctx.stateDir, run) > REPORTED_MAX_DAYS * 86400000) return true;
  if (!isKept(run)) return false;
  if (!run.tree?.branch) return false;
  const head = branchHead(ctx.mainTree, run.tree.branch);
  if (head === null) return true;
  if (run.mergedByRun) return false;
  return head !== run.tree.start && tryGit(['merge-base', '--is-ancestor', head, 'HEAD'], ctx.mainTree) !== null;
}

/** The runs whose worktree is on `branch` note that `run merge` merged it, so it does not end them. */
function markMerged(ctx, branch) {
  for (const run of allRuns(ctx.stateDir)) {
    if (run.tree?.branch === branch && !run.mergedByRun) writeRun(ctx.stateDir, { ...run, mergedByRun: true });
  }
}

/**
 * The unfinished runs, the last saved first. A run that is part of another (a creation's
 * jobs) is listed only with `partOf`, its whole's id: it is gone on with
 * through that run, never alone. A part whose whole is gone is dropped.
 */
export function listRuns(ctx, { command, all, 'part-of': partOf }, me, now = Date.now()) {
  const rows = [];
  const runs = allRuns(ctx.stateDir);
  const ids = new Set(runs.map((r) => r.id));
  for (const run of runs) {
    const holder = stillHeld(ctx.stateDir, run, me);
    if (holder === 'free' && (isOver(ctx, run, now) || (run.partOf && !ids.has(run.partOf)))) {
      drop(ctx, run);
      continue;
    }
    if (!isKept(run) || (run.partOf ?? null) !== (partOf ?? null)) continue;
    if ((command && run.command !== command) || (!all && isReported(run))) continue;
    rows.push({ run, holder, saved: savedAt(ctx.stateDir, run), answers: readAnswers(ctx.stateDir, run.id) });
  }
  return rows;
}

/**
 * The commit the project's later changes are read from: the one the run started on, or, for
 * a creation, the one its worktree did, since its own setup commits to the project first.
 */
export const comparedFrom = (run) => (run.command.startsWith('create-') && run.tree?.start) || run.base;

/** The files the project's commits changed since the run started, as the session's tree holds them. */
function changedSince(ctx, run) {
  const from = comparedFrom(run);
  if (!from) return [];
  const here = tryGit(['rev-parse', 'HEAD'], ctx.mainTree);
  if (!here || here === from) return [];
  return (tryGit(['diff', '--name-only', `${from}...${here}`], ctx.mainTree) ?? '').split('\n').filter(Boolean);
}

export function resumeRun(ctx, { id, scratch, takeOver }, me, now = new Date()) {
  const run = readRun(ctx.stateDir, id);
  if (!run) throw new HarnessError(`no saved run ${id}`, { exitCode: 2 });
  if (openElsewhere(ctx.stateDir, run, me) && !takeOver) {
    throw new HarnessError(`run ${id} is still open in another Claude window`, { exitCode: 3 });
  }
  const files = join(runDir(ctx.stateDir, id), 'files');
  const folder = join(resolve(scratch), id);
  // The old session's folder, where it is still there, may hold more than its last save.
  if (existsSync(run.folder)) copyFolder(run.folder, files);
  // The same path with nothing in it is a scratchpad that was emptied: it is filled again too.
  if (resolve(run.folder) !== folder || !existsSync(folder)) {
    mkdirSync(folder, { recursive: true });
    copyFolder(files, folder, (text) => movePaths(text, run.folders, folder));
  }

  // Resumed under another version of the plugin: a path the folder's files hold into that
  // version's folder (an agents' rules file, a brief) points at this one. The notes keep
  // what they recorded.
  const repointed = [];
  copyFolder(folder, folder, (text, path) => {
    if (path === join(folder, NOTES_FILE)) return text;
    const moved = movePaths(text, otherPluginRoots(text, PLUGIN_ROOT), PLUGIN_ROOT);
    if (moved !== text) repointed.push(path.slice(folder.length + 1));
    return moved;
  });

  const out = { run, aside: null, commits: [], treeNote: null, stopped: [], changed: changedSince(ctx, run), repointed };
  if (run.tree) {
    const branch = run.tree.branch && branchHead(ctx.mainTree, run.tree.branch);
    if (!existsSync(run.tree.path) && branch) {
      git(['worktree', 'prune'], ctx.mainTree);
      git(['worktree', 'add', run.tree.path, run.tree.branch], ctx.mainTree);
      out.treeNote = 'its folder was gone and is made again from the branch: install the dependencies the surface needs';
    }
    if (!existsSync(run.tree.path)) {
      out.treeNote = `the branch ${run.tree.branch} and its worktree are gone`;
      // What was committed or edited there is lost with it; what the steps before wrote to the folder is not.
      const lost = run.steps.findIndex((s) => s.head && s.head !== run.tree.start);
      if (lost >= 0) run.steps = run.steps.slice(0, lost);
      run.tree = null;
    } else if (run.tree.own) {
      out.stopped = stopServers(run.tree.path);
      Object.assign(out, restoreTree(run));
    } else if (run.tree.head) {
      // A tree the run did not make is never put back; its commits since the run's last step are still named.
      const now = tryGit(['rev-parse', 'HEAD'], run.tree.path);
      if (now && now !== run.tree.head) out.commits = (tryGit(['log', '--format=%h %s', `${run.tree.head}..HEAD`], run.tree.path) ?? '').split('\n').filter(Boolean);
    }
  }

  Object.assign(run, {
    session: me.session, pid: me.pid, pidStart: me.pidStart,
    folder, folders: [folder, realpathSync(folder)], taken: now.toISOString(),
    // What followed the report ended with its session.
    goesOn: false,
  });
  // The copy then holds the new paths too, so a session that ends now can be resumed as well.
  copyFolder(folder, files);
  writeRun(ctx.stateDir, run);
  const awake = stayAwake(ctx.stateDir, run, me.pid);
  return { ...out, awake: run.partOf || isReported(run) ? null : awakeLine(awake), answers: readAnswers(ctx.stateDir, id), earlier: readAnswers(ctx.stateDir, id, 'earlier.jsonl') };
}

/** Removes a run's record and its step ref; edits put aside stay under their ref. */
function drop(ctx, run) {
  tryGit(['update-ref', '-d', stepRef(run.id)], ctx.mainTree);
  letSleep(runDir(ctx.stateDir, run.id));
  rmSync(runDir(ctx.stateDir, run.id), { recursive: true, force: true });
}

/** The saved runs that are part of `run`. */
const partsOf = (stateDir, run) => allRuns(stateDir).filter((r) => r.partOf === run.id);

export function finishRun(ctx, { id }, me) {
  const run = heldRun(ctx.stateDir, id, me);
  const aside = tryGit(['rev-parse', '-q', '--verify', asideRef(run.id)], ctx.mainTree) ? asideRef(run.id) : null;
  // A whole that is over takes its parts with it: nothing goes on with them alone.
  for (const part of partsOf(ctx.stateDir, run)) drop(ctx, part);
  drop(ctx, run);
  return { run, aside };
}

/** Throws a run away: its record, and the worktree and branch it made itself. */
export function discardRun(ctx, id, me) {
  const run = readRun(ctx.stateDir, id);
  if (!run) throw new HarnessError(`no saved run ${id}`, { exitCode: 2 });
  if (openElsewhere(ctx.stateDir, run, me)) throw new HarnessError(`run ${id} is still open in another Claude window`, { exitCode: 3 });
  const removed = [];
  // Its parts first: a part's own worktree goes with it, and none is left with nobody to go on with it.
  for (const part of partsOf(ctx.stateDir, run)) removed.push(...discardRun(ctx, part.id, me).removed);
  if (run.tree?.own) {
    const { path, branch } = run.tree;
    if (`${ctx.projectRoot}${sep}`.startsWith(`${path}${sep}`)) {
      throw new HarnessError(`this session sits in the run's own worktree (${path}): leave it first (ExitWorktree, keep)`);
    }
    if (existsSync(path)) {
      removed.push(...stopServers(path).map((s) => `the server at ${s.at}`));
      git(['worktree', 'remove', '--force', '--force', path], ctx.mainTree);
      removed.push(path);
    }
    git(['worktree', 'prune'], ctx.mainTree);
    if (branch && branchHead(ctx.mainTree, branch)) {
      git(['branch', '-D', branch], ctx.mainTree);
      removed.push(`branch ${branch}`);
    }
    tryGit(['update-ref', '-d', asideRef(id)], ctx.mainTree);
  }
  drop(ctx, run);
  if (basename(run.folder) === id) rmSync(run.folder, { recursive: true, force: true });
  return { run, removed };
}

// ---- merging a run's branch ---------------------------------------------------

/** A file as a commit holds it, or null where the commit has none at that path. */
function blobAt(rev, path, cwd) {
  try {
    return execFileSync('git', ['cat-file', 'blob', `${rev}:${path}`], { cwd, stdio: ['ignore', 'pipe', 'ignore'], maxBuffer: 256 * 1024 * 1024 });
  } catch {
    return null;
  }
}

/** A file of a working tree, or null where there is none. */
function fileAt(root, path) {
  try {
    return readFileSync(join(root, path));
  } catch {
    return null;
  }
}

const sameBytes = (a, b) => (a === null ? b === null : b !== null && a.equals(b));

/**
 * Merges the branch of the worktree this runs in into the branch the main tree has checked
 * out: a fast-forward where the main tree's branch has not moved since, else one merge
 * commit. It merges nothing, and says why, where the worktree holds uncommitted edits, the
 * main tree is on no branch, a file the branch changed is changed differently in the main
 * tree, or the merge conflicts (then aborted). A file the main tree holds changed or new
 * that is already what the branch makes of it — the settings file a run's step 0 wrote, and
 * committed in its worktree — is put aside first, and the merge brings it back.
 *
 * `{ branch, target, how: 'fast-forward' | 'merge commit' | 'already merged', head, setAside }`.
 */
export function mergeBranch(ctx) {
  if (ctx.tree === 'main') {
    throw new HarnessError("run merge merges the branch of the worktree it runs in: run it in the run's worktree, not the main tree");
  }
  const tree = ctx.projectRoot;
  const main = ctx.mainTree;
  const branch = tryGit(['symbolic-ref', '--short', '-q', 'HEAD'], tree);
  if (!branch) throw new HarnessError('this worktree is on no branch: there is nothing to merge', { exitCode: 4 });
  const edits = git(['status', '--porcelain', '--untracked-files=no'], tree);
  if (edits) {
    throw new HarnessError(`the worktree holds edits not committed, so nothing was merged:\n${edits}\ncommit them, then merge`, { exitCode: 4 });
  }
  const target = tryGit(['symbolic-ref', '--short', '-q', 'HEAD'], main);
  if (!target) throw new HarnessError(`the main tree (${main}) is on no branch, so nothing was merged: the branch ${branch} stays`, { exitCode: 4 });
  const head = git(['rev-parse', 'HEAD'], main);
  const tip = git(['rev-parse', 'HEAD'], tree);
  if (tryGit(['merge-base', '--is-ancestor', tip, head], main) !== null) {
    markMerged(ctx, branch);
    return { branch, target, how: 'already merged', head: head.slice(0, 7), setAside: [] };
  }
  const base = git(['merge-base', head, tip], main);
  const changed = git(['diff', '--name-only', '--no-renames', '-z', base, tip], main).split('\0').filter(Boolean);
  const dirty = porcelainPaths(execFileSync('git', ['status', '--porcelain', '-z', '--untracked-files=all', '--no-renames'], { cwd: main, encoding: 'utf8' }));
  const { setAside, blocking } = mergeBlockers(changed, dirty, (p) => sameBytes(fileAt(main, p), blobAt(tip, p, main)));
  if (blocking.length) {
    throw new HarnessError(
      `the main tree holds uncommitted changes to files the branch ${branch} changes too, so nothing was merged:\n${blocking.map((p) => `- ${p}`).join('\n')}\ncommit or put them aside in the main tree, then merge again`,
      { exitCode: 4 },
    );
  }
  // Put aside what the merge brings back as it stands: back to its commit, or gone where it is new.
  const kept = setAside.map((p) => ({ path: p, bytes: fileAt(main, p) }));
  for (const { path } of kept) {
    if (blobAt('HEAD', path, main) === null) rmSync(join(main, path), { force: true });
    else git(['checkout', '-q', 'HEAD', '--', path], main);
  }
  const ff = tryGit(['merge-base', '--is-ancestor', head, tip], main) !== null;
  try {
    if (ff) git(['merge', '-q', '--ff-only', branch], main);
    else git(['merge', '-q', '--no-ff', '--no-edit', '-m', `Merge ${branch} (design-harness)`, branch], main);
  } catch (err) {
    tryGit(['merge', '--abort'], main);
    for (const { path, bytes } of kept) {
      if (bytes !== null) {
        mkdirSync(join(main, path, '..'), { recursive: true });
        writeFileSync(join(main, path), bytes);
      }
    }
    const conflicts = (err.stdout || err.stderr || '').toString().trim();
    throw new HarnessError(`merging ${branch} into ${target} failed, so it was undone and nothing was merged; the branch stays:\n${conflicts}`, { exitCode: 4 });
  }
  markMerged(ctx, branch);
  return { branch, target, how: ff ? 'fast-forward' : 'merge commit', head: git(['rev-parse', '--short', 'HEAD'], main), setAside };
}
