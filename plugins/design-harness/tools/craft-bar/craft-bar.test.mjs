import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

import { afterAll, describe, expect, test } from 'vitest';

import { loadConfig } from '../../lib/config.mjs';
import { DEFAULTS } from '../../lib/defaults.mjs';
import { craftBarSites } from '../../lib/records.mjs';
import { BIN, PLUGIN_ROOT, cleanup, makeRepo, tempDir } from '../../tests/helpers.mjs';

import { AMOUNTS, NOTES_FILE, TOPICS, composeAmbition, parseNotes } from './ambitionLib.mjs';
import {
  REACHES,
  TONES,
  cropFloor,
  daysBetween,
  describeParts,
  filesToSave,
  filesToSnapshot,
  freshness,
  localDay,
  missingParts,
  captureFolders,
  floorRetakes,
  newestCapture,
  nextCaptureFolder,
  prunableFolders,
  parseCraftBarArgs,
  partsOf,
} from './craftBarLib.mjs';

afterAll(cleanup);

describe("a new site's craft bar is taken from the plugin's list", () => {
  const list = DEFAULTS.craftBar.collection;
  const run = (args, cwd = tempDir()) => spawnSync(process.execPath, [BIN, 'craft-bar', ...args], { cwd, encoding: 'utf8', env: { ...process.env, HOME: tempDir() } });

  test('the list holds each site once, as a host, with enough of each tone to replace one', () => {
    expect(new Set(list.map((c) => c.site)).size).toBe(list.length);
    for (const { site } of list) expect(craftBarSites(`## The craft bar\n\n- https://${site}/\n`)).toEqual([site]);
    for (const tone of TONES) expect(list.filter((c) => c.tone === tone).length).toBeGreaterThanOrEqual(3);
    for (const reach of REACHES) expect(list.filter((c) => c.reach === reach).length).toBeGreaterThanOrEqual(3);
    expect(list.every((c) => TONES.includes(c.tone) && REACHES.includes(c.reach) && c.sells)).toBe(true);
  });

  test('a bullet as the setup writes it is one „The craft bar" is read from', () => {
    const bullet = "- https://play.date/ (from the plugin's list, 2026-12-25: a toy sold by its play)";
    expect(craftBarSites(`## The craft bar\n\n${bullet}\n`)).toEqual(['play.date']);
  });

  test('list prints every site with what it sells, its tone and its reach, outside any project', () => {
    const r = run(['list']);
    expect(r.status).toBe(0);
    const lines = r.stdout.trimEnd().split('\n');
    expect(lines).toHaveLength(list.length);
    expect(lines[0]).toMatch(/^linear\.app +planning software · quiet · close$/);
    expect(run(['list', '--tone', 'bold']).stderr).toMatch(/unknown option --tone/);
  });

  test("snapshot prints the --css of a listed site whose dialog has no refusal", () => {
    const repo = makeRepo({ fixture: true });
    writeFileSync(join(repo, 'site', 'PRODUCT.md'), '# Product\n\n## The craft bar\n\n- https://clay.com/\n- https://linear.app/\n');
    const r = run(['snapshot', join(tempDir(), 'craft-bar'), '--need', 'home'], repo);
    expect(r.status).toBe(3);
    expect(r.stdout.match(/capture it with --css '#transcend-consent-manager\{display:none!important\}'/g)).toHaveLength(1);
  });
});

