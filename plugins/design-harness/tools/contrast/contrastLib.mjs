/**
 * Pure half of `contrast` — WCAG contrast of hex colour pairs, rated against
 * the floors a design pass checks: 4.5 : 1 (text), 3 : 1 (large text and UI
 * parts) and 1.3 : 1 (a ground told apart from what it sits on). Tested by
 * `contrast.test.mjs`.
 *
 * It exists because design runs kept writing the same luminance function in
 * several agents to check a palette's pairs; the formula itself lives in
 * `lightestPixelLib.mjs`.
 */
import { contrast, hexLuminance } from '../lightest-pixel/lightestPixelLib.mjs';

export const FLOORS = [
  { name: 'text', ratio: 4.5 },
  { name: 'large/UI', ratio: 3 },
  { name: 'ground', ratio: 1.3 },
];

const HEX = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i;

/** `#abc` / `abc` / `#aabbcc` → `#aabbcc`, or null when it is not a hex colour. */
export function normalizeHex(value) {
  const m = HEX.exec(value.trim());
  if (!m) return null;
  const h = m[1].length === 3 ? [...m[1]].map((c) => c + c).join('') : m[1];
  return `#${h.toLowerCase()}`;
}

/**
 * Reads pairs from the arguments: each pair is two hex colours (foreground,
 * then background); the first may carry a label as `label=#hex`. `--pair` is
 * accepted before a pair and ignored, so `a b --pair c d` reads as two pairs.
 * Returns `{ pairs: [{ label, fg, bg }] }` or `{ error }`.
 */
export function parseContrastArgs(argv) {
  const tokens = argv.filter((t) => t !== '--pair');
  if (tokens.length === 0 || tokens.length % 2 !== 0) {
    return { error: "give colours in pairs: <fg> <bg> [<fg> <bg> …], the first of a pair optionally as label=#hex; quote each colour ('#fff'): in the shell an unquoted # after a space starts a comment, which drops the rest of the line" };
  }
  const pairs = [];
  for (let i = 0; i < tokens.length; i += 2) {
    const [first, second] = [tokens[i], tokens[i + 1]];
    const eq = first.lastIndexOf('=');
    const label = eq > 0 ? first.slice(0, eq) : '';
    const fg = normalizeHex(eq > 0 ? first.slice(eq + 1) : first);
    const bg = normalizeHex(second);
    if (!fg) return { error: `not a hex colour: ${first}` };
    if (!bg) return { error: `not a hex colour: ${second}` };
    pairs.push({ label, fg, bg });
  }
  return { pairs };
}

/** The pair's ratio and, per floor, whether it clears it. */
export function ratePair({ fg, bg }) {
  const ratio = contrast(hexLuminance(fg), hexLuminance(bg));
  return { ratio, passes: FLOORS.map((f) => ({ name: f.name, ok: ratio >= f.ratio })) };
}

/** One line per pair: `4.16  text ✗  large/UI ✓  ground ✓  muted: #6e7a74 on #f7f7f4`. */
export function formatPair(pair) {
  const { ratio, passes } = ratePair(pair);
  const marks = passes.map((p) => `${p.name} ${p.ok ? '✓' : '✗'}`).join('  ');
  const name = pair.label ? `${pair.label}: ` : '';
  return `${ratio.toFixed(2).padStart(5)}  ${marks}  ${name}${pair.fg} on ${pair.bg}`;
}
