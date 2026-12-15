/**
 * What `sync-check` reads from disk: the settings file, the record a sync leaves in the
 * project state, and git, handed to `checkSites` and `checkReadmes`.
 */
import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

import { STATE_FILE, checkReadmes, checkSites, withRecord } from './syncCheckLib.mjs';

/** Today, in the machine's own time zone. */
export function today(now = new Date()) {
  const two = (n) => String(n).padStart(2, '0');
  return `${now.getFullYear()}-${two(now.getMonth() + 1)}-${two(now.getDate())}`;
}

/** A JSON file's value, or null where it is missing or broken. */
function readJson(path) {
  try {
    return JSON.parse(readFileSync(path, 'utf8'));
  } catch {
    return null;
  }
}

/** git in `cwd`: its output, or null where it fails. */
export function gitIn(cwd) {
  return (args) => {
    try {
      return execFileSync('git', args, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], timeout: 5000, maxBuffer: 16 * 1024 * 1024 });
    } catch {
      return null;
    }
  };
}

/** Every site of the project `ctx` names (`projectContext()`), as `checkSites` judges it. */
export function readSites(ctx, { date = today() } = {}) {
  const settings = readJson(ctx.settingsPath);
  if (!settings?.surfaces) return [];
  return checkSites({ surfaces: settings.surfaces, state: readJson(join(ctx.stateDir, STATE_FILE)), git: gitIn(ctx.projectRoot), today: date });
}

/** Every README of the project `ctx` names, as `checkReadmes` judges it. */
export function readReadmes(ctx) {
  const settings = readJson(ctx.settingsPath);
  if (!settings?.surfaces) return [];
  return checkReadmes({ surfaces: settings.surfaces, state: readJson(join(ctx.stateDir, STATE_FILE)), git: gitIn(ctx.projectRoot) });
}

/** Records the end of a sync of `site`, a site's or a README's surface; returns the file's path. */
export function writeRecord(ctx, site, { sha, branch, date = today() }) {
  const path = join(ctx.stateDir, STATE_FILE);
  mkdirSync(ctx.stateDir, { recursive: true });
  writeFileSync(path, `${JSON.stringify(withRecord(readJson(path), site, { date, sha, branch }), null, 2)}\n`);
  return path;
}
