/**
 * The docs written for people rather than for runs keep the mechanical rules of CLAUDE.md →
 * "Writing docs for people": standard English quotes, no aside between two dashes in
 * mid-sentence, and Mermaid diagrams whose rows share one scale without boxes around them,
 * whose labels never start like a list, and whose marking colour reads on a light page and
 * a dark one; and the rules a README run keeps (every image described, every link and jump
 * link landing, heading levels unskipped). The rules are `design-harness doc-rules`'s, so
 * the repository's docs and a project's README are held to one checker. What a test cannot
 * judge (one name per thing, the overview before the detail, a term explained where it
 * first appears) is `/commit` step 5's fresh reader.
 *
 * A new reader-facing doc is added to READER_DOCS.
 */
import { existsSync, readFileSync, statSync } from 'node:fs';
import { dirname, join } from 'node:path';

import { describe, expect, test } from 'vitest';

import { DEFAULTS } from '../lib/defaults.mjs';
import { dashAsides, diagramProblems, docRules, longestChain, lowQuotes } from '../tools/doc-rules/docRulesLib.mjs';
import { PLUGIN_ROOT } from './helpers.mjs';

const REPO_ROOT = join(PLUGIN_ROOT, '..', '..');

/** The reader-facing docs, relative to the repository's root. */
export const READER_DOCS = ['README.md', 'plugins/design-harness/docs/how-it-works.md'];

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

  test('keeps every rule of doc-rules', () => {
    const findings = docRules(text, {
      language: 'en',
      docDir: dirname(doc) === '.' ? '' : dirname(doc),
      exists: (p) => existsSync(join(REPO_ROOT, p)),
      sizeKB: (p) => statSync(join(REPO_ROOT, p)).size / 1024,
      maxKB: DEFAULTS.readme.maxPictureKB,
    });
    expect(findings.map((f) => `${f.line}: ${f.rule}: ${f.message}`)).toEqual([]);
  });
});
