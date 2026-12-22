#!/usr/bin/env node
/**
 * page-set — the reading folders for a whole-page reading: one to
 * three full-page captures cut into screen-height slices, copied into one folder
 * per reading as page-a-01.png, page-b-01.png … in that reading's own order of
 * the pages, with the key (which letter is which page in each reading) written
 * outside the folders. A page rework's recommendation is decided by these
 * readings, read with `blind-read` and the `understand` question; a creation's
 * finished page, given alone, is read with the `visit` question.
 *
 * Usage:
 *   design-harness page-set --page <a-full.png> [--page <b-full.png>] [--page <c-full.png>] \
 *     --out <scratch>/understand --key <scratch>/understand-key.json \
 *     [--slice-height PX] [--surface NAME]
 *
 * A slice is as high as the surface's judging viewport (`surfaces.<s>.viewports.judging`;
 * 768 outside a project), unless `--slice-height` says otherwise. Six readings for
 * three pages (every order), four for two (each order twice), two for one. Prints each reading as
 * a `blind-read` label, one per line. It refuses an --out whose path holds a word
 * that tells a page's side (today, current, composition …), a reading folder that
 * already holds files, and a key inside --out. sharp comes from the plugin's own
 * dependencies.
 *
 * Exit codes: 0 written · 1 bad arguments, an invalid settings file or a refused path ·
 * 2 a capture could not be read or cut.
 *
 * The pure half is `pageSetLib.mjs`, tested by `page-set.test.mjs`.
 */
import { existsSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';

import { judgingViewport, resolveSurface, runMain, takeSurfaceOption } from '../../lib/browser/surface.mjs';
import { loadSharp } from '../../lib/deps.mjs';
import { parseViewport } from '../mock-shots/mockShotsLib.mjs';
import { keyDir, outPathLeak, parsePageSetArgs, planPageSet, readingLabel, SLICE_HEIGHT, sliceRects } from './pageSetLib.mjs';

async function main() {
  const { surface, rest } = takeSurfaceOption(process.argv.slice(2));
  const found = await resolveSurface({ surface });
  const judging = judgingViewport(found, null);
  const opts = parsePageSetArgs(rest, { sliceHeight: judging ? parseViewport(judging).height : SLICE_HEIGHT });
  if (opts.error) {
    console.error(`page-set: ${opts.error}`);
    return 1;
  }
  const leak = outPathLeak(opts.out);
  if (leak.length) {
    console.error(`page-set: --out names a side (${leak.join(', ')}); give the folder a neutral name`);
    return 1;
  }
  const sharp = loadSharp();
  const rects = [];
  for (const page of opts.pages) {
    const meta = await sharp(page).metadata();
    rects.push(sliceRects(meta.width, meta.height, opts.sliceHeight));
  }
  const { readings, key } = planPageSet({ pages: opts.pages, sliceCounts: rects.map((r) => r.length), out: opts.out });
  for (const reading of readings) {
    if (existsSync(reading.dir) && readdirSync(reading.dir).length) {
      console.error(`page-set: ${reading.dir} already holds files; give a new --out`);
      return 1;
    }
  }
  for (const reading of readings) {
    mkdirSync(reading.dir, { recursive: true });
    for (const file of reading.files) {
      const rect = rects[file.pageIndex][file.slice];
      await sharp(opts.pages[file.pageIndex]).extract(rect).png().toFile(file.dest);
    }
  }
  mkdirSync(keyDir(opts.key), { recursive: true });
  writeFileSync(opts.key, `${JSON.stringify(key, null, 2)}\n`);
  for (const reading of readings) console.log(readingLabel(reading));
  return 0;
}

runMain('page-set', main);
