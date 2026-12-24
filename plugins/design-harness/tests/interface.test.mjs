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
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

import { describe, expect, test } from 'vitest';

import { BUILTINS } from '../lib/cli.mjs';
import { DEFAULTS, SETTINGS_VERSION } from '../lib/defaults.mjs';
import { listDocs } from '../lib/docs.mjs';
import { productName } from '../lib/records.mjs';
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
/** The „…" names in a text, a name broken across lines joined again. */
const quoted = (text) => [...text.matchAll(/„([^"“”]+?)"/g)].map((m) => m[1].replace(/\s+/g, ' '));
const sorted = (xs) => [...new Set(xs)].sort();

/**
 * The `##` and `###` headings each record's template writes, as projects' records hold
 * them: a heading renamed here breaks every project whose records were written before.
 */
const RECORD_TEMPLATE_HEADINGS = {
  'PRODUCT.template.md': ['Platform', 'Stack', 'What this file binds, and what it never holds', 'What binds every design direction', 'Users', 'Product Purpose', 'Positioning', 'Operating Context', 'Capabilities and Constraints', 'Brand Commitments', 'Perception checks', 'Trust is content', 'Voice', 'Pictures — what a picture may show and claim', 'Evidence on Hand', 'Product Principles', 'Accessibility & Inclusion', 'The craft bar', 'Design-run instructions'],
  'ui-PRODUCT.template.md': ['Users', 'Product Purpose', 'Operating Context', 'Usage figures', 'Brand Commitments', 'Perception checks', 'Product Principles', 'What binds every design direction', 'The craft bar', 'Design-run instructions', '2 — Capture'],
  'IDENTITY.template.md': ['Pages', 'Fixed and open', 'Built so far'],
  'product-facts.template.md': ['In one paragraph', 'Plans and price', 'What it does', 'What the product never does — so no page says it does', 'What the visitor has today, and what they believe', 'The benefits', 'Ranking', 'Checkable numbers', 'Open — needs the owner'],
  'reader.template.md': ['headline', 'piece', 'section', 'understand'],
  'readme-PRODUCT.template.md': ['Who reads the README', 'What they must be able to do after reading', 'What the project is, in one sentence', 'What may be claimed', 'Voice', 'Pictures', 'Design-run instructions'],
};

/** A template's `##` and `###` headings, in order. */
const templateHeadings = (text) => [...text.matchAll(/^#{2,3} (.+)$/gm)].map((m) => m[1].trim());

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
    const folders = sorted(readdirSync(join(PLUGIN_ROOT, 'skills'), { withFileTypes: true }).filter((e) => e.isDirectory() && existsSync(join(PLUGIN_ROOT, 'skills', e.name, 'SKILL.md'))).map((e) => e.name));
    expect(named).toEqual(folders);
    for (const name of folders) expect(/^user-invocable: false$/m.test(read(`skills/${name}/SKILL.md`)), name).toBe(false);
  });

  test("gives each skill's arguments as its argument-hint", () => {
    const pairs = [...bullets['The skills'].matchAll(/`\/design-harness:([a-z-]+)` `([^`\n]+)`/g)];
    expect(pairs.map((m) => m[1]).sort()).toEqual(['create-app', 'create-readme', 'create-site', 'improve-app', 'improve-readme', 'improve-site', 'lessons']);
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
    expect(bullets['What a run gives back']).toContain('`FOR THE CALLER:`');
    expect(steps).toContain('`FOR THE CALLER:`');
  });

  test("every heading a record's template writes is the one the section promises", () => {
    const named = ticked(bullets['The records']).filter((t) => t.endsWith('.template.md'));
    expect(sorted(named)).toEqual(sorted(Object.keys(RECORD_TEMPLATE_HEADINGS)));
    for (const [template, headings] of Object.entries(RECORD_TEMPLATE_HEADINGS)) {
      expect(templateHeadings(read(`setup/templates/${template}`)), template).toEqual(headings);
    }
  });

  test('every other name the plugin reads in a record is still read, and the fixture writes it', () => {
    const records = bullets['The records'];
    const product = read('tests/fixtures/profile/site/PRODUCT.md');
    for (const heading of ['The craft bar', 'Design-run instructions']) {
      expect(quoted(records)).toContain(heading);
      expect(product).toMatch(new RegExp(`^## ${heading}$`, 'm'));
    }
    // The „Pages" table of IDENTITY.md: the page, its path, what it argues.
    const pagesRow = '| Page | Path | What it argues |';
    expect(records).toContain(`\`${pagesRow}\``);
    for (const identity of ['setup/templates/IDENTITY.template.md', 'tests/fixtures/profile/site/IDENTITY.md']) expect(read(identity).split('\n'), identity).toContain(pagesRow);
    expect(records).toContain('<!-- design-harness:product-schema 1 -->');
    expect(records).toContain('<!-- impeccable:product-schema 1 -->');
    expect(product).toContain('<!-- design-harness:product-schema 1 -->');
    expect(records).toContain('`**A second area: <name>**`');
    expect(read('docs/ui/second-area.md')).toContain('„A second area:"');
    expect(records).toContain('`defaults.facts.stampPattern`');
    expect(DEFAULTS.facts.stampPattern).toBeTruthy();
    expect(quoted(records)).toContain('Stage');
    expect(read('setup/templates/product-facts.template.md')).toContain('{{stageLine}}');
    expect(quoted(records)).toContain('Read from');
    expect(read('setup/templates/product-facts.template.md')).toContain('{{sourceLine}}');
    expect(records).toContain('`# What <product> does …`');
    expect(read('setup/templates/product-facts.template.md')).toMatch(/^# What \{\{productName\}\} does /);
    expect(productName(read('tests/fixtures/profile/docs/product-facts.md'))).toBe('Wordbill');
    expect(records).toContain('`Market:`');
    expect(read('tests/fixtures/profile/docs/design/audience/personas.md')).toMatch(/^Market: /m);
    for (const template of ['everyday.template.md', 'readme-everyday.template.md']) {
      const everyday = read(`setup/templates/${template}`);
      expect(everyday, template).toContain('<!-- design-harness:everyday begin ');
      expect(everyday, template).toContain('<!-- design-harness:everyday end ');
    }
    // A README's records: setup finds them by „Who reads the README", and the fixture's are written as the template writes them.
    expect(quoted(records)).toContain(DEFAULTS.readme.readerSection);
    expect(templateHeadings(read('tests/fixtures/profile/docs/readme/PRODUCT.md'))).toEqual(RECORD_TEMPLATE_HEADINGS['readme-PRODUCT.template.md']);
  });
});
