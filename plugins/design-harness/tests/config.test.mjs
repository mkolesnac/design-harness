import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

import { afterAll, describe, expect, test } from 'vitest';

import { checkSettings, everydaySection, everydayStamp, flatten, loadConfig, loadSchema, presetNames, settingsStatus, substitute, validateSettings } from '../lib/config.mjs';
import { DEFAULTS, RECORD_PATH_KEYS, RECORDS } from '../lib/defaults.mjs';
import { HarnessError } from '../lib/errors.mjs';
import { canvasFromDesign, craftBarSites, oneParagraph, productName, recordFiles } from '../lib/records.mjs';
import { deref, unsupportedKeywords } from '../lib/schemaCheck.mjs';
import { addWorktree, cleanup, FIXTURE_PROFILE, makeRepo, PLUGIN_ROOT } from './helpers.mjs';

afterAll(cleanup);

const fixture = () => JSON.parse(readFileSync(join(FIXTURE_PROFILE, 'design-harness.json'), 'utf8'));

/** A fixture repository whose settings file is `edit(settings)` (edited in place). */
function repoWith(edit) {
  const repo = makeRepo({ fixture: true });
  const settings = fixture();
  edit(settings);
  writeFileSync(join(repo, 'design-harness.json'), JSON.stringify(settings, null, 2));
  return repo;
}

async function loadError(options) {
  try {
    await loadConfig(options);
  } catch (err) {
    return err;
  }
  throw new Error('loadConfig did not fail');
}

