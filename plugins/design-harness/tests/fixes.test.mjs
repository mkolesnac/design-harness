/**
 * The builder's fixes (`docs/engine/fixes.md`): step 3 maps a finding to a section of it, so
 * the list step 3 gives and the doc's sections are the same; and a fix the doc marks as the
 * marketing pages' only („Bolder") is never named by the app's or the README's instructions,
 * whose runs must never map a finding to it.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

import { describe, expect, test } from 'vitest';

import { PLUGIN_ROOT } from './helpers.mjs';

const read = (rel) => readFileSync(join(PLUGIN_ROOT, rel), 'utf8');

/** Each `## ` section of the doc: its name and its text. */
function sections(text) {
  return text.split(/^## /m).slice(1).map((part) => {
    const [name, ...body] = part.split('\n');
    return { name: name.trim(), body: body.join('\n') };
  });
}

const FIXES = sections(read('docs/engine/fixes.md'));
const SITE_ONLY = FIXES.filter((f) => /^\s*\*\*Marketing pages only\.\*\*/.test(f.body)).map((f) => f.name);

describe('the fixes', () => {
  test('step 3 maps to exactly the sections the doc has', () => {
    const steps = read('docs/engine/steps.md').replace(/\s+/g, ' ');
    const list = steps.match(/section of `docs\/engine\/fixes\.md`: ([^.]+)\./);
    expect(list, 'steps.md → 3 → „Decide what the change needs" lists the fixes').not.toBeNull();
    const named = list[1].replace(/\([^)]*\)/g, '').replace(/\bor\b/g, ',').split(',').map((s) => s.trim()).filter(Boolean);
    expect(named.sort()).toEqual(FIXES.map((f) => f.name).sort());
  });

  test('Bolder is the marketing pages\' only, and step 3 says so', () => {
    expect(SITE_ONLY).toEqual(['Bolder']);
    expect(read('docs/engine/steps.md').replace(/\s+/g, ' ')).toContain('Bolder (a site\'s only)');
  });

  test('the app\'s and the README\'s instructions name no site-only fix', () => {
    const offenders = [];
    for (const dir of ['docs/ui', 'docs/readme']) {
      for (const file of readdirSync(join(PLUGIN_ROOT, dir)).filter((f) => f.endsWith('.md'))) {
        const text = read(`${dir}/${file}`);
        for (const name of SITE_ONLY) {
          // The fix as a section („Bolder"), as a word in its own capital, or by its old name (`bolder`).
          const named = new RegExp(`„${name}"|\`${name.toLowerCase()}\`|\\b${name}\\b`);
          if (named.test(text)) offenders.push(`${dir}/${file}: ${name}`);
        }
      }
    }
    expect(offenders).toEqual([]);
  });
});
