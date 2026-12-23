#!/usr/bin/env node
/**
 * discard — takes the project's website, or its README, out of the repository, so that a new
 * one is made as if there had been none.
 *
 *   design-harness discard site [<folder>] [--dry-run] [--json]
 *   design-harness discard readme [--dry-run] [--json]
 *
 *   <folder>    the website's folder, from the project's root: needed where the settings name
 *               several, or none
 *   --dry-run   prints what would go and what would stay, and changes nothing
 *
 * A website takes with it every file git holds in its folder, its own records wherever they
 * are, and its entry in design-harness.json. What says how and where it is published stays
 * (netlify.toml, vercel.json, a Dockerfile, CNAME, .well-known …), and so do .gitignore, .env
  * files, and any record another surface shares; what publishes the website from the project's root
 * or from .github/workflows/ is listed among what stays. Of a website at the project's root only what a
 * site is made of goes (src, public, package.json, the framework's config …). A README takes
 * the pictures only it shows, its records and its entry. Files git ignores are never touched.
 *
 * Everything goes in one commit, made in a worktree and never in the main tree: today's stays
 * until that branch is merged. It is refused, with nothing changed, where anything that would go
 * is not committed as it stands (git could not bring it back), and where the website shares its
 * folder with another surface or package.
 *
 * Exit 0 discarded, or printed (--dry-run) · 1 bad arguments or an invalid settings file ·
 * 2 there is none · 3 refused, the reason printed · 4 run in the main tree without --dry-run.
 *
 * Tested by `discard.test.mjs`.
 */
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join, posix } from 'node:path';

import { runMain } from '../../lib/browser/surface.mjs';
import { loadConfig, relPath, surfaceLayout } from '../../lib/config.mjs';
import { DEFAULTS, RECORDS } from '../../lib/defaults.mjs';
import { SETTINGS_FILE, projectContext } from '../../lib/projectRoot.mjs';
import { porcelainPaths } from '../run/runLib.mjs';
import { backCommand, formatDiscard, inside, parseArgs, sharedWith, shownPictures, siteFiles, wayBack } from './discardLib.mjs';

const USAGE = 'usage: design-harness discard site [<folder>] | readme [--dry-run] [--json]';

/**
 * The settings' surfaces with every path from the project's root: {} without a settings file, or
 * where a folder is named and the file cannot be read (one of an earlier version).
 */
async function readSurfaces(ctx, folder) {
  if (!existsSync(ctx.settingsPath)) return {};
  let config;
  try {
    ({ config } = await loadConfig({ cwd: ctx.projectRoot, runUrl: false }));
  } catch (err) {
    if (folder === null) throw err;
    return {};
  }
  const rel = (abs) => relPath(ctx.projectRoot, abs);
  return Object.fromEntries(
    Object.entries(config.surfaces).map(([name, s]) => {
      const names = Object.entries(RECORDS).filter(([, r]) => !r.kinds || r.kinds.includes(s.kind)).map(([n]) => n);
      return [name, { kind: s.kind, root: rel(s.root), recordsFolder: rel(s.records.folder), records: names.map((n) => rel(s.records[n])) }];
    }),
  );
}

