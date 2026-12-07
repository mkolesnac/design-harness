import { describe, expect, test } from 'vitest';

import { HarnessError } from './errors.mjs';
import { ffmpeg, ffmpegAvailable, ffmpegProbe, requireFfmpeg } from './ffmpeg.mjs';

describe('ffmpeg from PATH', () => {
  const missing = '/nonexistent/ffmpeg-for-a-test';

  test('a missing binary is reported, never a bare ENOENT', () => {
    expect(ffmpegAvailable(missing)).toBe(false);
    expect(() => requireFfmpeg('animate', missing)).toThrow(HarnessError);
    expect(() => requireFfmpeg('animate', missing)).toThrow(/animate needs ffmpeg on PATH/);
    expect(() => ffmpeg(['-version'], missing)).toThrow(/must be on PATH/);
    expect(() => ffmpegProbe('/x.mp4', missing)).toThrow(/must be on PATH/);
  });

  test('a binary that runs is available', () => {
    // `true` stands in for a binary that runs and exits 0.
    expect(ffmpegAvailable('true')).toBe(true);
  });
});
