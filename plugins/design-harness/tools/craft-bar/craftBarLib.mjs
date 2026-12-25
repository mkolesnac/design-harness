/**
 * The pure half of `craft-bar`: what a capture folder holds, what a run still has to
 * take, and what it saves back. Tested by `craft-bar.test.mjs`.
 *
 * The store keeps what site design runs capture of the craft-bar sites (the surface's
 * `PRODUCT.md` → „The craft bar", the one list of them), so the next run reuses it instead of
 * capturing every site again. One folder per site per capture day, and a run's snapshot
 * of it in the scratchpad has the same layout per site:
 *
 *   <site>/
 *     home/            the homepage, top to bottom (mock-shots --slices); home/done.md once
 *                      a slice has been opened and none is covered by a dialog
 *     sections.md      the homepage's section list, its page height at the judging width
 *     crops/           its product pictures and designed graphics, each cut out whole;
 *                      crops/done.md once every one its slices show is cut (none too);
 *                      crops/recut.md once a run has cut them again for the floor;
 *                      a moving graphic's filmstrip under crops/frames/
 *     section-crops/   the homepage's sections, each cut whole from its heading to its
 *                      last element (from home/'s full-page capture); section-crops/done.md
 *                      once every section sections.md lists is cut
 *     type.md          its type and density table, at the judging width and the owner's
 *     pages/<kind>/    its nearest page of a kind (product, pricing, about): the slices
 *                      and sections.md, or none.md where the site has no such page
 *     notes.md         how it was captured: what --dismiss-consent pressed or hid, any
 *                      --css a dialog still needed, a covered slice
 */

/**
 * A capture this many days old or older is taken again: the plugin's
 * `defaults.craftBar.maxAgeDays`; `--max-age` overrides it.
 */
export const DEFAULT_MAX_AGE_DAYS = 30;

/**
 * Below this many product crops, or from fewer sites, a site's pictures from the store are
 * cut again: the plugin's `defaults.craftBar.minCrops` and `defaults.craftBar.minCropSites`.
 * The same floor holds for the section crops, over their own count.
 */
export const MIN_CRAFT_CROPS = 6;
export const MIN_CRAFT_CROP_SITES = 2;

/** The file a run writes into a site's snapshot folder for what it read from the store. */
export const MANIFEST = 'craft-bar.json';

/** How strong the colour of a site of the plugin's collection is. */
export const TONES = ['quiet', 'bold'];

const CAPTURE_RE = /^(\d{4}-\d{2}-\d{2})(?:\.(\d+))?$/;
const PART_RE = /^(home|sections|crops|section-crops|type|page:[a-z][a-z0-9-]*)$/;
const IMAGE_RE = /\.(png|webp|jpe?g)$/i;

/** Whole days from one `YYYY-MM-DD` to another, both read as calendar days. */
export function daysBetween(from, to) {
  const [fy, fm, fd] = from.split('-').map(Number);
  const [ty, tm, td] = to.split('-').map(Number);
  return Math.round((Date.UTC(ty, tm - 1, td) - Date.UTC(fy, fm - 1, fd)) / 86_400_000);
}

/**
 * A site's capture folders, oldest first: `YYYY-MM-DD`, then `YYYY-MM-DD.2`, `.3` … for a
 * second capture taken the same day. Anything else in the site folder is ignored.
 */
export function captureFolders(entries) {
  return entries
    .map((e) => ({ name: e, m: e.match(CAPTURE_RE) }))
    .filter((x) => x.m)
    .sort((a, b) => a.m[1].localeCompare(b.m[1]) || Number(a.m[2] ?? 1) - Number(b.m[2] ?? 1))
    .map((x) => x.name);
}

/** The newest capture folder among a site folder's entries, or null. */
export function newestCapture(entries) {
  const folders = captureFolders(entries);
  return folders.length ? folders[folders.length - 1] : null;
}

/** The day a capture folder was taken. */
export function captureDay(folder) {
  return folder.slice(0, 10);
}

/** The folder a new capture of today goes into: today's, or its next free `.N`. */
export function nextCaptureFolder(entries, today) {
  if (!entries.includes(today)) return today;
  let n = 2;
  while (entries.includes(`${today}.${n}`)) n += 1;
  return `${today}.${n}`;
}

/** Capture folders `save` deletes: every stale one but the newest. */
export function prunableFolders(entries, today, maxAge) {
  const folders = captureFolders(entries);
  return folders
    .slice(0, -1)
    .filter((f) => daysBetween(captureDay(f), today) >= maxAge);
}

/** `fresh` under `maxAge` days, else `stale`; `missing` with no capture. */
export function freshness(day, today, maxAge) {
  if (!day) return { state: 'missing', age: null };
  const age = daysBetween(day, today);
  return { state: age >= maxAge ? 'stale' : 'fresh', age };
}

