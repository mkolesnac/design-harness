/**
 * pageSetLib.mjs — the pure half of `page-set`: reading its arguments, the reading
 * orders, the screen-height slices of a page, the plan of each reading's files and the
 * refusal of an output folder whose path would tell a reader which page is which.
 * Tested by `page-set.test.mjs`.
 */
import { dirname, resolve } from 'node:path';

import { pathTokens, SIDE_WORDS } from '../../lib/sideWords.mjs';

/**
 * The height of the screen a slice stands for when no surface names one; the CLI
 * passes the height of `surfaces.<s>.viewports.judging` in its place.
 */
export const SLICE_HEIGHT = 768;

/** Words that would tell a reader which page is today's and which a new one. */
export const PAGE_SIDE_WORDS = new Set([
  ...SIDE_WORDS,
  'today', 'todays', 'current', 'live', 'incumbent', 'existing', 'old', 'new', 'composition',
  'compositions', 'proposal', 'proposals', 'picked', 'redesign', 'baseline', 'control', 'variant',
]);

const LETTERS = ['a', 'b', 'c'];

/**
 * `--page <full-page.png>` (one to three times), `--out <folder>`, `--key <file>`,
 * `--slice-height <px>` (default `sliceHeight`, the surface's judging viewport height).
 * @param {string[]} argv
 */
export function parsePageSetArgs(argv, { sliceHeight = SLICE_HEIGHT } = {}) {
  const pages = [];
  let out = null;
  let key = null;
  let height = sliceHeight;
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (!['--page', '--out', '--key', '--slice-height'].includes(arg)) return { error: `unknown argument ${arg}` };
    const value = argv[++i];
    if (!value || value.startsWith('--')) return { error: `${arg} needs a value` };
    if (arg === '--page') pages.push(resolve(value));
    else if (arg === '--out') out = resolve(value);
    else if (arg === '--slice-height') {
      height = Number(value);
      if (!Number.isInteger(height) || height < 100 || height > 10000) return { error: '--slice-height needs a whole number of pixels, 100–10000' };
    } else key = resolve(value);
  }
  if (pages.length < 1 || pages.length > 3) return { error: 'give one to three --page captures' };
  if (new Set(pages).size !== pages.length) return { error: 'the same --page is given twice' };
  if (!out) return { error: '--out is required' };
  if (!key) return { error: '--key is required' };
  if (key.startsWith(`${out}/`)) return { error: '--key must stand outside --out, where a reader cannot open it' };
  return { pages, out, key, sliceHeight: height };
}

/**
 * Every order of the pages, so each page stands first, second and last equally often:
 * six orders for three pages; for two, each of the two orders twice; one page is read
 * alone, by two readers.
 * @param {number} count
 * @returns {number[][]}
 */
export function readingOrders(count) {
  if (count === 1) return [[0], [0]];
  if (count === 2) return [[0, 1], [1, 0], [0, 1], [1, 0]];
  if (count === 3) {
    return [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]];
  }
  throw new Error('readingOrders takes one to three pages');
}

/**
 * The slices of a page `width` × `height`, top to bottom, the last one cut at the page's foot.
 * @returns {{ left: number, top: number, width: number, height: number }[]}
 */
export function sliceRects(width, height, sliceHeight = SLICE_HEIGHT) {
  if (!(width > 0) || !(height > 0)) throw new Error('a page needs a width and a height');
  const rects = [];
  for (let top = 0; top < height; top += sliceHeight) {
    rects.push({ left: 0, top, width, height: Math.min(sliceHeight, height - top) });
  }
  return rects;
}

/**
 * The words of the output path that would tell a reader something — a side word anywhere
 * in it. Returns the offending words; empty when the path is neutral.
 * @param {string} out
 */
export function outPathLeak(out) {
  return [...new Set(pathTokens(out))].filter((t) => PAGE_SIDE_WORDS.has(t));
}

/**
 * Each reading's folder and files: `page-<letter>-NN.png`, the letter by the page's place
 * in that reading's order. `sliceCounts[i]` is page i's number of slices.
 * @param {{ pages: string[], sliceCounts: number[], out: string }} input
 */
export function planPageSet({ pages, sliceCounts, out }) {
  const orders = readingOrders(pages.length);
  const key = {};
  const readings = orders.map((order, r) => {
    const name = `r${r + 1}`;
    const dir = resolve(out, name);
    key[name] = {};
    const files = [];
    order.forEach((pageIndex, place) => {
      const letter = LETTERS[place];
      key[name][letter] = pages[pageIndex];
      for (let s = 0; s < sliceCounts[pageIndex]; s++) {
        files.push({
          pageIndex,
          slice: s,
          dest: resolve(dir, `page-${letter}-${String(s + 1).padStart(2, '0')}.png`),
        });
      }
    });
    return { name, dir, files };
  });
  return { readings, key };
}

/** The `blind-read` label of a reading: `name=file,file,…`. */
export function readingLabel(reading) {
  return `${reading.name}=${reading.files.map((f) => f.dest).join(',')}`;
}

/** The folder a key file stands in, for creating it. */
export function keyDir(key) {
  return dirname(key);
}
