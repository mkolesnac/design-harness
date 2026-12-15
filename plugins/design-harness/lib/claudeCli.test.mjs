import { expect, test } from 'vitest';

import { cliReplyText, mapLimit, tokensOf } from './claudeCli.mjs';

test('cliReplyText takes the structured output, else the result text, and refuses an error result', () => {
  expect(JSON.parse(cliReplyText({ is_error: false, structured_output: { verdict: 'natural' }, result: '' }))).toEqual({ verdict: 'natural' });
  expect(cliReplyText({ is_error: false, result: '{"verdict":"awkward"}' })).toBe('{"verdict":"awkward"}');
  expect(() => cliReplyText({ is_error: true, subtype: 'error_max_turns', result: 'x' })).toThrow(/error_max_turns/);
  expect(() => cliReplyText({ is_error: false, result: '' })).toThrow(/no verdict/);
  expect(() => cliReplyText(null)).toThrow(/no result/);
});

test('tokensOf counts every token sent, cached or not, and 0 for what the result does not give', () => {
  expect(tokensOf({ usage: { input_tokens: 4, cache_creation_input_tokens: 1200, cache_read_input_tokens: 3800, output_tokens: 110 } })).toEqual({ input: 5004, output: 110 });
  expect(tokensOf({ usage: { output_tokens: 7 } })).toEqual({ input: 0, output: 7 });
  expect(tokensOf({})).toEqual({ input: 0, output: 0 });
});

test('mapLimit keeps input order and never runs more than the limit at once', async () => {
  let live = 0;
  let peak = 0;
  const out = await mapLimit([30, 10, 20, 5], 2, async (ms, i) => {
    live++;
    peak = Math.max(peak, live);
    await new Promise((r) => setTimeout(r, ms));
    live--;
    return i;
  });
  expect(out).toEqual([0, 1, 2, 3]);
  expect(peak).toBe(2);
  expect(await mapLimit([], 3, async () => 1)).toEqual([]);
});