/**
 * Which parts a capture folder holds, from every file in it (folder-relative, `/`):
 * `{ home: n, homeDone, sections, crops: n, cropsDone, sectionCrops: n, sectionCropsDone, type,
 * pages: { kind: 'taken' | 'none' } }`.
 */
export function partsOf(files) {
  const pages = {};
  for (const f of files) {
    const m = f.match(/^pages\/([^/]+)\/(.+)$/);
    if (!m) continue;
    const [, kind, rest] = m;
    if (rest === 'none.md') pages[kind] = 'none';
    else if (rest === 'sections.md' && pages[kind] !== 'none') pages[kind] = 'taken';
  }
  return {
    home: files.filter((f) => f.startsWith('home/') && IMAGE_RE.test(f)).length,
    homeDone: files.includes('home/done.md'),
    sections: files.includes('sections.md'),
    crops: files.filter((f) => /^crops\/[^/]+$/.test(f) && IMAGE_RE.test(f)).length,
    cropsDone: files.includes('crops/done.md'),
    sectionCrops: files.filter((f) => /^section-crops\/[^/]+$/.test(f) && IMAGE_RE.test(f)).length,
    sectionCropsDone: files.includes('section-crops/done.md'),
    type: files.includes('type.md'),
    pages,
  };
}

/** True when a folder already holds `part`. */
export function hasPart(parts, part) {
  if (part === 'home') return parts.homeDone;
  if (part === 'sections') return parts.sections;
  if (part === 'crops') return parts.cropsDone;
  if (part === 'section-crops') return parts.sectionCropsDone;
  if (part === 'type') return parts.type;
  if (part.startsWith('page:')) return Boolean(parts.pages[part.slice(5)]);
  return false;
}

