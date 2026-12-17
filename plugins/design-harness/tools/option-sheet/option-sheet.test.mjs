import { describe, expect, test } from 'vitest';

import { MAX_SHEET_HEIGHT, ROWS_GAIN, SHEET_WIDTH, buildSheetHtml, fileCaption, levelRows, noteFor, packLines, parseArgs, parseImage, renderCall, sheetHeight, sheetLayout, sheetSrc, slotWidths } from './optionSheetLib.mjs';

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

describe('a blank place', () => {
  test('holds an option\'s place for a state it has no picture of, its caption saying why', () => {
    expect(parseImage('-::Not captured today')).toEqual({ blank: true, caption: 'Not captured today' });
    expect(parseImage('-')).toEqual({ blank: true, caption: '' });
    const o = parseArgs(['--out', 'x.png', '--option', 'A', 'a.png', 'a2.png', '--option', 'Today', 't.png', '-::Not captured', 't3.png']);
    expect(o.options[1].images[1]).toEqual({ blank: true, caption: 'Not captured' });
    expect(parseArgs(['--out', 'x.png', '--option', 'A', '-::none']).error).toMatch(/"A" has no images/);
  });

  test('is drawn as its caption alone, in its place', () => {
    const html = buildSheetHtml({ title: 'x', options: [{ label: 'A', images: [{ path: '/a.png', caption: 'a' }, { blank: true, caption: 'Not <captured>' }] }] });
    expect(html).toContain('<div class="blank" style="grid-column:1;grid-row:3">Not &lt;captured&gt;</div>');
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
    expect(html).toContain('grid-template-columns:repeat(2,minmax(0,1fr));grid-template-rows:auto repeat(2,auto)');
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
    expect(sheetHeight(tall, { note: true, about: [true] })).toBe(sheetHeight(tall) + 100);
    const { scale } = sheetLayout(tall, { note: true, about: [true] });
    expect(sheetHeight(tall, { scale, note: true, about: [true] })).toBeLessThanOrEqual(MAX_SHEET_HEIGHT);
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

describe('each place in proportion, the n-th pictures at one width', () => {
  const desk = { width: 1440, height: 900 };
  const phone = { width: 390, height: 844 };
  const img = (size, name) => ({ path: `/s/${name}.png`, caption: name, ...size });

  test('a phone screen in a column is as narrow beside a desktop screen as it is', () => {
    const layout = sheetLayout([[desk, phone], [desk, phone]]);
    expect(layout.layout).toBe('columns');
    const html = buildSheetHtml({ title: 'x', options: [{ label: 'A', images: [img(desk, 'a'), img(phone, 'ap')] }, { label: 'B', images: [img(desk, 'b'), img(phone, 'bp')] }], layout });
    const width = (name) => Number(html.match(new RegExp(`alt="${name}" style="width:(\\d+)px"`))[1]);
    expect(width('a') / width('ap')).toBeCloseTo(1440 / 390, 1);
    expect(width('a')).toBe(width('b'));
  });

  test('the n-th pictures of every option are drawn at one width: a 1536 px render as wide as the 1366 px capture beside it', () => {
    const render = { width: 1536, height: 864 };
    const capture = { width: 1366, height: 768 };
    expect(levelRows([[render, phone], [capture, phone], [capture, { width: 0, height: 0 }]])).toEqual([
      [{ width: 1536, height: 864 }, phone],
      [{ width: 1536, height: 864 }, phone],
      [{ width: 1536, height: 864 }, { width: 0, height: 0 }],
    ]);
  });

  test('pictures of one size fill their columns, as a photo or a film frame always did', () => {
    const layout = sheetLayout([[phone], [phone], [phone]]);
    expect(layout.layout).toBe('columns');
    expect(layout.scale).toBeGreaterThan(1);
  });

  test('two desktop screens stay side by side; three, or a desktop screen with a phone one, go to rows', () => {
    expect(sheetLayout([[desk], [desk]]).layout).toBe('columns');
    expect(sheetLayout([[desk], [desk], [desk]]).layout).toBe('rows');
    const rows = sheetLayout([[desk, phone], [desk, phone], [desk, phone], [desk, phone]]);
    expect(rows).toMatchObject({ layout: 'rows', scale: 1, slots: [1440, 390], lines: [[0, 1]] });
  });

  test('in rows, every option shares the slots and lines, so the n-th pictures line up', () => {
    expect(slotWidths([[desk, phone], [{ width: 1366, height: 768 }]])).toEqual([1440, 390]);
    expect(packLines([1440, 390, 1440, 1440], 1, SHEET_WIDTH - 64)).toEqual([[0, 1], [2], [3]]);
    const layout = sheetLayout([[desk, phone], [desk], [desk, phone]]);
    const html = buildSheetHtml({
      title: 'x', numbered: true, layout,
      options: [{ label: 'A', images: [img(desk, 'a'), img(phone, 'ap')] }, { label: 'B', images: [img(desk, 'b')] }, { label: 'C', images: [img(desk, 'c'), img(phone, 'cp')] }],
    });
    expect(html).toContain('<main class="rows">');
    expect(html.match(/<section>/g)).toHaveLength(3);
    expect(html).toContain('<b>2</b><div><h2>B</h2>');
    expect(html).toContain('<figure style="width:1460px">');
    expect(html).toContain('<div style="width:410px"></div>');
  });

  test('rows never draw a picture larger than it is', () => {
    expect(sheetLayout([[{ width: 800, height: 600 }], [{ width: 800, height: 600 }], [{ width: 800, height: 600 }], [{ width: 800, height: 600 }]]).layout).toBe('columns');
    expect(ROWS_GAIN).toBe(1.5);
  });
});

describe('the line under the title', () => {
  test('says rows where the options stand in rows, and is left as written in columns', () => {
    const note = 'Each column is one layout; the last columns are today\'s. Column order is the question\'s.';
    expect(noteFor(note, { layout: 'rows' })).toBe('Each row is one layout; the last rows are today\'s. Row order is the question\'s.');
    expect(noteFor(note, { layout: 'columns' })).toBe(note);
    expect(noteFor('', { layout: 'rows' })).toBe('');
    expect(noteFor('Columnist quotes', { layout: 'rows' })).toBe('Columnist quotes');
  });
});

describe('a sheet too tall to capture whole', () => {
  test('short sheets keep their scale', () => {
    const page = { width: 1366, height: 768 };
    expect(sheetLayout([[page, page], [page, page]])).toMatchObject({ layout: 'columns' });
    expect(sheetLayout([[page, page], [page, page]]).scale).toBeCloseTo((SHEET_WIDTH - 64 - 32) / 2 / 1366 - 20 / 1366, 2);
  });

  test('full pages are drawn smaller until the sheet fits', () => {
    const sizes = [[{ width: 1366, height: 9000 }, { width: 390, height: 5472 }], [{ width: 1366, height: 14000 }, { width: 390, height: 5472 }]];
    const layout = sheetLayout(sizes);
    expect(sheetHeight(sizes, { layout: layout.layout, scale: (SHEET_WIDTH - 96) / 2 / 1366 })).toBeGreaterThan(MAX_SHEET_HEIGHT);
    expect(layout.scale).toBeLessThan((SHEET_WIDTH - 96) / 2 / 1366);
    expect(sheetHeight(sizes, layout)).toBeLessThanOrEqual(MAX_SHEET_HEIGHT);
    expect(SHEET_WIDTH).toBe(2400);
  });
});
