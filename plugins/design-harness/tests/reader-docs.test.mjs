/**
 * The docs written for people rather than for runs keep the mechanical rules of CLAUDE.md →
 * "Writing docs for people": standard English quotes, no aside between two dashes in
 * mid-sentence, and Mermaid diagrams whose rows share one scale without boxes around them,
 * whose labels never start like a list, and whose marking colour reads on a light page and
 * a dark one. What a test cannot judge (one name per thing, the overview before the detail,
 * a term explained where it first appears) is `/commit` step 5's fresh reader.
 *
 * A new reader-facing doc is added to READER_DOCS.
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { describe, expect, test } from 'vitest';

import { PLUGIN_ROOT } from './helpers.mjs';
import { mermaidBlocks } from './render-mermaid.mjs';

const REPO_ROOT = join(PLUGIN_ROOT, '..', '..');

/** The reader-facing docs, relative to the repository's root. */
export const READER_DOCS = ['README.md', 'plugins/design-harness/docs/how-it-works.md'];

/** Low opening quotes („ ‚): the procedure's house style, never a reader-facing doc's. */
export function lowQuotes(text) {
  return text.split('\n').filter((line) => /[„‚]/.test(line));
}

/** Sentences of running text (no code, no table rows) that hold an aside between two dashes. */
export function dashAsides(text) {
  const prose = text.replace(/^```[\s\S]*?^```/gm, '');
  const found = [];
  for (const para of prose.split(/\n\s*\n/)) {
    if (/^\s*\|/.test(para)) continue;
    for (const sentence of para.replace(/\n/g, ' ').split(/(?<=[.?!])\s+/)) {
      if ((sentence.match(/ — /g) ?? []).length >= 2) found.push(sentence.trim());
    }
  }
  return found;
}

