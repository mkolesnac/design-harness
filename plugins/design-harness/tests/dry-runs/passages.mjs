/**
 * The passages a dry run rests on: what the ledger (`ledger.mjs`) keeps per run, so that a
 * change walks again only the runs whose passages it touched, not every run of every set
 * whose files it touched.
 *
 * A walker cites each step as `file → heading` (`agents/dry-run-walker.md` → „Walk each
 * run"), and its brief asks it to list them after its report, in a block marked `cited`:
 *
 *   ```cited
 *   S1 | docs/engine/steps.md → 3 — Diagnose
 *   S1 | docs/site/look.md → 3 → „B. The language"
 *   ```
 *
 * A citation of the procedure's text (`SECTIONED`: the docs, the skills, the setup texts)
 * stands for the `##` section that holds the heading (or the bold label) it names, with the file's opening (all
 * above its first `##`) and its outline (the list of its `##` headings): a section added,
 * removed or renamed in a file a run cites walks the run again. A citation that names no
 * heading the file has stands for the whole file. Every other file is whole: the fixture, the
 * settings, a tool's code.
 *
 * Of `scenarios.md`, a run rests on the shared part (all before „## Set 1"), its set's own
 * text (above the set's first run, and every `###` section of the set that is no run), its
 * own run, and every run of its set its text names; a citation of `scenarios.md` adds nothing to
 * these („Pass criteria" is in the shared part), so an edit to one set's runs walks no other set.
 *
 * A key names one such piece: `<file>` whole, `<file>#(opening)`, `<file>#(outline)`,
 * `<file>#<## heading>`, and `tests/dry-runs/scenarios.md#shared`, `#set-<n>`, `#run-<id>`.
 */
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

export const SCENARIOS = 'tests/dry-runs/scenarios.md';

/** The files cited by heading: the procedure's markdown. Every other file counts whole. */
export const SECTIONED = /^(docs|skills|setup)\/.+\.md$/;

