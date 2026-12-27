import { spawnSync } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

import { afterAll, describe, expect, test } from 'vitest';

import { BIN, cleanup, makeRepo, tempDir } from '../../tests/helpers.mjs';
import {
  addUsage,
  appendLedger,
  groupThousands,
  ledgerFile,
  parseUsageArgs,
  emptyUsage,
  formatImageDay,
  formatImages,
  formatUsage,
  imageKind,
  imageLedgerEntry,
  ledgerEntry,
  parseImageLines,
  readGenerateImageArgs,
  summarizeLedger,
} from './openaiUsageLib.mjs';

afterAll(cleanup);

const reply = {
  input_tokens: 2751,
  input_tokens_details: { cached_tokens: 1792 },
  output_tokens: 624,
  output_tokens_details: { reasoning_tokens: 469 },
};

describe('the usage tally', () => {
  test('adds a reply’s usage and counts the request', () => {
    expect(addUsage(addUsage(emptyUsage(), reply), reply)).toEqual({ requests: 2, input: 5502, cached: 3584, output: 1248, reasoning: 938 });
  });

  test('a reply without usage still counts as a request', () => {
    expect(addUsage(emptyUsage(), undefined)).toEqual({ requests: 1, input: 0, cached: 0, output: 0, reasoning: 0 });
  });

  test('groups thousands with a non-breaking space', () => {
    expect(groupThousands(33000)).toBe('33\u00a0000');
    expect(groupThousands(1234567)).toBe('1\u00a0234\u00a0567');
    expect(groupThousands(624)).toBe('624');
  });

  test('prints the requests and the tokens', () => {
    expect(formatUsage(addUsage(emptyUsage(), reply))).toMatch(/^1 requests · input 2\s?751 tokens \(cached 1\s?792\) · output 624 \(reasoning 469\)$/);
  });
});

describe('the ledger', () => {
  test('one line per run carries the tool, model, effort, tally and detail', () => {
    const e = ledgerEntry({ tool: 'evaluate-copy', model: 'gpt-5.5', effort: 'low', total: addUsage(emptyUsage(), reply), at: new Date('2026-11-30T14:00:00Z'), detail: { sentences: 41 } });
    expect(e).toMatchObject({ at: '2026-11-30T14:00:00.000Z', tool: 'evaluate-copy', effort: 'low', requests: 1, output: 624, sentences: 41 });
  });

  test('folds lines by day and tool, skipping a broken line', () => {
    const lines = [
      { at: '2026-11-30T10:00:00Z', tool: 'evaluate-copy', requests: 10, input: 100, cached: 0, output: 50, reasoning: 20 },
      { at: '2026-11-30T12:00:00Z', tool: 'evaluate-copy', requests: 5, input: 50, cached: 10, output: 25, reasoning: 10 },
      { at: '2026-11-30T12:00:00Z', tool: 'evaluate-design', requests: 1, input: 3000, cached: 0, output: 800, reasoning: 500 },
    ].map((l) => JSON.stringify(l));
    expect(summarizeLedger([...lines, '{broken', ''].join('\n'))).toEqual([
      { day: '2026-11-30', tool: 'evaluate-copy', runs: 2, requests: 15, input: 150, cached: 10, output: 75, reasoning: 30, images: 0, estimated: 0, kinds: {}, qualities: {} },
      { day: '2026-11-30', tool: 'evaluate-design', runs: 1, requests: 1, input: 3000, cached: 0, output: 800, reasoning: 500, images: 0, estimated: 0, kinds: {}, qualities: {} },
    ]);
  });
});

