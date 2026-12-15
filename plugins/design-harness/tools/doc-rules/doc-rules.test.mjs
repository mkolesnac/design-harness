import { spawnSync } from 'node:child_process';
import { join } from 'node:path';

import { describe, expect, test } from 'vitest';

import { PLUGIN_ROOT } from '../../tests/helpers.mjs';
import { anchors, docRules, formatFinding, headings, localPath, parseArgs, references, RULES, slug } from './docRulesLib.mjs';

const rules = (text, opts = {}) => docRules(text, opts).map((f) => `${f.line} ${f.rule}`);

describe('doc-rules', () => {
  test('arguments: files, a language, a size limit, rules to skip', () => {
    expect(parseArgs(['README.md', '--skip', 'anchor,quotes', '--max-kb', '200', '--language', 'cs'])).toMatchObject({ files: ['README.md'], skip: ['anchor', 'quotes'], maxKB: 200, language: 'cs' });
    expect(parseArgs([]).error).toMatch(/name the Markdown file/);
    expect(parseArgs(['a.md', '--skip', 'tone']).error).toMatch(/no rule tone/);
    expect(parseArgs(['a.md', '--max-kb', '0']).error).toMatch(/kilobytes/);
    expect(RULES).toHaveLength(10);
  });

  test('the rules of English prose, in English only', () => {
    const text = 'The house „style".\n\nThe look — its type and colours — is open.\n';
    expect(rules(text)).toEqual(['1 quotes', '3 dash-aside']);
    expect(rules(text, { language: 'cs' })).toEqual([]);
  });

  test('a table row cut off from its table by a paragraph, and no row of a whole table or of code', () => {
    const table = '| Stage | Asked |\n|---|:--:|\n| Look | which look |';
    expect(rules(`# T\n\n${table}\n`)).toEqual([]);
    expect(rules(`# T\n\n${table}\n\nA paragraph put inside it.\n| Learn | which lessons |\n`)).toEqual(['8 table-row']);
    expect(rules('# T\n\n```\n| a | b |\n```\n')).toEqual([]);
    expect(rules(`# T\n\n| a | b |\n`, { skip: ['table-row'] })).toEqual([]);
  });

  test('a diagram is reported on the line its block opens', () => {
    const chain = Array.from({ length: 8 }, (_, i) => `n${i}`).join(' --> ');
    expect(rules(`# T\n\n\`\`\`mermaid\nflowchart LR\n  ${chain}\n\`\`\`\n`)).toEqual(['3 diagram']);
  });

  test('links and images: Markdown, reference definitions and HTML, not inside code', () => {
    expect(references('See ![The list](docs/a.png "t") and [setup](#setup), <img src="b.png" alt=""> <a href=\'c.md\'>c</a>')).toEqual([
      { kind: 'image', target: 'docs/a.png', alt: 'The list' },
      { kind: 'link', target: '#setup' },
      { kind: 'image', target: 'b.png', alt: '', tag: 'img' },
      { kind: 'link', target: 'c.md' },
    ]);
    expect(references('[x]: ./guide.md')).toEqual([{ kind: 'link', target: './guide.md' }]);
    expect(references('<source media="(prefers-color-scheme: dark)" srcset="d.png 2x">')).toEqual([{ kind: 'image', target: 'd.png', tag: 'source' }]);
    expect(rules('```\n![](x.png)\n```\nThe `![](y.png)` code.\n')).toEqual([]);
  });

  test('every image described; every local target there, inside the repository', () => {
    const have = new Set(['docs/readme/pictures/flow-light.png', 'docs/guide.md', 'LICENSE']);
    const text = ['# T', '', '![](docs/missing.png)', '[guide](docs/guide.md) [license](/LICENSE) [out](../../x.md) [web](https://example.com/a.png)'].join('\n');
    expect(rules(text, { exists: (p) => have.has(p) })).toEqual(['3 alt-text', '3 missing-file', '4 missing-file']);
    expect(localPath('./pictures/a%20b.png#x', 'docs')).toBe('docs/pictures/a b.png');
    expect(localPath('/LICENSE', 'docs')).toBe('LICENSE');
  });

  test("jump links land on a heading, by GitHub's anchors", () => {
    expect(slug('Set a project up')).toBe('set-a-project-up');
    expect(slug('What `config show` adds!')).toBe('what-config-show-adds');
    expect(slug('[Install](#x) — fast')).toBe('install--fast');
    expect([...anchors('# A\n## Use\n## Use\n')]).toEqual(['a', 'use', 'use-1']);
    expect(rules('# T\n## Use\n## Use\n\n[go](#use) [again](#use-1) [no](#nowhere)\n')).toEqual(['5 anchor']);
  });

  test('a light picture needs its dark version in a <picture>', () => {
    const ok = [
      '# T',
      '<picture>',
      '  <source media="(prefers-color-scheme: dark)" srcset="pictures/flow-dark.png">',
      '  <img alt="How a job is billed" src="pictures/flow-light.png">',
      '</picture>',
    ].join('\n');
    expect(rules(ok)).toEqual([]);
    expect(rules('# T\n![How a job is billed](pictures/flow-light.png)\n')).toEqual(['2 dark-version']);
    expect(rules('# T\n<picture>\n<img alt="x" src="a.png">\n</picture>\n')).toEqual(['2 dark-version']);
  });

  test('one title, no skipped level, HTML headings counted', () => {
    expect(headings('<h1 align="center">Wordbill</h1>\n## Use\n')).toEqual([
      { n: 1, level: 1, text: 'Wordbill' },
      { n: 2, level: 2, text: 'Use' },
    ]);
    expect(rules('# A\n#### Deep\n# B\n')).toEqual(['2 heading-level', '3 heading-level']);
  });

  test('a picture over the limit, counted once however often it is shown', () => {
    const text = '# T\n![a](big.png) ![a](big.png) ![b](small.png)\n';
    const sizes = { 'big.png': 900, 'small.png': 40 };
    expect(rules(text, { exists: () => true, sizeKB: (p) => sizes[p], maxKB: 500 })).toEqual(['2 picture-size']);
    expect(formatFinding('README.md', { line: 2, rule: 'picture-size', message: 'm' })).toBe('README.md:2: picture-size: m');
  });

  test("the CLI on the fixture's README: its chart too wide for the page; exit 1", () => {
    const r = spawnSync(process.execPath, [join(PLUGIN_ROOT, 'tools/doc-rules/doc-rules.mjs'), 'tests/fixtures/profile/README.md'], { cwd: PLUGIN_ROOT, encoding: 'utf8' });
    expect(r.status).toBe(1);
    expect(r.stdout.trim().split('\n')).toEqual(['tests/fixtures/profile/README.md:45: diagram: 8 boxes across: more than 6 get shrunk to fit the page; turn it on its side (flowchart TD)']);
  });
});
