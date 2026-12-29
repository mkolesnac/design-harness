/**
 * record-image-generation.mjs — writes one OpenAI spend-ledger line per image that
 * `design-harness generate-image` made, invoked by record-image-generation.sh
 * with a hook payload on stdin (PostToolUse or PostToolUseFailure of a Bash call, Stop, or
 * SessionEnd).
 *
 * What was billed comes from the command's own success lines
 * (`IMAGE: <path> (<size>, <quality>, <model>, billed to your OpenAI key)`,
 * `parseImageLines`): a picture refused or failed prints none, and a command that only
 * mentions generate-image (a grep, a heredoc, a commit message) prints none either, while
 * a loop or a variable `--out` is counted as it ran. How many reference images each call
 * sent is read from the command (shell_invocations.py beside this file), matched to the
 * image by its `--out` path, or taken from the command when every call in it sent the same
 * number; a `--batch` call's are read from its file; otherwise the image records
 * `refs: null`. A call counts as the dispatcher's (`design-harness generate-image`); a 4.x
 * call's form (`design-harness impeccable generate-image`, `impeccable generate-image`) is
 * no longer a command and counts nothing.
 *
 * A command that exits non-zero comes as PostToolUseFailure, its output in `error`: a batch
 * of which one picture failed has printed a line for each of the others, which were billed.
 *
 * A call started with `run_in_background` has no output when PostToolUse fires. Its task
 * id is queued in the pending file (<main tree>/.design-harness/image-gen-pending.json)
 * and its output file is read on every later run of this hook — the next Bash call, the
 * end of each turn (Stop) and the end of the session — recording each IMAGE line once,
 * until the file has been quiet for QUIET_MS. A background command is queued only where
 * it runs generate-image (shell_invocations.py); where that cannot be read — python3 is
 * not on PATH — every background command that names generate-image is queued, since an
 * output with no IMAGE line records nothing.
 *
 * The ledger is <main tree>/.design-harness/openai-usage.jsonl (`ledgerFile`), shared by
 * every worktree of the project. Nothing happens in a cloud session, or without
 * design-harness.json or a saved run of the session (lib/hooks/gate.mjs). A failure here never blocks anything.
 */

import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import { activeRoot, isCloudSession, parsePayload } from '../lib/hooks/gate.mjs';
import { projectContext } from '../lib/projectRoot.mjs';
import { batchArgs } from '../tools/generate-image/generate-image.mjs';
import { appendLedger, imageLedgerEntry, ledgerFile, parseImageLines, readGenerateImageArgs } from '../tools/openai-usage/openaiUsageLib.mjs';

const PENDING_NAME = 'image-gen-pending.json';
/** A background output untouched this long is finished: its last IMAGE line is in. */
const QUIET_MS = 10 * 60 * 1000;
/** A queued task whose output file never appears is dropped after this long. */
const GIVE_UP_MS = 24 * 60 * 60 * 1000;

/** The text a Bash tool response carries, whatever its shape. */
function responseText(response) {
  if (typeof response === 'string') return response;
  if (!response || typeof response !== 'object') return '';
  return [response.stdout, response.stderr, response.output, response.content]
    .filter((v) => typeof v === 'string')
    .join('\n');
}

/** The arguments of a `design-harness <command>` invocation (from the command on), or null when it is not one. */
function launcherArgs(inv) {
  return inv.program === 'design-harness' ? inv.args : null;
}

/**
 * The command's generate-image calls: how many there are, each call's resolved `--out`
 * path → its reference count, and under `*` the count every call shares (a loop's
 * `--out "r$i.png"` cannot be matched by path, but its one call says how many
 * references each image sent). `parsed` is false where the command could not be read
 * (python3 missing or failing): then `calls` is 0 and says nothing.
 */
function readCalls(command, cwd) {
  const byOut = new Map();
  const counts = new Set();
  let calls = 0;
  let parsed;
  try {
    parsed = JSON.parse(
      execFileSync('python3', ['-I', join(dirname(fileURLToPath(import.meta.url)), 'shell_invocations.py')], {
        input: command,
        encoding: 'utf8',
      }),
    );
  } catch {
    return { calls, byOut, parsed: false };
  }
  let dir = cwd;
  for (const inv of parsed.invocations ?? []) {
    if (inv.program === 'cd' && inv.args[0]) {
      dir = resolve(dir, inv.args[0]);
      continue;
    }
    const args = launcherArgs(inv);
    if (!args) continue;
    const call = readGenerateImageArgs(args);
    if (!call) continue;
    calls += 1;
    for (const { out, refs } of call.batch ? batchPictures(resolve(dir, call.batch)) : [call]) {
      counts.add(refs);
      if (out) byOut.set(resolve(dir, out), refs);
    }
  }
  if (counts.size === 1) byOut.set('*', [...counts][0]);
  return { calls, byOut, parsed: true };
}

