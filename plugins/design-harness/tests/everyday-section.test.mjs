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
const uiCheck = readFileSync(join(PLUGIN_ROOT, 'setup/templates/everyday-ui-check.template.md'), 'utf8').trimEnd();
const readmeTemplate = readFileSync(join(PLUGIN_ROOT, 'setup/templates/readme-everyday.template.md'), 'utf8').trim();

/** The text setup puts in `{{lane}}` for a kind of surface. */
const laneOf = (kind) => readFileSync(join(PLUGIN_ROOT, `setup/templates/everyday-${kind}-lane.template.md`), 'utf8').trimEnd();

const SURFACES = {
  web: {
    folder: 'site',
    improve: 'improve-site',
    kindNoun: 'a marketing site',
    unit: 'page',
    tokens: 'a value the code already defines as a token',
    tokenFile: "the file that defines the code's tokens",
    classRule: "; a new class goes on its role's line in the role index at the head of the stylesheet's component layer",
    lane: laneOf('site'),
    check: '',
  },
  app: {
    folder: 'app',
    improve: 'improve-app',
    kindNoun: 'a product UI',
    unit: 'screen',
    tokens: 'a token of `app/src/tokens.css`',
    tokenFile: '`app/src/tokens.css`',
    classRule: '',
    lane: laneOf('ui'),
    check: `\n${uiCheck}`,
    viewports: '1440 × 900 and 390 × 844',
  },
};

describe("the fixture's everyday sections", () => {
  test.each(Object.entries(SURFACES))('%s: the template, filled', (surface, v) => {
    const values = { ...v, surface, where: `\`${v.folder}/\``, whereStart: `\`${v.folder}/\``, design: `${v.folder}/DESIGN.md`, product: `${v.folder}/PRODUCT.md`, designAbsent: '', stamp: everydayStamp(v.folder === 'site' ? 'site' : 'ui') };
    const fill = (text) => text.replace(/\{\{(\w+)\}\}/g, (_, key) => values[key] ?? `{{${key}}}`);
    // Twice: the app's check holds placeholders of its own.
    const filled = fill(fill(template));
    expect(filled).not.toContain('{{');
    const file = readFileSync(join(FIXTURE_PROFILE, v.folder, 'CLAUDE.md'), 'utf8');
    const section = file.slice(file.indexOf('<!-- design-harness:everyday begin'), file.indexOf('<!-- design-harness:everyday end')) + `<!-- design-harness:everyday end ${surface} -->`;
    expect(section).toBe(filled);
  });

  test('readme: the template, filled', () => {
    const values = { surface: 'readme', readme: 'README.md', product: 'docs/readme/PRODUCT.md', design: 'docs/readme/DESIGN.md', pictures: 'docs/readme/pictures/', stamp: everydayStamp('readme') };
    const filled = readmeTemplate.replace(/\{\{(\w+)\}\}/g, (_, key) => values[key] ?? `{{${key}}}`);
    expect(filled).not.toContain('{{');
    expect(readFileSync(join(FIXTURE_PROFILE, 'CLAUDE.md'), 'utf8')).toContain(filled);
  });
});
