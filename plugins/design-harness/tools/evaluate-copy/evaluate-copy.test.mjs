import { spawnSync } from 'node:child_process';
import { chmodSync, existsSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { delimiter, join } from 'node:path';

import { afterAll, describe, expect, test } from 'vitest';

import { BIN, cleanup, makeRepo, tempDir } from '../../tests/helpers.mjs';
import {
  DEFAULT_CONCURRENCY,
  DEFAULT_EFFORT,
  DECIDING_RULE,
  DEFAULT_MAX_REQUESTS,
  DEFAULT_RUNS,
  LABELS_SCHEMA,
  REWRITE_RULE,
  VERDICT_SCHEMA,
  aggregateRuns,
  buildLabelsCall,
  buildSentenceCall,
  copyBrief,
  formatCopyReport,
  generatedQuestion,
  labelSets,
  labelsBrief,
  languageName,
  modeBrief,
  needsMoreRuns,
  parseCopyArgs,
  parseCopyFile,
  parseLabelsVerdict,
  parseSentenceVerdict,
  requestPlan,
  sentenceJobs,
  setNeedsMoreRuns,
  siteSourceLanguage,
  sourceLanguages,
  splitSentences,
} from './evaluateCopyLib.mjs';

afterAll(cleanup);

const DEFAULTS = { lang: 'en', model: 'claude-opus-5-5', maxRequests: 150 };

describe('parseCopyArgs', () => {
  test('reads the language, model, runs, output, concurrency and file', () => {
    expect(parseCopyArgs(['--lang', 'de', '--model', 'm', '--runs', '5', '--out', 'r.json', '--concurrency', '2', 'copy.txt'], DEFAULTS)).toEqual({
      mode: 'site',
      lang: 'de',
      model: 'm',
      runs: 5,
      outs: ['r.json'],
      concurrency: 2,
      effort: DEFAULT_EFFORT,
      maxRequests: 150,
      files: ['copy.txt'],
      printBrief: false,
      context: null,
      rulesFile: null,
      rulesSection: null,
    });
  });

  test('takes the language, model and cap from the settings unless told otherwise', () => {
    expect(parseCopyArgs(['c.txt'], { ...DEFAULTS, maxRequests: 40 })).toMatchObject({ lang: 'en', model: 'claude-opus-5-5', maxRequests: 40, runs: DEFAULT_RUNS, concurrency: DEFAULT_CONCURRENCY, outs: [] });
    expect(parseCopyArgs(['--lang', 'de', '-'], DEFAULTS)).toMatchObject({ lang: 'de', files: ['-'] });
  });

  test('reads the effort and the request cap, and refuses bad ones', () => {
    expect(parseCopyArgs(['--effort', 'xhigh', '--max-requests', '400', 'c.txt'], DEFAULTS)).toMatchObject({ effort: 'xhigh', maxRequests: 400 });
    expect(parseCopyArgs(['--effort', 'minimal', 'c.txt'], DEFAULTS).error).toMatch(/--effort must be one of/);
    expect(parseCopyArgs(['--max-requests', '0', 'c.txt'], DEFAULTS).error).toMatch(/--max-requests/);
  });

  test('--context stands in for the product paragraph; --rules-file judges another text by its rules', () => {
    expect(parseCopyArgs(['--context', ' Invoicing for translators. ', 'c.txt'], DEFAULTS)).toMatchObject({ mode: 'site', context: 'Invoicing for translators.', rulesFile: null });
    expect(parseCopyArgs(['--context', 'A support reply.', '--rules-file', 'docs/replies.md', '--rules-section', '## How a reply is written', 'r.txt'], DEFAULTS)).toMatchObject({
      mode: 'rules',
      context: 'A support reply.',
      rulesFile: 'docs/replies.md',
      rulesSection: '## How a reply is written',
      files: ['r.txt'],
    });
    expect(parseCopyArgs(['--context', 'A reply.', '--rules-file', 'r.md', 'r.txt'], DEFAULTS)).toMatchObject({ mode: 'rules', rulesSection: null });
    expect(parseCopyArgs(['--rules-file', 'r.md', 'r.txt'], DEFAULTS).error).toMatch(/--rules-file needs --context/);
    expect(parseCopyArgs(['--rules-section', '## Voice', 'r.txt'], DEFAULTS).error).toMatch(/--rules-section needs --rules-file/);
    expect(parseCopyArgs(['--context', ' ', 'r.txt'], DEFAULTS).error).toMatch(/--context needs a value/);
  });

  test("--labels reads a screen's labels as a set, by the rules of interface text", () => {
    expect(parseCopyArgs(['--labels', '--context', 'The invoice list.', '--rules-file', 'c.md', 'l.txt'], DEFAULTS)).toMatchObject({ mode: 'labels', rulesFile: 'c.md', context: 'The invoice list.' });
    expect(parseCopyArgs(['--labels', 'l.txt'], DEFAULTS).error).toMatch(/--labels needs --rules-file/);
    expect(parseCopyArgs(['--labels', '--rules-file', 'c.md', 'l.txt'], DEFAULTS).error).toMatch(/--rules-file needs --context/);
  });

  test('no copy mode is picked by name any more: --for is an unknown option', () => {
    expect(parseCopyArgs(['--for', 'text', 'r.txt'], DEFAULTS).error).toMatch(/unknown option --for/);
  });

  test('refuses what it cannot read', () => {
    expect(parseCopyArgs(['copy.txt']).error).toMatch(/--lang is required/);
    expect(parseCopyArgs(['--lang', 'de', 'copy.txt']).error).toMatch(/--model is required/);
    expect(parseCopyArgs([], DEFAULTS).error).toMatch(/copy file/);
    expect(parseCopyArgs(['--lang'], DEFAULTS).error).toMatch(/needs a value/);
    expect(parseCopyArgs(['--runs', '0', 'a.txt'], DEFAULTS).error).toMatch(/--runs/);
    expect(parseCopyArgs(['--concurrency', 'x', 'a.txt'], DEFAULTS).error).toMatch(/--concurrency/);
    expect(parseCopyArgs(['--tone', 'x'], DEFAULTS).error).toMatch(/unknown option/);
  });

  test('--print-brief needs no copy file', () => {
    expect(parseCopyArgs(['--print-brief'], DEFAULTS)).toMatchObject({ printBrief: true, files: [] });
  });

  test('takes several copy files, with one --out each in their order or none', () => {
    expect(parseCopyArgs(['--out', 'a.json', '--out', 'b.json', 'a.txt', 'b.txt'], DEFAULTS)).toMatchObject({ files: ['a.txt', 'b.txt'], outs: ['a.json', 'b.json'] });
    expect(parseCopyArgs(['a.txt', 'b.txt'], DEFAULTS)).toMatchObject({ files: ['a.txt', 'b.txt'], outs: [] });
    expect(parseCopyArgs(['--out', 'a.json', 'a.txt', 'b.txt'], DEFAULTS).error).toMatch(/--out is given once per copy file.*2 copy file\(s\), 1 --out/);
    expect(parseCopyArgs(['--out', 'a.json', '--out', 'a.json', 'a.txt', 'b.txt'], DEFAULTS).error).toMatch(/names one file twice/);
    expect(parseCopyArgs(['-', 'b.txt'], DEFAULTS).error).toMatch(/stdin.* read alone/);
  });
});

test('languageName maps a code and passes a name through', () => {
  expect(languageName('de')).toBe('German');
  expect(languageName('SK')).toBe('Slovak');
  expect(languageName('slovenian')).toBe('Slovenian');
});

describe('the copy file', () => {
  test('reads sections, their notes and their lines; drops empty sections', () => {
    const text = ['# Hero', '> The invoice is ready.', '> Nothing to learn.', 'Headline', '', 'Lead one. Lead two.', '# Empty', '# Docs', 'Heading'].join('\n');
    expect(parseCopyFile(text)).toEqual([
      { label: 'Hero', note: 'The invoice is ready. Nothing to learn.', lines: ['Headline', 'Lead one. Lead two.'], kept: [] },
      { label: 'Docs', note: null, lines: ['Heading'], kept: [] },
    ]);
  });

  test('a ~ line is kept as context, never judged; a section of kept lines alone is dropped', () => {
    const text = ['# Invoices', '~ Invoices', '~ Client', 'Not sent', 'Send invoice', '# Settings', '~ Save'].join('\n');
    expect(parseCopyFile(text)).toEqual([{ label: 'Invoices', note: null, lines: ['Not sent', 'Send invoice'], kept: ['Invoices', 'Client'] }]);
  });

  test('puts lines before the first section under „(untitled)"', () => {
    expect(parseCopyFile('Just a line')).toEqual([{ label: '(untitled)', note: null, lines: ['Just a line'], kept: [] }]);
  });
});

describe('splitSentences', () => {
  test('cuts at a full stop, question or exclamation mark before a capital', () => {
    expect(splitSentences('It counts the words. It sends the invoice! Why? Because.')).toEqual(['It counts the words.', 'It sends the invoice!', 'Why?', 'Because.']);
  });

  test('keeps dates, titles and a semicolon inside one sentence', () => {
    expect(splitSentences('Due on 8. 12. 2026 and Dr. Novak knows it.')).toEqual(['Due on 8. 12. 2026 and Dr. Novak knows it.']);
    expect(splitSentences('The form is filled in; you send it.')).toEqual(['The form is filled in; you send it.']);
  });

  test("a language's own abbreviations keep a sentence whole", () => {
    expect(splitSentences('See sect. Four for the rates.')).toEqual(['See sect.', 'Four for the rates.']);
    expect(splitSentences('See sect. Four for the rates.', ['sect'])).toEqual(['See sect. Four for the rates.']);
  });

  test('cuts after a closing quote and collapses whitespace, non-breaking spaces included', () => {
    expect(splitSentences('He said „yes.“ Then he left.')).toEqual(['He said „yes.“', 'Then he left.']);
  });

  test('a heading without a full stop is one sentence; a one-word sentence is cut', () => {
    expect(splitSentences('Bill a translation job in a minute')).toEqual(['Bill a translation job in a minute']);
    expect(splitSentences('Yes. Wordbill counts every file.')).toEqual(['Yes.', 'Wordbill counts every file.']);
  });
});

test('sentenceJobs gives every sentence its section, note, line and the section as context', () => {
  const jobs = sentenceJobs([{ label: 'Docs', note: 'n', lines: ['Heading', 'One. Two.'] }]);
  expect(jobs.map((j) => [j.sentence, j.lineIndex])).toEqual([
    ['Heading', 0],
    ['One.', 1],
    ['Two.', 1],
  ]);
  expect(jobs[2]).toMatchObject({ section: 'Docs', note: 'n', context: 'Heading\nOne. Two.' });
  expect(sentenceJobs([{ label: 'D', note: null, lines: ['One.'], kept: ['Kept.'] }])[0].context).toBe('One.\nKept.');
});

test('labelSets gives one set per screen, its labels whole and a job per label', () => {
  const [set] = labelSets([{ label: 'Invoices', note: 'n', lines: ['Not sent yet. Send it.', 'Send invoice'], kept: ['Client'] }]);
  expect(set).toMatchObject({ section: 'Invoices', labels: ['Not sent yet. Send it.', 'Send invoice'], kept: ['Client'] });
  expect(set.jobs).toEqual([
    { section: 'Invoices', note: 'n', lineIndex: 0, sentence: 'Not sent yet. Send it.' },
    { section: 'Invoices', note: 'n', lineIndex: 1, sentence: 'Send invoice' },
  ]);
});

describe('the briefs', () => {
  test('the site brief names the language, carries the product, the audience and the voice, and asks for no comparison', () => {
    const brief = copyBrief({ language: 'German', audience: 'Translators, freelance.', voice: '- Plain words.', context: 'Wordbill is invoicing.' });
    expect(brief).toContain('native German copywriter');
    expect(brief).toContain('marketing website of this product:\nWordbill is invoicing.');
    expect(brief).toContain('Translators, freelance.');
    expect(brief).toContain('- Plain words.');
    expect(brief).toContain('carried over from English');
    expect(brief).toMatch(/do not judge the\s+sentence by how it compares/);
  });

  test("the labels brief reads one screen's labels as labels, a clash as advice, with both deciding questions", () => {
    const brief = labelsBrief({ language: 'Czech', rules: 'RULES-TEXT', context: 'The invoice list.', productName: 'Wordbill', productLanguage: 'Czech' });
    expect(brief).toContain('native Czech interface writer');
    expect(brief).toContain('The screen: The invoice list.');
    expect(brief).toContain('RULES-TEXT');
    expect(brief).toContain('carried over from English');
    expect(brief).toMatch(/Never mark a label down for being short or for having no verb/);
    expect(brief).toMatch(/name the other label in\s+"problems", and make the rewrite agree with the screen/);
    expect(brief).toContain(generatedQuestion('Czech'));
    expect(brief).toContain('The product name Wordbill is not judged.');
    expect(brief.endsWith(DECIDING_RULE)).toBe(true);
    expect(labelsBrief({ language: 'Czech', rules: 'R', context: 'C', productName: null, productLanguage: 'Czech' })).not.toContain('product name');
  });

  test('every brief asks apart whether a language model wrote it, held to naming the pattern', () => {
    const site = copyBrief({ language: 'Czech', audience: 'A', voice: 'V', context: 'C' });
    const rules = modeBrief({ language: 'Czech', rules: 'R', context: 'C', productName: null, productLanguage: 'Czech' });
    for (const brief of [site, rules]) {
      expect(brief).toContain(generatedQuestion('Czech'));
      expect(brief).toContain('or its Czech\n  counterpart');
      expect(brief).toContain('"generated_pattern"');
      expect(brief).toContain(REWRITE_RULE);
      expect(brief.endsWith(DECIDING_RULE)).toBe(true);
    }
    expect(generatedQuestion('Czech')).toMatch(/Plain, stiff, dull or generic\s+writing is not "yes"/);
    expect(generatedQuestion('Czech')).toMatch(/A pattern counts only where it does no work/);
    expect(DECIDING_RULE).toMatch(/answer "yes" to either only when you can name what gives it away/);
  });

  test('English copy is tested for carrying over from another language, not from English', () => {
    expect(siteSourceLanguage('German')).toBe('English');
    expect(siteSourceLanguage('English')).toBe('another language');
    const brief = copyBrief({ language: 'English', audience: 'A', voice: 'V', context: 'C' });
    expect(brief).toContain('carried over from another language');
    expect(brief).not.toContain('carried over from English');
  });

  test("a text judged by its own rules is read against English and, outside the product's language, that language too", () => {
    expect(sourceLanguages('German', 'German')).toBe('English');
    expect(sourceLanguages('Polish', 'German')).toBe('English or German');
    expect(sourceLanguages('Polish', 'English')).toBe('English');
    expect(sourceLanguages('English', 'German')).toBe('German');
    expect(sourceLanguages('English', 'English')).toBe('another language');
    const brief = modeBrief({ language: 'Polish', rules: 'RULES-TEXT', context: 'A support reply.', productName: 'Wordbill', productLanguage: 'German' });
    expect(brief).toContain('native Polish writer');
    expect(brief).toContain('The text: A support reply.');
    expect(brief).toContain('carried over from English or German');
    expect(brief).toContain('RULES-TEXT');
    expect(brief).toContain('which is in German: they stay as written');
    expect(brief).toContain('Neither is the product name Wordbill.');
    expect(modeBrief({ language: 'Polish', rules: 'R', context: 'C', productName: null, productLanguage: 'German' })).not.toContain('Neither is the product name');
  });
});

describe('buildSentenceCall', () => {
  const after = (args, flag) => args[args.indexOf(flag) + 1];

  test('sends the brief as the whole system prompt, the schema, and the context then the one sentence on stdin', () => {
    const call = buildSentenceCall({ model: 'm', brief: 'BRIEF', job: { sentence: 'Two.', context: 'One. Two.' } });
    expect(call.args[0]).toBe('-p');
    expect(after(call.args, '--model')).toBe('m');
    expect(after(call.args, '--system-prompt')).toBe('BRIEF');
    expect(JSON.parse(after(call.args, '--json-schema'))).toEqual(VERDICT_SCHEMA);
    expect(after(call.args, '--output-format')).toBe('json');
    expect(call.input).toBe('Context (the whole section — do not judge it):\nOne. Two.\n\nThe sentence to judge:\nTwo.');
  });

  test("keeps the reader blind: no tools, no settings, none of the account's servers, no saved session", () => {
    const { args } = buildSentenceCall({ model: 'm', brief: 'B', job: { sentence: 'a', context: 'a' } });
    expect(after(args, '--tools')).toBe('');
    expect(after(args, '--setting-sources')).toBe('');
    expect(args).toContain('--strict-mcp-config');
    expect(buildLabelsCall({ model: 'm', brief: 'B', set: { labels: ['A'], kept: [] } }).args).toContain('--strict-mcp-config');
    expect(args).toContain('--no-session-persistence');
  });

  test('leaves the CLI default effort unless one is given', () => {
    expect(DEFAULT_EFFORT).toBeNull();
    expect(buildSentenceCall({ model: 'm', brief: 'B', job: { sentence: 'a', context: 'a' } }).args).not.toContain('--effort');
    expect(after(buildSentenceCall({ model: 'm', brief: 'B', job: { sentence: 'a', context: 'a' }, effort: 'high' }).args, '--effort')).toBe('high');
  });
});

describe('buildLabelsCall', () => {
  const after = (args, flag) => args[args.indexOf(flag) + 1];

  test("sends one screen: the labels schema, the kept labels as context, then its labels numbered", () => {
    const call = buildLabelsCall({ model: 'm', brief: 'BRIEF', set: { labels: ['Not sent', 'Send invoice'], kept: ['Invoices', 'Client'] } });
    expect(after(call.args, '--system-prompt')).toBe('BRIEF');
    expect(after(call.args, '--tools')).toBe('');
    expect(after(call.args, '--setting-sources')).toBe('');
    expect(JSON.parse(after(call.args, '--json-schema'))).toEqual(LABELS_SCHEMA);
    expect(call.input).toBe("The screen's other labels (context — do not judge them):\nInvoices\nClient\n\nThe labels to judge:\n1. Not sent\n2. Send invoice");
    expect(buildLabelsCall({ model: 'm', brief: 'B', set: { labels: ['A'], kept: [] } }).input).toContain('(none)');
  });

  test('the schema asks each label for its name beside the sentence verdict', () => {
    expect(LABELS_SCHEMA.properties.labels.items.required).toEqual(['label', ...VERDICT_SCHEMA.required]);
  });
});

describe('parseLabelsVerdict', () => {
  const entry = (label, over = {}) => ({
    label,
    verdict: 'natural',
    translated: 'no',
    carried_over: '',
    generated: 'no',
    generated_pattern: '',
    problems: [],
    rewrite: label,
    difference: 'none',
    back_translation: label,
    rewrite_back_translation: '',
    ...over,
  });

  test('reads a verdict per label, in order', () => {
    const reply = JSON.stringify({ labels: [entry('Not sent'), entry('Invoice sending', { translated: 'yes', carried_over: 'a noun chain', rewrite: 'Send invoice', difference: 'material' })] });
    const [a, b] = parseLabelsVerdict(reply, ['Not sent', 'Invoice sending']);
    expect(a).toMatchObject({ fails: false, edit: false });
    expect(b).toMatchObject({ fails: true, carried_over: 'a noun chain' });
  });

  test('a clash with another label comes back as an edit, not a fail', () => {
    const reply = JSON.stringify({ labels: [entry('Customer', { verdict: 'awkward', problems: [{ words: 'Customer', why: 'the screen says Client' }], rewrite: 'Client', difference: 'material' })] });
    expect(parseLabelsVerdict(reply, ['Customer'])[0]).toMatchObject({ fails: false, edit: true });
  });

  test('refuses a reply that judges another number of labels, or names one out of order', () => {
    expect(() => parseLabelsVerdict(JSON.stringify({ labels: [entry('A')] }), ['A', 'B'])).toThrow(/judges 1 labels, not the 2 sent/);
    expect(() => parseLabelsVerdict(JSON.stringify({ labels: [entry('B'), entry('A')] }), ['A', 'B'])).toThrow(/label 1 is „B", not „A"/);
    expect(() => parseLabelsVerdict('{}', ['A'])).toThrow(/no labels/);
  });

  test('a screen gets more runs when any label is flagged or the run answered nothing', () => {
    expect(setNeedsMoreRuns({ result: [{ fails: false, edit: false }, { fails: false, edit: false }] })).toBe(false);
    expect(setNeedsMoreRuns({ result: [{ fails: false, edit: false }, { fails: false, edit: true }] })).toBe(true);
    expect(setNeedsMoreRuns({ error: 'x' })).toBe(true);
  });
});

describe('which sentences get more runs', () => {
  test('a clean first run is the verdict; a FAIL, an edit or no answer gets the rest', () => {
    expect(needsMoreRuns({ result: { fails: false, edit: false } })).toBe(false);
    expect(needsMoreRuns({ result: { fails: true, edit: false } })).toBe(true);
    expect(needsMoreRuns({ result: { fails: false, edit: true } })).toBe(true);
    expect(needsMoreRuns({ error: 'the CLI exited 1 without a JSON result' })).toBe(true);
  });

  test('the plan counts the first pass and the worst case', () => {
    expect(requestPlan(41, 3)).toEqual({ firstPass: 41, worstCase: 123 });
    expect(requestPlan(50, 3).worstCase).toBe(DEFAULT_MAX_REQUESTS);
  });

  test('one clean run aggregates to a pass, as three did', () => {
    const job = { section: 'S', note: null, lineIndex: 0, sentence: 'We match payments automatically.' };
    const clean = { verdict: 'natural', translated: false, carried_over: '', problems: [], rewrite: job.sentence, difference: 'none', back_translation: job.sentence, rewrite_back_translation: '', fails: false, edit: false };
    expect(aggregateRuns(job, [{ result: clean }])).toMatchObject({ fails: false, edit: false, runs: 1 });
  });
});

describe('parseSentenceVerdict', () => {
  const sentence = 'It tells you what concerns you.';
  const reply = (over) =>
    JSON.stringify({
      verdict: 'natural',
      translated: 'no',
      carried_over: '',
      generated: 'no',
      generated_pattern: '',
      problems: [],
      rewrite: sentence,
      difference: 'none',
      back_translation: sentence,
      rewrite_back_translation: '',
      ...over,
    });

  test('a natural sentence with its own words as the rewrite passes', () => {
    expect(parseSentenceVerdict(reply({}), sentence)).toMatchObject({ verdict: 'natural', difference: 'none', translated: false, fails: false, edit: false });
  });

  test('a sentence carried over fails, with what gives it away', () => {
    const v = parseSentenceVerdict(reply({ verdict: 'awkward', translated: 'yes', carried_over: '„what concerns you" — a calque' }), 'It gives you to know.');
    expect(v).toMatchObject({ fails: true, edit: false, carried_over: '„what concerns you" — a calque' });
  });

  test('a sentence that reads as written by a language model fails, with the pattern', () => {
    const v = parseSentenceVerdict(reply({ verdict: 'awkward', generated: 'yes', generated_pattern: '„not just X, but Y" — a contrast nobody asked for', difference: 'material', rewrite: 'It sends the invoice.' }), sentence);
    expect(v).toMatchObject({ translated: false, generated: true, fails: true, edit: false, generated_pattern: '„not just X, but Y" — a contrast nobody asked for' });
  });

  test('an awkward verdict or a material rewrite of a sentence not carried over is an edit, not a fail', () => {
    expect(parseSentenceVerdict(reply({ verdict: 'awkward', difference: 'minor' }), 'You will no longer have to.')).toMatchObject({ fails: false, edit: true });
    expect(parseSentenceVerdict(reply({ difference: 'material' }), 'You will no longer have to.')).toMatchObject({ fails: false, edit: true });
  });

  test('a rewrite that changes only punctuation or case is „none" whatever the model said', () => {
    const v = parseSentenceVerdict(reply({ difference: 'material', rewrite: 'it tells you what concerns you!' }), sentence);
    expect(v).toMatchObject({ difference: 'none', fails: false, edit: false });
  });

  test('tolerates a fence and refuses a reply of the wrong shape', () => {
    expect(parseSentenceVerdict('```json\n' + reply({}) + '\n```', sentence).verdict).toBe('natural');
    expect(() => parseSentenceVerdict('{"verdict":"natural"}', 'x')).toThrow(/translated/);
    expect(() => parseSentenceVerdict('{"verdict":"natural","translated":"no"}', 'x')).toThrow(/generated/);
    expect(() => parseSentenceVerdict(reply({ verdict: 'fine' }), 'x')).toThrow(/unknown verdict/);
  });
});

describe('aggregateRuns', () => {
  const job = { section: 'Docs', note: 'n', lineIndex: 1, sentence: 'It gives you to know.' };
  const run = (translated, rewrite, problems = [], edit = false, generated = false) => ({
    result: {
      verdict: translated || generated || edit ? 'awkward' : 'natural',
      fails: translated || generated,
      edit,
      translated,
      carried_over: translated ? 'a calque' : '',
      generated,
      generated_pattern: generated ? 'a run of three' : '',
      difference: translated || generated || edit ? 'material' : 'none',
      rewrite,
      problems,
      back_translation: 'EN',
      rewrite_back_translation: `EN ${rewrite}`,
    },
  });

  test('fails on a majority of runs and lists distinct rewrites, most frequent first', () => {
    const a = aggregateRuns(job, [
      run(true, 'B', [{ words: 'gives you to know', why: 'calque' }]),
      run(true, 'A', [{ words: 'gives you to know', why: 'calque again' }]),
      run(true, 'A'),
    ]);
    expect(a).toMatchObject({ fails: true, edit: false, translatedRuns: 3, generatedRuns: 0, runs: 3, back_translation: 'EN', carriedOver: ['a calque'], generatedPatterns: [] });
    expect(a.rewrites).toEqual([
      { text: 'A', count: 2, back_translation: 'EN A' },
      { text: 'B', count: 1, back_translation: 'EN B' },
    ]);
    expect(a.problems).toEqual([{ words: 'gives you to know', why: 'calque' }]);
  });

  test('passes when only a minority fails, and leaves out unchanged rewrites', () => {
    const a = aggregateRuns(job, [run(true, 'A'), run(false, job.sentence), run(false, job.sentence)]);
    expect(a.fails).toBe(false);
    expect(a.rewrites.map((r) => r.text)).toEqual(['A']);
  });

  test('a majority of edits without a majority carried over marks an edit, not a fail', () => {
    expect(aggregateRuns(job, [run(false, 'A', [], true), run(false, 'A', [], true), run(true, 'B')])).toMatchObject({ fails: false, edit: true });
  });

  test('a majority finding it written by a language model fails, with the pattern', () => {
    const a = aggregateRuns(job, [run(false, 'A', [], false, true), run(false, 'A', [], false, true), run(false, job.sentence)]);
    expect(a).toMatchObject({ fails: true, edit: false, translatedRuns: 0, generatedRuns: 2, generatedPatterns: ['a run of three'] });
  });

  test("each question needs its own majority: runs split between the two fail nothing", () => {
    expect(aggregateRuns(job, [run(true, 'A'), run(false, 'B', [], false, true), run(false, job.sentence)]).fails).toBe(false);
  });

  test('a tie of runs that answered is not a majority; an errored run does not count', () => {
    expect(aggregateRuns(job, [run(true, 'A'), run(false, job.sentence), { error: 'x' }]).fails).toBe(false);
    expect(aggregateRuns(job, [{ error: 'boom' }, { error: 'later' }])).toMatchObject({ error: 'boom' });
  });
});

test('formatCopyReport prints the note, the verdicts, problems, rewrites and the count', () => {
  const results = [
    {
      section: 'Docs',
      note: 'They get invoices.',
      sentence: 'It gives you to know.',
      fails: true,
      edit: false,
      translatedRuns: 3,
      generatedRuns: 2,
      runs: 3,
      carriedOver: ['„gives you to know" — a calque'],
      generatedPatterns: ['„not only … but" — a contrast nobody made'],
      back_translation: 'It gives you to know.',
      problems: [{ words: 'gives you to know', why: 'calque' }],
      rewrites: [{ text: 'It lets you know.', count: 3, back_translation: 'It lets you know.' }],
    },
    { section: 'Docs', note: 'They get invoices.', sentence: 'Two.', error: 'the API answered 500: x' },
    {
      section: 'Hero',
      note: null,
      sentence: 'Henceforth you know.',
      fails: false,
      edit: true,
      translatedRuns: 1,
      generatedRuns: 0,
      runs: 3,
      carriedOver: [],
      back_translation: 'Henceforth you know.',
      problems: [{ words: 'Henceforth', why: 'stiff' }],
      rewrites: [{ text: 'Now you know.', count: 2, back_translation: 'Now you know.' }],
    },
    { section: 'Hero', note: null, sentence: 'Hi.', fails: false, edit: false, translatedRuns: 0, generatedRuns: 0, runs: 3, back_translation: 'Hi.', problems: [], rewrites: [] },
  ];
  expect(formatCopyReport(results)).toBe(
    [
      '== Docs',
      '   note: They get invoices.',
      '   FAIL  [3/3 carried over · 2/3 generated]  It gives you to know.',
      '          EN: It gives you to know.',
      '          ✗ „gives you to know" — a calque',
      '          ◆ „not only … but" — a contrast nobody made',
      '          ! „gives you to know" — calque',
      '          → It lets you know.  (3×)',
      '            EN: It lets you know.',
      '   ERROR  Two.',
      '          the API answered 500: x',
      '',
      '== Hero',
      '   edit  [1/3 carried over · 0/3 generated]  Henceforth you know.',
      '          EN: Henceforth you know.',
      '          ! „Henceforth" — stiff',
      '          → Now you know.  (2×)',
      '            EN: Now you know.',
      '   pass  [0/3 carried over · 0/3 generated]  Hi.',
      '          EN: Hi.',
      '',
      '1 of 4 sentences fail (carried over from another language, or written by a language model), 1 an editor would change, 1 could not be judged.',
    ].join('\n'),
  );
  expect(formatCopyReport(results.slice(3), 'labels').split('\n').at(-1)).toBe('0 of 1 labels fail (carried over from another language, or written by a language model), 0 an editor would change.');
});

describe('the CLI against the fixture project (no call is sent)', () => {
  const run = (args, cwd) => spawnSync(process.execPath, [BIN, 'evaluate-copy', ...args], { cwd, encoding: 'utf8' });

  test('the site brief reads the reader and the voice from the surface PRODUCT.md and the product paragraph', () => {
    const repo = makeRepo({ fixture: true });
    const r = run(['--print-brief'], repo);
    expect(r.stderr).toBe('');
    expect(r.status).toBe(0);
    expect(r.stdout).toContain('native English copywriter');
    expect(r.stdout).toContain('Wordbill is invoicing for freelance translators');
    expect(r.stdout).toContain('Who reads it:\nFreelance translators who bill agencies per source word.');
    expect(r.stdout).toContain('holds itself to:\nPlain, specific, a little dry.');
  });

  test('--context replaces the product paragraph in the site brief', () => {
    const repo = makeRepo({ fixture: true });
    const r = run(['--print-brief', '--context', 'Wordbill, for the estimate page.'], repo);
    expect(r.status).toBe(0);
    expect(r.stdout).toContain('marketing website of this product:\nWordbill, for the estimate page.');
    expect(r.stdout).not.toContain('Wordbill is invoicing for freelance translators');
  });

  test('another text is judged by the section of its rules file and its context', () => {
    const repo = makeRepo({ fixture: true });
    const args = ['--lang', 'de', '--context', 'A support reply to a translator who wrote in about an invoice.', '--rules-file', 'docs/support-replies.md'];
    const r = run([...args, '--rules-section', '## How a reply is written', '--print-brief'], repo);
    expect(r.stderr).toBe('');
    expect(r.status).toBe(0);
    expect(r.stdout).toContain('native German writer');
    expect(r.stdout).toContain('The text: A support reply to a translator who wrote in about an invoice.');
    expect(r.stdout).toContain('Answer the question in the first sentence');
    expect(r.stdout).not.toContain('# Support replies');
    expect(r.stdout).toContain('which is in English: they stay as written');
    expect(r.stdout).toContain('Neither is the product name Wordbill.');
    const whole = run([...args, '--print-brief'], repo);
    expect(whole.stdout).toContain('# Support replies');
    const missing = run([...args, '--rules-section', '## Tone', '--print-brief'], repo);
    expect(missing.status).toBe(1);
    expect(missing.stderr).toMatch(/--rules-file: .*support-replies\.md has no "## Tone" section/);
    expect(run([...args.slice(0, 2), '--rules-file', 'docs/support-replies.md', '--print-brief'], repo).stderr).toMatch(/--rules-file needs --context/);
  });

  test("--labels reads the app's writing rules into the labels brief, and caps by screens", () => {
    const repo = makeRepo({ fixture: true });
    const args = ['--surface', 'app', '--labels', '--context', 'The invoice list, for a freelance translator.', '--rules-file', 'app/docs/components.md', '--rules-section', '## Writing in the interface'];
    const r = run([...args, '--print-brief'], repo);
    expect(r.stderr).toBe('');
    expect(r.status).toBe(0);
    expect(r.stdout).toContain('native English interface writer');
    expect(r.stdout).toContain('A button says what it does');
    const copy = join(tempDir(), 'labels.txt');
    spawnSync('sh', ['-c', `printf '# Invoices\\n~ Client\\nNot sent\\nSend invoice\\n# Clients\\nNew client\\n' > ${copy}`]);
    const capped = run([...args, '--max-requests', '2', copy], repo);
    expect(capped.status).toBe(1);
    expect(capped.stderr).toMatch(/2 screens × up to 3 runs could send 6 requests, over the cap of 2/);
    expect(capped.stderr).not.toMatch(/uncalibrated/);
    rmSync(join(repo, 'docs/design/copy-examples/interface/en.md'));
    expect(run([...args, '--max-requests', '2', copy], repo).stderr).toMatch(/no interface examples for "en" .*interface\/en\.md.* uncalibrated for this language's labels/);
  });

  test('a missing section, a language without copy examples, a cap and no settings file are reported', () => {
    const repo = makeRepo({ fixture: true });
    const copy = join(tempDir(), 'copy.txt');
    spawnSync('sh', ['-c', `printf '# Hero\\nOne. Two. Three.\\n' > ${copy}`]);
    const capped = run(['--max-requests', '2', copy], repo);
    expect(capped.status).toBe(1);
    expect(capped.stderr).toMatch(/3 sentences × up to 3 runs could send 9 requests, over the cap of 2/);
    rmSync(join(repo, 'docs/design/copy-examples/en.md'));
    const uncalibrated = run(['--max-requests', '2', copy], repo);
    expect(uncalibrated.status).toBe(1);
    expect(uncalibrated.stderr).toMatch(/no copy examples for "en" .* uncalibrated for this language/);
    spawnSync('sh', ['-c', "printf '# Product\\n' > site/PRODUCT.md"], { cwd: repo });
    const noSection = run(['--print-brief'], repo);
    expect(noSection.status).toBe(1);
    expect(noSection.stderr).toMatch(/records\.product: .* has no "## Users" section/);
    expect(run(['--print-brief'], tempDir()).stderr).toMatch(/inside a project with a design-harness\.json/);
  });
});

describe('several copy files in one command (a stand-in for the claude CLI answers)', () => {
  // The stand-in answers only once two calls are open at the same time, so files judged one
  // after another would time out; it fails a sentence that says „flagged" and breaks on one that
  // says „broken".
  const standIn = `#!${process.execPath}
const { appendFileSync, readFileSync } = require('node:fs');
const log = process.env.STAND_IN_LOG;
const input = readFileSync(0, 'utf8');
appendFileSync(log, 'x');
const until = Date.now() + 10000;
const wait = () => {
  if (readFileSync(log, 'utf8').length < 2 && Date.now() < until) return setTimeout(wait, 20);
  if (Date.now() >= until || input.includes('broken')) process.exit(1);
  const bad = input.includes('flagged') ? 'yes' : 'no';
  const structured_output = { verdict: bad === 'yes' ? 'awkward' : 'natural', translated: bad, carried_over: bad === 'yes' ? 'a calque' : '', generated: 'no', generated_pattern: '', problems: [], rewrite: 'Same.', difference: 'none', back_translation: 'Same.', rewrite_back_translation: '' };
  console.log(JSON.stringify({ structured_output, total_cost_usd: 0.01 }));
};
wait();
`;
  const judge = (first, second, extra = []) => {
    const repo = makeRepo({ fixture: true });
    const dir = tempDir();
    writeFileSync(join(dir, 'claude'), standIn);
    chmodSync(join(dir, 'claude'), 0o755);
    writeFileSync(join(dir, 'a.txt'), first);
    writeFileSync(join(dir, 'b.txt'), second);
    const outs = [join(dir, 'a.json'), join(dir, 'b.json')];
    const r = spawnSync(process.execPath, [BIN, 'evaluate-copy', ...extra, '--out', outs[0], '--out', outs[1], join(dir, 'a.txt'), join(dir, 'b.txt')], {
      cwd: repo,
      encoding: 'utf8',
      env: { ...process.env, PATH: `${dir}${delimiter}${process.env.PATH}`, STAND_IN_LOG: join(dir, 'log') },
    });
    const read = (file) => (existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : null);
    return { r, dir, a: read(outs[0]), b: read(outs[1]) };
  };

  test('their sentences are judged together, and each file keeps its own results and spend', () => {
    const { r, dir, a, b } = judge('# Hero\nOne clean line.\n', '# Hero\nOne flagged line.\n');
    expect(r.status).toBe(3);
    expect(a).toMatchObject({ usage: { calls: 1 }, results: [{ sentence: 'One clean line.', fails: false, runs: 1 }] });
    expect(b).toMatchObject({ usage: { calls: 3 }, results: [{ sentence: 'One flagged line.', fails: true, runs: 3 }] });
    expect(r.stdout.indexOf(`=== ${join(dir, 'a.txt')}`)).toBe(0);
    expect(r.stdout).toContain(`\n=== ${join(dir, 'b.txt')}`);
  });

  test('a call that breaks is an error of its own file alone', () => {
    const { r, a, b } = judge('# Hero\nOne clean line.\n', '# Hero\nOne broken line.\n');
    expect(r.status).toBe(2);
    expect(a.results[0]).toMatchObject({ fails: false });
    expect(a.results[0].error).toBeFalsy();
    expect(b.results[0].error).toBeTruthy();
  });

  test('the cap is per file, and a file over it stops the command before anything is sent', () => {
    const within = judge('# Hero\nOne.\n', '# Hero\nTwo.\n', ['--max-requests', '3']);
    expect(within.r.status).toBe(0);
    const over = judge('# Hero\nOne.\n', '# Hero\nTwo. Three.\n', ['--max-requests', '3']);
    expect(over.r.status).toBe(1);
    expect(over.r.stderr).toMatch(/b\.txt: 2 sentences × up to 3 runs could send 6 requests, over the cap of 3/);
    expect(existsSync(join(over.dir, 'log'))).toBe(false);
  });
});
