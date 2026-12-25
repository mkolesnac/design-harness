#!/usr/bin/env node
/**
 * craft-bar — draws a new site's reference sites from the plugin's list, and keeps the store of
 * what site design runs capture of the craft-bar sites, shared by every run and every worktree,
 * so a run captures only what is missing or old.
 *
 * Usage:
 *   design-harness craft-bar pick [--tone quiet|bold] [--not <site,…>]
 *   design-harness craft-bar snapshot <scratchpad>/craft-bar --need home[,crops,type] [--max-age 30] [--refresh <site,…>] [--surface NAME]
 *   design-harness craft-bar save <scratchpad>/craft-bar [--surface NAME]
 *   design-harness craft-bar status [--need …] [--max-age 30] [--surface NAME]
 *   design-harness craft-bar path
 *
 * `pick` draws by lot, from the plugin's own list (`defaults.craftBar.collection`), one quiet
 * and one bold site, or the one of `--tone`, none of them a site `--not` names, and prints each
 * as the bullet `PRODUCT.md` → „The craft bar" takes. It needs no settings file and writes nothing.
 *
 * The sites are the surface's `PRODUCT.md` → „The craft bar" (the one list of them, one
 * URL per bullet; `config show` prints them as
 * `surfaces.<s>.craftBar`; `--surface`, else the first `site` surface). The default age
 * is `defaults.craftBar.maxAgeDays`, and the crop floor `defaults.craftBar.minCrops`
 * crops from `defaults.craftBar.minCropSites` sites.
 *
 * `snapshot` copies, per site, the newest capture under `--max-age` days into
 * `<dir>/<site>/`, and prints what each site's snapshot holds and which needed parts it
 * still lacks — a site with no capture that young gets an empty folder, with the last
 * capture's `notes.md` (how its consent dialog was closed) copied in. The run captures what is
 * listed into those folders and reads every craft-bar part from the snapshot only, so
 * what it read at the diagnosis is what it reads later whatever another run saves
 * meanwhile. Calling it again with more parts adds them; it never overwrites a file
 * already in the snapshot, adds to a part the snapshot already holds, or brings back one
 * the run removed. With `crops` it also prints the crops against the floor,
 * counted over sites whose `crops/done.md` says every product picture their slices show
 * is cut; while it is not met and no site has crops left to take, each site whose crops
 * came from the store is listed to cut again, once per capture (`crops/recut.md`, carried
 * into the store by `save`). The parts `sections`, `section-crops` and `page:<kind>` are kept
 * for a project that asks for them; no design run does: each run names the parts it needs (without
 * `--need`, `home,sections` is asked for). With `section-crops` it prints the
 * homepage's section crops against the same floor, counted over sites whose
 * `section-crops/done.md` says every section their `sections.md` lists is cut. `--refresh`
 * takes the sites named afresh whatever the store
 * holds (a site the run has reason to think has changed), unless the snapshot already
 * took from the store for them. Exit 3 when something is to take.
 *
 * `save` writes the snapshot's new and changed files back to the store — into the capture
 * they came from, or a new capture folder of today for a site that had none young enough
 * — and removes from that capture a file the run took from it and then removed (a crop
 * left out), never putting back one another run removed meanwhile. A second capture of
 * one day goes into `<day>.2`, and every capture `--max-age` days old or more but a site's
 * newest is deleted. The store is `<main tree>/.design-harness/craft-bar/`, so every
 * worktree shares the main tree's.
 *
 * `status` prints the store itself: each site's newest capture, its age and what it holds.
 * `path` prints the store's folder.
 *
 * Beside a site of the plugin's list that shows a dialog no refusal closes, `snapshot` prints
 * the `--css` its capture takes.
 *
 * Exit codes: 0 done · 1 bad arguments, no or an invalid settings file, no sites, or none left to draw · 3
 * snapshot found something to take.
 *
 * The pure half is `craftBarLib.mjs`, tested by `craft-bar.test.mjs`.
 */
import {
  copyFileSync,
  existsSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  rmSync,
  statSync,
  writeFileSync,
} from 'node:fs';
import { dirname, join, relative, resolve, sep } from 'node:path';

