import { describe, expect, test } from 'vitest';

import { clashes, contrast, formatPair, hexLuminance, hexOklch, hueDistance, isLoud, luminance, normalizeHex, parseContrastArgs, ratePair, STRONG_CHROMA } from './contrastLib.mjs';

describe('luminance and contrast', () => {
  test('match the WCAG reference values', () => {
    expect(luminance(255, 255, 255)).toBeCloseTo(1, 5);
    expect(luminance(0, 0, 0)).toBe(0);
    expect(contrast(hexLuminance('#ffffff'), hexLuminance('#000000'))).toBeCloseTo(21, 5);
    expect(contrast(hexLuminance('#099268'), hexLuminance('#ffffff'))).toBeCloseTo(3.95, 2);
  });
});

describe('normalizeHex', () => {
  test('accepts six and three digits, with or without #, and rejects the rest', () => {
    expect(normalizeHex('#6E7A74')).toBe('#6e7a74');
    expect(normalizeHex('fff')).toBe('#ffffff');
    expect(normalizeHex('#12345')).toBeNull();
    expect(normalizeHex('teal')).toBeNull();
  });
});

describe('parseContrastArgs', () => {
  test('reads pairs, labels and an ignored --pair', () => {
    expect(parseContrastArgs(['muted=#6E7A74', '#F7F7F4', '--pair', '#fff', '#099268'])).toEqual({
      pairs: [
        { label: 'muted', fg: '#6e7a74', bg: '#f7f7f4' },
        { label: '', fg: '#ffffff', bg: '#099268' },
      ],
    });
  });

  test('refuses an odd count and a non-hex colour', () => {
    expect(parseContrastArgs(['#fff']).error).toMatch(/pairs/);
    expect(parseContrastArgs([]).error).toMatch(/pairs/);
    expect(parseContrastArgs(['#fff', 'teal']).error).toMatch(/teal/);
  });
});

describe('ratePair', () => {
  test('matches reference values for a muted text pair and a button pair', () => {
    const muted = ratePair({ fg: '#6e7a74', bg: '#f7f7f4' });
    expect(muted.ratio).toBeCloseTo(4.16, 2);
    expect(muted.passes.map((p) => p.ok)).toEqual([false, true, true]);

    const button = ratePair({ fg: '#ffffff', bg: '#099268' });
    expect(button.ratio).toBeCloseTo(3.95, 2);
    expect(button.passes[0].ok).toBe(false);
  });

  test('is symmetric and 21 : 1 for black on white', () => {
    expect(ratePair({ fg: '#000000', bg: '#ffffff' }).ratio).toBeCloseTo(21, 5);
    expect(ratePair({ fg: '#ffffff', bg: '#000000' }).ratio).toBeCloseTo(21, 5);
  });
});

describe('formatPair', () => {
  test('prints the ratio, each floor and the labelled pair', () => {
    expect(formatPair({ label: 'muted', fg: '#6e7a74', bg: '#f7f7f4' })).toBe(
      ' 4.16  text ✗  large/UI ✓  ground ✓  hues ✓  running text ✓  muted: #6e7a74 on #f7f7f4  (chroma 0.02 on 0.00)',
    );
  });

  test('marks two strong hues far apart, whatever their ratio', () => {
    expect(formatPair({ label: '', fg: '#ffffff', bg: '#2f6feb' })).toMatch(/hues ✓/);
    expect(formatPair({ label: 'band', fg: '#e5484d', bg: '#2f6feb' })).toMatch(/hues ✗  running text ✗  band: #e5484d on #2f6feb  \(chroma 0\.\d\d on 0\.\d\d\)$/);
  });
});

describe('clashes', () => {
  test('needs both colours strong and their hues at least 60° apart', () => {
    const red = hexOklch('#e5484d');
    const blue = hexOklch('#2f6feb');
    const orange = hexOklch('#f08c2e');
    const tintedGrey = hexOklch('#eef1f6');
    expect(red.C).toBeGreaterThanOrEqual(STRONG_CHROMA);
    expect(clashes(red, blue)).toBe(true);
    expect(clashes(blue, red)).toBe(true);
    expect(clashes(red, orange)).toBe(false);
    expect(clashes(blue, tintedGrey)).toBe(false);
  });

  test('measures hue around the circle', () => {
    expect(hueDistance(350, 10)).toBe(20);
    expect(hueDistance(10, 350)).toBe(20);
    expect(hueDistance(0, 180)).toBe(180);
    expect(hueDistance(90, 300)).toBe(150);
  });

  test('ratePair carries each colour\'s chroma and the clash', () => {
    const r = ratePair({ fg: '#e5484d', bg: '#2f6feb' });
    expect(r.clash).toBe(true);
    expect(r.fg.C).toBeGreaterThan(0.15);
    expect(ratePair({ fg: '#6e7a74', bg: '#f7f7f4' }).clash).toBe(false);
  });
});

describe('isLoud', () => {
  test('a vivid mid-tone and a full-strength light hue are loud; a deep dark, a muted tone and a pale tint are not', () => {
    for (const hex of ['#2236c4', '#2563eb', '#ff5a36', '#d4f25a', '#00a86b']) expect(isLoud(hexOklch(hex))).toBe(true);
    for (const hex of ['#1a237e', '#0a2540', '#0f766e', '#eef2ff', '#f7f7f4', '#6e7a74']) expect(isLoud(hexOklch(hex))).toBe(false);
  });

  test('marks running text on a loud ground, whatever the ratio', () => {
    expect(formatPair({ label: 'lead', fg: '#ffffff', bg: '#2236c4' })).toMatch(/text ✓ .* running text ✗  lead:/);
    expect(formatPair({ label: 'lead', fg: '#ffffff', bg: '#1a237e' })).toMatch(/running text ✓  lead:/);
  });
});
