#!/usr/bin/env node
/**
 * find-path — can someone who has never seen this app find where a thing is done? A blind
 * reader gets a task and the app's window as a picture, says what they would press next,
 * and gets the next picture, until they say „here" (or, with `--finish`, „done"), give up or
 * run out of steps.
 *
 * Usage:
 *   design-harness find-path --surface app --tasks <tasks.json> --reader <reader.md> \
 *        --out <scratchpad>/find-path [--base http://localhost:5173] [--viewport 1366x768] \
 *        [--max-steps 12] [--reads '/rpc/get_*,/api/search'] [--signed-out] \
 *        [--concurrency 3] [--model claude-opus-5-5] [--effort high]
 *
 * `--tasks` is a JSON array, one walk per task:
 *   [{ "name": "t1", "task": "One agency now pays you more per word. You want that in the app.",
 *      "start": "/invoices" }]
 * The task is what the user wants, in the user's words, never in the app's: a word of the
 * app's own menu in it gives the way away. The name is neutral, since the reader sees it in
 * its picture's path (so is `--out`). `start` (default `/`) is where the walk opens.
 * `prepare` (optional) is a list of steps made on that page before the reader sees
 * anything — a switch to the workspace the walk is meant for: `{ "click": { "role"?,
 * "name" | "text", "nth"? } }`, `{ "fill": { "label" | "placeholder" | "role" + "name",
 * "nth"?, "value" } }`, `{ "press": "Enter" }`, `{ "waitFor": "words" }`, `{ "wait": ms }`.
 *
 * `--finish` makes it a walk that finishes the task: the reader does the thing, start to
 * finish, giving realistic details where the app asks for one, until it says „done", gives
 * up or runs out of steps (25 by default). Nothing is stopped: its presses save, so it is
 * run only on an account or a workspace whose data does not matter. Each step also says
 * what the reader had to guess or is unsure happened, written in the walk and not counted;
 * what it cannot answer is counted as a finding.
 *
 * `--reader` is the paragraph that says who the reader is, in the second person, and
 * nothing else; how to answer and the surface's language are added here. The reader is a
 * `claude -p` call per step whose whole system prompt is that question, with the Read tool
 * alone: it sees one picture, the task and its own earlier steps, never the address, the
 * page's code, a record or the run.
 *
 * **Without `--finish`, nothing is saved.** After a press, every request but a read is stopped: a GET, a
 * GraphQL query and what `--reads` names pass (paths, `*` for anything; for an app that
 * reads with POST). A press whose request is stopped ends the walk there, as a press that
 * saves, and names the request: where it only reads, run again with it in `--reads`. What a page sends by itself while it is opened passes, as it does when the page
 * is captured. Two ways of writing cannot be stopped: a GET that writes, and a WebSocket,
 * which is named in a warning. An app that saves over a WebSocket is walked only on an
 * account whose data does not matter.
 *
 * A `ui` surface is walked with its saved sign-in (`design-harness login <surface>`);
 * `--signed-out` walks it as an anonymous visitor. `--base` defaults to the surface's
 * resolved URL, `--viewport` to its judging viewport. Each walk has its own named
 * playwright-cli session, closed at the end.
 *
 * Output: per walk, how it ended, the routes it passed, and its findings: each step the
 * reader called very confusing, giving up, running out of steps, leaving the app, and in a
 * finishing walk each thing it could not answer. A walk that got there, or said „done", is
 * named so, and says little by itself: a reader like this finds its way more easily than a
 * person does. Whether a route was a wrong turn, and whether the place
 * is the right one, the caller tells. `<out>/<name>.md` holds the walk whole, its pictures
 * beside it in `<out>/<name>/`. The last line is the cost at API list prices.
 *
 * Exit codes: 0 every walk ended by itself · 1 bad arguments, tasks or reader · 2 the
 * browser or the `claude` CLI failed on some walk (the others are written) · 3 the surface
 * needs a sign-in it does not have (none saved for this tree, or expired).
 *
 * The pure half is `findPathLib.mjs`, tested by `find-path.test.mjs`.
 */
import { spawn } from 'node:child_process';
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

import { devStripForSurface } from '../../lib/browser/devStrip.mjs';
import { pwAsync } from '../../lib/browser/playwright.mjs';
import { expiredSignInError, isSignInUrl, loadSignIn, savedSignIn, takeSignedOutOption } from '../../lib/browser/signIn.mjs';
import { judgingViewport, resolveSurface, runMain, takeSurfaceOption, withSurfaceBase } from '../../lib/browser/surface.mjs';
import { cliReplyText, mapLimit } from '../../lib/claudeCli.mjs';
import { loadPreset } from '../../lib/config.mjs';
import {
  actCode,
  buildReaderCall,
  checkAnswer,
  DEFAULT_VIEWPORT,
  openCode,
  parseArgs,
  parseRunResult,
  pressNote,
  readerQuestion,
  readsSource,
  reportLines,
  routeOf,
  shotCode,
  socketWarning,
  stepPrompt,
  validateTasks,
  walkFile,
} from './findPathLib.mjs';

