/**
 * Pure half of `vision` — no image library, no file system — so it can be
 * unit-tested (`vision.test.mjs`): a screenshot's pixels as eyes that see less
 * of it would see them.
 *
 * - `lightness`: each pixel replaced by the grey of the same perceived
 *   lightness (OKLab L, so a pure yellow stays light and a pure blue dark,
 *   which a plain average of the channels would not show). What leads a page,
 *   its button and its section boundaries must still read here: the eye takes
 *   shapes and edges from lightness, and hue alone draws a soft edge.
 * - `protan`, `deutan`, `tritan`: the full forms of the three colour-vision
 *   deficiencies (Machado, Oliveira & Fernandes 2009, severity 1.0), applied in
 *   linear RGB. Protan and deutan, the red–green forms, are what about one man
 *   in twelve sees; tritan is rare.
 *
 * It exists because a design run judged a palette by its contrast numbers
 * alone, which say nothing of a boundary, a status or a chart series that only
 * hue tells apart.
 */

export const VIEWS = ['lightness', 'protan', 'deutan', 'tritan'];
export const DEFAULT_VIEWS = ['lightness', 'protan', 'deutan'];

/** sRGB channel 0–255 → linear 0–1, as a table: a screenshot has millions of pixels. */
const TO_LINEAR = Float64Array.from({ length: 256 }, (_, v) => {
  const c = v / 255;
  return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
});

export const srgbToLinear = (v) => TO_LINEAR[v];

/** Linear 0–1 (clamped) → sRGB channel 0–255. */
export function linearToSrgb(c) {
  const x = c <= 0 ? 0 : c >= 1 ? 1 : c;
  const s = x <= 0.0031308 ? 12.92 * x : 1.055 * x ** (1 / 2.4) - 0.055;
  return Math.round(s * 255);
}

/** OKLab `{ L, a, b }` of an sRGB colour, channels 0–255 (Björn Ottosson's matrices). */
export function oklab(r, g, b) {
  const R = TO_LINEAR[r], G = TO_LINEAR[g], B = TO_LINEAR[b];
  const l = Math.cbrt(0.4122214708 * R + 0.5363325363 * G + 0.0514459929 * B);
  const m = Math.cbrt(0.2119034982 * R + 0.6806995451 * G + 0.1073969566 * B);
  const s = Math.cbrt(0.0883024619 * R + 0.2817188376 * G + 0.6299787005 * B);
  return {
    L: 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    a: 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    b: 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  };
}

/** OKLab lightness (0–1) of an sRGB colour, channels 0–255. */
export const oklabLightness = (r, g, b) => oklab(r, g, b).L;

/** OKLCH `{ L, C, h }` of an sRGB colour: lightness 0–1, chroma (a grey is 0), hue in degrees 0–360. */
export function oklch(r, g, b) {
  const { L, a, b: bb } = oklab(r, g, b);
  const h = (Math.atan2(bb, a) * 180) / Math.PI;
  return { L, C: Math.hypot(a, bb), h: h < 0 ? h + 360 : h };
}

/** The sRGB grey (0–255) whose OKLab lightness is `L`: a grey's L is the cube root of its linear value. */
export const greyOfLightness = (L) => linearToSrgb(L ** 3);

/** Machado et al. 2009, severity 1.0, rows applied to linear [R, G, B]. */
export const CVD_MATRICES = {
  protan: [
    [0.152286, 1.052583, -0.204868],
    [0.114503, 0.786281, 0.099216],
    [-0.003882, -0.048116, 1.051998],
  ],
  deutan: [
    [0.367322, 0.860646, -0.227968],
    [0.280085, 0.672501, 0.047413],
    [-0.01182, 0.04294, 0.968881],
  ],
  tritan: [
    [1.255528, -0.076749, -0.178779],
    [-0.078411, 0.930809, 0.147602],
    [0.004733, 0.691367, 0.3039],
  ],
};

/** One sRGB colour (0–255 channels) as `view` sees it, as `[r, g, b]`. */
export function seeAs(view, r, g, b) {
  if (view === 'lightness') {
    const v = greyOfLightness(oklabLightness(r, g, b));
    return [v, v, v];
  }
  const M = CVD_MATRICES[view];
  if (!M) throw new Error(`unknown view: ${view}`);
  const R = TO_LINEAR[r], G = TO_LINEAR[g], B = TO_LINEAR[b];
  return M.map((row) => linearToSrgb(row[0] * R + row[1] * G + row[2] * B));
}

/**
 * A raw buffer (`data`, `info.channels` of 3 or 4) as `view` sees it: a new
 * buffer of the same layout, any alpha copied unchanged. Colours repeat across
 * a screenshot, so each distinct colour is worked out once.
 */
export function transformPixels(data, info, view) {
  if (!VIEWS.includes(view)) throw new Error(`unknown view: ${view}`);
  const { channels } = info;
  const out = new Uint8Array(data.length);
  const seen = new Map();
  for (let i = 0; i < data.length; i += channels) {
    const key = (data[i] << 16) | (data[i + 1] << 8) | data[i + 2];
    let px = seen.get(key);
    if (!px) {
      px = seeAs(view, data[i], data[i + 1], data[i + 2]);
      seen.set(key, px);
    }
    out[i] = px[0];
    out[i + 1] = px[1];
    out[i + 2] = px[2];
    for (let c = 3; c < channels; c += 1) out[i + c] = data[i + c];
  }
  return out;
}

/** `shot.png` + `deutan` → `shot.deutan.png`, in `outDir` where one is given, else beside the input. */
export function outputPathFor(input, view, outDir) {
  const slash = input.lastIndexOf('/');
  const dir = slash >= 0 ? input.slice(0, slash) : '.';
  const file = slash >= 0 ? input.slice(slash + 1) : input;
  const dot = file.lastIndexOf('.');
  const base = dot > 0 ? file.slice(0, dot) : file;
  return `${outDir ?? dir}/${base}.${view}.png`;
}

/**
 * `<png>... [--as v1,v2] [--out-dir <dir>]` → `{ inputs, views, outDir }` or `{ error }`.
 */
export function parseVisionArgs(argv) {
  const inputs = [];
  let views = DEFAULT_VIEWS;
  let outDir = null;
  for (let i = 0; i < argv.length; i += 1) {
    const a = argv[i];
    if (a === '--as' || a === '--out-dir') {
      const v = argv[i + 1];
      if (v === undefined || v.startsWith('--')) return { error: `${a} needs a value` };
      i += 1;
      if (a === '--out-dir') {
        outDir = v.replace(/\/+$/, '') || '/';
        continue;
      }
      views = v.split(',').map((s) => s.trim()).filter(Boolean);
      const unknown = views.filter((s) => !VIEWS.includes(s));
      if (unknown.length) return { error: `unknown view ${unknown.join(', ')}; the views are ${VIEWS.join(', ')}` };
      if (!views.length) return { error: `--as names no view; the views are ${VIEWS.join(', ')}` };
      continue;
    }
    if (a.startsWith('--')) return { error: `unknown option ${a}` };
    inputs.push(a);
  }
  if (!inputs.length) return { error: 'give at least one picture' };
  return { inputs, views: [...new Set(views)], outDir };
}
