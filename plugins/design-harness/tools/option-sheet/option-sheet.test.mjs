import { describe, expect, test } from 'vitest';

import { MAX_SHEET_HEIGHT, SHEET_WIDTH, buildSheetHtml, fileCaption, parseArgs, parseImage, renderCall, sheetHeight, sheetScale, sheetSrc } from './optionSheetLib.mjs';

describe('parseArgs', () => {
  test('groups the images under the option before them', () => {
    const o = parseArgs([
      '--out', '/s/options.png', '--title', 'Which?',
      '--option', 'A: section', '/s/a1.png::Today', '/s/a2.png',
      '--option', 'B: drawer', '/s/b1.png::The drawer',
    ]);
    expect(o.out).toBe('/s/options.png');
    expect(o.title).toBe('Which?');
    expect(o.options).toEqual([
      { label: 'A: section', images: [{ path: '/s/a1.png', caption: 'Today' }, { path: '/s/a2.png', caption: 'a2' }] },
      { label: 'B: drawer', images: [{ path: '/s/b1.png', caption: 'The drawer' }] },
    ]);
  });

  test('defaults the title', () => {
    expect(parseArgs(['--out', 'x.png', '--option', 'A', 'a.png']).title).toBe('Design options');
  });

  test('refuses a missing or non-png out, an image before any option, an empty option and an unknown flag', () => {
    expect(parseArgs(['--option', 'A', 'a.png']).error).toMatch(/--out is required/);
    expect(parseArgs(['--out', 'x.html', '--option', 'A', 'a.png']).error).toMatch(/\.png/);
    expect(parseArgs(['--out', 'x.png', 'a.png', '--option', 'A']).error).toMatch(/before any --option/);
    expect(parseArgs(['--out', 'x.png', '--option', 'A', '--option', 'B', 'b.png']).error).toMatch(/"A" has no images/);
    expect(parseArgs(['--out', 'x.png']).error).toMatch(/at least one --option/);
    expect(parseArgs(['--out', 'x.png', '--option', 'A', 'a.png', '--open']).error).toMatch(/unknown option/);
    expect(parseArgs(['--out', 'x.png', '--option', '--title']).error).toMatch(/needs a label/);
  });
});

describe('captions', () => {
  test('a bare path is captioned by its file name without the extension', () => {
    expect(fileCaption('/x/final2-A-today-1366.png')).toBe('final2-A-today-1366');
    expect(parseImage('/x/b.jpeg')).toEqual({ path: '/x/b.jpeg', caption: 'b' });
  });

  test('an empty caption after the separator falls back to the file name', () => {
    expect(parseImage('/x/b.png::  ')).toEqual({ path: '/x/b.png', caption: 'b' });
  });
});

describe('buildSheetHtml', () => {
  const html = buildSheetHtml({
    title: 'Build <which>?',
    options: [
      { label: 'A & co', images: [{ path: '/s/a 1.png', caption: 'Today' }, { path: '/s/a2.png', caption: 'Week' }] },
      { label: 'B', images: [{ path: '/s/b1.png', caption: 'Drawer' }] },
    ],
  });

  test('one column per option, the n-th image of each on the same row', () => {
    expect(html).toContain('grid-template-columns:repeat(2,minmax(0,1fr))');
    expect(html).toContain('<figure style="grid-column:1;grid-row:2">');
    expect(html).toContain('<figure style="grid-column:1;grid-row:3">');
    expect(html).toContain('<figure style="grid-column:2;grid-row:2">');
    expect(html).toContain('<div class="head" style="grid-column:2;grid-row:1"><header class="option"><div><h2>B</h2></div></header></div>');
  });

  test('images go through the mock-shots /abs/ route, and text is escaped', () => {
    expect(html).toContain('<img src="/abs/s/a%201.png"');
    expect(html).toContain('<title>Build &lt;which&gt;?</title>');
    expect(html).toContain('>A &amp; co</h2>');
  });
});

