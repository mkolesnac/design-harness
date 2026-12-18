/**
 * What is left of Impeccable: the plugin calls none of it, the guides it rewrote as its
 * own are named only where their source is noted, and the commands ported from its
 * engine run through the dispatcher.
 */
import { execFileSync, spawnSync } from 'node:child_process';
import { cpSync, existsSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, test } from 'vitest';

const PLUGIN_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const BIN = join(PLUGIN_ROOT, 'bin', 'design-harness');

describe('what the plugin names', () => {
  test('nothing in the plugin calls Impeccable, downloads its engine or reads its folders', () => {
    // The README's „Upgrading from 4.x" maps the old names to the new; the NOTICE says what
    // was derived; maintaining.md's „Impeccable's detector", the source notes and a word on
    // what a 4.x project leaves behind name where things came from; the tests check they are
    // gone, and detect.js is Impeccable's own file. Nothing else names the old command, the
    // vendored folder or Impeccable's state folders.
    const gone = /design-harness impeccable\b|skills\/impeccable\b|~\/\.impeccable\b|\.impeccable\/|live-server|engine-probe|IMPECCABLE_(?!CONFIG__)[A-Z_]+/;
    const ALLOWED = new Set([
      'README.md',
      'plugins/design-harness/NOTICE',
      'plugins/design-harness/docs/maintaining.md',
    ]);
    const allowed = (rel, para) =>
      ALLOWED.has(rel) ||
      rel.endsWith('.test.mjs') ||
      rel === 'plugins/design-harness/tools/detect-overlay/detect.js' ||
      /\b4\.x\b|before 5\.0/.test(para) ||
      /^plugins\/design-harness\/tests\/dry-runs\/(passed\.json|walks\/)/.test(rel) ||
      (/^plugins\/design-harness\/(tools|lib\/target)\//.test(rel) && /is not read|not Impeccable's|reads no\b/.test(para));
    expect(namingGone(gone, allowed)).toEqual([]);
  });

  test("PRODUCT.md's marker is the plugin's: Impeccable's older one is named only as what an earlier setup wrote", () => {
    // A template or the fixture writing the old marker would hand it to new projects; the two
    // record docs name it beside the new one, so a run reading an older file takes it the same.
    const old = /impeccable:product-schema/;
    const allowed = (rel, para) =>
      rel.endsWith('.test.mjs') ||
      /^plugins\/design-harness\/tests\/dry-runs\/(passed\.json|walks\/)/.test(rel) ||
      (['plugins/design-harness/docs/settings.md', 'plugins/design-harness/docs/site/records.md'].includes(rel) &&
        para.includes('<!-- design-harness:product-schema 1 -->') &&
        /earlier\s+version/.test(para));
    expect(namingGone(old, allowed)).toEqual([]);
  });

  /** Each paragraph of a tracked file that names a guide `gone` matches, but where `allowed(rel, paragraph)`. */
  function namingGone(gone, allowed) {
    let root;
    try {
      root = execFileSync('git', ['rev-parse', '--show-toplevel'], { cwd: PLUGIN_ROOT, encoding: 'utf8' }).trim();
    } catch {
      return []; // an installed copy, outside git: nothing tracked to read
    }
    const SELF = 'plugins/design-harness/tests/impeccable.test.mjs';
    const tracked = execFileSync('git', ['ls-files', '-z'], { cwd: root, encoding: 'utf8' }).split('\0').filter(Boolean);
    const offenders = [];
    for (const rel of tracked) {
      if (rel === SELF || !existsSync(join(root, rel))) continue;
      const text = readFileSync(join(root, rel), 'utf8');
      if (text.includes('\0') || !gone.test(text)) continue;
      for (const para of text.split(/\n\s*\n/)) {
        if (gone.test(para) && !allowed(rel, para)) offenders.push(`${rel}: ${para.match(gone)[0]}`);
      }
    }
    return offenders;
  }

  test('no tracked file names the guides the plugin rewrote as its own (critique, craft floor, polish)', () => {
    // Rewritten as docs/engine/assessments.md and docs/engine/refuse.md; only their source
    // notes (refuse.md's sentence on a project's old citation among them) name the originals.
    const SOURCE_NOTE = new Set(['plugins/design-harness/docs/engine/assessments.md', 'plugins/design-harness/docs/engine/refuse.md']);
    expect(namingGone(/\b(critique|craft-floor|polish)\.md\b/, (rel, para) => SOURCE_NOTE.has(rel) && para.includes('github.com/pbakaus/impeccable'))).toEqual([]);
  });

  test('no tracked file names the direction guides the plugin rewrote as its own (new-work, shape, visualize, the three mode guides)', () => {
    // Rewritten as docs/engine/directions.md and the surfaces' principles (docs/ui/operate.md,
    // docs/site/persuade.md, docs/readme/read.md). Only the source notes name the originals.
    const SOURCE_NOTE = new Set(['plugins/design-harness/docs/engine/directions.md', 'plugins/design-harness/docs/maintaining.md']);
    const allowed = (rel, para) => SOURCE_NOTE.has(rel) && /github\.com\/pbakaus\/impeccable|no longer vendored/.test(para);
    expect(namingGone(/\b(new-work|shape|visualize|mode-operate|mode-persuade|mode-read)\.md\b/, allowed)).toEqual([]);
  });

  test('no tracked file names the fix playbooks or the DESIGN.md guide the plugin rewrote as its own', () => {
    // Rewritten as docs/engine/fixes.md and docs/engine/setup.md → „DESIGN.md"; only their
    // source notes and the plugin's NOTICE name the originals.
    const SOURCE_NOTE = new Set(['plugins/design-harness/docs/engine/fixes.md', 'plugins/design-harness/docs/engine/setup.md', 'plugins/design-harness/docs/maintaining.md']);
    const allowed = (rel, para) => rel === 'plugins/design-harness/NOTICE' || (SOURCE_NOTE.has(rel) && /github\.com\/pbakaus\/impeccable|no longer vendored/.test(para));
    const gone = /\b(clarify|layout|typeset|distill|quieter|bolder|colorize|adapt|harden|onboard|animate|delight|optimize|document)\.md\b/;
    expect(namingGone(gone, allowed)).toEqual([]);
  });
});

describe('through the dispatcher, on the fixture', () => {
  const env = { ...process.env, OPENAI_API_KEY: '' };

  test('context, from the fixture site, prints its records and names the plugin\'s commands', () => {
    const r = spawnSync(process.execPath, [BIN, 'context', '--target', 'src'], { cwd: join(PLUGIN_ROOT, 'tests/fixtures/profile/site'), env, encoding: 'utf8' });
    expect(r.status).toBe(0);
    expect(r.stdout.startsWith('# PRODUCT.md\n\n')).toBe(true);
    expect(r.stdout).toContain('# DESIGN.md');
    expect(r.stdout).toContain('"targetPath": "src"');
    expect(r.stdout).not.toMatch(/UPDATE_AVAILABLE|impeccable\.style|scripts\/impeccable|design-harness impeccable/);
  });

  test('concept-seed, on a copy of the fixture site, deals and leaves its ledger in the copy', () => {
    const dir = mkdtempSync(join(tmpdir(), 'seed-fixture-'));
    cpSync(join(PLUGIN_ROOT, 'tests/fixtures/profile/site'), dir, { recursive: true });
    const home = mkdtempSync(join(tmpdir(), 'seed-home-'));
    const r = spawnSync(process.execPath, [BIN, 'concept-seed', '--scope', 'surface', '--mode', 'persuade', '--from', 'k1'], { cwd: dir, env: { ...env, HOME: home }, encoding: 'utf8' });
    expect(r.status).toBe(0);
    expect(r.stdout).toMatch(/^DEAL \(key: k1; mode: persuade; rerun with/);
    expect(r.stdout).toMatch(/SEED REFERENCE: seed:[0-9a-f]{16}\./);
    expect(r.stdout).toContain(`SURFACE RULES (persuade, from ${join(PLUGIN_ROOT, 'docs/site/persuade.md')})`);
  });

  test('critique-storage slug runs in the plugin', () => {
    const r = spawnSync(process.execPath, [BIN, 'critique-storage', 'slug', 'src/pages/index.astro'], { cwd: join(PLUGIN_ROOT, 'tests/fixtures/profile/site'), env, encoding: 'utf8' });
    expect(r.status).toBe(0);
    expect(r.stdout).toBe('src-pages-index-astro\n');
  });

  test('generate-image in fake mode prints its IMAGE line without a call', () => {
    const dir = mkdtempSync(join(tmpdir(), 'gi-'));
    writeFileSync(join(dir, 'p.txt'), 'a calm invoice list');
    const r = spawnSync(process.execPath, [BIN, 'generate-image', '--prompt-file', 'p.txt', '--out', 'a.png', '--size', '1024x1024'], { cwd: dir, env: { ...env, OPENAI_API_KEY: 'sk-test', DESIGN_HARNESS_IMAGE_FAKE: '1' }, encoding: 'utf8' });
    expect(r.status).toBe(0);
    expect(r.stdout).toMatch(/^IMAGE: a\.png \(1024x1024, fake synthetic comp, \$0\.00, no API call\)$/m);
  });
});
