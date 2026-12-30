/**
 * ffmpeg, from PATH. The plugin does not ship it (a plugin install runs no install
 * scripts, so no `ffmpeg-static`); `design-harness doctor` checks it.
 */
import { spawnSync } from 'node:child_process';

import { HarnessError } from './errors.mjs';

/** Throws when ffmpeg is not on PATH, naming what needed it. */
export function requireFfmpeg(what, bin = 'ffmpeg') {
  const r = spawnSync(bin, ['-version'], { stdio: 'ignore' });
  if (r.error || r.status !== 0) {
    throw new HarnessError(`${what} needs ffmpeg on PATH, and none was found. Install it (macOS: \`brew install ffmpeg\`), then check with \`design-harness doctor\`.`);
  }
}

/** Runs ffmpeg quietly and overwriting; throws with its stderr on failure. */
export function ffmpeg(args, bin = 'ffmpeg') {
  const result = spawnSync(bin, ['-hide_banner', '-loglevel', 'error', '-y', ...args], { encoding: 'utf8' });
  if (result.error) throw new HarnessError(`ffmpeg could not be started (${result.error.message}); it must be on PATH`);
  if (result.status !== 0) throw new Error(`ffmpeg ${args.join(' ')} failed:\n${result.stderr}`);
}
