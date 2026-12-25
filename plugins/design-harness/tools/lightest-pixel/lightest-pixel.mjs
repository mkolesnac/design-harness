#!/usr/bin/env node
/**
 * The lightest pixel of a region of a screenshot, and its WCAG 2.x contrast
 * against a reference colour — how a design run measures a coloured ground
 * "at its lightest point" against what it sits on, since a floor is checked by
 * the number, never by eye.
 *
 *   design-harness lightest-pixel <png> <x> <y> <w> <h> [refHex] [step] [--stats] [--grid N] [--surface NAME]
 *
 * - <x> <y> <w> <h>: the region in CSS px of the capture (pick an interior
 *   patch of the ground, clear of its rounded corners, text and white objects —
 *   an antialiased edge pixel is always lighter than the ground).
 * - refHex: the parent the ground sits on, or the colour of a text on it (default the surface's canvas colour,
 *   `surfaces.<s>.canvasHex`; #ffffff outside a project).
 * - step: sample every n-th pixel (default 2).
 *
 * - --stats: also the strongest tinted pixel (a gradient's or a pale ground's
 *   peak against a light parent) and the mean of the tinted pixels — how strong
 *   an atmosphere is, not only its floor; and the pixel that contrasts least with
 *   refHex, whatever its colour: with a text's colour as refHex and the text
 *   hidden in the capture, where that text reads worst.
 * - --grid N: the region in N × N cells, each cell's mean ratio, rows top to
 *   bottom — where a gradient fades out, and whether it shows an edge.
 *
 * Prints the lightest *tinted* pixel (chroma ≥ 12, so white objects and text
 * are skipped) and the lightest pixel of any kind, each with its hex, position
 * and ratio, then what the flags ask for. Reads PNGs through sharp from the
 * plugin's own dependencies. The maths is `lightestPixelLib.mjs`, tested by
 * `lightest-pixel.test.mjs`.
 *
 * Exit codes: 0 printed · 1 bad arguments or an invalid settings file · 2 the picture could not be read.
 */
import { canvasHex, resolveSurface, runMain, takeSurfaceOption } from '../../lib/browser/surface.mjs';
import { loadSharp } from '../../lib/deps.mjs';
import { contrast, DEFAULT_REF_HEX, gridRatios, hexLuminance, leastContrast, parseArgs, regionStats, toHex } from './lightestPixelLib.mjs';

async function main() {
  const { surface, rest } = takeSurfaceOption(process.argv.slice(2));
  const found = await resolveSurface({ surface });
  const args = parseArgs(rest, { refDefault: canvasHex(found, DEFAULT_REF_HEX) });
  if (args.error) {
    console.error(`lightest-pixel: ${args.error}`);
    console.error('usage: design-harness lightest-pixel <png> <x> <y> <w> <h> [refHex] [step] [--stats] [--grid N] [--surface NAME]');
    return 1;
  }
  const { file, rect, refHex, step, stats, grid } = args;
  const sharp = loadSharp();
  const { data, info } = await sharp(file).raw().toBuffer({ resolveWithObject: true });
  const ref = hexLuminance(refHex);
  const s = regionStats(data, info, rect, step);
  const line = (label, p) => {
    if (!p) return `${label}: none`;
    const at = p.x === undefined ? '' : ` at (${p.x}, ${p.y})`;
    const n = p.count === undefined ? '' : ` over ${p.count} tinted pixels`;
    return `${label}: ${toHex(p.r, p.g, p.b)}${at}${n} — ${contrast(p.L, ref).toFixed(2)} : 1 against ${refHex}`;
  };
  console.log(line('lightest tinted pixel', s.lightestTinted));
  console.log(line('lightest pixel of any kind', s.lightestAny));
  if (stats) {
    console.log(line('strongest tinted pixel (the peak)', s.peakTinted));
    console.log(line('mean of the tinted pixels', s.meanTinted));
    console.log(line(`pixel that contrasts least with ${refHex}`, leastContrast(data, info, rect, ref, step)));
  }
  if (grid) {
    console.log(`mean ratio against ${refHex}, ${grid}×${grid} cells, rows top to bottom:`);
    for (const row of gridRatios(data, info, rect, grid, ref, step)) {
      console.log(`  ${row.map((v) => (v === null ? '  —  ' : v.toFixed(2))).join('  ')}`);
    }
  }
  return 0;
}

runMain('lightest-pixel', main);
