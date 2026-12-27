#!/usr/bin/env node
/**
 * The homepages of the sellers a project's pages were thought of beside, kept in the project so the
 * next run looks at them again instead of searching and capturing anew.
 *
 *   design-harness sellers list [--surface NAME]
 *   design-harness sellers save <dir> [--surface NAME]
 *
 * Before it thinks of a page, the directions agent looks at the homepages of a few sellers of the
 * same kind of result (`docs/site/page.md` → 3). `list` prints those kept for this site, newest
 * capture under 30 days (`defaults.craftBar.maxAgeDays`): the site, the day, what it sells, and the
 * folder with its slices and its notes. `save` keeps what the agent took: `<dir>` holds one folder
 * per seller, named for its host (`example.com`), with its pictures and `notes.md`, whose first line
 * says what it sells and the rest how its homepage is put together. A folder that lacks one of them
 * is named and left out.
 *
 * They are kept in `<main tree>/.design-harness/sellers/<surface>/<site>/<YYYY-MM-DD>/`, which git
 * ignores, for every worktree. A capture too old goes once a newer one of that site is saved.
 *
 * Exit codes: 0 done (`list` with nothing kept too) · 1 bad arguments, no or an invalid settings
 * file, a folder left out.
 *
 * The pure half is `sellersLib.mjs`, tested by `sellers.test.mjs`.
 */
import { cpSync, existsSync, readFileSync, readdirSync, rmSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';

import { resolveSurface, runMain, takeSurfaceOption } from '../../lib/browser/surface.mjs';
import { HarnessError } from '../../lib/errors.mjs';
import { captureDay, freshness, localDay, newestCapture, nextCaptureFolder, prunableFolders } from '../craft-bar/craftBarLib.mjs';
import { NOTES, lacks, parseSellersArgs, whatItSells } from './sellersLib.mjs';

const entries = (dir) => (existsSync(dir) ? readdirSync(dir) : []);
const folders = (dir) => entries(dir).filter((name) => !name.startsWith('.') && statSync(join(dir, name)).isDirectory()).sort();

function list(store, today, maxAge) {
  const kept = folders(store).flatMap((site) => {
    const newest = newestCapture(entries(join(store, site)));
    if (!newest || freshness(captureDay(newest), today, maxAge).state !== 'fresh') return [];
    const dir = join(store, site, newest);
    return [{ site, dir, day: captureDay(newest), sells: whatItSells(readFileSync(join(dir, NOTES), 'utf8')) }];
  });
  if (kept.length === 0) {
    console.log('sellers: none kept for this site yet');
    return 0;
  }
  for (const k of kept) console.log(`${k.site} · ${k.day} · ${k.sells}\n  ${k.dir}`);
  return 0;
}

function save(from, store, today, maxAge) {
  if (!existsSync(from)) {
    console.error(`sellers: no folder ${from}`);
    return 1;
  }
  const sites = folders(from);
  let left = sites.length === 0;
  if (left) console.error(`sellers: ${from} holds no folder of a seller`);
  for (const site of sites) {
    const lack = lacks(site, readdirSync(join(from, site), { recursive: true }));
    if (lack) {
      left = true;
      console.error(`sellers: ${site} is left out: ${lack}`);
      continue;
    }
    const at = join(store, site);
    const dest = join(at, nextCaptureFolder(entries(at), today));
    cpSync(join(from, site), dest, { recursive: true });
    for (const old of prunableFolders(entries(at), today, maxAge)) rmSync(join(at, old), { recursive: true, force: true });
    console.log(`${site}: kept → ${dest}`);
  }
  return left ? 1 : 0;
}

async function main() {
  const { surface: name, rest } = takeSurfaceOption(process.argv.slice(2));
  const opts = parseSellersArgs(rest);
  if (opts.error) {
    console.error(`sellers: ${opts.error}`);
    return 1;
  }
  const found = await resolveSurface({ surface: name });
  if (!found) throw new HarnessError('the sellers are kept in a project: run it inside one with a design-harness.json (`design-harness setup` writes it)');
  const store = join(found.config.stateDir, 'sellers', found.name);
  const today = localDay(new Date());
  const maxAge = found.config.defaults.craftBar.maxAgeDays;
  return opts.command === 'list' ? list(store, today, maxAge) : save(resolve(opts.dir), store, today, maxAge);
}

runMain('sellers', main);