describe('the craft-bar sites come from PRODUCT.md, the limits from the defaults', () => {
  test("the fixture site's PRODUCT.md names its sites; the age and the crop floor are the plugin's", async () => {
    const { config } = await loadConfig({ cwd: makeRepo({ fixture: true }), runUrl: false });
    expect(config.surfaces.web.craftBar).toEqual(['stripe.com', 'linear.app', 'mercury.com']);
    expect(config.defaults.craftBar).toMatchObject({ section: 'The craft bar', maxAgeDays: 30, minCrops: 6, minCropSites: 2 });
  });

  test('„The craft bar" is read one URL per bullet, with or without a reason; anything else is skipped', () => {
    const product = [
      '# Product',
      '',
      '## Users',
      '',
      '- https://not-the-craft-bar.example/ — a link in another section',
      '',
      '## The craft bar — what this site is held to',
      '',
      'The sites, one per line with the owner\'s reason.',
      '',
      '- https://www.stripe.com/ — every section says one thing.',
      '* <https://linear.app/method> — the type does the work.',
      '- [Mercury](https://mercury.com) — money shown plainly.',
      '- ramp.com — the numbers lead.',
      '- https://plain.example/ (picked by the owner, 2026-12-10)',
      '- https://stripe.com — listed twice, kept once.',
      '- no site on this line — skipped',
      '  - https://nested.example/a/b/, — a nested bullet counts too',
      '',
      '### Not a bullet list',
      '',
      'https://outside-a-bullet.example/',
      '',
      '## Design-run instructions',
      '',
      '- https://after-the-section.example/',
    ].join('\n');
    expect(craftBarSites(product)).toEqual(['stripe.com', 'linear.app/method', 'mercury.com', 'ramp.com', 'plain.example', 'nested.example/a/b']);
    expect(craftBarSites('# Product\n\n## The craft bar\n\nNone recorded yet.\n')).toEqual([]);
    expect(craftBarSites('# Product\n\n## Users\n')).toEqual([]);
    expect(craftBarSites(null)).toEqual([]);
  });
});

describe('days and folders', () => {
  test('counts whole calendar days across a month and a DST change', () => {
    expect(daysBetween('2026-11-03', '2026-12-03')).toBe(30);
    expect(daysBetween('2026-10-20', '2026-10-27')).toBe(7);
    expect(daysBetween('2026-12-03', '2026-12-03')).toBe(0);
  });

  test('orders capture folders by day, then a same-day capture after the first', () => {
    const entries = ['2026-11-20.10', '2026-10-01', 'notes.md', '2026-11-20', '2026-11-20.2', '.DS_Store'];
    expect(captureFolders(entries)).toEqual(['2026-10-01', '2026-11-20', '2026-11-20.2', '2026-11-20.10']);
    expect(newestCapture(entries)).toBe('2026-11-20.10');
    expect(newestCapture(['tmp'])).toBeNull();
  });

  test('a second capture of one day gets the next free suffix', () => {
    expect(nextCaptureFolder(['2026-11-20'], '2026-12-03')).toBe('2026-12-03');
    expect(nextCaptureFolder(['2026-12-03', '2026-12-03.2'], '2026-12-03')).toBe('2026-12-03.3');
  });

  test('prunes every stale capture but the newest', () => {
    expect(prunableFolders(['2026-09-01', '2026-10-20', '2026-11-20'], '2026-12-03', 30)).toEqual([
      '2026-09-01',
      '2026-10-20',
    ]);
    expect(prunableFolders(['2026-09-01'], '2026-12-03', 30)).toEqual([]);
  });

  test('formats a local day', () => {
    expect(localDay(new Date(2026, 0, 5, 23, 30))).toBe('2026-01-05');
  });
});

describe('partsOf', () => {
  test('counts slices and top-level crops, reads crops done and each page kind', () => {
    const parts = partsOf([
      'home/index-1366-slice-1.png',
      'home/index-1366-slice-2.png',
      'home/done.md',
      'sections.md',
      'crops/hero.png',
      'crops/done.md',
      'crops/frames/hero-1.png',
      'type.md',
      'pages/pricing/sections.md',
      'pages/pricing/slice-1.png',
      'pages/about/none.md',
      'pages/product/slice-1.png',
      'notes.md',
    ]);
    expect(parts).toEqual({
      home: 2,
      homeDone: true,
      sections: true,
      crops: 1,
      cropsDone: true,
      sectionCrops: 0,
      sectionCropsDone: false,
      type: true,
      pages: { pricing: 'taken', about: 'none' },
    });
    expect(describeParts(parts)).toBe('home 2 · sections · crops 1 · type · page:about (none) · page:pricing');
    expect(describeParts(partsOf(['crops/a.png', 'home/a.png']))).toBe('home 1 (not done) · crops 1 (not done)');
  });

  test('counts the section crops apart from the product crops, done once section-crops/done.md is there', () => {
    const parts = partsOf(['sections.md', 'section-crops/s01.png', 'section-crops/s02.png', 'section-crops/done.md', 'crops/a.png']);
    expect(parts).toMatchObject({ crops: 1, cropsDone: false, sectionCrops: 2, sectionCropsDone: true });
    expect(describeParts(parts)).toBe('no home · sections · crops 1 (not done) · section-crops 2');
    expect(describeParts(partsOf(['section-crops/s01.png']))).toBe('no home · section-crops 1 (not done)');
  });
});

