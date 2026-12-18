import { execFileSync, spawnSync } from 'node:child_process';
import { cpSync, existsSync, mkdtempSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, test } from 'vitest';

import { isEngineVerb, main, OWN_VERBS, routeVerb } from './impeccable.mjs';

const PLUGIN_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const BIN = join(PLUGIN_ROOT, 'bin', 'design-harness');

const capture = () => {
  const io = { o: '', e: '' };
  return { io, out: (t) => (io.o += t), err: (t) => (io.e += t) };
};

describe('the router', () => {
  test('the five jobs are the plugin\'s own; detection goes to the engine; anything else is refused', () => {
    for (const v of Object.keys(OWN_VERBS)) expect(routeVerb([v, '--x'])).toEqual({ kind: 'own', verb: v, args: ['--x'] });
    expect(Object.keys(OWN_VERBS).sort()).toEqual(['concept-seed', 'context', 'critique-storage', 'generate-image', 'surface-brief']);
    for (const v of ['detect', 'live-server', 'live-poll', 'engine-probe']) expect(isEngineVerb(v)).toBe(true);
    expect(routeVerb(['detect', '--json', 'a.html'])).toEqual({ kind: 'engine', verb: 'detect', args: ['detect', '--json', 'a.html'] });
    for (const v of ['doctor', 'update', 'telemetry', 'serve-question', 'pin', 'hook']) expect(routeVerb([v]).kind).toBe('refused');
    expect(routeVerb([]).kind).toBe('help');
  });

  test('a refused verb exits 2 and names what is routed', async () => {
    const c = capture();
    expect(await main(['update'], { cwd: tmpdir(), env: {}, out: c.out, err: c.err })).toBe(2);
    expect(c.io.e).toMatch(/"update" is not a verb this plugin uses/);
    expect(c.io.e).toMatch(/context, concept-seed, critique-storage, generate-image, surface-brief/);
  });

  test('a missing launcher fails a detection with 127, and nothing else needs it', async () => {
    const c = capture();
    const env = { DESIGN_HARNESS_PLUGIN_ROOT: mkdtempSync(join(tmpdir(), 'no-plugin-')) };
    expect(await main(['detect', '--json', 'x.html'], { cwd: tmpdir(), env, out: c.out, err: c.err })).toBe(127);
    expect(c.io.e).toMatch(/vendored Impeccable launcher is missing/);
  });
});

describe('what the plugin names', () => {
  /** Every .mjs and .md file under a folder of the plugin, test files and node_modules left out. */
  const walk = (rel) =>
    readdirSync(join(PLUGIN_ROOT, rel), { recursive: true })
      .filter((f) => /\.(mjs|md)$/.test(f) && !f.endsWith('.test.mjs') && !f.includes('node_modules'))
      .map((f) => join(PLUGIN_ROOT, rel, f));

  test('every verb the tools print or the docs name is one the router routes', () => {
    const EXEMPT = new Set();
    const named = new Map();
    for (const f of [...walk('tools'), ...walk('docs'), ...walk('skills/improve')]) {
      for (const m of readFileSync(f, 'utf8').matchAll(/verbCmd\('([a-z-]+)'\)|design-harness impeccable ([a-z][a-z-]*)/g)) {
        const verb = m[1] ?? m[2];
        if (!named.has(verb)) named.set(verb, f.slice(PLUGIN_ROOT.length + 1));
      }
    }
    expect(named.size).toBeGreaterThan(3);
    for (const [verb, where] of named) {
      if (!EXEMPT.has(verb)) expect(routeVerb([verb]).kind, `${where} names "design-harness impeccable ${verb}", which the router refuses`).not.toBe('refused');
    }
  });

  /** Each paragraph of a tracked file that names a guide `gone` matches, but where `allowed(rel, paragraph)`. */
  function namingGone(gone, allowed) {
    let root;
    try {
      root = execFileSync('git', ['rev-parse', '--show-toplevel'], { cwd: PLUGIN_ROOT, encoding: 'utf8' }).trim();
    } catch {
      return []; // an installed copy, outside git: nothing tracked to read
    }
    const SELF = 'plugins/design-harness/tools/impeccable/impeccable.test.mjs';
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
    // source notes and the vendored folder's NOTICE name the originals.
    const SOURCE_NOTE = new Set(['plugins/design-harness/docs/engine/fixes.md', 'plugins/design-harness/docs/engine/setup.md', 'plugins/design-harness/docs/maintaining.md']);
    const allowed = (rel, para) => rel === 'plugins/design-harness/skills/impeccable/NOTICE' || (SOURCE_NOTE.has(rel) && /github\.com\/pbakaus\/impeccable|no longer vendored/.test(para));
    const gone = /\b(clarify|layout|typeset|distill|quieter|bolder|colorize|adapt|harden|onboard|animate|delight|optimize|document)\.md\b/;
    expect(namingGone(gone, allowed)).toEqual([]);
  });
});

