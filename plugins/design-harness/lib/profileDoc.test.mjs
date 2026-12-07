/**
 * docs/profile.md documents every key of the profile's schema (CLAUDE.md → „A profile
 * key is added in three places"). Each key path is a heading of the doc, in backticks,
 * with `<s>` for a surface's name and `<mode>` for an extra copy mode; an object key is
 * documented by its own heading or by those of its keys. A record's heading in
 * „Records" may name it by its file (`siteRules`).
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { describe, expect, test } from 'vitest';

import { loadSchema, PLUGIN_ROOT } from './config.mjs';
import { deref } from './schemaCheck.mjs';

/** Every key path of the schema: `language`, `product.facts.codePaths`, `surfaces.<s>.devServer.env`, … */
export function schemaKeyPaths(schema) {
  const out = [];
  const walk = (node, path) => {
    const s = deref(node, schema);
    const branch = s.anyOf ? s.anyOf.map((b) => deref(b, schema)).find((b) => b.properties || b.additionalProperties) : s;
    if (!branch) return;
    for (const [key, child] of Object.entries(branch.properties ?? {})) {
      const p = path ? `${path}.${key}` : key;
      out.push(p);
      walk(child, p);
    }
    const extra = branch.additionalProperties;
    const extraIsObject = (e) => {
      const d = deref(e, schema);
      return Boolean(d.properties || d.anyOf?.some((b) => deref(b, schema).properties));
    };
    if (extra && typeof extra === 'object' && extraIsObject(extra)) {
      const name = path === 'surfaces' ? '<s>' : path === 'copy.modes' ? '<mode>' : '<name>';
      const p = `${path}.${name}`;
      out.push(p);
      walk(extra, p);
    }
  };
  walk(schema, '');
  return out;
}

const doc = readFileSync(join(PLUGIN_ROOT, 'docs', 'profile.md'), 'utf8');
const headingKeys = doc
  .split('\n')
  .filter((l) => /^#{2,4} /.test(l))
  .flatMap((l) => [...l.matchAll(/`([^`]+)`/g)].map((m) => m[1]));

describe('docs/profile.md', () => {
  const paths = schemaKeyPaths(loadSchema());

  test('the walk finds the keys of every level', () => {
    expect(paths).toEqual(
      expect.arrayContaining(['language', 'product.facts.countsCommand', 'surfaces.<s>.devServer.urlCommand', 'copy.modes.<mode>.rulesFile', 'hooks.settle']),
    );
  });

  test('every key of the schema has a heading', () => {
    const missing = paths.filter((p) => !headingKeys.some((k) => k === p || k.startsWith(`${p}.`) || k.startsWith(`${p} `)));
    expect(missing).toEqual([]);
  });

  test('every heading names a key the schema has (or a record)', () => {
    const keyLike = headingKeys.filter((k) => /^[a-z$][A-Za-z0-9]*(\.(<[a-z]+>|[A-Za-z0-9]+))*$/.test(k) && !/\.md$/.test(k));
    const unknown = keyLike.filter((k) => !paths.includes(k) && !['siteRules'].includes(k));
    expect(unknown).toEqual([]);
  });
});
