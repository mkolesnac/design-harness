/**
 * Pure half of `lightest-pixel` — no image library, no file system — so it
 * can be unit-tested (`lightest-pixel.test.mjs`): WCAG 2.x luminance and
 * contrast, and the statistics of a region of raw RGB(A) pixels.
 *
 * `--stats` and `--grid` exist because design sessions kept writing a sharp
 * probe by hand to read how strong a gradient or a pale ground is — its peak,
 * its mean, where it fades out.
 */

const lin = (v) => {
  const c = v / 255;
  return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
};

/** WCAG 2.x relative luminance of an sRGB colour, channels 0–255. */
export const luminance = (r, g, b) => 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);

/** Luminance of `#rrggbb`. */
export function hexLuminance(hex) {
  const c = hex.replace('#', '');
  return luminance(parseInt(c.slice(0, 2), 16), parseInt(c.slice(2, 4), 16), parseInt(c.slice(4, 6), 16));
}

/** WCAG contrast ratio of two luminances (≥ 1). */
export const contrast = (a, b) => (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);

export const toHex = (r, g, b) => '#' + [r, g, b].map((v) => Math.round(v).toString(16).padStart(2, '0')).join('');

/** A pixel counts as tinted when its channels spread by at least this much — white objects and grey text do not. */
export const TINT_CHROMA = 12;

/**
 * Statistics of `rect` (`{ x, y, w, h }`, clipped to the image) in a raw buffer
 * (`data`, with `info.width`, `info.height`, `info.channels`), sampling every
 * `step`-th pixel. Returns the lightest pixel of any kind, the lightest and the
 * darkest tinted pixel (the darkest is a ground's or a gradient's peak against
 * a light parent), and the mean colour of the tinted pixels; each pixel as
 * `{ r, g, b, x, y, L }`, null when the region holds none.
 */
export function regionStats(data, info, rect, step = 2) {
  const { width, height, channels } = info;
  const s = Math.max(1, Math.floor(step));
  let lightestAny = null;
  let lightestTinted = null;
  let peakTinted = null;
  let sum = [0, 0, 0];
  let tinted = 0;
  for (let y = Math.max(0, rect.y); y < Math.min(rect.y + rect.h, height); y += s) {
    for (let x = Math.max(0, rect.x); x < Math.min(rect.x + rect.w, width); x += s) {
      const i = (y * width + x) * channels;
      const r = data[i], g = data[i + 1], b = data[i + 2];
      const p = { r, g, b, x, y, L: luminance(r, g, b) };
      if (!lightestAny || p.L > lightestAny.L) lightestAny = p;
      if (Math.max(r, g, b) - Math.min(r, g, b) < TINT_CHROMA) continue;
      if (!lightestTinted || p.L > lightestTinted.L) lightestTinted = p;
      if (!peakTinted || p.L < peakTinted.L) peakTinted = p;
      sum = [sum[0] + r, sum[1] + g, sum[2] + b];
      tinted += 1;
    }
  }
  const meanTinted = tinted
    ? (() => {
        const [r, g, b] = sum.map((v) => v / tinted);
        return { r, g, b, L: luminance(r, g, b), count: tinted };
      })()
    : null;
  return { lightestAny, lightestTinted, peakTinted, meanTinted };
}

/**
 * The pixel of `rect`, of any kind, whose contrast against `refLum` is the
 * lowest: where a text of that colour reads worst, the lightest pixel under
 * white text, the darkest under black, the one between under a middle colour.
 * Sampled as `regionStats` samples; null when the region holds no pixel.
 */
export function leastContrast(data, info, rect, refLum, step = 2) {
  const { width, height, channels } = info;
  const s = Math.max(1, Math.floor(step));
  let worst = null;
  let lowest = Infinity;
  for (let y = Math.max(0, rect.y); y < Math.min(rect.y + rect.h, height); y += s) {
    for (let x = Math.max(0, rect.x); x < Math.min(rect.x + rect.w, width); x += s) {
      const i = (y * width + x) * channels;
      const L = luminance(data[i], data[i + 1], data[i + 2]);
      const ratio = contrast(L, refLum);
      if (ratio >= lowest) continue;
      lowest = ratio;
      worst = { r: data[i], g: data[i + 1], b: data[i + 2], x, y, L };
    }
  }
  return worst;
}

/**
 * The region cut into `n` × `n` cells; each cell's mean colour (every sampled
 * pixel, tinted or not) and its contrast against `refLum` — so a gradient's
 * falloff and where it reaches 1.00 read as numbers. Rows top to bottom.
 */
export function gridRatios(data, info, rect, n, refLum, step = 2) {
  const { width, height, channels } = info;
  const s = Math.max(1, Math.floor(step));
  const cells = [];
  for (let row = 0; row < n; row += 1) {
    const line = [];
    for (let col = 0; col < n; col += 1) {
      const x0 = rect.x + Math.floor((rect.w * col) / n);
      const x1 = rect.x + Math.floor((rect.w * (col + 1)) / n);
      const y0 = rect.y + Math.floor((rect.h * row) / n);
      const y1 = rect.y + Math.floor((rect.h * (row + 1)) / n);
      let sum = [0, 0, 0];
      let count = 0;
      for (let y = Math.max(0, y0); y < Math.min(y1, height); y += s) {
        for (let x = Math.max(0, x0); x < Math.min(x1, width); x += s) {
          const i = (y * width + x) * channels;
          sum = [sum[0] + data[i], sum[1] + data[i + 1], sum[2] + data[i + 2]];
          count += 1;
        }
      }
      line.push(count ? contrast(luminance(...sum.map((v) => v / count)), refLum) : null);
    }
    cells.push(line);
  }
  return cells;
}

/** The reference colour when neither the run nor a surface names one. */
export const DEFAULT_REF_HEX = '#ffffff';

/**
 * Parse `argv` (without node and the script):
 * `<png> <x> <y> <w> <h> [refHex] [step] [--stats] [--grid N]`.
 * `refHex` defaults to `refDefault` — the CLI passes `surfaces.<s>.canvasHex`.
 * Returns `{ error }` for anything the CLI should refuse.
 */
export function parseArgs(argv, { refDefault = DEFAULT_REF_HEX } = {}) {
  const positional = [];
  let stats = false;
  let grid = 0;
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--stats') stats = true;
    else if (arg === '--grid') {
      grid = Number(argv[i + 1]);
      i += 1;
      if (!Number.isInteger(grid) || grid < 1 || grid > 20) return { error: '--grid needs a whole number from 1 to 20' };
    } else if (arg.startsWith('--')) return { error: `unknown option ${arg}` };
    else positional.push(arg);
  }
  const [file, xs, ys, ws, hs, refHex = refDefault, steps = '2'] = positional;
  if (!file || hs === undefined) return { error: 'needs <png> <x> <y> <w> <h>' };
  const [x, y, w, h, step] = [xs, ys, ws, hs, steps].map(Number);
  if (![x, y, w, h, step].every(Number.isFinite) || w <= 0 || h <= 0) return { error: 'x, y, w, h and step must be numbers, w and h above 0' };
  if (!/^#?[0-9a-f]{6}$/i.test(refHex)) return { error: `refHex must be #rrggbb, got ${refHex}` };
  return { file, rect: { x, y, w, h }, refHex: refHex.startsWith('#') ? refHex : `#${refHex}`, step: Math.max(1, step), stats, grid };
}
