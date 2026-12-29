import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

import { afterAll, describe, expect, test } from 'vitest';

import { cleanup, makeRepo, tempDir } from '../../tests/helpers.mjs';
import { HarnessError, UsageError } from '../errors.mjs';
import { devStripForSurface } from './devStrip.mjs';
import { savedSignIn } from './signIn.mjs';
import { canvasHex, defaultViewports, judgingViewport, resolveSurface, surfaceBase, takeSurfaceOption, withSurfaceBase } from './surface.mjs';

afterAll(cleanup);

describe('takeSurfaceOption', () => {
  test('takes --surface NAME or --surface=NAME out of the arguments and keeps the rest in order', () => {
    expect(takeSurfaceOption(['a', '--surface', 'app', '--x', 'y'])).toEqual({ surface: 'app', rest: ['a', '--x', 'y'] });
    expect(takeSurfaceOption(['--surface=app', 'b'])).toEqual({ surface: 'app', rest: ['b'] });
    expect(takeSurfaceOption(['--site', 'site-2', '--site-map'])).toEqual({ surface: { site: 'site-2' }, rest: ['--site-map'] });
    expect(takeSurfaceOption(['a'])).toEqual({ surface: undefined, rest: ['a'] });
  });

  test('refuses a missing value and a second surface', () => {
    expect(() => takeSurfaceOption(['--surface'])).toThrow(UsageError);
    expect(() => takeSurfaceOption(['--surface', '--pages', '/'])).toThrow(/needs the name/);
    expect(() => takeSurfaceOption(['--surface', 'a', '--surface=b'])).toThrow(/a tool runs for one/);
    expect(() => takeSurfaceOption(['--site'])).toThrow(/needs a website's folder/);
    expect(() => takeSurfaceOption(['--surface', 'a', '--site', 'b'])).toThrow(/a tool runs for one/);
  });
});

describe('the surface URL as --base', () => {
  const withUrl = (repo, url) => {
    const file = join(repo, 'design-harness.json');
    const settings = JSON.parse(readFileSync(file, 'utf8'));
    settings.surfaces.app = { ...settings.surfaces.app, url, urlCommand: null };
    writeFileSync(file, JSON.stringify(settings));
  };

  test("--base is the surface's resolved URL where the run names none, and the run's own where it does", async () => {
    const repo = makeRepo({ fixture: true });
    withUrl(repo, 'http://localhost:4455/');
    const found = await resolveSurface({ cwd: repo });
    expect(await surfaceBase(found, undefined, { cwd: repo })).toBe('http://localhost:4455');
    expect(await surfaceBase(found, 'http://localhost:1', { cwd: repo })).toBe('http://localhost:1');
    expect(await withSurfaceBase(found, ['--out', '/o'], { cwd: repo })).toEqual(['--base', 'http://localhost:4455', '--out', '/o']);
    const own = ['--out', '/o', '--base', 'http://localhost:1'];
    expect(await withSurfaceBase(found, own, { cwd: repo })).toBe(own);
  });

  test('without a surface the arguments are left as they are', async () => {
    expect(await withSurfaceBase(null, ['--out', '/o'])).toEqual(['--out', '/o']);
  });

  test("a surface whose URL needs the run's port says to give --base", async () => {
    const repo = makeRepo({ fixture: true });
    const found = await resolveSurface({ cwd: repo });
    await expect(withSurfaceBase(found, ['--out', '/o'], { cwd: repo })).rejects.toThrow(/give --base <the URL/);
  });
});

describe('resolveSurface', () => {
  test('outside a git repository, and in one without a settings file, there is no surface', async () => {
    expect(await resolveSurface({ cwd: tempDir() })).toBeNull();
    expect(await resolveSurface({ cwd: makeRepo() })).toBeNull();
  });

  test('--surface without a settings file is an error naming what is missing', async () => {
    await expect(resolveSurface({ cwd: tempDir(), surface: 'app' })).rejects.toThrow(/not inside a git repository/);
    await expect(resolveSurface({ cwd: makeRepo(), surface: 'app' })).rejects.toThrow(/no settings file to read it from \(.*design-harness\.json does not exist; write it as docs\/settings\.md → „Writing the settings" says\)/);
  });

  test('the first surface by default, a named one on request, from any folder of the project', async () => {
    const repo = makeRepo({ fixture: true });
    const deep = join(repo, 'app', 'src');
    const first = await resolveSurface({ cwd: deep });
    expect(first.name).toBe('app');
    expect(first.surface.signIn).toBe('/login');
    expect(first.surface.records.product).toBe(join(repo, 'app', 'PRODUCT.md'));
    expect((await resolveSurface({ cwd: repo, surface: 'readme' })).surface.kind).toBe('readme');
    await expect(resolveSurface({ cwd: repo, surface: 'docs' })).rejects.toThrow(/no such surface .* \(it has: app, readme\)/);
  });

  test("--site is a website's folder, read from the folder itself, with or without a settings file", async () => {
    for (const repo of [makeRepo({ fixture: true }), makeRepo()]) {
      mkdirSync(join(repo, 'site-2', 'src', 'pages'), { recursive: true });
      writeFileSync(join(repo, 'site-2', 'package.json'), '{"dependencies":{"astro":"^5"}}');
      const found = await resolveSurface({ cwd: repo, surface: { site: 'site-2' } });
      expect(found.surface).toMatchObject({ kind: 'site', root: join(repo, 'site-2'), framework: 'astro', srcGlob: 'site-2/src/**' });
      expect(defaultViewports(found, ['1x1'])).toEqual(['1366x768', '390x844']);
      expect(devStripForSurface(found.surface).hideCss).toContain('astro-dev-toolbar');
      expect(savedSignIn(found, { base: 'http://localhost:1' })).toBeNull();
      expect(await surfaceBase(found, 'http://localhost:1', { cwd: repo })).toBe('http://localhost:1');
      await expect(surfaceBase(found, undefined, { cwd: repo })).rejects.toThrow(/--site site-2: give --base/);
    }
    await expect(resolveSurface({ cwd: makeRepo(), surface: { site: 'gone' } })).rejects.toThrow(/--site gone: .* is not a folder/);
  });

  test('a version-1 or invalid settings file is an error, never a silent default', async () => {
    const repo = makeRepo();
    writeFileSync(join(repo, 'design-harness.json'), '{"language":"en"}');
    await expect(resolveSurface({ cwd: repo })).rejects.toThrow(HarnessError);
    await expect(resolveSurface({ cwd: repo })).rejects.toThrow(/write it again as docs\/settings\.md/);
    writeFileSync(join(repo, 'design-harness.json'), '{"version":2,"surfaces":{"app":{}}}');
    await expect(resolveSurface({ cwd: repo })).rejects.toThrow(/incomplete or invalid/);
  });

  test("the defaults a tool takes: the surface's viewports (the plugin's, by kind) and canvas colour (DESIGN.md's), or the tool's own", async () => {
    const repo = makeRepo({ fixture: true });
    mkdirSync(join(repo, 'x'), { recursive: true });
    const app = await resolveSurface({ cwd: repo });
    expect(defaultViewports(app, ['1x1'])).toEqual(['1440x900', '390x844']);
    expect(judgingViewport(app, 'none')).toBe('1440x900');
    expect(canvasHex(app, '#000000')).toBe('#ffffff');
    expect(defaultViewports(null, ['1366x768'])).toEqual(['1366x768']);
    expect(judgingViewport(null, '1366x768')).toBe('1366x768');
    expect(canvasHex(null, '#ffffff')).toBe('#ffffff');
  });
});
