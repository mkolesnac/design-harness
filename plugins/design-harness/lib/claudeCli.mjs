/**
 * Helpers shared by the tools that call the Claude Code CLI headless
 * (`claude -p … --output-format json`): `blind-read` and `evaluate-copy`.
 * Each tool builds its own call and spawns the CLI itself, outside the
 * repository; these read its JSON result and bound how many run at once.
 */

/**
 * The answer's text from the CLI's `--output-format json` result: its
 * structured output (as JSON text), or the result text when there is none.
 * Throws on a result the CLI marks as an error, naming it.
 * @param {{ is_error?: boolean, result?: string, structured_output?: object, subtype?: string }} data
 */
export function cliReplyText(data) {
  if (!data || data.is_error) throw new Error(`the CLI answered with an error (${data?.subtype ?? 'no result'}: ${String(data?.result ?? '').slice(0, 200)})`);
  if (data.structured_output && typeof data.structured_output === 'object') return JSON.stringify(data.structured_output);
  if (typeof data.result === 'string' && data.result.trim()) return data.result;
  throw new Error('the CLI returned no verdict');
}

/**
 * The tokens a call took in and gave out, from the CLI's JSON result. The input counts
 * every token sent, cached or not, so what a reader was sent shows whatever the cache made
 * it cost. A count the result does not give is 0.
 * @param {{ usage?: Record<string, unknown> }} data
 * @returns {{ input: number, output: number }}
 */
export function tokensOf(data) {
  const count = (key) => Number(data?.usage?.[key]) || 0;
  return {
    input: count('input_tokens') + count('cache_creation_input_tokens') + count('cache_read_input_tokens'),
    output: count('output_tokens'),
  };
}

/**
 * Runs `worker` over `items` with at most `limit` in flight, results in input order.
 * @template T, R
 * @param {T[]} items
 * @param {number} limit
 * @param {(item: T, index: number) => Promise<R>} worker
 * @returns {Promise<R[]>}
 */
export async function mapLimit(items, limit, worker) {
  const results = new Array(items.length);
  let next = 0;
  const run = async () => {
    while (next < items.length) {
      const i = next++;
      results[i] = await worker(items[i], i);
    }
  };
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, run));
  return results;
}
