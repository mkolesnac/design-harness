#!/usr/bin/env node
/**
 * vision — a screenshot as eyes that see less of it would see it: in lightness
 * alone, and with each colour-vision deficiency.
 *
 * Usage:
 *   design-harness vision <png>... [--as lightness,protan,deutan,tritan] [--out-dir <dir>]
 *
 * Writes one picture per input and view, named `<input>.<view>.png`, beside the
 * input or in `--out-dir` (created when missing). `--as` takes the views,
 * comma-separated; without it, `lightness,protan,deutan`. The views:
 *
 * - `lightness` — every pixel as the grey of the same perceived lightness
 *   (OKLab L). What leads, the button and each boundary must still read here;
 *   what only hue told apart has gone.
 * - `protan`, `deutan` — the two red–green deficiencies at full strength
 *   (Machado et al. 2009), what about one man in twelve sees in some degree:
 *   a status, a selection or a chart series must still be told apart.
 * - `tritan` — the rare blue–yellow deficiency, on request.
 *
 * Prints one line per picture written: its absolute path, its view and its
 * size. Look at each beside the original (`design-harness option-sheet` sets
 * them on one image).
 *
 * Exit codes: 0 written · 1 bad arguments · 2 a picture could not be read or written.
 *
 * sharp comes from the plugin's own dependencies (`lib/deps.mjs`). The pure
 * half is `visionLib.mjs`, tested by `vision.test.mjs`.
 */
import { mkdirSync } from 'node:fs';
import { resolve } from 'node:path';

import { runMain } from '../../lib/browser/surface.mjs';
import { loadSharp } from '../../lib/deps.mjs';
import { outputPathFor, parseVisionArgs, transformPixels } from './visionLib.mjs';

async function main() {
  const opts = parseVisionArgs(process.argv.slice(2));
  if (opts.error) {
    console.error(`vision: ${opts.error}`);
    console.error('usage: design-harness vision <png>... [--as lightness,protan,deutan,tritan] [--out-dir <dir>]');
    return 1;
  }
  const sharp = loadSharp();
  const outDir = opts.outDir ? resolve(opts.outDir) : null;
  if (outDir) mkdirSync(outDir, { recursive: true });
  for (const file of opts.inputs) {
    const input = resolve(file);
    // Four channels whatever the input holds (a grey or a palette PNG too), alpha kept.
    const { data, info } = await sharp(input).toColourspace('srgb').ensureAlpha().raw().toBuffer({ resolveWithObject: true });
    for (const view of opts.views) {
      const output = outputPathFor(input, view, outDir);
      const pixels = transformPixels(data, info, view);
      await sharp(Buffer.from(pixels.buffer), { raw: { width: info.width, height: info.height, channels: info.channels } })
        .png()
        .toFile(output);
      console.log(`${output}  ${view}  ${info.width}×${info.height}`);
    }
  }
  return 0;
}

runMain('vision', main);
