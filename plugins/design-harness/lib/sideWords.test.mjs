import { describe, expect, test } from 'vitest';

import { pathTokens, SIDE_WORDS } from './sideWords.mjs';

describe('pathTokens and SIDE_WORDS', () => {
  test('lower-case words of three letters or more, digits-only tokens dropped', () => {
    expect(pathTokens('/tmp/Run-12/ours_c1/Craft-Stripe 2.png')).toEqual(['tmp', 'run', 'ours', 'craft', 'stripe', 'png']);
  });

  test('the side words name a side of a comparison', () => {
    for (const w of ['ours', 'craft', 'anchor', 'candidate', 'competitors']) expect(SIDE_WORDS.has(w)).toBe(true);
    expect(SIDE_WORDS.has('understand')).toBe(false);
  });
});