const RUN_ID = /^([A-Z]\d+'?)(?=[\s—–(,:]|$)/;
const hash = (data) => createHash('sha256').update(data).digest('hex').slice(0, 16);

/**
 * A markdown text cut at its `##` headings (none inside a fenced block):
 * `{ opening, sections: [{ title, text }], headings: [{ level, title, section }] }`, where
 * `section` is the index of the `##` section a heading sits in, -1 for the opening. A bold
 * label that opens a line or a list item (`**Enter a worktree** as …`), which the walkers
 * cite as they cite a heading, is among the headings at level 7.
 */
export function sections(text) {
  const lines = text.split('\n');
  const starts = [];
  const headings = [];
  let fence = null;
  lines.forEach((line, i) => {
    const f = line.match(/^\s*(```|~~~)/);
    if (f) {
      fence = fence === null ? f[1] : fence === f[1] ? null : fence;
      return;
    }
    if (fence) return;
    const m = line.match(/^(#{1,6})\s+(.*?)\s*$/);
    const label = !m && line.match(/^\s*(?:[-*]\s+|\d+\.\s+)?\*\*(.+?)\*\*/);
    if (label) headings.push({ level: 7, title: label[1], section: starts.length - 1 });
    if (!m) return;
    const level = m[1].length;
    if (level === 2) starts.push({ title: m[2], start: i });
    if (level >= 2) headings.push({ level, title: m[2], section: starts.length - 1 });
  });
  const titles = new Map();
  const unique = (title) => {
    const n = (titles.get(title) ?? 0) + 1;
    titles.set(title, n);
    return n === 1 ? title : `${title} (${n})`;
  };
  return {
    opening: lines.slice(0, starts[0]?.start ?? lines.length).join('\n'),
    sections: starts.map((s, k) => ({ title: unique(s.title), text: lines.slice(s.start, starts[k + 1]?.start ?? lines.length).join('\n') })),
    headings,
  };
}

/** A heading or a citation's part as compared: no quotes, marks or „Step", one case. */
export function normal(text) {
  return text
    .replace(/[„“”"'‘’`*_]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/[.:,;]+$/, '')
    .replace(/^step\s+/i, '')
    .toLowerCase();
}

const startsWord = (a, b) => a.startsWith(b) && (a.length === b.length || /^[\s—–\-:.,(]/.test(a.slice(b.length)));

/** Whether a citation's part names a heading: the same, or one the start of the other at a word's end. */
export function names(heading, part) {
  const h = normal(heading);
  const p = normal(part);
  return Boolean(p) && (startsWord(h, p) || startsWord(p, h));
}

/**
 * What a citation's part may name, in order: the part, its quoted words („Step 0" item 3),
 * and its leading number or ID (2b item 6, S1 topic 6, 0: no site).
 */
export function candidates(part) {
  const quoted = part.match(/[„“"]([^"“”]+)["“”]/)?.[1];
  const lead = part.replace(/[„“”"`*]/g, '').trim().match(/^(?:step\s+)?(\d+[a-z]?|[A-Z]\d+)(?=[\s:,.—–'’-]|$)/i)?.[1];
  return [...new Set([part, quoted, lead].filter(Boolean))];
}

/** A citation's path as the sets name it: under the plugin root. */
export function citedPath(text) {
  return text.replace(/[`„“”"]/g, '').trim().replace(/^\.\//, '').replace(/^.*?plugins\/design-harness\//, '');
}

/**
 * The keys one citation stands for, against the file's text (null where the file is not
 * there): `{ file, keys, whole }`, `whole` where it named no heading the file has.
 */
export function citationKeys(citation, text) {
  const [first, ...parts] = citation.split(/\s*(?:→|->)\s*/);
  const file = citedPath(first);
  if (file === SCENARIOS) return { file, keys: [], whole: false };
  if (text === null || !SECTIONED.test(file)) return { file, keys: [file], whole: false };
  const cut = sections(text);
  const around = [`${file}#(opening)`, `${file}#(outline)`];
  for (const part of parts.flatMap(candidates)) {
    const top = cut.sections.filter((s) => names(s.title, part));
    if (top.length) return { file, keys: [...around, ...top.map((s) => `${file}#${s.title}`)], whole: false };
    const deeper = [...new Set(cut.headings.filter((h) => h.level > 2 && names(h.title, part)).map((h) => h.section))];
    if (deeper.length) {
      const keys = deeper.map((i) => (i < 0 ? `${file}#(opening)` : `${file}#${cut.sections[i].title}`));
      return { file, keys: [...new Set([...around, ...keys])], whole: false };
    }
  }
  return { file, keys: [file], whole: parts.length > 0 };
}

/** `scenarios.md` in its pieces: `{ shared, 'set-<n>', 'run-<id>' }`, and each set's runs in order. */
export function scenarioParts(text) {
  const parts = {};
  const runs = {};
  const first = text.search(/^## Set 1 /m);
  if (first < 0) throw new Error(`${SCENARIOS} has no „## Set 1" heading`);
  parts.shared = text.slice(0, first);
  for (const m of text.slice(first).matchAll(/^## Set (\d+) [\s\S]*?(?=^## Set \d|(?![\s\S]))/gm)) {
    const set = m[1];
    runs[set] = [];
    const own = [];
    for (const piece of m[0].split(/^(?=### )/m)) {
      const id = piece.startsWith('### ') ? piece.slice(4).match(RUN_ID)?.[1] : null;
      if (id) {
        parts[`run-${id}`] = piece;
        runs[set].push(id);
      } else own.push(piece);
    }
    parts[`set-${set}`] = own.join('');
  }
  return { parts, runs };
}

/** The runs of a set the citations' block names: Map run → [citation], and the lines that are no citation. */
export function parseCited(report) {
  const runs = new Map();
  const bad = [];
  for (const block of report.matchAll(/^```cited[^\n]*\n([\s\S]*?)^```/gm)) {
    for (const line of block[1].split('\n')) {
      if (!line.trim()) continue;
      const m = line.match(/^\s*([^|]+?)\s*\|\s*(.+?)\s*$/);
      const id = m?.[1].match(RUN_ID)?.[1];
      if (!id) {
        bad.push(line.trim());
        continue;
      }
      if (!runs.has(id)) runs.set(id, []);
      runs.get(id).push(...splitCitations(m[2]));
    }
  }
  return { runs, bad };
}

/**
 * The citations on one line: it splits at „;" only where the next piece names a file (an
 * arrow, or a path first), so a heading with a „;" in it stays one citation.
 */
function splitCitations(text) {
  const out = [];
  for (const piece of text.split(/\s*;\s*/).filter(Boolean)) {
    const namesFile = /→|->/.test(piece) || /\/|\.[a-z]+$/i.test(citedPath(piece.split(/\s+/)[0]));
    if (out.length && !namesFile) out[out.length - 1] += `; ${piece}`;
    else out.push(piece);
  }
  return out;
}

/** What a set's run rests on of `scenarios.md`: its set's text, its own run, and the runs of the set it names. */
export function scenarioKeys(scenarios, set, run) {
  const { parts, runs } = scenarios;
  const own = parts[`run-${run}`] ?? '';
  const named = runs[set].filter((other) => other !== run && new RegExp(`(^|[^A-Za-z0-9])${other.replace("'", "\\'")}(?![0-9'])`).test(own));
  return [`${SCENARIOS}#shared`, `${SCENARIOS}#set-${set}`, `${SCENARIOS}#run-${run}`, ...named.map((r) => `${SCENARIOS}#run-${r}`)];
}

/** The hash of each key's piece as the tree has it now; `gone` where the file or the piece is not there. */
export function keyHashes(root, keys) {
  const texts = new Map();
  const text = (file) => {
    if (!texts.has(file)) texts.set(file, existsSync(join(root, file)) ? readFileSync(join(root, file), 'utf8') : null);
    return texts.get(file);
  };
  const cuts = new Map();
  const cut = (file) => {
    if (!cuts.has(file)) cuts.set(file, file === SCENARIOS ? scenarioParts(text(file)) : sections(text(file)));
    return cuts.get(file);
  };
  const out = {};
  for (const key of keys) {
    const at = key.indexOf('#');
    const file = at < 0 ? key : key.slice(0, at);
    const piece = at < 0 ? null : key.slice(at + 1);
    if (text(file) === null) out[key] = 'gone';
    else if (piece === null) out[key] = hash(text(file));
    else if (file === SCENARIOS) out[key] = cut(file).parts[piece] === undefined ? 'gone' : hash(cut(file).parts[piece]);
    else if (piece === '(opening)') out[key] = hash(cut(file).opening);
    else if (piece === '(outline)') out[key] = hash(cut(file).sections.map((s) => s.title).join('\n'));
    else {
      const s = cut(file).sections.find((x) => x.title === piece);
      out[key] = s ? hash(s.text) : 'gone';
    }
  }
  return out;
}

/**
 * The keys each cited run of a set rests on: Map run → [key], with the citations that named
 * no heading their file has (each then stands for the whole file), those that name no file
 * (`unresolved`: a path that is not there, and no file of the set's reading `reads` ends in
 * it, or several do, as `setup.md` would), and the block's lines that are no citation. A
 * path that is not there is taken as the one file of the reading that ends in it: a walker
 * may cite `steps.md` for `docs/engine/steps.md`, and that passage would never move.
 */
export function runKeys(root, set, report, reads = []) {
  const scenarios = scenarioParts(readFileSync(join(root, SCENARIOS), 'utf8'));
  const { runs, bad } = parseCited(report);
  const keys = new Map();
  const whole = [];
  const unresolved = [];
  for (const [run, given] of runs) {
    const all = new Set(scenarios.runs[set]?.includes(run) ? scenarioKeys(scenarios, set, run) : []);
    for (const original of given) {
      const [first, ...rest] = original.split(/\s*(?:→|->)\s*/);
      let file = citedPath(first);
      if (!file || !existsSync(join(root, file))) {
        const found = reads.filter((r) => r === file || r.endsWith(`/${file}`));
        if (!file || found.length !== 1) {
          unresolved.push(`${run} | ${original}`);
          continue;
        }
        file = found[0];
      }
      const citation = [file, ...rest].join(' → ');
      const text = readFileSync(join(root, file), 'utf8');
      const found = citationKeys(citation, text);
      if (found.whole) whole.push(`${run} | ${original}`);
      for (const key of found.keys) if (key) all.add(key);
    }
    keys.set(run, [...all].sort());
  }
  return { keys, runs: scenarios.runs[set] ?? [], whole, unresolved, bad };
}
