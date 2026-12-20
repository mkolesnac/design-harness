#!/usr/bin/env node
/**
 * app-reel — a hero video made from the app itself: a short task played in
 * the real product, recorded frame by frame, then set in a styled window on
 * a ground, zoomed onto what matters and cross-faded shot to shot.
 *
 *   design-harness app-reel record <script.json> --out <dir> [--surface <name>] [--signed-out]
 *     [--base <url>] [--session <name>]
 *   design-harness app-reel compose <script.json> --out <dir> [--only wide|tall] [--session <name>]
 *
 * `record` opens each shot's route in its OWN playwright-cli session, at the
 * script's viewport (default: the surface's judging viewport) and pixel ratio
 * (2), signed in as `app-shots` is (the surface's saved sign-in; exit 3 where
 * a ui surface needs one it has not; `--signed-out` loads none), with the
 * framework's dev chrome hidden. It plays the shot's `setup` steps at full
 * speed, then holds the page's clock and animations and steps them one frame
 * at a time (1/fps s), a JPEG of each, while it plays the shot's `steps` at a
 * fixed pace and draws its own pointer gliding to each target: a reel moves
 * as the app does, however fast the machine is. `"text": "soft"` blurs every
 * word on the screen into a smudge of its own colour, so the screen reads as
 * the app with nothing to read. Writes <dir>/raw/<shot>/00001.jpg … and
 * <dir>/shots.json (each shot's frame count and its zoom's two rectangles).
 * A step that submits a form writes data, as in `app-shots`: the caller's to undo.
 *
 * `compose` reads <dir>/shots.json and the raw frames and draws, per size
 * (`sizes.wide` 1920x1080 and `sizes.tall` 1080x1440 by default; `--only`
 * one), every output frame on a page: the ground (`ground`, a CSS background),
 * the window (`frame`: inset, radius, shadow, border), each shot zoomed from
 * its `from` to its `to` rectangle with a slow-in, slow-out ease, the next
 * shot fading in over the last `transition` seconds of the one before. Writes
 * <dir>/reel.<size>.mp4 (H.264, near-lossless: the source `design-harness
 * footage` cuts the served loop from), <dir>/reel.<size>.frames.jpg (eight
 * frames, to judge it by) and <dir>/reel.json (seconds, sizes, warnings).
 *
 * The script (validated whole before anything opens):
 *
 *   { "viewport": "1366x768", "scale": 2, "fps": 25, "text": "keep" | "soft", "cursor": true,
 *     "ground": "linear-gradient(135deg, #1b2440, #3a2a5c)",
 *     "frame": { "inset": 0.08, "radius": 18, "shadow": "<box-shadow>", "border": "<border>" },
 *     "transition": 0.6, "sizes": { "wide": "1920x1080", "tall": "1080x1440" },
 *     "shots": [{ "name": "open-invoice", "route": "/invoices/",
 *                 "setup": [steps], "steps": [steps], "hold": 1200,
 *                 "from": "full", "to": { "text": "Atelier Morel", "pad": 80 } }] }
 *
 * A step is one of click {role?,name|text|placeholder|selector,nth?} · hover {…as click} ·
 * fill {label|placeholder|selector|role+name,nth?,value} · type {…as fill} (key by key) ·
 * press "Enter" · scroll "top"|"bottom"|<css> · wait <ms> · waitFor <text>.
 * A zoom (`from`, `to`) is "full", [x, y, width, height] in the window's CSS
 * pixels, or an element as a click names it, with `pad` (24) round it; `to`
 * defaults to `from`. An element is measured when its shot starts (`from`) and
 * when it ends (`to`; where the steps took it off the screen, as a sent form
 * does, where it stood when the shot started). The tall reel keeps each
 * shot's `to` in view where the window is too wide to show whole.
 *
 * Exit codes: 0 written; 1 bad usage, an invalid script, no ffmpeg; 2 the
 * browser failed, a step failed or a frame is missing (the playwright-cli
 * output is printed); 3 the surface needs a sign-in it does not have.
 */
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

import { devStripForSurface } from '../../lib/browser/devStrip.mjs';
import { pwSync as pw } from '../../lib/browser/playwright.mjs';
import { checkSignedIn, loadSignIn, savedSignIn, takeSignedOutOption, wrapForSignIn } from '../../lib/browser/signIn.mjs';
import { judgingViewport, resolveSurface, runMain, surfaceBase, takeSurfaceOption } from '../../lib/browser/surface.mjs';
import { ffmpeg, requireFfmpeg } from '../../lib/ffmpeg.mjs';
import {
  composeCode,
  composeConfig,
  composeHtml,
  frameBox,
  judgeLength,
  parseArgs,
  recordCode,
  recordConfig,
  reelSeconds,
  timeline,
  USAGE,
  validateScript,
} from './appReelLib.mjs';

