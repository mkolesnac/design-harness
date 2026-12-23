import { spawnSync } from 'node:child_process';
import { mkdirSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

import { afterAll, describe, expect, test } from 'vitest';

import { loadSharp } from '../../lib/deps.mjs';
import { BIN, cleanup, makeRepo, tempDir } from '../../tests/helpers.mjs';
import {
  anchorsDirFor,
  DEFAULT_ANCHOR_COUNT,
  DEFAULT_READINGS,
  distinguishingTokens,
  drawAnchors,
  outPathLeak,
  parseBlindSetArgs,
  planBlindSet,
  questionFor,
  shuffle,
} from './blindSetLib.mjs';

afterAll(cleanup);

/** A seeded generator, so a test sees one fixed order. */
function seeded(seed) {
  let s = seed >>> 0;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 2 ** 32;
  };
}

const ours = ['/s/run/c1/hero-piece.png', '/s/run/c1/tiles-piece.png'];
const craft = ['/s/run/bar/stripe-product.jpg', '/s/run/bar/linear-graph.png', '/s/run/bar/mercury-board.png'];
const anchors = ['/repo/docs/anchors/round-10-b-hero.png', '/repo/docs/anchors/round-10-c-folder.png'];

describe('parseBlindSetArgs', () => {
  test('reads both sides, the defaults and the paths', () => {
    const r = parseBlindSetArgs(['--ours', '/a/x.png,/a/y.png', '--craft', '/b/z.jpg', '--craft', '/b/w.webp', '--out', '/t/set-1', '--key', '/t/keys/set-1.json']);
    expect(r.error).toBeUndefined();
    expect(r.ours).toEqual(['/a/x.png', '/a/y.png']);
    expect(r.craft).toEqual(['/b/z.jpg', '/b/w.webp']);
    expect(r.anchorCount).toBe(DEFAULT_ANCHOR_COUNT);
    expect(r.readings).toEqual(DEFAULT_READINGS);
    expect(r.anchorsDir).toBeNull();
  });

  test("keeps the key out of the readers' folder", () => {
    expect(parseBlindSetArgs(['--ours', '/a/x.png', '--craft', '/b/z.png', '--out', '/t/set', '--key', '/t/set/key.json']).error).toMatch(/outside --out/);
  });

  test('refuses a reading name that names a side, a repeated picture and a non-picture', () => {
    const base = ['--ours', '/a/x.png', '--craft', '/b/z.png', '--out', '/t/set', '--key', '/t/k.json'];
    expect(parseBlindSetArgs([...base, '--readings', 'craft-1']).error).toMatch(/names a side/);
    expect(parseBlindSetArgs(['--ours', '/a/x.png', '--craft', '/a/x.png', '--out', '/t/set', '--key', '/t/k.json']).error).toMatch(/twice/);
    expect(parseBlindSetArgs(['--ours', '/a/x.svg', '--craft', '/b/z.png', '--out', '/t/set', '--key', '/t/k.json']).error).toMatch(/not a \.png/);
  });

  test('requires both sides, the folder and the key', () => {
    expect(parseBlindSetArgs(['--craft', '/b/z.png', '--out', '/t', '--key', '/k.json']).error).toMatch(/--ours/);
    expect(parseBlindSetArgs(['--ours', '/a/x.png', '--out', '/t', '--key', '/k.json']).error).toMatch(/--craft/);
    expect(parseBlindSetArgs(['--ours', '/a/x.png', '--craft', '/b/z.png', '--key', '/k.json']).error).toMatch(/--out/);
    expect(parseBlindSetArgs(['--ours', '/a/x.png', '--craft', '/b/z.png', '--out', '/t']).error).toMatch(/--key/);
  });
});

describe('outPathLeak', () => {
  const sides = { ours, craft, anchors };

  test('passes a neutral folder in a shared scratchpad', () => {
    expect(outPathLeak('/s/run/blind/set-1', sides)).toBeNull();
  });

  test('refuses a side word anywhere in the path', () => {
    expect(outPathLeak('/s/run/craft-readings/set-1', sides)).toMatch(/names a side/);
    expect(outPathLeak('/s/run/blind/ours-vs-bar', sides)).toMatch(/names a side/);
  });

  test('refuses a folder named with a word only some pictures carry', () => {
    expect(outPathLeak('/s/run/blind/stripe-set', sides)).toMatch(/stripe/);
    // "hero" is in ours and an anchor but in no craft-bar picture, so it leans a reader too.
    expect(outPathLeak('/s/run/blind/set-hero', sides)).toMatch(/hero/);
  });

  test('a token every side holds tells nothing', () => {
    const t = distinguishingTokens({ ours: ['/s/run/a/hero.png'], craft: ['/s/run/b/hero.png'] });
    expect(t.has('hero')).toBe(false);
    expect(t.has('run')).toBe(false);
  });
});

