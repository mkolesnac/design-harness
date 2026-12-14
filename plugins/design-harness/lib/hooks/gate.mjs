/**
 * When the plugin's hooks act at all. Every hook under `hooks/` is installed for
 * every project the user opens once the plugin is enabled, so each one first asks
 * `activeRoot`: a hook does nothing, silently, unless
 *
 *   - the session is not a cloud session: `CLAUDE_CODE_REMOTE=true` marks a Claude
 *     Code session run on claude.ai's infrastructure (a scheduled task in a fresh
 *     clone, unattended), where these hooks exit 0 first thing, as the hooks this
 *     plugin was extracted from do; and
 *   - the session's project root holds the settings file, `design-harness.json`. The
 *     project root is `git rev-parse --show-toplevel` of the session's working
 *     directory (the payload's `cwd`, else the hook's own), falling back to
 *     `CLAUDE_PROJECT_DIR` outside a git repository.
 *
 * Two hooks ask only the first, since `/design-harness:init` runs before the settings file
 * is written: `require-sheet-link` acts on its craft-bar sheet question, whose own wording
 * is its gate (`sheetLinkLib.mjs`), and `keep-run` in a session that is on a saved run
 * (`keepRunLib.mjs`).
 *
 * A hook must never block on its own error, so nothing here throws.
 */
import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { join } from 'node:path';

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

/**
 * The project root a hook acts in, or null when the hook must do nothing: a cloud
 * session, no project root, or no `design-harness.json` at it.
 */
export function activeRoot(payload, { env = process.env, cwd = process.cwd(), toplevel = gitToplevel, exists = existsSync } = {}) {
  if (isCloudSession(env)) return null;
  const root = sessionRoot(payload, { env, cwd, toplevel });
  if (!root) return null;
  return exists(join(root, SETTINGS_FILE)) ? root : null;
}
