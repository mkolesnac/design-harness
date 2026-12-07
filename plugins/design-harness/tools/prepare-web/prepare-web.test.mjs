import { spawnSync } from 'node:child_process';
import { join } from 'node:path';

import { afterAll, describe, expect, test } from 'vitest';

import { loadSharp } from '../../lib/deps.mjs';
import { BIN, cleanup, tempDir } from '../../tests/helpers.mjs';
import { DEFAULT_QUALITY, parsePrepareWebArgs } from './prepareWebLib.mjs';

afterAll(cleanup);

describe('parsePrepareWebArgs', () => {
  test('defaults: quality 82, whitened, no resize, lossless alpha, no floor', () => {
    expect(parsePrepareWebArgs(['in.png', 'out.webp'])).toEqual({
      input: 'in.png',
      output: 'out.webp',
      quality: DEFAULT_QUALITY,
      whiten: true,
      width: null,
      alphaQuality: 100,
      alphaFloor: 0,
    });
  });

  test('reads every option', () => {
    expect(parsePrepareWebArgs(['a.png', 'b.webp', '--quality', '70', '--no-whiten', '--width', '800', '--alpha-quality', '90', '--alpha-floor', '96'])).toMatchObject({
      quality: 70,
      whiten: false,
      width: 800,
      alphaQuality: 90,
      alphaFloor: 96,
    });
  });

  test('refuses bad values, a missing file and an unknown option', () => {
    expect(parsePrepareWebArgs(['a.png']).error).toMatch(/^Usage/);
    expect(parsePrepareWebArgs(['a.png', 'b.webp', '--quality', '0']).error).toMatch(/--quality/);
    expect(parsePrepareWebArgs(['a.png', 'b.webp', '--width', '8']).error).toMatch(/--width/);
    expect(parsePrepareWebArgs(['a.png', 'b.webp', '--alpha-quality', '101']).error).toMatch(/--alpha-quality/);
    expect(parsePrepareWebArgs(['a.png', 'b.webp', '--alpha-floor', '255']).error).toMatch(/--alpha-floor/);
    expect(parsePrepareWebArgs(['a.png', 'b.webp', '--lossless']).error).toMatch(/unknown option --lossless/);
  });
});

test('the CLI stretches a drawing on warm paper to white', async () => {
  const dir = tempDir();
  const input = join(dir, 'drawing.png');
  const sharp = loadSharp();
  await sharp({ create: { width: 64, height: 48, channels: 3, background: '#faf7ed' } })
    .composite([{ input: { create: { width: 20, height: 10, channels: 3, background: '#1d1c1a' } }, left: 22, top: 19 }])
    .png()
    .toFile(input);
  const output = join(dir, 'web', 'drawing.webp');
  const r = spawnSync(process.execPath, [BIN, 'prepare-web', input, output, '--quality', '90'], { encoding: 'utf8' });
  expect(r.stderr).toBe('');
  expect(r.status).toBe(0);
  expect(r.stdout).toMatch(/^paper rgb\(250, 247, 237\) → white/);
  const { data } = await sharp(output).raw().toBuffer({ resolveWithObject: true });
  expect(data[0]).toBeGreaterThanOrEqual(253);
  expect(data[2]).toBeGreaterThanOrEqual(253);
});