describe('through the dispatcher, on the fixture', () => {
  const env = { ...process.env, IMPECCABLE_NO_STALENESS_CHECK: '1', OPENAI_API_KEY: '' };

  test('context, from the fixture site, prints its records and names the plugin\'s commands', () => {
    const r = spawnSync(process.execPath, [BIN, 'impeccable', 'context', '--target', 'src'], { cwd: join(PLUGIN_ROOT, 'tests/fixtures/profile/site'), env, encoding: 'utf8' });
    expect(r.status).toBe(0);
    expect(r.stdout.startsWith('# PRODUCT.md\n\n')).toBe(true);
    expect(r.stdout).toContain('# DESIGN.md');
    expect(r.stdout).toContain('"targetPath": "src"');
    expect(r.stdout).toContain('`design-harness impeccable detect --json <changed targets>`');
    expect(r.stdout).not.toMatch(/UPDATE_AVAILABLE|impeccable\.style|scripts\/impeccable/);
  });

  test('concept-seed, on a copy of the fixture site, deals and leaves its ledger in the copy', () => {
    const dir = mkdtempSync(join(tmpdir(), 'seed-fixture-'));
    cpSync(join(PLUGIN_ROOT, 'tests/fixtures/profile/site'), dir, { recursive: true });
    const home = mkdtempSync(join(tmpdir(), 'seed-home-'));
    const r = spawnSync(process.execPath, [BIN, 'impeccable', 'concept-seed', '--scope', 'surface', '--mode', 'persuade', '--from', 'k1'], { cwd: dir, env: { ...env, HOME: home }, encoding: 'utf8' });
    expect(r.status).toBe(0);
    expect(r.stdout).toMatch(/^DEAL \(key: k1; mode: persuade; rerun with/);
    expect(r.stdout).toMatch(/SEED REFERENCE: seed:[0-9a-f]{16}\./);
    expect(r.stdout).toContain(`SURFACE RULES (persuade, from ${join(PLUGIN_ROOT, 'docs/site/persuade.md')})`);
  });

  test('critique-storage slug runs in the plugin', () => {
    const r = spawnSync(process.execPath, [BIN, 'impeccable', 'critique-storage', 'slug', 'src/pages/index.astro'], { cwd: join(PLUGIN_ROOT, 'tests/fixtures/profile/site'), env, encoding: 'utf8' });
    expect(r.status).toBe(0);
    expect(r.stdout).toBe('src-pages-index-astro\n');
  });

  test('generate-image in fake mode prints its IMAGE line without a call', () => {
    const dir = mkdtempSync(join(tmpdir(), 'gi-'));
    writeFileSync(join(dir, 'p.txt'), 'a calm invoice list');
    const r = spawnSync(process.execPath, [BIN, 'impeccable', 'generate-image', '--prompt-file', 'p.txt', '--out', 'a.png', '--size', '1024x1024'], { cwd: dir, env: { ...env, OPENAI_API_KEY: 'sk-test', IMPECCABLE_IMAGE_GEN_FAKE: '1' }, encoding: 'utf8' });
    expect(r.status).toBe(0);
    expect(r.stdout).toMatch(/^IMAGE: a\.png \(1024x1024, fake synthetic comp, \$0\.00, no API call\)$/m);
  });
});
