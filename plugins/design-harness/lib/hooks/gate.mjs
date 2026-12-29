/**
 * When the plugin's hooks act at all. Every hook under `hooks/` is installed for
 * every project the user opens once the plugin is enabled, so each one first asks
 * `activeRoot`: a hook does nothing, silently, unless
 *
 *   - the session is not a cloud session: `CLAUDE_CODE_REMOTE=true` marks a Claude
 *     Code session run on claude.ai's infrastructure (a scheduled task in a fresh
 *     clone, unattended), where these hooks exit 0 first thing, as the hooks this
 *     plugin was extracted from do; and
 *   - the session's project root holds the settings file, `design-harness.json`, or the
 *     session is on a saved run: a new website needs no settings file, and a creation
 *     starts before the file is written. The
 *     project root is `git rev-parse --show-toplevel` of the session's working
 *     directory (the payload's `cwd`, else the hook's own), falling back to
 *     `CLAUDE_PROJECT_DIR` outside a git repository.
 *
 * Two hooks have a gate of their own: `require-sheet-link`, on the question about a sheet
 * the session made for the owner and has not shown (`sheetLinkLib.mjs`), since an
 * improve run, which is not saved, sets a surface up before the file is written, and `keep-run`, on the saved run alone (`keepRunLib.mjs`).
 *
 * A hook must never block on its own error, so nothing here throws.
 */
import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { join } from 'node:path';

import { currentRun } from '../../tools/run/runStore.mjs';
import { projectContext } from '../projectRoot.mjs';

export const SETTINGS_FILE = 'design-harness.json';

/** True in a Claude Code cloud session. */
export function isCloudSession(env = process.env) {
  return env.CLAUDE_CODE_REMOTE === 'true';
}

/** A hook payload from its stdin text; null when it is not a JSON object. */
export function parsePayload(text) {
  try {
    const payload = JSON.parse(text);
    return payload && typeof payload === 'object' && !Array.isArray(payload) ? payload : null;
  } catch {
    return null;
  }
}

/** `git rev-parse --show-toplevel` of `dir`, or null. */
export function gitToplevel(dir) {
  try {
    const out = execFileSync('git', ['rev-parse', '--show-toplevel'], {
      cwd: dir,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
      timeout: 5000,
    }).trim();
    return out || null;
  } catch {
    return null;
  }
}

/**
 * The session's project root for a hook payload, or null when there is none.
 * `toplevel` is injectable for tests.
 */
export function sessionRoot(payload, { env = process.env, cwd = process.cwd(), toplevel = gitToplevel } = {}) {
  const dir = (payload && typeof payload.cwd === 'string' && payload.cwd) || cwd;
  return toplevel(dir) || env.CLAUDE_PROJECT_DIR || null;
}

/** True where the payload's session is on a saved run of the project at `root`. */
export function onSavedRun(payload, root) {
  if (typeof payload?.session_id !== 'string') return false;
  try {
    return currentRun(projectContext(root).stateDir, payload.session_id) !== null;
  } catch {
    return false;
  }
}

/**
 * The project root a hook acts in, or null when the hook must do nothing: a cloud
 * session, no project root, or neither `design-harness.json` at it nor a saved run of the session.
 */
export function activeRoot(payload, { env = process.env, cwd = process.cwd(), toplevel = gitToplevel, exists = existsSync, saved = onSavedRun } = {}) {
  if (isCloudSession(env)) return null;
  const root = sessionRoot(payload, { env, cwd, toplevel });
  if (!root) return null;
  return exists(join(root, SETTINGS_FILE)) || saved(payload, root) ? root : null;
}