const USAGE = `usage: design-harness find-path --tasks <tasks.json> --reader <reader.md> --out <dir> [--surface <name>]
       [--base <url>] [--viewport 1366x768] [--max-steps 12] [--reads '/rpc/get_*'] [--signed-out]
       [--concurrency 3] [--model <id>] [--effort <level>] [--finish]
  A blind reader sees only pictures of the running app, gets a task, and says what it would press next until it
  finds the place, gives up or runs out of steps. Without --finish no press saves: every request after one is
  stopped but reads.
  --finish    the reader does the task until it is done (25 steps by default), and its presses save: only on an
              account or workspace whose data does not matter
  tasks file: [{ "name": "t1", "task": "what the user wants, in the user's words", "start": "/route",
                 "prepare": [{ "click": { "text": "…" } }] }]  (prepare: steps made before the reader sees anything)
  --reader    a paragraph, in the second person, saying who the reader is (the language and how to answer are added)
  --reads     paths of requests that only read although they are not a GET (* stands for anything)
  --base and --viewport default to the surface's URL and judging viewport; a ui surface loads its saved sign-in.`;

const CALL_TIMEOUT_MS = 240_000;
let costUsd = 0;

/** One reader call, started outside the repository so no CLAUDE.md is read in. */
function runClaude({ args, input, finish }) {
  return new Promise((done, fail) => {
    let out = '';
    let err = '';
    const child = spawn('claude', args, { cwd: tmpdir(), stdio: ['pipe', 'pipe', 'pipe'] });
    const timer = setTimeout(() => child.kill('SIGTERM'), CALL_TIMEOUT_MS);
    child.stdout.on('data', (d) => (out += d));
    child.stderr.on('data', (d) => (err += d));
    child.on('error', (e) => {
      clearTimeout(timer);
      fail(new Error(`could not start the claude CLI (${e.message})`));
    });
    child.on('close', (code) => {
      clearTimeout(timer);
      let data;
      try {
        data = JSON.parse(out);
      } catch {
        fail(new Error(`the claude CLI exited ${code} without a JSON result${err ? `: ${err.trim().slice(0, 200)}` : ''}`));
        return;
      }
      costUsd += Number(data.total_cost_usd) || 0;
      if (Array.isArray(data.permission_denials) && data.permission_denials.length > 0) {
        fail(new Error(`the reader was refused a file (${JSON.stringify(data.permission_denials).slice(0, 200)})`));
        return;
      }
      try {
        done(checkAnswer(JSON.parse(cliReplyText(data)), finish));
      } catch (e) {
        fail(e);
      }
    });
    child.stdin.end(input);
  });
}

/** The reader's answer; a call that fails is taken once more. */
async function ask(call) {
  try {
    return await runClaude(call);
  } catch {
    return runClaude(call);
  }
}

/** Runs a code file in a session and returns what it returned. */
async function browser(session, code, file) {
  writeFileSync(file, code);
  try {
    const r = await pwAsync(session, ['run-code', `--filename=${file}`]);
    if (r.status !== 0 && !r.stdout.includes('### Result')) throw new Error(`playwright-cli run-code failed: ${`${r.stdout}${r.stderr}`.replace(/\s+/g, ' ').trim().slice(0, 300)}`);
    return parseRunResult(r.stdout);
  } finally {
    rmSync(file, { force: true });
  }
}

/** One task, from its first page to its end. */
async function walkTask({ task, session, opts, question, outDir, signInPath }) {
  const walk = { name: task.name, task: task.task, steps: [], end: 'limit', detail: '', sockets: [], finish: opts.finish };
  const dir = join(outDir, task.name);
  const codeFile = join(outDir, `_find-path-${process.pid}-${task.name}.js`);
  let lastPicture = null;
  try {
    for (let n = 1; n <= opts.maxSteps; n += 1) {
      const picture = join(dir, `${String(n).padStart(2, '0')}.png`);
      const { url } = await browser(session, shotCode(picture), codeFile);
      const bytes = readFileSync(picture);
      const before = walk.steps.at(-1);
      if (before) before.note = pressNote({ result: before.result, samePicture: Boolean(lastPicture?.equals(bytes)), action: before.answer.action });
      lastPicture = bytes;
      const prompt = stepPrompt({ task: task.task, steps: walk.steps, picture });
      const answer = await ask({ ...buildReaderCall({ model: opts.model, effort: opts.effort, question, prompt, picture, finish: opts.finish }), finish: opts.finish });
      const step = { n, route: routeOf(url, opts.base), picture, answer, result: {}, note: null };
      walk.steps.push(step);
      if (answer.action === 'here' || answer.action === 'done' || answer.action === 'give_up') {
        walk.end = answer.action;
        break;
      }
      step.result = await browser(session, actCode({ answer, base: opts.base }), codeFile);
      step.byPoint = ['click', 'type'].includes(answer.action) && !step.result.pressed;
      walk.sockets = step.result.sockets;
      if (step.result.saves.length > 0) {
        walk.end = 'saves';
        walk.detail = step.result.saves.join(', ');
        break;
      }
      if (signInPath && isSignInUrl(step.result.url, signInPath)) {
        walk.end = 'signed-out';
        break;
      }
      if (step.result.left) {
        walk.end = 'left';
        walk.detail = step.result.left;
        break;
      }
    }
  } catch (err) {
    walk.end = 'failed';
    walk.detail = err.message;
  } finally {
    rmSync(codeFile, { force: true });
  }
  return walk;
}

