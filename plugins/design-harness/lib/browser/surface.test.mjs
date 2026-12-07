import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

import { afterAll, describe, expect, test } from 'vitest';

import { cleanup, makeRepo, tempDir } from '../../tests/helpers.mjs';
import { HarnessError, UsageError } from '../errors.mjs';
import { canvasHex, defaultViewports, judgingViewport, resolveSurface, takeSurfaceOption } from './surface.mjs';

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

describe('resolveSurface', () => {
  test('outside a git repository, and in one without a profile, there is no surface', async () => {
    expect(await resolveSurface({ cwd: tempDir() })).toBeNull();
    expect(await resolveSurface({ cwd: makeRepo() })).toBeNull();
  });

  test('--surface without a profile is an error naming what is missing', async () => {
    await expect(resolveSurface({ cwd: tempDir(), surface: 'web' })).rejects.toThrow(/not inside a git repository/);
    await expect(resolveSurface({ cwd: makeRepo(), surface: 'web' })).rejects.toThrow(/design-harness\.json does not exist/);
  });

  test('the first surface by default, a named one on request, from any folder of the project', async () => {
    const repo = makeRepo({ fixture: true });
    const deep = join(repo, 'site', 'src');
    const first = await resolveSurface({ cwd: deep });
    expect(first.name).toBe('web');
    expect(first.surface.frameworkPreset.name).toBe('astro');
    expect(first.surface.walks).toBe(join(repo, 'site', 'walks.mjs'));
    const app = await resolveSurface({ cwd: repo, surface: 'app' });
    expect(app.name).toBe('app');
    expect(app.surface.login).toBe(join(repo, 'app', 'login.mjs'));
    await expect(resolveSurface({ cwd: repo, surface: 'docs' })).rejects.toThrow(/no such surface .* \(it has: web, app\)/);
  });

  test('an invalid profile is an error, never a silent default', async () => {
    const repo = makeRepo();
    writeFileSync(join(repo, 'design-harness.json'), '{"language":"en"}');
    await expect(resolveSurface({ cwd: repo })).rejects.toThrow(HarnessError);
  });

  test("the defaults a tool takes: the surface's viewports and canvas colour, or the tool's own", async () => {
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
