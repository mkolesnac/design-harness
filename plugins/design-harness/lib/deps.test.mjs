import { describe, expect, test } from 'vitest';

import { HarnessError } from './errors.mjs';
import { loadResvg, loadSharp } from './deps.mjs';
import { cleanup, tempDir } from '../tests/helpers.mjs';

describe('the plugin dependencies', () => {
  test("sharp and resvg load from the plugin's own node_modules", async () => {
    const sharp = loadSharp();
    const png = await sharp({ create: { width: 2, height: 2, channels: 3, background: '#1f6f5c' } }).png().toBuffer();
    expect((await sharp(png).metadata()).width).toBe(2);
    expect(typeof loadResvg().Resvg).toBe('function');
  });

  test('a plugin root without them is a HarnessError that says how to install', () => {
    const root = tempDir('dh-nodeps-');
    try {
      expect(() => loadSharp(root)).toThrow(HarnessError);
      expect(() => loadSharp(root)).toThrow(/npm ci/);
    } finally {
      cleanup();
    }
  });
});
