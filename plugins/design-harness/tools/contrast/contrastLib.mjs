/**
 * Pure half of `contrast` — WCAG contrast of hex colour pairs, rated against
 * the floors a design pass checks: 4.5 : 1 (text), 3 : 1 (large text and UI
 * parts) and 1.3 : 1 (a ground told apart from what it sits on); and whether
 * the pair's hues clash: both colours strong (OKLCH chroma 0.10 or more) and
 * their hues 60° or more apart, so that text or a thin line in the one on the
 * other flickers at its edge whatever the ratio (red on blue, green on red).
 * Two strong fields that meet are judged by the ground floor. Tested by
 * `contrast.test.mjs`.
 *
 * It exists because design runs kept writing the same luminance function in
 * several agents to check a palette's pairs.
 */
import { oklch } from '../vision/visionLib.mjs';

const lin = (v) => {
  const c = v / 255;
  return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
};

/** WCAG 2.x relative luminance of an sRGB colour, channels 0–255. */
export const luminance = (r, g, b) => 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);

/** Luminance of `#rrggbb`. */
export function hexLuminance(hex) {
  const c = hex.replace('#', '');
  return luminance(parseInt(c.slice(0, 2), 16), parseInt(c.slice(2, 4), 16), parseInt(c.slice(4, 6), 16));
}

/** WCAG contrast ratio of two luminances (≥ 1). */
export const contrast = (a, b) => (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);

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

/** A colour is strong from this OKLCH chroma up: tinted neutrals sit near 0.01–0.03, accents near 0.12–0.20. */
export const STRONG_CHROMA = 0.1;
/**
 * A colour is loud from this OKLCH chroma and this lightness up: strong colour
 * that glows (a vivid blue, an orange, a lime at full strength), not a deep dark
 * of a hue nor a pale or muted tint. Running text — more than two lines: a
 * lead, a list, a card's body — never sits on a loud ground, whatever its
 * ratio.
 */
export const LOUD_CHROMA = 0.13;
export const LOUD_LIGHTNESS = 0.4;

/** Whether an OKLCH colour `{ L, C }` is loud. */
export const isLoud = ({ L, C }) => C >= LOUD_CHROMA && L >= LOUD_LIGHTNESS;

/** Two strong hues this many degrees apart or more clash. */
export const CLASH_HUE = 60;

/** `#rrggbb` → its OKLCH `{ L, C, h }`. */
export function hexOklch(hex) {
  const c = hex.replace('#', '');
  return oklch(parseInt(c.slice(0, 2), 16), parseInt(c.slice(2, 4), 16), parseInt(c.slice(4, 6), 16));
}

/** The angle between two hues, 0–180. */
export const hueDistance = (a, b) => {
  const d = Math.abs(a - b) % 360;
  return d > 180 ? 360 - d : d;
};

/** Whether two colours clash: both strong, their hues far apart. */
export function clashes(fg, bg) {
  return fg.C >= STRONG_CHROMA && bg.C >= STRONG_CHROMA && hueDistance(fg.h, bg.h) >= CLASH_HUE;
}

/** The pair's ratio; per floor, whether it clears it; each colour's OKLCH; whether the hues clash; and whether the ground is loud. */
export function ratePair({ fg, bg }) {
  const ratio = contrast(hexLuminance(fg), hexLuminance(bg));
  const f = hexOklch(fg);
  const b = hexOklch(bg);
  return {
    ratio,
    passes: FLOORS.map((fl) => ({ name: fl.name, ok: ratio >= fl.ratio })),
    fg: f,
    bg: b,
    clash: clashes(f, b),
    loudGround: isLoud(b),
  };
}

/**
 * One line per pair: `4.16  text ✗  large/UI ✓  ground ✓  hues ✓  running text ✓  muted: #6e7a74 on #f7f7f4  (chroma 0.02 on 0.00)`.
 * `running text ✗` says the ground is loud: a headline, a label or a button may
 * sit on it, running text may not.
 */
export function formatPair(pair) {
  const { ratio, passes, fg, bg, clash, loudGround } = ratePair(pair);
  const marks = [...passes.map((p) => `${p.name} ${p.ok ? '✓' : '✗'}`), `hues ${clash ? '✗' : '✓'}`, `running text ${loudGround ? '✗' : '✓'}`].join('  ');
  const name = pair.label ? `${pair.label}: ` : '';
  return `${ratio.toFixed(2).padStart(5)}  ${marks}  ${name}${pair.fg} on ${pair.bg}  (chroma ${fg.C.toFixed(2)} on ${bg.C.toFixed(2)})`;
}