describe('planBlindSet', () => {
  test('each reading holds every picture of ours and the craft bar and its own draw of anchors, all under neutral names', () => {
    const { plan, warnings } = planBlindSet({ ours, craft, anchorsPool: anchors, anchorCount: 4, readings: ['r1', 'r2'], rng: seeded(7) });
    expect(plan.map((r) => r.reading)).toEqual(['r1', 'r2']);
    for (const { pictures } of plan) {
      expect(pictures.filter((p) => p.role === 'ours').map((p) => p.source).sort()).toEqual([...ours].sort());
      expect(pictures.filter((p) => p.role === 'craft').map((p) => p.source).sort()).toEqual([...craft].sort());
      expect(pictures.filter((p) => p.role === 'anchor')).toHaveLength(2);
      expect(pictures.map((p) => p.name)).toEqual(['p01.png', 'p02.png', 'p03.png', 'p04.png', 'p05.png', 'p06.png', 'p07.png']);
    }
    expect(warnings.some((w) => /below 6/.test(w))).toBe(true);
    expect(warnings.some((w) => /holds all of them/.test(w))).toBe(true);
  });

  test('the craft floor is the one given', () => {
    expect(planBlindSet({ ours, craft, anchorsPool: anchors, anchorCount: 2, readings: ['r1'], rng: seeded(1), minCraft: 3 }).warnings).toEqual([]);
    expect(planBlindSet({ ours, craft, anchorsPool: anchors, anchorCount: 2, readings: ['r1'], rng: seeded(1), minCraft: 4 }).warnings[0]).toMatch(/below 4/);
  });

  test('two readings are in orders of their own', () => {
    const many = Array.from({ length: 8 }, (_, i) => `/s/bar/site${i}.png`);
    const { plan } = planBlindSet({ ours, craft: many, anchorsPool: anchors, anchorCount: 2, readings: ['r1', 'r2'], rng: seeded(3) });
    expect(plan[0].pictures.map((p) => p.source)).not.toEqual(plan[1].pictures.map((p) => p.source));
  });

  test('draws at most the anchors asked for, and says when none are filed', () => {
    const pool = Array.from({ length: 9 }, (_, i) => `/a/anchor-${i}.png`);
    const { plan } = planBlindSet({ ours, craft, anchorsPool: pool, anchorCount: 4, readings: ['r1'], rng: seeded(1) });
    expect(plan[0].pictures.filter((p) => p.role === 'anchor')).toHaveLength(4);
    const none = planBlindSet({ ours, craft, anchorsPool: [], anchorCount: 4, readings: ['r1'], rng: seeded(1) });
    expect(none.warnings.some((w) => /no anchors filed/.test(w))).toBe(true);
  });

  test("the shipped pictures make up what the project's own anchors lack, and give way to them", () => {
    const shipped = Array.from({ length: 6 }, (_, i) => `/p/shipped-${i}.png`);
    const own = Array.from({ length: 5 }, (_, i) => `/a/own-${i}.png`);
    expect(drawAnchors({ anchorsPool: [], shippedPool: shipped, anchorCount: 4, rng: seeded(2) }).every((p) => shipped.includes(p))).toBe(true);
    const mixed = drawAnchors({ anchorsPool: own.slice(0, 1), shippedPool: shipped, anchorCount: 4, rng: seeded(2) });
    expect(mixed).toHaveLength(4);
    expect(mixed.filter((p) => own.includes(p))).toEqual([own[0]]);
    expect(drawAnchors({ anchorsPool: own, shippedPool: shipped, anchorCount: 4, rng: seeded(2) }).every((p) => own.includes(p))).toBe(true);
    const { warnings } = planBlindSet({ ours, craft, anchorsPool: [], shippedPool: shipped, anchorCount: 4, readings: ['r1'], rng: seeded(1), minCraft: 3 });
    expect(warnings).toEqual([]);
  });
});

