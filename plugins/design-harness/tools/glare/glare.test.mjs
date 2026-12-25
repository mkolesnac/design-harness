import { describe, expect, test } from 'vitest';

import { formatGlare, hueName, parseGlareArgs, readGlare, screensOf } from './glareLib.mjs';

/** A w×h RGB buffer filled by `fill(x, y)` → [r, g, b]. */
function image(w, h, fill) {
  const data = new Uint8Array(w * h * 3);
  for (let y = 0; y < h; y += 1) {
    for (let x = 0; x < w; x += 1) data.set(fill(x, y), (y * w + x) * 3);
  }
  return { data, info: { width: w, height: h, channels: 3 } };
}

const BLUE = [0x22, 0x36, 0xc4]; // a vivid royal blue: loud
const LIME = [0xd4, 0xf2, 0x5a]; // a full-strength lime: loud
const NAVY = [0x0a, 0x25, 0x40]; // a deep dark blue: not loud
const PAPER = [0xf7, 0xf7, 0xf4]; // a tinted neutral: not loud
const WHITE = [255, 255, 255];

describe('readGlare', () => {
  test('a screen of one vivid blue glares', () => {
    const { data, info } = image(160, 90, () => BLUE);
    const r = readGlare(data, info);
    expect(r.loudShare).toBeCloseTo(1, 5);
    expect(r.glaring).toBe(true);
    expect(r.hues).toEqual([{ name: 'blue', share: 1 }]);
  });

  test('the same blue as a band on a third of a quiet screen passes', () => {
    const { data, info } = image(160, 90, (x, y) => (y < 30 ? BLUE : PAPER));
    const r = readGlare(data, info);
    expect(r.loudShare).toBeCloseTo(1 / 3, 2);
    expect(r.glaring).toBe(false);
  });

  test('white words on the blue do not quiet it: three quarters loud still glares', () => {
    const { data, info } = image(160, 90, (x, y) => (y % 4 === 0 ? WHITE : BLUE));
    const r = readGlare(data, info);
    expect(r.loudShare).toBeCloseTo(67 / 90, 5); // 23 of 90 rows white
    expect(r.glaring).toBe(true);
  });

  test('exactly half the screen loud is at the line, not over it', () => {
    const { data, info } = image(100, 10, (x) => (x < 50 ? BLUE : PAPER));
    expect(readGlare(data, info).glaring).toBe(false);
  });

  test('a deep dark ground with a lime accent does not glare', () => {
    const { data, info } = image(160, 90, (x, y) => (x < 20 && y < 10 ? LIME : NAVY));
    const r = readGlare(data, info);
    expect(r.loudShare).toBeCloseTo(200 / 14400, 5);
    expect(r.glaring).toBe(false);
    expect(r.hues).toEqual([{ name: 'lime', share: 200 / 14400 }]);
  });

  test('a quiet screen has no loud hues', () => {
    const { data, info } = image(64, 36, () => PAPER);
    expect(readGlare(data, info)).toMatchObject({ loudShare: 0, hues: [], glaring: false });
  });

  test('reads a four-channel buffer', () => {
    const data = new Uint8Array(4 * 4 * 4);
    for (let i = 0; i < 16; i += 1) data.set([...BLUE, 255], i * 4);
    expect(readGlare(data, { width: 4, height: 4, channels: 4 }).loudShare).toBe(1);
  });
});

describe('hueName', () => {
  test('names a hue by its nearest family, across 360°', () => {
    expect(hueName(268)).toBe('blue');
    expect(hueName(120)).toBe('lime');
    expect(hueName(30)).toBe('red');
    expect(hueName(355)).toBe('magenta');
    expect(hueName(5)).toBe('red');
  });
});

describe('formatGlare', () => {
  test('prints the share with its mark, and the hues', () => {
    const lines = formatGlare({ loudShare: 0.8, hues: [{ name: 'blue', share: 0.78 }, { name: 'lime', share: 0.02 }], glaring: true });
    expect(lines).toEqual(['  loud colour: 80% of the screen look again (more than half: what rests the eye?)', '  loud hues: blue 78%, lime 2%']);
    expect(formatGlare({ loudShare: 0.3, hues: [], glaring: false })).toEqual(['  loud colour: 30% of the screen ✓', '  loud hues: none']);
  });
});

describe('parseGlareArgs', () => {
  test('takes pictures and --json, and refuses none or an unknown option', () => {
    expect(parseGlareArgs(['a.png', '--json', 'b.png'])).toEqual({ inputs: ['a.png', 'b.png'], json: true, screen: null });
    expect(parseGlareArgs(['--screen', '768', 'a.png'])).toEqual({ inputs: ['a.png'], json: false, screen: 768 });
    expect(parseGlareArgs(['a.png', '--screen', 'tall']).error).toMatch(/--screen/);
    expect(parseGlareArgs([]).error).toMatch(/picture/);
    expect(parseGlareArgs(['a.png', '--grid']).error).toMatch(/--grid/);
  });
});

describe('screensOf', () => {
  test('one screen without --screen or where the picture is no taller', () => {
    expect(screensOf(3000)).toEqual([{ top: 0, height: 3000 }]);
    expect(screensOf(700, 768)).toEqual([{ top: 0, height: 700 }]);
  });

  test('a full-page capture in screens, a thin last strip left out', () => {
    expect(screensOf(2000, 768)).toEqual([
      { top: 0, height: 768 },
      { top: 768, height: 768 },
      { top: 1536, height: 464 },
    ]);
    expect(screensOf(1600, 768)).toEqual([
      { top: 0, height: 768 },
      { top: 768, height: 768 },
    ]);
  });
});
