/**
 * Words in a file or folder path that would tell a blind reader which picture
 * or page is which side of a comparison (ours, a craft-bar crop, today's page,
 * a new one). `page-set` refuses an output folder that holds one; `blind-set`
 * shares the same list and tokeniser.
 */

/** Words that name a side of a picture comparison. */
export const SIDE_WORDS = new Set([
  'ours', 'our', 'mine', 'theirs', 'craft', 'craftbar', 'anchor', 'anchors', 'reference',
  'references', 'rejected', 'liked', 'competitor', 'competitors', 'candidate', 'candidates',
]);

/** Lower-case word tokens of a path fragment, digits-only and one- or two-letter tokens dropped. */
export function pathTokens(fragment) {
  return fragment
    .toLowerCase()
    .split(/[^\p{L}\p{N}]+/u)
    .filter((t) => t.length >= 3 && !/^\d+$/.test(t));
}
