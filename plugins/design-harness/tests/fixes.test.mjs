/**
 * The builder's fixes (`docs/engine/fixes.md`): step 3 maps a finding to a section of it, so
 * the list step 3 gives and the doc's sections are the same.
 */
import { readFileSync } from 'node:fs';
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

describe('the fixes', () => {
  test('step 3 maps to exactly the sections the doc has', () => {
    const steps = read('docs/engine/steps.md').replace(/\s+/g, ' ');
    const list = steps.match(/section of `docs\/engine\/fixes\.md`: ([^.]+)\./);
    expect(list, 'steps.md → 3 → „Decide what the change needs" lists the fixes').not.toBeNull();
    const named = list[1].replace(/\([^)]*\)/g, '').replace(/\bor\b/g, ',').split(',').map((s) => s.trim()).filter(Boolean);
    expect(named.sort()).toEqual(FIXES.map((f) => f.name).sort());
  });
});
