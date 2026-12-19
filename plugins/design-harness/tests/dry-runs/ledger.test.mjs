import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

import { afterAll, describe, expect, test } from 'vitest';

import { addWorktree, cleanup, git, makeRepo, tempDir } from '../helpers.mjs';
import { behindMain, conflictSides, expand, lanes, logWalk, pass, PLUGIN_ROOT, readers, reading, readingChange, readingParts, readWalks, reconcile, mainRef, scenariosFor, status, unstaged, usage, walkerBody, walkerBrief, walkLine, walkName, WALKS_DIR } from './ledger.mjs';
import { SCENARIOS, SETS } from './sets.mjs';

afterAll(cleanup);

const SCENARIO_TEXT = [
  '# Dry runs',
  'Shared.',
  '## Pass criteria',
  'Every run.',
  '## Set 1 — The look',
  '### S1',
  'one',
  '## Set 2 — Page reworks',
  '### S2',
  'two',
].join('\n');

function project(files) {
  const root = tempDir('dh-ledger-');
  for (const [rel, text] of Object.entries(files)) {
    mkdirSync(join(root, rel, '..'), { recursive: true });
    writeFileSync(join(root, rel), text);
  }
  return root;
}

describe('a set’s part of the scenarios', () => {
  test('is the shared part and the set’s own runs, and no other set’s', () => {
    expect(scenariosFor(SCENARIO_TEXT, '1')).toBe(SCENARIO_TEXT.split('## Set 2')[0]);
    expect(scenariosFor(SCENARIO_TEXT, '2')).toContain('Every run.');
    expect(scenariosFor(SCENARIO_TEXT, '2')).toContain('two');
    expect(scenariosFor(SCENARIO_TEXT, '2')).not.toContain('one');
  });

  test('a set without its heading is an error', () => {
    expect(() => scenariosFor(SCENARIO_TEXT, '3')).toThrow(/## Set 3/);
  });
});

describe('a set’s reading', () => {
  const sets = {
    1: { name: 'one', reads: [SCENARIOS, 'docs/a.md', 'docs/ui/'] },
    2: { name: 'two', reads: [SCENARIOS, 'docs/b.md'] },
  };
  const files = {
    [SCENARIOS]: SCENARIO_TEXT,
    'docs/a.md': 'a',
    'docs/b.md': 'b',
    'docs/ui/run.md': 'run',
    'docs/ui/.DS_Store': 'x',
  };

  test('a folder stands for every file under it, the system’s litter left out', () => {
    const root = project(files);
    expect(expand(root, sets[1].reads)).toEqual(['docs/a.md', 'docs/ui/run.md', SCENARIOS]);
    expect(() => expand(root, ['docs/gone.md'])).toThrow(/docs\/gone\.md/);
  });

  test('a set never walked is walked; once passed, it is not, until a file it reads changes', () => {
    const root = project(files);
    let ledger = {};
    expect(status(root, ledger, sets).map((s) => s.state)).toEqual(['walk', 'walk']);

    const stamps = Object.fromEntries(status(root, ledger, sets).map((s) => [s.set, s.stamp]));
    ledger = pass(root, ledger, '1', stamps[1], '2026-12-09', sets);
    ledger = pass(root, ledger, '2', stamps[2], '2026-12-09', sets);
    expect(status(root, ledger, sets).map((s) => s.state)).toEqual(['passed', 'passed']);

    writeFileSync(join(root, 'docs/ui/run.md'), 'run, changed');
    const after = status(root, ledger, sets);
    expect(after.map((s) => s.state)).toEqual(['walk', 'passed']);
    expect(after[0].changed).toEqual(['docs/ui/run.md']);
  });

  test('another set’s runs changing walks only that set; the shared part walks every set', () => {
    const root = project(files);
    let ledger = {};
    for (const s of status(root, ledger, sets)) ledger = pass(root, ledger, s.set, s.stamp, '2026-12-09', sets);

    writeFileSync(join(root, SCENARIOS), SCENARIO_TEXT.replace('two', 'two, changed'));
    expect(status(root, ledger, sets).map((s) => s.state)).toEqual(['passed', 'walk']);

    writeFileSync(join(root, SCENARIOS), SCENARIO_TEXT.replace('Every run.', 'Every run, changed.'));
    expect(status(root, ledger, sets).map((s) => s.state)).toEqual(['walk', 'walk']);
  });

  test('a file added to a folder a set reads walks it again', () => {
    const root = project(files);
    let ledger = {};
    for (const s of status(root, ledger, sets)) ledger = pass(root, ledger, s.set, s.stamp, '2026-12-09', sets);
    writeFileSync(join(root, 'docs/ui/shell.md'), 'new');
    const after = status(root, ledger, sets);
    expect(after[0].state).toBe('walk');
    expect(after[0].changed).toEqual(['docs/ui/shell.md']);
  });

  test('a pass on a stamp the reading has moved from is refused', () => {
    const root = project(files);
    const { stamp } = reading(root, '1', sets);
    writeFileSync(join(root, 'docs/a.md'), 'a, fixed while the walk ran');
    expect(() => pass(root, {}, '1', stamp, '2026-12-09', sets)).toThrow(/walk it again/);
    expect(() => pass(root, {}, '9', stamp, '2026-12-09', sets)).toThrow(/no set 9/);
  });
});

describe('the sets a file is read by', () => {
  const sets = {
    1: { name: 'one', reads: [SCENARIOS, 'docs/a.md', 'docs/ui/'] },
    2: { name: 'two', reads: [SCENARIOS, 'docs/b.md'] },
  };
  const root = () => project({ [SCENARIOS]: SCENARIO_TEXT, 'docs/a.md': 'a', 'docs/b.md': 'b', 'docs/ui/run.md': 'run' });

  test('a file names the sets whose reading holds it, the scenarios every set', () => {
    const r = root();
    expect(readers(r, ['docs/a.md', 'docs/b.md', SCENARIOS], sets).map((f) => f.sets)).toEqual([['1'], ['2'], ['1', '2']]);
  });

  test('a path is taken absolute, from the repository or from the plugin root', () => {
    const r = root();
    expect(readers(r, [join(r, 'docs/a.md'), 'plugins/design-harness/docs/a.md', './docs/a.md'], sets)).toEqual([
      { file: 'docs/a.md', sets: ['1'] },
      { file: 'docs/a.md', sets: ['1'] },
      { file: 'docs/a.md', sets: ['1'] },
    ]);
  });

  test('a file not made yet counts in a folder a set reads; one no set reads, or outside the plugin, walks nothing', () => {
    const r = root();
    expect(readers(r, ['docs/ui/second.md', 'docs/c.md', 'tools/x/x.mjs', join(r, '..', 'CLAUDE.md')], sets).map((f) => f.sets)).toEqual([
      ['1'],
      [],
      [],
      [],
    ]);
  });
});

describe('a session’s items sorted into lanes', () => {
  const sets = {
    1: { name: 'one', reads: ['docs/a.md', 'docs/shared.md'] },
    2: { name: 'two', reads: ['docs/b.md', 'docs/shared.md'] },
  };
  const root = () => project({ 'docs/a.md': 'a', 'docs/b.md': 'b', 'docs/shared.md': 's' });
  const P = 'plugins/design-harness/';
  const summary = (result) => result.map((l) => [l.name, l.builder, l.items.join(','), l.sets.join(',')]);

  test('items sharing a file share a lane; the others each have one', () => {
    const result = lanes(root(), [
      { id: 1, slug: 'first', files: [`${P}docs/a.md`] },
      { id: 2, slug: 'tool', files: [`${P}tools/x/x.mjs`] },
      { id: 3, slug: 'third', files: [`${P}docs/a.md`, `${P}docs/b.md`] },
    ], sets);
    expect(summary(result)).toEqual([
      ['tool', 'agent', '2', ''],
      ['first', 'session', '1,3', '1,2'],
    ]);
  });

  test('an item goes after the item it builds on, in its lane, whatever the list’s order', () => {
    const result = lanes(root(), [
      { id: 'b', files: [`${P}docs/b.md`], after: ['a'] },
      { id: 'a', files: [`${P}docs/a.md`] },
    ], sets);
    expect(result).toHaveLength(1);
    expect(result[0].items).toEqual(['a', 'b']);
    expect(result[0].name).toBe('item-a');
    expect(result[0].builder).toBe('session');
  });

  test('the session builds the lane with the most files a set reads; lanes land walking nothing first, then fewest sets', () => {
    const result = lanes(root(), [
      { id: 1, slug: 'one-doc', files: [`${P}docs/a.md`] },
      { id: 2, slug: 'two-docs', files: [`${P}docs/b.md`, `${P}docs/shared.md`] },
      { id: 3, slug: 'readme', files: ['README.md'] },
    ], sets);
    expect(summary(result)).toEqual([
      ['readme', 'agent', '3', ''],
      ['one-doc', 'agent', '1', '1'],
      ['two-docs', 'session', '2', '1,2'],
    ]);
    expect(result.map((l) => l.land)).toEqual([1, 2, 3]);
  });

  test('a single lane is the session’s; lane names stay apart', () => {
    expect(lanes(root(), [{ id: 1, files: ['README.md'] }], sets)[0].builder).toBe('session');
    const twins = lanes(root(), [
      { id: 1, slug: 'Fix It', files: ['a.txt'] },
      { id: 2, slug: 'fix it', files: ['b.txt'] },
    ], sets);
    expect(twins.map((l) => l.name)).toEqual(['fix-it', 'fix-it-2']);
  });

  test('an item without files, one building on an item not listed, and a circle are errors', () => {
    expect(() => lanes(root(), [{ id: 1, files: [] }], sets)).toThrow(/names no file/);
    expect(() => lanes(root(), [{ id: 1, files: ['a'], after: [9] }], sets)).toThrow(/hold 1 back/);
    expect(() =>
      lanes(root(), [
        { id: 1, files: ['a'], after: [2] },
        { id: 2, files: ['b'], after: [1] },
      ], sets),
    ).toThrow(/circle/);
    expect(() => lanes(root(), [], sets)).toThrow(/no items/);
  });
});

describe('two branches’ ledgers reconciled', () => {
  const sets = {
    1: { name: 'one', reads: ['docs/a.md'] },
    2: { name: 'two', reads: ['docs/b.md'] },
    3: { name: 'three', reads: ['docs/c.md'] },
  };
  const LEDGER_FILE = 'tests/dry-runs/passed.json';
  const passAll = (root, ledger, today) => {
    for (const s of status(root, ledger, sets)) if (s.state === 'walk') ledger = pass(root, ledger, s.set, s.stamp, today, sets);
    return ledger;
  };

  test('each set keeps the side that passed on its text now; a set neither did is walked', () => {
    const root = project({ 'docs/a.md': 'a', 'docs/b.md': 'b', 'docs/c.md': 'c' });
    const base = passAll(root, {}, '2026-12-01');

    // One branch changed a.md and c.md and walked sets 1 and 3 …
    writeFileSync(join(root, 'docs/a.md'), 'a, ours');
    writeFileSync(join(root, 'docs/c.md'), 'c, ours');
    const ours = passAll(root, base, '2026-12-02');
    // … the other changed b.md and c.md and walked sets 2 and 3.
    writeFileSync(join(root, 'docs/a.md'), 'a');
    writeFileSync(join(root, 'docs/b.md'), 'b, theirs');
    writeFileSync(join(root, 'docs/c.md'), 'c, theirs');
    const theirs = passAll(root, base, '2026-12-03');

    // Rebased, the tree holds both changes; c.md merged into a text neither walked.
    writeFileSync(join(root, 'docs/a.md'), 'a, ours');
    writeFileSync(join(root, 'docs/c.md'), 'c, ours and theirs');
    const merged = reconcile(root, [ours, theirs], sets);
    expect(merged[1]).toEqual(ours[1]);
    expect(merged[2]).toEqual(theirs[2]);
    expect(merged[3]).toEqual(theirs[3]); // the latest walked, so `status` names what changed since
    expect(status(root, merged, sets).map((s) => s.state)).toEqual(['passed', 'passed', 'walk']);
  });

  test('a set on one side only is kept', () => {
    const root = project({ 'docs/a.md': 'a', 'docs/b.md': 'b', 'docs/c.md': 'c' });
    const ours = pass(root, {}, '1', reading(root, '1', sets).stamp, '2026-12-01', sets);
    expect(reconcile(root, [ours, {}], sets)).toEqual(ours);
  });

  test('the two sides are read from a conflict in the index; without one, none', () => {
    const root = project({ 'docs/a.md': 'a', [LEDGER_FILE]: '{}\n' });
    git(['init', '-q', '-b', 'main'], root);
    git(['add', '-A'], root);
    git(['commit', '-q', '-m', 'start'], root);
    expect(conflictSides(root, LEDGER_FILE)).toEqual([]);

    git(['checkout', '-q', '-b', 'side'], root);
    writeFileSync(join(root, LEDGER_FILE), '{ "1": { "stamp": "theirs" } }\n');
    git(['commit', '-q', '-am', 'side walked'], root);
    git(['checkout', '-q', 'main'], root);
    writeFileSync(join(root, LEDGER_FILE), '{ "1": { "stamp": "ours" } }\n');
    git(['commit', '-q', '-am', 'main walked'], root);
    expect(() => git(['merge', '-q', 'side'], root)).toThrow();

    expect(conflictSides(root, LEDGER_FILE)).toEqual([{ 1: { stamp: 'ours' } }, { 1: { stamp: 'theirs' } }]);
  });
});

describe('a set’s files not staged', () => {
  test('names a file whose working copy differs, and of the scenarios only the set’s own part', () => {
    const root = project({ [SCENARIOS]: SCENARIO_TEXT, 'docs/a.md': 'a' });
    git(['init', '-q', '-b', 'main'], root);
    git(['add', '-A'], root);
    git(['commit', '-q', '-m', 'start'], root);
    const files = [SCENARIOS, 'docs/a.md'];
    expect(unstaged(root, '1', files)).toEqual([]);

    writeFileSync(join(root, SCENARIOS), SCENARIO_TEXT.replace('two', 'two, changed'));
    expect(unstaged(root, '1', files)).toEqual([]);
    expect(unstaged(root, '2', files)).toEqual([SCENARIOS]);

    writeFileSync(join(root, 'docs/a.md'), 'a, changed');
    expect(unstaged(root, '1', files)).toEqual(['docs/a.md']);
    git(['add', 'docs/a.md'], root);
    expect(unstaged(root, '1', files)).toEqual([]);
  });

  test('outside a repository, none', () => {
    const root = project({ [SCENARIOS]: SCENARIO_TEXT });
    expect(unstaged(root, '1', [SCENARIOS])).toEqual([]);
  });
});

/** The runs with a heading in the scenarios that the walker's list of run IDs („S1 … S23, X3") leaves out. */
function runsNotNamed(scenarios, walker) {
  const named = new Set();
  for (const part of walker.match(/of run IDs \(([^)]*)\)/)[1].split(',').map((p) => p.trim())) {
    const range = part.match(/^([A-Z])(\d+) … \1(\d+)$/);
    if (!range) named.add(part);
    else for (let n = Number(range[2]); n <= Number(range[3]); n += 1) named.add(range[1] + n);
  }
  return [...scenarios.matchAll(/^### ([A-Z]\d+'?)/gm)].map((m) => m[1]).filter((id) => !named.has(id));
}

/** The paths „The sets" names for each set, as paths under the plugin root. */
function namedReading() {
  const text = readFileSync(join(PLUGIN_ROOT, SCENARIOS), 'utf8');
  const section = text.slice(text.indexOf('## The sets'), text.indexOf('## The state every run starts from'));
  const fixture = 'tests/fixtures/profile/';
  const paths = (chunk) =>
    [...chunk.matchAll(/`([^`\s]+)`/g)]
      .map((m) => m[1])
      .filter((p) => p.includes('/') && !p.startsWith('/'))
      .map((p) => (existsSync(join(PLUGIN_ROOT, p)) ? p : existsSync(join(PLUGIN_ROOT, fixture, p)) ? fixture + p : null))
      .filter(Boolean);
  const block = (marker) => {
    const lines = section.slice(section.indexOf(marker)).split('\n').slice(1);
    const start = lines.findIndex((l) => l.startsWith('- '));
    const end = lines.findIndex((l, i) => i > start && l.trim() === '');
    return lines.slice(start, end).join('\n');
  };
  const named = {};
  const add = (sets, list) => sets.forEach((s) => (named[s] = [...(named[s] ?? []), ...list]));
  for (const row of section.matchAll(/^\| \*\*(\d) — .*$/gm)) add([row[1]], paths(row[0].split('|').slice(3).join('|')));
  add(['1', '2', '3', '4', '5', '6', '7'], paths(block('**The common reading**')));
  add(['1', '2', '3', '4', '7'], paths(block('**The site reading**')));
  add(['5'], paths(block('**The product-UI reading**')));
  add(['6'], paths(block('**The README reading**')));
  return named;
}

describe('a set’s reading in parts', () => {
  const sets = { 1: { name: 'one', reads: [SCENARIOS, 'docs/'] } };
  const long = Array.from({ length: 60 }, (_, i) => `line ${i + 1} ${'x'.repeat(20)}`);
  const files = { [SCENARIOS]: SCENARIO_TEXT, 'docs/a.md': 'alpha\n', 'docs/long.md': `${long.join('\n')}\n` };

  test('holds every file whole, the scenarios as the set reads them, no part over the limit', () => {
    const root = project(files);
    writeFileSync(join(root, 'docs/p.png'), Buffer.from([1, 0, 2]));
    const { parts, binary } = readingParts(root, '1', { max: 900, sets });
    const all = parts.join('');
    for (const part of parts) expect(part.length).toBeLessThanOrEqual(900);
    expect(parts.length).toBeGreaterThan(2);
    expect(all).toContain('===== docs/a.md =====\nalpha\n');
    expect(all).toContain('- docs/long.md, 60 lines');
    for (const line of long) expect(all.split(`${line}\n`)).toHaveLength(2);
    expect(all).toContain('## Set 1 — The look');
    expect(all).not.toContain('## Set 2');
    expect(binary).toEqual(['docs/p.png']);
    expect(all).toContain('docs/p.png: not text');
    expect(() => readingParts(root, '9', { sets })).toThrow(/no set 9/);
  });

  test('a file too long for a part starts in the room the part in hand has left', () => {
    const root = project({ 'docs/a.md': 'alpha\n', 'docs/b.md': `${'b'.repeat(400)}\n`, 'docs/long.md': `${long.join('\n')}\n` });
    const { parts } = readingParts(root, '1', { max: 1600, sets: { 1: { name: 'one', reads: ['docs/'] } } });
    for (const part of parts) expect(part.length).toBeLessThanOrEqual(1600);
    expect(parts[0]).toContain('===== docs/a.md =====');
    expect(parts[0]).toMatch(/===== docs\/long\.md, lines 1–\d+ of 60 =====/);
    for (const line of long) expect(parts.join('').split(`${line}\n`)).toHaveLength(2);
  });

  test('the change names only the set’s files, the working tree included, a new file by its name', () => {
    const root = makeRepo();
    const write = (rel, text) => {
      mkdirSync(join(root, rel, '..'), { recursive: true });
      writeFileSync(join(root, rel), text);
    };
    for (const [rel, text] of Object.entries({ ...files, 'other.md': 'o\n' })) write(rel, text);
    git(['add', '-A'], root);
    git(['commit', '-q', '-m', 'base'], root);
    git(['checkout', '-q', '-b', 'work'], root);
    write('docs/new.md', 'new\n');
    write('other.md', 'changed\n');
    write(SCENARIOS, SCENARIO_TEXT.replace('one', 'one, changed').replace('two', 'two, changed'));
    git(['add', '-A'], root);
    git(['commit', '-q', '-m', 'work'], root);
    write('docs/a.md', 'beta\n');
    const change = readingChange(root, '1', 'main', ['docs/a.md', 'docs/long.md', 'docs/new.md', SCENARIOS]);
    expect(change).toContain('-alpha\n+beta');
    expect(change).toContain('whole in the parts: docs/new.md');
    expect(change).toContain('+one, changed');
    expect(change).not.toContain('two, changed');
    expect(change).not.toContain('other.md');
  });

  test('the walker’s brief is the tree’s walker instructions, then the set, the root and every file in order', () => {
    const body = walkerBody('---\nname: dry-run-walker\ntools: Read\n---\n# Dry-run walker\n\nYou walk dry runs.\n');
    expect(body).toBe('# Dry-run walker\n\nYou walk dry runs.\n');
    const paths = ['/s/set-7/part-01.md', '/s/set-7/part-02.md', '/s/set-7/change.diff'];
    const brief = walkerBrief({ body, set: '7', pluginRoot: '/w/plugins/design-harness', paths, change: 'a quote taken down' });
    expect(brief.startsWith('# Dry-run walker\n\nYou walk dry runs.\n')).toBe(true);
    expect(brief).toContain('- **The set:** 7');
    expect(brief).toContain('- **The plugin root:** /w/plugins/design-harness');
    expect(brief.indexOf('/s/set-7/part-01.md')).toBeLessThan(brief.indexOf('/s/set-7/part-02.md'));
    expect(brief.indexOf('/s/set-7/part-02.md')).toBeLessThan(brief.indexOf('/s/set-7/change.diff (the change under check)'));
    expect(brief).toContain('- **The change under check:** a quote taken down');
    expect(walkerBrief({ body, set: '1', pluginRoot: '/r', paths: paths.slice(0, 2) })).not.toContain('change under check');
  });

  test('the real walker’s instructions come without their front matter', () => {
    const body = walkerBody(readFileSync(join(PLUGIN_ROOT, 'agents/dry-run-walker.md'), 'utf8'));
    expect(body.startsWith('# Dry-run walker\n')).toBe(true);
    expect(body).not.toMatch(/^name: dry-run-walker/m);
  });

  test('the real sets fit in a few parts', () => {
    for (const set of Object.keys(SETS)) expect(readingParts(PLUGIN_ROOT, set).parts.length).toBeLessThanOrEqual(10);
  });
});

describe('the main a branch lands on', () => {
  test('a branch main has moved past is told so', () => {
    const repo = makeRepo();
    const tree = addWorktree(repo, 'late');
    expect(behindMain(tree)).toBe(0);
    git(['commit', '-q', '--allow-empty', '-m', 'another landing'], repo);
    expect(behindMain(tree)).toBe(1);
    expect(behindMain(tempDir())).toBe(0);
  });

  test('is GitHub’s main as last fetched, where the clone has it', () => {
    const origin = makeRepo();
    const clone = tempDir();
    git(['clone', '-q', origin, clone], tempDir());
    expect(mainRef(clone)).toBe('origin/main');
    expect(behindMain(clone)).toBe(0);
    git(['commit', '-q', '--allow-empty', '-m', 'merged on GitHub'], origin);
    expect(behindMain(clone)).toBe(0);
    git(['fetch', '-q', 'origin'], clone);
    expect(behindMain(clone)).toBe(1);
    expect(mainRef(origin)).toBe('main');
  });
});

describe('what each walk cost', () => {
  const at = '2026-12-18T09:00:00.000Z';
  const walk = (over = {}) => walkLine({ set: '1', result: 'pass', runs: 10, tokens: '300000', tools: '40', chars: 1000, at, ...over });

  test('a walk’s line holds its set, its stamp, its result, its runs, its cost and its reading’s size, as numbers', () => {
    expect(walk({ ms: '61000', stamp: 'abc' })).toEqual({ at, set: '1', stamp: 'abc', result: 'pass', runs: 10, tokens: 300000, tools: 40, ms: 61000, chars: 1000 });
    expect(walk().ms).toBeNull();
  });

  test('a set that is not one, a result that is neither, and a figure that is no whole number are refused', () => {
    expect(() => walk({ set: '9' })).toThrow(/no set 9/);
    expect(() => walk({ result: 'ok' })).toThrow(/pass or fail/);
    expect(() => walk({ tokens: '12k' })).toThrow(/--tokens/);
    expect(() => walk({ tools: null })).toThrow(/--tools/);
    expect(() => walk({ ms: '-1' })).toThrow(/--ms/);
  });

  test('the walks are summed per set and per day, from a date on', () => {
    const walks = [
      walk({ at: '2026-12-17T10:00:00.000Z', tokens: 100 }),
      walk({ tokens: 200, tools: 10 }),
      walk({ result: 'fail', tokens: 300, tools: 30, chars: 1200 }),
      walk({ set: '5', runs: 2, tokens: 50, tools: 5 }),
    ];
    const all = usage(walks);
    expect(all.total).toEqual({ walks: 4, tokens: 650, tools: 85 });
    expect(all.sets[0]).toEqual({ set: '1', walks: 3, passed: 2, failed: 1, tokens: 600, tools: 80, runs: 30, chars: 1200 });
    expect(all.days).toEqual([{ day: '2026-12-17', walks: 1, tokens: 100 }, { day: '2026-12-18', walks: 3, tokens: 550 }]);
    expect(usage(walks, '2026-12-18').sets.map((s) => [s.set, s.walks])).toEqual([['1', 2], ['5', 1]]);
  });

  test('each walk is a file of its own under the plugin root, named by its time, its set and random letters', () => {
    const root = tempDir('dh-walks-');
    expect(readWalks(root)).toEqual([]);
    expect(walkName(walk(), 'a1b2c3')).toBe('2026-12-18T09-00-00-000Z-set-1-a1b2c3.json');
    const first = logWalk(root, walk({ at: '2026-12-18T10:00:00.000Z' }), 'aaaaaa');
    const second = logWalk(root, walk({ set: '2' }), 'bbbbbb');
    expect(first.startsWith(`${WALKS_DIR}/`)).toBe(true);
    expect(() => logWalk(root, walk({ set: '2' }), 'bbbbbb')).toThrow(/EEXIST/);
    expect(JSON.parse(readFileSync(join(root, second), 'utf8')).set).toBe('2');
    writeFileSync(join(root, WALKS_DIR, 'broken.json'), 'not json');
    expect(readWalks(root).map((w) => w.set)).toEqual(['2', '1']);
  });

  test('two branches’ walks are two sets of files: merged, they meet without a conflict', () => {
    const repo = makeRepo();
    const tree = addWorktree(repo, 'walks');
    git(['add', '-A'], tree);
    logWalk(tree, walk(), 'aaaaaa');
    git(['add', '-A'], tree);
    git(['commit', '-q', '-m', 'one walk'], tree);
    logWalk(repo, walk({ set: '2' }), 'bbbbbb');
    git(['add', '-A'], repo);
    git(['commit', '-q', '-m', 'another walk'], repo);
    git(['merge', '-q', '--no-edit', 'wt-walks'], repo);
    expect(readWalks(repo).map((w) => w.set).sort()).toEqual(['1', '2']);
  });
});

describe('the sets’ reading, against „The sets"', () => {
  const text = readFileSync(join(PLUGIN_ROOT, SCENARIOS), 'utf8');

  test('the sets are the scenarios’ sets, each with its heading', () => {
    const headings = [...text.matchAll(/^## Set (\d) /gm)].map((m) => m[1]);
    expect(Object.keys(SETS)).toEqual(headings);
  });

  test('the walker names every run the scenarios hold', () => {
    const walker = readFileSync(join(PLUGIN_ROOT, 'agents/dry-run-walker.md'), 'utf8');
    expect(runsNotNamed(text, walker), 'add these to the run IDs in agents/dry-run-walker.md → „What you are given"').toEqual([]);
    expect(runsNotNamed('### S1 — a\n### S2 — b\n### N3\' — c\n### C1 — d', 'a list\nof run IDs (S1 … S2, N3\').')).toEqual(['C1']);
    expect(runsNotNamed('### S2 — a\n### S3 — b', 'a list of run IDs (S1 … S2).')).toEqual(['S3']);
  });

  test('every file a set reads exists', () => {
    for (const set of Object.keys(SETS)) expect(() => expand(PLUGIN_ROOT, SETS[set].reads)).not.toThrow();
  });

  test('every path „The sets" names for a set is in that set’s reading', () => {
    const named = namedReading();
    expect(Object.keys(named).sort()).toEqual(Object.keys(SETS));
    const missing = [];
    for (const [set, paths] of Object.entries(named)) {
      for (const p of paths) {
        const held = SETS[set].reads.some((e) => e === p || (e.endsWith('/') && p.startsWith(e)));
        if (!held) missing.push(`set ${set}: ${p}`);
      }
    }
    expect(named[1].length).toBeGreaterThan(10);
    expect(missing).toEqual([]);
  });
});
