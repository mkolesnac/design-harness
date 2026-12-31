#!/usr/bin/env node
/**
 * homepage-lock: holds the text a new site's homepages are made from, so that no change to it goes
 * unnoticed (docs/maintaining.md → „The homepages' text is locked"). `homepage-lock.json` keeps a
 * hash of each passage and how the owner last judged them; `homepage-lock.test.mjs` fails where
 * a passage no longer matches. Line breaks and spaces do not count.
 *
 *   node plugins/design-harness/tests/homepage-lock.mjs status
 *   node plugins/design-harness/tests/homepage-lock.mjs renew --trial <the comparison's folder>
 *   node plugins/design-harness/tests/homepage-lock.mjs renew --owner "<their words>"
 *
 * status: names the passages that changed since the owner last judged them; exit 1 where any did.
 * renew: writes the lock anew, after a comparison (`trial.mjs`) that the change passed, made from the
 * text as it stands now, or on the owner's own words that it lands. Prints the line the lock then
 * holds, which the commit's message carries.
 */
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { commitLine, copyName, verdict } from './trialLib.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
export const LOCK_FILE = join(HERE, 'homepage-lock.json');

/** Each locked passage: a whole file, or the part of one from `from` up to `to`. */
export const PASSAGES = [
  { name: 'docs/site/describe.md' },
  { name: 'docs/site/starts.md' },
  { name: 'docs/site/effects.md' },
  { name: 'agents/page-builder.md' },
  { name: 'docs/site/create.md, its opening', file: 'docs/site/create.md', from: '# Making a new site', to: '## 0 — ' },
  { name: 'docs/site/create.md, 4', file: 'docs/site/create.md', from: '## 4 — ', to: '## 5 — ' },
];

/** The passage's own text, from the whole text of its file. */
export function passageText(text, { name, from, to }) {
  if (!from) return text;
  const start = text.indexOf(from);
  const end = text.indexOf(to, start);
  if (start < 0 || end < 0) throw new Error(`${name}: the file no longer holds the part from „${from}" to „${to}": name its new bounds in PASSAGES`);
  return text.slice(start, end);
}

export const hash = (text) => createHash('sha256').update(text.replace(/\s+/g, ' ').trim()).digest('hex').slice(0, 16);

export const hashes = (root = resolve(HERE, '..')) =>
  Object.fromEntries(PASSAGES.map((p) => [p.name, hash(passageText(readFileSync(join(root, p.file ?? p.name), 'utf8'), p))]));

/** The passages that are not as the lock has it. */
export const changed = (lock, now) => [...new Set([...Object.keys(lock.passages), ...Object.keys(now)])].filter((f) => lock.passages[f] !== now[f]);

/** What the lock holds of the owner's judgement: the line of a comparison passed, or their words. */
export const wordLine = (words = '') => `Landed on the owner's word: „${words.replace(/\s+/g, ' ').trim()}"`;
export const judgedBy = (line = '') => /^Tried as look, .*; passed, because /.test(line) || (line !== wordLine() && /^Landed on the owner's word: „.+"$/.test(line));

/** The line of the comparison in `folder`, where the owner has judged it, the change passed, and it was made from the text that `now` hashes. */
export function trialLine(folder, now) {
  const read = (f) => JSON.parse(readFileSync(join(folder, f), 'utf8'));
  const trial = read('trial.json');
  if (trial.kind !== 'look' || !trial.pick) throw new Error('that is no comparison of homepages the owner has judged (trial.mjs reveal)');
  const key = read('.key.json');
  const v = verdict(trial.intent, trial.pick, key, trial.bar);
  if (!v.pass) throw new Error(`the change failed it: ${v.why}`);
  const since = changed({ passages: hashes(join(folder, copyName('change'))) }, now);
  if (since.length) throw new Error(`the text has changed since it was made: ${since.join('; ')}`);
  return commitLine(trial, key, v);
}

const readLock = () => JSON.parse(readFileSync(LOCK_FILE, 'utf8'));

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [command, flag, given] = process.argv.slice(2);
  try {
    const now = hashes();
    if (command === 'status') {
      const names = changed(readLock(), now);
      console.log(names.length ? `changed since the owner last judged them: ${names.join('; ')}` : 'as the owner last judged them');
      process.exitCode = names.length ? 1 : 0;
    } else if (command === 'renew' && given?.trim() && ['--trial', '--owner'].includes(flag)) {
      const judged = flag === '--trial' ? trialLine(resolve(given), now) : wordLine(given);
      writeFileSync(LOCK_FILE, `${JSON.stringify({ judged, passages: now }, null, 2)}\n`);
      console.log(judged);
    } else {
      throw new Error('usage: homepage-lock.mjs status | renew --trial <the comparison\'s folder> | renew --owner "<their words that it lands>"');
    }
  } catch (e) {
    console.error(`homepage-lock: ${e.message}`);
    process.exitCode = 1;
  }
}