function readScript(file, viewport) {
  let json;
  try {
    json = JSON.parse(readFileSync(resolve(file), 'utf8'));
  } catch (err) {
    return { error: `cannot read ${file}: ${err.message}` };
  }
  return validateScript(json, { viewport });
}

/** The run's return value, from playwright-cli's output. */
function runResult(stdout) {
  const m = /### Result\s*\n([\s\S]*?)(?:\n###|$)/.exec(stdout || '');
  if (!m) return null;
  let text = m[1].trim();
  try {
    const once = JSON.parse(text);
    if (typeof once === 'string') text = once;
    else return once;
  } catch {
    // raw below
  }
  return JSON.parse(text);
}

function openSession(session, config, outDir) {
  const cfg = join(outDir, `_app-reel-config-${process.pid}.json`);
  writeFileSync(cfg, JSON.stringify(config));
  const opened = pw(session, ['open', `--config=${cfg}`, 'about:blank']);
  rmSync(cfg, { force: true });
  if (opened.status !== 0 || /### Error/.test(opened.stdout || '')) {
    console.error(opened.stdout, opened.stderr);
    throw new Error('playwright-cli open failed');
  }
}

async function record(opts, script, found, signedOut) {
  const base = opts.base || (found ? await surfaceBase(found) : null);
  if (!base) {
    console.error('app-reel: --base <url> is required outside a project');
    return 1;
  }
  const { hideCss } = devStripForSurface(found?.surface);
  const signIn = savedSignIn(found, { base, signedOut });
  const outDir = resolve(opts.out);
  rmSync(join(outDir, 'raw'), { recursive: true, force: true });
  mkdirSync(outDir, { recursive: true });
  const codeFile = join(outDir, `_app-reel-record-${process.pid}.js`);
  const urls = script.shots.map((s) => base.replace(/\/$/, '') + s.route);
  writeFileSync(codeFile, wrapForSignIn(signIn, recordCode({ script, base, outDir, hideCss }), urls));
  let shots = null;
  try {
    openSession(opts.session, recordConfig(script), outDir);
    await loadSignIn(pw, opts.session, signIn);
    const run = pw(opts.session, ['run-code', `--filename=${codeFile}`]);
    checkSignedIn(signIn, run.stdout, [codeFile]);
    if (run.status !== 0 || /### Error/.test(run.stdout || '')) {
      console.error(run.stdout, run.stderr);
      return 2;
    }
    shots = runResult(run.stdout);
  } finally {
    signIn?.cleanup();
    pw(opts.session, ['close']);
    rmSync(codeFile, { force: true });
  }
  if (!Array.isArray(shots)) {
    console.error('app-reel: the recording returned no shots');
    return 2;
  }
  for (const s of shots) {
    const dir = join(outDir, 'raw', s.name);
    const count = existsSync(dir) ? readdirSync(dir).filter((f) => f.endsWith('.jpg')).length : 0;
    if (count !== s.frames) {
      console.error(`app-reel: shot ${s.name} recorded ${s.frames} frames, ${count} on disk`);
      return 2;
    }
  }
  writeFileSync(join(outDir, 'shots.json'), `${JSON.stringify({ viewport: script.viewport, scale: script.scale, fps: script.fps, shots }, null, 2)}\n`);
  const seconds = reelSeconds(shots.map((s) => s.frames / script.fps), script.transition);
  for (const s of shots) console.log(JSON.stringify({ shot: s.name, frames: s.frames, seconds: +(s.frames / script.fps).toFixed(2), from: s.from, to: s.to, url: s.url }));
  const warning = judgeLength(seconds);
  if (warning) console.error(`warning: ${warning}`);
  console.log(join(outDir, 'shots.json'));
  return 0;
}