import { resolveSurface, runMain, takeSurfaceOption } from '../../lib/browser/surface.mjs';
import { DEFAULTS } from '../../lib/defaults.mjs';
import { HarnessError } from '../../lib/errors.mjs';
import { projectContext } from '../../lib/projectRoot.mjs';
import {
  MANIFEST,
  cropFloor,
  describeParts,
  drawSites,
  filesToSave,
  filesToSnapshot,
  freshness,
  localDay,
  missingParts,
  captureDay,
  floorRetakes,
  newestCapture,
  nextCaptureFolder,
  prunableFolders,
  parseCraftBarArgs,
  partsOf,
  siteBullet,
} from './craftBarLib.mjs';

/** The store: `<main tree>/.design-harness/craft-bar/`. */
function storeRoot(stateDir) {
  return join(stateDir, 'craft-bar');
}

function listFiles(dir) {
  if (!existsSync(dir)) return [];
  const out = [];
  const walk = (d) => {
    for (const name of readdirSync(d)) {
      if (name === '.DS_Store') continue;
      const full = join(d, name);
      if (statSync(full).isDirectory()) walk(full);
      else out.push(relative(dir, full).split(sep).join('/'));
    }
  };
  walk(dir);
  return out.sort();
}

function copyInto(from, to) {
  mkdirSync(dirname(to), { recursive: true });
  copyFileSync(from, to);
}

function sameBytes(a, b) {
  if (!existsSync(a) || !existsSync(b)) return false;
  if (statSync(a).size !== statSync(b).size) return false;
  return readFileSync(a).equals(readFileSync(b));
}

function siteEntries(store, site) {
  const siteDir = join(store, site);
  return existsSync(siteDir) ? readdirSync(siteDir) : [];
}

function newestOf(store, site) {
  const folder = newestCapture(siteEntries(store, site));
  return folder ? { day: captureDay(folder), dir: join(store, site, folder) } : { day: null, dir: null };
}

function readManifest(dir) {
  const file = join(dir, MANIFEST);
  return existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : { sites: {} };
}

function writeManifest(dir, manifest) {
  writeFileSync(join(dir, MANIFEST), `${JSON.stringify(manifest, null, 2)}\n`);
}

function printFloor(partsList, floorOf, { sections = false } = {}) {
  const floor = cropFloor(partsList, { ...floorOf, sections });
  const status = floor.met
    ? 'met'
    : 'NOT met';
  const what = sections ? 'Section crops (sites whose section crops are done)' : 'Crops (sites whose crops are done)';
  console.log(`${what}: ${floor.crops} from ${floor.sites} site(s); floor ${floorOf.minCrops} from ${floorOf.minSites}: ${status}`);
}

