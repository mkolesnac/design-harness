#!/usr/bin/env node
/**
 * nbsp-diff — which changed files of a surface's source lost non-breaking spaces.
 *
 *   design-harness nbsp-diff [--surface NAME]                 # every changed file under srcGlob against HEAD
 *   design-harness nbsp-diff [--surface NAME] --base main     # against another ref (a branch's whole diff)
 *   design-harness nbsp-diff <path> …                         # only these files (relative to the project root)
 *
 * The files checked are those `git diff --name-only <base>` and the untracked files name
 * under the surface's `srcGlob` (`surfaces.<s>.srcGlob`; `--surface`, else the settings' first
 * `site` surface). It counts U+00A0, the ` ` escape and `&nbsp;` in each file at the
 * base and in the working tree, and prints every file whose count fell, with both counts.
 * Run it after a full-file rewrite of the site's source: the Write and Edit tools turn a
 * literal U+00A0 into a plain space. A fall can also be copy that was removed on purpose,
 * so it reports rather than gates. A file moved since the base is new at its new path
 * (counted 0 there), so pass `--base` to a ref after the move to check what a rewrite of
 * it lost.
 *
 * Exit 0 none lost · 1 some file lost one (listed) · 2 bad arguments, no surface to scope
 * by, or git failed.
 *
 * The pure half is `nbspDiffLib.mjs`, tested by `nbsp-diff.test.mjs`.
 */
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { resolveSurface, runMain, takeSurfaceOption } from '../../lib/browser/surface.mjs';
import { projectRoot } from '../../lib/projectRoot.mjs';
import { lostNbsp, parseArgs, srcPathspec } from './nbspDiffLib.mjs';

const USAGE = 'usage: design-harness nbsp-diff [--surface NAME] [--base <ref>] [path …]';

function git(args, cwd) {
  // stderr is dropped: `git show <base>:<path>` of a file new since the base fails by design.
  return execFileSync('git', args, { cwd, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024, stdio: ['ignore', 'pipe', 'ignore'] });
}

async function main() {
  const { surface: surfaceName, rest } = takeSurfaceOption(process.argv.slice(2));
  const opts = parseArgs(rest);
  if (opts.error) {
    console.error(`nbsp-diff: ${opts.error}\n${USAGE}`);
    return 2;
  }
  const root = projectRoot();
  let paths = opts.paths;
  let scope = 'the given files';
  if (opts.paths.length === 0) {
    const found = await resolveSurface({ surface: surfaceName });
    if (!found) {
      console.error(`nbsp-diff: no settings file to take the surface's srcGlob from; give the files to check\n${USAGE}`);
      return 2;
    }
    const spec = srcPathspec(found.surface.srcGlob);
    scope = `surfaces.${found.name}.srcGlob (${found.surface.srcGlob})`;
    try {
      const changed = git(['diff', '--name-only', opts.base, '--', spec], root);
      const untracked = git(['ls-files', '--others', '--exclude-standard', '--', spec], root);
      paths = [...new Set([...changed.split('\n'), ...untracked.split('\n')].filter(Boolean))];
    } catch (err) {
      console.error(`nbsp-diff: git diff against ${opts.base} failed: ${err.message}`);
      return 2;
    }
  }
  const before = {};
  const after = {};
  for (const p of paths) {
    try {
      before[p] = git(['show', `${opts.base}:${p}`], root);
    } catch {
      before[p] = '';
    }
    const abs = resolve(root, p);
    after[p] = existsSync(abs) ? readFileSync(abs, 'utf8') : null;
  }
  const lost = lostNbsp(before, after);
  if (lost.length === 0) {
    console.log(`nbsp-diff: no file lost a non-breaking space against ${opts.base} (${paths.length} checked, ${scope})`);
    return 0;
  }
  for (const f of lost) console.log(`${f.path}: ${f.before} → ${f.after} (lost ${f.lost})`);
  return 1;
}

runMain('nbsp-diff', main);
