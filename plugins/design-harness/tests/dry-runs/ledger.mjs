#!/usr/bin/env node
/**
 * The dry runs' ledger: which sets a change walks, and which passed on what text.
 *
 *   node tests/dry-runs/ledger.mjs status [--json]
 *   node tests/dry-runs/ledger.mjs pass <set> <stamp>
 *   node tests/dry-runs/ledger.mjs reconcile
 *   node tests/dry-runs/ledger.mjs reads <file>...
 *   node tests/dry-runs/ledger.mjs lanes <items.json> [--json]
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
 * `reconcile` settles a conflict on the ledger, where a rebase or merge stopped on it
 * once every other conflict is resolved: for each set it keeps the side whose stamp is
 * the set's reading now, so a set either side walked on this very text stays passed and
 * every other set is named by `status` to walk. It writes the ledger; the caller stages it.
 *
 * `reads` names, for each file (absolute, or relative to the repository or the plugin
 * root, existing or not yet), the sets whose reading holds it: the sets a change to it
 * walks.
 *
 * `lanes` sorts the items `/implement` builds into lanes, by the rules of `lanes()` below:
 * which items share a lane, which lane the session builds and which agents build, and the
 * order they land in. `items.json` is a list of `{ id, slug, files, after }`.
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
const LEDGER_FILE = 'tests/dry-runs/passed.json';
const LEDGER = join(PLUGIN_ROOT, LEDGER_FILE);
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

/** A path as the sets name it: relative to the plugin root, from an absolute, repository-relative or plugin-relative path. */
export function pluginPath(root, file) {
  const rel = file.startsWith('/') ? relative(root, file) : file.replace(/^\.\//, '');
  return rel.replace(/^plugins\/design-harness\//, '');
}

/**
 * For each file, the sets whose reading holds it — a file that does not exist yet counts
 * where it would sit in a folder a set reads. A file outside the plugin, or one no set
 * reads, has none: changing it walks nothing. Of `scenarios.md`, every set reads the
 * shared part and each its own runs.
 */
export function readers(root, files, sets = SETS) {
  const read = Object.fromEntries(Object.keys(sets).map((set) => [set, new Set(expand(root, sets[set].reads))]));
  const folders = Object.fromEntries(
    Object.keys(sets).map((set) => [
      set,
      sets[set].reads
        .filter((e) => e.endsWith('/') || (existsSync(join(root, e)) && statSync(join(root, e)).isDirectory()))
        .map((e) => e.replace(/\/?$/, '/')),
    ]),
  );
  return files.map((file) => {
    const rel = pluginPath(root, file);
    const inside = !rel.startsWith('..') && !rel.startsWith('/');
    const by = inside ? Object.keys(sets).filter((set) => read[set].has(rel) || folders[set].some((f) => rel.startsWith(f))) : [];
    return { file: rel, sets: by };
  });
}

/**
 * A session's items sorted into lanes, by fixed rules. Each item is
 * `{ id, slug?, files: [paths], after?: [ids] }` — the files it will change or create
 * (repository-relative), and the items it builds on.
 *
 * - Items that change the same file share a lane; an item goes in the lane of every item
 *   it builds on, after it. Every other item has a lane of its own.
 * - One lane: the session builds it. More: the session builds the lane with the most files
 *   a dry-run set reads (then the most items, then the first), and agents build the rest.
 * - The lanes land one at a time: those that walk no set first, then by the fewest sets
 *   walked, then in the items' order.
 *
 * Returns the lanes in landing order: `{ name, land, builder, items, files, sets }`, where
 * `name` (the worktree's) is the first item's slug, `item-<id>` without one.
 */
export function lanes(root, items, sets = SETS) {
  const ids = items.map((item) => String(item.id));
  if (!ids.length) throw new Error('no items');
  if (new Set(ids).size !== ids.length) throw new Error('two items share an id');
  const byId = new Map(items.map((item) => [String(item.id), item]));
  const parent = new Map(ids.map((id) => [id, id]));
  const find = (id) => {
    while (parent.get(id) !== id) id = parent.get(id);
    return id;
  };
  const merge = (a, b) => parent.set(find(a), find(b));
  const owner = new Map();
  for (const item of items) {
    const id = String(item.id);
    if (!item.files?.length) throw new Error(`item ${id} names no file`);
    for (const dep of (item.after ?? []).map(String)) {
      if (!byId.has(dep)) throw new Error(`item ${id} builds on ${dep}, which is not among the items: hold ${id} back until ${dep} is done`);
      merge(id, dep);
    }
    for (const file of item.files) {
      const key = file.replace(/^\.\//, '');
      if (owner.has(key)) merge(id, owner.get(key));
      else owner.set(key, id);
    }
  }

  const groups = new Map();
  for (const id of ids) groups.set(find(id), [...(groups.get(find(id)) ?? []), id]);

  const ordered = [...groups.values()].map((members) => {
    const done = [];
    const left = [...members];
    while (left.length) {
      const next = left.findIndex((id) => (byId.get(id).after ?? []).map(String).every((dep) => done.includes(dep)));
      if (next < 0) throw new Error(`items ${left.join(', ')} build on each other in a circle`);
      done.push(...left.splice(next, 1));
    }
    return done;
  });

  const taken = new Set();
  const result = ordered.map((members) => {
    const files = [...new Set(members.flatMap((id) => byId.get(id).files.map((f) => f.replace(/^\.\//, ''))))];
    const read = readers(root, files, sets);
    const first = byId.get(members[0]);
    let name = String(first.slug ?? `item-${first.id}`).toLowerCase().replace(/[^a-z0-9.]+/g, '-').replace(/^-+|-+$/g, '') || `item-${first.id}`;
    for (let n = 2; taken.has(name); n++) name = `${name.replace(/-\d+$/, '')}-${n}`;
    taken.add(name);
    return {
      name,
      items: members,
      files,
      sets: [...new Set(read.flatMap((r) => r.sets))].sort(),
      procedureFiles: read.filter((r) => r.sets.length).length,
      firstIndex: Math.min(...members.map((id) => ids.indexOf(id))),
    };
  });

  const session = [...result].sort(
    (a, b) => b.procedureFiles - a.procedureFiles || b.items.length - a.items.length || a.firstIndex - b.firstIndex,
  )[0];
  return result
    .sort((a, b) => (a.sets.length > 0) - (b.sets.length > 0) || a.sets.length - b.sets.length || a.firstIndex - b.firstIndex)
    .map(({ procedureFiles, firstIndex, ...lane }, i) => ({
      ...lane,
      land: i + 1,
      builder: lane.name === session.name ? 'session' : 'agent',
    }));
}

/**
 * The ledger after two branches' ledgers meet (a rebase or merge stopped on
 * `passed.json`): for each set, the entry whose stamp is the set's reading now; where
 * neither is, the latest walked, which `status` then names to walk, with the files
 * changed since it.
 */
export function reconcile(root, versions, sets = SETS) {
  const merged = {};
  for (const set of Object.keys(sets)) {
    const entries = versions.map((v) => v[set]).filter(Boolean);
    if (!entries.length) continue;
    const { stamp } = reading(root, set, sets);
    const latest = [...entries].sort((a, b) => (a.walked < b.walked ? 1 : a.walked > b.walked ? -1 : 0))[0];
    merged[set] = entries.find((e) => e.stamp === stamp) ?? latest;
  }
  return merged;
}

const git = (root, args) =>
  execFileSync('git', args, { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });

/** The two sides of a conflict on the ledger, from the index (stages 2 and 3); none where it is not in conflict. */
export function conflictSides(root, file = LEDGER_FILE) {
  const sides = [];
  for (const stage of ['2', '3']) {
    try {
      sides.push(JSON.parse(git(root, ['show', `:${stage}:./${file}`])));
    } catch {
      // no such stage: the file is not in conflict on this side
    }
  }
  return sides;
}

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
  const [command, ...rest] = argv;
  if (command === 'reads' && rest.length) {
    const found = readers(PLUGIN_ROOT, rest.map((f) => (f.startsWith('/') ? f : resolve(process.cwd(), f))));
    for (const [i, { file, sets }] of found.entries()) {
      const shown = file.startsWith('..') ? rest[i] : file;
      const note = file === SCENARIOS && sets.length ? " (the shared part: every set; a set's own runs: that set)" : '';
      console.log(`${shown}: ${sets.length ? `sets ${sets.join(', ')}${note}` : 'no set — walks nothing'}`);
    }
    const all = [...new Set(found.flatMap((f) => f.sets))].sort();
    console.log(all.length ? `walks: ${all.join(', ')}` : 'walks: none');
    return 0;
  }
  if (command === 'lanes' && rest.length >= 1) {
    const file = rest.find((a) => a !== '--json');
    const result = lanes(PLUGIN_ROOT, JSON.parse(readFileSync(resolve(process.cwd(), file), 'utf8')));
    if (rest.includes('--json')) {
      console.log(JSON.stringify(result, null, 2));
      return 0;
    }
    for (const lane of result) {
      console.log(
        `land ${lane.land}: ${lane.name} — built by ${lane.builder === 'session' ? 'this session' : 'an agent'} — items ${lane.items.join(', ')} — walks ${lane.sets.length ? `sets ${lane.sets.join(', ')}` : 'nothing'}`,
      );
    }
    return 0;
  }
  if (command === 'reconcile' && rest.length === 0) {
    const sides = conflictSides(PLUGIN_ROOT);
    if (sides.length < 2) {
      console.log(`${LEDGER_FILE} is not in conflict: nothing to reconcile`);
      return 0;
    }
    const merged = reconcile(PLUGIN_ROOT, sides);
    writeFileSync(LEDGER, `${JSON.stringify(merged, null, 2)}\n`);
    console.log(`${LEDGER_FILE} reconciled: stage it, then run status for the sets to walk`);
    return 0;
  }
  const ledger = existsSync(LEDGER) ? JSON.parse(readFileSync(LEDGER, 'utf8')) : {};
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
  console.error('usage: node tests/dry-runs/ledger.mjs status [--json] | pass <set> <stamp> | reconcile | reads <file>... | lanes <items.json> [--json]');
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
