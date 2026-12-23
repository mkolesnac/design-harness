/**
 * The pure half of `blind-set`: reading its arguments, drawing the anchors and the
 * shuffled order of each reading, and refusing an output folder whose name would tell a
 * reader which side a picture came from. Tested by `blind-set.test.mjs`.
 *
 * The side words and the path tokeniser are shared with `page-set` (`lib/sideWords.mjs`).
 */
import { basename, dirname, resolve } from 'node:path';

import { DEFAULTS } from '../../lib/defaults.mjs';
import { pathTokens, SIDE_WORDS } from '../../lib/sideWords.mjs';

export const DEFAULT_ANCHOR_COUNT = 4;
/** The calibration gallery's folder of rejected pieces, and its subfolder of rejected sections. */
export const ANCHORS_FOLDER = 'anchors';
export const SECTION_ANCHORS_FOLDER = 'anchors/sections';
/**
 * The rejected pictures the plugin ships, beside this file: they make up the anchors where the
 * project's gallery holds fewer than a reading takes. `rejected.html` there draws them.
 */
export const SHIPPED_FOLDER = 'rejected';
export const DEFAULT_READINGS = ['r1', 'r2'];
/**
 * Below this many craft-bar pictures the readings place nothing in the set: the
 * plugin's `defaults.craftBar.minCrops`.
 */
export const MIN_CRAFT_PICTURES = DEFAULTS.craftBar.minCrops;

const IMAGE_EXT = /\.(png|jpe?g|webp)$/i;

export function isImageFile(name) {
  return IMAGE_EXT.test(name);
}

/**
 * `--ours a,b` and `--craft c,d` (each repeatable), `--anchors-dir`, `--anchors N`,
 * `--out <folder>`, `--key <file>`, `--readings r1,r2`, and `--sections` (a set of
 * sections: its anchors are the gallery's rejected sections, read with `section-rank`).
 * @param {string[]} argv
 */
export function parseBlindSetArgs(argv) {
  const ours = [];
  const craft = [];
  let anchorsDir = null;
  let anchorCount = DEFAULT_ANCHOR_COUNT;
  let out = null;
  let key = null;
  let readings = DEFAULT_READINGS;
  let sections = false;
  const list = (v) => v.split(',').map((s) => s.trim()).filter(Boolean);
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--sections') {
      sections = true;
      continue;
    }
    if (!['--ours', '--craft', '--anchors-dir', '--anchors', '--out', '--key', '--readings'].includes(arg)) {
      return { error: `unknown argument ${arg}` };
    }
    const value = argv[++i];
    if (!value || value.startsWith('--')) return { error: `${arg} needs a value` };
    if (arg === '--ours') ours.push(...list(value).map((p) => resolve(p)));
    else if (arg === '--craft') craft.push(...list(value).map((p) => resolve(p)));
    else if (arg === '--anchors-dir') anchorsDir = resolve(value);
    else if (arg === '--out') out = resolve(value);
    else if (arg === '--key') key = resolve(value);
    else if (arg === '--readings') readings = list(value);
    else {
      anchorCount = Number(value);
      if (!Number.isInteger(anchorCount) || anchorCount < 0) return { error: '--anchors must be a whole number ≥ 0' };
    }
  }
  if (sections && anchorsDir) return { error: '--sections and --anchors-dir both name where the anchors are: give one' };
  if (ours.length === 0) return { error: '--ours <picture>[,<picture>…] is required' };
  if (craft.length === 0) return { error: '--craft <picture>[,<picture>…] is required' };
  if (!out) return { error: '--out <folder> is required: the readings\' folders are made inside it' };
  if (!key) return { error: '--key <file> is required: which neutral name is which picture, kept outside --out' };
  if (key === out || key.startsWith(`${out}/`)) return { error: '--key must lie outside --out, where no reader is given it' };
  if (readings.length === 0) return { error: '--readings needs at least one name' };
  for (const r of readings) {
    if (!/^[a-z0-9-]+$/.test(r)) return { error: `reading name "${r}" may hold only a–z, digits and "-"` };
    if (pathTokens(r).some((t) => SIDE_WORDS.has(t))) return { error: `reading name "${r}" names a side` };
  }
  if (new Set(readings).size !== readings.length) return { error: '--readings names a reading twice' };
  const all = [...ours, ...craft];
  if (new Set(all).size !== all.length) return { error: 'a picture is given twice' };
  const notImage = all.filter((p) => !isImageFile(p));
  if (notImage.length > 0) return { error: `not a .png, .jpg or .webp picture: ${notImage.join(', ')}` };
  return { ours, craft, anchorsDir, anchorCount, out, key, readings, sections };
}

