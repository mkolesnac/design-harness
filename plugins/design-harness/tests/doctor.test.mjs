import { describe, expect, test } from 'vitest';

import { defaultProbe, formatDoctor, runDoctor } from '../lib/doctor.mjs';
import { PLUGIN_ROOT } from './helpers.mjs';

const ALL = ['git', 'playwright-cli', 'claude', 'ffmpeg', 'python3', 'jq'];

/** A probe for a machine with `onPath` installed, claude signed in or not, and the plugin's packages loading. */
function fakeProbe({ onPath = ALL, signedIn = true, packages = true, launcher = true, engine = true, files = {} } = {}) {
  return {
    which: (name) => (onPath.includes(name) ? `/usr/local/bin/${name}` : null),
    run: (cmd, args) => {
      if (cmd.endsWith('/claude')) return { status: 0, stdout: JSON.stringify({ loggedIn: signedIn, authMethod: 'claude.ai', email: 'secret@example.com' }), stderr: '' };
      if (cmd.endsWith('/impeccable')) {
        return engine ? { status: 0, stdout: 'impeccable-engine 0.1.18\n', stderr: '' } : { status: 1, stdout: '', stderr: 'engine not cached\n' };
      }
      return { status: 0, stdout: `${cmd.split('/').pop()} 1.0\n`, stderr: '' };
    },
    loadFromPlugin: async (_root, pkg) => (packages ? { ok: true, version: '9.9.9' } : { ok: false, error: `${pkg} not installed` }),
    exists: (p) => (p.endsWith('/scripts/impeccable') ? launcher : p in files),
    readFile: (p) => files[p],
  };
}

const byName = (checks) => Object.fromEntries(checks.map((c) => [c.name, c]));

describe('doctor', () => {
  test('a complete machine: every check ok, exit 0', async () => {
    const checks = await runDoctor({ pluginRoot: '/p', env: { OPENAI_API_KEY: 'sk-x', FAL_KEY: 'k' }, home: '/h', nodeVersion: '24.1.0', probe: fakeProbe() });
    expect(checks.map((c) => c.name)).toEqual([
      'node', 'git', 'playwright-cli', 'claude', 'ffmpeg', 'python3', 'jq', 'sharp', '@resvg/resvg-js', 'impeccable', 'OPENAI_API_KEY', 'fal key',
    ]);
    expect(checks.filter((c) => c.name !== 'jq').every((c) => c.status === 'ok')).toBe(true);
    expect(byName(checks).jq).toMatchObject({ status: 'info' });
    const { lines, exitCode } = formatDoctor(checks);
    expect(exitCode).toBe(0);
    expect(lines.at(-1)).toBe('doctor: 11 ok, 0 degraded, 0 missing');
    expect(lines.join('\n')).not.toContain('secret@example.com');
    expect(lines.join('\n')).not.toContain('sk-x');
  });

  test('no ffmpeg and no image keys: degraded, each line saying what is lost, exit 0', async () => {
    const checks = await runDoctor({ pluginRoot: '/p', env: {}, home: '/h', nodeVersion: '24.1.0', probe: fakeProbe({ onPath: ALL.filter((n) => n !== 'ffmpeg') }) });
    const c = byName(checks);
    expect(c.ffmpeg).toMatchObject({ status: 'degraded', detail: 'not on PATH' });
    expect(c.ffmpeg.without).toMatch(/animate/);
    expect(c.OPENAI_API_KEY.status).toBe('degraded');
    expect(c.OPENAI_API_KEY.without).toMatch(/HTML sketches/);
    expect(c['fal key'].status).toBe('degraded');
    expect(formatDoctor(checks).exitCode).toBe(0);
  });

  test('the fal key file counts when FAL_KEY is unset', async () => {
    const checks = await runDoctor({ pluginRoot: '/p', env: {}, home: '/h', nodeVersion: '24.1.0', probe: fakeProbe({ files: { '/h/.config/fal/key': 'k\n' } }) });
    expect(byName(checks)['fal key']).toMatchObject({ status: 'ok', detail: 'key file /h/.config/fal/key' });
  });

  test('old Node, no playwright-cli, claude signed out, packages missing: missing, exit 1', async () => {
    const checks = await runDoctor({
      pluginRoot: '/p',
      env: {},
      home: '/h',
      nodeVersion: '22.3.0',
      probe: fakeProbe({ onPath: ALL.filter((n) => n !== 'playwright-cli'), signedIn: false, packages: false }),
    });
    const c = byName(checks);
    expect(c.node.status).toBe('missing');
    expect(c['playwright-cli'].status).toBe('missing');
    expect(c.claude).toMatchObject({ status: 'missing' });
    expect(c.claude.detail).toMatch(/claude auth login/);
    expect(c.sharp.detail).toMatch(/npm ci/);
    expect(formatDoctor(checks).exitCode).toBe(1);
  });

  test('the Impeccable launcher absent is missing; present without its engine is degraded', async () => {
    const absent = byName(await runDoctor({ pluginRoot: '/p', env: {}, home: '/h', probe: fakeProbe({ launcher: false }) }));
    expect(absent.impeccable.status).toBe('missing');
    const noEngine = byName(await runDoctor({ pluginRoot: '/p', env: {}, home: '/h', probe: fakeProbe({ engine: false }) }));
    expect(noEngine.impeccable.status).toBe('degraded');
    expect(noEngine.impeccable.detail).toMatch(/engine not cached/);
  });

  test('jq is information only: nothing in the plugin needs it, present or not', async () => {
    const absent = byName(await runDoctor({ pluginRoot: '/p', env: {}, home: '/h', probe: fakeProbe({ onPath: ALL.filter((n) => n !== 'jq') }) }));
    expect(absent.jq).toMatchObject({ status: 'info' });
    expect(absent.jq.detail).toMatch(/not needed by the plugin/);
    expect(absent.jq.without).toBeUndefined();
  });

  test('a profile line is information only', async () => {
    const checks = await runDoctor({ pluginRoot: '/p', env: {}, home: '/h', probe: fakeProbe(), profilePath: '/repo/design-harness.json' });
    expect(byName(checks).profile).toMatchObject({ status: 'info' });
  });

  test("sharp and resvg load from the plugin's own node_modules", async () => {
    for (const pkg of ['sharp', '@resvg/resvg-js']) {
      const r = await defaultProbe.loadFromPlugin(PLUGIN_ROOT, pkg);
      expect(r).toMatchObject({ ok: true });
    }
  });
});
