import { describe, expect, test } from 'vitest';

import { buildRunCode, DEFAULT_RUNS, formatReport, layoutShift, pageFigures, parseArgs, parseRunResult, TARGETS } from './loadSpeedLib.mjs';

const BASE = 'http://localhost:4100';
const run = (ms, extra = {}) => ({
  lcp: { ms, element: 'img.hero', url: `${BASE}/hero.webp`, text: '' },
  shifts: [],
  files: [
    { url: `${BASE}/`, type: 'Document', status: 200, bytes: 2048 },
    { url: `${BASE}/hero.webp`, type: 'Image', status: 200, bytes: 90 * 1024 },
    { url: 'https://fonts.example/inter.woff2', type: 'Font', status: 200, bytes: 30 * 1024 },
  ],
  stopped: [],
  ...extra,
});

describe('parseArgs', () => {
  test('pages, with the defaults', () => {
    expect(parseArgs(['--pages', '/, /pricing/'])).toMatchObject({ pages: ['/', '/pricing/'], dir: null, runs: DEFAULT_RUNS, out: null });
  });
  test('refuses no pages, a page without its slash, a bad count and an unknown option', () => {
    expect(parseArgs([]).error).toMatch(/--pages is required/);
    expect(parseArgs(['--pages', 'pricing']).error).toMatch(/starting with \//);
    expect(parseArgs(['--pages', '/', '--runs', '0']).error).toMatch(/1 to 9/);
    expect(parseArgs(['--pages', '/', '--base', BASE]).error).toMatch(/unknown argument --base/);
  });
});

describe('the run code', () => {
  test('is a function of the page, holds the pages, and uses no URL object, which run-code lacks', () => {
    const code = buildRunCode({ base: BASE, pages: ['/pricing/'], runs: 2 });
    expect(() => new Function(`return (${code})`)()).not.toThrow();
    expect(code).toContain('"/pricing/"');
    expect(code).not.toContain('new URL(');
  });
  test('its result is read back, and anything else is null', () => {
    const value = { '/': [{ error: 'x' }] };
    expect(parseRunResult(`### Result\n${JSON.stringify(`@@LOAD@@${JSON.stringify(value)}@@END@@`)}\n### Ran`)).toEqual(value);
    expect(parseRunResult('### Error\nReferenceError')).toBeNull();
  });
});

describe('layoutShift', () => {
  test('takes the worst burst, not the sum of a page’s life', () => {
    const shifts = [
      { at: 100, value: 0.05, elements: ['p'] },
      { at: 600, value: 0.04, elements: ['h2', 'p'] },
      { at: 9000, value: 0.06, elements: ['footer'] },
    ];
    expect(layoutShift(shifts)).toEqual({ value: 0.09, elements: ['p', 'h2'] });
    expect(layoutShift([])).toEqual({ value: 0, elements: [] });
  });
});

describe('pageFigures', () => {
  test('takes the middle run and meets both targets', () => {
    const p = pageFigures([run(1900), run(1200), run(1500)], BASE);
    expect(p).toMatchObject({ lcpMs: 1500, lcpRuns: [1900, 1200, 1500], cls: 0, misses: [], missing: [] });
    expect(p.main).toMatchObject({ element: 'img.hero', file: '/hero.webp' });
    expect(p.weight).toEqual({ page: 2048, pictures: 90 * 1024, fonts: 30 * 1024 });
    expect(p.heaviest.map((f) => f.file)).toEqual(['/hero.webp', 'fonts.example/inter.woff2', '/']);
  });
  test('names each target missed: at the limit the content is in time, a jump is not', () => {
    const jump = { shifts: [{ at: 1, value: TARGETS.cls, elements: ['main'] }] };
    expect(pageFigures([run(TARGETS.lcpMs)], BASE).misses).toEqual([]);
    expect(pageFigures([run(TARGETS.lcpMs + 1, jump)], BASE).misses).toEqual(['main content', 'jumps']);
  });
  test('a page that failed, or drew nothing, has no figures', () => {
    expect(pageFigures([run(900), { error: 'the built site answers 404' }], BASE)).toEqual({ error: 'the built site answers 404' });
    expect(pageFigures([run(900, { lcp: null })], BASE).error).toMatch(/no content/);
  });
});

describe('formatReport', () => {
  test('prints each figure beside its target, what is missing and what was not loaded', () => {
    const slow = run(3100, { stopped: ['stats.example'], files: [...run(0).files, { url: `${BASE}/gone.png`, type: 'Image', status: 404, bytes: 100 }] });
    const text = formatReport({ '/': pageFigures([slow], BASE), '/old/': { error: 'the built site answers 404' } });
    expect(text).toContain('main content  3.1 s ✗ (at most 2.5 s; runs 3.1 s)  img.hero /hero.webp');
    expect(text).toContain('jumps         0 ✓ (under 0.1)');
    expect(text).toContain('not found     /gone.png');
    expect(text).toContain('no visit is counted: stats.example');
    expect(text).toContain('/old/\n  not measured: the built site answers 404');
  });
});