describe('what a run takes', () => {
  test('a capture is fresh under the max age and stale at it', () => {
    expect(freshness('2026-11-04', '2026-12-03', 30)).toEqual({ state: 'fresh', age: 29 });
    expect(freshness('2026-11-03', '2026-12-03', 30)).toEqual({ state: 'stale', age: 30 });
    expect(freshness(null, '2026-12-03', 30)).toEqual({ state: 'missing', age: null });
  });

  test('crops count as taken only once done, and a page kind the site lacks counts as taken', () => {
    const need = ['home', 'sections', 'crops', 'type', 'page:pricing'];
    expect(missingParts(partsOf(['home/a.png', 'home/done.md', 'sections.md', 'crops/a.png']), need)).toEqual([
      'crops',
      'type',
      'page:pricing',
    ]);
    expect(
      missingParts(
        partsOf(['home/a.png', 'home/done.md', 'sections.md', 'crops/done.md', 'type.md', 'pages/pricing/none.md']),
        need,
      ),
    ).toEqual([]);
    expect(missingParts(null, ['home'])).toEqual(['home']);
    expect(missingParts(partsOf(['home/a.png']), ['home'])).toEqual(['home']);
  });

  test('the crop floor counts only done sites and needs six from two by default', () => {
    const site = (n, done = true) =>
      partsOf([...Array.from({ length: n }, (_, i) => `crops/c${i}.png`), ...(done ? ['crops/done.md'] : [])]);
    expect(cropFloor([site(3), site(3), site(0)])).toEqual({ crops: 6, sites: 2, met: true });
    expect(cropFloor([site(6), site(0)])).toEqual({ crops: 6, sites: 1, met: false });
    expect(cropFloor([site(4), site(4, false), site(1), null])).toEqual({ crops: 5, sites: 2, met: false });
    expect(cropFloor([site(3), site(3)], { minCrops: 6, minSites: 3 })).toEqual({ crops: 6, sites: 2, met: false });
  });

  test('section crops are taken once done, and meet the same floor over their own count', () => {
    expect(missingParts(partsOf(['section-crops/a.png']), ['section-crops'])).toEqual(['section-crops']);
    expect(missingParts(partsOf(['section-crops/done.md']), ['section-crops'])).toEqual([]);
    const site = (n) => partsOf([...Array.from({ length: n }, (_, i) => `section-crops/s${i}.png`), 'section-crops/done.md', 'crops/done.md']);
    expect(cropFloor([site(2), site(2), site(2)], { sections: true })).toEqual({ crops: 6, sites: 3, met: true });
    expect(cropFloor([site(2), site(2), site(2)])).toEqual({ crops: 0, sites: 0, met: false });
  });
});

describe('filesToSnapshot', () => {
  test('adds only parts the snapshot lacks, keeps notes, never brings back a removed file', () => {
    expect(
      filesToSnapshot({
        sourceFiles: ['home/a.png', 'sections.md', 'crops/a.png', 'crops/c.png', 'crops/done.md', 'type.md', 'notes.md'],
        snapshotFiles: ['home/a.png', 'sections.md', 'crops/a.png', 'crops/done.md'],
        copied: ['home/a.png', 'sections.md', 'crops/a.png', 'crops/b.png', 'crops/done.md'],
      }),
    ).toEqual(['type.md', 'notes.md']);
    expect(
      filesToSnapshot({ sourceFiles: ['crops/a.png', 'crops/done.md'], snapshotFiles: [], copied: [] }),
    ).toEqual(['crops/a.png', 'crops/done.md']);
    expect(
      filesToSnapshot({
        sourceFiles: ['crops/a.png', 'crops/done.md', 'section-crops/s01.png', 'section-crops/done.md'],
        snapshotFiles: ['crops/a.png', 'crops/done.md'],
        copied: ['crops/a.png', 'crops/done.md'],
      }),
    ).toEqual(['section-crops/s01.png', 'section-crops/done.md']);
  });
});

