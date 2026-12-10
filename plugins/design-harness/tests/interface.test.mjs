/**
 * What a project may rely on (`docs/settings.md` → „What a project may rely on") is the
 * plugin as it is: every skill, command and doc it lists exists and nothing exists that
 * it leaves out, each skill's arguments are its `argument-hint`, every step a project's
 * „Design-run instructions" may name opens a step of the engine, and every name the
 * plugin reads in a record is still read.
 *
 * The list is the plugin's interface to consuming projects, which pin a tag and call it
 * from their own commands. A rename or a removal fails here, so it is made on purpose:
 * in a release whose tag's first number moves, with an upgrade note in the README.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

import { describe, expect, test } from 'vitest';

import { BUILTINS } from '../lib/cli.mjs';
import { SETTINGS_VERSION } from '../lib/defaults.mjs';
import { listDocs } from '../lib/docs.mjs';
import { TOOLS } from '../lib/tools.mjs';
import { PLUGIN_ROOT } from './helpers.mjs';

const read = (path) => readFileSync(join(PLUGIN_ROOT, path), 'utf8');

/** The section's text, from its heading to the next `## ` or the end. */
export function interfaceSection(doc) {
  const start = doc.indexOf('\n## What a project may rely on\n');
  if (start < 0) return '';
  const rest = doc.slice(start + 1);
  const next = rest.indexOf('\n## ', 1);
  return next < 0 ? rest : rest.slice(0, next);
}

/** The section's top-level bullets by their bold lead: { 'The skills': '…', … }. */
export function bulletsByLead(section) {
  const out = {};
  for (const chunk of section.split(/\n(?=- \*\*)/).slice(1)) {
    const lead = /^- \*\*([^*]+?)[.,:]?\*\*/.exec(chunk)?.[1];
    if (lead) out[lead.split(",")[0]] = chunk;
  }
  return out;
}

const ticked = (text) => [...text.matchAll(/`([^`\n]+)`/g)].map((m) => m[1]);
const quoted = (text) => [...text.matchAll(/„([^"“”]+?)"/g)].map((m) => m[1]);
const sorted = (xs) => [...new Set(xs)].sort();

const section = interfaceSection(read('docs/settings.md'));
const bullets = bulletsByLead(section);

describe('docs/settings.md → „What a project may rely on"', () => {
  test('has the section and its bullets', () => {
    expect(section).not.toBe('');
    for (const lead of ['The skills', 'What a run gives back', 'The commands', 'The docs', 'The settings file', 'The records', 'The steps a rule of „Design-run instructions" is filed under']) {
      expect(Object.keys(bullets), lead).toContain(lead);
    }
  });

  test('names every skill, and no skill that is gone', () => {
    const named = sorted(ticked(bullets['The skills']).flatMap((t) => /^\/design-harness:([a-z-]+)$/.exec(t)?.[1] ?? []));
    const folders = sorted(readdirSync(join(PLUGIN_ROOT, 'skills'), { withFileTypes: true }).filter((e) => e.isDirectory()).map((e) => e.name));
    expect(named).toEqual(folders);
  });

  test("gives each skill's arguments as its argument-hint", () => {
    const pairs = [...bullets['The skills'].matchAll(/`\/design-harness:([a-z-]+)` `([^`\n]+)`/g)];
    expect(pairs.map((m) => m[1]).sort()).toEqual(['improve', 'init', 'lessons']);
    for (const [, skill, args] of pairs) {
      const hint = /^argument-hint: "(.*)"$/m.exec(read(`skills/${skill}/SKILL.md`))?.[1];
      expect(args, skill).toBe(hint);
    }
  });

  test('names every command of the dispatcher, and no command that is gone', () => {
    const named = sorted(ticked(bullets['The commands']).filter((t) => /^[a-z][a-z-]*$/.test(t)));
    expect(named).toEqual(sorted([...BUILTINS, ...TOOLS.map((t) => t.name)]));
  });

  test('names every doc `docs path` takes, and no doc that is gone', () => {
    const named = sorted(ticked(bullets['The docs']).filter((t) => /^[a-z][a-z/-]*$/.test(t)));
    expect(named).toEqual(listDocs(PLUGIN_ROOT));
  });

  test('gives the settings version the plugin writes', () => {
    expect(bullets['The settings file']).toContain(`version ${SETTINGS_VERSION}`);
  });

  test('each step a rule may be filed under opens a step of the engine, and every step is there', () => {
    const steps = read('docs/engine/steps.md');
    const engine = sorted([...steps.matchAll(/^## (\d+) — /gm)].map((m) => m[1]));
    const named = ticked(bullets['The steps a rule of „Design-run instructions" is filed under']).map((t) => /^(\d+) — (.+)$/.exec(t)).filter(Boolean);
    expect(sorted(named.map((m) => m[1]))).toEqual(engine);
    for (const [, n, words] of named) expect(steps, `${n} — ${words}`).toMatch(new RegExp(`^## ${n} — ${words}`, 'm'));
  });

  test('what a run gives back is what the engine writes', () => {
    const steps = read('docs/engine/steps.md');
    for (const name of quoted(bullets['What a run gives back'])) expect(steps, name).toContain(`„${name}"`);
    expect(steps).toContain('`-assets`');
  });

  test('every name the plugin reads in a record is still read, and the fixture writes it', () => {
    const records = bullets['The records'];
    const product = read('tests/fixtures/profile/site/PRODUCT.md');
    const identity = read('tests/fixtures/profile/site/IDENTITY.md');
    for (const heading of ['The craft bar', 'Design-run instructions']) {
      expect(quoted(records)).toContain(heading);
      expect(product).toMatch(new RegExp(`^## ${heading}$`, 'm'));
    }
    for (const heading of ['Pages', 'Fixed and open']) {
      expect(quoted(records)).toContain(heading);
      expect(identity).toMatch(new RegExp(`^## ${heading}$`, 'm'));
    }
    expect(records).toContain('`look: …`');
    expect(identity).toMatch(/^look: /);
    expect(records).toContain('<!-- impeccable:product-schema 1 -->');
    expect(product).toContain('<!-- impeccable:product-schema 1 -->');
    expect(records).toContain('`**A second area: <name>**`');
    expect(read('docs/ui/second-area.md')).toContain('„A second area:"');
    const everyday = read('skills/init/templates/everyday.template.md');
    expect(everyday).toContain('<!-- design-harness:everyday begin ');
    expect(everyday).toContain('<!-- design-harness:everyday end ');
  });
});
