import { describe, expect, test } from 'vitest';

import { COLUMN, HOW_TO_READ, buildSheetHtml, parseArgs, parsePage, sheetWidth } from './copySheetLib.mjs';

const PAGE = `# A

## Hero

**Headline:** Stop retyping word counts into invoices
- 2 (the result): Get invoices your clients can check

Why the first: it names the problem.

**Lead:** Wordbill counts your files & sends the invoice.

**Button:** Try it on your last job

## 1. The count (M2)

**Heading:** The count travels with the invoice
- 2: Every word accounted for

**Lead:** Every invoice lists its files.

**Caption (under the drawn invoice):** Forty files, one total.

## 2. Two ways on

**Heading:** Before you ask
**Text:** Two things translators ask first.
**Text:** Write to us about anything else.

- **Your rates** (/rates): One per client.
- **Which files?** Word, XLIFF and plain text.

## The close

**Line:** Start with the job you just finished.
`;

describe('parseArgs', () => {
  test('groups what is said of a version under the --option before it', () => {
    const o = parseArgs([
      '--out', '/s/m.png', '--title', 'What should it say?', '--note', 'The look comes next.',
      '--option', 'Bills clients can check', 'a.md', '--recommended', '--for', 'For the disputed.', '--readers', 'Ranked 1st', '--weak', 'No proof yet',
      '--option', "Today's text", 'today.md',
    ]);
    expect(o).toEqual({
      out: '/s/m.png',
      title: 'What should it say?',
      note: 'The look comes next.',
      options: [
        { name: 'Bills clients can check', file: 'a.md', recommended: true, audience: 'For the disputed.', readers: 'Ranked 1st', weak: 'No proof yet' },
        { name: "Today's text", file: 'today.md', recommended: false },
      ],
    });
  });

  test('refuses what it cannot draw', () => {
    expect(parseArgs(['--option', 'A', 'a.md']).error).toMatch(/--out is required/);
    expect(parseArgs(['--out', 'x.html', '--option', 'A', 'a.md']).error).toMatch(/\.png/);
    expect(parseArgs(['--out', 'x.png']).error).toMatch(/at least one --option/);
    expect(parseArgs(['--out', 'x.png', '--option', 'A', '--for', 'x']).error).toMatch(/a name and the file/);
    expect(parseArgs(['--out', 'x.png', '--for', 'x']).error).toMatch(/before any --option/);
    expect(parseArgs(['--out', 'x.png', '--option', 'A', 'a.md', '--weak']).error).toMatch(/--weak needs a text/);
    expect(parseArgs(['--out', 'x.png', '--option', 'A', 'a.md', 'b.md']).error).toMatch(/unexpected argument b\.md/);
    expect(parseArgs(['--out', 'x.png', '--option', 'A', 'a.md', '--recommended', '--option', 'B', 'b.md', '--recommended']).error).toMatch(/only one/);
  });
});

