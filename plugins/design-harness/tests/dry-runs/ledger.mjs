#!/usr/bin/env node
/**
 * The dry runs' ledger: which sets a change walks, and which passed on what text.
 *
 *   node tests/dry-runs/ledger.mjs status [--json]
 *   node tests/dry-runs/ledger.mjs pass <set> <stamp> [--cites <report> | --cites -]
 *   node tests/dry-runs/ledger.mjs reconcile
 *   node tests/dry-runs/ledger.mjs reads <file>...
 *   node tests/dry-runs/ledger.mjs lanes <items.json> [--json]
 *   node tests/dry-runs/ledger.mjs reading <set> --out <dir> [--base <commit>] [--change "<line>"] [--runs <id>,...]
 *   node tests/dry-runs/ledger.mjs walked <set> --tokens <n> --tools <n> [--ms <n>] [--runs <id>,...] --result pass|fail
 *   node tests/dry-runs/ledger.mjs usage [--since <YYYY-MM-DD>] [--json]
 *   node tests/dry-runs/ledger.mjs claim | release
 *
 * `status` prints, for each set, `passed` where every file it reads
 * (`tests/dry-runs/sets.mjs`) is as it was when the set last passed, or `walk` with the
 * files changed since, and the set's stamp: the hash of its reading now. Started from
 * the plugin root or the repository's; it reads the working tree, as the walkers do,
 * and names the set's files whose working copy differs from the staged one (what the
 * walker reads is then not what the commit holds). Where `main` has commits this branch
 * lacks, it says so first: a walk on this text would be walked again after the rebase.
 * Where the set's last pass recorded the passages its runs rest on (`pass --cites`), a set
 * whose files changed walks only the runs that rest on a passage that moved
 * (`passages.mjs`), and is `passed` where none does; every run walks where a file the set
 * reads came or went, a file counted whole changed, or the scenarios' shared part or the
 * set's own text did.
 *
 * `pass` records a set as passed, once its walker reports every run passing, with the
 * stamp `status` gave when the walker started: where the set's reading changed since —
 * a fix made while it walked — it refuses (exit 1) and the set is walked again. With
 * `--cites`, the walker's report (a file, or `-` for stdin) gives the passages each run it
 * walked rests on, from the block marked `cited` below it; the runs it did not walk keep
 * theirs. It refuses where a run `status` named lists no passage of the procedure, or a
 * citation names no file (a bare name stands for the one file of the reading whose path ends in it).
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
 * `reading` writes all a set's walker reads, whole, into numbered parts of at most
 * 150,000 characters in <dir>, each file under its path, `scenarios.md` as the set's
 * walker reads it, and prints the set's stamp and the parts. A walker then reads a set in
 * five to eight calls instead of one per file: every call reads its whole context again.
 * With --base, it adds `change.diff`: what changed in those files since the branch left
 * that commit, the working tree included. Beside them it writes `brief.md`, the walker's
 * whole brief: `agents/dry-run-walker.md` of this tree below its front matter, then the
 * set, the plugin root and those files in order (`--change "<line>"` adds what the change
 * is; `--runs` the runs `status` named, where it named some), and asks for the `cited`
 * block below the report. The session's prompt to the walker only tells it to read that file first, so the
 * session does not write the instructions out, and carry them, once per walk.
 *
 * `walked` logs one walker's walk once it has reported, passing or failing, a resumed one's
 * report too: the set, `pass` or `fail`, the runs it walked (`--runs`, as `reading` was
 * given them; the set's every run without it), and what the `Agent` tool reported the walker
 * cost — its tokens, its tool calls and, with `--ms`, its time — beside the size of the set's
 * reading. The log is `dry-run-walks.jsonl` in the shared git folder, so every worktree's
 * walks land in one log and none is committed. `usage` sums it per set and per day (`--since`
 * from a date on), so what the dry runs cost is measured, not guessed.
 *
 * `claim` takes `main` for one landing: it writes the branch, the time and the session's
 * process into the shared git folder, and exits 3, naming the holder, where another
 * Claude session still running holds it. A claim whose session ended counts for nothing.
 * `release` gives up this session's claim.
 *
 * The ledger is `tests/dry-runs/passed.json`, committed with the change it checked.
 */
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import { processStart, sessionOf } from '../../tools/run/runStore.mjs';
import { keyHashes, runKeys, scenarioParts, SECTIONED } from './passages.mjs';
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

