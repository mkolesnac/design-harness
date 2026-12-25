#!/usr/bin/env node
/**
 * wait-files — wait, in one plain command, until at least one of the named files exists.
 *
 * Usage:
 *   design-harness wait-files [--timeout SECONDS] FILE …
 *
 * A deputy waits on the agents it started in the background with it
 * (`docs/engine/deputy.md` → „Waiting on your agents"): each agent writes its return into
 * its done file as its last act, and the deputy waits for the files in calls shorter than the five minutes
 * its prompt cache lives, so the context it carries is read again warm on its next call,
 * not written again whole. One command with literal arguments, so a worktree's isolation
 * guard can prove it stays where it is (`docs/engine/steps.md` → „Who does what": no loop,
 * no value computed at run time).
 *
 * Checks every second and returns as soon as one file is there, or when the timeout
 * (default 170 seconds, at most 175: Claude Code moves a call past 180 s to the background) runs out. Prints `done <path>` for each file there,
 * with the file's text under it, then `waiting <path>` for each one not yet there.
 *
 * Exit codes: 0 at least one file is there · 3 none appeared before the timeout (call it
 * again) · 1 bad arguments.
 *
 * The pure half is `waitFilesLib.mjs`, tested by `wait-files.test.mjs`.
 */
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { fileStatus, parseWaitArgs, statusLines } from './waitFilesLib.mjs';

const USAGE = 'usage: design-harness wait-files [--timeout SECONDS] FILE …';

const opts = parseWaitArgs(process.argv.slice(2));
if (opts.error) {
  console.error(`wait-files: ${opts.error}\n${USAGE}`);
  process.exit(1);
}
const files = opts.files.map((f) => resolve(f));
const deadline = Date.now() + opts.timeout * 1000;

function check() {
  const status = fileStatus(files, existsSync);
  if (status.done.length > 0 || Date.now() >= deadline) {
    console.log(statusLines(status, (f) => readFileSync(f, 'utf8')).join('\n'));
    process.exit(status.done.length > 0 ? 0 : 3);
  }
  setTimeout(check, Math.min(1000, Math.max(0, deadline - Date.now())));
}
check();
