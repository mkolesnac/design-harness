/**
 * Every placeholder in a doc stands in code marks (`` `<date>` ``). A bare one reads as an HTML
 * tag wherever the file is shown formatted, as on GitHub: `<date>` vanishes from the page, and
 * `<s>`, HTML's own tag for it, crosses out everything after it, so that rules in force look
 * struck. A run reads the raw text and sees neither; a person reading the file does.
 *
 * A placeholder that holds a comma or another mark no tag may hold is shown as written and is
 * left alone. No doc holds a real HTML tag today, only comments; one that needs a tag names it
 * in HTML_TAGS.
 */
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

import { describe, expect, test } from 'vitest';

import { git, PLUGIN_ROOT } from './helpers.mjs';

const REPO_ROOT = join(PLUGIN_ROOT, '..', '..');

/** The HTML tags a doc may use as HTML, in lower case. */
const HTML_TAGS = [];

/** What CommonMark reads as an HTML tag. */
const TAG = /<\/?([a-z][a-z0-9-]*)(?:\s+[a-z_:][\w.:-]*(?:\s*=\s*(?:"[^"]*"|'[^']*'|[^\s"'=<>`]+))?)*\s*\/?>/gi;

/** Tags that open a block of HTML at the start of a line, even inside a code span begun on the line before. */
const BLOCKS =
  'address|article|aside|base|basefont|blockquote|body|caption|center|col|colgroup|dd|details|dialog|dir|div|dl|dt|fieldset|figcaption|figure|footer|form|frame|frameset|h[1-6]|head|header|hr|html|iframe|legend|li|link|main|menu|menuitem|nav|noframes|ol|optgroup|option|p|param|pre|script|search|section|style|summary|table|tbody|td|textarea|tfoot|th|thead|title|tr|track|ul';
const BLOCK = new RegExp(`^\\s*</?(?:${BLOCKS})(?=[\\s/>])[^>\\n]*>`, 'gim');

const blank = (m) => m.replace(/[^\n]/g, ' ');

/** The bare placeholders of a doc: `{ line, tag }`. */
export function barePlaceholders(text) {
  const open = text
    .replace(/^---\n[\s\S]*?\n---\n/, blank)
    .replace(/^([ \t]*)(`{3,}|~{3,})[\s\S]*?^[ \t]*\2[`~]*[ \t]*$/gm, blank)
    .replace(/<!--[\s\S]*?-->/g, blank);
  // A code span may run over a line break, never over a blank line.
  const prose = open.replace(/(?<!`)(`+)(?!`)(?:(?!\n[ \t]*\n)[\s\S])*?(?<!`)\1(?!`)/g, blank);
  const at = new Map();
  for (const [source, re] of [[prose, TAG], [open, BLOCK]]) {
    for (const m of source.matchAll(re)) {
      if (HTML_TAGS.includes(m[1]?.toLowerCase())) continue;
      const index = m.index + m[0].indexOf('<');
      at.set(index, { line: text.slice(0, index).split('\n').length, tag: m[0].trim().replace(/\s+/g, ' ') });
    }
  }
  return [...at.values()].sort((a, b) => a.line - b.line);
}

describe('the check catches what it is for', () => {
  const tags = (text) => barePlaceholders(text).map((p) => p.tag);

  test('a bare placeholder, of one word or several, across a line break', () => {
    expect(barePlaceholders('one\n\n„Site <s> checked, <date>." <What is\nleft>')).toEqual([
      { line: 3, tag: '<s>' },
      { line: 3, tag: '<date>' },
      { line: 3, tag: '<What is left>' },
    ]);
  });

  test('one that opens a block of HTML, though a code span began on the line before', () => {
    expect(tags('given `git diff\n<main>...HEAD`, its fixes')).toEqual(['<main>']);
    expect(tags('given `git diff\n<branch>...HEAD`, its fixes')).toEqual([]);
  });

  test('not one in code, in a comment, in the front matter, or shown as written', () => {
    expect(tags('---\nhint: "<branch>"\n---\n`<s>` and `a\n<s> b`, ``a ` <s>``')).toEqual([]);
    expect(tags('```sh\nrun <file>\n```\n\n  ~~~\n  <s>\n  ~~~')).toEqual([]);
    expect(tags('<!-- begin <s>: … -->\n<what, in plain words> 1 < 2 > 0')).toEqual([]);
  });

  test('a stray backtick hides nothing past its paragraph', () => {
    expect(tags('a stray ` here\n\n<s> and `code`')).toEqual(['<s>']);
  });
});

test('no doc holds a placeholder outside code marks', () => {
  const docs = git(['ls-files', '--cached', '--others', '--exclude-standard', '*.md'], REPO_ROOT).split('\n').filter((f) => existsSync(join(REPO_ROOT, f)));
  expect(docs.length).toBeGreaterThan(20);
  const found = docs.flatMap((f) => barePlaceholders(readFileSync(join(REPO_ROOT, f), 'utf8')).map((p) => `${f}:${p.line}: ${p.tag}`));
  expect(found, 'write each as `<name>`, in backticks').toEqual([]);
});
