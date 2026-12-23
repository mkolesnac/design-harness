import { execFileSync, spawnSync } from 'node:child_process';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

import { afterAll, describe, expect, test } from 'vitest';

import cs from '../../lib/languages/cs.mjs';
import en from '../../lib/languages/en.mjs';
import { BIN, cleanup, makeRepo, PLUGIN_ROOT, tempDir } from '../../tests/helpers.mjs';
import {
  DEFAULT_CONCURRENCY,
  DEFAULT_MODEL,
  PERSONA_KINDS,
  QUESTIONS,
  assembleQuestion,
  buildReadCall,
  fillPlaceholders,
  galleryFolderLines,
  languageLine,
  parseBlindReadArgs,
  questionValues,
  readingFile,
  readingPath,
  readmeReader,
  resolveQuestion,
  verdictFoldersOf,
} from './blindReadLib.mjs';

afterAll(cleanup);

const QUESTIONS_DIR = join(PLUGIN_ROOT, 'tools', 'questions');
const DEFAULT_FOLDERS = ['approved', 'references', 'too-quiet', 'too-loud', 'too-analogue', 'wireframe-like', 'anchors'];

describe('parseBlindReadArgs', () => {
  test('reads the question, the options and each labelled group', () => {
    const r = parseBlindReadArgs(['--question', 'q.md', '--concurrency', '3', 'hero=/a/h.png', 'pair=/a/l.png,/b/r.png']);
    expect(r.error).toBeUndefined();
    expect(r.question).toBe('q.md');
    expect(r.model).toBe(DEFAULT_MODEL);
    expect(r.concurrency).toBe(3);
    expect(r.reader).toBeNull();
    expect(r.groups).toEqual([
      { label: 'hero', pictures: ['/a/h.png'] },
      { label: 'pair', pictures: ['/a/l.png', '/b/r.png'] },
    ]);
  });

  test('defaults the concurrency; --print-question needs no group', () => {
    expect(parseBlindReadArgs(['--question', 'q.md', 'x=/a.png']).concurrency).toBe(DEFAULT_CONCURRENCY);
    expect(parseBlindReadArgs(['--question', 'section', '--print-question'])).toMatchObject({ printQuestion: true, groups: [] });
  });

  test('requires a question and at least one group', () => {
    expect(parseBlindReadArgs(['x=/a.png']).error).toMatch(/--question/);
    expect(parseBlindReadArgs(['--question', 'q.md']).error).toMatch(/at least one/);
  });

  test('refuses a malformed group, a repeated label, an unknown option and an unknown reader', () => {
    expect(parseBlindReadArgs(['--question', 'q.md', '/a.png']).error).toMatch(/is not <label>/);
    expect(parseBlindReadArgs(['--question', 'q.md', 'x=']).error).toMatch(/no picture/);
    expect(parseBlindReadArgs(['--question', 'q.md', 'a b=/a.png']).error).toMatch(/may hold only/);
    expect(parseBlindReadArgs(['--question', 'q.md', 'x=/a.png', 'x=/b.png']).error).toMatch(/twice/);
    expect(parseBlindReadArgs(['--question', 'q.md', '--fast', 'x=/a.png']).error).toMatch(/unknown option/);
    expect(parseBlindReadArgs(['--question', 'q.md', '--concurrency', '0', 'x=/a.png']).error).toMatch(/whole number/);
    expect(parseBlindReadArgs(['--question', 'q.md', '--reader', 'rank', 'x=/a.png']).error).toMatch(/--reader must be one of/);
  });
});

