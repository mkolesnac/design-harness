#!/usr/bin/env node
/**
 * app-reel — a short silent loop of the app at work, for a website: a task played in the real
 * product, recorded frame by frame, zoomed onto what matters, and closed so that it repeats
 * with no jump.
 *
 *   design-harness app-reel <script.json> --out <file.mp4> [--surface <name>] [--signed-out]
 *     [--base <url>] [--session <name>]
 *
 * It opens each shot's route in its OWN playwright-cli session, at the script's viewport
 * (default: the surface's judging viewport) and pixel ratio (2), signed in as `app-shots` is
 * (exit 3 where a ui surface needs a sign-in it has not; `--signed-out` loads none), with the
 * framework's dev chrome hidden. It plays the shot's `setup` steps at full speed, unrecorded, then
 * holds the page's clock and animations and steps them one frame at a time while it plays the
 * shot's `steps` at a fixed pace and draws a pointer gliding to each target: the loop moves as
 * the app does, however fast the machine is. A step that saves something writes data, as in
 * `app-shots`: the caller's to undo.
 *
 * Each shot is zoomed from its `from` to its `to`, slow in and slow out, and fades into the
 * next, the last into the first, so the loop opens on the finished state. Nothing is drawn round
 * the app: its corners, its shadow and its ground are the page's own CSS. Writes <file>.mp4
 * (H.264, silent), <file>.poster.webp (its first frame, for the poster and for less motion) and
 * <file>.frames.jpg (nine frames, first to last, evenly apart; the first is the finished state),
 * and prints its seconds and its weight, with a warning where either is too much for a page. Needs
 * ffmpeg.
 *
 * The script (checked whole before anything opens):
 *
 *   { "viewport": "1366x768", "scale": 2, "fps": 25, "cursor": true, "size": "1200x900",
 *     "transition": 0.6,
 *     "shots": [{ "name": "open-invoice", "route": "/invoices/",
 *                 "setup": [steps], "steps": [steps], "hold": 1800,
 *                 "from": "full", "to": { "text": "Atelier Morel", "pad": 80 } }] }
 *
 * `size` is the loop's own size, twice the size it stands at on the page or a little less; its
 * shape is the shape of what is seen. A step is one of click {role?,name|text|placeholder|selector,
 * nth?} · hover {…as click} · fill {label|placeholder|selector|role+name,nth?,value} · type
 * {…as fill} (key by key) · press "Enter" · scroll "top"|"bottom"|<css> · leave true (the
 * pointer goes out of the window) · wait <ms> · waitFor <text>. A zoom (`from`, `to`) is "full", [x, y, width, height] in the window's CSS
 * pixels, or an element as a click names it, with `pad` (24) round it; `to` defaults to `from`. An
 * element is measured when its shot starts (`from`) and when it ends (`to`; where the steps took
 * it off the screen, where it stood when the shot started).
 *
 * Exit codes: 0 written; 1 bad usage, an invalid script, no ffmpeg; 2 the browser failed, a step
 * failed or a frame is missing (the playwright-cli output is printed); 3 the surface needs a
 * sign-in it does not have.
 */
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';

import { devStripForSurface } from '../../lib/browser/devStrip.mjs';
import { pwSync as pw } from '../../lib/browser/playwright.mjs';
import { checkSignedIn, loadSignIn, savedSignIn, takeSignedOutOption, wrapForSignIn } from '../../lib/browser/signIn.mjs';
import { judgingViewport, resolveSurface, runMain, surfaceBase, takeSurfaceOption } from '../../lib/browser/surface.mjs';
import { loadSharp } from '../../lib/deps.mjs';
import { ffmpeg, requireFfmpeg } from '../../lib/ffmpeg.mjs';
import { blend, extractOf, parseArgs, rawFrameName, recordCode, recordConfig, sheetFrames, timeline, USAGE, validateScript, warningsOf } from './appReelLib.mjs';

/** The run's return value, from playwright-cli's output. */
function runResult(stdout) {
  const m = /### Result\s*\n([\s\S]*?)(?:\n###|$)/.exec(stdout || '');
  if (!m) return null;
  const once = JSON.parse(m[1].trim());
  return typeof once === 'string' ? JSON.parse(once) : once;
}

