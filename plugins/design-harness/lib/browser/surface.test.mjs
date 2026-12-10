import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

import { afterAll, describe, expect, test } from 'vitest';

import { cleanup, makeRepo, tempDir } from '../../tests/helpers.mjs';
import { HarnessError, UsageError } from '../errors.mjs';
import { canvasHex, defaultViewports, judgingViewport, resolveSurface, surfaceBase, takeSurfaceOption, withSurfaceBase } from './surface.mjs';

afterAll(cleanup);

describe('takeSurfaceOption', () => {
  test('takes --surface NAME or --surface=NAME out of the arguments and keeps the rest in order', () => {
    expect(takeSurfaceOption(['a', '--surface', 'app', '--x', 'y'])).toEqual({ surface: 'app', rest: ['a', '--x', 'y'] });
    expect(takeSurfaceOption(['--surface=web', 'b'])).toEqual({ surface: 'web', rest: ['b'] });
    expect(takeSurfaceOption(['a'])).toEqual({ surface: undefined, rest: ['a'] });
  });

  test('refuses a missing value and a second --surface', () => {
    expect(() => takeSurfaceOption(['--surface'])).toThrow(UsageError);
    expect(() => takeSurfaceOption(['--surface', '--pages', '/'])).toThrow(/needs the name/);
    expect(() => takeSurfaceOption(['--surface', 'a', '--surface=b'])).toThrow(/twice/);
  });
});

describe('the surface URL as --base', () => {
  const withUrl = (repo, url) => {
    const file = join(repo, 'design-harness.json');
    const settings = JSON.parse(readFileSync(file, 'utf8'));
    settings.surfaces.web.url = url;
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
    await expect(resolveSurface({ cwd: tempDir(), surface: 'web' })).rejects.toThrow(/not inside a git repository/);
    await expect(resolveSurface({ cwd: makeRepo(), surface: 'web' })).rejects.toThrow(/no settings file to read it from \(.*design-harness\.json does not exist; write it as docs\/settings\.md → „Writing the settings" says\)/);
  });

  test('the first surface by default, a named one on request, from any folder of the project', async () => {
    const repo = makeRepo({ fixture: true });
    const deep = join(repo, 'site', 'src');
    const first = await resolveSurface({ cwd: deep });
    expect(first.name).toBe('web');
    expect(first.surface.frameworkPreset.name).toBe('astro');
    expect(first.surface.records.product).toBe(join(repo, 'site', 'PRODUCT.md'));
    const app = await resolveSurface({ cwd: repo, surface: 'app' });
    expect(app.name).toBe('app');
    expect(app.surface.signIn).toBe('/login');
    await expect(resolveSurface({ cwd: repo, surface: 'docs' })).rejects.toThrow(/no such surface .* \(it has: web, app, readme\)/);
  });

  test('a version-1 or invalid settings file is an error, never a silent default', async () => {
    const repo = makeRepo();
    writeFileSync(join(repo, 'design-harness.json'), '{"language":"en"}');
    await expect(resolveSurface({ cwd: repo })).rejects.toThrow(HarnessError);
    await expect(resolveSurface({ cwd: repo })).rejects.toThrow(/write it again as docs\/settings\.md/);
    writeFileSync(join(repo, 'design-harness.json'), '{"version":2,"surfaces":{"web":{}}}');
    await expect(resolveSurface({ cwd: repo })).rejects.toThrow(/incomplete or invalid/);
  });

  test("the defaults a tool takes: the surface's viewports (the plugin's, by kind) and canvas colour (DESIGN.md's), or the tool's own", async () => {
    const repo = makeRepo({ fixture: true });
    mkdirSync(join(repo, 'x'), { recursive: true });
    const web = await resolveSurface({ cwd: repo });
    expect(defaultViewports(web, ['1x1'])).toEqual(['1366x768', '390x844']);
    expect(judgingViewport(web, 'none')).toBe('1366x768');
    expect(canvasHex(web, '#ffffff')).toBe('#fbfaf7');
    expect(defaultViewports(null, ['1366x768'])).toEqual(['1366x768']);
    expect(judgingViewport(null, '1366x768')).toBe('1366x768');
    expect(canvasHex(null, '#ffffff')).toBe('#ffffff');
  });
});
