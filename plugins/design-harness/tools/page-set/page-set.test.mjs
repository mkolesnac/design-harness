import { describe, expect, test } from 'vitest';

import { outPathLeak, parsePageSetArgs, planPageSet, readingLabel, readingOrders, sliceRects } from './pageSetLib.mjs';

describe('parsePageSetArgs', () => {
  test('reads two or three pages, the folder and the key', () => {
    const r = parsePageSetArgs(['--page', '/s/x.png', '--page', '/s/y.png', '--out', '/t/read', '--key', '/t/key.json']);
    expect(r.error).toBeUndefined();
    expect(r.pages).toEqual(['/s/x.png', '/s/y.png']);
    expect(r.out).toBe('/t/read');
    expect(r.key).toBe('/t/key.json');
    expect(r.sliceHeight).toBe(768);
  });

  test("the slice height is the surface's judging viewport's, or --slice-height", () => {
    const argv = ['--page', '/s/x.png', '--page', '/s/y.png', '--out', '/t/read', '--key', '/t/key.json'];
    expect(parsePageSetArgs(argv, { sliceHeight: 900 }).sliceHeight).toBe(900);
    expect(parsePageSetArgs([...argv, '--slice-height', '844'], { sliceHeight: 900 }).sliceHeight).toBe(844);
    expect(parsePageSetArgs([...argv, '--slice-height', 'tall']).error).toMatch(/--slice-height/);
  });

  test('refuses one page, four pages and a page given twice', () => {
    expect(parsePageSetArgs(['--page', '/a.png', '--out', '/t', '--key', '/k.json']).error).toMatch(/two or three/);
    const four = ['/a.png', '/b.png', '/c.png', '/d.png'].flatMap((p) => ['--page', p]);
    expect(parsePageSetArgs([...four, '--out', '/t', '--key', '/k.json']).error).toMatch(/two or three/);
    expect(parsePageSetArgs(['--page', '/a.png', '--page', '/a.png', '--out', '/t', '--key', '/k.json']).error).toMatch(/twice/);
  });

  test('refuses a key inside the output folder and a missing value', () => {
    expect(parsePageSetArgs(['--page', '/a.png', '--page', '/b.png', '--out', '/t', '--key', '/t/k.json']).error).toMatch(/outside/);
    expect(parsePageSetArgs(['--page', '/a.png', '--page', '/b.png', '--out']).error).toMatch(/needs a value/);
    expect(parsePageSetArgs(['--pages', '/a.png']).error).toMatch(/unknown/);
  });
});

describe('readingOrders', () => {
  test('six orders for three pages, each page in each place twice', () => {
    const orders = readingOrders(3);
    expect(orders).toHaveLength(6);
    expect(new Set(orders.map((o) => o.join(''))).size).toBe(6);
    for (let place = 0; place < 3; place++) {
      for (let page = 0; page < 3; page++) {
        expect(orders.filter((o) => o[place] === page)).toHaveLength(2);
      }
    }
  });

  test('four for two pages, each order twice', () => {
    expect(readingOrders(2)).toEqual([[0, 1], [1, 0], [0, 1], [1, 0]]);
  });
});

describe('sliceRects', () => {
  test('cuts screen-height slices and the last at the foot', () => {
    expect(sliceRects(1366, 1700)).toEqual([
      { left: 0, top: 0, width: 1366, height: 768 },
      { left: 0, top: 768, width: 1366, height: 768 },
      { left: 0, top: 1536, width: 1366, height: 164 },
    ]);
  });

  test('a page exactly one screen high is one slice', () => {
    expect(sliceRects(1366, 768)).toHaveLength(1);
  });

  test('another screen height cuts other slices', () => {
    expect(sliceRects(1440, 2000, 900).map((r) => r.height)).toEqual([900, 900, 200]);
  });
});

describe('outPathLeak', () => {
  test('names a side word anywhere in the path', () => {
    expect(outPathLeak('/s/today-vs-new/read')).toEqual(['today', 'new']);
    expect(outPathLeak('/s/compositions/understand')).toEqual(['compositions']);
  });

  test('passes a neutral path', () => {
    expect(outPathLeak('/private/tmp/scratchpad/understand-1')).toEqual([]);
  });
});

describe('planPageSet', () => {
  test('names each page by its place in the reading and keys it outside', () => {
    const { readings, key } = planPageSet({ pages: ['/s/p.png', '/s/q.png'], sliceCounts: [2, 1], out: '/t/read' });
    expect(readings).toHaveLength(4);
    expect(readings[1].name).toBe('r2');
    expect(readings[1].files.map((f) => f.dest)).toEqual([
      '/t/read/r2/page-a-01.png',
      '/t/read/r2/page-b-01.png',
      '/t/read/r2/page-b-02.png',
    ]);
    expect(key.r2).toEqual({ a: '/s/q.png', b: '/s/p.png' });
    expect(readingLabel(readings[0])).toBe('r1=/t/read/r1/page-a-01.png,/t/read/r1/page-a-02.png,/t/read/r1/page-b-01.png');
  });
});
