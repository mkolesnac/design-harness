import { readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

import { afterAll, describe, expect, test } from 'vitest';

import { checkProfile, flatten, loadConfig, loadSchema, presetNames, substitute, validateProfile } from '../lib/config.mjs';
import { HarnessError } from '../lib/errors.mjs';
import { deref, unsupportedKeywords } from '../lib/schemaCheck.mjs';
import { addWorktree, cleanup, FIXTURE_PROFILE, makeRepo, PLUGIN_ROOT } from './helpers.mjs';

afterAll(cleanup);

const fixture = () => JSON.parse(readFileSync(join(FIXTURE_PROFILE, 'design-harness.json'), 'utf8'));

/** A fixture repository whose profile is `edit(profile)` (edited in place). */
function repoWith(edit) {
  const repo = makeRepo({ fixture: true });
  const profile = fixture();
  edit(profile);
  writeFileSync(join(repo, 'design-harness.json'), JSON.stringify(profile, null, 2));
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

describe('the schema and the fixture profile', () => {
  test('the schema uses only keywords the checker understands', () => {
    expect(unsupportedKeywords(loadSchema())).toEqual([]);
  });

  test('the fixture profile is valid', () => {
    expect(validateProfile(fixture())).toEqual([]);
  });

  test('the fixture profile sets every key the schema knows (each surface key in at least one surface)', () => {
    const schema = loadSchema();
    const missing = [];
    const walk = (schemaNode, values, path) => {
      const s = deref(schemaNode, schema);
      const objectBranch = s.anyOf ? s.anyOf.map((b) => deref(b, schema)).find((b) => b.properties) : s;
      if (!objectBranch?.properties) return;
      for (const [key, child] of Object.entries(objectBranch.properties)) {
        if (key === '$schema') continue;
        const present = values.filter((v) => v && typeof v === 'object' && key in v);
        if (present.length === 0) missing.push(`${path}${key}`);
        else walk(child, present.map((v) => v[key]), `${path}${key}.`);
      }
      if (objectBranch.additionalProperties && typeof objectBranch.additionalProperties === 'object') {
        const entries = values.flatMap((v) => Object.entries(v).filter(([k]) => !(k in objectBranch.properties)).map(([, x]) => x));
        if (entries.length) walk(objectBranch.additionalProperties, entries, `${path}*.`);
      }
    };
    walk(schema, [fixture()], '');
    const surfaces = Object.values(fixture().surfaces);
    walk(schema.$defs.surface, surfaces, 'surfaces.*.');
    expect(missing).toEqual([]);
    // Every optional key is given a real value somewhere, not only null.
    expect(surfaces.some((s) => s.records.siteRules)).toBe(true);
    expect(surfaces.some((s) => s.devServer.urlCommand)).toBe(true);
    expect(surfaces.some((s) => s.walks)).toBe(true);
    expect(surfaces.some((s) => s.login)).toBe(true);
    expect(fixture().copy.modes.text).not.toBeNull();
    expect(fixture().pictures.appCapture).not.toBeNull();
  });

  test('the fixture product is English', () => {
    expect(fixture().language).toBe('en');
  });
});

describe('loadConfig', () => {
  test('a missing profile fails naming the file it looked for', async () => {
    const repo = makeRepo();
    const err = await loadError({ cwd: repo });
    expect(err).toBeInstanceOf(HarnessError);
    expect(err.message).toContain(join(repo, 'design-harness.json'));
    expect(err.message).toMatch(/does not exist/);
  });

  test('a profile that is not JSON fails naming the file', async () => {
    const repo = makeRepo();
    writeFileSync(join(repo, 'design-harness.json'), '{ "language": "en", }');
    const err = await loadError({ cwd: repo });
    expect(err.message).toContain('is not valid JSON');
  });

  test('an unknown key, a missing key and a wrong type are each named by path', async () => {
    const repo = repoWith((p) => {
      p.surfaces.web.bogus = true;
      delete p.surfaces.web.devServer.start;
      p.copy.maxRequests = 'many';
    });
    const err = await loadError({ cwd: repo });
    expect(err).toBeInstanceOf(HarnessError);
    expect(err.message).toMatch(/incomplete or invalid \(3 problems\)/);
    expect(err.details).toEqual(
      expect.arrayContaining([
        expect.stringMatching(/^surfaces\.web\.bogus: unknown key/),
        'surfaces.web.devServer.start: required key missing',
        'copy.maxRequests: expected integer, got string',
      ]),
    );
  });

  test('a top-level key missing is named', async () => {
    const repo = repoWith((p) => delete p.copy);
    const err = await loadError({ cwd: repo });
    expect(err.details).toEqual(['copy: required key missing']);
  });

  test('an unknown language or framework preset is named with the known ones', async () => {
    const repo = repoWith((p) => {
      p.language = 'xx';
      p.surfaces.web.framework = 'vue';
    });
    const err = await loadError({ cwd: repo });
    expect(err.details).toEqual([
      'language: no language preset "xx" (known: cs, en)',
      'surfaces.web.framework: no framework preset "vue" (known: astro, none)',
    ]);
  });

  test('the stamp pattern must compile and carry a date group; contextFrom must name a text key', async () => {
    const repo = repoWith((p) => {
      p.product.facts.stampPattern = 'Verified (';
      p.copy.modes.site.contextFrom = 'product.missing';
    });
    const err = await loadError({ cwd: repo });
    expect(err.details).toEqual([
      expect.stringMatching(/^product\.facts\.stampPattern: is not a valid regular expression/),
      'copy.modes.site.contextFrom: "product.missing" does not name a text key of the profile',
    ]);
  });

  test('every record path is made absolute against the project root', async () => {
    const repo = makeRepo({ fixture: true });
    const { config } = await loadConfig({ cwd: join(repo, 'site') });
    expect(config.projectRoot).toBe(repo);
    expect(config.product.factsFile).toBe(join(repo, 'docs/product-facts.md'));
    expect(config.product.facts.codePaths).toEqual([join(repo, 'app/src')]);
    expect(config.audience.voiceFile).toBe(join(repo, 'docs/design/audience/voice.md'));
    expect(config.copy.modes.text.rulesFile).toBe(join(repo, 'docs/support-replies.md'));
    expect(config.surfaces.web.records).toEqual({
      product: join(repo, 'site/PRODUCT.md'),
      design: join(repo, 'site/DESIGN.md'),
      identity: join(repo, 'site/IDENTITY.md'),
      instructions: join(repo, 'site/CLAUDE.md'),
      siteRules: join(repo, 'site/site-rules.md'),
    });
    expect(config.surfaces.web.walks).toBe(join(repo, 'site/walks.mjs'));
    expect(config.surfaces.web.inboundSources).toEqual([join(repo, 'docs/help-center')]);
    expect(config.surfaces.app.login).toBe(join(repo, 'app/login.mjs'));
    expect(config.surfaces.web.srcGlob).toBe('site/src/**');
    expect(config.stateDir).toBe(join(repo, '.design-harness'));
    expect(config.tree).toBe('main');
  });

  test('from a worktree, paths resolve in the worktree and project state in the main tree', async () => {
    const repo = makeRepo({ fixture: true });
    const wt = addWorktree(repo, 'hero-rework');
    const { config } = await loadConfig({ cwd: join(wt, 'site', 'src') });
    expect(config.projectRoot).toBe(wt);
    expect(config.profilePath).toBe(join(wt, 'design-harness.json'));
    expect(config.mainTree).toBe(repo);
    expect(config.stateDir).toBe(join(repo, '.design-harness'));
    expect(config.tree).toBe('hero-rework');
    expect(config.surfaces.web.records.product).toBe(join(wt, 'site/PRODUCT.md'));
    expect(config.surfaces.web.devServer.env).toEqual({ WORDBILL_TREE: 'hero-rework' });
    // urlCommand runs in place of url, with {tree} substituted; the fixture's command
    // prints the URL only where a server answers there, and otherwise fails saying so.
    expect(config.surfaces.app.devServer.urlCommand).toBe('node scripts/dev-url.mjs hero-rework');
    expect(config.surfaces.app.devServer.urlFrom).toBe('urlCommand');
    const app = config.surfaces.app.devServer;
    if (app.url === null) expect(app.urlError).toMatch(/no server answers at http:\/\/hero-rework\.app\.localhost:5173/);
    else expect(app.url).toBe('http://hero-rework.app.localhost:5173');
  });

  test('presets are merged: the language preset at the top, each surface its framework preset', async () => {
    const repo = makeRepo({ fixture: true });
    const { config } = await loadConfig({ cwd: repo });
    expect(config.languagePreset).toMatchObject({ code: 'en', glyphSubset: 'latin' });
    expect(config.surfaces.web.frameworkPreset).toMatchObject({
      name: 'astro',
      devToolbarCss: 'astro-dev-toolbar{display:none!important}',
      islandTag: 'astro-island',
    });
    expect(config.surfaces.web.frameworkPreset.devOnlyStrips.length).toBeGreaterThan(0);
    expect(config.surfaces.web.frameworkPreset.notes).toEqual(expect.arrayContaining([expect.stringMatching(/^A locked palette/)]));
    expect(config.surfaces.app.frameworkPreset).toEqual({ name: 'none', devToolbarCss: '', devOnlyStrips: [], islandTag: null, notes: [] });
  });

  test('a profile in another language gets that preset', async () => {
    const repo = repoWith((p) => {
      p.language = 'cs';
    });
    const { config } = await loadConfig({ cwd: repo });
    expect(config.languagePreset.code).toBe('cs');
    expect(config.languagePreset.glyphSubset).toBe('latin-ext');
  });

  test('omitted optional keys take their defaults', async () => {
    const repo = repoWith((p) => {
      delete p.hooks;
      delete p.pictures;
      delete p.audience.voiceFile;
      delete p.audience.voiceMaxAgeMonths;
      delete p.copy.maxRequests;
      delete p.craftBar.minCrops;
      delete p.calibration.verdictFolders;
      delete p.product.facts.countsCommand;
      delete p.surfaces.web.records.siteRules;
      delete p.surfaces.web.devServer.urlCommand;
      delete p.surfaces.web.devServer.env;
      delete p.surfaces.web.viewports.owner;
      delete p.surfaces.web.walks;
    });
    const { config } = await loadConfig({ cwd: repo, surface: 'web' });
    expect(config.hooks).toEqual({ isolation: 'worktree', landing: null, learnings: null, plan: null, factsRefresh: null, voiceRefresh: null, settle: null });
    expect(config.pictures).toEqual({ appCapture: null });
    expect(config.audience.voiceFile).toBeNull();
    expect(config.audience.voiceMaxAgeMonths).toBe(2);
    expect(config.copy.maxRequests).toBe(150);
    expect(config.craftBar.minCrops).toBe(6);
    expect(config.calibration.verdictFolders).toHaveLength(8);
    expect(config.product.facts.countsCommand).toBeNull();
    expect(config.surfaces.web.records.siteRules).toBeNull();
    expect(config.surfaces.web.devServer).toMatchObject({ urlCommand: null, env: {}, urlFrom: 'url' });
    expect(config.surfaces.web.viewports.owner).toEqual([]);
    expect(config.surfaces.web.walks).toBeNull();
  });

  test('--surface keeps one surface; an unknown one is named with the known ones', async () => {
    const repo = makeRepo({ fixture: true });
    const { config } = await loadConfig({ cwd: repo, surface: 'web' });
    expect(Object.keys(config.surfaces)).toEqual(['web']);
    expect(config.surface).toBe('web');
    const err = await loadError({ cwd: repo, surface: 'blog' });
    expect(err.message).toMatch(/surfaces\.blog: no such surface .* \(it has: web, app\)/);
  });

  test('{port} is substituted when a port is given, picked with "auto", and kept otherwise', async () => {
    const repo = makeRepo({ fixture: true });
    const kept = (await loadConfig({ cwd: repo, surface: 'web' })).config;
    expect(kept.surfaces.web.devServer.start).toBe('npm --prefix site run dev -- --port {port}');
    expect(kept.port).toBeNull();
    const given = (await loadConfig({ cwd: repo, surface: 'web', port: '4321' })).config;
    expect(given.surfaces.web.devServer.start).toBe('npm --prefix site run dev -- --port 4321');
    expect(given.surfaces.web.devServer.url).toBe('http://localhost:4321');
    const auto = (await loadConfig({ cwd: repo, surface: 'web', port: 'auto' })).config;
    expect(auto.port).toBeGreaterThan(0);
    expect(auto.surfaces.web.devServer.url).toBe(`http://localhost:${auto.port}`);
    const err = await loadError({ cwd: repo, port: 'eighty' });
    expect(err.exitCode).toBe(2);
  });

  test('a failing urlCommand leaves url null with the reason, and warns', async () => {
    const repo = repoWith((p) => {
      p.surfaces.web.devServer.urlCommand = 'echo "no server running" >&2; exit 3';
    });
    const { config, warnings } = await loadConfig({ cwd: repo, surface: 'web' });
    expect(config.surfaces.web.devServer.url).toBeNull();
    expect(config.surfaces.web.devServer.urlError).toBe('devServer.urlCommand exited 3: no server running');
    expect(warnings).toEqual(['surfaces.web.devServer.url: devServer.urlCommand exited 3: no server running']);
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

describe('checkProfile', () => {
  test('the fixture passes with no warnings', async () => {
    const repo = makeRepo({ fixture: true });
    const r = await checkProfile({ cwd: repo });
    expect(r.errors).toEqual([]);
    expect(r.warnings).toEqual([]);
    expect(r.checked).toBeGreaterThan(20);
  });

  test('a missing required record is an error naming its key; a missing DESIGN.md only a warning', async () => {
    const repo = makeRepo({ fixture: true });
    rmSync(join(repo, 'site/IDENTITY.md'));
    rmSync(join(repo, 'site/DESIGN.md'));
    rmSync(join(repo, 'docs/design/site-calibration/anchors'), { recursive: true });
    const r = await checkProfile({ cwd: repo });
    expect(r.errors).toEqual([`surfaces.web.records.identity: ${join(repo, 'site/IDENTITY.md')} does not exist`]);
    expect(r.warnings).toEqual([
      `calibration.verdictFolders (anchors): ${join(repo, 'docs/design/site-calibration/anchors')} does not exist`,
      `surfaces.web.records.design: ${join(repo, 'site/DESIGN.md')} does not exist`,
    ]);
  });

  test('a file where a directory belongs is an error', async () => {
    const repo = repoWith((p) => {
      p.surfaces.web.pagesDir = 'site/PRODUCT.md';
    });
    const r = await checkProfile({ cwd: repo });
    expect(r.errors).toEqual([`surfaces.web.pagesDir: ${join(repo, 'site/PRODUCT.md')} is a file, expected a directory`]);
  });

  test('schema errors are reported without checking files', async () => {
    const repo = repoWith((p) => {
      p.surfaces.web.canvasHex = 'white';
    });
    const r = await checkProfile({ cwd: repo });
    expect(r.errors).toEqual(['surfaces.web.canvasHex: "white" does not match ^#[0-9a-fA-F]{6}$']);
  });

  test('a missing profile throws naming the file', async () => {
    const repo = makeRepo();
    await expect(checkProfile({ cwd: repo })).rejects.toThrow(join(repo, 'design-harness.json'));
  });

  test('the profile is read from the worktree, not the main tree', async () => {
    const repo = makeRepo({ fixture: true });
    const wt = addWorktree(repo, 'no-identity');
    rmSync(join(wt, 'site/IDENTITY.md'));
    expect((await checkProfile({ cwd: repo })).errors).toEqual([]);
    expect((await checkProfile({ cwd: wt })).errors).toEqual([`surfaces.web.records.identity: ${join(wt, 'site/IDENTITY.md')} does not exist`]);
  });
});