function compose(opts, script) {
  requireFfmpeg('app-reel compose');
  const outDir = resolve(opts.out);
  const shotsFile = join(outDir, 'shots.json');
  if (!existsSync(shotsFile)) {
    console.error(`app-reel: ${shotsFile} is missing; record first`);
    return 1;
  }
  const recorded = JSON.parse(readFileSync(shotsFile, 'utf8'));
  const byName = new Map(recorded.shots.map((s) => [s.name, s]));
  const shots = [];
  for (const s of script.shots) {
    const r = byName.get(s.name);
    if (!r) {
      console.error(`app-reel: shot ${s.name} was not recorded; record again`);
      return 1;
    }
    shots.push(r);
  }
  if (recorded.fps !== script.fps || recorded.viewport.width !== script.viewport.width || recorded.viewport.height !== script.viewport.height) {
    console.error('app-reel: the script\'s fps or viewport changed since the recording; record again');
    return 1;
  }
  const sizes = opts.only ? [opts.only] : Object.keys(script.sizes);
  const made = {};
  const warnings = [];
  openSession(opts.session, composeConfig(), outDir);
  try {
    for (const name of sizes) {
      const size = script.sizes[name];
      const box = frameBox(size, script.viewport, script.frame.inset, { fill: name === 'tall' });
      const frames = timeline(shots, { fps: script.fps, transition: script.transition, aspect: box.aspect, viewport: script.viewport });
      const page = join(outDir, `compose-${name}.html`);
      writeFileSync(page, composeHtml({ size, ground: script.ground, frame: script.frame, box, shots, viewport: script.viewport }));
      const framesDir = join(outDir, `frames-${name}`);
      rmSync(framesDir, { recursive: true, force: true });
      mkdirSync(framesDir, { recursive: true });
      const codeFile = join(outDir, `_app-reel-compose-${process.pid}.js`);
      writeFileSync(codeFile, composeCode({ url: `file://${page}`, size, frames, outDir: framesDir }));
      const run = pw(opts.session, ['run-code', `--filename=${codeFile}`]);
      rmSync(codeFile, { force: true });
      if (run.status !== 0 || /### Error/.test(run.stdout || '')) {
        console.error(run.stdout, run.stderr);
        return 2;
      }
      const written = readdirSync(framesDir).filter((f) => f.endsWith('.jpg')).length;
      if (written !== frames.length) {
        console.error(`app-reel: ${name} drew ${written} of ${frames.length} frames`);
        return 2;
      }
      const mp4 = join(outDir, `reel.${name}.mp4`);
      ffmpeg(['-framerate', String(script.fps), '-i', join(framesDir, '%05d.jpg'), '-c:v', 'libx264', '-crf', '14', '-preset', 'medium', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', mp4]);
      const sheet = join(outDir, `reel.${name}.frames.jpg`);
      const every = Math.max(1, Math.floor(frames.length / 8));
      const tile = size.width >= size.height ? '4x2' : '8x1';
      ffmpeg(['-i', mp4, '-vf', `select='not(mod(n\\,${every}))',scale=480:-2,tile=${tile}:padding=8:color=white`, '-fps_mode', 'passthrough', '-frames:v', '1', sheet]);
      rmSync(framesDir, { recursive: true, force: true });
      made[name] = { file: mp4, sheet, width: size.width, height: size.height, frames: frames.length, seconds: +(frames.length / script.fps).toFixed(2), kb: Math.round(statSync(mp4).size / 1024) };
      console.log(mp4);
      console.log(sheet);
    }
  } finally {
    pw(opts.session, ['close']);
  }
  const seconds = reelSeconds(shots.map((s) => s.frames / script.fps), script.transition);
  const warning = judgeLength(seconds);
  if (warning) {
    warnings.push(warning);
    console.error(`warning: ${warning}`);
  }
  writeFileSync(join(outDir, 'reel.json'), `${JSON.stringify({ seconds: +seconds.toFixed(2), fps: script.fps, text: script.text, sizes: made, warnings }, null, 2)}\n`);
  console.log(join(outDir, 'reel.json'));
  return 0;
}

async function main() {
  const argv = process.argv.slice(2);
  if (argv.length === 0 || argv.includes('--help') || argv.includes('-h')) {
    console.log(USAGE);
    return argv.length === 0 ? 1 : 0;
  }
  const { surface, rest: afterSurface } = takeSurfaceOption(argv);
  const { signedOut, rest } = takeSignedOutOption(afterSurface);
  const opts = parseArgs(rest);
  if (opts.error) {
    console.error(`app-reel: ${opts.error}\n${USAGE}`);
    return 1;
  }
  const found = await resolveSurface({ surface });
  const checked = readScript(opts.script, judgingViewport(found, '1366x768'));
  if (checked.error) {
    console.error(`app-reel: ${checked.error}`);
    return 1;
  }
  return opts.command === 'record' ? record(opts, checked.script, found, signedOut) : compose(opts, checked.script);
}

runMain('app-reel', main);
