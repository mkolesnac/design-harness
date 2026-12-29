import { spawnSync } from 'node:child_process';
import { join } from 'node:path';

import { afterAll, describe, expect, test } from 'vitest';

import { loadSharp } from '../../lib/deps.mjs';
import { BIN, cleanup, tempDir } from '../../tests/helpers.mjs';
import { clearFaintAlpha, DEFAULT_QUALITY, detectPaperColour, parsePrepareWebArgs, stretchPixels, whiteStretchMultipliers } from './prepareWebLib.mjs';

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

// A drawing on noisy paper: r alternates 249/251, g 245/247, b stays 237, with
// a block of ink inside the top-left corner patch and a stroke across the middle.
function paperImage({ width = 60, height = 50, channels = 3 } = {}) {
  const data = new Uint8Array(width * height * channels)
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const i = (y * width + x) * channels
      const odd = (x + y) % 2 === 1
      const ink = (x < 10 && y < 10) || y === 25
      data[i] = ink ? 25 : odd ? 251 : 249
      data[i + 1] = ink ? 28 : odd ? 247 : 245
      data[i + 2] = ink ? 24 : 237
      if (channels === 4) data[i + 3] = 200
    }
  }
  return { data, width, height, channels }
}

describe('detectPaperColour', () => {
  test('finds the paper through noise and ink in a corner', () => {
    const { data, width, height, channels } = paperImage()
    expect(detectPaperColour(data, width, height, channels)).toEqual({ r: 250, g: 246, b: 237 })
  })

  test('reads RGBA data, ignoring alpha', () => {
    const { data, width, height, channels } = paperImage({ channels: 4 })
    expect(detectPaperColour(data, width, height, channels)).toEqual({ r: 250, g: 246, b: 237 })
  })

  test('ink filling most of one corner does not win over the other three', () => {
    const width = 40
    const height = 40
    const data = new Uint8Array(width * height * 3).fill(240)
    for (let y = 0; y < 20; y++) for (let x = 0; x < 20; x++) data.fill(30, (y * width + x) * 3, (y * width + x) * 3 + 3)
    expect(detectPaperColour(data, width, height, 3)).toEqual({ r: 240, g: 240, b: 240 })
  })
})

describe('whiteStretchMultipliers', () => {
  test('maps each paper channel to 255', () => {
    const m = whiteStretchMultipliers({ r: 250, g: 247, b: 237 })
    expect(250 * m.r).toBeCloseTo(255)
    expect(247 * m.g).toBeCloseTo(255)
    expect(237 * m.b).toBeCloseTo(255)
  })

  test('rejects a black channel', () => {
    expect(() => whiteStretchMultipliers({ r: 250, g: 0, b: 237 })).toThrow(/channel g/)
  })
})

describe('clearFaintAlpha', () => {
  test('clears pixels fainter than the floor and keeps the rest, counting only those it changed', () => {
    const data = new Uint8Array([200, 200, 200, 40, 10, 20, 30, 96, 0, 0, 0, 0, 255, 250, 240, 255, 90, 90, 90, 95])
    expect(clearFaintAlpha(data, 96)).toBe(2)
    expect(Array.from(data)).toEqual([0, 0, 0, 0, 10, 20, 30, 96, 0, 0, 0, 0, 255, 250, 240, 255, 0, 0, 0, 0])
  })
})

describe('stretchPixels', () => {
  test('paper goes white, brighter-than-paper clamps, ink barely moves, alpha is kept', () => {
    const m = whiteStretchMultipliers({ r: 250, g: 246, b: 237 })
    const data = new Uint8Array([250, 246, 237, 200, 255, 255, 255, 10, 25, 28, 24, 255])
    expect(Array.from(stretchPixels(data, 4, m))).toEqual([255, 255, 255, 200, 255, 255, 255, 10, 26, 29, 26, 255])
  })

  test('does not change the input', () => {
    const data = new Uint8Array([100, 100, 100])
    stretchPixels(data, 3, { r: 2, g: 2, b: 2 })
    expect(Array.from(data)).toEqual([100, 100, 100])
  })
})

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
