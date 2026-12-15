import { describe, expect, test } from 'vitest';

import {
  CVD_MATRICES,
  DEFAULT_VIEWS,
  greyOfLightness,
  linearToSrgb,
  oklabLightness,
  oklch,
  outputPathFor,
  parseVisionArgs,
  seeAs,
  srgbToLinear,
  transformPixels,
  VIEWS,
} from './visionLib.mjs';

const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const distance = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

describe('the colour maths', () => {
  test('sRGB and linear round-trip on every channel value', () => {
    for (let v = 0; v < 256; v += 1) expect(linearToSrgb(srgbToLinear(v))).toBe(v);
    expect(linearToSrgb(-0.2)).toBe(0);
    expect(linearToSrgb(1.3)).toBe(255);
  });

  test('OKLab lightness matches the reference values', () => {
    expect(oklabLightness(255, 255, 255)).toBeCloseTo(1, 4);
    expect(oklabLightness(0, 0, 0)).toBeCloseTo(0, 6);
    expect(oklabLightness(...hex('#ff0000'))).toBeCloseTo(0.628, 3);
    expect(oklabLightness(...hex('#0000ff'))).toBeCloseTo(0.452, 3);
    expect(oklabLightness(...hex('#ffff00'))).toBeCloseTo(0.968, 3);
  });

  test('OKLCH matches the reference values', () => {
    const red = oklch(...hex('#ff0000'));
    expect(red.C).toBeCloseTo(0.258, 3);
    expect(red.h).toBeCloseTo(29.2, 1);
    expect(oklch(...hex('#0000ff')).h).toBeCloseTo(264.1, 1);
    expect(oklch(128, 128, 128).C).toBeLessThan(1e-6);
  });

  test("a grey keeps its own value: its lightness view is itself", () => {
    for (const v of [0, 17, 128, 200, 255]) expect(greyOfLightness(oklabLightness(v, v, v))).toBe(v);
  });

  test('every deficiency matrix keeps a neutral neutral (each row sums to 1)', () => {
    for (const M of Object.values(CVD_MATRICES)) {
      for (const row of M) expect(row[0] + row[1] + row[2]).toBeCloseTo(1, 4);
    }
    for (const view of ['protan', 'deutan', 'tritan']) {
      expect(seeAs(view, 255, 255, 255)).toEqual([255, 255, 255]);
      expect(seeAs(view, 0, 0, 0)).toEqual([0, 0, 0]);
      const [r, g, b] = seeAs(view, 128, 128, 128);
      expect(Math.max(r, g, b) - Math.min(r, g, b)).toBeLessThanOrEqual(1);
    }
  });
});

describe('seeAs', () => {
  test('lightness keeps yellow light and blue dark, as the eye sees them', () => {
    const [yellow] = seeAs('lightness', ...hex('#ffff00'));
    const [blue] = seeAs('lightness', ...hex('#0000ff'));
    expect(yellow).toBeGreaterThan(240);
    expect(blue).toBeLessThan(100);
    // A green and a blue of one channel sum are far apart in lightness too.
    expect(seeAs('lightness', 0, 200, 0)[0] - seeAs('lightness', 0, 0, 200)[0]).toBeGreaterThan(80);
  });

  test('a red and a green of one lightness merge in the lightness view and in the red–green views', () => {
    const red = hex('#d0423a');
    const green = hex('#3e8f3e');
    const before = distance(red, green);
    expect(Math.abs(seeAs('lightness', ...red)[0] - seeAs('lightness', ...green)[0])).toBeLessThan(12);
    for (const view of ['protan', 'deutan']) {
      expect(distance(seeAs(view, ...red), seeAs(view, ...green))).toBeLessThan(before / 3);
    }
  });

  test('blue and yellow stay apart for red–green eyes, and close in on each other for tritan eyes', () => {
    const blue = hex('#2f6feb');
    const teal = hex('#2fa0a0');
    expect(distance(seeAs('deutan', ...blue), seeAs('deutan', ...teal))).toBeGreaterThan(distance(seeAs('tritan', ...blue), seeAs('tritan', ...teal)));
  });

  test('refuses a view it does not know', () => {
    expect(() => seeAs('sepia', 1, 2, 3)).toThrow(/unknown view/);
  });
});

describe('transformPixels', () => {
  test('changes the colour channels, copies alpha, and keeps the layout', () => {
    const data = new Uint8Array([255, 0, 0, 10, 0, 0, 255, 200, 255, 255, 255, 255]);
    const out = transformPixels(data, { width: 3, height: 1, channels: 4 }, 'lightness');
    expect(out).toHaveLength(12);
    expect([out[3], out[7], out[11]]).toEqual([10, 200, 255]);
    expect(out[0]).toBe(out[1]);
    expect(out[4]).toBe(out[6]);
    expect([out[8], out[9], out[10]]).toEqual([255, 255, 255]);
    expect(out[0]).toBeGreaterThan(out[4]);
  });

  test('works on a three-channel buffer', () => {
    const data = new Uint8Array([208, 66, 58, 62, 143, 62]);
    const out = transformPixels(data, { width: 2, height: 1, channels: 3 }, 'deutan');
    expect([...out.slice(0, 3)]).toEqual(seeAs('deutan', 208, 66, 58));
    expect([...out.slice(3)]).toEqual(seeAs('deutan', 62, 143, 62));
  });
});

describe('outputPathFor', () => {
  test('names the view beside the input, or in the folder given', () => {
    expect(outputPathFor('/tmp/shots/home.png', 'deutan')).toBe('/tmp/shots/home.deutan.png');
    expect(outputPathFor('/tmp/shots/home.first.png', 'lightness', '/tmp/views')).toBe('/tmp/views/home.first.lightness.png');
    expect(outputPathFor('home.jpg', 'protan')).toBe('./home.protan.png');
  });
});

describe('parseVisionArgs', () => {
  test('takes pictures and defaults to lightness and the red–green views', () => {
    expect(parseVisionArgs(['a.png', 'b.png'])).toEqual({ inputs: ['a.png', 'b.png'], views: DEFAULT_VIEWS, outDir: null });
  });

  test('takes --as and --out-dir in any place', () => {
    expect(parseVisionArgs(['--as', 'tritan,lightness', 'a.png', '--out-dir', 'views/'])).toEqual({
      inputs: ['a.png'],
      views: ['tritan', 'lightness'],
      outDir: 'views',
    });
  });

  test('refuses what it cannot run', () => {
    expect(parseVisionArgs([]).error).toMatch(/at least one picture/);
    expect(parseVisionArgs(['a.png', '--as', 'sepia']).error).toMatch(/unknown view sepia/);
    expect(parseVisionArgs(['a.png', '--as']).error).toMatch(/needs a value/);
    expect(parseVisionArgs(['a.png', '--out-dir', '--as']).error).toMatch(/needs a value/);
    expect(parseVisionArgs(['a.png', '--grey']).error).toMatch(/unknown option/);
  });

  test('knows the four views', () => {
    expect(VIEWS).toEqual(['lightness', 'protan', 'deutan', 'tritan']);
  });
});
