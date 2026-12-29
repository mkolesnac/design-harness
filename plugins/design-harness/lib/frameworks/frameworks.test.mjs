import { describe, expect, test } from 'vitest';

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

  test('every preset carries the same keys', () => {
    expect(Object.keys(astro).sort()).toEqual(Object.keys(none).sort());
  });
});
