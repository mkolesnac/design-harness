/**
 * docs/settings.md documents every key of the settings file's schema, every record of
 * the layout and every plugin default (CLAUDE.md → „A profile key is added in three
 * places"). A key is a heading in backticks, with `<s>` for a surface's name; a record
 * is a heading that names it in backticks, `(`facts`)`; a default is named in
 * backticks as `defaults.<path>`.
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { describe, expect, test } from 'vitest';

import { loadSchema, PLUGIN_ROOT } from './config.mjs';
import { DEFAULTS, RECORD_PATH_KEYS } from './defaults.mjs';

/** Every key path of the schema: `version`, `surfaces`, `surfaces.<s>.kind`, … (recordPaths' keys are the records). */
export function schemaKeyPaths(schema) {
  const surfaceKeys = Object.keys(schema.$defs.surface.properties);
  return [...Object.keys(schema.properties), ...surfaceKeys.map((k) => `surfaces.<s>.${k}`)];
}

/** Every leaf of the defaults, as `defaults.a.b` (an object of arrays or values counts as one leaf per key). */
export function defaultPaths(value = DEFAULTS, prefix = 'defaults') {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) return [prefix];
  return Object.entries(value).flatMap(([k, v]) => (k === 'viewports' ? Object.keys(v).map((kind) => `${prefix}.viewports.${kind}`) : defaultPaths(v, `${prefix}.${k}`)));
}

const doc = readFileSync(join(PLUGIN_ROOT, 'docs', 'settings.md'), 'utf8');
const headings = doc.split('\n').filter((l) => /^#{2,4} /.test(l));
const headingKeys = headings.flatMap((l) => [...l.matchAll(/`([^`]+)`/g)].map((m) => m[1]));
const backticked = new Set([...doc.matchAll(/`([^`\n]+)`/g)].map((m) => m[1]));

describe('docs/settings.md', () => {
  const paths = schemaKeyPaths(loadSchema());

  test('the walk finds the keys of both levels', () => {
    expect(paths).toEqual(expect.arrayContaining(['version', 'surfaces', 'surfaces.<s>.kind', 'surfaces.<s>.recordPaths', 'surfaces.<s>.signIn']));
    expect(paths).toHaveLength(12);
  });

  test('every key of the schema has a heading', () => {
    expect(paths.filter((p) => !headingKeys.includes(p))).toEqual([]);
  });

  test('every record of the layout, and the audience folder, has a heading naming it', () => {
    expect(RECORD_PATH_KEYS.filter((r) => !headings.some((h) => h.includes(`(\`${r}\`)`)))).toEqual([]);
  });

  test('every plugin default is named', () => {
    const all = defaultPaths();
    expect(all).toEqual(expect.arrayContaining(['defaults.url', 'defaults.viewports.site', 'defaults.craftBar.minCrops', 'defaults.copy.model']));
    expect(all.filter((p) => !backticked.has(p))).toEqual([]);
  });

  test('every key-like heading names a key the schema has', () => {
    const keyLike = headingKeys.filter((k) => /^(version|surfaces)(\.(<s>|[A-Za-z0-9]+))*$/.test(k));
    expect(keyLike.filter((k) => !paths.includes(k))).toEqual([]);
  });
});
