/**
 * The fixture's everyday sections are what setup would write today: the
 * template filled with the fixture's values and stamped with that text's version. The
 * dry runs that set a project up (N5, N7) expect setup to rewrite these sections with no
 * change, so a template edited without the fixture fails here rather than in a walk.
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { describe, expect, test } from 'vitest';

import { everydayStamp } from '../lib/config.mjs';
import { FIXTURE_PROFILE, PLUGIN_ROOT } from './helpers.mjs';

const template = readFileSync(join(PLUGIN_ROOT, 'setup/templates/everyday.template.md'), 'utf8').trim();
const readmeTemplate = readFileSync(join(PLUGIN_ROOT, 'setup/templates/readme-everyday.template.md'), 'utf8').trim();

const VALUES = {
  surface: 'app',
  where: '`app/`',
  whereStart: '`app/`',
  design: 'app/DESIGN.md',
  designAbsent: '',
  product: 'app/PRODUCT.md',
  tokens: 'a token of `app/src/tokens.css`',
  tokenFile: '`app/src/tokens.css`',
  viewports: '1440 × 900 and 390 × 844',
  stamp: everydayStamp('ui'),
};

describe("the fixture's everyday sections", () => {
  test('app: the template, filled', () => {
    const filled = template.replace(/\{\{(\w+)\}\}/g, (_, key) => VALUES[key] ?? `{{${key}}}`);
    expect(filled).not.toContain('{{');
    expect(readFileSync(join(FIXTURE_PROFILE, 'app', 'CLAUDE.md'), 'utf8')).toContain(filled);
  });

  test('readme: the template, filled', () => {
    const values = { surface: 'readme', readme: 'README.md', product: 'docs/readme/PRODUCT.md', design: 'docs/readme/DESIGN.md', pictures: 'docs/readme/pictures/', stamp: everydayStamp('readme') };
    const filled = readmeTemplate.replace(/\{\{(\w+)\}\}/g, (_, key) => values[key] ?? `{{${key}}}`);
    expect(filled).not.toContain('{{');
    expect(readFileSync(join(FIXTURE_PROFILE, 'CLAUDE.md'), 'utf8')).toContain(filled);
  });
});