/**
 * Each set's state against the ledger: `walk` or `passed`, the files changed since, its stamp,
 * and, where its last pass recorded the passages its runs rest on (`cites`), the runs to walk
 * (`runs`; null for every run) and the passages that moved (`passages`).
 */
export function status(root, ledger, sets = SETS) {
  return Object.keys(sets).map((set) => {
    const { files, stamp } = reading(root, set, sets);
    const last = ledger[set];
    if (!last) return { set, name: sets[set].name, state: 'walk', stamp, changed: null, files, runs: null, passages: [] };
    const changed = [...new Set([...Object.keys(files), ...Object.keys(last.files)])]
      .filter((f) => files[f] !== last.files[f])
      .sort();
    if (!last.cites) {
      const state = last.stamp === stamp ? 'passed' : 'walk';
      return { set, name: sets[set].name, state, stamp, changed, files, walked: last.walked, runs: null, passages: [] };
    }
    const due = runsDue(root, set, last, files, changed);
    const state = due.runs.length ? 'walk' : 'passed';
    return { set, name: sets[set].name, state, stamp, changed, files, walked: last.walked, runs: due.every ? null : due.runs, passages: due.passages };
  });
}

/**
 * The runs of a set whose passages moved since its last pass (`passages.mjs`): every run where
 * a file the set reads came or went, a file counted whole changed (a fixture, the settings, a
 * tool), or the scenarios' shared part or the set's own text did; else each run that rests on
 * a passage that moved, and each run the set did not hold then.
 */
export function runsDue(root, set, last, files, changed) {
  const { runs } = scenarioParts(readFileSync(join(root, SCENARIOS), 'utf8'));
  const all = runs[set] ?? [];
  const whole = changed.filter((f) => !(f in files) || !(f in last.files) || (f !== SCENARIOS && !SECTIONED.test(f)));
  const now = keyHashes(root, Object.keys(last.cites.sections));
  const moved = Object.keys(now).filter((key) => now[key] !== last.cites.sections[key]).sort();
  const setWide = moved.filter((key) => key === `${SCENARIOS}#shared` || key === `${SCENARIOS}#set-${set}`);
  if (whole.length || setWide.length) return { every: true, runs: all, passages: [...whole, ...setWide] };
  const due = all.filter((run) => !last.cites.runs[run] || last.cites.runs[run].some((key) => moved.includes(key)));
  return { every: due.length === all.length && all.length > 0, runs: due, passages: moved };
}

/**
 * The ledger with `set` recorded as passed on `stamp`; throws where its reading changed since.
 * Given the walker's report (`report`), it also records the passages each run rests on, from
 * its `cited` block (`passages.mjs`): the runs it walked anew, the others as they were. It
 * throws where a run that was to walk lists no passage of the procedure, or where the block
 * names a run the set does not hold.
 */
