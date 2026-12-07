/**
 * The pure half of `prepare-web`: reading its arguments. The pixel work (finding
 * the paper, stretching it to white, clearing faint alpha) is `tools/image/imageLib.mjs`,
 * shared with `image animate --whiten`. Tested by `prepare-web.test.mjs`.
 */
import { parseArgs } from '../image/imageLib.mjs';

export const DEFAULT_QUALITY = 82;

export const USAGE =
  'Usage: design-harness prepare-web <in.png> <out.webp> [--quality N] [--no-whiten] [--width N] [--alpha-quality N] [--alpha-floor N]';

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
