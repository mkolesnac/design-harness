/**
 * Pure half of `glare` — how much of a screen is in loud colour, and which loud
 * hues it holds.
 * Tested by `glare.test.mjs`.
 *
 * Loud is `contrastLib.mjs`'s `isLoud`: strong colour (OKLCH chroma 0.13 or
 * more) at a lightness that glows (0.40 or more) — a vivid blue, an orange, a
 * lime at full strength — and not a deep dark of a hue nor a pale or muted tint.
 * A screen that is mostly loud can leave the eye nowhere to rest
 * (`docs/site/look.md` → 3a → „Loud colour never tires the eye").
 *
 * It exists because a screen that glares passes every contrast floor: white
 * text on a vivid blue clears 4.5 : 1, and only the share of the screen the
 * blue covers says that it may tire the eye.
 */
import { isLoud } from '../contrast/contrastLib.mjs';
import { oklch } from '../vision/visionLib.mjs';

/** More than this share of the screen in loud colour is worth a second look: does the eye find rest on it? */
export const LOUD_SHARE_LIMIT = 0.5;
/** A loud hue is listed from this share of the screen up. */
export const HUE_MIN_SHARE = 0.01;
/** Hue families by their OKLCH hue angle, each named by its centre. */
export const HUE_NAMES = [
  ['red', 25],
  ['orange', 55],
  ['yellow', 95],
  ['lime', 125],
  ['green', 150],
  ['teal', 185],
  ['cyan', 215],
  ['blue', 265],
  ['violet', 300],
  ['magenta', 335],
];

const angle = (a, b) => {
  const d = Math.abs(a - b) % 360;
  return d > 180 ? 360 - d : d;
};

/** The nearest hue family's name for an OKLCH hue angle. */
export function hueName(h) {
  let best = HUE_NAMES[0];
  for (const entry of HUE_NAMES) if (angle(h, entry[1]) < angle(h, best[1])) best = entry;
  return best[0];
}

/**
 * Reads a raw RGB or RGBA buffer (`info`: width, height, channels; alpha is
 * ignored: flatten the picture first). Returns `{ width, height, loudShare,
 * hues: [{ name, share }], glaring }`, the hues largest first.
 */
export function readGlare(data, info) {
  const { width: W, height: H, channels: ch } = info;
  const n = W * H;
  const hueCounts = new Map();
  let loudCount = 0;
  for (let i = 0; i < n; i += 1) {
    const r = data[i * ch];
    const g = data[i * ch + 1];
    const b = data[i * ch + 2];
    const c = oklch(r, g, b);
    if (isLoud(c)) {
      loudCount += 1;
      const name = hueName(c.h);
      hueCounts.set(name, (hueCounts.get(name) ?? 0) + 1);
    }
  }

  const loudShare = n ? loudCount / n : 0;
  const hues = [...hueCounts]
    .map(([name, count]) => ({ name, share: count / n }))
    .filter((h) => h.share >= HUE_MIN_SHARE)
    .sort((a, b) => b.share - a.share);
  return {
    width: W,
    height: H,
    loudShare,
    hues,
    glaring: loudShare > LOUD_SHARE_LIMIT,
  };
}

const pct = (x) => `${Math.round(x * 100)}%`;

/** The reading as the lines `glare` prints under a picture's path. */
export function formatGlare(reading) {
  const hues = reading.hues.length ? reading.hues.map((h) => `${h.name} ${pct(h.share)}`).join(', ') : 'none';
  return [
    `  loud colour: ${pct(reading.loudShare)} of the screen ${reading.glaring ? 'look again (more than half: what rests the eye?)' : '✓'}`,
    `  loud hues: ${hues}`,
  ];
}

/**
 * The screens a picture of `height` px holds, each `screen` px tall, as
 * `[{ top, height }]`: the whole picture where `screen` is absent or the picture
 * no taller; else one per screen from the top, the last as tall as what is left,
 * dropped where that is under a quarter of a screen (a strip too thin to judge).
 */
export function screensOf(height, screen) {
  if (!screen || height <= screen) return [{ top: 0, height }];
  const out = [];
  for (let top = 0; top < height; top += screen) {
    const h = Math.min(screen, height - top);
    if (top > 0 && h < screen / 4) break;
    out.push({ top, height: h });
  }
  return out;
}

/** Reads `glare`'s arguments: `{ inputs, json, screen }` or `{ error }`. */
export function parseGlareArgs(argv) {
  const inputs = [];
  let json = false;
  let screen = null;
  for (let i = 0; i < argv.length; i += 1) {
    const a = argv[i];
    if (a === '--json') json = true;
    else if (a === '--screen') {
      screen = Number(argv[i + 1]);
      if (!Number.isInteger(screen) || screen <= 0) return { error: '--screen takes a whole number of pixels: one screen\'s height in the picture' };
      i += 1;
    } else if (a.startsWith('--')) return { error: `unknown option ${a}` };
    else inputs.push(a);
  }
  if (!inputs.length) return { error: 'give at least one picture' };
  return { inputs, json, screen };
}
