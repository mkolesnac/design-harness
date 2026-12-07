/**
 * Pure half of `crop` — no image library, no file system — so it can be
 * unit-tested (`crop.test.mjs`): the argument parsing and the rectangle maths.
 *
 * The CLI exists because design sessions kept writing a sharp `extract()`
 * script by hand to cut one region out of a screenshot or a render, each a few
 * turns and often a failed `require('sharp')` from a scratch folder first.
 */

const USAGE_HINT = 'design-harness crop <in.png> <out.png> --rect x,y,w,h [--scale N] [--flatten #rrggbb]';

/**
 * Parse `argv` (without node and the script). `--rect x,y,w,h` is in the
 * picture's CSS pixels when `--scale` is given (a 2× product shot cropped by a
 * box `measure` printed), else in the picture's own pixels.
 * Returns `{ error }` for anything the CLI should refuse.
 */
export function parseCropArgs(argv) {
  const files = [];
  let rect = null;
  let scale = 1;
  let flatten = null;
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--rect') {
      rect = parseRect(argv[i + 1]);
      i += 1;
      if (!rect) return { error: `--rect needs x,y,w,h as four whole numbers, w and h above 0 (${USAGE_HINT})` };
    } else if (arg === '--scale') {
      scale = Number(argv[i + 1]);
      i += 1;
      if (!Number.isFinite(scale) || scale <= 0) return { error: '--scale needs a number above 0, e.g. 2 for a 2× capture' };
    } else if (arg === '--flatten') {
      flatten = argv[i + 1] ?? '';
      i += 1;
      if (!/^#[0-9a-fA-F]{6}$/.test(flatten)) return { error: '--flatten needs a colour as #rrggbb, the ground a transparent picture is laid on' };
    } else if (arg.startsWith('--')) {
      return { error: `unknown option ${arg} (${USAGE_HINT})` };
    } else {
      files.push(arg);
    }
  }
  if (files.length !== 2) return { error: `exactly an input and an output file are required (${USAGE_HINT})` };
  if (!rect && !flatten) return { error: `--rect is required (${USAGE_HINT})` };
  return { input: files[0], output: files[1], rect, scale, flatten };
}

/** `"10,20,300,200"` → `{ left, top, width, height }`; anything else → null. */
export function parseRect(value) {
  if (typeof value !== 'string') return null;
  const parts = value.split(',').map((s) => s.trim());
  if (parts.length !== 4 || parts.some((p) => !/^\d+$/.test(p))) return null;
  const [left, top, width, height] = parts.map(Number);
  if (width === 0 || height === 0) return null;
  return { left, top, width, height };
}

/**
 * The region sharp extracts: the rectangle scaled to the picture's pixels and
 * clipped to its edges. Returns `{ error }` when nothing of it lies inside.
 */
export function regionFor(rect, scale, size) {
  const left = Math.round(rect.left * scale);
  const top = Math.round(rect.top * scale);
  const right = Math.min(size.width, Math.round((rect.left + rect.width) * scale));
  const bottom = Math.min(size.height, Math.round((rect.top + rect.height) * scale));
  if (left >= size.width || top >= size.height || right <= left || bottom <= top) {
    return { error: `the rectangle lies outside the ${size.width}×${size.height} picture` };
  }
  return { left, top, width: right - left, height: bottom - top };
}