/** What goes and what stays, or `{ none }` where there is nothing of the kind. */
function plan(opts, surfaces, files, projectRoot, git) {
  const ofKind = Object.entries(surfaces).filter(([, s]) => s.kind === opts.what && (opts.folder === null || s.root === opts.folder));
  if (ofKind.length > 1) return { none: `the project has several: name one by its folder (${ofKind.map(([, s]) => s.root).join(', ')})` };
  const [name, surface] = ofKind[0] ?? [null, null];
  const othersRecords = Object.entries(surfaces).filter(([n]) => n !== name).flatMap(([, s]) => s.records);

  if (opts.what === 'site') {
    const root = surface?.root ?? opts.folder;
    if (!root) return { none: 'the settings name no website: name its folder' };
    const { goes, stays } = siteFiles({ files, root, records: surface?.records, othersRecords });
    const { pagesDir } = surfaceLayout(projectRoot, join(projectRoot, root));
    const pagesAt = relPath(projectRoot, pagesDir);
    return {
            name, folder: root, goes, stays: stays.filter((f) => f !== SETTINGS_FILE), records: surface?.records,
      pages: goes.filter((f) => (pagesAt === root ? /\.html?$/.test(f) : inside(f, pagesAt))),
      refused: sharedWith({ files, root, name, surfaces }),
    };
  }

  const root = surface?.root ?? '.';
  const readme = files.find((f) => posix.dirname(f) === root && posix.basename(f).toLowerCase() === DEFAULTS.readme.file.toLowerCase());
  const own = surface ? [...surface.records, posix.join(surface.recordsFolder, DEFAULTS.readme.pictures)] : [];
  const goes = files.filter((f) => f === readme || (own.some((r) => inside(f, r)) && !othersRecords.some((r) => inside(f, r))));
  const stays = [];
  if (readme) {
    const usedElsewhere = (f) => {
      try {
        return git('grep', '-l', '-F', '-e', posix.basename(f), '--', '.', ...goes.map((g) => `:(exclude,literal)${g}`)) !== '';
      } catch {
        return false; // git grep exits 1 where nothing names it
      }
    };
    for (const f of shownPictures(readFileSync(join(projectRoot, readme), 'utf8'), root)) {
      if (files.includes(f) && !goes.includes(f)) (usedElsewhere(f) || othersRecords.some((r) => inside(f, r)) ? stays : goes).push(f);
    }
  }
    return { name, folder: readme ?? posix.join(root, DEFAULTS.readme.file), goes, stays, records: own, pages: [], refused: null };
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  if (opts.error) {
    console.error(`discard: ${opts.error}\n${USAGE}`);
    return 1;
  }
  const ctx = projectContext();
  const git = (...args) => execFileSync('git', args, { cwd: ctx.projectRoot, encoding: 'utf8', maxBuffer: 256 * 1024 * 1024, stdio: ['ignore', 'pipe', 'pipe'] });
  const tracked = git('ls-files', '-s', '-z').split('\0').filter(Boolean).map((l) => ({ mode: l.slice(0, 6), path: l.slice(l.indexOf('\t') + 1) }));
  const files = tracked.map((t) => t.path);
  const surfaces = await readSurfaces(ctx, opts.what === 'site' ? opts.folder : null);

  const found = plan(opts, surfaces, files, ctx.projectRoot, git);
  if (found.none || found.goes.length === 0) {
    console.error(`discard: ${found.none ?? `git holds no ${opts.what === 'site' ? `website in ${found.folder}` : 'README'}`}`);
    return 2;
  }
  const report = { what: opts.what, surface: found.name, folder: found.folder, pages: found.pages, goes: found.goes, stays: found.stays, refused: found.refused };

  const submodule = tracked.find((t) => t.mode === '160000' && found.goes.includes(t.path));
  if (submodule) report.refused ??= `${submodule.path} is a repository of its own`;
  if (!report.refused) {
    const goes = new Set(found.goes);
    const mine = (p) => goes.has(p) || (opts.what === 'site' && found.folder !== '.' && inside(p, found.folder)) || (p === SETTINGS_FILE && found.name !== null);
    const uncommitted = porcelainPaths(git('status', '--porcelain', '-z', '--untracked-files=all')).filter(mine);
    if (uncommitted.length) {
      report.refused = 'these are not committed as they stand, so git could not bring them back';
      report.uncommitted = uncommitted;
    }
  }

  const print = () => console.log(opts.json ? JSON.stringify(report, null, 2) : formatDiscard(report));
  if (report.refused) {
    print();
    return 3;
  }
  if (opts.dryRun) {
    print();
    return 0;
  }
  if (ctx.tree === 'main') {
    console.error("discard: run it in a worktree, so that today's stays until the new one is merged (--dry-run prints what would go)");
    return 4;
  }

  report.before = git('rev-parse', '--short', 'HEAD').trim();
  const going = [...found.goes];
  if (found.name !== null) {
    const settings = JSON.parse(readFileSync(ctx.settingsPath, 'utf8'));
    delete settings.surfaces[found.name];
    if (Object.keys(settings.surfaces).length) writeFileSync(ctx.settingsPath, `${JSON.stringify(settings, null, 2)}\n`);
    else rmSync(ctx.settingsPath);
    if (!going.includes(SETTINGS_FILE)) going.push(SETTINGS_FILE);
  }
  // Only these paths are committed, whatever else the worktree holds staged; a list in a file, since a site can hold thousands.
  const list = git('rev-parse', '--path-format=absolute', '--git-path', 'design-harness-discard').trim();
  const listed = ['--pathspec-from-file', list, '--pathspec-file-nul'];
  writeFileSync(list, found.goes.join('\0'));
  git('--literal-pathspecs', 'rm', '-q', '-f', ...listed);
  writeFileSync(list, going.join('\0'));
  try {
    git('--literal-pathspecs', 'commit', '-q', '-m', `Discard the old ${opts.what === 'site' ? 'website' : 'README'} (${found.folder})`, ...listed);
  } catch (err) {
    git('--literal-pathspecs', 'restore', '--source=HEAD', '--staged', '--worktree', ...listed);
    report.refused = `git would not make the commit, so nothing was discarded: ${String(err.stderr || err.message).trim()}`;
    print();
    return 3;
  } finally {
    rmSync(list, { force: true });
  }
    report.commit = git('rev-parse', '--short', 'HEAD').trim();
  const settingsGone = !existsSync(ctx.settingsPath) && files.includes(SETTINGS_FILE);
  report.back = backCommand(report.before, [...wayBack(found), ...(settingsGone ? [SETTINGS_FILE] : [])]);
  print();
  return 0;
}

runMain('discard', main);
