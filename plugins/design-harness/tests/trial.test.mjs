import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, test } from 'vitest';
import { FIXTURE_PROFILE } from './helpers.mjs';
import { assignLabels, fixtureSets, identityFor, parseArgs, readmeProductForTrial, restamp, UsageError, verdict } from './trialLib.mjs';

describe('parseArgs', () => {
  test('prepare takes the kind, the base, the intent and a folder; two samples by default', () => {
    expect(parseArgs(['prepare', '--kind', 'look', '--base', 'main', '--intent', 'improves', '--out', '/tmp/t'])).toMatchObject({
      command: 'prepare', kind: 'look', base: 'main', intent: 'improves', out: '/tmp/t', samples: 2,
    });
    expect(parseArgs(['prepare', '--kind', 'ui', '--base', 'HEAD', '--intent', 'no-harm', '--out', 'd', '--samples', '3']).samples).toBe(3);
    expect(parseArgs(['prepare', '--kind', 'readme', '--base', 'main', '--intent', 'improves', '--out', 'd']).kind).toBe('readme');
    expect(parseArgs(['prepare', '--kind', 'arguments', '--base', 'main', '--intent', 'improves', '--out', 'd']).kind).toBe('arguments');
  });
  test('prepare refuses an unknown kind or intent, a missing base or folder', () => {
    expect(() => parseArgs(['prepare', '--kind', 'hero', '--base', 'main', '--intent', 'improves', '--out', 'd'])).toThrow(UsageError);
    expect(() => parseArgs(['prepare', '--kind', 'look', '--base', 'main', '--intent', 'better', '--out', 'd'])).toThrow(UsageError);
    expect(() => parseArgs(['prepare', '--kind', 'look', '--intent', 'improves', '--out', 'd'])).toThrow(/--base/);
    expect(() => parseArgs(['prepare', '--kind', 'look', '--base', 'main', '--intent', 'improves'])).toThrow(/--out/);
    expect(() => parseArgs(['prepare', '--kind', 'look', '--base', 'main', '--intent', 'improves', '--out', 'd', '--samples', '0'])).toThrow(/--samples/);
  });
  test('blind, reveal and clean take the folder; reveal takes the pick', () => {
    expect(parseArgs(['blind', 'd'])).toMatchObject({ command: 'blind', out: 'd' });
    expect(parseArgs(['reveal', 'd', '--pick', 'same'])).toMatchObject({ command: 'reveal', pick: 'same' });
    expect(() => parseArgs(['reveal', 'd', '--pick', 'Z'])).toThrow(UsageError);
    expect(() => parseArgs(['clean'])).toThrow(UsageError);
    expect(() => parseArgs(['judge', 'd'])).toThrow(UsageError);
  });
});

describe('the scratch project', () => {
  test('restamp moves the fixture facts\' stamp to the scratch commit', () => {
    const facts = readFileSync(join(FIXTURE_PROFILE, 'docs', 'product-facts.md'), 'utf8');
    const out = restamp(facts, '2026-12-11', 'abcdef123');
    expect(out).toContain('Verified against the code: 2026-12-11, at commit abcdef123');
    expect(out).not.toContain('0a1b2c3d4');
    expect(() => restamp('# Facts\n', '2026-12-11', 'abc')).toThrow(/stamp/);
  });
  test('identityFor sets the look exploring for a look or an arguments trial, and settled with the homepage exploring for a page rework', () => {
    const identity = readFileSync(join(FIXTURE_PROFILE, 'site', 'IDENTITY.md'), 'utf8');
    expect(identityFor('look', identity, '2026-12-11')).toMatch(/^look: exploring$/m);
    expect(identityFor('arguments', identity.replace('look: exploring', 'look: settled 2026-11-01'), '2026-12-11')).toMatch(/^look: exploring$/m);
    const page = identityFor('page', identity.replace('composition: exploring', 'composition: settled 2026-11-01'), '2026-12-11');
    expect(page).toMatch(/^look: settled 2026-12-11$/m);
    expect(page).toContain('| Homepage | `/` | composition: exploring |');
  });
  test("a README trial opens the fixture README's top picture, so its rework renders two directions; the diagram and the rest stay", () => {
    const product = readFileSync(join(FIXTURE_PROFILE, 'docs', 'readme', 'PRODUCT.md'), 'utf8');
    const out = readmeProductForTrial(product);
    expect(product).toMatch(/top picture/);
    expect(out).not.toMatch(/top picture/);
    expect(out).not.toContain('demo@example.com');
    expect(out).toMatch(/^## Pictures\n\n- One diagram: the two packages/m);
    expect(out).toContain('## Design-run instructions');
    expect(out.split('\n').filter((l) => /^## /.test(l))).toEqual(product.split('\n').filter((l) => /^## /.test(l)));
    expect(() => readmeProductForTrial(out)).toThrow(/nothing to open/);
    expect(() => readmeProductForTrial('# The README\n')).toThrow(/no „## Pictures"/);
  });
  test('fixtureSets serves the fixture site from the arm\'s own plugin root for both surfaces', () => {
    const sets = fixtureSets('/r');
    expect(sets).toContain('web.start=/r/bin/design-harness static-server /r/tests/fixtures/site --port {port}');
    expect(sets).toContain('app.start=/r/bin/design-harness static-server /r/tests/fixtures/site --port {port}');
    expect(sets).toContain('app.urlCommand=null');
  });
});

describe('the blind pick', () => {
  test('assignLabels gives each arm one label, either way round', () => {
    expect(assignLabels(0.1)).toEqual({ X: 'base', Y: 'change' });
    expect(assignLabels(0.9)).toEqual({ X: 'change', Y: 'base' });
  });
  const key = { X: 'change', Y: 'base' };
  test('a change meant to improve passes only when the owner picks it', () => {
    expect(verdict('improves', 'X', key).pass).toBe(true);
    expect(verdict('improves', 'Y', key).pass).toBe(false);
    expect(verdict('improves', 'same', key).pass).toBe(false);
  });
  test('a change meant to do no harm passes unless the owner picks the base', () => {
    expect(verdict('no-harm', 'X', key).pass).toBe(true);
    expect(verdict('no-harm', 'same', key).pass).toBe(true);
    expect(verdict('no-harm', 'Y', key).pass).toBe(false);
  });
  test('both arms swung fails either intent', () => {
    expect(verdict('improves', 'swung', key).pass).toBe(false);
    expect(verdict('no-harm', 'swung', key).pass).toBe(false);
  });
});