export function pass(root, ledger, set, stamp, today, sets = SETS, report = null) {
  if (!sets[set]) throw new Error(`no set ${set}: the sets are ${Object.keys(sets).join(', ')}`);
  const now = reading(root, set, sets);
  if (now.stamp !== stamp) {
    throw new Error(`set ${set}'s reading changed since its walk started (stamp ${stamp}, now ${now.stamp}): walk it again`);
  }
  if (report === null) return { ...ledger, [set]: { walked: today, stamp, files: now.files } };
  const cited = runKeys(root, set, report, Object.keys(now.files));
  if (cited.unresolved.length) {
    throw new Error(`the cited block names files that are not there, or a name several files of set ${set}'s reading share: ${cited.unresolved.join(' / ')}: ask the walker for them by their path under the plugin root`);
  }
  if (cited.bad.length) throw new Error(`the cited block holds lines that are no „<run> | <file> → <heading>": ${cited.bad.join(' / ')}`);
  const strange = [...cited.keys.keys()].filter((run) => !cited.runs.includes(run));
  if (strange.length) throw new Error(`the cited block names runs set ${set} does not hold: ${strange.join(', ')}`);
  const [before] = status(root, { [set]: ledger[set] }, { [set]: sets[set] }).filter(Boolean);
  const due = before.state === 'walk' ? (before.runs ?? cited.runs) : [];
  const procedure = (keys) => keys.some((key) => SECTIONED.test(key.split('#')[0]));
  const thin = due.filter((run) => !cited.keys.has(run) || !procedure(cited.keys.get(run)));
  if (thin.length) throw new Error(`runs ${thin.join(', ')} were to walk, and the cited block lists no passage of the procedure for them: ask the walker for them`);
  const runs = {};
  for (const run of cited.runs) {
    runs[run] = cited.keys.get(run) ?? ledger[set]?.cites?.runs[run];
    if (!runs[run]) throw new Error(`run ${run} has no passages recorded and the cited block lists none: walk it`);
  }
  const keys = [...new Set(Object.values(runs).flat())].sort();
  return { ...ledger, [set]: { walked: today, stamp, files: now.files, cites: { sections: keyHashes(root, keys), runs } } };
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

// ---- a set's reading, in parts -------------------------------------------------

/** The most characters a part holds: one Read call takes it whole, with `allow_large`. */
export const PART_CHARS = 150000;

/**
 * Everything a set's walker reads, as `{ parts, files, binary }`: the parts' texts, each
 * file whole under its path (one longer than a part split between lines), and the names
 * of what is no text, which the walker is only told of.
 */
export function readingParts(root, set, { max = PART_CHARS, sets = SETS } = {}) {
  if (!sets[set]) throw new Error(`no set ${set}: the sets are ${Object.keys(sets).join(', ')}`);
  const files = [];
  const binary = [];
  for (const rel of expand(root, sets[set].reads)) {
    const data = readFileSync(join(root, rel));
    if (data.includes(0)) binary.push(rel);
    else files.push({ rel, lines: (rel === SCENARIOS ? scenariosFor(data.toString('utf8'), set) : data.toString('utf8')).replace(/\n$/, '').split('\n') });
  }
  const parts = [''];
  const put = (text) => {
    if (parts.at(-1) && parts.at(-1).length + text.length > max) parts.push('');
    parts[parts.length - 1] += text;
  };
  const note = (rel) => (rel === SCENARIOS ? ` (the shared part and set ${set}'s own runs)` : '');
  put([
    `The whole reading of set ${set}, ${files.length} files:`,
    ...files.map((f) => `- ${f.rel}, ${f.lines.length} lines${note(f.rel)}`),
    ...binary.map((rel) => `- ${rel}: not text, not included`),
    '', '',
  ].join('\n'));
  for (const { rel, lines } of files) {
    for (let from = 0; from < lines.length; ) {
      let to = from;
      let size = 0;
      while (to < lines.length && (to === from || size + lines[to].length + 1 <= max - 200)) size += lines[to++].length + 1;
      const range = from || to < lines.length ? `, lines ${from + 1}–${to} of ${lines.length}` : '';
      put(`===== ${rel}${range} =====\n${lines.slice(from, to).join('\n')}\n\n`);
      from = to;
    }
  }
  return { parts, files: files.map((f) => f.rel), binary };
}

/** The walker's instructions: `agents/dry-run-walker.md` below its front matter. */
export function walkerBody(text) {
  const match = text.match(/^---\n[\s\S]*?\n---\n/);
  return (match ? text.slice(match[0].length) : text).replace(/^\n+/, '').replace(/\n*$/, '\n');
}

/**
 * A walker's whole brief: the walker's instructions as they are in the tree being checked,
 * then the walk — the set, the plugin root, its reading's files in order, and the change.
 */
export function walkerBrief({ body, set, pluginRoot, paths, change = null, runs = null }) {
  const parts = paths.filter((p) => !p.endsWith('change.diff'));
  const diff = paths.find((p) => p.endsWith('change.diff'));
  return [
    body.replace(/\n*$/, ''),
    '',
    '---',
    '',
    '## Your walk',
    '',
    runs?.length
      ? `- **The set:** ${set}, its runs ${runs.join(', ')} alone: the set's other runs rest on no passage that changed since they passed. Your reading is the set's, whole, all the same.`
      : `- **The set:** ${set}`,
    `- **The plugin root:** ${pluginRoot}`,
    '- **Your reading:** these files are your whole reading and the change to it. Read every one in full, one Read call each, with `allow_large: true`, in place of opening the files; open a file only to find a passage again.',
    ...parts.map((p) => `  - ${p}`),
    ...(diff ? [`  - ${diff} (the change under check)`] : []),
    ...(change ? [`- **The change under check:** ${change}`] : []),
    '',
    'Return the report your instructions describe and, below it, the block that follows, and nothing else: no list of improvements.',
    '',
    'Below the report, list for the ledger the passages each run you walked rests on: a fenced block opened with ```cited, one line a passage, `<run> | <file> → <heading>` — the file by its path under the plugin root, the heading as the file writes it (its `##` heading, or a deeper one under it) — each passage its walk cites once, a passed run\'s and a failed run\'s alike. A run is walked again only where a passage it lists changes, so a passage a run followed that the block leaves out is one a later change can break unwalked.',
    '',
  ].join('\n');
}

/** What changed in the set's files since the branch left `base`, the working tree included: no context lines, a new file only named. */
export function readingChange(root, set, base, files) {
  const from = git(root, ['merge-base', base, 'HEAD']).trim();
  const others = files.filter((f) => f !== SCENARIOS);
  const added = git(root, ['diff', '--name-only', '--relative', '--diff-filter=A', from, '--', ...files]).split('\n').filter(Boolean);
  let text = git(root, ['diff', '-U0', '--relative', '--diff-filter=M', from, '--', ...others]);
  if (files.includes(SCENARIOS)) {
    let before = null;
    try {
      before = scenariosFor(git(root, ['show', `${from}:./${SCENARIOS}`]), set).split('\n');
    } catch {
      // the set, or the file, is new: it is in the parts whole
    }
    if (before) {
      const was = new Set(before);
      const now = scenariosFor(readFileSync(join(root, SCENARIOS), 'utf8'), set).split('\n');
      const is = new Set(now);
      const lines = [...before.filter((l) => !is.has(l)).map((l) => `-${l}`), ...now.filter((l) => !was.has(l)).map((l) => `+${l}`)];
      if (lines.length) text += `${SCENARIOS}, the shared part and set ${set}'s own runs (lines taken out, then lines put in):\n${lines.join('\n')}\n`;
    }
  }
  return [...(added.length ? [`New files, whole in the parts: ${added.join(', ')}`, ''] : []), text || 'No file that was there before changed.', ''].join('\n');
}

// ---- one landing at a time -----------------------------------------------------

/** How many commits `main` has that this branch lacks; 0 where there is no `main` or no repository. */
export function behindMain(root) {
  try {
    return Number(git(root, ['rev-list', '--count', 'HEAD..main']).trim());
  } catch {
    return 0;
  }
}

const claimFile = (root) => join(git(root, ['rev-parse', '--path-format=absolute', '--git-common-dir']).trim(), 'dry-run-landing.json');

function readClaim(file) {
  try {
    return JSON.parse(readFileSync(file, 'utf8'));
  } catch {
    return null;
  }
}

const isMine = (claim, me) => (claim.session && claim.session === me.session) || (claim.pid === me.pid && claim.pidStart === me.pidStart);

/** Takes `main` for this session's landing: `{ held: null }`, or `{ held }`, the claim of another session still running. */
export function claim(root, me, now = new Date()) {
  if (!me.pid) throw new Error('claim is for a Claude session: CLAUDE_PID is not set');
  const file = claimFile(root);
  const mine = { branch: git(root, ['rev-parse', '--abbrev-ref', 'HEAD']).trim(), since: now.toISOString(), session: me.session, pid: me.pid, pidStart: me.pidStart };
  const there = readClaim(file);
  if (there && !isMine(there, me)) {
    const start = processStart(there.pid);
    if (start && start === there.pidStart) return { held: there };
  }
  if (existsSync(file)) rmSync(file);
  try {
    writeFileSync(file, `${JSON.stringify(mine, null, 2)}\n`, { flag: 'wx' });
  } catch (error) {
    if (error.code !== 'EEXIST') throw error;
    return { held: readClaim(file) ?? mine };
  }
  return { held: null };
}

/** Gives up this session's claim; false where it holds none. */
export function release(root, me) {
  const file = claimFile(root);
  const there = readClaim(file);
  if (!there || !isMine(there, me)) return false;
  rmSync(file);
  return true;
}

// ---- what each walk cost -------------------------------------------------------

/** The log of every walk, in the shared git folder: every worktree's walks in one place, never committed. */
export const walksFile = (root) => join(git(root, ['rev-parse', '--path-format=absolute', '--git-common-dir']).trim(), 'dry-run-walks.jsonl');

const count = (name, value, optional = false) => {
  if (optional && (value === null || value === undefined)) return null;
  const n = Number(value);
  if (!Number.isInteger(n) || n < 0 || value === '' || value === null) throw new Error(`--${name} takes a whole number, not ${value}`);
  return n;
};

/**
 * One walk's line for the log: the set, whether every run it walked passed, how many runs it
 * walked, what the walker's agent reported it cost (its tokens, its tool calls, its time), and
 * the size of the set's reading in characters. Throws on a set that is not one, or a figure
 * that is no whole number.
 */
export function walkLine({ set, result, runs, tokens, tools, ms = null, chars, branch = null, at }, sets = SETS) {
  if (!sets[set]) throw new Error(`no set ${set}: the sets are ${Object.keys(sets).join(', ')}`);
  if (result !== 'pass' && result !== 'fail') throw new Error(`--result is pass or fail, not ${result}`);
  return { at, branch, set: String(set), result, runs: count('runs', runs), tokens: count('tokens', tokens), tools: count('tools', tools), ms: count('ms', ms, true), chars: count('chars', chars) };
}

/** Appends a walk to the log. */
export function logWalk(root, line) {
  writeFileSync(walksFile(root), `${JSON.stringify(line)}\n`, { flag: 'a' });
}

/** The log's walks, oldest first; none where there is no log. A line that is no JSON is skipped. */
export function readWalks(root) {
  const file = walksFile(root);
  if (!existsSync(file)) return [];
  return readFileSync(file, 'utf8').split('\n').filter(Boolean).flatMap((l) => {
    try {
      return [JSON.parse(l)];
    } catch {
      return [];
    }
  });
}

/**
 * The walks summed: per set (walks, passes, fails, tokens, tool calls, runs, the reading's
 * size at its last walk) and per day (walks, tokens), from `since` (a date, `YYYY-MM-DD`) on.
 */
export function usage(walks, since = null) {
  const kept = walks.filter((w) => !since || w.at.slice(0, 10) >= since);
  const sets = new Map();
  const days = new Map();
  for (const w of kept) {
    const s = sets.get(w.set) ?? { set: w.set, walks: 0, passed: 0, failed: 0, tokens: 0, tools: 0, runs: 0, chars: 0 };
    s.walks += 1;
    s[w.result === 'pass' ? 'passed' : 'failed'] += 1;
    s.tokens += w.tokens;
    s.tools += w.tools;
    s.runs += w.runs;
    s.chars = w.chars;
    sets.set(w.set, s);
    const day = w.at.slice(0, 10);
    const d = days.get(day) ?? { day, walks: 0, tokens: 0 };
    d.walks += 1;
    d.tokens += w.tokens;
    days.set(day, d);
  }
  const bySet = [...sets.values()].sort((a, b) => Number(a.set) - Number(b.set));
  return {
    sets: bySet,
    days: [...days.values()].sort((a, b) => (a.day < b.day ? -1 : 1)),
    total: { walks: kept.length, tokens: kept.reduce((n, w) => n + w.tokens, 0), tools: kept.reduce((n, w) => n + w.tools, 0) },
  };
}

function main(argv) {
  const [command, ...rest] = argv;
  const opt = (name) => (rest.includes(name) ? rest[rest.indexOf(name) + 1] : null);
  if (command === 'walked' && rest.length >= 1) {
    const [set] = rest;
    const { runs: all } = scenarioParts(readFileSync(join(PLUGIN_ROOT, SCENARIOS), 'utf8'));
    const runs = opt('--runs') ? opt('--runs').split(',').filter((r) => r.trim()).length : (all[set] ?? []).length;
    let branch = null;
    try {
      branch = git(PLUGIN_ROOT, ['rev-parse', '--abbrev-ref', 'HEAD']).trim();
    } catch {
      // outside a repository: no branch to name
    }
    const chars = SETS[set] ? readingParts(PLUGIN_ROOT, set).parts.reduce((n, p) => n + p.length, 0) : 0;
    const line = walkLine({ set, result: opt('--result'), runs, tokens: opt('--tokens'), tools: opt('--tools'), ms: opt('--ms'), chars, branch, at: new Date().toISOString() });
    logWalk(PLUGIN_ROOT, line);
    console.log(`set ${set}'s walk logged: ${line.result}, ${line.runs} runs, ${line.tokens} tokens, ${line.tools} tool calls`);
    return 0;
  }
  if (command === 'usage') {
    const summary = usage(readWalks(PLUGIN_ROOT), opt('--since'));
    if (rest.includes('--json')) {
      console.log(JSON.stringify(summary, null, 2));
      return 0;
    }
    if (!summary.total.walks) {
      console.log(`no walk logged${opt('--since') ? ` since ${opt('--since')}` : ''} (${walksFile(PLUGIN_ROOT)})`);
      return 0;
    }
    const n = (x) => Math.round(x).toLocaleString('en');
    for (const s of summary.sets) {
      console.log(
        `set ${s.set} (${SETS[s.set]?.name ?? 'no longer a set'}): ${s.walks} walk${s.walks === 1 ? '' : 's'} (${s.passed} passed, ${s.failed} failed), ${n(s.tokens)} tokens, ${n(s.tokens / s.walks)} a walk, ${n(s.tools / s.walks)} tool calls a walk, ${n(s.runs / s.walks)} runs a walk, a reading of ${n(s.chars)} characters`,
      );
    }
    for (const d of summary.days) console.log(`${d.day}: ${d.walks} walk${d.walks === 1 ? '' : 's'}, ${n(d.tokens)} tokens`);
    console.log(`all: ${summary.total.walks} walks, ${n(summary.total.tokens)} tokens, ${n(summary.total.tools)} tool calls`);
    return 0;
  }
  if (command === 'reading' && rest.length >= 3) {
    const [set] = rest;
    if (!opt('--out')) throw new Error('reading needs --out <dir>');
    const out = resolve(process.cwd(), opt('--out'));
    const { parts, files } = readingParts(PLUGIN_ROOT, set);
    const change = opt('--base') ? readingChange(PLUGIN_ROOT, set, opt('--base'), files) : null;
    mkdirSync(out, { recursive: true });
    for (const name of readdirSync(out)) if (/^part-\d+\.md$|^change\.diff$|^brief\.md$/.test(name)) rmSync(join(out, name));
    const paths = parts.map((_, i) => join(out, `part-${String(i + 1).padStart(2, '0')}.md`));
    paths.forEach((path, i) => writeFileSync(path, parts[i]));
    if (change !== null) {
      paths.push(join(out, 'change.diff'));
      writeFileSync(paths.at(-1), change);
    }
    const body = walkerBody(readFileSync(join(PLUGIN_ROOT, 'agents/dry-run-walker.md'), 'utf8'));
    const brief = join(out, 'brief.md');
    const runs = opt('--runs') ? opt('--runs').split(',').map((r) => r.trim()).filter(Boolean) : null;
    writeFileSync(brief, walkerBrief({ body, set, pluginRoot: PLUGIN_ROOT, paths, change: opt('--change'), runs }));
    console.log(`set ${set} — stamp ${reading(PLUGIN_ROOT, set).stamp} — ${files.length} files in ${parts.length} parts${change === null ? '' : ', then the change'}:`);
    console.log(paths.join('\n'));
    console.log(`the walker's brief: ${brief}`);
    return 0;
  }
  if (command === 'claim' && rest.length === 0) {
    const { held } = claim(PLUGIN_ROOT, sessionOf());
    if (held) {
      console.log(`main is taken: the session ${held.session ?? `of process ${held.pid}`} is landing ${held.branch} since ${held.since}`);
      return 3;
    }
    console.log('main is claimed for this landing: release it once landed, or when this landing is left for later');
    return 0;
  }
  if (command === 'release' && rest.length === 0) {
    console.log(release(PLUGIN_ROOT, sessionOf()) ? 'main is released' : 'this session holds no claim on main');
    return 0;
  }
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
    const behind = behindMain(PLUGIN_ROOT);
    if (behind) console.log(`main has ${behind} commit${behind === 1 ? '' : 's'} this branch lacks: rebase before walking, or the walks are walked again`);
    for (const s of sets) {
      const why =
        s.state === 'passed'
          ? s.changed?.length
            ? `passed ${s.walked}; changed since, in no passage its runs rest on: ${s.changed.join(', ')}`
            : `passed ${s.walked}, unchanged since`
          : s.passages.length
            ? `passages moved: ${s.passages.join(', ')}`
            : s.changed
              ? `changed: ${s.changed.join(', ')}`
              : 'never walked';
      const what = s.state === 'walk' && s.runs ? `walk runs ${s.runs.join(', ')}` : s.state;
      console.log(`set ${s.set} (${s.name}): ${what} — stamp ${s.stamp} — ${why}`);
      if (s.unstaged.length) console.log(`  not staged, walked as in the working tree: ${s.unstaged.join(', ')}`);
    }
    const walk = sets.filter((s) => s.state === 'walk').map((s) => (s.runs ? `${s.set} (${s.runs.join(', ')})` : s.set));
    console.log(walk.length ? `walk: ${walk.join(', ')}` : 'walk: none');
    return 0;
  }
  if (command === 'pass' && (rest.length === 2 || (rest.length === 4 && rest[2] === '--cites'))) {
    const [set, stamp, , from] = rest;
    const today = new Date().toISOString().slice(0, 10);
    const report = from === undefined ? null : readFileSync(from === '-' ? 0 : resolve(process.cwd(), from), 'utf8');
    writeFileSync(LEDGER, `${JSON.stringify(pass(PLUGIN_ROOT, ledger, set, stamp, today, SETS, report), null, 2)}\n`);
    console.log(`set ${set} passed on stamp ${stamp}: recorded in ${relative(process.cwd(), LEDGER)}`);
    if (report !== null) {
      const { keys, whole } = runKeys(PLUGIN_ROOT, set, report, Object.keys(reading(PLUGIN_ROOT, set).files));
      console.log(`the passages of ${keys.size} run${keys.size === 1 ? '' : 's'} recorded`);
      if (whole.length) console.log(`named no heading their file has, so each stands for the whole file:\n  ${whole.join('\n  ')}`);
    }
    return 0;
  }
  console.error('usage: node tests/dry-runs/ledger.mjs status [--json] | pass <set> <stamp> [--cites <report>|-] | reconcile | reads <file>... | lanes <items.json> [--json] | reading <set> --out <dir> [--base <commit>] [--change "<line>"] [--runs <id>,...] | walked <set> --tokens <n> --tools <n> [--ms <n>] [--runs <id>,...] --result pass|fail | usage [--since <date>] [--json] | claim | release');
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
