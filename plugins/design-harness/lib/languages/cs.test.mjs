import { describe, expect, test } from 'vitest';

import cs from './cs.mjs';
import en from './en.mjs';
import { splitSentences } from '../../tools/evaluate-copy/evaluateCopyLib.mjs';
import { fieldValue, isBackControl, matchesWords, walkerWords } from '../../tools/site-walks/siteWalksLib.mjs';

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

describe("the walker's words", () => {
  test('every preset names send words, back words, field words and plausible fill values', () => {
    for (const p of [cs, en]) {
      expect(p.sendWords.length, p.code).toBeGreaterThanOrEqual(10);
      expect(p.backWords.length, p.code).toBeGreaterThan(0);
      expect(Object.keys(p.fillValues).sort(), p.code).toEqual(['company', 'email', 'name', 'number', 'phone', 'sentence', 'text']);
      expect(p.fillValues.email, p.code).toMatch(/^[^@\s]+@example\.com$/);
      expect(p.fillValues.sentence.split(' ').length, p.code).toBeGreaterThanOrEqual(4);
      expect(Object.keys(p.fieldWords).sort(), p.code).toEqual(['company', 'email', 'name', 'phone', 'sentence']);
    }
    expect(en.sendWords).toEqual(expect.arrayContaining(['send', 'submit', 'subscribe', 'sign up', 'request', 'book', 'pay', 'buy', 'order', 'register']));
  });

  test('Czech: a send word matches its verb in any form, accents and case ignored; going on and back are told apart', () => {
    const words = walkerWords(cs, [cs, en]);
    for (const label of ['Odeslat', 'Odešlete poptávku', 'ODESLAT FORMULÁŘ', 'Přihlásit k odběru', 'Objednat', 'Zaplatit', 'Rezervovat termín', 'Send']) {
      expect(matchesWords(label, words.send), label).toBe(true);
    }
    for (const label of ['Pokračovat', 'Další krok', 'Zobrazit odhad']) expect(matchesWords(label, words.send), label).toBe(false);
    expect(isBackControl({ label: 'Zpět' }, words)).toBe(true);
    expect(isBackControl({ label: 'Pokračovat' }, words)).toBe(false);
  });

  test('Czech: a field is filled by what its label calls it', () => {
    const words = walkerWords(cs, [cs, en]);
    expect(fieldValue({ tag: 'input', type: 'text', label: 'Jméno a příjmení' }, words)).toBe(cs.fillValues.name);
    expect(fieldValue({ tag: 'input', type: 'text', label: 'Vaše zpráva' }, words)).toBe(cs.fillValues.sentence);
    expect(fieldValue({ tag: 'input', type: 'text', label: 'Telefon' }, words)).toBe(cs.fillValues.phone);
  });
});

describe('Czech in the copy evaluator', () => {
  test("the preset's titles and abbreviations keep a sentence whole; a date never splits", () => {
    expect(splitSentences('Platí do 8. 12. 2026 a MUDr. Novák to ví.', cs.abbreviations)).toEqual(['Platí do 8. 12. 2026 a MUDr. Novák to ví.']);
    expect(splitSentences('Napíše dokumenty, např. Řád. Drží je aktuální!', cs.abbreviations)).toEqual(['Napíše dokumenty, např. Řád.', 'Drží je aktuální!']);
    expect(splitSentences('Řekl „ano.“ Pak odešel.', cs.abbreviations)).toEqual(['Řekl „ano.“', 'Pak odešel.']);
  });
});
