import { describe, expect, test } from 'vitest';

import { formatPair, normalizeHex, parseContrastArgs, ratePair } from './contrastLib.mjs';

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
      ' 4.16  text ✗  large/UI ✓  ground ✓  muted: #6e7a74 on #f7f7f4',
    );
  });
});
