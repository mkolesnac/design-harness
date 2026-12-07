/**
 * ffmpeg, from PATH. The plugin does not ship it (a plugin install runs no install
 * scripts, so no `ffmpeg-static`); `design-harness doctor` checks it. Every call here
 * runs the `ffmpeg` the shell finds, and a missing one is a HarnessError that says so
 * rather than a bare ENOENT.
 */
import { spawnSync } from 'node:child_process';

import { HarnessError } from './errors.mjs';

/** The binary's name, resolved through PATH; tests may point it elsewhere. */
export const FFMPEG = process.env.DESIGN_HARNESS_FFMPEG || 'ffmpeg';

/** True when `ffmpeg -version` runs. */
export function ffmpegAvailable(bin = FFMPEG) {
  const r = spawnSync(bin, ['-version'], { stdio: 'ignore' });
  return !r.error && r.status === 0;
}

/** Throws when ffmpeg is not on PATH, naming what needed it. */
export function requireFfmpeg(what, bin = FFMPEG) {
  if (!ffmpegAvailable(bin)) {
    throw new HarnessError(
      `${what} needs ffmpeg on PATH, and none was found. Install it (macOS: \`brew install ffmpeg\`), then check with \`design-harness doctor\`.`,
    );
  }
}

/** Runs ffmpeg quietly and overwriting; throws with its stderr on failure. */
export function ffmpeg(args, bin = FFMPEG) {
  const result = spawnSync(bin, ['-hide_banner', '-loglevel', 'error', '-y', ...args], { encoding: 'utf8' });
  if (result.error) throw new HarnessError(`ffmpeg could not be started (${result.error.message}); it must be on PATH`);
  if (result.status !== 0) throw new Error(`ffmpeg ${args.join(' ')} failed:\n${result.stderr}`);
}

/** Raw frames on stdout, as a Buffer. */
export function ffmpegFrames(args, { maxBuffer = 512 * 1024 * 1024, bin = FFMPEG } = {}) {
  const result = spawnSync(bin, ['-hide_banner', '-loglevel', 'error', ...args], { maxBuffer });
  if (result.error) throw new HarnessError(`ffmpeg could not be started (${result.error.message}); it must be on PATH`);
  if (result.status !== 0) throw new Error(`ffmpeg ${args.join(' ')} failed:\n${result.stderr}`);
  return result.stdout;
}

/** `ffmpeg -i <file>` with no output: it exits non-zero by design, and its stderr is the probe. */
export function ffmpegProbe(file, bin = FFMPEG) {
  const result = spawnSync(bin, ['-hide_banner', '-i', file], { encoding: 'utf8' });
  if (result.error) throw new HarnessError(`ffmpeg could not be started (${result.error.message}); it must be on PATH`);
  return result.stderr;
}
