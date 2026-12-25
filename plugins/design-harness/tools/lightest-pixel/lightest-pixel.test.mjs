import { describe, expect, test } from 'vitest';

import { contrast, gridRatios, hexLuminance, leastContrast, luminance, parseArgs, regionStats } from './lightestPixelLib.mjs';

/** A w×h RGB buffer filled by `fill(x, y)` → [r, g, b]. */
function image(w, h, fill) {
  const data = new Uint8Array(w * h * 3);
  for (let y = 0; y < h; y += 1) {
    for (let x = 0; x < w; x += 1) data.set(fill(x, y), (y * w + x) * 3);
  }
  return { data, info: { width: w, height: h, channels: 3 } };
}

describe('luminance and contrast', () => {
  test('match the WCAG reference values', () => {
    expect(luminance(255, 255, 255)).toBeCloseTo(1, 5);
    expect(luminance(0, 0, 0)).toBe(0);
    expect(contrast(hexLuminance('#ffffff'), hexLuminance('#000000'))).toBeCloseTo(21, 5);
    expect(contrast(hexLuminance('#099268'), hexLuminance('#ffffff'))).toBeCloseTo(3.95, 2);
  });
});

describe('regionStats', () => {
  test('finds the peak, the lightest tinted pixel and the mean, skipping white and grey', () => {
    // A peach gradient left to right, a white column and a grey one.
    const { data, info } = image(6, 2, (x) => (x === 4 ? [255, 255, 255] : x === 5 ? [120, 120, 120] : [255, 240 - x * 10, 220 - x * 20]));
    const s = regionStats(data, info, { x: 0, y: 0, w: 6, h: 2 }, 1);
    expect(s.peakTinted).toMatchObject({ x: 3, r: 255, g: 210, b: 160 });
    expect(s.lightestTinted).toMatchObject({ x: 0, g: 240, b: 220 });
    expect(s.lightestAny).toMatchObject({ x: 4, r: 255, g: 255, b: 255 });
    expect(s.meanTinted.count).toBe(8);
    expect(s.meanTinted.g).toBeCloseTo(225, 5);
  });

  test('clips the region to the image and returns nulls for a region with no tinted pixel', () => {
    const { data, info } = image(4, 4, () => [250, 250, 250]);
    const s = regionStats(data, info, { x: 2, y: 2, w: 100, h: 100 }, 1);
    expect(s.lightestAny).toMatchObject({ x: 2, y: 2 });
    expect(s.peakTinted).toBeNull();
    expect(s.meanTinted).toBeNull();
  });
});

describe('leastContrast', () => {
  // A sheet's light half beside a dark one, with one grey column between.
  const { data, info } = image(5, 2, (x) => (x < 2 ? [245, 240, 232] : x === 2 ? [128, 128, 128] : [40, 24, 24]));
  const rect = { x: 0, y: 0, w: 5, h: 2 };

  test('is the lightest pixel under white text and the darkest under black', () => {
    expect(leastContrast(data, info, rect, hexLuminance('#ffffff'), 1)).toMatchObject({ x: 0, r: 245 });
    expect(leastContrast(data, info, rect, hexLuminance('#000000'), 1)).toMatchObject({ x: 3, r: 40 });
  });

  test('is neither under a middle colour, and null for a region outside the image', () => {
    expect(leastContrast(data, info, rect, hexLuminance('#7f7f7f'), 1)).toMatchObject({ x: 2, r: 128 });
    expect(leastContrast(data, info, { x: 9, y: 9, w: 2, h: 2 }, 0, 1)).toBeNull();
  });
});

describe('gridRatios', () => {
  test('reads a falloff cell by cell against the reference', () => {
    const { data, info } = image(4, 2, (x) => (x < 2 ? [240, 200, 160] : [255, 255, 255]));
    const cells = gridRatios(data, info, { x: 0, y: 0, w: 4, h: 2 }, 2, hexLuminance('#ffffff'), 1);
    expect(cells).toHaveLength(2);
    expect(cells[0][0]).toBeGreaterThan(1.3);
    expect(cells[0][1]).toBeCloseTo(1, 5);
  });
});

describe('parseArgs', () => {
  test('keeps the old positional form and its defaults', () => {
    expect(parseArgs(['a.png', '10', '20', '30', '40'])).toEqual({
      file: 'a.png', rect: { x: 10, y: 20, w: 30, h: 40 }, refHex: '#ffffff', step: 2, stats: false, grid: 0,
    });
  });

  test("the reference defaults to the surface's canvas colour, and a given one wins", () => {
    expect(parseArgs(['a.png', '0', '0', '5', '5'], { refDefault: '#fbfaf7' }).refHex).toBe('#fbfaf7');
    expect(parseArgs(['a.png', '0', '0', '5', '5', '#000000'], { refDefault: '#fbfaf7' }).refHex).toBe('#000000');
  });

  test('reads --stats and --grid anywhere, and the reference without its hash', () => {
    const p = parseArgs(['--stats', 'a.png', '0', '0', '5', '5', 'ffffff', '1', '--grid', '4']);
    expect(p).toMatchObject({ refHex: '#ffffff', step: 1, stats: true, grid: 4 });
  });

  test('refuses missing arguments, a bad region, a bad grid and an unknown option', () => {
    expect(parseArgs(['a.png', '0', '0']).error).toMatch(/needs/);
    expect(parseArgs(['a.png', '0', '0', '0', '5']).error).toMatch(/above 0/);
    expect(parseArgs(['a.png', '0', '0', '5', '5', '--grid', '0']).error).toMatch(/--grid/);
    expect(parseArgs(['a.png', '0', '0', '5', '5', '--zoom']).error).toMatch(/unknown option/);
    expect(parseArgs(['a.png', '0', '0', '5', '5', 'red']).error).toMatch(/refHex/);
  });
});
