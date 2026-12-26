import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, test } from 'vitest';

import { deal, extractSection, Ledger, reference, RULES_FILE, runConceptSeed, tag, unit } from './concept-seed.mjs';

const PLUGIN_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');

function proj() {
  const root = mkdtempSync(join(tmpdir(), 'seed-'));
  writeFileSync(join(root, 'PRODUCT.md'), '# Product\n\n## Users\n\nPeople.\n');
  const home = mkdtempSync(join(tmpdir(), 'seed-home-'));
  return { root, home };
}

async function seed({ root, home }, args, env = {}) {
  let out = '';
  let err = '';
  const code = await runConceptSeed(args, { cwd: root, env: { HOME: home, DESIGN_HARNESS_PLUGIN_ROOT: PLUGIN_ROOT, ...env }, out: (t) => (out += t), err: (t) => (err += t) });
  return { code, out, err };
}

describe('the die', () => {
  test('picks one of the three best, the same for the same key, and each of them in turn', () => {
    const places = Array.from({ length: 60 }, (_, i) => deal(`key${i}`, i % 3));
    expect(new Set(places)).toEqual(new Set([1, 2, 3]));
    expect(deal('k1', 0)).toBe(deal('k1', 0));
    expect(unit('surface', 'index', 'k1')).toBeGreaterThanOrEqual(0);
  });
});

