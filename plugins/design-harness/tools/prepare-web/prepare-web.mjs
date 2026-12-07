#!/usr/bin/env node
/**
 * prepare-web — converts an approved illustration PNG into the WebP a marketing site
 * serves: the drawing's paper is stretched to pure white so the page can print it with
 * mix-blend-mode: multiply. No resize unless `--width` asks for one (a cutout the page
 * shows smaller than the render, kept at twice its CSS width). A transparent render keeps
 * its alpha. sharp comes from the plugin's own dependencies.
 *
 * Usage:
 *   design-harness prepare-web <in.png> <out.webp> [--quality 82] [--no-whiten] [--width N] \
 *     [--alpha-quality N] [--alpha-floor N]
 *
 * Exit codes: 0 written · 1 bad arguments, a missing file or a picture that could not be read.
 *
 * The pure half is `prepareWebLib.mjs` (arguments) and `tools/image/imageLib.mjs` (pixels),
 * tested by `prepare-web.test.mjs`.
 */
import { existsSync, mkdirSync, statSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

import { runMain } from '../../lib/browser/surface.mjs';
import { loadSharp } from '../../lib/deps.mjs';
import { clearFaintAlpha, detectPaperColour, stretchPixels, whiteStretchMultipliers } from '../image/imageLib.mjs';
import { parsePrepareWebArgs } from './prepareWebLib.mjs';

async function main() {
  const opts = parsePrepareWebArgs(process.argv.slice(2));
  if (opts.error) {
    console.error(`prepare-web: ${opts.error}`);
    return 1;
  }
  const { input, output, quality, whiten, width, alphaQuality, alphaFloor } = opts;
  if (!existsSync(input)) {
    console.error(`prepare-web: no such file: ${input}`);
    return 1;
  }
  try {
    const sharp = loadSharp();
    const { data, info } = await sharp(input).raw().toBuffer({ resolveWithObject: true });
    const paper = whiten ? detectPaperColour(data, info.width, info.height, info.channels) : null;
    const pixels = paper ? stretchPixels(data, info.channels, whiteStretchMultipliers(paper)) : data;
    const cleared = alphaFloor > 0 && info.channels === 4 ? clearFaintAlpha(pixels, alphaFloor) : 0;

    mkdirSync(dirname(resolve(output)), { recursive: true });
    let image = sharp(Buffer.from(pixels), { raw: { width: info.width, height: info.height, channels: info.channels } });
    if (width !== null && width < info.width) image = image.resize({ width });
    const written = await image.webp({ quality, alphaQuality }).toFile(output);

    const bytes = statSync(output).size;
    if (paper) console.log(`paper rgb(${paper.r}, ${paper.g}, ${paper.b}) → white`);
    else console.log('colours kept (--no-whiten)');
    if (alphaFloor > 0) console.log(`alpha below ${alphaFloor} cleared on ${cleared} pixels`);
    console.log(`${output}: ${written.width}×${written.height}, WebP q${quality}, ${bytes} bytes (${(bytes / 1024).toFixed(1)} KB)`);
    return 0;
  } catch (error) {
    console.error(`prepare-web: ${error.message}`);
    return 1;
  }
}

runMain('prepare-web', main);
