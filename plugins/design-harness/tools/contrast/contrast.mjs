#!/usr/bin/env node
/**
 * contrast — WCAG contrast of hex colour pairs, rated against the 4.5 : 1 text
 * floor, the 3 : 1 large-text/UI floor and the 1.3 : 1 ground check.
 *
 * Usage:
 *   design-harness contrast '#6E7A74' '#F7F7F4' [--pair '#FFFFFF' '#099268' …]
 *   design-harness contrast 'muted=#6E7A74' '#F7F7F4' 'button=#FFFFFF' '#099268'
 *
 * Each pair is foreground then background; the foreground may carry a label as
 * `label=#hex`. Prints one line per pair. A colour read off a screenshot is
 * `lightest-pixel`'s job; this one takes the palette's values.
 *
 * Exit codes: 0 printed · 1 bad arguments. The pure half is `contrastLib.mjs`,
 * tested by `contrast.test.mjs`.
 */
import { formatPair, parseContrastArgs } from './contrastLib.mjs';

const parsed = parseContrastArgs(process.argv.slice(2));
if (parsed.error) {
  console.error(`contrast: ${parsed.error}`);
  process.exit(1);
}
for (const pair of parsed.pairs) console.log(formatPair(pair));