function snapshot(opts, sites, store, today, floorOf) {
  const dir = resolve(opts.dir);
  mkdirSync(dir, { recursive: true });
  const manifest = readManifest(dir);
  const rows = [];
  for (const site of sites) {
    const entry = manifest.sites[site] ?? { source: null, day: null, copied: [] };
    const snapDir = join(dir, site);
    for (const sub of ['home', 'crops', 'section-crops', 'pages']) mkdirSync(join(snapDir, sub), { recursive: true });
    const newest = newestOf(store, site);
    let state;
    let age;
    if (entry.source && existsSync(entry.source)) {
      ({ age } = freshness(entry.day, today, Infinity));
      state = 'pinned';
    } else if (opts.refresh.includes(site)) {
      state = 'refresh';
      age = null;
      entry.source = null;
      entry.day = null;
      entry.copied = [];
      entry.cropsFromStore = false;
    } else {
      ({ state, age } = freshness(newest.day, today, opts.maxAge));
      entry.source = state === 'fresh' ? newest.dir : null;
      entry.day = state === 'fresh' ? newest.day : null;
      entry.copied = [];
      entry.cropsFromStore = false;
    }
    if (entry.source) {
      const take = filesToSnapshot({
        sourceFiles: listFiles(entry.source),
        snapshotFiles: listFiles(snapDir),
        copied: entry.copied,
      });
      for (const f of take) {
        copyInto(join(entry.source, f), join(snapDir, f));
        entry.copied.push(f);
      }
      if (take.includes('crops/done.md')) entry.cropsFromStore = true;
      entry.copied.sort();
    } else if (newest.dir && !existsSync(join(snapDir, 'notes.md')) && existsSync(join(newest.dir, 'notes.md'))) {
      copyInto(join(newest.dir, 'notes.md'), join(snapDir, 'notes.md'));
    }
    manifest.sites[site] = entry;
    const parts = partsOf(listFiles(snapDir));
    rows.push({ site, state, age, day: entry.day, snapDir, parts, take: missingParts(parts, opts.need) });
  }
  if (opts.need.includes('crops')) {
    const floor = cropFloor(rows.map((r) => r.parts), floorOf);
    const again = floorRetakes(
      rows.map((r) => ({
        site: r.site,
        cropsFromStore: Boolean(manifest.sites[r.site].cropsFromStore),
        recutBefore: existsSync(join(r.snapDir, 'crops', 'recut.md')),
      })),
      { floorMet: floor.met, pending: rows.some((r) => r.take.includes('crops')) },
    );
    for (const r of rows) {
      if (!again.includes(r.site)) continue;
      r.take.push('crops again (the set is under the floor: cut every product picture the slices show)');
      // Written now, so this capture is asked once: `save` carries it into the store.
      writeFileSync(
        join(r.snapDir, 'crops', 'recut.md'),
        `Cut again on ${today}: the craft bar's crops were under the floor of ${floorOf.minCrops} from ${floorOf.minSites} sites.\n`,
      );
    }
  }
  writeManifest(dir, manifest);

  console.log(`Craft-bar snapshot: ${dir} (store ${store}, max age ${opts.maxAge} d, need ${opts.need.join(',')})`);
  for (const r of rows) {
    const from = r.day ? `${r.day} (${r.age} d)` : '—';
    console.log(`${r.site.padEnd(20)} ${r.state.padEnd(8)} ${from.padEnd(18)} ${describeParts(r.parts)}`);
  }
  if (opts.need.includes('crops')) printFloor(rows.map((r) => r.parts), floorOf);
  if (opts.need.includes('section-crops')) printFloor(rows.map((r) => r.parts), floorOf, { sections: true });
  const todo = rows.filter((r) => r.take.length > 0);
  if (todo.length === 0) {
    console.log('Nothing to take: read every craft-bar part from the snapshot above.');
    return 0;
  }
  console.log('To take, into the snapshot (then `design-harness craft-bar save` it):');
  for (const r of todo) {
    console.log(`  ${r.site}: ${r.take.join(', ')} → ${r.snapDir}`);
    const css = DEFAULTS.craftBar.collection.find((c) => c.site === r.site)?.css;
    if (css) console.log(`      capture it with --css '${css}'`);
    const notes = join(r.snapDir, 'notes.md');
    if (existsSync(notes)) {
      for (const line of readFileSync(notes, 'utf8').trim().split('\n')) console.log(`      notes: ${line}`);
    }
  }
  return 3;
}

function save(opts, sites, store, today) {
  const dir = resolve(opts.dir);
  if (!existsSync(join(dir, MANIFEST))) {
    console.error(`craft-bar: ${dir} holds no snapshot (run snapshot first)`);
    return 1;
  }
  const manifest = readManifest(dir);
  for (const site of sites) {
    const entry = manifest.sites[site];
    const snapDir = join(dir, site);
    if (!entry || !existsSync(snapDir)) continue;
    const files = listFiles(snapDir);
    if (files.every((f) => f === 'notes.md')) {
      console.log(`${site}: nothing captured, nothing saved`);
      continue;
    }
    // A capture another run's save pruned meanwhile is gone: this run's becomes a new one.
    const fromStore = Boolean(entry.source && existsSync(entry.source));
    const dest = fromStore ? entry.source : join(store, site, nextCaptureFolder(siteEntries(store, site), today));
    const { copy, remove } = filesToSave({
      snapshotFiles: files,
      copied: fromStore ? entry.copied : [],
      inStore: (f) => existsSync(join(dest, f)),
      sameInStore: (f) => sameBytes(join(snapDir, f), join(dest, f)),
    });
    for (const f of copy) copyInto(join(snapDir, f), join(dest, f));
    for (const f of remove) rmSync(join(dest, f), { force: true });
    if (!fromStore) entry.day = today;
    entry.source = dest;
    entry.copied = files.filter((f) => f !== MANIFEST);
    const pruned = prunableFolders(siteEntries(store, site), today, opts.maxAge)
      .map((f) => join(store, site, f))
      .filter((f) => f !== dest);
    for (const f of pruned) rmSync(f, { recursive: true, force: true });
    console.log(
      `${site}: ${copy.length} saved, ${remove.length} removed → ${dest}${pruned.length ? ` (${pruned.length} old capture(s) pruned)` : ''}`,
    );
  }
  writeManifest(dir, manifest);
  return 0;
}