/** The `--out` path and reference count of each picture in a batch file; one unknown count where it cannot be read. */
function batchPictures(file) {
  try {
    return batchArgs(readFileSync(file, 'utf8')).map((args) => readGenerateImageArgs(['generate-image', ...args]));
  } catch {
    return [{ out: null, refs: null }];
  }
}

function record(images, { command, cwd, at, ledger }) {
  if (images.length === 0) return;
  const { byOut } = readCalls(command, cwd);
  for (const image of images) {
    const refs = byOut.get(resolve(cwd, image.out)) ?? byOut.get('*') ?? null;
    appendLedger(imageLedgerEntry({ image, refs, at }), ledger);
  }
}

/** A background task's output file, wherever the harness keeps this user's task dirs. */
function findTaskOutput(taskId) {
  const uid = process.getuid?.() ?? '';
  for (const base of [`/private/tmp/claude-${uid}`, `/tmp/claude-${uid}`]) {
    if (!existsSync(base)) continue;
    for (const project of readdirSync(base)) {
      let sessions;
      try {
        sessions = readdirSync(join(base, project));
      } catch {
        continue;
      }
      for (const session of sessions) {
        const file = join(base, project, session, 'tasks', `${taskId}.output`);
        if (existsSync(file)) return file;
      }
    }
  }
  return null;
}

function readPending(file) {
  try {
    return JSON.parse(readFileSync(file, 'utf8'));
  } catch {
    return [];
  }
}

/** An empty queue removes the file, so the shell prefilter's `-s` test stays false. */
function writePending(file, list) {
  try {
    if (list.length === 0) rmSync(file, { force: true });
    else {
      mkdirSync(dirname(file), { recursive: true });
      writeFileSync(file, `${JSON.stringify(list, null, 2)}\n`);
    }
  } catch {
    // the state folder is not writable: the queued task is lost, never the tool call
  }
}

/** Records the new IMAGE lines of every queued background task; keeps the unfinished ones. */
function resolvePending(pendingFile, ledger) {
  const pending = readPending(pendingFile);
  if (pending.length === 0) return;
  const now = Date.now();
  const keep = [];
  for (const task of pending) {
    const file = findTaskOutput(task.taskId);
    if (!file) {
      if (now - Date.parse(task.at) < GIVE_UP_MS) keep.push(task);
      continue;
    }
    const written = statSync(file).mtimeMs;
    const images = parseImageLines(readFileSync(file, 'utf8'));
    record(images.slice(task.recorded), { command: task.command, cwd: task.cwd, at: new Date(written), ledger });
    if (now - written < QUIET_MS) keep.push({ ...task, recorded: images.length });
  }
  writePending(pendingFile, keep);
}

function main() {
  if (isCloudSession()) return;
  let payload;
  try {
    payload = parsePayload(readFileSync(0, 'utf8')) ?? {};
  } catch {
    payload = {};
  }
  const root = activeRoot(payload);
  if (!root) return;
  const { stateDir } = projectContext(root);
  const ledger = ledgerFile(stateDir);
  const pendingFile = join(stateDir, PENDING_NAME);

  if (payload.hook_event_name === 'PostToolUse' || payload.tool_input) {
    const command = payload.tool_input?.command ?? '';
    const cwd = payload.cwd || process.cwd();
    const response = payload.tool_response;
    const taskId = response && typeof response === 'object' ? response.backgroundTaskId : null;
    if (taskId) {
      const read = command.includes('generate-image') ? readCalls(command, cwd) : null;
      if (read && (read.calls > 0 || !read.parsed)) {
        writePending(pendingFile, [...readPending(pendingFile), { taskId, command, cwd, at: new Date().toISOString(), recorded: 0 }]);
      }
    } else if (command.includes('generate-image')) {
      record(parseImageLines(responseText(response ?? payload.error)), { command, cwd, at: new Date(), ledger });
    }
  }
  resolvePending(pendingFile, ledger);
}

try {
  main();
} catch {
  // never block anything
}
