import { describe, expect, test } from 'vitest';

import { flatten, loadPreset } from '../config.mjs';
import astro from './astro.mjs';
import none from './none.mjs';

const strip = (preset, html) => preset.devOnlyStrips.reduce((t, s) => t.replace(new RegExp(s.pattern, s.flags), ''), html);

describe('framework presets', () => {
  test('astro strips the dev toolbar and the Vite client and keeps the page', () => {
    const html =
      '<head><script type="module" src="/@vite/client"></script></head><body><h1>Hi</h1>' +
      '<astro-dev-toolbar><b>tools</b></astro-dev-toolbar>' +
      '<script type="module">import "/__astro_dev_toolbar__"</script></body>';
    expect(strip(astro, html)).toBe('<head></head><body><h1>Hi</h1></body>');
  });

  test("astro strips a stylesheet's module script on its own, and keeps the page script after it", () => {
    const html =
      '<head><script type="module" src="/src/styles/global.css"></script></head>' +
      '<body><script type="module" src="/src/components/Menu.astro?astro&type=script"></script></body>';
    expect(strip(astro, html)).toBe('<head></head><body><script type="module" src="/src/components/Menu.astro?astro&type=script"></script></body>');
    expect(strip(astro, '<script type="module" src="/src/A.astro?astro&type=style&index=0&lang.css"></script>')).toBe('');
  });

  test('none strips nothing', () => {
    expect(strip(none, '<astro-dev-toolbar></astro-dev-toolbar>')).toBe('<astro-dev-toolbar></astro-dev-toolbar>');
  });

  test('notes are short strings: astro names its locked palette and its islands, none has none', () => {
    for (const preset of [astro, none]) {
      expect(Array.isArray(preset.notes)).toBe(true);
      for (const note of preset.notes) {
        expect(typeof note).toBe('string');
        expect(note.length).toBeGreaterThan(0);
        expect(note.length).toBeLessThanOrEqual(400);
      }
    }
    expect(astro.notes.some((n) => /^A locked palette/.test(n))).toBe(true);
    expect(astro.notes.some((n) => /^Islands carry no scoped styles/.test(n) && n.includes(astro.islandTag))).toBe(true);
    expect(none.notes).toEqual([]);
  });

  test("the notes reach config show's frameworkPreset", async () => {
    const preset = await loadPreset('frameworks', 'astro');
    const lines = flatten({ surfaces: { web: { frameworkPreset: preset } } });
    expect(lines.find((l) => l.startsWith('surfaces.web.frameworkPreset.notes: '))).toContain('A locked palette');
  });

  test('every preset carries the same keys', () => {
    expect(Object.keys(astro).sort()).toEqual(Object.keys(none).sort());
  });
});
