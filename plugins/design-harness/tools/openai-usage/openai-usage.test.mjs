import { spawnSync } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

import { afterAll, describe, expect, test } from 'vitest';

import { BIN, cleanup, makeRepo, tempDir } from '../../tests/helpers.mjs';
import {
  appendLedger,
  ledgerFile,
  parseUsageArgs,
  formatImageDay,
  formatImages,
  imageKind,
  imageLedgerEntry,
  parseImageLines,
  readGenerateImageArgs,
  summarizeLedger,
} from './openaiUsageLib.mjs';

afterAll(cleanup);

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
    expect(imageLedgerEntry({ image, refs: null, at: new Date(0) })).toMatchObject({ refs: null });
  });

  test('folds images by day with their kinds, skipping a broken line', () => {
    const img = { tool: 'generate-image', model: 'gpt-image-2.5-flare', requests: 1, images: 1 };
    const lines = [
      { ...img, at: '2026-12-01T09:00:00Z', size: '1536x1024', quality: 'high', refs: 2 },
      { ...img, at: '2026-12-01T10:00:00Z', size: '1536x1024', quality: 'high', refs: 2 },
      { ...img, at: '2026-12-01T11:00:00Z', size: '1024x1024', quality: 'medium', refs: 0 },
      { ...img, at: '2026-12-02T09:00:00Z', size: '1024x1024', quality: 'medium', refs: 0 },
    ].map((l) => JSON.stringify(l));
    const [image, next] = summarizeLedger([...lines, '{broken', ''].join('\n'));
    expect(next).toMatchObject({ day: '2026-12-02', images: 1 });
    expect(image).toEqual({
      day: '2026-12-01',
      images: 3,
      qualities: { high: 2, medium: 1 },
      kinds: { 'gpt-image-2.5-flare 1536x1024 high, 2 refs': 2, 'gpt-image-2.5-flare 1024x1024 medium': 1 },
    });
    expect(formatImages(image.images, image.kinds)).toBe(
      '3 images (gpt-image-2.5-flare 1536x1024 high, 2 refs ×2, gpt-image-2.5-flare 1024x1024 medium ×1)',
    );
  });

  test('a day line counts the images by quality', () => {
    expect(formatImageDay(31, { medium: 3, high: 28 })).toBe('31 images · high 28, medium 3');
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
    ];
    writeFileSync(join(repo, '.design-harness', 'openai-usage.jsonl'), lines.map((l) => JSON.stringify(l)).join('\n') + '\n');
    const r = run();
    expect(r.status).toBe(0);
    expect(r.stdout).toContain('2026-12-01  1 image · high 1');
    expect(r.stdout).toContain('Images: 1 image\n  gpt-image-2.5-flare 1536x1024 high, 1 ref ×1');
    expect(run(['--since', '2026-12-02']).stdout).toContain('Images: 0 images');
  });
});
