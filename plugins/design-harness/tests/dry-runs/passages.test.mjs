import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

import { afterAll, describe, expect, test } from 'vitest';

import { cleanup, tempDir } from '../helpers.mjs';
import { pass, PLUGIN_ROOT, status, walkerBrief } from './ledger.mjs';
import { citationKeys, keyHashes, names, parseCited, runKeys, scenarioKeys, scenarioParts, sections } from './passages.mjs';
import { SCENARIOS, SETS } from './sets.mjs';

afterAll(cleanup);

const STEPS = [
  '# Steps',
  'Every run reads this.',
  '## 0 — Scope',
  'scope',
  '```',
  '## not a heading, in a fence',
  '```',
  '## 3 — Diagnose',
  'diagnose',
  '### B. The language',
  'the language',
  '## 6 — Verify',
  'verify',
].join('\n');

const SCENARIO_TEXT = [
  '# Dry runs',
  'Shared.',
  '## Set 1 — The look',
  'The set’s own words.',
  '### S1 — the homepage',
  'one',
  '### S3 — after S1’s report',
  'three',
  '### The session’s lessons — L1',
  'lessons, shared by the set',
  '### L1 — a lesson',
  'lesson',
  '## Set 2 — Page reworks',
  '### S2 — a page',
  'two',
].join('\n');

function project(files) {
  const root = tempDir('dh-passages-');
  for (const [rel, text] of Object.entries(files)) {
    mkdirSync(join(root, rel, '..'), { recursive: true });
    writeFileSync(join(root, rel), text);
  }
  return root;
}

const cited = (lines) => `## Set 1 report\n\nAll pass.\n\n\`\`\`cited\n${lines.join('\n')}\n\`\`\`\n`;

describe('a doc cut at its ## headings', () => {
  test('has its opening, its sections, and no heading inside a fence', () => {
    const cut = sections(STEPS);
    expect(cut.opening).toBe('# Steps\nEvery run reads this.');
    expect(cut.sections.map((s) => s.title)).toEqual(['0 — Scope', '3 — Diagnose', '6 — Verify']);
    expect(cut.sections[1].text).toContain('### B. The language');
    expect(cut.headings.find((h) => h.title === 'B. The language').section).toBe(1);
  });

  test('a heading is named by its start at a word’s end, quotes, marks and „Step" aside', () => {
    expect(names('3 — Diagnose', '3')).toBe(true);
    expect(names('3 — Diagnose', 'Step 3')).toBe(true);
    expect(names('3a — A design language', '3')).toBe(false);
    expect(names('B. The language', '„B. The language"')).toBe(true);
    expect(names('Step 0 — the settings, the surface and the route', '„Step 0"')).toBe(true);
    expect(names('Step 0 — the settings, the surface and the route', 'Step 1')).toBe(false);
  });
});

describe('a citation’s keys', () => {
  test('stand for the ## section that holds the heading, with the file’s opening and outline', () => {
    expect(citationKeys('docs/engine/steps.md → 3 → „B. The language"', STEPS)).toEqual({
      file: 'docs/engine/steps.md',
      keys: ['docs/engine/steps.md#(opening)', 'docs/engine/steps.md#(outline)', 'docs/engine/steps.md#3 — Diagnose'],
      whole: false,
    });
  });

  test('a deeper heading alone finds its ## section', () => {
    expect(citationKeys('`docs/engine/steps.md` → „B. The language"', STEPS).keys).toContain('docs/engine/steps.md#3 — Diagnose');
  });

  test('a bold label that opens a line or a list item finds its ## section', () => {
    const doc = '# D\n## 1 — Worktree\n**Enter a worktree** as step 1 says.\n## 2 — Records\n- **Trust is content** — proof.\n';
    expect(citationKeys('docs/site/sync.md → „Enter a worktree"', doc).keys).toContain('docs/site/sync.md#1 — Worktree');
    expect(citationKeys('docs/site/records.md → „Trust is content"', doc).keys).toContain('docs/site/records.md#2 — Records');
  });

  test('a heading followed by an item or a topic, without an arrow, is found by its quoted words or its number', () => {
    expect(citationKeys('docs/engine/steps.md → „6 — Verify" item 3', STEPS).keys).toContain('docs/engine/steps.md#6 — Verify');
    expect(citationKeys('docs/engine/steps.md → 3 item 6', STEPS).keys).toContain('docs/engine/steps.md#3 — Diagnose');
    expect(citationKeys('docs/engine/steps.md → 0: no site', STEPS).keys).toContain('docs/engine/steps.md#0 — Scope');
  });

  test('a heading the file lacks stands for the whole file, and says so', () => {
    expect(citationKeys('docs/engine/steps.md → 9 — Nothing', STEPS)).toEqual({ file: 'docs/engine/steps.md', keys: ['docs/engine/steps.md'], whole: true });
  });

  test('a file outside the procedure’s markdown counts whole', () => {
    expect(citationKeys('tests/fixtures/profile/design-harness.json → surfaces', '{}').keys).toEqual(['tests/fixtures/profile/design-harness.json']);
  });

  test('a path given from the repository or absolute is taken under the plugin root', () => {
    expect(citationKeys('/w/plugins/design-harness/docs/engine/steps.md → 6', STEPS).keys).toContain('docs/engine/steps.md#6 — Verify');
  });
});

