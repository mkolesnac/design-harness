/**
 * Pure half of the `warn-lost-nbsp` hook (`hooks/warn-lost-nbsp.mjs`): which written
 * files it judges, and the line it prints.
 *
 * The Write and Edit tools turn U+00A0 into a plain space, so a non-breaking space
 * typed into a file through them is silently lost (a full-file rewrite of a home
 * page once dropped every one). The hook judges a file only when it lies under a
 * surface's source — `<root>/src/**` of a surface of the settings file (relative to
 * the project root) — and warns
 * when the file holds fewer non-breaking spaces than its committed copy.
 */
import { matchesGlob, relative, sep } from 'node:path';

const FORMS = [/\u00a0/g, /\\u00a0/gi, /&nbsp;/gi];

/**
 * How many non-breaking spaces `text` holds, in any of the three forms they are written in:
 * the U+00A0 character, its `\u00a0` escape inside a JS expression, and `&nbsp;` in markup.
 */
export function countNbsp(text) {
  if (!text) return 0;
  let n = 0;
  for (const re of FORMS) n += (text.match(re) || []).length;
  return n;
}

/** `path` relative to `root` with forward slashes, or null when it lies outside. */
export function relativeTo(root, path) {
  const rel = relative(root, path);
  if (!rel || rel.startsWith('..') || rel.startsWith(sep) || /^[A-Za-z]:/.test(rel)) return null;
  return rel.split(sep).join('/');
}

/** A surface's source glob, `<root>/src/**`, or null without a root. */
export function srcGlobOf(surface) {
  if (!surface || typeof surface !== 'object') return null;
  if (typeof surface.root !== 'string' || !surface.root) return null;
  const root = surface.root.replace(/^\.\/?/, '').replace(/\/+$/, '');
  return root ? `${root}/src/**` : 'src/**';
}

/**
 * The first surface whose source glob matches `rel` (a path relative to the project
 * root), as `{ name, srcGlob }`, or null. A settings file that is not an object, a
 * surface without a `root`, and a glob that does not parse are skipped.
 */
export function surfaceForFile(rel, settings) {
  if (!rel || !settings || typeof settings !== 'object') return null;
  const surfaces = settings.surfaces;
  if (!surfaces || typeof surfaces !== 'object') return null;
  for (const [name, surface] of Object.entries(surfaces)) {
    const srcGlob = srcGlobOf(surface);
    const glob = srcGlob ? srcGlob.replace(/^\.\//, '') : '';
    if (!glob) continue;
    try {
      if (matchesGlob(rel, glob)) return { name, srcGlob };
    } catch {
      // an unparsable glob scopes nothing
    }
  }
  return null;
}

/**
 * The warning line. `preset` is the surface language's preset (lib/languages/<code>.mjs)
 * or null; its `nbspRules` say where the language keeps a non-breaking space.
 */
export function nbspWarning({ rel, now, was, preset }) {
  let line =
    `${rel} now has ${now} non-breaking spaces; the committed copy has ${was}. ` +
    'Write and Edit turn U+00A0 into a plain space — write it as the \\u00a0 escape inside a JS expression, or as &nbsp; in markup, and restore the lost ones.';
  const rules = Array.isArray(preset?.nbspRules) ? preset.nbspRules.map((r) => r && r.what).filter(Boolean) : [];
  if (rules.length) line += ` ${preset.name || preset.code} keeps one ${rules.join('; ')} (the language preset's nbspRules).`;
  return line;
}
