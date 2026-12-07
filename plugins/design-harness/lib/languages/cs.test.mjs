import { describe, expect, test } from 'vitest';

import cs from './cs.mjs';
import en from './en.mjs';
import { splitSentences } from '../../tools/evaluate-copy/evaluateCopyLib.mjs';

const apply = (preset, text) => preset.nbspRules.reduce((t, r) => t.replace(new RegExp(r.pattern, r.flags), ' '), text);

describe('language presets', () => {
  test('Czech: a non-breaking space after a one-letter word, in number groups, before a unit and inside a date', () => {
    expect(apply(cs, 'v pořádku a 2 499 Kč, 1. 1. 2026, 10 %')).toBe('v pořádku a 2 499 Kč, 1. 1. 2026, 10 %');
  });

  test('Czech: a one-letter word inside a longer word is left alone', () => {
    expect(apply(cs, 'dobrá zpráva')).toBe('dobrá zpráva');
  });

  test('English: only a number and its unit', () => {
    expect(apply(en, 'a 10 GB plan for 5 minutes')).toBe('a 10 GB plan for 5 minutes');
  });

  test('every preset carries the same keys', () => {
    const keys = (p) => Object.keys(p).sort();
    expect(keys(cs)).toEqual(keys(en));
    expect(cs.requiredGlyphs).toContain('ř');
    expect(cs.diacritics).toContain('ů');
    expect(en.requiredGlyphs).toBe('');
  });

  test('every preset names its sign-in route words and its common words', () => {
    for (const p of [cs, en]) {
      expect(p.signInWords.length, p.code).toBeGreaterThan(0);
      expect(p.commonWords.length, p.code).toBeGreaterThanOrEqual(10);
    }
    expect(en.signInWords).toContain('sign-in');
    expect(cs.signInWords).toContain('přihlášení');
  });
});

describe('Czech in the copy evaluator', () => {
  test("the preset's titles and abbreviations keep a sentence whole; a date never splits", () => {
    expect(splitSentences('Platí do 8. 12. 2026 a MUDr. Novák to ví.', cs.abbreviations)).toEqual(['Platí do 8. 12. 2026 a MUDr. Novák to ví.']);
    expect(splitSentences('Napíše dokumenty, např. Řád. Drží je aktuální!', cs.abbreviations)).toEqual(['Napíše dokumenty, např. Řád.', 'Drží je aktuální!']);
    expect(splitSentences('Řekl „ano.“ Pak odešel.', cs.abbreviations)).toEqual(['Řekl „ano.“', 'Pak odešel.']);
  });
});
