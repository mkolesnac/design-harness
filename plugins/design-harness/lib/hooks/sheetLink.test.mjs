import { describe, expect, test } from 'vitest';

import { refusal, unshownSheets } from './sheetLinkLib.mjs';

const SHEET = '/private/tmp/scratch/looks.png';
const TITLE = 'Which look should your site have?';
const notesOf = (bySession) => (id) => bySession[id] ?? [];
const mtime = (p) => (p === SHEET ? 1000 : null);
const ask = (session_id, ...questions) => ({
  session_id,
  tool_input: { questions: questions.map((question) => ({ question, header: 'Q', multiSelect: false, options: [] })) },
});

describe('require-sheet-link, the pure half', () => {
  test('the question that carries an unshown sheet\'s title is refused', () => {
    const notes = notesOf({ s1: [{ path: SHEET, title: TITLE, shown: null }] });
    expect(unshownSheets(ask('s1', `${TITLE} Under Other you can combine two.`), { notes, mtime })).toEqual([SHEET]);
  });

  test("another question passes while the sheet waits: a background agent's sheet holds up nothing asked before it", () => {
    const notes = notesOf({ s1: [{ path: SHEET, title: TITLE, shown: null }] });
    expect(unshownSheets(ask('s1', 'Which of these proofs are real today?'), { notes, mtime })).toEqual([]);
  });

  test('a sheet shown as it is now passes; one drawn again since is unshown again', () => {
    const q = ask('s1', TITLE);
    expect(unshownSheets(q, { notes: notesOf({ s1: [{ path: SHEET, title: TITLE, shown: 1000 }] }), mtime })).toEqual([]);
    expect(unshownSheets(q, { notes: notesOf({ s1: [{ path: SHEET, title: TITLE, shown: 900 }] }), mtime })).toEqual([SHEET]);
  });

  test("another session's sheets, a payload with no session, and a sheet whose file is gone pass", () => {
    const notes = notesOf({ s1: [{ path: SHEET, title: TITLE, shown: null }], s2: [{ path: '/gone.png', title: TITLE, shown: null }] });
    expect(unshownSheets(ask('s3', TITLE), { notes, mtime })).toEqual([]);
    expect(unshownSheets({ tool_input: ask('s1', TITLE).tool_input }, { notes, mtime })).toEqual([]);
    expect(unshownSheets(null, { notes, mtime })).toEqual([]);
    expect(unshownSheets(ask('s2', TITLE), { notes, mtime })).toEqual([]);
  });

  test('the refusal names the sheet, the command that shows it, where the link goes, and the way out', () => {
    const r = refusal([SHEET]);
    expect(r).toContain(`design-harness show ${SHEET}`);
    expect(r).toContain('not in your reasoning');
    expect(r).toContain('design-harness show --drop');
  });
});
