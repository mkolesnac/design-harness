import { describe, expect, test } from 'vitest';

import astro from '../frameworks/astro.mjs';
import none from '../frameworks/none.mjs';
import { devStripForSurface, devStripOf, hideCssLines } from './devStrip.mjs';

const SERVED =
  '<head><script type="module" src="/@vite/client"></script>' +
  '<script type="module" src="/src/styles/global.css"></script></head><body><h1>Hi</h1>' +
  '<astro-dev-toolbar><b>tools</b></astro-dev-toolbar>' +
  '<script type="module">import "/__astro_dev_toolbar__"</script></body>';

describe('devStripOf', () => {
  test("astro: its toolbar CSS, its strips in order, its island tag", () => {
    const d = devStripOf(astro);
    expect(d.name).toBe('astro');
    expect(d.hideCss).toBe('astro-dev-toolbar{display:none!important}');
    expect(d.islandTag).toBe('astro-island');
    expect(d.strips.map((s) => s.what)).toEqual(astro.devOnlyStrips.map((s) => s.what));
    expect(d.strip(SERVED)).toBe('<head></head><body><h1>Hi</h1></body>');
  });

  test('none: nothing hidden, nothing stripped, no island tag', () => {
    const d = devStripOf(none);
    expect(d).toMatchObject({ name: 'none', hideCss: '', islandTag: null, strips: [] });
    expect(d.strip(SERVED)).toBe(SERVED);
  });

  test('stripping twice gives the same page (the global regexes keep no state between calls)', () => {
    const d = devStripOf(astro);
    expect(d.strip(SERVED)).toBe(d.strip(SERVED));
  });

  test('without a preset, or a surface, it is none', () => {
    expect(devStripOf().name).toBe('none');
    expect(devStripForSurface(undefined).name).toBe('none');
    expect(devStripForSurface({ frameworkPreset: astro }).hideCss).toContain('astro-dev-toolbar');
  });
});

describe('hideCssLines', () => {
  test('one addStyleTag line for CSS, none for an empty preset', () => {
    expect(hideCssLines('x{display:none}', '  ')).toEqual(['  await page.addStyleTag({ content: "x{display:none}" });']);
    expect(hideCssLines('x{}', '', 'other')).toEqual(['await other.addStyleTag({ content: "x{}" });']);
    expect(hideCssLines('', '  ')).toEqual([]);
  });
});
