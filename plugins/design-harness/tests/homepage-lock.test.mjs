import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, test } from 'vitest';
import { changed, hash, hashes, judgedBy, LOCK_FILE, passageText, trialLine, wordLine } from './homepage-lock.mjs';
import { PLUGIN_ROOT } from './helpers.mjs';

const lock = JSON.parse(readFileSync(LOCK_FILE, 'utf8'));

describe("the homepages' text is locked", () => {
  test('it stands as the owner last judged it', () => {
    expect(
      changed(lock, hashes()),
      'This text makes the homepages of every new site, and each rule added to it has made them flatter. '
        + 'Never renew the lock to pass this test: put the text back, or have the owner judge the change first '
        + '(docs/maintaining.md → „The homepages\' text is locked").',
    ).toEqual([]);
  });

  test('the lock says how the owner judged it', () => {
    expect(judgedBy(lock.judged)).toBe(true);
  });

  test('a new line break is no change, a new word is, and so is a passage added or gone', () => {
    expect(hash('Make it\nlook  polished.')).toBe(hash('Make it look polished.\n'));
    expect(hash('Make it look polished.')).not.toBe(hash('Make it look calm and polished.'));
    expect(changed({ passages: { a: '1', b: '2' } }, { a: '1', b: '3', c: '4' })).toEqual(['b', 'c']);
    expect(changed({ passages: { a: '1', b: '2' } }, { a: '1' })).toEqual(['b']);
  });

  test('a part of a file is cut at its bounds, and a bound that is gone is an error', () => {
    expect(passageText('x FROM y TO z', { name: 'f', from: 'FROM', to: 'TO' })).toBe('FROM y ');
    expect(() => passageText('x', { name: 'f', from: 'FROM', to: 'TO' })).toThrow(/f: the file no longer holds/);
  });

  test("only a comparison passed or the owner's own words stand in it", () => {
    expect(judgedBy('Tried as look, intent improves, 1 sample per arm against HEAD (abc): the owner picked X blind and called it good enough (X the change, Y the base, Z the plain); passed, because the owner picked the change blind, and called it good enough.')).toBe(true);
    expect(judgedBy(wordLine('Yes,\n"land" it'))).toBe(true);
    expect(judgedBy('Tried as look, intent improves: the owner picked Y; failed, because the owner picked the base blind.')).toBe(false);
    for (const line of [undefined, '', 'a wording change', wordLine(' ')]) expect(judgedBy(line)).toBe(false);
  });

  test('a comparison renews it only where the owner judged it, the change passed, and the text is the one compared', () => {
    const dir = mkdtempSync(join(tmpdir(), 'homepage-lock-'));
    const write = (trial) => writeFileSync(join(dir, 'trial.json'), JSON.stringify({ kind: 'look', intent: 'improves', base: 'HEAD', baseSha: 'abcdef1234567890', samples: [{ n: 1 }], ...trial }));
    writeFileSync(join(dir, '.key.json'), JSON.stringify({ X: 'change', Y: 'plain', Z: 'base' }));
    for (const part of ['docs/site', 'agents']) cpSync(join(PLUGIN_ROOT, part), join(dir, 'plugin-2', part), { recursive: true });
    const now = hashes();
    write({});
    expect(() => trialLine(dir, now)).toThrow(/has judged/);
    write({ pick: 'Y', bar: 'good' });
    expect(() => trialLine(dir, now)).toThrow(/the plain request/);
    write({ pick: 'X', bar: 'good' });
    expect(judgedBy(trialLine(dir, now))).toBe(true);
    expect(() => trialLine(dir, { ...now, 'docs/site/starts.md': 'other' })).toThrow(/changed since it was made: docs\/site\/starts\.md/);
    rmSync(dir, { recursive: true });
  });
});
