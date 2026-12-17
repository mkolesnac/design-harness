import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, test } from 'vitest';

import { deal, extractSection, Ledger, modeRulesFile, presentationBlock, reference, runConceptSeed, tag, unit } from './conceptSeed.mjs';

const SKILL = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..', 'skills', 'impeccable');

function proj() {
  const root = mkdtempSync(join(tmpdir(), 'seed-'));
  writeFileSync(join(root, 'PRODUCT.md'), '# Product\n\n## Users\n\nPeople.\n');
  const home = mkdtempSync(join(tmpdir(), 'seed-home-'));
  return { root, home };
}

async function seed({ root, home }, args, env = {}) {
  let out = '';
  let err = '';
  const code = await runConceptSeed(args, { cwd: root, env: { HOME: home, IMPECCABLE_SKILL_DIR: SKILL, ...env }, out: (t) => (out += t), err: (t) => (err += t) });
  return { code, out, err };
}

describe('the dice', () => {
  // Values the engine 0.1.18 printed for these keys (direction: ASSIGNED INDEX; surface: DEALT INDICES).
  test('deal the engine\'s indices', () => {
    expect(deal('direction', 'k1', 0, 7).buildIndex).toBe(5);
    expect(deal('direction', 'k1', 2, 7).buildIndex).toBe(4);
    expect(deal('surface', 'k1', 0, 7).dealt).toEqual([4, 2, 7]);
    expect(deal('surface', 'k1', 1, 7).dealt).toEqual([7, 5, 3]);
    expect(deal('surface', 'abc', 0, 5).dealt).toEqual([3, 4, 1]);
    for (let r = 0; r < 20; r++) {
      const d = deal('surface', `key${r}`, r % 3, 5 + (r % 3));
      expect(new Set(d.dealt).size).toBe(3);
      expect(d.buildIndex).toBeGreaterThanOrEqual(3);
      expect(d.buildIndex).toBeLessThanOrEqual(5 + (r % 3));
    }
    expect(unit('direction', 'index', 'k1')).toBeGreaterThanOrEqual(0);
  });
});

describe('a roll', () => {
  test('a surface roll in each mode: the dealt three, no challengers, the mode\'s rules, the seed reference, the presentation', async () => {
    for (const mode of ['persuade', 'operate', 'read']) {
      const p = proj();
      const r = await seed(p, ['--scope', 'surface', '--mode', mode, '--from', 'k1']);
      expect(r.code).toBe(0);
      expect(r.out).toMatch(/^SURFACE CONCEPT SEED \(key: k1; mode: [a-z]+; rerun with --scope surface --mode [a-z]+ --from k1 --candidate-count 7 to reproduce this roll\)\nDEALT INDICES: 4, 2, 7 \(index 4 leads\)\n/);
      expect(r.out).toContain('NO CHALLENGERS: this deal is your own grounded candidates alone');
      expect(r.out).not.toMatch(/CHALLENGERS:\n|QUALITY BAR|TELEMETRY|impeccable\.style|source: /);
      expect(r.out).toContain(`MODE RULES (${mode}, from ${join(SKILL, 'reference', `${modeRulesFile(mode)}.md`)}).`);
      expect(r.out).toContain('DEALT INDICES (restated for truncated readers): 4, 2, 7; index\n4 leads.');
      expect(r.out).toMatch(/SEED REFERENCE: seed:[0-9a-f]{16}\. Write this/);
      expect(r.out.endsWith(`${presentationBlock('surface', 0, mode, null)}`)).toBe(true);
    }
  });

  test('a direction roll assigns one index; Operate and Read are code-led', async () => {
    const r = await seed(proj(), ['--scope', 'direction', '--mode', 'operate', '--from', 'k1']);
    expect(r.out).toContain('ASSIGNED INDEX: 5\n');
    expect(r.out).toContain('- Build path: code-led. A surface in operate mode builds in code');
    expect((await seed(proj(), ['--scope', 'direction', '--mode', 'persuade', '--from', 'k1'])).out).toContain('- Build path: none recorded');
  });

  test('the safer register suspends the assignment; bolder draws from the unconventional end of the agent\'s own list', async () => {
    const safer = await seed(proj(), ['--scope', 'direction', '--from', 'k1', '--reroll', '1', '--register', 'safer']);
    expect(safer.out).toContain('SAFER REGISTER (user-requested): the assigned index is suspended');
    expect(safer.out).not.toContain('ASSIGNED INDEX');
    const bolder = await seed(proj(), ['--scope', 'direction', '--from', 'k1', '--reroll', '1', '--register', 'bolder']);
    expect(bolder.out).toContain('BOLDER REGISTER (user-requested): this deal carries no foreign forms');
    expect(bolder.out).toContain('ASSIGNED INDEX: 3\n');
    expect(bolder.out).toContain('REGISTER (restated for truncated readers): bolder');
  });

  test('at surface scope a register steers the agent\'s own structures and the dealt three still apply', async () => {
    for (const register of ['safer', 'bolder']) {
      const r = await seed(proj(), ['--scope', 'surface', '--mode', 'persuade', '--from', 'k1', '--reroll', '1', '--register', register]);
      expect(r.code).toBe(0);
      expect(r.out).toContain(`RE-ROLL ROUND 1 (${register.toUpperCase()} REGISTER, user-requested)`);
      expect(r.out).toContain(register === 'safer' ? 'SAFER REGISTER (user-requested): derive this round' : 'and the\n  deal below applies to that list.');
      expect(r.out).toContain('DEALT INDICES: 7, 5, 3 (index 7 leads)');
      expect(r.out).toContain('DEALT INDICES (restated for truncated readers): 7, 5, 3');
    }
  });

  test('the engine\'s errors, word for word', async () => {
    const cases = [
      [['--scope', 'world'], 'concept-seed: --scope must be direction or surface\n'],
      [['--reroll', '-1'], 'concept-seed: --reroll must be a non-negative integer\n'],
      [['--register', 'safer'], 'concept-seed: --register steers a re-roll round; pass --reroll <n> with it\n'],
      [['--mode', 'loud'], 'concept-seed: --mode must be persuade, operate, read, or experience\n'],
      [['--grain', 'x'], 'concept-seed: --grain must be one of product, flow, view, region\n'],
      [['--candidate-count', '9'], 'concept-seed: --candidate-count must be an integer from 5 to 7\n'],
    ];
    for (const [args, err] of cases) expect(await seed(proj(), [...args, '--from', 'k1'])).toEqual({ code: 1, out: '', err });
  });

  test('no PRODUCT.md keeps the dice in the cup; a choice ping sends nothing', async () => {
    const empty = { root: mkdtempSync(join(tmpdir(), 'seed-')), home: mkdtempSync(join(tmpdir(), 'h-')) };
    const r = await seed(empty, ['--scope', 'surface']);
    expect(r.code).toBe(1);
    expect(r.out).toMatch(/^NO_PRODUCT_MD: the dice stay in the cup/);
    expect(await seed(proj(), ['--kind', 'assigned', '--from', 'k1'])).toEqual({ code: 0, out: 'choice ping skipped\n', err: '' });
  });
});

