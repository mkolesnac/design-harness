#!/usr/bin/env node
/**
 * glare — how much of a screen is in loud colour: what tires the eye where
 * every contrast floor passes. Reads a picture of one screen (a generated
 * render, a sketch's or a live page's screenshot, a capture at the judging
 * viewport) and prints, under its path:
 *
 *   loud colour: 80% of the screen ✗ (more than half: nowhere for the eye to rest)
 *   loud hues: blue 79%, lime 1%
 *
 * Usage:
 *   design-harness glare <picture>... [--json]
 *
 * Loud is strong colour that glows: OKLCH chroma 0.13 or more at lightness 0.40
 * or more (`contrast`'s `running text ✗` mark reads a ground by the same line):
 * a vivid blue, an orange, a lime at full strength, never a deep dark of a hue
 * nor a pale or muted tint. A screen is over its line where loud colour covers
 * more than half of it. What the lines bind is `docs/site/look.md` → 3a →
 * „Loud colour is spent, never spread". `--json` prints the readings as one
 * JSON array instead.
 *
 * The picture is read at 640 px wide, transparency flattened on white.
 *
 * Exit codes: 0 printed (a ✗ is a reading, not a failure) · 1 bad arguments ·
 * 2 a picture could not be read.
 *
 * sharp comes from the plugin's own dependencies (`lib/deps.mjs`). The pure
 * half is `glareLib.mjs`, tested by `glare.test.mjs`.
 */
import { resolve } from 'node:path';

import { runMain } from '../../lib/browser/surface.mjs';
import { loadSharp } from '../../lib/deps.mjs';
import { formatGlare, parseGlareArgs, readGlare } from './glareLib.mjs';

const READ_WIDTH = 640;

async function main() {
  const opts = parseGlareArgs(process.argv.slice(2));
  if (opts.error) {
    console.error(`glare: ${opts.error}`);
    console.error('usage: design-harness glare <picture>... [--json]');
    return 1;
  }
  const sharp = loadSharp();
  const readings = [];
  for (const file of opts.inputs) {
    const input = resolve(file);
    let raw;
    try {
      raw = await sharp(input)
        .flatten({ background: '#ffffff' })
        .resize({ width: READ_WIDTH, withoutEnlargement: true })
        .toColourspace('srgb')
        .raw()
        .toBuffer({ resolveWithObject: true });
    } catch (err) {
      console.error(`glare: ${input} could not be read: ${err.message}`);
      return 2;
    }
    const reading = readGlare(raw.data, raw.info);
    readings.push({ picture: input, ...reading });
    if (!opts.json) {
      console.log(input);
      for (const line of formatGlare(reading)) console.log(line);
    }
  }
  if (opts.json) console.log(JSON.stringify(readings, null, 2));
  return 0;
}

runMain('glare', main);