function readInput(file, what) {
  try {
    return { text: readFileSync(resolve(file), 'utf8') };
  } catch (err) {
    return { error: `cannot read ${what} ${file}: ${err.message}` };
  }
}

async function main() {
  const argv = process.argv.slice(2);
  if (argv.includes('--help') || argv.includes('-h')) {
    console.log(USAGE);
    return 0;
  }
  const { surface, rest: afterSurface } = takeSurfaceOption(argv);
  const { signedOut, rest } = takeSignedOutOption(afterSurface);
  const found = await resolveSurface({ surface });
  const opts = parseArgs(await withSurfaceBase(found, rest), { viewport: judgingViewport(found, DEFAULT_VIEWPORT) });
  const stop = (message) => {
    console.error(`find-path: ${message}`);
    return 1;
  };
  if (opts.error) return stop(`${opts.error}\n${USAGE}`);

  const tasksText = readInput(opts.tasksFile, 'the tasks file');
  if (tasksText.error) return stop(tasksText.error);
  let json;
  try {
    json = JSON.parse(tasksText.text);
  } catch (err) {
    return stop(`${opts.tasksFile} is not JSON: ${err.message}`);
  }
  const { tasks, error } = validateTasks(json);
  if (error) return stop(error);
  const reader = readInput(opts.readerFile, 'the reader paragraph');
  if (reader.error) return stop(reader.error);
  if (!reader.text.trim()) return stop(`the reader paragraph ${opts.readerFile} is empty`);

  const [width, height] = opts.viewport.split('x').map(Number);
  const preset = found ? found.surface.languagePreset : await loadPreset('languages', 'en');
  const question = readerQuestion({ reader: reader.text, language: preset.name, width, height, finish: opts.finish });
  const { hideCss } = devStripForSurface(found?.surface);
  // Before anything opens: a ui surface with no saved sign-in stops here.
  const signInPath = savedSignIn(found, { signedOut })?.signInPath ?? null;
  const outDir = resolve(opts.out);
  const sessions = tasks.map((t) => `find-path-${process.pid}-${t.name}`);
  let failed = false;
  try {
    // One after another: each session loads the one saved sign-in, whose file may be a
    // copy made for this server and removed once loaded.
    for (const [i, task] of tasks.entries()) {
      mkdirSync(join(outDir, task.name), { recursive: true });
      const opened = await pwAsync(sessions[i], ['open', 'about:blank']);
      if (opened.status !== 0) throw new Error(`playwright-cli open failed:\n${opened.stdout}${opened.stderr}`);
      const signIn = savedSignIn(found, { base: opts.base, signedOut });
      await loadSignIn(pwAsync, sessions[i], signIn);
      const url = `${opts.base}${task.start}`;
      const first = await browser(sessions[i], openCode({ url, width, height, hideCss, readSources: opts.reads.map(readsSource), guard: !opts.finish, prepare: task.prepare }), join(outDir, `_find-path-${process.pid}.js`));
      if (signInPath && isSignInUrl(first.url, signInPath) && !isSignInUrl(url, signInPath)) throw expiredSignInError(signIn, [first.url]);
    }
    const walks = await mapLimit(tasks, opts.concurrency, async (task, i) => {
      const walk = await walkTask({ task, session: sessions[i], opts, question, outDir, signInPath });
      writeFileSync(join(outDir, `${task.name}.md`), walkFile(walk));
      return walk;
    });
    for (const walk of walks) {
      for (const line of reportLines(walk)) console.log(line);
      console.log(`  ${join(outDir, `${walk.name}.md`)}`);
      if (walk.end === 'failed') failed = true;
    }
    const warning = opts.finish ? null : socketWarning(walks);
    if (warning) console.log(warning);
  } finally {
    await Promise.all(sessions.map((s) => pwAsync(s, ['close'])));
  }
  console.log(`$${costUsd.toFixed(2)} at API list prices`);
  return failed ? 2 : 0;
}

runMain('find-path', main);
