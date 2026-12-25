import { describe, expect, test } from 'vitest';

import { callUsage, dearCalls } from './evaluateCopyLib.mjs';

describe('callUsage', () => {
  test('reads the price, the turns and the tokens of a CLI result', () => {
    const data = {
      total_cost_usd: 0.47,
      num_turns: 3,
      usage: { input_tokens: 12, cache_creation_input_tokens: 70000, cache_read_input_tokens: 900, output_tokens: 400 },
    };
    expect(callUsage(data, 5000, 'A sentence')).toEqual({
      what: 'A sentence',
      costUsd: 0.47,
      turns: 3,
      inputTokens: 12,
      cacheWriteTokens: 70000,
      cacheReadTokens: 900,
      outputTokens: 400,
      ms: 5000,
    });
  });

  test('gives zeros where the result lacks a field', () => {
    expect(callUsage({}, 10, 'x')).toMatchObject({ costUsd: 0, turns: 0, inputTokens: 0, outputTokens: 0 });
    expect(callUsage(null, 10, 'x').costUsd).toBe(0);
  });
});

describe('dearCalls', () => {
  const call = (what, costUsd) => ({ what, costUsd });

  test('names the calls over five times the median', () => {
    const calls = [call('a', 0.02), call('b', 0.03), call('c', 0.02), call('d', 0.47)];
    expect(dearCalls(calls)).toEqual([{ what: 'd', costUsd: 0.47, timesMedian: 18.8 }]);
  });

  test('names none in an even run, and none with fewer than three priced calls', () => {
    expect(dearCalls([call('a', 0.02), call('b', 0.03), call('c', 0.025)])).toEqual([]);
    expect(dearCalls([call('a', 0.02), call('b', 0.5)])).toEqual([]);
  });
});