function status(opts, sites, store, today, floorOf) {
  console.log(`Craft-bar store: ${store} (max age ${opts.maxAge} d, need ${opts.need.join(',')})`);
  const partsList = [];
  for (const site of sites) {
    const newest = newestOf(store, site);
    const { state, age } = freshness(newest.day, today, opts.maxAge);
    const parts = newest.dir ? partsOf(listFiles(newest.dir)) : null;
    if (state === 'fresh') partsList.push(parts);
    const from = newest.day ? `${newest.day} (${age} d)` : '—';
    const lacks = state === 'fresh' ? missingParts(parts, opts.need) : [];
    console.log(
      `${site.padEnd(20)} ${state.padEnd(8)} ${from.padEnd(18)} ${parts ? describeParts(parts) : ''}${lacks.length ? ` — lacks ${lacks.join(', ')}` : ''}`,
    );
    if (newest.dir) console.log(`  ${newest.dir}`);
  }
  if (opts.need.includes('crops')) printFloor(partsList, floorOf);
  return 0;
}

function pick(opts, today) {
  const drawn = drawSites(DEFAULTS.craftBar.collection, opts);
  for (const d of drawn) console.log(siteBullet(d, today));
  if (drawn.length === opts.tones.length) return 0;
  console.error("craft-bar: the plugin's list has no site left to draw but those --not names");
  return 1;
}

async function main() {
  const { surface, rest: argv } = takeSurfaceOption(process.argv.slice(2));
  if (argv[0] === 'pick') {
    const opts = parseCraftBarArgs(argv);
    if (!opts.error) return pick(opts, localDay(new Date()));
    console.error(`craft-bar: ${opts.error}`);
    return 1;
  }
  if (argv[0] === 'path') {
    const opts = parseCraftBarArgs(argv);
    if (opts.error) {
      console.error(`craft-bar: ${opts.error}`);
      return 1;
    }
    console.log(storeRoot(projectContext().stateDir));
    return 0;
  }
  const found = await resolveSurface({ surface });
  if (!found) {
    throw new HarnessError(
      'the craft-bar sites are a surface\'s PRODUCT.md → „The craft bar": run it inside a project with a design-harness.json (`design-harness setup` writes it)',
    );
  }
  const { config } = found;
  const limits = config.defaults.craftBar;
  const opts = parseCraftBarArgs(argv, { maxAge: limits.maxAgeDays });
  if (opts.error) {
    console.error(`craft-bar: ${opts.error}`);
    return 1;
  }
  const store = storeRoot(config.stateDir);
  const sites = [...new Set(found.surface.craftBar)];
  if (sites.length === 0) {
    console.error(
      `craft-bar: ${found.surface.records.product} lists no site under „${limits.section}" (one URL per bullet): surfaces.${found.name}.craftBar is empty`,
    );
    return 1;
  }
  const unknown = opts.refresh.find((s) => !sites.includes(s));
  if (unknown) {
    console.error(`craft-bar: ${unknown} is not in the craft bar (${sites.join(', ')})`);
    return 1;
  }
  const floorOf = { minCrops: limits.minCrops, minSites: limits.minCropSites };
  const today = localDay(new Date());
  if (opts.command === 'snapshot') return snapshot(opts, sites, store, today, floorOf);
  if (opts.command === 'save') return save(opts, sites, store, today);
  return status(opts, sites, store, today, floorOf);
}

runMain('craft-bar', main);
