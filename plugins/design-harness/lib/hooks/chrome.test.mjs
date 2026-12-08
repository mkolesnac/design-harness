import { describe, expect, test } from 'vitest';

import { ALLOW_ENV, REFUSAL, chromeAllowed, isChromeTool } from './chromeLib.mjs';

describe('refuse-chrome, the pure half', () => {
  test("Claude in Chrome's tools, and nothing else", () => {
    expect(isChromeTool('mcp__claude-in-chrome__navigate')).toBe(true);
    expect(isChromeTool('mcp__claude-in-chrome__computer')).toBe(true);
    expect(isChromeTool('mcp__claude-in-chrome__tabs_context_mcp')).toBe(true);
    expect(isChromeTool('Bash')).toBe(false);
    expect(isChromeTool('mcp__playwright__browser_navigate')).toBe(false);
    expect(isChromeTool('mcp__Claude_Browser__navigate')).toBe(false);
    expect(isChromeTool(undefined)).toBe(false);
  });

  test('only DESIGN_HARNESS_ALLOW_CHROME=1 lets it through', () => {
    expect(chromeAllowed({ [ALLOW_ENV]: '1' })).toBe(true);
    expect(chromeAllowed({ [ALLOW_ENV]: 'true' })).toBe(false);
    expect(chromeAllowed({})).toBe(false);
  });

  test('the refusal names what to use instead and the escape hatch', () => {
    expect(REFUSAL).toContain('playwright-cli -s=<name> open <url>');
    expect(REFUSAL).toContain('design-harness app-shots');
    expect(REFUSAL).toContain('--surface <s>');
    expect(REFUSAL).toContain(`${ALLOW_ENV}=1`);
  });
});
