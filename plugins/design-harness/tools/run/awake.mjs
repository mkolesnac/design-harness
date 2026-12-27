/**
 * Keeps the machine from going to sleep by itself while a creation works. A creation goes on for
 * hours with nobody at the keyboard, and a machine that sleeps cuts its agents' answers off.
 *
 * On a Mac it is `caffeinate -i`, started apart from the command that starts it. It ends by itself
 * when the Claude process that holds the run ends (`-w`), and at the latest `HOLD_HOURS` after the
 * run last saved anything (`-t`), so a question nobody answers does not keep it awake for days.
 * `run` lets go when the creation has reported, is finished, thrown away or stopped. It stops the
 * sleep of an idle machine alone: a closed lid still puts it to sleep. Where there is no
 * `caffeinate` nothing is held, and the run goes on as it would.
 *
 * `<run's record>/awake.json` holds the process, `{ pid, start }`, or `{ paused: true }` once the
 * owner stopped the work. Nothing here throws: a run is never lost over this.
 *
 * `DESIGN_HARNESS_KEEP_AWAKE=0` switches it off.
 */
import { execFileSync, spawn } from 'node:child_process';
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

export const HOLD_HOURS = 12;
/** A hold younger than this is left as it is when the run saves. */
const RENEW_MS = 3600000;

/** When process `pid` started, as the system prints it, or null where it does not run. */
export function processStart(pid) {
  try {
    return execFileSync('ps', ['-o', 'lstart=', '-p', String(pid)], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], timeout: 5000 }).trim() || null;
  } catch {
    return null;
  }
}

const fileOf = (dir) => join(dir, 'awake.json');

function readHold(dir) {
  try {
    return JSON.parse(readFileSync(fileOf(dir), 'utf8'));
  } catch {
    return null;
  }
}

/** Whether the process a hold names still runs, and is that process, not a later one of its number. */
const holds = (hold) => Boolean(hold?.pid) && processStart(hold.pid) === hold.start;

function end(hold) {
  try {
    if (holds(hold)) process.kill(hold.pid);
  } catch {
    // it has ended already
  }
}

/**
 * Holds the machine awake for the run whose record is `dir`, until the process `pid` ends.
 * Returns whether it is held. `renew`: the run only saved, so a hold taken within the hour stands
 * and a run the owner stopped stays let go.
 */
export function holdAwake(dir, pid, { renew = false, env = process.env, platform = process.platform, now = Date.now() } = {}) {
  try {
    if (platform !== 'darwin' || env.DESIGN_HARNESS_KEEP_AWAKE === '0' || !pid || processStart(pid) === null) return false;
    const old = readHold(dir);
    if (renew && old?.paused) return false;
    if (renew && old && now - old.taken < RENEW_MS && holds(old)) return true;
    const child = spawn('caffeinate', ['-i', '-t', String(HOLD_HOURS * 3600), '-w', String(pid)], { detached: true, stdio: 'ignore', env });
    child.on('error', () => {});
    child.unref();
    if (!child.pid) return false;
    mkdirSync(dir, { recursive: true });
    writeFileSync(fileOf(dir), `${JSON.stringify({ pid: child.pid, start: processStart(child.pid), taken: now })}\n`);
    end(old);
    return true;
  } catch {
    return false;
  }
}

/** Lets the machine sleep again; `paused` keeps a later save from holding it. */
export function letSleep(dir, { paused = false } = {}) {
  try {
    end(readHold(dir));
    if (paused) writeFileSync(fileOf(dir), `${JSON.stringify({ paused: true })}\n`);
    else rmSync(fileOf(dir), { force: true });
  } catch {
    // never the run's trouble
  }
}

/** What `run start` and `run resume` print of it, for the run to tell the owner; null where there is nothing to say. */
export function awakeLine(held, { env = process.env } = {}) {
  if (held) return 'awake: this computer is kept from going to sleep by itself until the creation has reported or this session ends; closing its lid still puts it to sleep';
  if (env.CLAUDE_CODE_REMOTE === 'true' || env.DESIGN_HARNESS_KEEP_AWAKE === '0') return null;
  return 'awake: nothing here keeps this computer from going to sleep, and the work stands still while it sleeps';
}