/** Records every shot's frames under `work`/shots; returns the shots as measured, or null where the browser failed. */
async function record({ session, base, script, found, signedOut, work }) {
  const { hideCss } = devStripForSurface(found?.surface);
  const signIn = savedSignIn(found, { base, signedOut });
  const configFile = join(work, 'config.json');
  const codeFile = join(work, 'record.js');
  writeFileSync(configFile, JSON.stringify(recordConfig(script)));
  const urls = script.shots.map((s) => base.replace(/\/$/, '') + s.route);
  writeFileSync(codeFile, wrapForSignIn(signIn, recordCode({ script, base, outDir: join(work, 'shots'), hideCss }), urls));
  try {
    const opened = pw(session, ['open', `--config=${configFile}`, 'about:blank']);
    if (opened.status !== 0 || /### Error/.test(opened.stdout || '')) {
      console.error(opened.stdout, opened.stderr);
      return null;
    }
    await loadSignIn(pw, session, signIn);
    const run = pw(session, ['run-code', `--filename=${codeFile}`]);
    checkSignedIn(signIn, run.stdout, [codeFile]);
    const shots = run.status === 0 && !/### Error/.test(run.stdout || '') ? runResult(run.stdout) : null;
    if (!Array.isArray(shots)) {
      console.error(run.stdout, run.stderr);
      return null;
    }
    for (const s of shots) {
      const written = readdirSync(join(work, 'shots', s.name)).length;
      if (written !== s.frames) {
        console.error(`app-reel: shot ${s.name} recorded ${s.frames} frames, ${written} on disk`);
        return null;
      }
    }
    return shots;
  } finally {
    signIn?.cleanup();
    pw(session, ['close']);
  }
}

/** Draws every frame of the loop from the recorded ones, into `work`/loop; returns how many. */
async function draw({ shots, script, work }) {
  const sharp = loadSharp();
  const { size, viewport } = script;
  const frames = timeline(shots, { ...script, aspect: size.width / size.height });
  mkdirSync(join(work, 'loop'));
  const cutOf = ({ shot, frame, rect }) =>
    sharp(join(work, 'shots', rawFrameName(shots[shot].name, frame)))
      .extract(extractOf(rect, { viewport, scale: script.scale }))
      .resize(size.width, size.height, { fit: 'fill' });
  for (const [k, layers] of frames.entries()) {
    let picture = cutOf(layers.at(-1));
    if (layers.length === 2) {
      const [under, over] = await Promise.all(layers.map((l) => cutOf(l).removeAlpha().raw().toBuffer()));
      picture = sharp(blend(under, over, layers[1].opacity), { raw: { width: size.width, height: size.height, channels: 3 } });
    }
    await picture.jpeg({ quality: 95, chromaSubsampling: '4:4:4' }).toFile(join(work, rawFrameName('loop', k)));
  }
  return frames.length;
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
  let json;
  try {
    json = JSON.parse(readFileSync(resolve(opts.script), 'utf8'));
  } catch (err) {
    console.error(`app-reel: cannot read ${opts.script}: ${err.message}`);
    return 1;
  }
  const { script, error } = validateScript(json, { viewport: judgingViewport(found, '1366x768') });
  if (error) {
    console.error(`app-reel: ${error}`);
    return 1;
  }
  requireFfmpeg('app-reel');
  const base = opts.base || (found ? await surfaceBase(found) : null);
  if (!base) {
    console.error('app-reel: --base <url> is required outside a project');
    return 1;
  }
  const out = resolve(opts.out);
  const stem = out.slice(0, -'.mp4'.length);
  mkdirSync(dirname(out), { recursive: true });
  const work = mkdtempSync(join(tmpdir(), 'app-reel-'));
  try {
    const shots = await record({ session: opts.session, base, script, found, signedOut, work });
    if (!shots) return 2;
    const count = await draw({ shots, script, work });
    const loop = join(work, 'loop', '%05d.jpg');
    ffmpeg(['-framerate', String(script.fps), '-i', loop, '-an', '-c:v', 'libx264', '-crf', '21', '-preset', 'slow', '-vf', 'scale=in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p', '-color_range', 'tv', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-movflags', '+faststart', out]);
    ffmpeg(['-i', loop, '-vf', `select='${sheetFrames(count).map((n) => `eq(n\\,${n})`).join('+')}',scale=560:-2,tile=3x3:padding=8:color=white`, '-frames:v', '1', `${stem}.frames.jpg`]);
    await loadSharp()(join(work, rawFrameName('loop', 0))).webp({ quality: 85 }).toFile(`${stem}.poster.webp`);
    const made = { seconds: +(count / script.fps).toFixed(2), kb: Math.round(statSync(out).size / 1024) };
    console.log(JSON.stringify({ ...made, ...script.size }));
    for (const file of [out, `${stem}.poster.webp`, `${stem}.frames.jpg`]) console.log(file);
    for (const warning of warningsOf(made)) console.error(`warning: ${warning}`);
    return 0;
  } finally {
    rmSync(work, { recursive: true, force: true });
  }
}

runMain('app-reel', main);