describe('the schema and the fixture settings file', () => {
  test('the schema uses only keywords the checker understands', () => {
    expect(unsupportedKeywords(loadSchema())).toEqual([]);
  });

  test('the schema is version 2 only: the two top-level keys and the ten keys of a surface', () => {
    const schema = loadSchema();
    expect(Object.keys(schema.properties)).toEqual(['version', 'surfaces']);
    expect(schema.properties.version).toEqual(expect.objectContaining({ const: 2 }));
    expect(Object.keys(schema.$defs.surface.properties)).toEqual(['kind', 'root', 'records', 'recordPaths', 'start', 'url', 'urlCommand', 'language', 'checks', 'signIn']);
    const text = JSON.stringify(schema);
    for (const old of ['hooks', 'siteRules', 'appCapture', 'walks', 'login', 'craftBar', 'stylesDir', 'devServer', 'viewports', 'canvasHex', '"market"', 'framework"']) {
      expect(text, old).not.toContain(old);
    }
  });

  test('recordPaths takes every record of the layout and the audience folder', () => {
    expect(Object.keys(loadSchema().$defs.surface.properties.recordPaths.properties).sort()).toEqual([...RECORD_PATH_KEYS].sort());
  });

  test('the fixture settings file is valid', () => {
    expect(validateSettings(fixture())).toEqual([]);
  });

  test('the fixture sets every key the schema knows (each surface key in at least one surface), with a real value', () => {
    const schema = loadSchema();
    const surfaceSchema = deref(schema.$defs.surface, schema);
    const surfaces = Object.values(fixture().surfaces);
    expect(Object.keys(fixture()).sort()).toEqual(Object.keys(schema.properties).sort());
    for (const key of Object.keys(surfaceSchema.properties)) {
      expect(surfaces.some((s) => key in s), key).toBe(true);
    }
    // Every optional key is given a real value somewhere, not only null or {}.
    expect(surfaces.some((s) => s.urlCommand)).toBe(true);
    expect(surfaces.some((s) => s.signIn)).toBe(true);
    expect(surfaces.some((s) => Object.keys(s.recordPaths).length)).toBe(true);
    expect(new Set(surfaces.map((s) => s.kind))).toEqual(new Set(['site', 'ui', 'readme']));
  });

  test('the fixture records carry „The craft bar“ and „Design-run instructions“', () => {
    for (const surface of ['site', 'app']) {
      const product = readFileSync(join(FIXTURE_PROFILE, surface, 'PRODUCT.md'), 'utf8');
      expect(product, surface).toMatch(/^## The craft bar$/m);
      expect(product, surface).toMatch(/^## Design-run instructions$/m);
    }
  });

  test('the fixture product is English', () => {
    expect(Object.values(fixture().surfaces).map((s) => s.language)).toEqual(['en', 'en', 'en']);
  });
});

describe('loadConfig', () => {
  test('a missing settings file fails naming the file it looked for and setup', async () => {
    const repo = makeRepo();
    const err = await loadError({ cwd: repo });
    expect(err).toBeInstanceOf(HarnessError);
    expect(err.message).toContain(join(repo, 'design-harness.json'));
    expect(err.message).toMatch(/does not exist/);
    expect(err.message).toContain('write it as docs/settings.md → „Writing the settings" says');
  });

  test('a file that is not JSON fails naming the file', async () => {
    const repo = makeRepo();
    writeFileSync(join(repo, 'design-harness.json'), '{ "version": 2, }');
    const err = await loadError({ cwd: repo });
    expect(err.message).toContain('is not valid JSON');
  });

  test('a version-1 file is refused, saying the settings are written again', async () => {
    const repo = makeRepo();
    writeFileSync(join(repo, 'design-harness.json'), JSON.stringify({ language: 'en', market: 'us', surfaces: { web: { kind: 'marketing-site', root: 'site' } } }));
    const err = await loadError({ cwd: repo });
    expect(err).toBeInstanceOf(HarnessError);
    expect(err.message).toBe(
      `${join(repo, 'design-harness.json')} is a version-1 settings file (the hand-written profile of design-harness 1.x); this plugin reads version 2: write it again as docs/settings.md → „Writing the settings" says (setup replaces it)`,
    );
    writeFileSync(join(repo, 'design-harness.json'), JSON.stringify({ version: 3, surfaces: {} }));
    expect((await loadError({ cwd: repo })).message).toMatch(/has version 3; .*write it again as docs\/settings\.md/);
  });

  test('an unknown key, a missing key and a wrong type are each named by path', async () => {
    const repo = repoWith((p) => {
      p.surfaces.web.bogus = true;
      delete p.surfaces.web.start;
      p.surfaces.app.checks = 'npm test';
      p.surfaces.app.recordPaths.gallery = 'x';
    });
    const err = await loadError({ cwd: repo });
    expect(err.message).toMatch(/incomplete or invalid \(4 problems\); write it again as docs\/settings\.md/);
    expect(err.details).toEqual(
      expect.arrayContaining([
        expect.stringMatching(/^surfaces\.web\.bogus: unknown key/),
        'surfaces.web.start: required key missing',
        'surfaces.app.checks: expected array, got string',
        expect.stringMatching(/^surfaces\.app\.recordPaths\.gallery: unknown key \(allowed here: product, design, identity, facts, audience/),
      ]),
    );
  });

  test('an unknown language preset is named with the known ones; signIn on a site is refused', async () => {
    const repo = repoWith((p) => {
      p.surfaces.web.language = 'xx';
      p.surfaces.web.signIn = '/login';
    });
    const err = await loadError({ cwd: repo });
    expect(err.details).toEqual([
      'surfaces.web.language: no language preset "xx" (known: cs, en)',
      'surfaces.web.signIn: is for ui surfaces only (a marketing site signs no one in)',
    ]);
  });

  test('each record resolves through the layout, recordPaths and the audience folder, absolute', async () => {
    const repo = makeRepo({ fixture: true });
    const { config } = await loadConfig({ cwd: join(repo, 'site'), runUrl: false });
    expect(config.projectRoot).toBe(repo);
    const web = config.surfaces.web;
    expect(web.root).toBe(join(repo, 'site'));
    expect(web.records).toMatchObject({
      folder: join(repo, 'site'),
      product: join(repo, 'site/PRODUCT.md'),
      design: join(repo, 'site/DESIGN.md'),
      identity: join(repo, 'site/IDENTITY.md'),
      facts: join(repo, 'docs/product-facts.md'),
      personas: join(repo, 'docs/design/audience/personas.md'),
      voice: join(repo, 'docs/design/audience/voice.md'),
      reader: join(repo, 'docs/design/audience/reader.md'),
      calibration: join(repo, 'docs/design/site-calibration'),
      copyExamples: join(repo, 'docs/design/copy-examples'),
      imageStyles: join(repo, 'docs/design/image-styles'),
    });
    const app = config.surfaces.app;
    expect(app.records).toMatchObject({
      product: join(repo, 'app/PRODUCT.md'),
      facts: join(repo, 'docs/product-facts.md'),
      personas: join(repo, 'app/audience/personas.md'),
      reader: join(repo, 'app/audience/reader.md'),
      calibration: join(repo, 'app/calibration'),
    });
    expect(config.stateDir).toBe(join(repo, '.design-harness'));
    expect(config.tree).toBe('main');
  });

  test('recordFiles: a record path wins over its group folder, the group folder over the layout', () => {
    const files = recordFiles('/p', 'web', { audience: 'shared/audience', reader: 'docs/readers.md' });
    expect(files.personas).toBe('/p/shared/audience/personas.md');
    expect(files.voice).toBe('/p/shared/audience/voice.md');
    expect(files.reader).toBe('/p/docs/readers.md');
    expect(files.product).toBe('/p/web/PRODUCT.md');
    expect(Object.keys(files).sort()).toEqual(['folder', ...Object.keys(RECORDS)].sort());
  });

  test('what the loader derives: the framework, the routes folder, the source glob, the viewports, the canvas, the craft bar', async () => {
    const repo = makeRepo({ fixture: true });
    const { config } = await loadConfig({ cwd: repo, runUrl: false });
    const { web, app } = config.surfaces;
    expect(web).toMatchObject({ framework: 'astro', pagesDir: join(repo, 'site/src/pages'), srcGlob: 'site/src/**', canvasHex: '#fbfaf7' });
    expect(web.viewports).toEqual(DEFAULTS.viewports.site);
    expect(web.craftBar).toEqual(['stripe.com', 'linear.app', 'mercury.com']);
    expect(web.frameworkPreset.name).toBe('astro');
    expect(web.languagePreset).toMatchObject({ code: 'en', glyphSubset: 'latin' });
    expect(app).toMatchObject({ framework: 'vite', pagesDir: join(repo, 'app/src/routes'), srcGlob: 'app/src/**', canvasHex: '#ffffff', signIn: '/login' });
    expect(app.viewports).toEqual(DEFAULTS.viewports.ui);
    expect(app.frameworkPreset).toEqual({ name: 'none', devToolbarCss: '', devOnlyStrips: [], islandTag: null, notes: [] });
    expect(config.defaults).toEqual(DEFAULTS);
  });

  test('from a worktree, paths resolve in the worktree and project state in the main tree; urlCommand runs with {tree}', async () => {
    const repo = makeRepo({ fixture: true });
    const wt = addWorktree(repo, 'hero-rework');
    const { config } = await loadConfig({ cwd: join(wt, 'site', 'src'), port: '47913' });
    expect(config.projectRoot).toBe(wt);
    expect(config.settingsPath).toBe(join(wt, 'design-harness.json'));
    expect(config.mainTree).toBe(repo);
    expect(config.stateDir).toBe(join(repo, '.design-harness'));
    expect(config.tree).toBe('hero-rework');
    expect(config.surfaces.web.records.product).toBe(join(wt, 'site/PRODUCT.md'));
    // urlCommand runs in place of url, with {tree} and {port} substituted; the fixture's
    // command prints the URL only where a server answers there, and otherwise fails saying so.
    const app = config.surfaces.app;
    expect(app.urlCommand).toBe('node scripts/dev-url.mjs hero-rework 47913');
    expect(app.urlFrom).toBe('urlCommand');
    if (app.url === null) expect(app.urlError).toMatch(/no server answers at http:\/\/hero-rework\.app\.localhost:47913/);
    else expect(app.url).toBe('http://hero-rework.app.localhost:47913');
  });

  test('a surface in another language gets that preset', async () => {
    const repo = repoWith((p) => {
      p.surfaces.app.language = 'cs';
    });
    const { config } = await loadConfig({ cwd: repo, runUrl: false });
    expect(config.surfaces.app.languagePreset.code).toBe('cs');
    expect(config.surfaces.app.languagePreset.glyphSubset).toBe('latin-ext');
    expect(config.surfaces.web.languagePreset.code).toBe('en');
  });

  test('omitted optional keys take their defaults', async () => {
    const repo = repoWith((p) => {
      delete p.surfaces.app.recordPaths;
      delete p.surfaces.app.urlCommand;
      delete p.surfaces.app.signIn;
    });
    const { config } = await loadConfig({ cwd: repo, surface: 'app' });
    expect(config.surfaces.app).toMatchObject({ recordPaths: {}, urlCommand: null, signIn: null, urlFrom: 'url' });
    expect(config.surfaces.app.records.facts).toBe(join(repo, 'app/product-facts.md'));
  });

  test('--surface keeps one surface; an unknown one is named with the known ones and setup', async () => {
    const repo = makeRepo({ fixture: true });
    const { config } = await loadConfig({ cwd: repo, surface: 'web' });
    expect(Object.keys(config.surfaces)).toEqual(['web']);
    expect(config.surface).toBe('web');
    const err = await loadError({ cwd: repo, surface: 'blog' });
    expect(err.message).toMatch(/surfaces\.blog: no such surface .* \(it has: web, app, readme\); write it again as docs\/settings\.md .* to add it/);
  });

  test('{port} is substituted in start, url and checks when a port is given, picked with "auto", and kept otherwise', async () => {
    const repo = repoWith((p) => {
      p.surfaces.web.checks = ['npm --prefix site run check -- --port {port} --tree {tree}'];
    });
    const kept = (await loadConfig({ cwd: repo, surface: 'web' })).config;
    expect(kept.surfaces.web.start).toBe('npm --prefix site run dev -- --port {port}');
    expect(kept.surfaces.web.checks).toEqual(['npm --prefix site run check -- --port {port} --tree main']);
    expect(kept.port).toBeNull();
    const given = (await loadConfig({ cwd: repo, surface: 'web', port: '4321' })).config;
    expect(given.surfaces.web.start).toBe('npm --prefix site run dev -- --port 4321');
    expect(given.surfaces.web.url).toBe('http://localhost:4321');
    expect(given.surfaces.web.checks).toEqual(['npm --prefix site run check -- --port 4321 --tree main']);
    const auto = (await loadConfig({ cwd: repo, surface: 'web', port: 'auto' })).config;
    expect(auto.port).toBeGreaterThan(0);
    expect(auto.surfaces.web.url).toBe(`http://localhost:${auto.port}`);
    const err = await loadError({ cwd: repo, port: 'eighty' });
    expect(err.exitCode).toBe(2);
  });

  test('urlCommand: its last line is the URL; a failing one leaves url null with the reason, and warns', async () => {
    const good = repoWith((p) => {
      p.surfaces.web.urlCommand = 'echo starting; echo http://{tree}.web.localhost:{port}';
    });
    const ok = await loadConfig({ cwd: good, surface: 'web', port: '4000' });
    expect(ok.config.surfaces.web).toMatchObject({ url: 'http://main.web.localhost:4000', urlFrom: 'urlCommand' });
    expect(ok.warnings).toEqual([]);
    const bad = repoWith((p) => {
      p.surfaces.web.urlCommand = 'echo "no server running" >&2; exit 3';
    });
    const { config, warnings } = await loadConfig({ cwd: bad, surface: 'web' });
    expect(config.surfaces.web.url).toBeNull();
    expect(config.surfaces.web.urlError).toBe('urlCommand exited 3: no server running');
    expect(warnings).toEqual(['surfaces.web.url: urlCommand exited 3: no server running']);
    // A command that needs {port} is not run when no port was given: the URL is unknown,
    // with no warning and no error, until a run gives it its port.
    const needsPort = repoWith((p) => {
      p.surfaces.web.urlCommand = 'echo "should not run" >&2; exit 3 # {port}';
    });
    const noPort = await loadConfig({ cwd: needsPort, surface: 'web' });
    expect(noPort.config.surfaces.web).toMatchObject({ url: null, urlFrom: 'urlCommand' });
    expect(noPort.config.surfaces.web.urlError).toBeUndefined();
    expect(noPort.warnings).toEqual([]);
    const fixture = await loadConfig({ cwd: makeRepo({ fixture: true }) });
    expect(fixture.warnings).toEqual([]);
    expect(fixture.config.surfaces.app.url).toBeNull();
    const notRun = await loadConfig({ cwd: bad, surface: 'web', runUrl: false });
    expect(notRun.config.surfaces.web).toMatchObject({ url: 'http://localhost:{port}', urlFrom: 'urlCommand' });
  });

  test('substitute replaces only the two placeholders', () => {
    expect(substitute('a {port} {tree} {other}', { port: 1, tree: 't' })).toBe('a 1 t {other}');
    expect(substitute('a {port}', { tree: 't' })).toBe('a {port}');
  });

  test('flatten prints one key.path: value line per leaf', () => {
    expect(flatten({ a: { b: 1, c: [1, 2], d: {} }, e: 'x', f: null })).toEqual(['a.b: 1', 'a.c: [1,2]', 'a.d: {}', 'e: x', 'f: null']);
  });

  test('the preset folders list their presets, not their tests', () => {
    expect(presetNames('languages', PLUGIN_ROOT)).toEqual(['cs', 'en']);
    expect(presetNames('frameworks', PLUGIN_ROOT)).toEqual(['astro', 'none']);
  });
});

describe('values read out of the records', () => {
  test('the craft bar: one site per bullet with a URL, host and path, no scheme or www', () => {
    const product = [
      '# Product',
      '',
      '## The craft bar — the owner\'s words',
      '',
      'The sites, with why.',
      '',
      '- https://www.stripe.com/ — sections.',
      '- <https://linear.app/method> — type.',
      '- mercury.com — money, plainly.',
      '- the owner\'s own note, no URL',
      '- https://stripe.com — again',
      '',
      '## Design-run instructions',
      '',
      '- https://not-the-craft-bar.example/',
    ].join('\n');
    expect(craftBarSites(product)).toEqual(['stripe.com', 'linear.app/method', 'mercury.com']);
    expect(craftBarSites('# Product\n\n## Users\n\n- https://x.example/\n')).toEqual([]);
  });

  test("the product's name and one paragraph come from the facts", () => {
    const facts = '# What Wordbill does — the facts\n\n**Verified by the owner: 2026-12-01.**\n\n## In one paragraph\n\nIt bills.\n\n## Plans and price\n\n- $1.\n';
    expect(productName(facts)).toBe('Wordbill');
    expect(oneParagraph(facts)).toBe('It bills.');
    expect(productName('# Facts')).toBeNull();
    expect(oneParagraph('# Facts')).toBeNull();
  });

  test("the canvas colour comes from DESIGN.md's frontmatter, first of the canvas tokens", () => {
    expect(canvasFromDesign('---\nname: x\ncolors:\n  ink: "#000000"\n  background: "#F4F1EA"\n  canvas: \'#fbfaf7\'\ntypography: {}\n---\n# D')).toBe('#fbfaf7');
    expect(canvasFromDesign('---\ncolors:\n  surface: "#eeeeee"\n---\n')).toBe('#eeeeee');
    expect(canvasFromDesign('# Design\n\ncanvas: #ffffff')).toBeNull();
    expect(canvasFromDesign('---\ncolors:\n  canvas: "oklch(98% 0 0)"\n---\n')).toBeNull();
  });
});

describe('no 1.0.0 name is left on the resolved config', () => {
  test('the top level holds the context, the surfaces and the defaults only', async () => {
    const repo = makeRepo({ fixture: true });
    const { config } = await loadConfig({ cwd: repo, runUrl: false });
    for (const old of ['profilePath', 'language', 'languagePreset', 'product', 'audience', 'calibration', 'craftBar', 'copy', 'images', 'pictures', 'hooks']) {
      expect(config, old).not.toHaveProperty(old);
    }
    for (const old of ['devServer', 'build', 'walks', 'login', 'inboundSources', 'productionDomain', 'indexPage', 'samplePages']) {
      expect(config.surfaces.web, old).not.toHaveProperty(old);
    }
    expect(config.surfaces.web.records).not.toHaveProperty('instructions');
    expect(config.surfaces.web.records).not.toHaveProperty('siteRules');
  });

  test('what they named is read from the surface, its records and the defaults', async () => {
    const repo = makeRepo({ fixture: true });
    const { config } = await loadConfig({ cwd: repo, runUrl: false });
    const web = config.surfaces.web;
    expect(web.language).toBe('en');
    expect(web.records.facts).toBe(join(repo, 'docs/product-facts.md'));
    expect(web.records.reader).toBe(join(repo, 'docs/design/audience/reader.md'));
    expect(web.records.calibration).toBe(join(repo, 'docs/design/site-calibration'));
    expect(web.records.copyExamples).toBe(join(repo, 'docs/design/copy-examples'));
    expect(web.records.imageStyles).toBe(join(repo, 'docs/design/image-styles'));
    expect(web.craftBar).toEqual(['stripe.com', 'linear.app', 'mercury.com']);
    expect(web.checks).toEqual(fixture().surfaces.web.checks);
    expect(config.defaults).toMatchObject({ indexPage: 'index', samplePages: ['index'], images: { clipCap: 2 }, instructionsSection: 'Design-run instructions' });
    expect(config.defaults.facts.stampPattern).toBe(DEFAULTS.facts.stampPattern);
  });

  test('a tool without --surface takes the first site surface', async () => {
    const repo = makeRepo({ fixture: true });
    const { resolveSurface } = await import('../lib/browser/surface.mjs');
    expect((await resolveSurface({ cwd: repo })).name).toBe('web');
    const p = fixture();
    p.surfaces = { app: p.surfaces.app, web: p.surfaces.web };
    writeFileSync(join(repo, 'design-harness.json'), JSON.stringify(p));
    expect((await resolveSurface({ cwd: repo })).name).toBe('web');
    expect((await resolveSurface({ cwd: repo, surface: 'app' })).name).toBe('app');
  });
});

describe('everydaySection', () => {
  const section = (s) => [`<!-- design-harness:everyday begin ${s}: written by design-harness -->`, '## Design work', `<!-- design-harness:everyday end ${s} -->`].join('\n');

  test('both marker lines of the surface, begin first, are the section', () => {
    expect(everydaySection(`# The app\n\n${section('app')}\n`, 'app')).toBe('ok');
  });

  test("no marker line of the surface is no section, another surface's included", () => {
    expect(everydaySection('# The app\n', 'app')).toBe('missing');
    expect(everydaySection('', 'app')).toBe('missing');
    expect(everydaySection(section('web'), 'app')).toBe('missing');
    expect(everydaySection(section('webapp'), 'web')).toBe('missing');
  });

  test('one marker line alone, or the two out of order, is a broken section', () => {
    const [begin, , end] = section('app').split('\n');
    expect(everydaySection(begin, 'app')).toBe('broken');
    expect(everydaySection(end, 'app')).toBe('broken');
    expect(everydaySection(`${end}\n${begin}`, 'app')).toBe('broken');
  });

  test('a section without the stamp of today\'s text is another version\'s', () => {
    const stamp = everydayStamp('ui');
    expect(stamp).toMatch(/^[0-9a-f]{8}$/);
    expect(new Set(['site', 'ui', 'readme'].map((k) => everydayStamp(k))).size).toBe(3);
    const stamped = section('app').replace('written by design-harness', `written by design-harness (text ${stamp}), which`);
    expect(everydaySection(stamped, 'app', stamp)).toBe('ok');
    expect(everydaySection(stamped, 'app', '00000000')).toBe('old');
    expect(everydaySection(section('app'), 'app', stamp)).toBe('old');
    expect(everydaySection('', 'app', stamp)).toBe('missing');
  });

  test("two surfaces' sections in one file are each found", () => {
    const text = `${section('web')}\n\n${section('app')}\n`;
    expect(everydaySection(text, 'web')).toBe('ok');
    expect(everydaySection(text, 'app')).toBe('ok');
  });
});

describe('checkSettings', () => {
  test('the fixture passes with no warnings', async () => {
    const repo = makeRepo({ fixture: true });
    const r = await checkSettings({ cwd: repo });
    expect(r.errors).toEqual([]);
    expect(r.warnings).toEqual([]);
    expect(r.checked).toBeGreaterThan(15);
  });

  test('a missing PRODUCT.md is an error; a missing DESIGN.md, IDENTITY.md or gallery a warning; a voice digest not even that', async () => {
    const repo = makeRepo({ fixture: true });
    rmSync(join(repo, 'app/PRODUCT.md'));
    rmSync(join(repo, 'site/DESIGN.md'));
    rmSync(join(repo, 'site/IDENTITY.md'));
    rmSync(join(repo, 'app/calibration'), { recursive: true });
    rmSync(join(repo, 'docs/design/audience/voice.md'));
    const r = await checkSettings({ cwd: repo });
    expect(r.errors).toEqual([`surfaces.app.records → product: ${join(repo, 'app/PRODUCT.md')} does not exist`]);
    expect(r.warnings).toEqual([
      `surfaces.web.records → design: ${join(repo, 'site/DESIGN.md')} does not exist`,
      `surfaces.web.records → identity: ${join(repo, 'site/IDENTITY.md')} does not exist`,
      `surfaces.app.records → calibration: ${join(repo, 'app/calibration')} does not exist`,
    ]);
  });

  test('product facts nobody wrote are a warning on a site, none on an app', async () => {
    const repo = makeRepo({ fixture: true });
    const file = join(repo, 'design-harness.json');
    const settings = JSON.parse(readFileSync(file, 'utf8'));
    delete settings.surfaces.web.recordPaths.facts;
    delete settings.surfaces.app.recordPaths.facts;
    writeFileSync(file, JSON.stringify(settings));
    const r = await checkSettings({ cwd: repo });
    expect(r.errors).toEqual([]);
    expect(r.warnings).toEqual([`surfaces.web.records → facts: ${join(repo, 'site/product-facts.md')} does not exist`]);
  });

  test('a surface whose CLAUDE.md lacks its everyday section is a warning', async () => {
    const repo = makeRepo({ fixture: true });
    rmSync(join(repo, 'app/CLAUDE.md'));
    const site = readFileSync(join(repo, 'site/CLAUDE.md'), 'utf8');
    writeFileSync(join(repo, 'site/CLAUDE.md'), site.replace('<!-- design-harness:everyday end web -->\n', ''));
    const r = await checkSettings({ cwd: repo });
    expect(r.errors).toEqual([]);
    expect(r.warnings).toEqual([
      `surfaces.web.root → CLAUDE.md: ${join(repo, 'site/CLAUDE.md')} holds the everyday section of web without one of its two marker lines`,
      `surfaces.app.root → CLAUDE.md: ${join(repo, 'app/CLAUDE.md')} has no everyday section of app`,
    ]);
  });

  test("a section another version of the plugin wrote is a warning", async () => {
    const repo = makeRepo({ fixture: true });
    const path = join(repo, 'app/CLAUDE.md');
    writeFileSync(path, readFileSync(path, 'utf8').replace(/written by design-harness \(text [0-9a-f]{8}\)/, 'written by /design-harness:init'));
    const r = await checkSettings({ cwd: repo });
    expect(r.warnings).toEqual([`surfaces.app.root → CLAUDE.md: ${path} holds the everyday section of app as another version of the plugin wrote it`]);
  });

  test('a recorded path that is gone is an error: the file is stale', async () => {
    const repo = makeRepo({ fixture: true });
    rmSync(join(repo, 'docs/design/site-calibration'), { recursive: true });
    rmSync(join(repo, 'app'), { recursive: true });
    const r = await checkSettings({ cwd: repo });
    expect(r.errors).toEqual(
      expect.arrayContaining([
        `surfaces.web.recordPaths.calibration: ${join(repo, 'docs/design/site-calibration')} does not exist`,
        `surfaces.app.root: ${join(repo, 'app')} does not exist`,
        `surfaces.app.records: ${join(repo, 'app')} does not exist`,
      ]),
    );
  });

  test('a file where a directory belongs is an error', async () => {
    const repo = repoWith((p) => {
      p.surfaces.web.recordPaths.calibration = 'site/PRODUCT.md';
    });
    const r = await checkSettings({ cwd: repo });
    expect(r.errors).toEqual([`surfaces.web.recordPaths.calibration: ${join(repo, 'site/PRODUCT.md')} is a file, expected a directory`]);
  });

  test('schema errors and a version-1 file are reported without checking paths', async () => {
    const repo = repoWith((p) => {
      p.surfaces.web.kind = 'marketing-site';
    });
    const r = await checkSettings({ cwd: repo });
    expect(r.errors).toEqual(['surfaces.web.kind: must be one of "site", "ui", "readme", got "marketing-site"']);
    writeFileSync(join(repo, 'design-harness.json'), JSON.stringify({ language: 'en' }));
    expect((await checkSettings({ cwd: repo })).errors).toEqual([expect.stringMatching(/^version: is a version-1 settings file .*write it again as docs\/settings\.md/)]);
  });

  test('a missing settings file throws naming the file', async () => {
    const repo = makeRepo();
    await expect(checkSettings({ cwd: repo })).rejects.toThrow(join(repo, 'design-harness.json'));
  });

  test('the file is read from the worktree, not the main tree', async () => {
    const repo = makeRepo({ fixture: true });
    const wt = addWorktree(repo, 'no-product');
    rmSync(join(wt, 'site/PRODUCT.md'));
    expect((await checkSettings({ cwd: repo })).errors).toEqual([]);
    expect((await checkSettings({ cwd: wt })).errors).toEqual([`surfaces.web.records → product: ${join(wt, 'site/PRODUCT.md')} does not exist`]);
  });
});

describe('settingsStatus', () => {
  test('none, old, invalid, stale, records and ok', async () => {
    const repo = makeRepo();
    expect(await settingsStatus({ cwd: repo })).toMatchObject({ state: 'none' });
    writeFileSync(join(repo, 'design-harness.json'), '{"language":"en"}');
    expect(await settingsStatus({ cwd: repo })).toMatchObject({ state: 'old', detail: expect.stringMatching(/version-1 settings file/) });
    writeFileSync(join(repo, 'design-harness.json'), '{"version":2,"surfaces":{}}');
    expect(await settingsStatus({ cwd: repo })).toMatchObject({ state: 'invalid', detail: expect.stringMatching(/surfaces: needs at least 1 entry/) });
    writeFileSync(join(repo, 'design-harness.json'), 'nope');
    expect(await settingsStatus({ cwd: repo })).toMatchObject({ state: 'invalid' });
    const fx = makeRepo({ fixture: true });
    expect(await settingsStatus({ cwd: fx })).toMatchObject({ state: 'ok', detail: expect.stringMatching(/version 2, web \(site\), app \(ui\), readme \(readme\)$/) });
    rmSync(join(fx, 'app/PRODUCT.md'));
    expect(await settingsStatus({ cwd: fx })).toMatchObject({ state: 'records', detail: expect.stringMatching(/: no records for app \(no PRODUCT\.md\)$/) });
    mkdirSync(join(fx, 'elsewhere'));
    rmSync(join(fx, 'docs/product-facts.md'));
    expect(await settingsStatus({ cwd: fx })).toMatchObject({ state: 'stale', detail: expect.stringMatching(/recordPaths\.facts: .* does not exist \(and 2 more\)/) });
  });
});
