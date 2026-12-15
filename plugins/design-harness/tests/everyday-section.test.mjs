/**
 * The fixture's everyday sections are what `/design-harness:init` would write today: the
 * template filled with the fixture's values, the lanes read from the skill's own text. The
 * dry runs that set a project up (N5, N7) expect init to rewrite these sections with no
 * change, so a template edited without the fixture fails here rather than in a walk.
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { describe, expect, test } from 'vitest';

import { FIXTURE_PROFILE, PLUGIN_ROOT } from './helpers.mjs';

const template = readFileSync(join(PLUGIN_ROOT, 'skills/init/templates/everyday.template.md'), 'utf8').trim();
const uiCheck = readFileSync(join(PLUGIN_ROOT, 'skills/init/templates/everyday-ui-check.template.md'), 'utf8').trimEnd();
const skill = readFileSync(join(PLUGIN_ROOT, 'skills/init/SKILL.md'), 'utf8');

/** The text init puts in `{{lane}}` for a kind of surface, as the skill quotes it. */
export function laneOf(kind) {
  const item = /- `\{\{lane\}\}` — ([\s\S]*?)\n\n/.exec(skill)?.[1].replace(/\s+/g, ' ') ?? '';
  return new RegExp(`on a \`${kind}\` surface: „(.*?)"(?=;|\\.?$)`).exec(item)?.[1];
}

const SURFACES = {
  web: {
    folder: 'site',
    kindNoun: 'a marketing site',
    unit: 'page',
    scopeWord: 'page',
    tokens: 'a value the code already defines as a token',
    tokenFile: "the file that defines the code's tokens",
    classRule: "; a new class goes on its role's line in the role index at the head of the stylesheet's component layer",
    lane: laneOf('site'),
    check: '',
  },
  app: {
    folder: 'app',
    kindNoun: 'a product UI',
    unit: 'screen',
    scopeWord: 'route',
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
    expect(v.lane, 'the lane quoted in skills/init/SKILL.md').toBeTruthy();
    const values = { ...v, surface, where: `\`${v.folder}/\``, whereStart: `\`${v.folder}/\``, design: `${v.folder}/DESIGN.md`, product: `${v.folder}/PRODUCT.md`, designAbsent: '' };
    const fill = (text) => text.replace(/\{\{(\w+)\}\}/g, (_, key) => values[key] ?? `{{${key}}}`);
    // Twice: the app's check holds placeholders of its own.
    const filled = fill(fill(template));
    expect(filled).not.toContain('{{');
    const file = readFileSync(join(FIXTURE_PROFILE, v.folder, 'CLAUDE.md'), 'utf8');
    const section = file.slice(file.indexOf('<!-- design-harness:everyday begin'), file.indexOf('<!-- design-harness:everyday end')) + `<!-- design-harness:everyday end ${surface} -->`;
    expect(section).toBe(filled);
  });
});
