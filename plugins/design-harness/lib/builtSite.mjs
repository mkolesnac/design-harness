/**
 * Where a site's build leaves its pages, and whether they are the build of the source as
 * it is now. Read by `setup` (a built page's language) and by `load-speed`, which
 * measures the built pages and never a dev server's.
 */
import { execFileSync } from 'node:child_process';
import { existsSync, statSync } from 'node:fs';
import { dirname, join, resolve, sep } from 'node:path';

/** The front page of a static build, relative to the surface's root, by framework habit. */
export const BUILT_PAGES = ['dist/index.html', 'build/index.html', 'out/index.html', '.output/public/index.html', 'build/client/index.html'];

/** The folder of the surface's built pages, or null where no build left any. */
export function builtFolder(root, exists = existsSync) {
  const page = BUILT_PAGES.map((p) => join(root, p)).find((p) => exists(p));
  return page ? dirname(page) : null;
}

/** The files under `root` git tracks or would track (a build's output is ignored), absolute. */
function sourceFiles(root) {
  try {
    const out = execFileSync('git', ['ls-files', '-z', '--cached', '--others', '--exclude-standard'], { cwd: root, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
    return out.split('\0').filter(Boolean).map((f) => join(root, f));
  } catch {
    return [];
  }
}

/**
 * The source file changed last after the build, or null where the build is newer than all
 * of them. `records` (a surface's records, which a run rewrites after its build) are no
 * source: a file among them, or under a folder among them, is passed over — save a
 * records folder that holds the whole root.
 */
export function changedSince(root, folder, records = [], files = sourceFiles(root)) {
  const built = statSync(join(folder, 'index.html')).mtimeMs;
  const skip = [folder, ...records].map((r) => resolve(r)).filter((r) => r !== resolve(root) && !resolve(root).startsWith(r + sep));
  let last = null;
  for (const file of files) {
    if (skip.some((s) => file === s || file.startsWith(s + sep))) continue;
    let at;
    try {
      at = statSync(file).mtimeMs;
    } catch {
      continue;
    }
    if (at > built && (!last || at > last.at)) last = { file, at };
  }
  return last?.file ?? null;
}
