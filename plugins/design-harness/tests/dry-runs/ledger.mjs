#!/usr/bin/env node
/**
 * The dry runs' ledger: which sets a change walks, and which passed on what text.
 *
 *   node tests/dry-runs/ledger.mjs status [--json]
 *   node tests/dry-runs/ledger.mjs pass <set> <stamp>
 *
 * `status` prints, for each set, `passed` where every file it reads
 * (`tests/dry-runs/sets.mjs`) is as it was when the set last passed, or `walk` with the
 * files changed since, and the set's stamp: the hash of its reading now. Started from
 * the plugin root or the repository's; it reads the working tree, as the walkers do,
 * and names the set's files whose working copy differs from the staged one (what the
 * walker reads is then not what the commit holds).
 *
 * `pass` records a set as passed, once its walker reports every run passing, with the
 * stamp `status` gave when the walker started: where the set's reading changed since —
 * a fix made while it walked — it refuses (exit 1) and the set is walked again.
 *
 * The ledger is `tests/dry-runs/passed.json`, committed with the change it checked.
 */
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import { SCENARIOS, SETS } from './sets.mjs';

export const PLUGIN_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const LEDGER = join(PLUGIN_ROOT, 'tests', 'dry-runs', 'passed.json');
const SKIPPED = new Set(['.DS_Store', 'node_modules']);

const hash = (data) => createHash('sha256').update(data).digest('hex');

/** `scenarios.md` as a set's walker reads it: the shared part, then the set's own runs. */
export function scenariosFor(text, set) {
  const first = text.search(/^## Set 1 /m);
  if (first < 0) throw new Error(`${SCENARIOS} has no „## Set 1" heading`);
  const own = text.match(new RegExp(`^## Set ${set} [\\s\\S]*?(?=^## Set \\d|(?![\\s\\S]))`, 'm'));
  if (!own) throw new Error(`${SCENARIOS} has no „## Set ${set}" heading`);
  return text.slice(0, first) + own[0];
}

/** Every file a list's entries stand for, relative to `root`, sorted. */
export function expand(root, entries) {
  const files = new Set();
  const add = (rel) => {
    const abs = join(root, rel);
    if (!existsSync(abs)) throw new Error(`a set reads ${rel}, which does not exist`);
    if (!statSync(abs).isDirectory()) return files.add(rel);
    for (const name of readdirSync(abs)) if (!SKIPPED.has(name)) add(join(rel, name));
  };
  for (const entry of entries) add(entry.replace(/\/$/, ''));
  return [...files].sort();
}

/** A set's reading as { file: hash }, and its stamp: one hash over all of it. */
export function reading(root, set, sets = SETS) {
  const files = {};
  for (const rel of expand(root, sets[set].reads)) {
    const data = readFileSync(join(root, rel));
    files[rel] = hash(rel === SCENARIOS ? scenariosFor(data.toString('utf8'), set) : data).slice(0, 16);
  }
  const stamp = hash(Object.entries(files).map(([f, h]) => `${f} ${h}\n`).join('')).slice(0, 16);
  return { files, stamp };
}

/** Each set's state against the ledger: `walk` or `passed`, the files changed since, its stamp. */
export function status(root, ledger, sets = SETS) {
  return Object.keys(sets).map((set) => {
    const { files, stamp } = reading(root, set, sets);
    const last = ledger[set];
    if (!last) return { set, name: sets[set].name, state: 'walk', stamp, changed: null, files };
    const changed = [...new Set([...Object.keys(files), ...Object.keys(last.files)])]
      .filter((f) => files[f] !== last.files[f])
      .sort();
    const state = last.stamp === stamp ? 'passed' : 'walk';
    return { set, name: sets[set].name, state, stamp, changed, files, walked: last.walked };
  });
}

/** The ledger with `set` recorded as passed on `stamp`; throws where its reading changed since. */
export function pass(root, ledger, set, stamp, today, sets = SETS) {
  if (!sets[set]) throw new Error(`no set ${set}: the sets are ${Object.keys(sets).join(', ')}`);
  const now = reading(root, set, sets);
  if (now.stamp !== stamp) {
    throw new Error(`set ${set}'s reading changed since its walk started (stamp ${stamp}, now ${now.stamp}): walk it again`);
  }
  return { ...ledger, [set]: { walked: today, stamp, files: now.files } };
}

const git = (root, args) =>
  execFileSync('git', args, { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });

/**
 * The files of a set's reading whose working copy differs from the staged one, as the
 * set reads them: of `scenarios.md`, only the shared part and the set's own runs, so
 * an unstaged edit to another set's runs is not named. Outside a repository, none.
 */
export function unstaged(root, set, files) {
  let changed;
  try {
    changed = git(root, ['diff', '--name-only', '--relative', '--', ...files]).split('\n').filter(Boolean);
  } catch {
    return [];
  }
  return changed.filter((file) => {
    if (file !== SCENARIOS) return true;
    const staged = git(root, ['show', `:./${file}`]);
    const working = readFileSync(join(root, file), 'utf8');
    return scenariosFor(staged, set) !== scenariosFor(working, set);
  });
}

function main(argv) {
  const ledger = existsSync(LEDGER) ? JSON.parse(readFileSync(LEDGER, 'utf8')) : {};
  const [command, ...rest] = argv;
  if (command === 'status') {
    const sets = status(PLUGIN_ROOT, ledger);
    for (const s of sets) s.unstaged = unstaged(PLUGIN_ROOT, s.set, Object.keys(s.files));
    if (rest.includes('--json')) {
      console.log(JSON.stringify(sets.map(({ files, ...s }) => s), null, 2));
      return 0;
    }
    for (const s of sets) {
      const why = s.state === 'passed' ? `passed ${s.walked}, unchanged since` : s.changed ? `changed: ${s.changed.join(', ')}` : 'never walked';
      console.log(`set ${s.set} (${s.name}): ${s.state} — stamp ${s.stamp} — ${why}`);
      if (s.unstaged.length) console.log(`  not staged, walked as in the working tree: ${s.unstaged.join(', ')}`);
    }
    const walk = sets.filter((s) => s.state === 'walk').map((s) => s.set);
    console.log(walk.length ? `walk: ${walk.join(', ')}` : 'walk: none');
    return 0;
  }
  if (command === 'pass' && rest.length === 2) {
    const [set, stamp] = rest;
    const today = new Date().toISOString().slice(0, 10);
    writeFileSync(LEDGER, `${JSON.stringify(pass(PLUGIN_ROOT, ledger, set, stamp, today), null, 2)}\n`);
    console.log(`set ${set} passed on stamp ${stamp}: recorded in ${relative(process.cwd(), LEDGER)}`);
    return 0;
  }
  console.error('usage: node tests/dry-runs/ledger.mjs status [--json] | pass <set> <stamp>');
  return 2;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    process.exitCode = main(process.argv.slice(2));
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
