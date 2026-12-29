import { spawnSync } from 'node:child_process';
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

import { afterAll, describe, expect, test } from 'vitest';

import cs from '../../lib/languages/cs.mjs';
import en from '../../lib/languages/en.mjs';
import { BIN, cleanup, makeRepo, PLUGIN_ROOT, tempDir } from '../../tests/helpers.mjs';
import {
  DEFAULT_CONCURRENCY,
  DEFAULT_MODEL,
  SHIPPED,
  assembleQuestion,
  buildReadCall,
  languageLine,
  parseBlindReadArgs,
  readingFile,
  readingPath,
  readmeReader,
  resolveQuestion,
} from './blindReadLib.mjs';

afterAll(cleanup);

const QUESTIONS_DIR = join(PLUGIN_ROOT, 'tools', 'questions');

describe('parseBlindReadArgs', () => {
  test('reads the question, the options and each labelled group', () => {
    const r = parseBlindReadArgs(['--question', 'q.md', '--concurrency', '3', 'hero=/a/h.png', 'pair=/a/l.png,/b/r.png']);
    expect(r.error).toBeUndefined();
    expect(r.question).toBe('q.md');
    expect(r.model).toBe(DEFAULT_MODEL);
    expect(r.concurrency).toBe(3);
    expect(r.groups).toEqual([
      { label: 'hero', pictures: ['/a/h.png'] },
      { label: 'pair', pictures: ['/a/l.png', '/b/r.png'] },
    ]);
  });

  test('defaults the concurrency; --print-question needs no group', () => {
    expect(parseBlindReadArgs(['--question', 'q.md', 'x=/a.png']).concurrency).toBe(DEFAULT_CONCURRENCY);
    expect(parseBlindReadArgs(['--question', 'readme', '--print-question'])).toMatchObject({ printQuestion: true, groups: [] });
  });

  test('requires a question and at least one group', () => {
    expect(parseBlindReadArgs(['x=/a.png']).error).toMatch(/--question/);
    expect(parseBlindReadArgs(['--question', 'q.md']).error).toMatch(/at least one/);
  });

  test('refuses a malformed group, a repeated label and an unknown option', () => {
    expect(parseBlindReadArgs(['--question', 'q.md', '/a.png']).error).toMatch(/is not <label>/);
    expect(parseBlindReadArgs(['--question', 'q.md', 'x=']).error).toMatch(/no picture/);
    expect(parseBlindReadArgs(['--question', 'q.md', 'a b=/a.png']).error).toMatch(/may hold only/);
    expect(parseBlindReadArgs(['--question', 'q.md', 'x=/a.png', 'x=/b.png']).error).toMatch(/twice/);
    expect(parseBlindReadArgs(['--question', 'q.md', '--fast', 'x=/a.png']).error).toMatch(/unknown option/);
    expect(parseBlindReadArgs(['--question', 'q.md', '--concurrency', '0', 'x=/a.png']).error).toMatch(/whole number/);
  });
});

describe('the shipped question', () => {
  test('is the one in tools/questions/, and names no reader of its own', () => {
    expect(readdirSync(QUESTIONS_DIR)).toEqual([`${SHIPPED}.md`]);
    // "You are a …" opens the paragraph put in front of it, never the body.
    expect(readFileSync(join(QUESTIONS_DIR, `${SHIPPED}.md`), 'utf8')).not.toMatch(/\bYou are an? /);
  });

  test("its name, with or without .md, is shipped; anything else is the caller's file", () => {
    const shipped = { path: join(QUESTIONS_DIR, 'readme.md'), shipped: true };
    expect(resolveQuestion('readme', { questionsDir: QUESTIONS_DIR })).toEqual(shipped);
    expect(resolveQuestion('readme.md', { questionsDir: QUESTIONS_DIR })).toEqual(shipped);
    expect(resolveQuestion('mine.md', { questionsDir: QUESTIONS_DIR, cwd: '/s' })).toEqual({ path: '/s/mine.md', shipped: false });
    expect(resolveQuestion('./readme.md', { questionsDir: QUESTIONS_DIR, cwd: '/s' }).shipped).toBe(false);
  });

  test("its reader is the README's „Who reads the README\", told they are that person; then the language line, then the body", () => {
    const product = '# The README\n\n## Who reads the README\n\nA developer joining the team.\n\n### Where they come from\n\nA link.\n\n## Voice\n\nPlain.\n';
    const reader = readmeReader(product);
    expect(reader).toBe('The README you are about to read is written for this reader, and you are that reader:\n\nA developer joining the team.\n\n### Where they come from\n\nA link.');
    expect(() => readmeReader('# The README\n\n## Voice\n')).toThrow(/no „Who reads the README" section/);
    expect(() => readmeReader('## Who reads the README\n\n## Voice\n')).toThrow(/is empty/);
    expect(assembleQuestion({ body: 'Look.\n', readerText: reader, preset: en })).toBe(`${reader}\n\nThe README is in English; quote its words exactly as they are written.\n\nLook.`);
    expect(languageLine(cs)).toBe('The README is in Czech; quote its words exactly as they are written, in Czech.');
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

  test("a question file of the caller's is the whole brief, outside a project too", () => {
    const dir = tempDir();
    writeFileSync(join(dir, 'mine.md'), 'What do you see?\n');
    const r = run(['--question', 'mine.md', '--print-question'], dir);
    expect(r.status, r.stderr).toBe(0);
    expect(r.stdout).toBe('What do you see?\n');
  });

  test("the readme question on the fixture's readme surface: its reader from the README's records; refused on another kind of surface", () => {
    const repo = makeRepo({ fixture: true });
    const r = run(['--question', 'readme', '--print-question', '--surface', 'readme'], repo);
    expect(r.status, r.stderr).toBe(0);
    expect(r.stdout).toMatch(/^The README you are about to read is written for this reader, and you are that reader:\n\nA developer joining Wordbill's team/);
    expect(r.stdout).toContain('The README is in English;');
    expect(r.stdout).toContain('FIRST-SCREEN:');
    const app = run(['--question', 'readme', '--print-question', '--surface', 'app'], repo);
    expect(app.status).toBe(1);
    expect(app.stderr).toMatch(/a readme surface \(app is a ui surface\)/);
  });
});
