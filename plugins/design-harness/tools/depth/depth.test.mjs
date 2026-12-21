import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { afterAll, describe, expect, test } from 'vitest';

import { loadSharp } from '../../lib/deps.mjs';
import {
  DEPTH_ENDPOINT,
  buildDepthRequest,
  defaultSoften,
  depthImageUrl,
  fakeDepth,
  formatDepth,
  growNear,
  parseDepthArgs,
  readDepth,
} from './depthLib.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));

describe('parseDepthArgs', () => {
  test('a picture and its --out', () => {
    expect(parseDepthArgs(['p.png', '--out', 'd.png'])).toEqual({ input: 'p.png', out: 'd.png', soften: null, json: false });
  });
  test('--soften and --json', () => {
    expect(parseDepthArgs(['p.jpg', '--out', 'd.png', '--soften', '8', '--json'])).toMatchObject({ soften: 8, json: true });
  });
  test('refuses what it cannot do', () => {
    expect(parseDepthArgs(['p.png']).error).toMatch(/--out/);
    expect(parseDepthArgs(['--out', 'd.png']).error).toMatch(/picture/);
    expect(parseDepthArgs(['p.png', '--out', 'd.jpg']).error).toMatch(/\.png/);
    expect(parseDepthArgs(['p.png', '--out', 'd.png', '--soften', '-1']).error).toMatch(/soften/);
    expect(parseDepthArgs(['p.png', 'q.png', '--out', 'd.png']).error).toMatch(/one picture/);
    expect(parseDepthArgs(['p.png', '--out', 'd.png', '--wide']).error).toMatch(/unknown/);
  });
});

describe('the request and the answer', () => {
  test('asks Depth Anything v2 for the picture as a data URI', () => {
    expect(buildDepthRequest('data:image/png;base64,AA')).toEqual({
      endpoint: DEPTH_ENDPOINT,
      body: { image_url: 'data:image/png;base64,AA' },
    });
    expect(DEPTH_ENDPOINT).toBe('fal-ai/image-preprocessors/depth-anything/v2');
  });
  test('finds the depth picture in either shape fal answers with', () => {
    expect(depthImageUrl({ image: { url: 'https://x/a.png' } })).toBe('https://x/a.png');
    expect(depthImageUrl({ images: [{ url: 'https://x/b.png' }] })).toBe('https://x/b.png');
    expect(depthImageUrl({})).toBeNull();
    expect(depthImageUrl(null)).toBeNull();
  });
});

describe('softening and reading', () => {
  test('edges grow by about 0.4% of the width, never under 2 px', () => {
    expect(defaultSoften(1536)).toBe(6);
    expect(defaultSoften(200)).toBe(2);
  });
  test('growing the near parts keeps a ramp smooth and widens a near block', () => {
    const w = 40;
    const h = 30;
    const ramp = Uint8Array.from({ length: w * h }, (_, i) => Math.floor(i / w) * 8);
    const grown = growNear(ramp, w, h, 3);
    expect(grown[10 * w + 5]).toBe(13 * 8); // each row takes the value three rows nearer
    expect(grown[29 * w + 5]).toBe(29 * 8);
    const block = new Uint8Array(w * h);
    for (let y = 10; y < 20; y += 1) for (let x = 10; x < 20; x += 1) block[y * w + x] = 250;
    const wide = growNear(block, w, h, 2);
    expect(wide[15 * w + 8]).toBe(250);
    expect(wide[15 * w + 7]).toBe(0);
    expect(growNear(block, w, h, 0)).toEqual(block);
  });

  test('a map near at the bottom reads as ordinary', () => {
    const r = readDepth(fakeDepth(100, 100), { width: 100, height: 100 });
    expect(r.bottom).toBeGreaterThan(r.top);
    expect(r.nearAtTop).toBe(false);
  });
  test('a map near at the top is flagged for a look', () => {
    const flipped = fakeDepth(100, 100).reverse();
    const r = readDepth(flipped, { width: 100, height: 100 });
    expect(r.nearAtTop).toBe(true);
    const lines = formatDepth({ out: '/x/d.png', width: 100, height: 100, soften: 2, reading: r, requestId: 'abc', fake: false });
    expect(lines[0]).toBe('DEPTH: /x/d.png (100x100, near light, far dark; edges grown 2 px; fal request abc)');
    expect(lines[2]).toMatch(/^ {2}✗ the top reads nearer/);
  });
});

describe('the CLI, in the fake mode', () => {
  const dir = mkdtempSync(join(tmpdir(), 'depth-test-'));
  afterAll(() => rmSync(dir, { recursive: true, force: true }));

  test('writes a one-channel map the picture’s size', async () => {
    const sharp = loadSharp();
    const picture = join(dir, 'painting.png');
    await sharp({ create: { width: 240, height: 160, channels: 3, background: '#e8dcc8' } }).png().toFile(picture);
    const out = join(dir, 'maps', 'depth.png');
    const stdout = execFileSync(process.execPath, [join(HERE, 'depth.mjs'), picture, '--out', out], {
      env: { ...process.env, DESIGN_HARNESS_IMAGE_FAKE: '1', FAL_KEY: '' },
      encoding: 'utf8',
    });
    expect(stdout).toMatch(/^DEPTH: .*depth\.png \(240x160, near light, far dark; edges grown 2 px; fake synthetic map/);
    const meta = await sharp(out).metadata();
    expect([meta.width, meta.height, meta.channels]).toEqual([240, 160, 1]);
  });

  test('without the fake mode and without a key it stops and says where the key goes', () => {
    let error;
    try {
      execFileSync(process.execPath, [join(HERE, 'depth.mjs'), join(dir, 'painting.png'), '--out', join(dir, 'd.png')], {
        env: { ...process.env, DESIGN_HARNESS_IMAGE_FAKE: '', FAL_KEY: '' },
        encoding: 'utf8',
        stdio: 'pipe',
      });
    } catch (err) {
      error = err;
    }
    expect(error.status).toBe(1);
    expect(error.stderr).toMatch(/no fal\.ai key/);
  });
});
