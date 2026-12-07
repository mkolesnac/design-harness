#!/usr/bin/env node
/**
 * crop — cut one region out of a screenshot or a render.
 *
 * Usage:
 *   design-harness crop <in.png> <out.png> --rect x,y,w,h [--scale 2] [--flatten #rrggbb]
 *
 * `--rect` is in the picture's own pixels; with `--scale N` it is in CSS pixels
 * (a box `measure` printed) and is multiplied by N for a 2× capture. A
 * rectangle running past an edge is clipped to it. The output format follows
 * the output file's extension (png, jpg, webp). `--flatten #rrggbb` lays a
 * transparent picture on that colour (a generated cutout on its section's
 * ground, so a blind reader sees it as the page shows it); with `--flatten`
 * alone, `--rect` may be left out and the whole picture is kept. Prints the
 * output's absolute path and size. The output's folder is created when missing.
 *
 * To capture a page element alone, `mock-shots --element <selector>` is the
 * tool; this one crops a picture already on disk.
 *
 * Exit codes: 0 written · 1 bad arguments · 2 the image could not be read or written.
 *
 * sharp comes from the plugin's own dependencies (`lib/deps.mjs`). The pure
 * half is `cropLib.mjs`, tested by `crop.test.mjs`.
 */
import { mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

import { runMain } from '../../lib/browser/surface.mjs';
import { loadSharp } from '../../lib/deps.mjs';
import { parseCropArgs, regionFor } from './cropLib.mjs';

async function main() {
  const opts = parseCropArgs(process.argv.slice(2));
  if (opts.error) {
    console.error(`crop: ${opts.error}`);
    return 1;
  }
  const sharp = loadSharp();
  const input = resolve(opts.input);
  const output = resolve(opts.output);
  const meta = await sharp(input).metadata();
  const whole = { left: 0, top: 0, width: meta.width, height: meta.height };
  const region = opts.rect ? regionFor(opts.rect, opts.scale, { width: meta.width, height: meta.height }) : whole;
  if (region.error) {
    console.error(`crop: ${region.error}`);
    return 1;
  }
  // The output's folder is created here: a crop into a folder that does not
  // exist yet otherwise fails with exit 2.
  mkdirSync(dirname(output), { recursive: true });
  let image = sharp(input).extract(region);
  if (opts.flatten) image = image.flatten({ background: opts.flatten });
  await image.toFile(output);
  console.log(`${output} ${region.width}×${region.height}`);
  return 0;
}

runMain('crop', main);
