/**
 * The pure half of `design-harness depth`: its arguments, the request it sends
 * to fal.ai, where the depth picture is in the answer, how much its edges are
 * softened, the reading it prints, and the synthetic map of the fake mode.
 * Tested by depth.test.mjs; the CLI (depth.mjs) does the I/O.
 */

/** fal.ai's Depth Anything v2: near is light, far is dark. */
export const DEPTH_ENDPOINT = 'fal-ai/image-preprocessors/depth-anything/v2';

/** The image types the request may carry, by extension. */
export const MIME = { '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp' };

/**
 * `<picture> --out <file.png> [--soften <px>] [--json]` → options, or `{ error }`.
 * `--soften` defaults to `null`: the CLI then takes `defaultSoften(width)`.
 */
export function parseDepthArgs(argv) {
  const opts = { input: null, out: null, soften: null, json: false };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--json') opts.json = true;
    else if (arg === '--out' || arg === '--soften') {
      const value = argv[i + 1];
      if (value === undefined || value.startsWith('--')) return { error: `${arg} needs a value` };
      i += 1;
      if (arg === '--out') opts.out = value;
      else {
        const n = Number(value);
        if (!Number.isInteger(n) || n < 0 || n > 64) return { error: '--soften takes a whole number of pixels, 0 to 64' };
        opts.soften = n;
      }
    } else if (arg.startsWith('--')) return { error: `unknown option ${arg}` };
    else if (opts.input) return { error: 'one picture at a time' };
    else opts.input = arg;
  }
  if (!opts.input) return { error: 'name the picture' };
  if (!opts.out) return { error: '--out <file.png> is required' };
  if (!opts.out.toLowerCase().endsWith('.png')) return { error: '--out must name a .png' };
  return opts;
}

/**
 * How far a near edge is grown before it is blurred, in the picture's pixels:
 * about 0.4% of its width (6 px on a 1536-wide painting). Grown so a near
 * object's rim moves with it instead of smearing over what lies behind.
 */
export function defaultSoften(width) {
  return Math.max(2, Math.round(width / 256));
}

/**
 * Grows the near (light) parts of a one-channel map by `radius` pixels: each
 * pixel takes the lightest value within `radius` of it, along the row and then
 * along the column (a grey dilation; libvips' own morphology quantises a grey map
 * into steps). The CLI then blurs the result by half the radius.
 */
export function growNear(data, width, height, radius) {
  if (radius <= 0) return Uint8Array.from(data);
  const rows = new Uint8Array(width * height);
  for (let y = 0; y < height; y += 1) {
    const at = y * width;
    for (let x = 0; x < width; x += 1) {
      let max = 0;
      for (let k = Math.max(0, x - radius); k <= Math.min(width - 1, x + radius); k += 1) if (data[at + k] > max) max = data[at + k];
      rows[at + x] = max;
    }
  }
  const out = new Uint8Array(width * height);
  for (let x = 0; x < width; x += 1) {
    for (let y = 0; y < height; y += 1) {
      let max = 0;
      for (let k = Math.max(0, y - radius); k <= Math.min(height - 1, y + radius); k += 1) if (rows[k * width + x] > max) max = rows[k * width + x];
      out[y * width + x] = max;
    }
  }
  return out;
}

/** The queue request for one picture given as a data URI. */
export function buildDepthRequest(dataUri) {
  return { endpoint: DEPTH_ENDPOINT, body: { image_url: dataUri } };
}

/** The depth picture's URL in fal's answer, or null. */
export function depthImageUrl(result) {
  if (!result || typeof result !== 'object') return null;
  if (result.image?.url) return result.image.url;
  if (Array.isArray(result.images) && result.images[0]?.url) return result.images[0].url;
  return null;
}

/**
 * The mean lightness (0–255) of the top and the bottom tenth of a one-channel
 * map. In most scenes the ground at the bottom is near: a top lighter than the
 * bottom by more than 24 is reported as worth a look, never changed.
 */
export function readDepth(data, info) {
  const { width, height } = info;
  const band = Math.max(1, Math.round(height / 10));
  const mean = (from, to) => {
    let sum = 0;
    for (let y = from; y < to; y += 1) for (let x = 0; x < width; x += 1) sum += data[y * width + x];
    return sum / ((to - from) * width);
  };
  const top = mean(0, band);
  const bottom = mean(height - band, height);
  return { top: Math.round(top), bottom: Math.round(bottom), nearAtTop: top - bottom > 24 };
}

/** The lines the CLI prints for one map. */
export function formatDepth({ out, width, height, soften, reading, requestId, fake }) {
  const source = fake ? 'fake synthetic map, $0.00, no API call' : `fal request ${requestId}`;
  const lines = [`DEPTH: ${out} (${width}x${height}, near light, far dark; edges grown ${soften} px; ${source})`];
  lines.push(`  top tenth ${reading.top} · bottom tenth ${reading.bottom}`);
  if (reading.nearAtTop) {
    lines.push('  ✗ the top reads nearer than the bottom: look at the map beside the picture before it is used');
  }
  return lines;
}

/**
 * The fake mode's map (DESIGN_HARNESS_IMAGE_FAKE): a sky that is far at the top,
 * ground that comes near towards the bottom, and one near block low on the left,
 * so a page built on it has a near edge to show.
 */
export function fakeDepth(width, height) {
  const data = new Uint8Array(width * height);
  for (let y = 0; y < height; y += 1) {
    const ground = y < height * 0.45 ? 20 : 20 + Math.round(((y - height * 0.45) / (height * 0.55)) * 200);
    for (let x = 0; x < width; x += 1) {
      const block = x < width * 0.2 && y > height * 0.6;
      data[y * width + x] = block ? 250 : ground;
    }
  }
  return data;
}