describe('the scenarios in pieces', () => {
  test('each set’s runs, its own text with its sections that are no run, and the shared part', () => {
    const { parts, runs } = scenarioParts(SCENARIO_TEXT);
    expect(runs).toEqual({ 1: ['S1', 'S3', 'L1'], 2: ['S2'] });
    expect(parts.shared).toBe('# Dry runs\nShared.\n');
    expect(parts['set-1']).toContain('The set’s own words.');
    expect(parts['set-1']).toContain('lessons, shared by the set');
    expect(parts['run-S3']).toContain('three');
    expect(parts['run-S3']).not.toContain('lesson');
  });

  test('a run rests on the runs of its set it names', () => {
    const keys = scenarioKeys(scenarioParts(SCENARIO_TEXT), '1', 'S3');
    expect(keys).toContain(`${SCENARIOS}#run-S1`);
    expect(scenarioKeys(scenarioParts(SCENARIO_TEXT), '1', 'S1')).not.toContain(`${SCENARIOS}#run-S3`);
  });

  test('the real scenarios cut into every set’s runs', () => {
    const { runs } = scenarioParts(readFileSync(join(PLUGIN_ROOT, SCENARIOS), 'utf8'));
    expect(Object.keys(runs)).toEqual(Object.keys(SETS));
    for (const set of Object.keys(SETS)) expect(runs[set].length).toBeGreaterThan(0);
  });
});

describe('the cited block', () => {
  test('gives each run its citations, a sub-run as its run, several on a line', () => {
    const { runs, bad } = parseCited(cited(['S1 | docs/engine/steps.md → 0', 'N8 (a) | docs/engine/steps.md → 3; docs/engine/steps.md → 6', 'not a citation']));
    expect(runs.get('S1')).toEqual(['docs/engine/steps.md → 0']);
    expect(runs.get('N8')).toEqual(['docs/engine/steps.md → 3', 'docs/engine/steps.md → 6']);
    expect(bad).toEqual(['not a citation']);
  });

  test('a „;" splits a line only where the next piece names a file', () => {
    const { runs } = parseCited(
      cited([
        'S1 | docs/engine/steps.md → 4 — Print the recommendation; ask only for the direction',
        'S1 | docs/engine/steps.md → 4 — Print the recommendation; ask only for the direction; docs/site/look.md → 3; tests/fixtures/x.json',
      ]),
    );
    expect(runs.get('S1')).toEqual([
      'docs/engine/steps.md → 4 — Print the recommendation; ask only for the direction',
      'docs/engine/steps.md → 4 — Print the recommendation; ask only for the direction',
      'docs/site/look.md → 3',
      'tests/fixtures/x.json',
    ]);
  });

  test('a report without one names no run', () => {
    expect(parseCited('## Set 1 report\nAll pass.').runs.size).toBe(0);
  });
});