describe('the seed ledger, Impeccable\'s own', () => {
  test('a reference is the engine\'s: sha256 of the salt and key, in the ledger named by it, which resolves it and checks it', async () => {
    const p = proj();
    mkdirSync(join(p.home, '.impeccable'));
    writeFileSync(join(p.home, '.impeccable', 'seed-salt'), `${'ab'.repeat(16)}\n`);
    const r = await seed(p, ['--scope', 'direction', '--from', 'mykey']);
    const ref = reference('ab'.repeat(16), 'mykey');
    expect(r.out).toContain(`SEED REFERENCE: ${ref}.`);
    expect(JSON.parse(readFileSync(join(p.root, '.impeccable/questions/seeds', `${tag('ab'.repeat(16), 'mykey')}.json`), 'utf8'))).toEqual({ key: 'mykey' });
    expect(readFileSync(join(p.root, '.impeccable/questions/.gitignore'), 'utf8')).toBe('# Written by Impeccable: local runtime state, never committed.\n*\n');
    const again = await seed(p, ['--scope', 'direction', '--from', ref]);
    expect(again.out).toBe(r.out);
    expect(await seed(p, ['--check-seed', ref])).toEqual({ code: 0, out: `SEED KNOWN: ${ref} was rolled on this machine.\n`, err: '' });
    expect((await seed(p, ['--check-seed', 'mykey'])).out).toMatch(/^SEED UNKNOWN: not a seed reference/);
    const unknown = await seed(p, ['--from', 'seed:0123456789abcdef']);
    expect(unknown.code).toBe(1);
    expect(unknown.err).toMatch(/is a seed reference this machine has no record of/);
  });

  test('with no salt in the home, one is made there once; a fresh key gets a 32-hex key', async () => {
    const p = proj();
    const r = await seed(p, ['--scope', 'direction']);
    const salt = readFileSync(join(p.home, '.impeccable', 'seed-salt'), 'utf8').trim();
    expect(salt).toMatch(/^[0-9a-f]{32}$/);
    const key = r.out.match(/key: ([0-9a-f]{32});/)[1];
    expect(r.out).toContain(`SEED REFERENCE: ${reference(salt, key)}.`);
    expect(new Ledger({ HOME: p.home }, p.root).resolve(reference(salt, key))).toEqual({ key });
    expect(readdirSync(join(p.root, '.impeccable/questions/seeds'))).toEqual([`${tag(salt, key)}.json`]);
  });

  test('with no salt anywhere it can be kept, no reference is offered', async () => {
    const p = proj();
    writeFileSync(join(p.home, '.impeccable'), 'not a folder');
    mkdirSync(join(p.root, '.impeccable', 'questions'), { recursive: true });
    writeFileSync(join(p.root, '.impeccable', 'questions', 'seed-salt'), 'corrupt\n');
    const r = await seed(p, ['--scope', 'direction', '--from', 'k1']);
    expect(r.out).toContain('SEED REFERENCE: unavailable on this machine');
    expect(existsSync(join(p.root, '.impeccable/questions/seeds'))).toBe(true);
  });
});

describe('the MODE RULES sections', () => {
  test('are read verbatim from the vendored guides, trimmed of blank lines', () => {
    const text = '# O\n\nIntro.\n\n## Directions\n\n- Keep.\n\n  More.\n\n## Comps\n- Show.\n### Sub\n\n';
    expect(extractSection(text, 'Directions')).toBe('- Keep.\n\n  More.');
    expect(extractSection(text, 'Comps')).toBe('- Show.\n### Sub');
    expect(extractSection(text.replace(/\n/g, '\r\n'), 'Comps')).toBe('- Show.\n### Sub');
    expect(extractSection('## Directions\n\n## Comps\nx', 'Directions')).toBe(null);
    for (const m of ['persuade', 'operate', 'read']) {
      const guide = readFileSync(join(SKILL, 'reference', `${modeRulesFile(m)}.md`), 'utf8');
      expect(extractSection(guide, 'Directions'), m).toBeTruthy();
      expect(extractSection(guide, 'Comps'), m).toBeTruthy();
    }
  });
});