describe('a set of sections', () => {
  const base = ['--ours', '/a/x.png', '--craft', '/b/z.png', '--out', '/t/set', '--key', '/t/k.json'];

  test('--sections takes no value and marks the set', () => {
    expect(parseBlindSetArgs([...base]).sections).toBe(false);
    const r = parseBlindSetArgs(['--sections', ...base]);
    expect(r.error).toBeUndefined();
    expect(r.sections).toBe(true);
  });

  test('refuses --sections beside --anchors-dir', () => {
    expect(parseBlindSetArgs([...base, '--sections', '--anchors-dir', '/g/a']).error).toMatch(/give one/);
  });

  test("draws a set of sections' anchors from the gallery's anchors/sections/, a set of pictures' from anchors/", () => {
    expect(anchorsDirFor({ anchorsDir: null, sections: false }, '/r/cal')).toBe('/r/cal/anchors');
    expect(anchorsDirFor({ anchorsDir: null, sections: true }, '/r/cal/')).toBe('/r/cal/anchors/sections');
    expect(anchorsDirFor({ anchorsDir: '/elsewhere', sections: false }, '/r/cal')).toBe('/elsewhere');
    expect(anchorsDirFor({ anchorsDir: null, sections: true }, null)).toBeNull();
  });

  test('names the question each set is read with', () => {
    expect(questionFor({ sections: false })).toBe('rank');
    expect(questionFor({ sections: true })).toBe('section-rank');
  });
});

describe('shuffle', () => {
  test('keeps every item and leaves the input alone', () => {
    const input = [1, 2, 3, 4, 5];
    const out = shuffle(input, seeded(9));
    expect([...out].sort()).toEqual(input);
    expect(input).toEqual([1, 2, 3, 4, 5]);
  });
});

describe('the CLI against the fixture project', () => {
  test('draws the anchors from the calibration gallery\'s anchors/ and warns under defaults.craftBar.minCrops', async () => {
    const repo = makeRepo({ fixture: true });
    const sharp = loadSharp();
    const scratch = tempDir();
    const png = (path, hex) => sharp({ create: { width: 8, height: 6, channels: 3, background: hex } }).png().toFile(path);
    mkdirSync(join(scratch, 'a'));
    mkdirSync(join(scratch, 'b'));
    await png(join(scratch, 'a', 'one.png'), '#112233');
    await png(join(scratch, 'b', 'two.png'), '#445566');
    await png(join(repo, 'docs/design/site-calibration/anchors/round-1.png'), '#778899');
    const out = join(scratch, 'blind', 'set-1');
    const r = spawnSync(
      process.execPath,
      [BIN, 'blind-set', '--ours', join(scratch, 'a', 'one.png'), '--craft', join(scratch, 'b', 'two.png'), '--out', out, '--key', join(scratch, 'k.json'), '--readings', 'r1'],
      { cwd: repo, encoding: 'utf8' },
    );
    expect(r.stderr).toBe('');
    expect(r.status).toBe(0);
    expect(r.stdout).toMatch(/below 6 the readings place nothing/);
    expect(r.stdout).toMatch(/r1: .* \(6 pictures: 1 ours, 1 craft, 4 anchor\)/);
    expect(readdirSync(join(out, 'r1')).sort()).toHaveLength(6);
    const key = JSON.parse(readFileSync(join(scratch, 'k.json'), 'utf8'));
    expect(key.readings[0].pictures.filter((p) => p.role === 'anchor').map((p) => p.source)).toContain(join(repo, 'docs/design/site-calibration/anchors/round-1.png'));
    expect(r.stdout).toMatch(/--question rank /);
  });

  test("with --sections draws only the gallery's rejected sections, and names section-rank", async () => {
    const repo = makeRepo({ fixture: true });
    const sharp = loadSharp();
    const scratch = tempDir();
    const png = (path, hex) => sharp({ create: { width: 8, height: 6, channels: 3, background: hex } }).png().toFile(path);
    mkdirSync(join(scratch, 'a'));
    mkdirSync(join(scratch, 'b'));
    mkdirSync(join(repo, 'docs/design/site-calibration/anchors/sections'), { recursive: true });
    await png(join(scratch, 'a', 'one.png'), '#112233');
    await png(join(scratch, 'b', 'two.png'), '#445566');
    await png(join(repo, 'docs/design/site-calibration/anchors/piece-1.png'), '#778899');
    await png(join(repo, 'docs/design/site-calibration/anchors/sections/section-1.png'), '#99aabb');
    const out = join(scratch, 'blind', 'set-2');
    const r = spawnSync(
      process.execPath,
      [BIN, 'blind-set', '--sections', '--ours', join(scratch, 'a', 'one.png'), '--craft', join(scratch, 'b', 'two.png'), '--out', out, '--key', join(scratch, 'k.json'), '--readings', 'r1'],
      { cwd: repo, encoding: 'utf8' },
    );
    expect(r.stderr).toBe('');
    expect(r.status).toBe(0);
    expect(r.stdout).toMatch(/r1: .* \(3 pictures: 1 ours, 1 craft, 1 anchor\)/);
    expect(r.stdout).toMatch(/--question section-rank /);
    const key = JSON.parse(readFileSync(join(scratch, 'k.json'), 'utf8'));
    expect(key.readings[0].pictures.find((p) => p.role === 'anchor').source).toBe(join(repo, 'docs/design/site-calibration/anchors/sections/section-1.png'));
  });
});