describe('a deal', () => {
  test('in each mode: the dealt place, the surface\'s own rules from the plugin\'s doc, the seed reference, and nothing of Impeccable\'s decision round', async () => {
    for (const mode of ['persuade', 'experience']) {
      const r = await seed(proj(), ['--scope', 'surface', '--mode', mode, '--from', 'k1']);
      expect(r.code).toBe(0);
      expect(r.out).toMatch(new RegExp(`^DEAL \\(key: k1; mode: ${mode}; rerun with --scope surface --mode ${mode} --from k1 --candidate-count 7 to reproduce this deal\\)\\nDEALT: place ${deal('k1', 0)} of your list\\n`));
      expect(r.out).toContain('Order your own 7 candidate structures for this page by');
      expect(r.out).toContain(`SURFACE RULES (${mode}, from ${join(PLUGIN_ROOT, RULES_FILE)}).`);
      expect(r.out).toMatch(/\nDIRECTIONS\n[\s\S]+\nDRAWING\n/);
      expect(r.out).toContain(`DEALT (restated for a reader whose output came back cut): place ${deal('k1', 0)} of your list; seed key k1.`);
      expect(r.out).toMatch(/SEED REFERENCE: seed:[0-9a-f]{16}\. Return it with the outline/);
      expect(r.out).not.toMatch(/serve-question|buildPath|PRESENTATION|CHALLENGER|PICK|canon|mocks\/decision|sidecar|MODE RULES|COMPS/i);
    }
  });

  test('the scope defaults to surface; direction scope is refused', async () => {
    expect((await seed(proj(), ['--mode', 'persuade', '--from', 'k1'])).out).toMatch(/^DEAL \(key: k1; mode: persuade;/);
    const r = await seed(proj(), ['--scope', 'direction', '--mode', 'persuade', '--from', 'k1']);
    expect(r).toEqual({ code: 1, out: '', err: 'concept-seed: --scope direction is not dealt: the plugin deals structures inside the site\'s look only (docs/engine/directions.md)\n' });
  });

  test('a re-roll rules out what was dealt and deals anew', async () => {
    const r = await seed(proj(), ['--mode', 'persuade', '--from', 'k1', '--reroll', '1']);
    expect(r.out).toContain('RE-ROLL ROUND 1: every structure dealt in an earlier round is out and does not return reworded. Derive new candidates');
    expect(r.out).toContain(`DEALT: place ${deal('k1', 1)} of your list`);
    expect(r.out).toContain('--reroll 1 --candidate-count 7 to reproduce');
  });

  test('--register, which steered a round of three, is accepted and changes nothing', async () => {
    const args = ['--mode', 'persuade', '--from', 'k1', '--reroll', '1'];
    const p = proj();
    const steered = await seed(p, [...args, '--register', 'safer']);
    expect(steered.code).toBe(0);
    expect(steered.out).toBe((await seed(p, args)).out);
  });

  test('its errors', async () => {
    const cases = [
      [['--scope', 'world', '--mode', 'persuade'], 'concept-seed: --scope must be surface\n'],
      [['--mode', 'persuade', '--reroll', '-1'], 'concept-seed: --reroll must be a non-negative integer\n'],
      [['--mode', 'loud'], 'concept-seed: --mode must be persuade or experience\n'],
      [['--mode', 'operate'], 'concept-seed: --mode must be persuade or experience\n'],
      [[], 'concept-seed: --mode must be persuade or experience\n'],
      [['--mode', 'persuade', '--candidate-count', '9'], 'concept-seed: --candidate-count must be an integer from 5 to 7\n'],
    ];
    for (const [args, err] of cases) expect(await seed(proj(), [...args, '--from', 'k1'])).toEqual({ code: 1, out: '', err });
  });

  test('no PRODUCT.md, no deal', async () => {
    const empty = { root: mkdtempSync(join(tmpdir(), 'seed-')), home: mkdtempSync(join(tmpdir(), 'h-')) };
    const r = await seed(empty, ['--mode', 'persuade']);
    expect(r.code).toBe(1);
    expect(r.out).toMatch(/^NO_PRODUCT_MD: the deal needs the surface's PRODUCT.md/);
  });
});

describe('the seed ledger', () => {
  test('a reference is the engine\'s: sha256 of the salt and key, in the ledger named by it, which resolves it', async () => {
    const p = proj();
    mkdirSync(join(p.home, '.cache', 'design-harness'), { recursive: true });
    writeFileSync(join(p.home, '.cache', 'design-harness', 'seed-salt'), `${'ab'.repeat(16)}\n`);
    const r = await seed(p, ['--mode', 'persuade', '--from', 'mykey']);
    const ref = reference('ab'.repeat(16), 'mykey');
    expect(r.out).toContain(`SEED REFERENCE: ${ref}.`);
    expect(JSON.parse(readFileSync(join(p.root, '.design-harness/questions/seeds', `${tag('ab'.repeat(16), 'mykey')}.json`), 'utf8'))).toEqual({ key: 'mykey' });
    expect(readFileSync(join(p.root, '.design-harness/questions/.gitignore'), 'utf8')).toBe('# Written by design-harness: local runtime state, never committed.\n*\n');
    const again = await seed(p, ['--mode', 'persuade', '--from', ref]);
    expect(again.out).toBe(r.out);
    const unknown = await seed(p, ['--mode', 'persuade', '--from', 'seed:0123456789abcdef']);
    expect(unknown.code).toBe(1);
    expect(unknown.err).toMatch(/is a seed reference this machine has no record of/);
  });

  test("Impeccable's old ledger and salt are not read", async () => {
    const p = proj();
    mkdirSync(join(p.home, '.impeccable'));
    writeFileSync(join(p.home, '.impeccable', 'seed-salt'), `${'cd'.repeat(16)}\n`);
    mkdirSync(join(p.root, '.impeccable/questions/seeds'), { recursive: true });
    writeFileSync(join(p.root, '.impeccable/questions/seeds', `${tag('cd'.repeat(16), 'old')}.json`), '{"key":"old"}');
    const r = await seed(p, ['--mode', 'persuade', '--from', reference('cd'.repeat(16), 'old')]);
    expect(r.code).toBe(1);
    expect(existsSync(join(p.home, '.cache', 'design-harness', 'seed-salt'))).toBe(true);
  });

  test('with no salt in the home, one is made there once; a fresh key gets a 32-hex key', async () => {
    const p = proj();
    const r = await seed(p, ['--mode', 'persuade']);
    const salt = readFileSync(join(p.home, '.cache', 'design-harness', 'seed-salt'), 'utf8').trim();
    expect(salt).toMatch(/^[0-9a-f]{32}$/);
    const key = r.out.match(/key: ([0-9a-f]{32});/)[1];
    expect(r.out).toContain(`SEED REFERENCE: ${reference(salt, key)}.`);
    expect(new Ledger({ HOME: p.home }, p.root).resolve(reference(salt, key))).toEqual({ key });
    expect(readdirSync(join(p.root, '.design-harness/questions/seeds'))).toEqual([`${tag(salt, key)}.json`]);
  });

  test('with no salt anywhere it can be kept, no reference is offered', async () => {
    const p = proj();
    writeFileSync(join(p.home, '.cache'), 'not a folder');
    mkdirSync(join(p.root, '.design-harness', 'questions'), { recursive: true });
    writeFileSync(join(p.root, '.design-harness', 'questions', 'seed-salt'), 'corrupt\n');
    const r = await seed(p, ['--mode', 'persuade', '--from', 'k1']);
    expect(r.out).toContain('SEED REFERENCE: unavailable on this machine');
    expect(existsSync(join(p.root, '.design-harness/questions/seeds'))).toBe(true);
  });
});

describe('the SURFACE RULES sections', () => {
  test('are read verbatim from the plugin\'s principles docs, trimmed of blank lines', () => {
    const text = '# O\n\nIntro.\n\n## Directions\n\n- Keep.\n\n  More.\n\n## Drawing\n- Show.\n### Sub\n\n';
    expect(extractSection(text, 'Directions')).toBe('- Keep.\n\n  More.');
    expect(extractSection(text, 'Drawing')).toBe('- Show.\n### Sub');
    expect(extractSection(text.replace(/\n/g, '\r\n'), 'Drawing')).toBe('- Show.\n### Sub');
    expect(extractSection('## Directions\n\n## Drawing\nx', 'Directions')).toBe(null);
    const doc = readFileSync(join(PLUGIN_ROOT, RULES_FILE), 'utf8');
    expect(extractSection(doc, 'Directions')).toBeTruthy();
    expect(extractSection(doc, 'Drawing')).toBeTruthy();
    expect(doc.match(/^## /gm)).toHaveLength(2);
  });
});
