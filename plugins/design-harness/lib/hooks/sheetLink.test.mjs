import { describe, expect, test } from 'vitest';

import { SHEET_QUESTION, missingSheetLinks, refusal } from './sheetLinkLib.mjs';

const DIR = '/private/tmp/scratch/craft-bar-candidates';
const files = new Set([`${DIR}/sheet-1.png`, `${DIR}/sheet-2.png`]);
const exists = (p) => files.has(p);

const ask = (...questions) => ({
  questions: questions.map((question) => ({ question, header: 'Sheet', multiSelect: true, options: [] })),
});
const q = (n, tail = '') => `Which of the sites on sheet ${n} look well made to you? Tick any.${tail}`;

describe('require-sheet-link, the pure half', () => {
  test('recognises the craft-bar sheet question, and nothing else', () => {
    expect(SHEET_QUESTION.exec(q(2))[1]).toBe('2');
    expect(SHEET_QUESTION.test('Which direction should the homepage take?')).toBe(false);
  });

  test('each sheet question names its own existing sheet by absolute path', () => {
    expect(missingSheetLinks(ask(q(1, ` The sheet: ${DIR}/sheet-1.png`), q(2, ` The sheet: ${DIR}/sheet-2.png`)), { exists })).toEqual([]);
  });

  test('a question without the path, with another sheet\'s path, or with a path to no file is refused', () => {
    expect(missingSheetLinks(ask(q(1)), { exists })).toEqual(['sheet 1: the question names no path to sheet-1.png']);
    expect(missingSheetLinks(ask(q(2, ` The sheet: ${DIR}/sheet-1.png`)), { exists })).toEqual(['sheet 2: the question names no path to sheet-2.png']);
    expect(missingSheetLinks(ask(q(3, ` The sheet: ${DIR}/sheet-3.png`)), { exists })).toEqual([`sheet 3: no file at ${DIR}/sheet-3.png`]);
    expect(missingSheetLinks(ask(q(1, ' The sheet: sheet-1.png')), { exists })).toHaveLength(1);
  });

  test('a path with a space in it is found, and sheet-11 is not sheet-1', () => {
    const spaced = '/Users/a b/scratch/sheet-1.png';
    expect(missingSheetLinks(ask(q(1, ` The sheet: ${spaced}`)), { exists: (p) => p === spaced })).toEqual([]);
    expect(missingSheetLinks(ask(q(1, ` The sheet: ${DIR}/sheet-11.png`)), { exists })).toEqual(['sheet 1: the question names no path to sheet-1.png']);
    expect(missingSheetLinks(ask(q(1, ` The sheet: /x/y/sheet-1.png`)), { exists })).toEqual(['sheet 1: no file at /x/y/sheet-1.png']);
  });

  test('a call with no sheet question, or no questions, passes', () => {
    expect(missingSheetLinks(ask('Do you know sites you\'d like yours to be as well made as?'), { exists })).toEqual([]);
    expect(missingSheetLinks({}, { exists })).toEqual([]);
    expect(missingSheetLinks(undefined, { exists })).toEqual([]);
  });

  test('the refusal names what is missing and the form of the question', () => {
    const r = refusal(['sheet 1: the question names no path to sheet-1.png']);
    expect(r).toContain('sheet 1: the question names no path');
    expect(r).toContain('The sheet: <the sheet\'s full absolute path>');
    expect(r).toContain('not in your reasoning');
  });
});
