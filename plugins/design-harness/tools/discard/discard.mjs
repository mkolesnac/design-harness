#!/usr/bin/env node
/**
 * discard — takes the project's README out of the repository, so that a new one is made as if
 * there had been none.
 *
 *   design-harness discard readme [--dry-run] [--json]
 *
 *   --dry-run   prints what would go and what would stay, and changes nothing
 *
 * It takes the README, the pictures only it shows, its records and its entry in
 * design-harness.json. A record another surface shares stays, and files git ignores are never
 * touched.
 *
 * Everything goes in one commit, made in a worktree and never in the main tree: today's stays
 * until that branch is merged. It is refused, with nothing changed, where anything that would go
 * is not committed as it stands (git could not bring it back).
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
import { loadConfig, relPath } from '../../lib/config.mjs';
import { DEFAULTS, RECORDS } from '../../lib/defaults.mjs';
import { SETTINGS_FILE, projectContext } from '../../lib/projectRoot.mjs';
import { porcelainPaths } from '../run/runLib.mjs';
import { backCommand, formatDiscard, inside, parseArgs, shownPictures, wayBack } from './discardLib.mjs';

const USAGE = 'usage: design-harness discard readme [--dry-run] [--json]';

/** The settings' surfaces with every path from the project's root: {} without a settings file. */
async function readSurfaces(ctx) {
  if (!existsSync(ctx.settingsPath)) return {};
  const { config } = await loadConfig({ cwd: ctx.projectRoot, runUrl: false });
  const rel = (abs) => relPath(ctx.projectRoot, abs);
  return Object.fromEntries(
    Object.entries(config.surfaces).map(([name, s]) => {
      const names = Object.entries(RECORDS).filter(([, r]) => !r.kinds || r.kinds.includes(s.kind)).map(([n]) => n);
      return [name, { kind: s.kind, root: rel(s.root), recordsFolder: rel(s.records.folder), records: names.map((n) => rel(s.records[n])) }];
    }),
  );
}

/** What goes and what stays. */
function plan(surfaces, files, projectRoot, git) {
  const [name, surface] = Object.entries(surfaces).find(([, s]) => s.kind === 'readme') ?? [null, null];
  const othersRecords = Object.entries(surfaces).filter(([n]) => n !== name).flatMap(([, s]) => s.records);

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
  return { name, folder: readme ?? posix.join(root, DEFAULTS.readme.file), goes, stays, records: own };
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
  const surfaces = await readSurfaces(ctx);

  const found = plan(surfaces, files, ctx.projectRoot, git);
  if (found.goes.length === 0) {
    console.error('discard: git holds no README');
    return 2;
  }
  const report = { surface: found.name, folder: found.folder, goes: found.goes, stays: found.stays, refused: null };

  const submodule = tracked.find((t) => t.mode === '160000' && found.goes.includes(t.path));
  if (submodule) report.refused = `${submodule.path} is a repository of its own`;
  if (!report.refused) {
    const goes = new Set(found.goes);
    const mine = (p) => goes.has(p) || (p === SETTINGS_FILE && found.name !== null);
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
  // Only these paths are committed, whatever else the worktree holds staged; a list in a file, since there can be many.
  const list = git('rev-parse', '--path-format=absolute', '--git-path', 'design-harness-discard').trim();
  const listed = ['--pathspec-from-file', list, '--pathspec-file-nul'];
  writeFileSync(list, found.goes.join('\0'));
  git('--literal-pathspecs', 'rm', '-q', '-f', ...listed);
  writeFileSync(list, going.join('\0'));
  try {
    git('--literal-pathspecs', 'commit', '-q', '-m', `Discard the old README (${found.folder})`, ...listed);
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
