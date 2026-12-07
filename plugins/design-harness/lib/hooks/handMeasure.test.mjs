import { describe, expect, it } from 'vitest';

import { ESCAPE_MARKER, ESCAPE_MARKERS, REFUSAL, isExemptPath, isHandMeasureScript } from './handMeasureLib.mjs';

// The shape a design session once wrote four times in one run (trimmed).
const MEASURE_PAIR = `async (page) => {
  await page.setViewportSize({ width: 1366, height: 768 });
  await page.goto('http://localhost:5302/', { waitUntil: 'networkidle' });
  const out = await page.evaluate(() => {
    const b = document.querySelector('.pair').getBoundingClientRect();
    return { top: Math.round(b.top + scrollY), bottom: Math.round(b.bottom + scrollY) };
  });
  return JSON.stringify(out);
}`;

describe('isHandMeasureScript', () => {
  it('recognises a script that loads a page and reads boxes inside it', () => {
    expect(isHandMeasureScript(MEASURE_PAIR)).toBe(true);
  });

  it('recognises computed styles read the same way, and an inline run-code command', () => {
    const cmd = `playwright-cli -s=x run-code "async page => { await page.goto('http://localhost:5302/'); return page.evaluate(() => getComputedStyle(document.querySelector('h1')).fontWeight); }"`;
    expect(isHandMeasureScript(cmd)).toBe(true);
  });

  it('lets a script through that carries the escape marker with its reason', () => {
    expect(isHandMeasureScript(`// ${ESCAPE_MARKER} measures after dragging a slider\n${MEASURE_PAIR}`)).toBe(false);
  });

  it('accepts the older marker too, so scripts that carry it keep passing', () => {
    expect(ESCAPE_MARKERS).toContain('measure.mjs cannot:');
    for (const marker of ESCAPE_MARKERS) {
      expect(isHandMeasureScript(`// ${marker} reads a canvas pixel\n${MEASURE_PAIR}`)).toBe(false);
    }
  });

  it('ignores a screenshot script that measures nothing', () => {
    const shot = `async (page) => { await page.goto('http://localhost:5302/'); await page.screenshot({ path: 'a.png' }); }`;
    expect(isHandMeasureScript(shot)).toBe(false);
  });

  it('ignores page code and a mock that read boxes without loading a page', () => {
    const component = `const r = el.getBoundingClientRect(); window.addEventListener('scroll', () => el.evaluate?.());`;
    expect(isHandMeasureScript(component)).toBe(false);
  });

  it('ignores a grep that merely names the calls', () => {
    expect(isHandMeasureScript(`grep -rn "getBoundingClientRect\\|page.goto" scripts`)).toBe(false);
  });

  it('ignores empty or non-string input', () => {
    expect(isHandMeasureScript('')).toBe(false);
    expect(isHandMeasureScript(undefined)).toBe(false);
  });
});

describe('isExemptPath', () => {
  it("exempts the project's scripts and tests", () => {
    expect(isExemptPath('/repo/scripts/browser/measure.mjs')).toBe(true);
    expect(isExemptPath('scripts/wizard-audit/walk.mjs')).toBe(true);
    expect(isExemptPath('/repo/site/scripts/check.mjs')).toBe(true);
    expect(isExemptPath('/repo/src/layout.test.mjs')).toBe(true);
    expect(isExemptPath('/repo/src/layout.spec.ts')).toBe(true);
  });

  it('judges a scratchpad file and a Bash command', () => {
    expect(isExemptPath('/private/tmp/claude-501/x/scratchpad/m390.js')).toBe(false);
    expect(isExemptPath('')).toBe(false);
  });
});

describe('REFUSAL', () => {
  it('names the dispatcher commands and the escape marker, never a path into the plugin', () => {
    expect(REFUSAL).toContain('`design-harness measure --base <url>');
    expect(REFUSAL).toContain('design-harness app-shots');
    expect(REFUSAL).toContain(ESCAPE_MARKER);
    expect(REFUSAL).not.toMatch(/\.mjs|scripts\//);
  });
});
