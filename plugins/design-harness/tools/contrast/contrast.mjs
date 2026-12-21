#!/usr/bin/env node
/**
 * contrast — WCAG contrast of hex colour pairs, rated against the 4.5 : 1 text
 * floor, the 3 : 1 large-text/UI floor and the 1.3 : 1 ground check, whether
 * two strong hues clash, and whether the ground is too loud for running text.
 *
 * Usage:
 *   design-harness contrast '#6E7A74' '#F7F7F4' [--pair '#FFFFFF' '#099268' …]
 *   design-harness contrast 'muted=#6E7A74' '#F7F7F4' 'button=#FFFFFF' '#099268'
 *
 * Each pair is foreground then background; the foreground may carry a label as
 * `label=#hex`. Two fields that meet are given as a pair too. Prints one line
 * per pair: the ratio, a mark per floor, `hues ✗` where both colours are
 * strong (OKLCH chroma 0.10 or more) and their hues 60° or more apart — text
 * or a thin line in one strong hue on another, whose edge flickers whatever
 * the ratio —; `running text ✗` where the ground is loud (OKLCH chroma 0.13 or
 * more at lightness 0.40 or more: a headline, a label or a button may sit on
 * it, running text may not, whatever the ratio), and each colour's chroma. Two strong fields that meet are
 * judged by the `ground` mark, which keeps them apart in lightness. A colour
 * read off a screenshot is `lightest-pixel`'s job; this one takes the
 * palette's values.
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
