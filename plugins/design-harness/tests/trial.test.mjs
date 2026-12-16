import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, test } from 'vitest';
import { FIXTURE_PROFILE } from './helpers.mjs';
import { assignLabels, comparePage, comparePages, fixtureSets, identityFor, parseArgs, readmeProductForTrial, restamp, textToHtml, UsageError, verdict } from './trialLib.mjs';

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

describe('the page two texts are judged on', () => {
  test('textToHtml draws headings, lists, rules, tables and paragraphs, and shows HTML as text', () => {
    expect(textToHtml('# The arguments\n\n**Headline:** Bill a *whole* job\n\n- one\n- two\n  goes on\n\n1. first\n\n---\n')).toBe(
      '<h2>The arguments</h2>\n<p><strong>Headline:</strong> Bill a <em>whole</em> job</p>\n<ul><li>one</li><li>two goes on</li></ul>\n<ol><li>first</li></ol>\n<hr>',
    );
    expect(textToHtml('| a | b |\n|---|---|')).toBe('<pre>| a | b |\n|---|---|</pre>');
    expect(textToHtml('<script>x</script> & `a < b`')).toBe('<p>&lt;script&gt;x&lt;/script&gt; &amp; <code>a &lt; b</code></p>');
  });
  test('comparePage sets X beside Y, a row per sample', () => {
    const page = comparePage({ X: ['x one', 'x two'], Y: ['y one', 'y two'] });
    const at = ['Version X</h1>', 'Version Y</h1>', 'x one', 'y one', 'x two', 'y two'].map((t) => page.indexOf(t));
    expect(at.every((i) => i > 0)).toBe(true);
    expect(at).toEqual([...at].sort((a, b) => a - b));
  });

  const blindTrial = (file) => {
    const dir = mkdtempSync(join(tmpdir(), 'trial-blind-'));
    const samples = [];
    for (const arm of ['base', 'change']) {
      for (const n of [1, 2]) {
        mkdirSync(join(dir, `${arm}-${n}`, 'sheet'), { recursive: true });
        writeFileSync(join(dir, `${arm}-${n}`, 'sheet', file), `words of ${n}`);
        samples.push({ arm, n });
      }
    }
    writeFileSync(join(dir, 'trial.json'), JSON.stringify({ samples }));
    const script = join(dirname(fileURLToPath(import.meta.url)), 'trial.mjs');
    const printed = execFileSync('node', [script, 'blind', dir], { encoding: 'utf8' }).trim().split('\n');
    return { dir, printed };
  };
  test('blind writes the page for texts, prints it last, and it does not say which arm is which', () => {
    const { dir, printed } = blindTrial('arguments.md');
    const page = join(dir, 'blind', 'compare.html');
    expect(printed).toHaveLength(5);
    expect(printed.at(-1)).toBe(page);
    expect(readFileSync(page, 'utf8')).not.toMatch(/base|change/);
    rmSync(dir, { recursive: true });
  });
  test('blind writes a page that switches between live pages, and it does not say which arm is which', () => {
    const { dir, printed } = blindTrial('page.html');
    const page = join(dir, 'blind', 'compare.html');
    expect(printed.at(-1)).toBe(page);
    expect(existsSync(join(dir, 'blind', 'X-2', '01.html'))).toBe(true);
    const html = readFileSync(page, 'utf8');
    expect(html).toBe(comparePages(2));
    expect(html).not.toMatch(/base|change|still|interactive/);
    expect(html.match(/data-n=/g)).toHaveLength(2);
    rmSync(dir, { recursive: true });
  });
  test('blind writes no page where the sheets hold pictures', () => {
    const { dir, printed } = blindTrial('hero.png');
    expect(printed).toHaveLength(4);
    expect(existsSync(join(dir, 'blind', 'compare.html'))).toBe(false);
    rmSync(dir, { recursive: true });
  });
});