describe('the shipped questions', () => {
  test('every one is in tools/questions/, and the persona kinds are persona-free', () => {
    expect(readdirSync(QUESTIONS_DIR).sort()).toEqual(QUESTIONS.map((q) => `${q}.md`).sort());
    for (const kind of PERSONA_KINDS) {
      const body = readFileSync(join(QUESTIONS_DIR, `${kind}.md`), 'utf8');
      // No reader is named in the body: "You are a …" opens the persona paragraph, never the body.
      expect(body).not.toMatch(/\bYou are an? /);
      expect(body).not.toMatch(/\btranslator\b/i); // the fixture product's reader
    }
  });

  test('likeness reads candidates against references by folder, and takes no reader paragraph', () => {
    expect(resolveQuestion('likeness', { questionsDir: QUESTIONS_DIR })).toEqual({ path: join(QUESTIONS_DIR, 'likeness.md'), kind: 'likeness', shipped: true });
    expect(PERSONA_KINDS).not.toContain('likeness');
    const body = readFileSync(join(QUESTIONS_DIR, 'likeness.md'), 'utf8');
    expect(body).toMatch(/`references`/);
    expect(body).toMatch(/`candidates`/);
    expect(body).not.toMatch(/\{\{/);
  });

  test('glance is read by anybody: it takes no reader paragraph, and its answer opens with one of three', () => {
    expect(resolveQuestion('glance', { questionsDir: QUESTIONS_DIR })).toEqual({ path: join(QUESTIONS_DIR, 'glance.md'), kind: 'glance', shipped: true });
    expect(PERSONA_KINDS).not.toContain('glance');
    expect(readFileSync(join(QUESTIONS_DIR, 'glance.md'), 'utf8')).toMatch(/begin with `yes`, `after working it out` or `no`/);
  });

  test('a name, a name with .md or a path into the folder is shipped; anything else is the caller\'s', () => {
    expect(resolveQuestion('section', { questionsDir: QUESTIONS_DIR })).toEqual({ path: join(QUESTIONS_DIR, 'section.md'), kind: 'section', shipped: true });
    expect(resolveQuestion('rank.md', { questionsDir: QUESTIONS_DIR }).kind).toBe('rank');
    expect(resolveQuestion('section-rank', { questionsDir: QUESTIONS_DIR })).toEqual({ path: join(QUESTIONS_DIR, 'section-rank.md'), kind: 'section-rank', shipped: true });
    expect(resolveQuestion(join(QUESTIONS_DIR, 'piece.md'), { questionsDir: QUESTIONS_DIR }).shipped).toBe(true);
    expect(resolveQuestion('visit', { questionsDir: QUESTIONS_DIR })).toEqual({ path: join(QUESTIONS_DIR, 'visit.md'), kind: 'understand', shipped: true });
    expect(resolveQuestion('mine.md', { questionsDir: QUESTIONS_DIR, cwd: '/s' })).toEqual({ path: '/s/mine.md', kind: null, shipped: false });
    expect(resolveQuestion('./section.md', { questionsDir: QUESTIONS_DIR, cwd: '/s' }).shipped).toBe(false);
    expect(resolveQuestion('mine.md', { questionsDir: QUESTIONS_DIR, cwd: '/s', reader: 'piece' }).kind).toBe('piece');
  });
});

describe('assembling the question', () => {
  const values = questionValues({ preset: en, verdictFolders: DEFAULT_FOLDERS });

  test('a persona kind: the reader paragraph, the language line, then the body', () => {
    const q = assembleQuestion({ body: 'You land on a page.\n', kind: 'headline', readerText: 'You are a translator.', preset: en, values });
    expect(q).toBe('You are a translator.\n\nThe website is in English; quote its words exactly as they are written.\n\nYou land on a page.');
    expect(() => assembleQuestion({ body: 'B', kind: 'section', readerText: ' ', preset: en, values })).toThrow(/reader paragraph/);
  });

  test('another kind is the body alone, its placeholders filled', () => {
    expect(assembleQuestion({ body: 'Folders:\n{{verdictFolders}}', kind: 'gallery', preset: en, values })).toMatch(/^Folders:\n- `approved` — pages/);
    expect(assembleQuestion({ body: 'Plain.', kind: null, preset: en, values })).toBe('Plain.');
  });

  test('a language other than English names itself in the quote line', () => {
    expect(languageLine(cs)).toBe('The website is in Czech; quote its words exactly as they are written, in Czech.');
  });

  test("the readme question's reader: the README's „Who reads the README\", the reader told they are that person; the README named in the language line", () => {
    const product = '# The README\n\n## Who reads the README\n\nA developer joining the team.\n\n### Where they come from\n\nA link.\n\n## Voice\n\nPlain.\n';
    const reader = readmeReader(product);
    expect(reader).toBe('The README you are about to read is written for this reader, and you are that reader:\n\nA developer joining the team.\n\n### Where they come from\n\nA link.');
    expect(() => readmeReader('# The README\n\n## Voice\n')).toThrow(/no „Who reads the README" section/);
    expect(() => readmeReader('## Who reads the README\n\n## Voice\n')).toThrow(/is empty/);
    const q = assembleQuestion({ body: 'Look.', kind: 'readme', readerText: reader, preset: en, values });
    expect(q).toContain('\n\nThe README is in English; quote its words exactly as they are written.\n\nLook.');
  });

  test("the verdict folders are the gallery's subfolders, the usual ones first, else the usual ones", () => {
    expect(verdictFoldersOf(['too-busy', 'anchors', 'liked', '.git', 'approved'])).toEqual(['approved', 'anchors', 'liked', 'too-busy']);
    expect(verdictFoldersOf([])).toEqual(DEFAULT_FOLDERS);
    expect(verdictFoldersOf(null)).toEqual(DEFAULT_FOLDERS);
  });

  test('the gallery lists the verdict folders it is given, never the anchors', () => {
    expect(galleryFolderLines(DEFAULT_FOLDERS).split('\n')).toEqual([
      "- `approved` — pages the site's owner kept;",
      "- `references` — sections of other companies' websites the owner pointed at for their finish;",
      '- `too-quiet`, `too-loud`, `too-analogue` and `wireframe-like` — pages the owner turned down for that reason (too analogue: read as stationery or a brand from the past rather than software; wireframe-like: read as a wireframe, a generated template or a dashboard rather than a finished site);',
    ]);
    // `liked` is an earlier version's second folder of kept pages: read as `approved` is.
    expect(galleryFolderLines(['approved', 'liked', 'too-busy', 'kept-for-later']).split('\n')).toEqual([
      "- `approved` and `liked` — pages the site's owner kept;",
      '- `too-busy` — pages the owner turned down for that reason;',
      "- `kept-for-later` — pages the owner filed under that name, which is the owner's verdict on them;",
    ]);
  });

  test('transcription names the preset\'s diacritics and its note, and nothing for English', () => {
    const body = readFileSync(join(QUESTIONS_DIR, 'transcribe.md'), 'utf8');
    const english = assembleQuestion({ body, kind: 'transcribe', preset: en, values });
    expect(english).toContain('keeping every diacritic as it appears and every space');
    expect(english).toContain('part of that letter; a mark standing apart');
    const czech = assembleQuestion({ body, kind: 'transcribe', preset: cs, values: questionValues({ preset: cs, verdictFolders: DEFAULT_FOLDERS }) });
    expect(czech).toContain(`as it appears (${cs.diacritics.join(', ')}) and`);
    expect(czech).toContain(`part of that letter (${cs.transcriptionNote});`);
  });

  test('a placeholder the tool does not fill is an error', () => {
    expect(() => fillPlaceholders('{{nope}}', values)).toThrow(/\{\{nope\}\}/);
  });
});

describe('buildReadCall', () => {
  test('gives the reader the question as its whole prompt, Read alone, no settings and no MCP server', () => {
    const { args, input } = buildReadCall({ model: 'm', question: 'Q?', pictures: ['/s/a.png', '/s/b.png', '/t/c.png'] });
    expect(args.slice(0, 5)).toEqual(['-p', '--model', 'm', '--system-prompt', 'Q?']);
    expect(args).toContain('--no-session-persistence');
    expect(args[args.indexOf('--tools') + 1]).toBe('Read');
    expect(args[args.indexOf('--allowedTools') + 1]).toBe('Read');
    expect(args[args.indexOf('--setting-sources') + 1]).toBe('');
    expect(args).toContain('--strict-mcp-config');
    expect(args).not.toContain('--mcp-config');
    expect(args.filter((a) => a === '--add-dir')).toHaveLength(2);
    expect(args).not.toContain('--effort');
    expect(input).toContain('these 3 pictures, together');
    expect(input).toContain('- /t/c.png');
  });

  test('passes the effort when given and names one picture in the singular', () => {
    const { args, input } = buildReadCall({ model: 'm', question: 'Q', pictures: ['/s/a.png'], effort: 'high' });
    expect(args[args.indexOf('--effort') + 1]).toBe('high');
    expect(input).toMatch(/^Open this picture/);
  });
});

describe('readingPath and readingFile', () => {
  const group = { label: 'hero', pictures: ['/shots/hero-1366.png'] };
  test('writes beside the first picture unless an out-dir is given', () => {
    expect(readingPath(group, null)).toBe('/shots/hero.reading.md');
    expect(readingPath(group, '/out')).toBe('/out/hero.reading.md');
  });
  test('keeps the answer verbatim under the label and the pictures read', () => {
    expect(readingFile(group, '  It shows a card.\n')).toBe('# hero\n\nPictures: hero-1366.png\n\nIt shows a card.\n');
  });
});

describe('the CLI against the fixture project (no call is sent)', () => {
  const run = (args, cwd) => spawnSync(process.execPath, [BIN, 'blind-read', ...args], { cwd, encoding: 'utf8' });

  test('--print-question puts the fixture reader and the language line in front of the section body', () => {
    const repo = makeRepo({ fixture: true });
    const r = run(['--question', 'section', '--print-question'], repo);
    expect(r.status).toBe(0);
    expect(r.stdout).toMatch(/^You are a freelance translator who bills agencies per source word\.\n\nThe website is in English;/);
    expect(r.stdout).toContain('You are seeing this company\'s website for the first time.');
  });

  test("the visit question is read by the fixture's understand reader", () => {
    const repo = makeRepo({ fixture: true });
    const r = run(['--question', 'visit', '--print-question'], repo);
    expect(r.status, r.stderr).toBe(0);
    expect(r.stdout).toMatch(/^You are a freelance translator who bills four or five agencies/);
    expect(r.stdout).toContain('**The next step**');
  });

  test('a persona question outside a project, or with no paragraph for its kind, is refused', () => {
    const outside = run(['--question', 'piece', '--print-question'], tempDir());
    expect(outside.status).toBe(1);
    expect(outside.stderr).toMatch(/audience\/reader\.md \(surfaces\.<s>\.records\.reader\)/);
    const repo = makeRepo({ fixture: true });
    execFileSync('sh', ['-c', 'printf "# Readers\\n\\n## headline\\n\\nSomeone.\\n" > docs/design/audience/reader.md'], { cwd: repo });
    const r = run(['--question', 'understand', '--print-question'], repo);
    expect(r.status).toBe(1);
    expect(r.stderr).toMatch(/no "## understand" section/);
  });

  test('the gallery question outside a project lists the default folders', () => {
    const r = run(['--question', 'gallery', '--print-question'], tempDir());
    expect(r.status).toBe(0);
    expect(r.stdout).toContain('- `approved` — pages');
    expect(r.stdout).not.toContain('{{');
  });

  test("the gallery question lists the folders the surface's gallery holds", () => {
    const repo = makeRepo({ fixture: true });
    execFileSync('sh', ['-c', 'mkdir -p docs/design/site-calibration/too-busy && rm -r docs/design/site-calibration/too-analogue'], { cwd: repo });
    const r = run(['--question', 'gallery', '--print-question'], repo);
    expect(r.status).toBe(0);
    expect(r.stdout).toContain('- `approved` — pages');
    expect(r.stdout).toContain('`too-quiet`, `too-loud`, `wireframe-like` and `too-busy` — pages the owner turned down');
    expect(r.stdout).not.toContain('too-analogue');
    expect(r.stdout).not.toContain('`anchors`');
  });

  test("the readme question on the fixture's readme surface: its reader from the README's records; refused on another kind of surface", () => {
    const repo = makeRepo({ fixture: true });
    const r = run(['--question', 'readme', '--print-question', '--surface', 'readme'], repo);
    expect(r.status, r.stderr).toBe(0);
    expect(r.stdout).toMatch(/^The README you are about to read is written for this reader, and you are that reader:\n\nA developer joining Wordbill's team/);
    expect(r.stdout).toContain('The README is in English;');
    expect(r.stdout).toContain('FIRST-SCREEN:');
    const site = run(['--question', 'readme', '--print-question', '--surface', 'web'], repo);
    expect(site.status).toBe(1);
    expect(site.stderr).toMatch(/a readme surface \(web is a site surface\)/);
  });

  test('--surface picks whose reader paragraph and gallery are read', () => {
    const repo = makeRepo({ fixture: true });
    const r = run(['--question', 'section', '--print-question', '--surface', 'app'], repo);
    expect(r.status).toBe(0);
    expect(r.stdout).not.toMatch(/^You are a freelance translator who bills agencies per source word\./);
    const gallery = run(['--question', 'gallery', '--print-question', '--surface', 'app'], repo);
    expect(gallery.stdout).toContain('- `approved` — pages');
  });
});
