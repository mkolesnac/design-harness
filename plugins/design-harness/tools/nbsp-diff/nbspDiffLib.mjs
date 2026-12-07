/**
 * The pure half of `nbsp-diff`: count a file's non-breaking spaces and name the files
 * that lost some. Tested by `nbsp-diff.test.mjs`.
 *
 * A site keeps a number and its unit, or a short word and the next one, together with a
 * non-breaking space (the language preset's `nbspRules` say where), written three ways:
 * the U+00A0 character itself, the ` ` escape inside a JS expression (an Astro
 * prop), and `&nbsp;` in markup. The Write and Edit tools turn a literal U+00A0 into a
 * plain space, so a full-file rewrite can silently drop every one. The count is of all
 * three forms; a file whose count fell is reported, and the caller decides whether copy
 * was removed or a space was lost.
 */

const FORMS = [/ /g, /\\u00a0/gi, /&nbsp;/gi];

/** How many non-breaking spaces `text` holds, in any of the three forms. */
export function countNbsp(text) {
  if (!text) return 0;
  let n = 0;
  for (const re of FORMS) n += (text.match(re) || []).length;
  return n;
}

/**
 * Files whose count fell between `before` and `after` (maps of path → text; a
 * path missing from `before` is new and counts 0 there, one missing from `after`
 * was deleted and is skipped). Sorted by path.
 */
export function lostNbsp(before, after) {
  const out = [];
  for (const path of Object.keys(after).sort()) {
    if (after[path] === null || after[path] === undefined) continue;
    const was = countNbsp(before[path]);
    const now = countNbsp(after[path]);
    if (now < was) out.push({ path, before: was, after: now, lost: was - now });
  }
  return out;
}

/** Parse argv (without node, the script and `--surface`): `[--base <ref>] [path …]`. */
export function parseArgs(argv) {
  const opts = { base: 'HEAD', paths: [] };
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--base') {
      const v = argv[++i];
      if (!v || v.startsWith('--')) return { error: '--base needs a git ref' };
      opts.base = v;
    } else if (arg.startsWith('--')) {
      return { error: `unknown argument: ${arg}` };
    } else {
      opts.paths.push(arg);
    }
  }
  return opts;
}

/** The git pathspec of a surface's `srcGlob` (relative to the project root). */
export function srcPathspec(srcGlob) {
  return `:(glob)${srcGlob.replace(/^\.\//, '')}`;
}
