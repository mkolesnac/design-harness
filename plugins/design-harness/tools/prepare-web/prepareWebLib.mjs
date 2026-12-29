/**
 * The pure half of `prepare-web`: reading its arguments, and the pixel work (finding
 * the paper, stretching it to white, clearing faint alpha). Tested by `prepare-web.test.mjs`.
 */

/** `<positional> --flag [value]` as `{ positional, flags }`; a flag with no value is `true`. */
function parseArgs(argv) {
  const positional = [];
  const flags = {};
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (!arg.startsWith('--')) {
      positional.push(arg);
      continue;
    }
    const name = arg.slice(2);
    const next = argv[i + 1];
    if (next === undefined || next.startsWith('--')) {
      flags[name] = true;
    } else {
      flags[name] = next;
      i++;
    }
  }
  return { positional, flags };
}

export const DEFAULT_QUALITY = 82;

export const USAGE = 'Usage: design-harness prepare-web <in.png> <out.webp> [--quality N] [--no-whiten] [--width N] [--alpha-quality N] [--alpha-floor N]';

/**
 * `<in> <out> [--quality 82] [--no-whiten] [--width N] [--alpha-quality 100] [--alpha-floor 0]`.
 * Returns `{ input, output, quality, whiten, width, alphaQuality, alphaFloor }` or `{ error }`.
 * @param {string[]} argv
 */
export function parsePrepareWebArgs(argv) {
  const { positional, flags } = parseArgs(argv);
  const [input, output] = positional;
  if (!input || !output || positional.length > 2) return { error: USAGE };
  const known = ['quality', 'no-whiten', 'width', 'alpha-quality', 'alpha-floor'];
  const unknown = Object.keys(flags).find((f) => !known.includes(f));
  if (unknown) return { error: `unknown option --${unknown}\n${USAGE}` };

  const quality = flags.quality === undefined ? DEFAULT_QUALITY : Number(flags.quality);
  if (!Number.isInteger(quality) || quality < 1 || quality > 100) return { error: '--quality must be an integer 1–100' };
  // A painting painted to every edge has no paper to stretch: whitening it bleaches its
  // walls. Such a file is printed without multiply, so its colours are kept as they are.
  const whiten = !flags['no-whiten'];
  const width = flags.width === undefined ? null : Number(flags.width);
  if (width !== null && (!Number.isInteger(width) || width < 16)) return { error: '--width must be an integer of 16 or more' };
  // A cutout's alpha is written losslessly unless asked otherwise; lossless alpha is most of a
  // soft-edged cutout's bytes.
  const alphaQuality = flags['alpha-quality'] === undefined ? 100 : Number(flags['alpha-quality']);
  if (!Number.isInteger(alphaQuality) || alphaQuality < 1 || alphaQuality > 100) return { error: '--alpha-quality must be an integer 1–100' };
  // A generated cutout can carry a faint haze around its object — a soft glow, or the
  // transparency checkerboard painted in at low alpha — that shows on a dark ground. Every
  // pixel fainter than the floor is cleared; the page draws the object's shadow itself.
  const alphaFloor = flags['alpha-floor'] === undefined ? 0 : Number(flags['alpha-floor']);
  if (!Number.isInteger(alphaFloor) || alphaFloor < 0 || alphaFloor > 254) return { error: '--alpha-floor must be an integer 0–254' };
  return { input, output, quality, whiten, width, alphaQuality, alphaFloor };
}

// --- Stretching a drawing's paper to white ----------------------------------
//
// A generated drawing's paper is near the site's paper token but never on it
// (one reference measured rgb 250,247,237), so on the page it reads as a
// pasted rectangle. Mapping the paper colour to pure white lets the page
// print the drawing with mix-blend-mode: multiply, where white becomes whatever
// lies under it and ink stays ink. These helpers take raw interleaved pixel
// data (as sharp's .raw() gives it) and return numbers or a new buffer.

export const PAPER_PATCH_PX = 20;

// Paper carries a little noise, so exact colours rarely repeat often enough to
// make "most frequent" meaningful. Pixels are counted in 4-level bins per
// channel; the winner is the mean of the real pixels inside the winning bin, so
// the result is not snapped to a bin edge.
const PAPER_BIN_SHIFT = 2;

export function detectPaperColour(data, width, height, channels, patch = PAPER_PATCH_PX) {
  if (channels < 3) throw new Error(`Expected at least 3 channels, got ${channels}`);
  const size = Math.min(patch, width, height);
  const origins = [
    [0, 0],
    [width - size, 0],
    [0, height - size],
    [width - size, height - size],
  ];
  const bins = new Map();
  for (const [x0, y0] of origins) {
    for (let y = y0; y < y0 + size; y++) {
      for (let x = x0; x < x0 + size; x++) {
        const i = (y * width + x) * channels;
        const r = data[i];
        const g = data[i + 1];
        const b = data[i + 2];
        const key = ((r >> PAPER_BIN_SHIFT) << 16) | ((g >> PAPER_BIN_SHIFT) << 8) | (b >> PAPER_BIN_SHIFT);
        const bin = bins.get(key);
        if (bin) {
          bin.count++;
          bin.r += r;
          bin.g += g;
          bin.b += b;
        } else {
          bins.set(key, { count: 1, r, g, b });
        }
      }
    }
  }
  let best;
  for (const bin of bins.values()) if (!best || bin.count > best.count) best = bin;
  return {
    r: Math.round(best.r / best.count),
    g: Math.round(best.g / best.count),
    b: Math.round(best.b / best.count),
  };
}

export function whiteStretchMultipliers(paper) {
  const multipliers = {};
  for (const channel of ['r', 'g', 'b']) {
    const value = paper[channel];
    if (!(value > 0)) throw new Error(`Paper channel ${channel} is ${value}; cannot stretch it to white`);
    multipliers[channel] = 255 / value;
  }
  return multipliers;
}

// Scales the first three channels by the multipliers, clamped to 255; any
// further channel (alpha) is copied unchanged.
export function stretchPixels(data, channels, multipliers) {
  const out = new Uint8Array(data.length);
  const m = [multipliers.r, multipliers.g, multipliers.b];
  for (let i = 0; i < data.length; i += channels) {
    for (let c = 0; c < channels; c++) {
      out[i + c] = c < 3 ? Math.min(255, Math.round(data[i + c] * m[c])) : data[i + c];
    }
  }
  return out;
}

// Clears, in place, every pixel of RGBA data whose alpha is below the floor (all four channels
// to 0), and returns how many it cleared. A generated cutout's faint haze — a soft glow, or a
// painted transparency checkerboard — sits at low alpha around the object.
export function clearFaintAlpha(data, floor) {
  let cleared = 0;
  for (let i = 0; i < data.length; i += 4) {
    if (data[i + 3] < floor && (data[i] || data[i + 1] || data[i + 2] || data[i + 3])) {
      data[i] = data[i + 1] = data[i + 2] = data[i + 3] = 0;
      cleared++;
    }
  }
  return cleared;
}
