/**
 * The project a design-harness command runs in, found from the working directory:
 *
 * - the project root is `git rev-parse --show-toplevel` (a worktree's own root
 *   inside a worktree), and holds the settings file, design-harness.json;
 * - the main tree is the parent of `git rev-parse --path-format=absolute
 *   --git-common-dir`, so a worktree finds the main tree's state;
 * - the tree's name is the worktree's name (its folder under the common git
 *   dir's worktrees/), "main" in the main tree — the {tree} placeholder;
 * - project state lives under <main tree>/.design-harness/;
 * - the project slug names the user-state folder (~/.cache/design-harness/<slug>/).
 */
import { execFileSync } from 'node:child_process';
import { realpathSync } from 'node:fs';
import { basename, dirname, join, resolve } from 'node:path';

import { HarnessError } from './errors.mjs';

export const SETTINGS_FILE = 'design-harness.json';
export const STATE_DIR = '.design-harness';

function git(args, cwd) {
  return execFileSync('git', args, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
}

function real(path) {
  try {
    return realpathSync(path);
  } catch {
    return resolve(path);
  }
}

/** The project root of `cwd`; throws a HarnessError outside a git repository. */
export function projectRoot(cwd = process.cwd()) {
  try {
    return real(git(['rev-parse', '--show-toplevel'], cwd));
  } catch (err) {
    if (err.code === 'ENOENT' && err.syscall?.startsWith('spawn')) {
      throw new HarnessError('git is not on PATH; design-harness finds the project root with `git rev-parse --show-toplevel`');
    }
    throw new HarnessError(
      `not inside a git repository (${real(cwd)}): the project root is \`git rev-parse --show-toplevel\` of the working directory`,
    );
  }
}

/** The main tree of `cwd` (the same as the project root outside a worktree). */
export function mainTree(cwd = process.cwd()) {
  projectRoot(cwd);
  const common = git(['rev-parse', '--path-format=absolute', '--git-common-dir'], cwd);
  return real(dirname(common));
}

/** The worktree's name, "main" in the main tree. */
export function treeName(cwd = process.cwd()) {
  const gitDir = real(git(['rev-parse', '--path-format=absolute', '--git-dir'], cwd));
  const common = real(git(['rev-parse', '--path-format=absolute', '--git-common-dir'], cwd));
  return gitDir === common ? 'main' : basename(gitDir);
}

/** A file-system-safe name for the project: the main tree's folder name. */
export function projectSlug(main) {
  const slug = basename(main)
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return slug || 'project';
}

/** Everything a command needs to know about where it runs. */
export function projectContext(cwd = process.cwd()) {
  const root = projectRoot(cwd);
  const main = mainTree(cwd);
  return {
    projectRoot: root,
    mainTree: main,
    tree: treeName(cwd),
    settingsPath: join(root, SETTINGS_FILE),
    stateDir: join(main, STATE_DIR),
    projectSlug: projectSlug(main),
  };
}