describe('a sheet the owner chooses from', () => {
  const opts = parseArgs([
    '--out', 'x.png', '--title', 'Which look?', '--note', 'Each column is one look.', '--numbered',
    '--option', 'The ledger', 'a.png', '--recommended', '--about', 'Calm. The total <counts> up once.',
    '--option', 'The stamp', '--about', 'Loud. It stays still.', 'b.png::Opening screen',
  ]);

  test('what is said of an option is grouped with its pictures, in either order', () => {
    expect(opts.error).toBeUndefined();
    expect(opts.options).toEqual([
      { label: 'The ledger', images: [{ path: 'a.png', caption: 'a' }], recommended: true, about: 'Calm. The total <counts> up once.' },
      { label: 'The stamp', images: [{ path: 'b.png', caption: 'Opening screen' }], about: 'Loud. It stays still.' },
    ]);
  });

  test('its columns carry their number, the mark and their sentence, under the line that says how to read it', () => {
    const html = buildSheetHtml(opts);
    expect(html).toContain('<p class="note">Each column is one look.</p>');
    expect(html).toContain('<b>1</b><div><h2>The ledger <em>Recommended</em></h2><p>Calm. The total &lt;counts&gt; up once.</p>');
    expect(html).toContain('<b>2</b><div><h2>The stamp</h2><p>Loud. It stays still.</p>');
  });

  test('refuses a sentence or a mark with no option, an empty one, and two recommended', () => {
    expect(parseArgs(['--out', 'x.png', '--about', 'y']).error).toMatch(/before any --option/);
    expect(parseArgs(['--out', 'x.png', '--recommended']).error).toMatch(/before any --option/);
    expect(parseArgs(['--out', 'x.png', '--option', 'A', 'a.png', '--about', '--recommended']).error).toMatch(/--about needs/);
    expect(parseArgs(['--out', 'x.png', '--note', '--option', 'A', 'a.png']).error).toMatch(/--note needs/);
    expect(parseArgs(['--out', 'x.png', '--option', 'A', 'a.png', '--recommended', '--option', 'B', 'b.png', '--recommended']).error).toMatch(/only one/);
  });

  test('its note and sentences count in the height that must fit', () => {
    const tall = [[{ width: 1366, height: 18000 }]];
    expect(sheetHeight(tall, { head: 160 })).toBe(sheetHeight(tall) + 160);
    expect(sheetHeight(tall, { head: 160, scale: sheetScale(tall, { head: 160 }) })).toBeLessThanOrEqual(MAX_SHEET_HEIGHT);
  });
});

describe('render', () => {
  test('sheetSrc keeps the path absolute under /abs', () => {
    expect(sheetSrc('/private/tmp/x/a.png')).toBe('/abs/private/tmp/x/a.png');
  });

  test('renderCall asks mock-shots for one page at the sheet width and names its full capture', () => {
    const { args, capture } = renderCall({ dir: '/s', htmlFile: '_options.html', shotsDir: '/s/_t', session: 'os' });
    expect(args).toEqual(['/s', '--pages', '_options.html', '--viewports', `${SHEET_WIDTH}x1200`, '--out', '/s/_t', '--session', 'os']);
    expect(capture).toBe(`_options-${SHEET_WIDTH}-full.png`);
  });
});

describe('a sheet too tall to capture whole', () => {
  const page = (h) => ({ width: 1366, height: h });
  test('short sheets keep the full grid and no width rule', () => {
    const sizes = [[page(768), page(768)], [page(768), page(768)]];
    expect(sheetScale(sizes)).toBe(1);
    const html = buildSheetHtml({ title: 'x', options: [{ label: 'A', images: [{ path: '/a.png', caption: 'a' }] }] });
    expect(html).not.toMatch(/align-items:start;width:/);
  });

  test('two full pages side by side narrow the grid until the sheet fits', () => {
    const sizes = [[page(768), { width: 390, height: 5472 }], [page(4797), { width: 390, height: 5472 }]];
    expect(sheetHeight(sizes)).toBeGreaterThan(MAX_SHEET_HEIGHT);
    const scale = sheetScale(sizes);
    expect(scale).toBeLessThan(1);
    expect(sheetHeight(sizes, { scale })).toBeLessThanOrEqual(MAX_SHEET_HEIGHT);
    const html = buildSheetHtml({ title: 'x', options: [{ label: 'A', images: [{ path: '/a.png', caption: 'a' }] }], scale });
    expect(html).toContain(`align-items:start;width:${Math.round(scale * 1000) / 10}%`);
    expect(SHEET_WIDTH).toBe(2400);
  });
});