/** WCAG relative luminance of a #rgb or #rrggbb colour. */
export function luminance(hex) {
  let h = hex.replace('#', '');
  if (h.length === 3) h = [...h].map((c) => c + c).join('');
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrast(a, b) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

/** Boxes a left-to-right diagram may chain across before a page shrinks it to fit. */
export const MAX_ACROSS = 6;

/** The most boxes one path of a diagram's links runs through. */
export function longestChain(block) {
  const next = new Map();
  for (const raw of block.split('\n')) {
    const line = raw.replace(/"[^"]*"/g, '""');
    const ids = line
      .split(/\s*(?:\|[^|]*\||<?[-.=~]{2,}>?)\s*/)
      .map((part) => part.trim().match(/^([A-Za-z_][\w-]*)/)?.[1])
      .filter((id) => id && !['flowchart', 'graph', 'classDef', 'class', 'style', 'subgraph', 'end', 'direction'].includes(id));
    if (!/[-.=~]{2,}/.test(line) || /^\s*(classDef|class|style)\b/.test(line)) continue;
    for (let i = 0; i + 1 < ids.length; i++) {
      if (!next.has(ids[i])) next.set(ids[i], new Set());
      next.get(ids[i]).add(ids[i + 1]);
    }
  }
  const memo = new Map();
  const depth = (id, seen = new Set()) => {
    if (memo.has(id)) return memo.get(id);
    if (seen.has(id)) return 0;
    seen.add(id);
    let best = 1;
    for (const n of next.get(id) ?? []) best = Math.max(best, 1 + depth(n, seen));
    seen.delete(id);
    memo.set(id, best);
    return best;
  };
  return Math.max(0, ...[...next.keys()].map((id) => depth(id)));
}

/**
 * What a diagram breaks: a left-to-right chain of more than MAX_ACROSS boxes, a `subgraph` (it boxes its rows in), a label that starts like a
 * list ("1. …", which Mermaid renders as "Unsupported markdown: list"), or a fill that
 * marks something but is too pale to tell from white on a dark page, too dark to tell
 * from a dark page, or carries no text colour that reads on it.
 */
export function diagramProblems(block) {
  const problems = [];
  if (/^\s*flowchart\s+(LR|RL)\b/m.test(block)) {
    const across = longestChain(block);
    if (across > MAX_ACROSS) problems.push(`${across} boxes across: more than ${MAX_ACROSS} get shrunk to fit the page; turn it on its side (flowchart TD)`);
  }
  if (/^\s*subgraph\b/m.test(block)) problems.push('a subgraph: rows to compare go in one diagram, one row each, without boxes');
  for (const m of block.matchAll(/(?:\[\[|\(\[|\[|\(|\{)"\s*(\d+\.\s[^"]*)"/g)) {
    problems.push(`a label that starts like a list: "${m[1]}"`);
  }
  for (const line of block.split('\n')) {
    const style = line.match(/^\s*(?:classDef|style)\s+\S+\s+(.*)$/);
    if (!style) continue;
    const fill = style[1].match(/(?:^|,)\s*fill:\s*(#[0-9a-fA-F]{3,6})\b/);
    if (!fill) continue;
    const lum = luminance(fill[1]);
    if (lum > 0.75) problems.push(`fill ${fill[1]} is too pale to read as a colour on a dark page`);
    if (lum < 0.15) problems.push(`fill ${fill[1]} is too dark to read as a colour on a dark page`);
    const color = style[1].match(/(?:^|,)\s*color:\s*(#[0-9a-fA-F]{3,6})\b/);
    if (!color) problems.push(`fill ${fill[1]} sets no text colour, so a dark theme's light text may land on it`);
    else if (contrast(fill[1], color[1]) < 4.5) problems.push(`text ${color[1]} on ${fill[1]} is below 4.5:1`);
  }
  return problems;
}

describe('the checks catch what they are for', () => {
  test('low quotes', () => {
    expect(lowQuotes('plain "quotes"\nthe house „style"')).toEqual(['the house „style"']);
  });

  test('an aside between two dashes, across a line break, but not in code or a table', () => {
    expect(dashAsides('The look — its type and colours —\nis still open. Fine — once.')).toEqual(['The look — its type and colours — is still open.']);
    expect(dashAsides('```\na — b — c\n```\n\n| a — b — c |')).toEqual([]);
  });

  test('a left-to-right chain too long to fit the page, but not a top-to-bottom one', () => {
    const chain = (dir, n) => `flowchart ${dir}\n  ` + Array.from({ length: n }, (_, i) => `n${i}["Step ${i}"]`).join(' --> ');
    expect(longestChain(chain('LR', 8))).toBe(8);
    expect(diagramProblems(chain('LR', 8))).toEqual([expect.stringMatching(/8 boxes across/)]);
    expect(diagramProblems(chain('LR', 6))).toEqual([]);
    expect(diagramProblems(chain('TD', 8))).toEqual([]);
    expect(longestChain('flowchart LR\n  a -- "a label" --> b\n  b -->|yes| c\n  c -. "back" .-> d\n  L ~~~ a')).toBe(5);
  });

  test('a subgraph, a list-like label, a pale fill, a fill without text colour', () => {
    expect(diagramProblems('flowchart TB\n  subgraph x["Row"]\n  end')).toHaveLength(1);
    expect(diagramProblems('flowchart LR\n  m["1. Check the machine"] --> k(["2. Keys"])')).toHaveLength(2);
    expect(diagramProblems('flowchart LR\n  m["3 · Diagnose"]')).toEqual([]);
    expect(diagramProblems('  classDef you fill:#fde9eb,stroke:#d93a4a,color:#111')).toEqual([expect.stringMatching(/too pale/)]);
    expect(diagramProblems('  classDef you fill:#f48fb1,stroke:#ad1457')).toEqual([expect.stringMatching(/no text colour/)]);
    expect(diagramProblems('  classDef you fill:#f48fb1,stroke:#ad1457,stroke-width:2px,color:#111')).toEqual([]);
    expect(diagramProblems('  classDef label fill:none,stroke:none,font-weight:bold')).toEqual([]);
  });
});

describe.each(READER_DOCS)('%s', (doc) => {
  const text = readFileSync(join(REPO_ROOT, doc), 'utf8');

  test('uses standard English quotes', () => {
    expect(lowQuotes(text)).toEqual([]);
  });

  test('puts no aside between two dashes in mid-sentence', () => {
    expect(dashAsides(text)).toEqual([]);
  });

  test("keeps its diagrams' rules", () => {
    const problems = mermaidBlocks(text).flatMap((block, i) => diagramProblems(block).map((p) => `diagram ${i + 1}: ${p}`));
    expect(problems).toEqual([]);
  });
});
