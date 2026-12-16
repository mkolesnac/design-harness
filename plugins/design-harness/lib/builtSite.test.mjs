import { mkdirSync, utimesSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

import { afterAll, describe, expect, test } from 'vitest';

import { cleanup, tempDir } from '../tests/helpers.mjs';
import { builtFolder, changedSince } from './builtSite.mjs';

afterAll(cleanup);

/** A site of `{ file: seconds since the epoch }`, with its root. */
function site(files) {
  const root = tempDir();
  for (const [file, at] of Object.entries(files)) {
    mkdirSync(join(root, file, '..'), { recursive: true });
    writeFileSync(join(root, file), 'x');
    utimesSync(join(root, file), at, at);
  }
  return root;
}

describe('builtFolder', () => {
  test('finds the folder that holds the built front page, and none where nothing is built', () => {
    expect(builtFolder(site({ 'src/pages/index.astro': 1 }))).toBeNull();
    const root = site({ 'build/client/index.html': 1 });
    expect(builtFolder(root)).toBe(join(root, 'build', 'client'));
  });
});

describe('changedSince', () => {
  const root = site({ 'dist/index.html': 100, 'dist/late.js': 300, 'src/a.ts': 50, 'src/b.ts': 200, 'PRODUCT.md': 400, 'notes/log.md': 400 });
  const files = ['dist/late.js', 'src/a.ts', 'PRODUCT.md', 'notes/log.md'].map((f) => join(root, f));
  const records = [root, join(root, 'PRODUCT.md'), join(root, 'notes')];

  test('a build newer than its source is current: its own files and the records do not count', () => {
    expect(changedSince(root, join(root, 'dist'), records, files)).toBeNull();
  });
  test('a single file passed over does not count, as the CLAUDE.md a run writes after the build', () => {
    const at = site({ 'dist/index.html': 100, 'CLAUDE.md': 300, 'src/a.ts': 50 });
    const held = [join(at, 'CLAUDE.md'), join(at, 'src/a.ts')];
    expect(changedSince(at, join(at, 'dist'), [], held)).toBe(join(at, 'CLAUDE.md'));
    expect(changedSince(at, join(at, 'dist'), [join(at, 'CLAUDE.md')], held)).toBeNull();
  });
  test('names the source file changed last after the build', () => {
    expect(changedSince(root, join(root, 'dist'), records, [...files, join(root, 'src/b.ts')])).toBe(join(root, 'src/b.ts'));
  });
});