describe('parsePage', () => {
  test("reads a visitor's words section by section and leaves the run's notes", () => {
    const { sections } = parsePage(PAGE);
    expect(sections).toEqual([
      { name: 'Hero', heading: 'Stop retyping word counts into invoices', lead: 'Wordbill counts your files & sends the invoice.', button: 'Try it on your last job', items: [] },
      { name: '1. The count (M2)', heading: 'The count travels with the invoice', lead: 'Every invoice lists its files.', picture: true, items: [] },
      {
        name: '2. Two ways on',
        heading: 'Before you ask',
        text: 'Two things translators ask first.\nWrite to us about anything else.',
        items: [{ name: 'Your rates', text: 'One per client.' }, { name: 'Which files?', text: 'Word, XLIFF and plain text.' }],
      },
      { name: 'The close', heading: 'Start with the job you just finished.', items: [] },
    ]);
  });

  test('a text runs on over the next lines, and a runner-up is left off however it is marked', () => {
    const { sections } = parsePage('## Hero\n**Headline:** Stop retyping\nword counts\n- **2:** Get paid sooner\n- 3: Bill faster\nand better\n\nWhy the first: it is plain.\n**Picture:** an invoice\nwith its files\n- **Word files**: counted as\nthe agency counts');
    expect(sections).toEqual([
      { name: 'Hero', heading: 'Stop retyping word counts', picture: true, shows: 'an invoice with its files', items: [{ name: 'Word files', text: 'counted as the agency counts' }] },
    ]);
  });

  test('a picture needs no words', () => {
    expect(parsePage('## Hero\n**Headline:** x\n## The count\n**Heading:** y\n**Picture:**').sections[1].picture).toBe(true);
  });

  test('refuses a page whose words would go missing from the sheet', () => {
    expect(parsePage('').error).toMatch(/no "## " section/);
    expect(parsePage('**Lead:** x').error).toMatch(/before the first/);
    expect(parsePage('## Hero\n**Lead:** x').error).toMatch(/no \*\*Headline/);
    expect(parsePage('## Hero\n**Headline:** x\n**Slogan:** y').error).toMatch(/does not know, „Slogan"/);
    expect(parsePage('## Hero\n**Headline:** x\n**Constructor:** y').error).toMatch(/does not know/);
    expect(parsePage('## Hero\n**Headline:**').error).toMatch(/no words on its line/);
    expect(parsePage('## Hero\n**Headline:** x\n**Headline:** y').error).toMatch(/two of/);
  });
});

describe('buildSheetHtml', () => {
  const { sections } = parsePage(PAGE);
  const html = buildSheetHtml({
    title: 'What <should> it say?',
    note: 'The look comes next.',
    options: [
      { name: 'Bills clients can check', recommended: true, audience: 'For the disputed.', readers: 'Ranked 1st', weak: 'No proof yet', sections },
      { name: "Today's text", recommended: false, sections: sections.slice(0, 2) },
    ],
  });

  test('a column per version, its sections on shared rows between its name and what was said of it', () => {
    expect(html).toContain('grid-template-columns:repeat(2,minmax(0,1fr))');
    expect(html).toContain('<article style="grid-row:1/span 6">');
    expect(html).toContain('<article style="grid-row:1/span 4">');
    expect(html.match(/<em>Recommended<\/em>/g)).toHaveLength(1);
    expect(html).toContain('<strong>Weak spot:</strong> No proof yet');
    expect(html).toContain('<footer></footer>');
    expect(html).toContain(`${HOW_TO_READ} The look comes next.`);
  });

  test("holds the visitor's words, escaped, and nothing of the run's", () => {
    expect(html).toContain('What &lt;should&gt; it say?');
    expect(html).toContain('Wordbill counts your files &amp; sends the invoice.');
    for (const own of ['M2', 'Get invoices your clients can check', 'Why the first', 'Every word accounted for', 'Forty files', '/rates']) {
      expect(html).not.toContain(own);
    }
  });

  test('a picture is a grey box in the hero and where the section names one', () => {
    expect(html.match(/<div class="picture">/g)).toHaveLength(4);
  });

  test("a Picture line's words say in its box what it will show; a caption's stay off", () => {
    const shown = buildSheetHtml({
      title: 'x',
      options: [{ name: 'A', ...parsePage('## Hero\n**Headline:** h\n**Picture:** today\'s spreadsheet row <beside>\nthe invoice\n## Two\n**Heading:** y\n**Caption:** Forty files') }],
    });
    expect(shown).toContain("<div class=\"picture shows\"><span>today's spreadsheet row &lt;beside&gt; the invoice</span></div>");
    expect(shown).not.toContain('Forty files');
  });
});

test('the sheet is as wide as its columns, so five read as well as two', () => {
  expect(sheetWidth(4)).toBe(2372);
  expect(sheetWidth(5) - sheetWidth(4)).toBe(COLUMN + 28);
});
