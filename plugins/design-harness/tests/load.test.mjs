/**
 * How much of the procedure each job loads at its start, held to a limit. Rules are added a
 * paragraph at a time and nobody sees the sum, so the text grows back: between one trim and the
 * next it gained a sixth in five days. A limit is a few per cent above what the job loaded when
 * it was set. A change that goes over one takes something out, or moves a passage to the agent
 * that alone follows it; a limit is raised only where the owner agrees that the job needs more.
 *
 * Counted in characters, of which Claude reads roughly four to a token. What a job's agents read
 * of their own, and a project's records, are not counted.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

import { describe, expect, test } from 'vitest';

import { listDocs } from '../lib/docs.mjs';
import { PLUGIN_ROOT } from './helpers.mjs';

const text = (...path) => readFileSync(join(PLUGIN_ROOT, ...path), 'utf8');
const doc = (name) => text('docs', `${name}.md`);
const size = (names) => names.reduce((sum, name) => sum + doc(name).length, 0);

/** What a deputy reads before its job's docs. */
const DEPUTY = 'engine/deputy';

/** A creation's jobs, the docs each loads read from `docs/engine/create.md` → „The jobs". */
const JOBS = { setup: 64_000, app: 134_000, 'new-look': 147_000, screens: 135_000, readme: 157_000 };

/** The improve runs on one screen, one area or the README; each doc is one its skill or its `run` doc lists. */
const IMPROVE = {
  'improve-app': { limit: 155_000, docs: ['engine/improve', 'ui/run', 'engine/steps', 'ui/core'] },
  'improve-readme': { limit: 132_000, docs: ['engine/improve', 'readme/run', 'engine/steps', 'readme/core'] },
};

/**
 * A site's creation: the session it is typed in does it all, so its skill and its one doc are read
 * at every turn of the run. They stay short by replacing text, never by growing.
 */
const CREATE_SITE = 23_000;

/** What a homepage's builder may read on what moves: how it is made, and no rule on a page's look. */
const EFFECTS = 9_000;

/** What sets the three homepages apart: what more it fixed would limit the pages. */
const STARTS = 2_000;

/** Every doc of the procedure and every skill, together. */
const WHOLE = 540_000;

/** The docs for people and for maintainers, which no run reads. */
const NOT_PROCEDURE = ['how-it-works', 'maintaining'];

function jobDocs(job) {
  const row = doc('engine/create').split('\n').find((l) => l.startsWith(`| \`${job}`));
  return [...row.split('|')[3].matchAll(/`([\w/-]+)`/g)].map((m) => m[1]);
}

describe('what a job loads at its start stays under its limit', () => {
  test.each(Object.entries(JOBS))("a creation's %s job: %i characters", (job, limit) => {
    const docs = jobDocs(job);
    expect(docs.length).toBeGreaterThan(2);
    expect(size([DEPUTY, ...docs])).toBeLessThanOrEqual(limit);
  });

  test.each(Object.entries(IMPROVE))('%s', (skill, { limit, docs }) => {
    const names = text('skills', skill, 'SKILL.md') + doc(docs[1]);
    for (const d of docs) expect(names, d).toContain(`docs/${d}.md`);
    expect(text('skills', skill, 'SKILL.md').length + size([DEPUTY, ...docs])).toBeLessThanOrEqual(limit);
  });

  test('create-site', () => {
    const skill = text('skills', 'create-site', 'SKILL.md');
    expect([...skill.matchAll(/`(docs\/[\w/-]+\.md)`/g)].map((m) => m[1])).toEqual(['docs/site/create.md']);
    expect(skill.length + size(['site/create'])).toBeLessThanOrEqual(CREATE_SITE);
  });

  test("a homepage's builder", () => {
    expect(size(['site/effects'])).toBeLessThanOrEqual(EFFECTS);
    expect(size(['site/starts'])).toBeLessThanOrEqual(STARTS);
  });

  test('the whole procedure', () => {
    const skills = readdirSync(join(PLUGIN_ROOT, 'skills')).reduce((sum, s) => sum + text('skills', s, 'SKILL.md').length, 0);
    expect(skills + size(listDocs(PLUGIN_ROOT).filter((d) => !NOT_PROCEDURE.includes(d)))).toBeLessThanOrEqual(WHOLE);
  });
});
