import { spawnSync } from 'node:child_process';
import { mkdirSync, utimesSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

import { afterAll, describe, expect, test } from 'vitest';

import { asksAbout, dropSheet, markShown, noteSheet, pendingSheets, plainWords, readNotes, sessionSheetsDir } from '../../lib/sheets.mjs';
import { BIN, cleanup, tempDir } from '../../tests/helpers.mjs';
import { isPicture, linkLine, openerCommand, parseShowArgs, whyNotOpened } from './showLib.mjs';

afterAll(cleanup);

const pending = (notes) => pendingSheets(notes).map((n) => n.path);

describe('parseShowArgs', () => {
  test('takes files, each with an optional label after ::', () => {
    expect(parseShowArgs(['/s/looks.png::The three looks', 'b.png'])).toEqual({
      files: [{ path: '/s/looks.png', label: 'The three looks' }, { path: 'b.png', label: '' }],
      drop: false,
    });
    expect(parseShowArgs(['--drop', '/s/a.png'])).toEqual({ files: [{ path: '/s/a.png', label: '' }], drop: true });
  });

  test('refuses no file, an unknown option, and a label with --drop', () => {
    expect(parseShowArgs([]).error).toMatch(/at least one file/);
    expect(parseShowArgs(['--open', 'a.png']).error).toMatch(/unknown option/);
    expect(parseShowArgs(['--drop', 'a.png::x']).error).toMatch(/--drop/);
  });
});

describe('linkLine', () => {
  test("a markdown link to the absolute path, labelled with the file's name by default", () => {
    expect(linkLine('/s/looks.png')).toBe('[looks.png](/s/looks.png)');
    expect(linkLine('/s/looks.png', 'The three looks')).toBe('[The three looks](/s/looks.png)');
  });

  test('a path with a space or a bracket stays in one piece, and a label keeps its brackets out of the syntax', () => {
    expect(linkLine('/Users/a b/s (1)/x.png', 'Sheet [1]')).toBe('[Sheet \\[1\\]](</Users/a b/s (1)/x.png>)');
  });
});

describe('whether the pictures are opened', () => {
  test('opened where someone is there to see them; not in a cloud or an unattended session, or when turned off', () => {
    expect(whyNotOpened({})).toBeNull();
    expect(whyNotOpened({ CLAUDE_CODE_SESSION_ATTENDED: '1' })).toBeNull();
    expect(whyNotOpened({ CLAUDE_CODE_REMOTE: 'true' })).toMatch(/cloud/);
    expect(whyNotOpened({ CLAUDE_CODE_SESSION_ATTENDED: '0' })).toMatch(/unattended/);
    expect(whyNotOpened({ DESIGN_HARNESS_NO_OPEN: '1' })).toMatch(/NO_OPEN/);
  });

  test('a picture is opened, a page is not: it would open in the owner\'s own browser', () => {
    expect(isPicture('/s/looks.png')).toBe(true);
    expect(isPicture('/s/a.JPG')).toBe(true);
    expect(isPicture('/s/mock.html')).toBe(false);
  });

  test("each system's own opener", () => {
    expect(openerCommand('darwin', '/s/a.png')).toEqual({ cmd: 'open', args: ['/s/a.png'] });
    expect(openerCommand('linux', '/s/a.png')).toEqual({ cmd: 'xdg-open', args: ['/s/a.png'] });
    expect(openerCommand('win32', 'C:\\s\\a.png').args.at(-1)).toBe('C:\\s\\a.png');
  });
});

describe("the session's record of sheets", () => {
  test('a sheet noted is pending until shown, pending again once drawn anew, and not once dropped or gone', () => {
    const home = tempDir();
    const env = { CLAUDE_CODE_SESSION_ID: 'sess-1' };
    const sheet = join(home, 'looks.png');
    writeFileSync(sheet, 'a');
    expect(noteSheet(sheet, { title: 'Which look should your site have?', env, home })).toBe(true);
    expect(pending(readNotes('sess-1', { home }))).toEqual([sheet]);

    markShown(sheet, { env, home });
    expect(pending(readNotes('sess-1', { home }))).toEqual([]);
    expect(readNotes('sess-1', { home })[0].title).toBe('Which look should your site have?');

    const later = new Date(Date.now() + 60_000);
    utimesSync(sheet, later, later);
    expect(pending(readNotes('sess-1', { home }))).toEqual([sheet]);

    dropSheet(sheet, { env, home });
    expect(readNotes('sess-1', { home })).toEqual([]);

    noteSheet(join(home, 'gone.png'), { env, home });
    expect(pending(readNotes('sess-1', { home }))).toEqual([]);
  });

  test('another session sees none of it, and no session id notes nothing', () => {
    const home = tempDir();
    const sheet = join(home, 'a.png');
    writeFileSync(sheet, 'a');
    noteSheet(sheet, { env: { CLAUDE_CODE_SESSION_ID: 'sess-1' }, home });
    expect(readNotes('sess-2', { home })).toEqual([]);
    expect(noteSheet(sheet, { env: {}, home })).toBe(false);
    expect(sessionSheetsDir('../x', home)).toBeNull();
  });
});

describe('which question asks about a sheet', () => {
  test('the question carries the title, case, quotes and punctuation aside', () => {
    expect(plainWords('Which look should your „site" have?')).toBe('which look should your site have');
    expect(asksAbout('Which look should your site have? Under Other you can combine two.', 'Which look should your site have?')).toBe(true);
    expect(asksAbout('WHICH LOOK should your site have', 'Which look should your site have?')).toBe(true);
  });

  test('another question, a partial word, and an empty title do not', () => {
    expect(asksAbout('Which of the trust proofs are real today?', 'Which look should your site have?')).toBe(false);
    expect(asksAbout('Which of the sites on sheet 11 look well made to you?', 'Which of the sites on sheet 1 look well made to you?')).toBe(false);
    expect(asksAbout('Which of the sites on sheet 1 look well made to you? Tick any.', 'Which of the sites on sheet 1 look well made to you?')).toBe(true);
    expect(asksAbout('Anything at all?', '')).toBe(false);
  });
});

describe('design-harness show', () => {
  // Whether `show` opens anything is the test's own to say: the session the suite runs in
  // (a cloud one sets CLAUDE_CODE_REMOTE) must not decide it.
  const run = (args, env) => {
    const { CLAUDE_CODE_REMOTE, CLAUDE_CODE_SESSION_ATTENDED, DESIGN_HARNESS_NO_OPEN, ...inherited } = process.env;
    return spawnSync(BIN, ['show', ...args], { encoding: 'utf8', env: { ...inherited, ...env } });
  };

  test('prints the link lines, opens nothing unattended, and marks the sheets shown', () => {
    const home = tempDir();
    const dir = join(home, 'scratch dir');
    mkdirSync(dir);
    const sheet = join(dir, 'looks.png');
    writeFileSync(sheet, 'a');
    const env = { HOME: home, CLAUDE_CODE_SESSION_ID: 'sess-cli', CLAUDE_CODE_SESSION_ATTENDED: '0' };
    noteSheet(sheet, { env, home });

    const r = run([`${sheet}::The three looks`], env);
    expect(r.status).toBe(0);
    expect(r.stdout).toBe(`[The three looks](<${sheet}>)\n`);
    expect(r.stderr).toMatch(/nothing opened \(an unattended session\)/);
    expect(pending(readNotes('sess-cli', { home }))).toEqual([]);
  });

  test('in a cloud session someone is there to answer, it says how to hand the files over', () => {
    const home = tempDir();
    const sheet = join(home, 'looks.png');
    const page = join(home, 'compare.html');
    writeFileSync(sheet, 'a');
    writeFileSync(page, '<!doctype html>');
    const r = run([`${sheet}::The three looks`, page], { HOME: home, CLAUDE_CODE_REMOTE: 'true', CLAUDE_CODE_SESSION_ATTENDED: '1' });
    expect(r.status).toBe(0);
    expect(r.stdout).toBe(`[The three looks](${sheet})\n[compare.html](${page})\n`);
    expect(r.stderr).toMatch(/nothing opened \(a cloud session\)/);
    expect(r.stderr).toMatch(/show: a cloud session: these paths are on the cloud machine/);
    expect(r.stderr).toMatch(/Attach the picture to the message that asks about it/);
    expect(r.stderr).toMatch(/Publish the page as a private page/);
  });

  test('an unattended cloud session gets no note: nobody is there to hand anything to', () => {
    const home = tempDir();
    const sheet = join(home, 'looks.png');
    writeFileSync(sheet, 'a');
    const r = run([sheet], { HOME: home, CLAUDE_CODE_REMOTE: 'true', CLAUDE_CODE_SESSION_ATTENDED: '0' });
    expect(r.status).toBe(0);
    expect(r.stderr).not.toMatch(/Attach/);
  });

  test('a missing file fails before anything is opened', () => {
    const r = run(['/no/such/sheet.png'], { CLAUDE_CODE_SESSION_ATTENDED: '0' });
    expect(r.status).toBe(1);
    expect(r.stderr).toMatch(/no file at \/no\/such\/sheet\.png/);
    expect(r.stdout).toBe('');
  });
});
