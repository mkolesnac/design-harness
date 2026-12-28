/**
 * Every cross-reference in the procedure resolves: a passage cited as
 * `` `docs/site/page.md` → 3 → „C" → „The drawn composition's review" `` names a plugin
 * file that exists, and each step of its chain names a section inside the one before.
 *
 * A step is a heading (`## 2b — Inventory` answers `2b`, `## Step 0 — …` answers `0` and
 * „Step 0", `## Two modes` answers „Two modes") or, below a heading, a bold lead-in
 * (`**C. The page's first screens …**` answers „C"); a cited name matches a section's
 * name whole or as its start up to a word's end. Where a name stands twice (a summary
 * `### 3 — Diagnose` and the full `## 3 — Diagnose`), any one that holds the rest of the
 * chain will do. Only references that open with a backticked plugin path are checked: a
 * project's records (`PRODUCT.md` → „Design-run instructions") are the fixture's to
 * keep, and a reference without a file is read in its file's own context.
 *
 * The dry-run walkers also find a broken reference, but only by reading; this test finds
 * it on every commit, so the walk is spent on what the text means.
 */
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

import { describe, expect, test } from 'vitest';

import { PLUGIN_ROOT } from './helpers.mjs';

/** The procedure's text, where its references stand (the vendored skills keep their own). */
const SCANNED = [
  'docs',
  'skills/create-app',
  'skills/create-readme',
  'skills/create-site',
  'skills/improve-app',
  'skills/improve-readme',
  'skills/improve-site',
  'skills/lessons',
    'agents/dry-run-walker.md',
  'agents/homepage-builder.md',
  'tests/dry-runs',
];

/** A path in the plugin's own tree; one that does not exist is a broken reference. */
const PLUGIN_PATH = /^(docs\/(engine|site|ui)\/|docs\/readme\/(core|run|setup)\.md$|docs\/(settings|maintaining)\.md$|skills\/|agents\/|tests\/dry-runs\/)/;

const norm = (s) => s.replace(/\s+/g, ' ').replace(/’/g, "'").trim();