describe('the ledger, run by run', () => {
  const sets = { 1: { name: 'one', reads: [SCENARIOS, 'docs/engine/steps.md', 'docs/site/look.md', 'tests/fixtures/x.json'] } };
  const files = {
    [SCENARIOS]: SCENARIO_TEXT,
    'docs/engine/steps.md': STEPS,
    'docs/site/look.md': '# Look\n## 3 — Diagnose\nlook three\n## 3a — Languages\nlanguages\n',
    'tests/fixtures/x.json': '{}',
  };
  const report = cited([
    'S1 | docs/engine/steps.md → 0',
    'S1 | docs/site/look.md → 3',
    'S3 | docs/engine/steps.md → 6',
    'L1 | docs/engine/steps.md → 0',
  ]);
  const passed = () => {
    const root = project(files);
    const [s] = status(root, {}, sets);
    return { root, ledger: pass(root, {}, '1', s.stamp, '2026-12-17', sets, report) };
  };
  const edit = (root, rel, from, to) => writeFileSync(join(root, rel), readFileSync(join(root, rel), 'utf8').replace(from, to));

  test('a pass with the cited block records each run’s passages', () => {
    const { ledger } = passed();
    expect(ledger[1].cites.runs.S1).toContain('docs/site/look.md#3 — Diagnose');
    expect(ledger[1].cites.runs.S3).toContain('docs/engine/steps.md#6 — Verify');
    expect(ledger[1].cites.runs.S3).toContain(`${SCENARIOS}#run-S1`);
    expect(Object.keys(ledger[1].cites.sections)).toContain('docs/site/look.md#3 — Diagnose');
  });

  test('a section only some runs cite walks those runs', () => {
    const { root, ledger } = passed();
    edit(root, 'docs/engine/steps.md', 'verify', 'verify, changed');
    const [s] = status(root, ledger, sets);
    expect(s.state).toBe('walk');
    expect(s.runs).toEqual(['S3']);
    expect(s.passages).toEqual(['docs/engine/steps.md#6 — Verify']);
  });

  test('a section no run cites walks none, the file changed or not', () => {
    const { root, ledger } = passed();
    edit(root, 'docs/site/look.md', 'languages', 'languages, changed');
    const [s] = status(root, ledger, sets);
    expect(s.state).toBe('passed');
    expect(s.changed).toEqual(['docs/site/look.md']);
  });

  test('a section added to a file a run cites walks that run: the outline moved', () => {
    const { root, ledger } = passed();
    edit(root, 'docs/site/look.md', '## 3a', '## 3b — New\nnew\n## 3a');
    expect(status(root, ledger, sets)[0].runs).toEqual(['S1']);
  });

  test('a file counted whole, the shared part, or the set’s own text walks every run', () => {
    for (const [rel, from, to] of [
      ['tests/fixtures/x.json', '{}', '{"a":1}'],
      [SCENARIOS, 'Shared.', 'Shared, changed.'],
      [SCENARIOS, 'lessons, shared by the set', 'lessons, changed'],
    ]) {
      const { root, ledger } = passed();
      edit(root, rel, from, to);
      const [s] = status(root, ledger, sets);
      expect([s.state, s.runs]).toEqual(['walk', null]);
    }
  });

  test('a citation of the scenarios adds nothing to the run’s own pieces of them', () => {
    const root = project(files);
    const { keys } = runKeys(root, '1', cited(['S1 | tests/dry-runs/scenarios.md → Pass criteria', 'S1 | docs/engine/steps.md → 0']));
    expect(keys.get('S1')).not.toContain(SCENARIOS);
    expect(keys.get('S1').filter((k) => k.startsWith(SCENARIOS))).toEqual([`${SCENARIOS}#run-S1`, `${SCENARIOS}#set-1`, `${SCENARIOS}#shared`]);
  });

  test('a run’s own scenario walks it, and the runs that name it', () => {
    const { root, ledger } = passed();
    edit(root, SCENARIOS, 'one', 'one, changed');
    expect(status(root, ledger, sets)[0].runs).toEqual(['S1', 'S3']);
  });

  test('a new run walks', () => {
    const { root, ledger } = passed();
    edit(root, SCENARIOS, '## Set 2', '### S9 — new\nnine\n## Set 2');
    expect(status(root, ledger, sets)[0].runs).toEqual(['S9']);
  });

  test('a partial walk records its runs anew and keeps the others’', () => {
    const { root, ledger } = passed();
    edit(root, 'docs/engine/steps.md', 'verify', 'verify, changed');
    const [s] = status(root, ledger, sets);
    const after = pass(root, ledger, '1', s.stamp, '2026-12-18', sets, cited(['S3 | docs/engine/steps.md → 0']));
    expect(after[1].cites.runs.S3).toContain('docs/engine/steps.md#0 — Scope');
    expect(after[1].cites.runs.S3).not.toContain('docs/engine/steps.md#6 — Verify');
    expect(after[1].cites.runs.S1).toEqual(ledger[1].cites.runs.S1);
    expect(status(root, after, sets)[0].state).toBe('passed');
  });

  test('a pass is refused where a run that was to walk lists no passage of the procedure', () => {
    const { root, ledger } = passed();
    edit(root, 'docs/engine/steps.md', 'verify', 'verify, changed');
    const [s] = status(root, ledger, sets);
    expect(() => pass(root, ledger, '1', s.stamp, '2026-12-18', sets, cited(['S1 | docs/engine/steps.md → 0']))).toThrow(/runs S3 were to walk/);
    expect(() => pass(root, ledger, '1', s.stamp, '2026-12-18', sets, cited(['S3 | tests/fixtures/x.json']))).toThrow(/runs S3 were to walk/);
  });

  test('a pass is refused where the block names a run the set does not hold, or a line is no citation', () => {
    const root = project(files);
    const [s] = status(root, {}, sets);
    expect(() => pass(root, {}, '1', s.stamp, '2026-12-17', sets, `${report}\n\`\`\`cited\nS2 | docs/engine/steps.md → 0\n\`\`\`\n`)).toThrow(/does not hold: S2/);
    expect(() => pass(root, {}, '1', s.stamp, '2026-12-17', sets, cited(['S1 docs/engine/steps.md']))).toThrow(/no „<run>/);
  });

  test('a ledger entry without passages walks the whole set, as before', () => {
    const root = project(files);
    const [s] = status(root, {}, sets);
    const ledger = pass(root, {}, '1', s.stamp, '2026-12-17', sets);
    edit(root, 'docs/site/look.md', 'languages', 'languages, changed');
    expect(status(root, ledger, sets)[0]).toMatchObject({ state: 'walk', runs: null });
  });

  test('a citation naming no heading its file has is listed, standing for the whole file; one naming no file is unresolved', () => {
    const root = project(files);
    const { whole, unresolved } = runKeys(root, '1', cited(['S1 | docs/engine/steps.md → 9 — Nothing', 'S1 | docs/gone.md → 1']));
    expect(whole).toEqual(['S1 | docs/engine/steps.md → 9 — Nothing']);
    expect(unresolved).toEqual(['S1 | docs/gone.md → 1']);
  });

  test('a bare file name stands for the one file of the reading whose path ends in it', () => {
    const root = project(files);
    const { keys, unresolved } = runKeys(root, '1', cited(['S1 | steps.md → 6', 'S1 | look.md → 3']), sets[1].reads);
    expect(unresolved).toEqual([]);
    expect(keys.get('S1')).toContain('docs/engine/steps.md#6 — Verify');
    expect(keys.get('S1')).toContain('docs/site/look.md#3 — Diagnose');
  });

  test('a pass is refused where a citation names no file, or a name two files of the reading share', () => {
    const shared = { 1: { name: 'one', reads: [...sets[1].reads, 'docs/ui/steps.md'] } };
    const root = project({ ...files, 'docs/ui/steps.md': STEPS });
    const [s] = status(root, {}, shared);
    expect(() => pass(root, {}, '1', s.stamp, '2026-12-17', shared, cited(['S1 | steps.md → 0', 'S3 | docs/engine/steps.md → 6', 'L1 | docs/engine/steps.md → 0']))).toThrow(/S1 \| steps\.md → 0: ask the walker/);
    expect(() => pass(root, {}, '1', s.stamp, '2026-12-17', shared, cited(['S1 | docs/gone.md → 0', 'S3 | docs/engine/steps.md → 6', 'L1 | docs/engine/steps.md → 0']))).toThrow(/docs\/gone\.md/);
  });

  test('a moved piece hashes differently, a gone one as gone', () => {
    const root = project(files);
    const before = keyHashes(root, ['docs/engine/steps.md#0 — Scope', 'docs/engine/steps.md#9 — None', 'docs/none.md']);
    expect(before['docs/engine/steps.md#9 — None']).toBe('gone');
    expect(before['docs/none.md']).toBe('gone');
    edit(root, 'docs/engine/steps.md', 'scope', 'scope, changed');
    expect(keyHashes(root, ['docs/engine/steps.md#0 — Scope'])['docs/engine/steps.md#0 — Scope']).not.toBe(before['docs/engine/steps.md#0 — Scope']);
  });
});

describe('the walker’s brief', () => {
  test('names the runs to walk where status named some, and asks for the cited block', () => {
    const brief = walkerBrief({ body: '# Dry-run walker\n', set: '3', pluginRoot: '/r', paths: ['/s/part-01.md'], runs: ['S5', 'S21'] });
    expect(brief).toContain('- **The set:** 3, its runs S5, S21 alone');
    expect(brief).toContain('```cited');
    expect(walkerBrief({ body: '# W\n', set: '3', pluginRoot: '/r', paths: ['/s/part-01.md'] })).toContain('- **The set:** 3\n');
  });
});
