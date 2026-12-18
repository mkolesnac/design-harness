import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, test } from 'vitest';

import { deal, extractSection, Ledger, reference, rulesFile, runConceptSeed, tag, unit } from './concept-seed.mjs';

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

describe('the dice', () => {
  // Values the engine 0.1.18 printed for these keys at surface scope (DEALT INDICES).
  test('deal the engine\'s indices', () => {
    expect(deal('k1', 0, 7).dealt).toEqual([4, 2, 7]);
    expect(deal('k1', 1, 7).dealt).toEqual([7, 5, 3]);
    expect(deal('abc', 0, 5).dealt).toEqual([3, 4, 1]);
    for (let r = 0; r < 20; r++) {
      const d = deal(`key${r}`, r % 3, 5 + (r % 3));
      expect(new Set(d.dealt).size).toBe(3);
      expect(d.buildIndex).toBe(d.dealt[0]);
      expect(d.buildIndex).toBeGreaterThanOrEqual(3);
      expect(d.buildIndex).toBeLessThanOrEqual(5 + (r % 3));
    }
    expect(unit('surface', 'index', 'k1')).toBeGreaterThanOrEqual(0);
  });
});

describe('a deal', () => {
  test('in each mode: the dealt three, the surface\'s own rules from the plugin\'s doc, the seed reference, and nothing of Impeccable\'s decision round', async () => {
    for (const mode of ['persuade', 'operate', 'read', 'experience']) {
      const r = await seed(proj(), ['--scope', 'surface', '--mode', mode, '--from', 'k1']);
      expect(r.code).toBe(0);
      expect(r.out).toMatch(new RegExp(`^DEAL \\(key: k1; mode: ${mode}; rerun with --scope surface --mode ${mode} --from k1 --candidate-count 7 to reproduce this deal\\)\\nDEALT INDICES: 4, 2, 7 \\(index 4 leads\\)\\n`));
      expect(r.out).toContain('Order your own 7 candidate structures for this page or screen');
      expect(r.out).toContain(`SURFACE RULES (${mode}, from ${join(PLUGIN_ROOT, rulesFile(mode))}).`);
      expect(r.out).toMatch(/\nDIRECTIONS\n[\s\S]+\nDRAWING\n/);
      expect(r.out).toContain('DEALT INDICES (restated for a reader whose output came back cut): 4, 2, 7; index 4 leads; seed key k1.');
      expect(r.out).toMatch(/SEED REFERENCE: seed:[0-9a-f]{16}\. Return it with the cards/);
      expect(r.out).not.toMatch(/serve-question|buildPath|PRESENTATION|CHALLENGER|PICK|canon|mocks\/decision|sidecar|MODE RULES|COMPS/i);
    }
    expect(rulesFile('operate')).toBe('docs/ui/operate.md');
    expect(rulesFile('read')).toBe('docs/readme/read.md');
    expect(rulesFile('experience')).toBe('docs/site/persuade.md');
  });

  test('the scope defaults to surface; direction scope is refused', async () => {
    expect((await seed(proj(), ['--mode', 'operate', '--from', 'k1'])).out).toMatch(/^DEAL \(key: k1; mode: operate;/);
    const r = await seed(proj(), ['--scope', 'direction', '--mode', 'operate', '--from', 'k1']);
    expect(r).toEqual({ code: 1, out: '', err: 'concept-seed: --scope direction is not dealt: the plugin deals structures inside a settled look only (docs/engine/directions.md)\n' });
  });

  test('a re-roll rules out what was shown; a register steers the agent\'s own list and the dealt three still apply', async () => {
    const plain = await seed(proj(), ['--mode', 'persuade', '--from', 'k1', '--reroll', '1']);
    expect(plain.out).toContain('RE-ROLL ROUND 1: every structure shown in an earlier round is out and does not return reworded. Derive new candidates');
    for (const register of ['safer', 'bolder']) {
      const r = await seed(proj(), ['--scope', 'surface', '--mode', 'persuade', '--from', 'k1', '--reroll', '1', '--register', register]);
      expect(r.code).toBe(0);
      expect(r.out).toContain(`RE-ROLL ROUND 1 (${register.toUpperCase()}, the owner's request)`);
      expect(r.out).toContain(`${register.toUpperCase()} (the owner's request): this round's candidates come from the ${register === 'safer' ? 'familiar' : 'least conventional'} end`);
      expect(r.out).toContain('--reroll 1 --register ' + register + ' --candidate-count 7 to reproduce');
      expect(r.out).toContain('DEALT INDICES: 7, 5, 3 (index 7 leads)');
    }
  });

  test('its errors', async () => {
    const cases = [
      [['--scope', 'world', '--mode', 'operate'], 'concept-seed: --scope must be surface\n'],
      [['--mode', 'operate', '--reroll', '-1'], 'concept-seed: --reroll must be a non-negative integer\n'],
      [['--mode', 'operate', '--register', 'safer'], 'concept-seed: --register steers a re-roll round; pass --reroll <n> with it\n'],
      [['--mode', 'loud'], 'concept-seed: --mode must be persuade, operate, read, or experience\n'],
      [[], 'concept-seed: --mode must be persuade, operate, read, or experience\n'],
      [['--mode', 'operate', '--candidate-count', '9'], 'concept-seed: --candidate-count must be an integer from 5 to 7\n'],
    ];
    for (const [args, err] of cases) expect(await seed(proj(), [...args, '--from', 'k1'])).toEqual({ code: 1, out: '', err });
  });

  test('no PRODUCT.md, no deal', async () => {
    const empty = { root: mkdtempSync(join(tmpdir(), 'seed-')), home: mkdtempSync(join(tmpdir(), 'h-')) };
    const r = await seed(empty, ['--mode', 'operate']);
    expect(r.code).toBe(1);
    expect(r.out).toMatch(/^NO_PRODUCT_MD: the deal needs the surface's PRODUCT.md/);
  });
});

describe('the seed ledger', () => {
  test('a reference is the engine\'s: sha256 of the salt and key, in the ledger named by it, which resolves it', async () => {
    const p = proj();
    mkdirSync(join(p.home, '.cache', 'design-harness'), { recursive: true });
    writeFileSync(join(p.home, '.cache', 'design-harness', 'seed-salt'), `${'ab'.repeat(16)}\n`);
    const r = await seed(p, ['--mode', 'operate', '--from', 'mykey']);
    const ref = reference('ab'.repeat(16), 'mykey');
    expect(r.out).toContain(`SEED REFERENCE: ${ref}.`);
    expect(JSON.parse(readFileSync(join(p.root, '.design-harness/questions/seeds', `${tag('ab'.repeat(16), 'mykey')}.json`), 'utf8'))).toEqual({ key: 'mykey' });
    expect(readFileSync(join(p.root, '.design-harness/questions/.gitignore'), 'utf8')).toBe('# Written by design-harness: local runtime state, never committed.\n*\n');
    const again = await seed(p, ['--mode', 'operate', '--from', ref]);
    expect(again.out).toBe(r.out);
    const unknown = await seed(p, ['--mode', 'operate', '--from', 'seed:0123456789abcdef']);
    expect(unknown.code).toBe(1);
    expect(unknown.err).toMatch(/is a seed reference this machine has no record of/);
  });

  test("Impeccable's old ledger and salt are not read", async () => {
    const p = proj();
    mkdirSync(join(p.home, '.impeccable'));
    writeFileSync(join(p.home, '.impeccable', 'seed-salt'), `${'cd'.repeat(16)}\n`);
    mkdirSync(join(p.root, '.impeccable/questions/seeds'), { recursive: true });
    writeFileSync(join(p.root, '.impeccable/questions/seeds', `${tag('cd'.repeat(16), 'old')}.json`), '{"key":"old"}');
    const r = await seed(p, ['--mode', 'operate', '--from', reference('cd'.repeat(16), 'old')]);
    expect(r.code).toBe(1);
    expect(existsSync(join(p.home, '.cache', 'design-harness', 'seed-salt'))).toBe(true);
  });

  test('with no salt in the home, one is made there once; a fresh key gets a 32-hex key', async () => {
    const p = proj();
    const r = await seed(p, ['--mode', 'operate']);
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
    const r = await seed(p, ['--mode', 'operate', '--from', 'k1']);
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
    for (const m of ['persuade', 'operate', 'read']) {
      const doc = readFileSync(join(PLUGIN_ROOT, rulesFile(m)), 'utf8');
      expect(extractSection(doc, 'Directions'), m).toBeTruthy();
      expect(extractSection(doc, 'Drawing'), m).toBeTruthy();
      expect(doc.match(/^## /gm), m).toHaveLength(2);
    }
  });
});