/** A file's headings and bold lead-ins, in order, each with the line it starts on. */
export function outline(text) {
  const lines = text.split('\n');
  const items = [];
  let fence = false;
  lines.forEach((line, i) => {
    if (/^\s*```/.test(line)) fence = !fence;
    const m = !fence && line.match(/^(#{1,6})\s+(.*)$/);
    if (m) items.push({ heading: true, level: m[1].length, text: norm(m[2]), line: i });
  });
  const starts = [];
  let at = 0;
  for (const line of lines) {
    starts.push(at);
    at += line.length + 1;
  }
  const lineOf = (index) => {
    let lo = 0;
    let hi = starts.length - 1;
    while (lo < hi) {
      const mid = (lo + hi + 1) >> 1;
      if (starts[mid] <= index) lo = mid;
      else hi = mid - 1;
    }
    return lo;
  };
  for (const b of text.matchAll(/\*\*([^*]+?)\*\*/g)) {
    items.push({ heading: false, text: norm(b[1]), line: lineOf(b.index) });
  }
  items.sort((a, b) => a.line - b.line);
  return { items, lines: lines.length };
}

/** Whether a section named `name` answers the cited `cited`. */
export function answers(name, cited) {
  if (name === cited) return true;
  for (const n of [name, name.replace(/^Step /, '')]) {
    if (n.startsWith(cited) && !/[\p{L}\p{N}]/u.test(n[cited.length])) return true;
  }
  return false;
}

/**
 * The first step of `chain` that `text` has no section for, or null when the whole
 * chain resolves.
 */
export function unresolved(text, chain) {
  const { items, lines } = outline(text);
  let missing = chain[0];
  const walk = (i, from, to, level) => {
    if (i === chain.length) return true;
    const found = items.filter(
      (it) => it.line > from && it.line < to && answers(it.text, chain[i]) && (!it.heading || it.level > level),
    );
    if (!found.length) missing = chain[i];
    return found.some((it) => {
      if (!it.heading) return walk(i + 1, it.line - 1, to, level);
      const next = items.find((n) => n.heading && n.line > it.line && n.level <= it.level);
      return walk(i + 1, it.line, next ? next.line : lines, it.level);
    });
  };
  return walk(0, -1, lines, 0) ? null : missing;
}

/**
 * A quoted name at `at` (its „), read to its matching ": a name may quote another
 * („What „Built so far" holds"). Returns the name and the index after it, or null.
 */
function quoted(text, at) {
  let depth = 0;
  for (let i = at; i < text.length; i++) {
    if (text[i] === '„') depth++;
    else if (text[i] === '"' && --depth === 0) return { name: text.slice(at + 1, i), end: i + 1 };
  }
  return null;
}

/** Every `` `file.md` → … `` reference in `text`: its file and its chain of names. */
export function references(text) {
  const flat = text.replace(/\n[ \t]*/g, ' ');
  const found = [];
  for (const m of flat.matchAll(/`([A-Za-z0-9/._-]+\.md)`/g)) {
    const chain = [];
    let at = m.index + m[0].length;
    for (;;) {
      const arrow = flat.slice(at).match(/^\s+→\s+/);
      if (!arrow) break;
      const next = at + arrow[0].length;
      const number = flat.slice(next).match(/^[0-9][0-9a-z]*/);
      const name = number ? null : flat[next] === '„' && quoted(flat, next);
      if (number) {
        chain.push(number[0]);
        at = next + number[0].length;
      } else if (name) {
        chain.push(norm(name.name));
        at = name.end;
      } else break;
    }
    if (chain.length) found.push({ file: m[1], chain, cited: norm(flat.slice(m.index, at)) });
  }
  return found;
}

function markdownFiles(path) {
  if (statSync(path).isDirectory()) return readdirSync(path).flatMap((n) => markdownFiles(join(path, n)));
  return path.endsWith('.md') ? [path] : [];
}

describe('resolving a reference', () => {
  const doc = [
    '# A doc',
    '## Two modes',
    'x',
    '## What the site adds',
    '### 3 — Diagnose',
    'A summary.',
    '## 3 — Diagnose',
    '- **Assessment A.** Something.',
    '  **C. The page\'s first screens, in the picked language.** Once both are',
    '  - **The drawn composition\'s',
    '    review** wraps.',
    '## Step 4 — Build',
    '```',
    '## Not a heading',
    '```',
  ].join('\n');

  test('a heading answers its number, its name, or its start up to a word', () => {
    expect(unresolved(doc, ['Two modes'])).toBe(null);
    expect(unresolved(doc, ['4'])).toBe(null);
    expect(unresolved(doc, ['Step 4'])).toBe(null);
    expect(unresolved(doc, ['Two mode'])).toBe('Two mode');
  });

  test('a bold lead-in answers below its heading, wrapped or not; a later one is tried where the first fails', () => {
    expect(unresolved(doc, ['3', 'C'])).toBe(null);
    expect(unresolved(doc, ['3', 'C', "The drawn composition's review"])).toBe(null);
    expect(unresolved(doc, ['3', 'Assessment A'])).toBe(null);
    expect(unresolved(doc, ['4', 'C'])).toBe('C');
  });

  test('a heading in a code block is not one', () => {
    expect(unresolved(doc, ['Not a heading'])).toBe('Not a heading');
  });

  test('references are found across line breaks, with every step of their chain', () => {
    const text = 'see (`docs/site/page.md` → 3 → „C\"\n  → „The drawn") and `docs/ui/run.md` → „The scope".';
    expect(references(text).map((r) => r.chain)).toEqual([['3', 'C', 'The drawn'], ['The scope']]);
  });

  test('a name that quotes another is read whole', () => {
    const text = '(`docs/site/records.md` → „What „Built so far" holds"; `docs/site/improve.md` → „The owner\'s „one changed version"" → 2)';
    expect(references(text).map((r) => r.chain)).toEqual([
      ['What „Built so far" holds'],
      ["The owner's „one changed version\"", '2'],
    ]);
    const doc = '# Records\n## What „Built so far" holds\nx\n## What „Pages" holds';
    expect(unresolved(doc, ['What „Built so far" holds'])).toBe(null);
    expect(unresolved(doc, ['What „Built since" holds'])).toBe('What „Built since" holds');
  });
});

describe('the procedure’s references', () => {
  const sources = SCANNED.flatMap((p) => markdownFiles(join(PLUGIN_ROOT, p)));
  const cache = new Map();
  const read = (file) => {
    if (!cache.has(file)) cache.set(file, readFileSync(file, 'utf8'));
    return cache.get(file);
  };

  test('every reference to a plugin file names a section that file has', () => {
    const broken = [];
    let checked = 0;
    for (const source of sources) {
      for (const ref of references(read(source))) {
        const target = join(PLUGIN_ROOT, ref.file);
        const where = relative(PLUGIN_ROOT, source);
        if (!existsSync(target)) {
          if (PLUGIN_PATH.test(ref.file)) broken.push(`${where}: ${ref.cited} — no such file`);
          continue;
        }
        checked++;
        const missing = unresolved(read(target), ref.chain);
        if (missing) broken.push(`${where}: ${ref.cited} — no „${missing}"`);
      }
    }
    expect(checked).toBeGreaterThan(100);
    expect([...new Set(broken)]).toEqual([]);
  });
});
