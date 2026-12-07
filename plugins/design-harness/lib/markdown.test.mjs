import { describe, expect, test } from 'vitest';

import { markdownSection } from './markdown.mjs';

describe('markdownSection', () => {
  const product = ['# Product', '## Users', 'Translators, freelance.', '### How they read', 'Fast.', '## Brand', '### Voice', '- Plain words.', '### Pictures', 'x'].join('\n');

  test('cuts a section up to the next heading of its level or higher', () => {
    expect(markdownSection(product, '## Users')).toBe('Translators, freelance.\n### How they read\nFast.');
    expect(markdownSection(product, '### Voice')).toBe('- Plain words.');
    expect(markdownSection(product, '### Pictures')).toBe('x');
  });

  test('refuses a file without the section', () => {
    expect(() => markdownSection(product, '## Missing')).toThrow(/„## Missing"/);
  });
});