describe('generated images', () => {
  const printed = [
    'Generating…',
    'IMAGE: /s/comps/a-comp-1.png (1536x1024, high, gpt-image-2.5-flare, billed to your OpenAI key); prompt embedded + sidecar at /s/comps/a-comp-1.png.json',
    'IMAGE: b.png (1024x1024, medium, gpt-image-2.5-flare)',
    'generate-image: API error 500',
  ].join('\n');

  test('reads every image the binary reports it made, and nothing else', () => {
    expect(parseImageLines(printed)).toEqual([
      { out: '/s/comps/a-comp-1.png', size: '1536x1024', quality: 'high', model: 'gpt-image-2.5-flare' },
      { out: 'b.png', size: '1024x1024', quality: 'medium', model: 'gpt-image-2.5-flare' },
    ]);
    expect(parseImageLines('grep -n "IMAGE: " notes.md\n  mentions IMAGE: x (a, b, c) mid-line')).toEqual([]);
    expect(parseImageLines('generate-image: OPENAI_API_KEY is not set')).toEqual([]);
  });

  test('reads a call’s out path and reference count, with = or a separate value', () => {
    expect(
      readGenerateImageArgs(['generate-image', '--ref', 'a.png', '--ref=b.png', '--prompt-file', 'p.txt', '--out', 'o.png', '--size', '1536x1024', '--quality', 'high']),
    ).toEqual({ out: 'o.png', refs: 2 });
    expect(readGenerateImageArgs(['generate-image', '--prompt', 'x', '--out=o.png'])).toEqual({ out: 'o.png', refs: 0 });
    expect(readGenerateImageArgs(['generate-image', '--batch', 'b.json'])).toEqual({ out: null, refs: 0, batch: 'b.json' });
    expect(readGenerateImageArgs(['detect', '--json'])).toBeNull();
    expect(readGenerateImageArgs([])).toBeNull();
  });

  test('one line per image, with what it was and where it went', () => {
    const [image] = parseImageLines(printed);
    expect(imageLedgerEntry({ image, refs: 2, at: new Date('2026-12-01T09:00:00Z') })).toEqual({
      at: '2026-12-01T09:00:00.000Z',
      tool: 'generate-image',
      model: 'gpt-image-2.5-flare',
      effort: null,
      requests: 1,
      images: 1,
      size: '1536x1024',
      quality: 'high',
      refs: 2,
      out: '/s/comps/a-comp-1.png',
    });
    expect(imageLedgerEntry({ image, refs: null, at: new Date(0), backfilled: true })).toMatchObject({ refs: null, backfilled: true });
  });

  test('folds images by day with their kinds, beside the evaluator runs', () => {
    const img = { tool: 'generate-image', model: 'gpt-image-2.5-flare', requests: 1, images: 1 };
    const lines = [
      { ...img, at: '2026-12-01T09:00:00Z', size: '1536x1024', quality: 'high', refs: 2 },
      { ...img, at: '2026-12-01T10:00:00Z', size: '1536x1024', quality: 'high', refs: 2 },
      { ...img, at: '2026-12-01T11:00:00Z', size: '1024x1024', quality: 'medium', refs: 0, estimated: true },
      { at: '2026-12-01T12:00:00Z', tool: 'evaluate-design', requests: 1, input: 3000, cached: 0, output: 800, reasoning: 500 },
    ].map((l) => JSON.stringify(l));
    const [design, image] = summarizeLedger(lines.join('\n'));
    expect(design).toMatchObject({ tool: 'evaluate-design', images: 0, kinds: {}, qualities: {} });
    expect(image).toMatchObject({
      tool: 'generate-image',
      runs: 3,
      images: 3,
      estimated: 1,
      qualities: { high: 2, medium: 1 },
      kinds: { 'gpt-image-2.5-flare 1536x1024 high, 2 refs': 2, 'gpt-image-2.5-flare 1024x1024 medium': 1 },
    });
    expect(formatImages(image.images, image.kinds, image.estimated)).toBe(
      '3 images, 1 of them estimated (gpt-image-2.5-flare 1536x1024 high, 2 refs ×2, gpt-image-2.5-flare 1024x1024 medium ×1)',
    );
  });

  test('a day line counts the images by quality', () => {
    expect(formatImageDay(31, { medium: 3, high: 28 }, 10)).toBe('31 images, 10 of them estimated · high 28, medium 3');
    expect(formatImageDay(1, { high: 1 })).toBe('1 image · high 1');
  });

  test('names one reference in the singular, and an unknown count as „refs ?"', () => {
    expect(imageKind({ model: 'm', size: '1024x1024', quality: 'medium', refs: 1 })).toBe('m 1024x1024 medium, 1 ref');
    expect(imageKind({ model: 'm', size: '1024x1024', quality: 'medium', refs: null })).toBe('m 1024x1024 medium, refs ?');
    expect(formatImages(1, { 'm 1024x1024 medium': 1 })).toBe('1 image (m 1024x1024 medium ×1)');
  });
});

describe('the ledger file and the CLI', () => {
  test('the ledger lives in the project state folder; a line is appended, its folder made', () => {
    const state = join(tempDir(), '.design-harness');
    const file = ledgerFile(state);
    expect(file).toBe(join(state, 'openai-usage.jsonl'));
    expect(appendLedger({ at: '2026-12-01T09:00:00Z', tool: 't', requests: 1 }, file)).toBe(file);
    expect(readFileSync(file, 'utf8')).toBe('{"at":"2026-12-01T09:00:00Z","tool":"t","requests":1}\n');
  });

  test('parseUsageArgs reads --since and --ledger, and refuses anything else', () => {
    expect(parseUsageArgs([])).toEqual({ since: null, ledger: null });
    expect(parseUsageArgs(['--since', '2026-12-01', '--ledger', 'x.jsonl'])).toEqual({ since: '2026-12-01', ledger: 'x.jsonl' });
    expect(parseUsageArgs(['--since', 'yesterday']).error).toMatch(/YYYY-MM-DD/);
    expect(parseUsageArgs(['--since']).error).toMatch(/needs a value/);
    expect(parseUsageArgs(['--all']).error).toMatch(/unknown argument/);
  });

  test("prints the project's ledger by day, and says when there is none", () => {
    const repo = makeRepo({ fixture: true });
    const run = (args = []) => spawnSync(process.execPath, [BIN, 'openai-usage', ...args], { cwd: repo, encoding: 'utf8' });
    expect(run().stdout).toMatch(/^No ledger yet \(.*\.design-harness\/openai-usage\.jsonl\)/);
    mkdirSync(join(repo, '.design-harness'));
    const lines = [
      { at: '2026-12-01T09:00:00Z', tool: 'generate-image', model: 'gpt-image-2.5-flare', requests: 1, images: 1, size: '1536x1024', quality: 'high', refs: 1 },
      { at: '2026-12-02T10:00:00Z', tool: 'evaluate-copy', requests: 12, input: 33000, cached: 21000, output: 7400, reasoning: 5600 },
    ];
    writeFileSync(join(repo, '.design-harness', 'openai-usage.jsonl'), lines.map((l) => JSON.stringify(l)).join('\n') + '\n');
    const r = run();
    expect(r.status).toBe(0);
    expect(r.stdout).toContain('2026-12-01  generate-image   1 image · high 1');
    expect(r.stdout).toContain('2026-12-02  evaluate-copy      1 runs · 12 requests · input 33\u00a0000 tokens');
    expect(r.stdout).toContain('Images: 1 image\n  gpt-image-2.5-flare 1536x1024 high, 1 ref ×1');
    expect(run(['--since', '2026-12-02']).stdout).not.toContain('generate-image');
  });
});