describe('floorRetakes', () => {
  const rows = [
    { site: 'a.com', cropsFromStore: true, recutBefore: false },
    { site: 'b.com', cropsFromStore: true, recutBefore: true },
    { site: 'c.com', cropsFromStore: false, recutBefore: false },
  ];

  test('under the floor, asks each capture whose crops came from the store once', () => {
    expect(floorRetakes(rows, { floorMet: false, pending: false })).toEqual(['a.com']);
  });

  test('asks nothing once the floor is met, or while a site still has crops to take', () => {
    expect(floorRetakes(rows, { floorMet: true, pending: false })).toEqual([]);
    expect(floorRetakes(rows, { floorMet: false, pending: true })).toEqual([]);
  });
});

describe('filesToSave', () => {
  test('copies what is new or changed, removes what the run took and dropped, never the manifest', () => {
    const inStore = new Set(['home/a.png', 'sections.md']);
    expect(
      filesToSave({
        snapshotFiles: ['craft-bar.json', 'home/a.png', 'sections.md', 'crops/new.png', 'type.md'],
        copied: ['home/a.png', 'sections.md', 'crops/cut.png'],
        inStore: (f) => inStore.has(f),
        sameInStore: (f) => inStore.has(f),
      }),
    ).toEqual({ copy: ['crops/new.png', 'type.md'], remove: ['crops/cut.png'] });
  });

  test('never puts back a file it took that another run has removed from the store', () => {
    expect(
      filesToSave({
        snapshotFiles: ['crops/a.png', 'crops/gone.png'],
        copied: ['crops/a.png', 'crops/gone.png'],
        inStore: (f) => f === 'crops/a.png',
        sameInStore: (f) => f === 'crops/a.png',
      }),
    ).toEqual({ copy: [], remove: [] });
  });
});

describe('parseCraftBarArgs', () => {
  test('needs home and sections unless told otherwise', () => {
    expect(parseCraftBarArgs(['status'])).toMatchObject({ command: 'status', need: ['home', 'sections'], maxAge: 30 });
    expect(parseCraftBarArgs(['snapshot', '/s/craft-bar', '--need', 'crops,page:pricing', '--max-age', '14'])).toMatchObject({
      command: 'snapshot',
      dir: '/s/craft-bar',
      need: ['crops', 'page:pricing'],
      maxAge: 14,
    });
    expect(parseCraftBarArgs(['save', '/s/craft-bar'])).toMatchObject({ command: 'save', dir: '/s/craft-bar' });
    expect(parseCraftBarArgs(['snapshot', '/s', '--refresh', 'stripe.com, linear.app']).refresh).toEqual([
      'stripe.com',
      'linear.app',
    ]);
    expect(parseCraftBarArgs(['status', '--refresh', 'stripe.com']).error).toMatch(/unknown option/);
    expect(parseCraftBarArgs(['status'], { maxAge: 14 }).maxAge).toBe(14);
    expect(parseCraftBarArgs(['status', '--need', 'home,section-crops']).need).toEqual(['home', 'section-crops']);
  });

  test('refuses an unknown command, part or option, a bad age and a missing folder', () => {
    expect(parseCraftBarArgs([]).error).toMatch(/status, snapshot, save or path/);
    expect(parseCraftBarArgs(['status', '--need', 'slices']).error).toMatch(/unknown part/);
    expect(parseCraftBarArgs(['status', '--max-age', '0']).error).toMatch(/--max-age/);
    expect(parseCraftBarArgs(['status', '--fast']).error).toMatch(/unknown option/);
    expect(parseCraftBarArgs(['snapshot']).error).toMatch(/snapshot folder/);
    expect(parseCraftBarArgs(['status', 'extra']).error).toMatch(/unexpected/);
  });
});

