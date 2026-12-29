import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, test } from 'vitest';

import { docReads, listDocs, READ_CHARS } from './docs.mjs';

const PLUGIN_ROOT = dirname(dirname(fileURLToPath(import.meta.url)));

function plugin(files) {
  const root = mkdtempSync(join(tmpdir(), 'dh-docs-'));
  for (const [rel, text] of Object.entries(files)) {
    mkdirSync(dirname(join(root, rel)), { recursive: true });
    writeFileSync(join(root, rel), text);
  }
  return root;
}

describe('docReads', () => {
  test('one call for a doc that fits, in the order named, a doc named twice once, and a skill by its folder', () => {
    const root = plugin({ 'docs/readme/core.md': 'a\nb\n', 'docs/engine/steps.md': 'c\n', 'skills/improve-readme/SKILL.md': 'd\n' });
    expect(docReads(root, ['skills/improve-readme', 'readme/core', 'engine/steps.md', 'docs/readme/core.md', 'skills/improve-readme/SKILL.md'])).toEqual([
      { path: join(root, 'skills/improve-readme/SKILL.md'), offset: 1, limit: 1 },
      { path: join(root, 'docs/readme/core.md'), offset: 1, limit: 2 },
      { path: join(root, 'docs/engine/steps.md'), offset: 1, limit: 1 },
    ]);
    expect(() => docReads(root, ['skills/nope'])).toThrow(/no skill/);
    expect(() => docReads(root, ['../package'])).toThrow(/not a doc name/);
  });

  test('a longer doc is split before a heading near the end of a range, else at the last line that fits', () => {
    const line = 'x'.repeat(9);
    const root = plugin({ 'docs/a.md': [...Array(8).fill(line), '## Next', ...Array(6).fill(line)].join('\n') + '\n', 'docs/b.md': `${Array(15).fill(line).join('\n')}\n` });
    expect(docReads(root, ['a'], { maxChars: 100 }).map((r) => [r.offset, r.limit])).toEqual([[1, 8], [9, 7]]);
    expect(docReads(root, ['b'], { maxChars: 100 }).map((r) => [r.offset, r.limit])).toEqual([[1, 10], [11, 5]]);
  });

  test('every doc of the plugin is covered whole, no line twice, no range over the limit', () => {
    for (const name of listDocs(PLUGIN_ROOT)) {
      const reads = docReads(PLUGIN_ROOT, [name]);
      const lines = readFileSync(reads[0].path, 'utf8').replace(/\n$/, '').split('\n');
      let next = 1;
      for (const r of reads) {
        expect(r.offset, name).toBe(next);
        expect(lines.slice(r.offset - 1, r.offset - 1 + r.limit).join('\n').length, name).toBeLessThanOrEqual(READ_CHARS);
        next += r.limit;
      }
      expect(next, name).toBe(lines.length + 1);
    }
  });
});