/** The part a capture file belongs to (`notes` for notes.md and anything unknown). */
export function partOfFile(f) {
  if (f.startsWith('home/')) return 'home';
  if (f.startsWith('crops/')) return 'crops';
  if (f.startsWith('section-crops/')) return 'section-crops';
  if (f === 'sections.md') return 'sections';
  if (f === 'type.md') return 'type';
  const m = f.match(/^pages\/([^/]+)\//);
  return m ? `page:${m[1]}` : 'notes';
}

/**
 * Which of a store capture's files a snapshot copies: those of a part the snapshot does
 * not hold yet, so a part the run has already read never changes under it — not a file
 * another run saved into that capture since, nor one this run took and removed.
 */
export function filesToSnapshot({ sourceFiles, snapshotFiles, copied }) {
  const parts = partsOf(snapshotFiles);
  const have = new Set(snapshotFiles);
  return sourceFiles.filter((f) => {
    if (have.has(f) || copied.includes(f)) return false;
    const part = partOfFile(f);
    return part === 'notes' || !hasPart(parts, part);
  });
}

/** One site's line: what a folder holds. */
export function describeParts(parts) {
  const bits = [];
  bits.push(parts.home || parts.homeDone ? `home ${parts.home}${parts.homeDone ? '' : ' (not done)'}` : 'no home');
  if (parts.sections) bits.push('sections');
  if (parts.crops || parts.cropsDone) bits.push(`crops ${parts.crops}${parts.cropsDone ? '' : ' (not done)'}`);
  if (parts.sectionCrops || parts.sectionCropsDone) {
    bits.push(`section-crops ${parts.sectionCrops}${parts.sectionCropsDone ? '' : ' (not done)'}`);
  }
  if (parts.type) bits.push('type');
  for (const [kind, state] of Object.entries(parts.pages).sort()) {
    bits.push(state === 'none' ? `page:${kind} (none)` : `page:${kind}`);
  }
  return bits.join(' · ');
}

/** The parts of `need` a folder still lacks. */
export function missingParts(parts, need) {
  return need.filter((p) => !parts || !hasPart(parts, p));
}

/**
 * The craft bar's product crops against the floor (`minCrops` from
 * `minSites` sites), over every site whose crops are done: `{ crops, sites, met }`.
 * `sections: true` counts the section crops instead, against the same floor.
 */
export function cropFloor(partsBySite, { minCrops = MIN_CRAFT_CROPS, minSites = MIN_CRAFT_CROP_SITES, sections = false } = {}) {
  const [count, done] = sections ? ['sectionCrops', 'sectionCropsDone'] : ['crops', 'cropsDone'];
  let crops = 0;
  let sites = 0;
  for (const parts of partsBySite) {
    if (!parts?.[done]) continue;
    crops += parts[count];
    if (parts[count] > 0) sites += 1;
  }
  return { crops, sites, met: crops >= minCrops && sites >= minSites };
}

/**
 * The sites whose crops the run cuts again because the set is under the floor: each whose
 * done crops came from the store and whose capture was never cut again before
 * (`crops/recut.md`), so each capture is asked once, across every run. The floor is judged
 * only once no site still has crops to take (`pending`), since those may meet it.
 * `rows` is `[{ site, cropsFromStore, recutBefore }]`.
 */
export function floorRetakes(rows, { floorMet, pending }) {
  if (floorMet || pending) return [];
  return rows.filter((r) => r.cropsFromStore && !r.recutBefore).map((r) => r.site);
}

/**
 * What `save` writes from one site's snapshot folder into its store folder.
 * `snapshotFiles` are the snapshot's files; `copied` those the snapshot took from that
 * store folder; `inStore(f)` is true when the store holds `f`, `sameInStore(f)` when it
 * holds it with the same bytes. A file new or changed in the snapshot is copied, except one
 * the snapshot took from the store that another run has since removed there (a crop it
 * left out stays out); a file the snapshot took and the run has since removed is removed
 * from the store.
 */
export function filesToSave({ snapshotFiles, copied, inStore, sameInStore }) {
  const here = new Set(snapshotFiles);
  const took = new Set(copied);
  return {
    copy: snapshotFiles
      .filter((f) => f !== MANIFEST && !sameInStore(f) && !(took.has(f) && !inStore(f)))
      .sort(),
    remove: copied.filter((f) => !here.has(f)).sort(),
  };
}

/**
 * The sites `pick` draws from the plugin's collection (`defaults.craftBar.collection`):
 * one of each tone asked for, quiet first, by lot among those not in `not`. A tone with
 * none left gives none.
 */
export function drawSites(collection, { tones = TONES, not = [], random = Math.random } = {}) {
  return tones.flatMap((tone) => {
    const left = collection.filter((c) => c.tone === tone && !not.includes(c.site));
    return left.length ? [left[Math.floor(random() * left.length)]] : [];
  });
}

/** A drawn site as the bullet `PRODUCT.md` → „The craft bar" takes. */
export function siteBullet({ site, tone }, today) {
  return `- https://${site}/ (the ${tone} one of the plugin's list, ${today})`;
}

/** Parse the command line; `maxAge` is the default age (`defaults.craftBar.maxAgeDays`). */
export function parseCraftBarArgs(argv, { maxAge = DEFAULT_MAX_AGE_DAYS } = {}) {
  const [command, ...rest] = argv;
  const opts = { command, dir: null, need: [], maxAge, refresh: [], tones: TONES, not: [] };
  if (!['pick', 'status', 'snapshot', 'save', 'path'].includes(command ?? '')) {
    return { error: 'the first argument is pick, status, snapshot, save or path' };
  }
  for (let i = 0; i < rest.length; i++) {
    const a = rest[i];
    if (a === '--need') {
      const v = rest[++i];
      if (!v) return { error: '--need takes a comma-separated list of parts' };
      opts.need = v.split(',').map((s) => s.trim()).filter(Boolean);
      const bad = opts.need.find((p) => !PART_RE.test(p));
      if (bad) return { error: `unknown part „${bad}" (home, sections, crops, section-crops, type, page:<kind>)` };
    } else if (a === '--max-age') {
      const n = Number(rest[++i]);
      if (!Number.isInteger(n) || n < 1) return { error: '--max-age takes a whole number of days, 1 or more' };
      opts.maxAge = n;
    } else if (a === '--refresh' && command === 'snapshot') {
      const v = rest[++i];
      if (!v) return { error: '--refresh takes a comma-separated list of sites' };
      opts.refresh = v.split(',').map((x) => x.trim()).filter(Boolean);
    } else if (a === '--tone' && command === 'pick') {
      const v = rest[++i];
      if (!TONES.includes(v)) return { error: '--tone takes quiet or bold' };
      opts.tones = [v];
    } else if (a === '--not' && command === 'pick') {
      const v = rest[++i];
      if (!v) return { error: '--not takes a comma-separated list of sites' };
      // An address as „The craft bar" writes it names the same site as its host.
      opts.not = v.split(',').map((x) => x.trim().replace(/^https?:\/\//, '').replace(/^www\./, '').replace(/\/.*$/, '').toLowerCase()).filter(Boolean);
    } else if (a.startsWith('--')) {
      return { error: `unknown option ${a}` };
    } else if ((command === 'snapshot' || command === 'save') && !opts.dir) {
      opts.dir = a;
    } else {
      return { error: `unexpected argument ${a}` };
    }
  }
  if ((command === 'snapshot' || command === 'save') && !opts.dir) {
    return { error: `${command} takes the run's snapshot folder in the scratchpad` };
  }
  if (opts.need.length === 0) opts.need = ['home', 'sections'];
  return opts;
}

/** `YYYY-MM-DD` of a Date in local time. */
export function localDay(date) {
  const p = (n) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${p(date.getMonth() + 1)}-${p(date.getDate())}`;
}