describe('the CLI against the fixture project', () => {
  const HOME = tempDir();
  const run = (args, cwd) => spawnSync(process.execPath, [BIN, 'craft-bar', ...args], { cwd, encoding: 'utf8', env: { ...process.env, HOME } });

  test('one store for the machine: what a run of one project captured and saved, a run of another takes', () => {
    const repo = makeRepo({ fixture: true });
    const store = join(HOME, '.cache', 'design-harness', 'craft-bar');
    expect(run(['path'], repo).stdout.trim()).toBe(store);

    const snap = join(tempDir(), 'craft-bar');
    const first = run(['snapshot', snap, '--need', 'home'], repo);
    expect(first.status).toBe(3);
    expect(first.stdout).toMatch(/stripe\.com\s+missing/);
    expect(first.stdout).toMatch(/max age 30 d/);
    for (const site of ['stripe.com', 'linear.app', 'mercury.com']) expect(existsSync(join(snap, site, 'home'))).toBe(true);

    // A run captures one site's homepage into the snapshot, then saves it.
    writeFileSync(join(snap, 'stripe.com', 'home', 'index-1366-s01.png'), 'png');
    writeFileSync(join(snap, 'stripe.com', 'home', 'done.md'), 'opened, no dialog\n');
    const saved = run(['save', snap], repo);
    expect(saved.status).toBe(0);
    expect(saved.stdout).toMatch(/stripe\.com: 2 saved, 0 removed → .*craft-bar\/stripe\.com\/\d{4}-\d{2}-\d{2}/);
    expect(saved.stdout).toMatch(/linear\.app: nothing captured, nothing saved/);
    expect(readdirSync(join(store, 'stripe.com'))).toHaveLength(1);

    // A run of another project takes it from the store, and nothing was kept in the first.
    expect(existsSync(join(repo, '.design-harness', 'craft-bar'))).toBe(false);
    const again = run(['snapshot', join(tempDir(), 'craft-bar'), '--need', 'home'], makeRepo({ fixture: true }));
    expect(again.stdout).toMatch(/stripe\.com\s+fresh\s+\S+ \(0 d\)\s+home 1/);
    const status = run(['status', '--need', 'home,crops'], repo);
    expect(status.status).toBe(0);
    expect(status.stdout).toMatch(/floor 6 from 2: NOT met/);
  });

  test('a site not in the craft bar cannot be refreshed; an empty craft bar and no settings are refused', () => {
    const repo = makeRepo({ fixture: true });
    const r = run(['snapshot', join(tempDir(), 'cb'), '--refresh', 'example.org'], repo);
    expect(r.status).toBe(1);
    expect(r.stderr).toMatch(/example\.org is not in the craft bar \(stripe\.com, linear\.app, mercury\.com\)/);
    writeFileSync(join(repo, 'site', 'PRODUCT.md'), '# Product\n\n## The craft bar\n\nNone recorded yet.\n');
    const empty = run(['status'], repo);
    expect(empty.status).toBe(1);
    expect(empty.stderr).toMatch(/site\/PRODUCT\.md lists no site under „The craft bar".*surfaces\.web\.craftBar is empty/);
    expect(run(['status', '--surface', 'app'], repo).stdout).toMatch(/linear\.app/);
    const outside = run(['status'], makeRepo());
    expect(outside.status).toBe(1);
    expect(outside.stderr).toMatch(/PRODUCT\.md → „The craft bar": run it inside a project with a design-harness\.json/);
  });
});

describe("the craft bar's ambition", () => {
  const list = DEFAULTS.craftBar.collection;
  const notesOf = (site) => readFileSync(join(PLUGIN_ROOT, 'tools', 'craft-bar', 'notes', `${site}.md`), 'utf8');
  const notes = (colour, word, sizes = {}) =>
    [
      '---',
      ...Object.entries({ taken: '2026-12-27', colour, headline: 60, section: 40, card: 20, body: 16, ...sizes }).map(([k, v]) => `${k}: ${v}`),
      '---',
      ...[...TOPICS, AMOUNTS].flatMap((t) => ['', `## ${t}`, '', `${word} on`, `${t}.`]),
      '',
    ].join('\n');

  test('the plugin ships notes on each site of its list, and on no other', () => {
    expect(readdirSync(join(PLUGIN_ROOT, 'tools', 'craft-bar', 'notes')).sort()).toEqual(list.map((c) => `${c.site}.md`).sort());
    for (const { site } of list) expect(parseNotes(notesOf(site)), site).not.toHaveProperty('error');
  });

  test("a bold site's colour is stronger than any quiet one's", () => {
    const colours = (tone) => list.filter((c) => c.tone === tone).map((c) => parseNotes(notesOf(c.site)).colour);
    expect(Math.max(...colours('quiet'))).toBeLessThan(Math.min(...colours('bold')));
  });

  test('the notes name no site, no colour and no picture file: who reads them is not to know what a site looks like', () => {
    const names = ['linear', 'granola', 'panacea', 'eightsend', 'oxide', 'daylight', 'stripe', 'clay', 'playdate', 'graza'];
    const hues = ['red', 'orange', 'amber', 'yellow', 'lime', 'green', 'teal', 'blue', 'indigo', 'violet', 'purple', 'pink', 'magenta', 'brown', 'beige', 'cream'];
    for (const { site } of list) {
      const text = notesOf(site);
      for (const word of [...names, ...hues]) expect(text, `${site}: ${word}`).not.toMatch(new RegExp(`\\b${word}`, 'i'));
      expect(text, site).not.toMatch(/#[0-9a-f]{3,8}\b|rgb\(|oklch\(|https?:|\.(png|jpe?g|webp)\b/i);
    }
  });

  test('puts the sites together topic by topic, each topic from another site on, and ends on the quietest', () => {
    const text = composeAmbition([parseNotes(notes(6, 'First', { headline: 80 })), parseNotes(notes(2, 'Second'))]);
    expect(text).toContain('2 sites');
    expect(text).toMatch(/## What the hero leads with\n\n- First on What the hero leads with\.\n- Second on/);
    expect(text).toMatch(/## Colour\n\n- Second on Colour\.\n- First on/);
    expect(text).toContain('- Headline: 60–80 px');
    expect(text).toContain('headline to section heading 1.50–2.00; section heading to card title 2.00;');
    expect(text.trimEnd()).toMatch(/## The quietest site, in amounts\n\nSecond on Amounts\.$/);
  });

  test('notes that lack a number or a topic are refused by its name', () => {
    expect(parseNotes('Just words').error).toMatch(/no head/);
    expect(parseNotes(notes(4, 'It').replace('card: 20\n', '')).error).toMatch(/lack card in their head/);
    expect(parseNotes(notes(4, 'It', { body: '14-16' })).error).toMatch(/no number for body/);
    expect(parseNotes(notes(11, 'It')).error).toMatch(/over 10/);
    expect(parseNotes(notes(4, 'It').replace('## Depth', '## Deep')).error).toMatch(/lack „Depth"/);
  });

  test("a run whose sites are all on the plugin's list has it at once; another site's notes are taken once and kept", () => {
    const HOME = tempDir();
    const run = (args, cwd) => spawnSync(process.execPath, [BIN, 'craft-bar', ...args], { cwd, encoding: 'utf8', env: { ...process.env, HOME } });
    const barOf = (repo, ...sites) => writeFileSync(join(repo, 'site', 'PRODUCT.md'), `# Product\n\n## The craft bar\n\n${sites.map((s) => `- https://${s}/`).join('\n')}\n`);
    const repo = makeRepo({ fixture: true });
    const out = join(tempDir(), 'craft-bar-ambition.md');
    expect(run(['ambition'], repo).stderr).toMatch(/takes the file to write/);

    barOf(repo, 'linear.app', 'clay.com');
    const listed = run(['ambition', out], repo);
    expect(listed.status).toBe(0);
    expect(readFileSync(out, 'utf8')).toMatch(/^# The craft bar's ambition/);

    barOf(repo, 'linear.app', 'wordbill.example');
    const other = join(tempDir(), 'craft-bar-ambition.md');
    const lacking = run(['ambition', other], repo);
    expect(lacking.status).toBe(3);
    expect(lacking.stdout).toMatch(/1 of 2 site\(s\) have no notes[^]*\n {2}wordbill\.example\n/);
    expect(existsSync(other)).toBe(false);
    const without = join(tempDir(), 'craft-bar-ambition.md');
    expect(run(['ambition', without, '--without', 'wordbill.example'], repo).stdout).toMatch(/notes on 1 site/);
    expect(run(['ambition', without, '--without', 'linear.app,wordbill.example'], repo).stderr).toMatch(/no site is left/);

    const snap = join(tempDir(), 'craft-bar');
    run(['snapshot', snap, '--need', 'home'], repo);
    writeFileSync(join(snap, 'wordbill.example', NOTES_FILE), notes(4, 'It'));
    expect(run(['save', snap], repo).status).toBe(0);
    const second = makeRepo({ fixture: true });
    barOf(second, 'linear.app', 'wordbill.example');
    expect(run(['ambition', other], second).status).toBe(0);
    expect(readFileSync(other, 'utf8')).toContain('It on Motion.');
  });
});
