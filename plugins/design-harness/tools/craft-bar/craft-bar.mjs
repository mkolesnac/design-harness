#!/usr/bin/env node
/**
 * craft-bar — prints the plugin's list of reference sites, and keeps the store of what site
 * design runs capture of the craft-bar sites, one for the whole machine, so a site is captured once
 * for all its projects and a run captures only what is missing or old.
 *
 * Usage:
 *   design-harness craft-bar list
 *   design-harness craft-bar ambition <file> [--without <site,…>] [--surface NAME]
 *   design-harness craft-bar snapshot <scratchpad>/craft-bar --need home[,crops,type] [--max-age 30] [--refresh <site,…>] [--surface NAME]
 *   design-harness craft-bar save <scratchpad>/craft-bar [--surface NAME]
 *   design-harness craft-bar status [--need …] [--max-age 30] [--surface NAME]
 *   design-harness craft-bar path
 *
 * `list` prints the plugin's own list (`defaults.craftBar.collection`), a site per line: what
 * it sells, how strong its colour is and how far its look goes. A new site's setup takes two that
 * suit the product. It needs no settings file and writes nothing.
 *
 * `ambition` writes the craft bar's ambition into `<file>`: how far the surface's sites go, in
 * amounts, as `docs/site/readings.md` → „The craft bar's ambition" says. It puts together notes, one
 * file per site. Those of the plugin's own list ship with it (`notes/<site>.md`), so a run whose
 * sites are all on the list waits for no capture; another site's are `ambition.md` in its newest
 * capture under `--max-age` days, written once by the agent that captured it. Where a site has
 * none, nothing is written: it is listed as one to take, exit 3. `--without` leaves out a site
 * that cannot be captured.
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
 * newest is deleted. The store is `~/.cache/design-harness/craft-bar/`: the sites are nobody's own
 * project, and most projects take theirs from the one list.
 *
 * `status` prints the store itself: each site's newest capture, its age and what it holds.
 * `path` prints the store's folder.
 *
 * Beside a site of the plugin's list that shows a dialog no refusal closes, `snapshot` prints
 * the `--css` its capture takes.
 *
 * Exit codes: 0 done · 1 bad arguments, no or an invalid settings file, no sites, notes that lack a
 * topic · 3 snapshot or ambition found something to take.
 *
 * The pure halves are `craftBarLib.mjs` and `ambitionLib.mjs`, tested by `craft-bar.test.mjs`.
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
import { homedir } from 'node:os';
import { dirname, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

import { resolveSurface, runMain, takeSurfaceOption } from '../../lib/browser/surface.mjs';
import { DEFAULTS } from '../../lib/defaults.mjs';
import { HarnessError } from '../../lib/errors.mjs';
import { NOTES_FILE, composeAmbition, parseNotes } from './ambitionLib.mjs';
import {
  MANIFEST,
  cropFloor,
  describeParts,
  filesToSave,
  filesToSnapshot,
  freshness,
  listLines,
  localDay,
  missingParts,
  captureDay,
  floorRetakes,
  newestCapture,
  nextCaptureFolder,
  prunableFolders,
  parseCraftBarArgs,
  partsOf,
} from './craftBarLib.mjs';

/** The notes that ship with the plugin, one file per site of its list. */
const NOTES = join(dirname(fileURLToPath(import.meta.url)), 'notes');
/** The store, one for every project on the machine: `~/.cache/design-harness/craft-bar/`. */
const STORE = join(homedir(), '.cache', 'design-harness', 'craft-bar');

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

/** Where a site's notes are: the plugin's own, else its newest capture's while that is fresh; or null. */
function notesFile(site, store, opts, today) {
  const own = join(NOTES, `${site}.md`);
  if (DEFAULTS.craftBar.collection.some((c) => c.site === site) && existsSync(own)) return own;
  const newest = newestOf(store, site);
  const taken = newest.dir && join(newest.dir, NOTES_FILE);
  return taken && freshness(newest.day, today, opts.maxAge).state === 'fresh' && existsSync(taken) ? taken : null;
}

function ambition(opts, bar, store, today) {
  const sites = bar.filter((s) => !opts.without.includes(s));
  if (sites.length === 0) {
    console.error('craft-bar: no site is left, so there is no ambition');
    return 1;
  }
  const files = sites.map((site) => ({ site, file: notesFile(site, store, opts, today) }));
  const without = files.filter((f) => !f.file);
  if (without.length) {
    console.log(`No ambition yet: ${without.length} of ${sites.length} site(s) have no notes. To take, home,crops,type and then ${NOTES_FILE}, into the site's folder of the snapshot, and \`save\`:`);
    for (const { site } of without) console.log(`  ${site}`);
    return 3;
  }
  const notes = files.map(({ site, file }) => {
    const parsed = parseNotes(readFileSync(file, 'utf8'));
    if (parsed.error) throw new HarnessError(`the notes on ${site} (${file}) ${parsed.error}`);
    return parsed;
  });
  const out = resolve(opts.dir);
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out, composeAmbition(notes));
  console.log(`ambition: ${out}, from the notes on ${sites.length} site(s)`);
  return 0;
}

async function main() {
  const { surface, rest: argv } = takeSurfaceOption(process.argv.slice(2));
  if (argv[0] === 'list') {
    const opts = parseCraftBarArgs(argv);
    if (opts.error) {
      console.error(`craft-bar: ${opts.error}`);
      return 1;
    }
    console.log(listLines(DEFAULTS.craftBar.collection).join('\n'));
    return 0;
  }
  if (argv[0] === 'path') {
    const opts = parseCraftBarArgs(argv);
    if (opts.error) {
      console.error(`craft-bar: ${opts.error}`);
      return 1;
    }
    console.log(STORE);
    return 0;
  }
  const found = await resolveSurface({ surface });
  if (!found) {
    throw new HarnessError(
      'the craft-bar sites are a surface\'s PRODUCT.md → „The craft bar": run it inside a project with a design-harness.json (`design-harness setup` writes it)',
    );
  }
  const limits = found.config.defaults.craftBar;
  const opts = parseCraftBarArgs(argv, { maxAge: limits.maxAgeDays });
  if (opts.error) {
    console.error(`craft-bar: ${opts.error}`);
    return 1;
  }
  const sites = [...new Set(found.surface.craftBar)];
  if (sites.length === 0) {
    console.error(
      `craft-bar: ${found.surface.records.product} lists no site under „${limits.section}" (one URL per bullet): surfaces.${found.name}.craftBar is empty`,
    );
    return 1;
  }
  const unknown = [...opts.refresh, ...opts.without].find((s) => !sites.includes(s));
  if (unknown) {
    console.error(`craft-bar: ${unknown} is not in the craft bar (${sites.join(', ')})`);
    return 1;
  }
  const floorOf = { minCrops: limits.minCrops, minSites: limits.minCropSites };
  const today = localDay(new Date());
  if (opts.command === 'snapshot') return snapshot(opts, sites, STORE, today, floorOf);
  if (opts.command === 'ambition') return ambition(opts, sites, STORE, today);
  if (opts.command === 'save') return save(opts, sites, STORE, today);
  return status(opts, sites, STORE, today, floorOf);
}

runMain('craft-bar', main);