/**
 * The folder the anchors are drawn from: `--anchors-dir` where given, else the
 * calibration gallery's `anchors/` — its `anchors/sections/` for a set of sections —
 * or null outside a project.
 * @param {{ anchorsDir: string | null, sections: boolean }} opts
 * @param {string | null} calibration the surface's calibration gallery
 */
export function anchorsDirFor(opts, calibration) {
  if (opts.anchorsDir) return opts.anchorsDir;
  if (!calibration) return null;
  return `${calibration.replace(/\/$/, '')}/${opts.sections ? SECTION_ANCHORS_FOLDER : ANCHORS_FOLDER}`;
}

/** The shipped `blind-read` question a set is read with: `rank` for pictures, `section-rank` for sections. */
export function questionFor(opts) {
  return opts.sections ? 'section-rank' : 'rank';
}

/**
 * The tokens of each picture's file and folder name that one side has and another lacks —
 * a site's name in a craft crop, a composition's in ours, a round's in an anchor. Shared
 * tokens (a run's scratchpad folder) name no side.
 * @param {Record<string, string[]>} sides
 */
export function distinguishingTokens(sides) {
  const sets = Object.values(sides)
    .filter((files) => files.length > 0)
    .map((files) => new Set(files.flatMap((f) => [...pathTokens(basename(f).replace(IMAGE_EXT, '')), ...pathTokens(basename(dirname(f)))])));
  const out = new Set();
  for (const set of sets) for (const t of set) if (!sets.every((s) => s.has(t))) out.add(t);
  return out;
}

/**
 * Why the output folder would tell a reader a side, or null. Every segment of the path is
 * checked for a side word; its last two segments (the folder this run names) also for any
 * token that tells the sides' own file and folder names apart.
 * @param {string} out an absolute path
 * @param {Record<string, string[]>} sides
 */
export function outPathLeak(out, sides) {
  const segments = out.split('/').filter(Boolean);
  const named = segments.slice(-2);
  const telling = distinguishingTokens(sides);
  for (const segment of segments) {
    const word = pathTokens(segment).find((t) => SIDE_WORDS.has(t));
    if (word) return `"${segment}" in --out names a side ("${word}")`;
  }
  for (const segment of named) {
    const word = pathTokens(segment).find((t) => telling.has(t));
    if (word) return `"${segment}" in --out carries "${word}", which only some of the pictures' own names hold`;
  }
  return null;
}

/** Fisher–Yates on a copy. `rng()` returns [0, 1). */
export function shuffle(items, rng) {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/**
 * One reading's anchors: a random draw of the project's own, and, where they are fewer than
 * asked for, a random draw of the shipped ones for the rest.
 * @param {{ anchorsPool: string[], shippedPool?: string[], anchorCount: number, rng: () => number }} input
 */
export function drawAnchors({ anchorsPool, shippedPool = [], anchorCount, rng }) {
  const own = shuffle(anchorsPool, rng).slice(0, anchorCount);
  return [...own, ...shuffle(shippedPool, rng).slice(0, anchorCount - own.length)];
}

/**
 * Each reading's pictures in an order and under names of its own: ours, every craft-bar
 * picture and its own draw of anchors (`drawAnchors`), shuffled, named p01…, with the key.
 * `minCraft` is the floor under which the readings place nothing (`defaults.craftBar.minCrops`).
 * @param {{ ours: string[], craft: string[], anchorsPool: string[], shippedPool?: string[], anchorCount: number, readings: string[], rng: () => number, minCraft?: number }} input
 */
export function planBlindSet({ ours, craft, anchorsPool, shippedPool = [], anchorCount, readings, rng, minCraft = MIN_CRAFT_PICTURES }) {
  const warnings = [];
  if (craft.length < minCraft) {
    warnings.push(`only ${craft.length} craft-bar picture(s): below ${minCraft} the readings place nothing in this set`);
  }
  const available = anchorsPool.length + shippedPool.length;
  if (anchorCount > 0 && available === 0) {
    warnings.push('no anchors filed: no reading can be trusted, so the readings place nothing in this set');
  } else if (available < anchorCount) {
    warnings.push(`only ${available} anchor(s) to draw from: each reading holds all of them`);
  }
  const plan = readings.map((reading) => {
    const anchors = drawAnchors({ anchorsPool, shippedPool, anchorCount, rng });
    const entries = [
      ...ours.map((source) => ({ role: 'ours', source })),
      ...craft.map((source) => ({ role: 'craft', source })),
      ...anchors.map((source) => ({ role: 'anchor', source })),
    ];
    const width = Math.max(2, String(entries.length).length);
    const pictures = shuffle(entries, rng).map((e, i) => ({ name: `p${String(i + 1).padStart(width, '0')}.png`, ...e }));
    return { reading, pictures };
  });
  return { plan, warnings };
}
