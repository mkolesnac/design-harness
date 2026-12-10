import { afterAll, describe, expect, test } from 'vitest';

import { existsSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

import { main } from '../lib/cli.mjs';
import { defaultProbe, formatDoctor, runDoctor } from '../lib/doctor.mjs';
import { cleanup, makeRepo, PLUGIN_ROOT, tempDir } from './helpers.mjs';

const ALL = ['git', 'playwright-cli', 'claude', 'gh', 'ffmpeg', 'python3', 'jq'];

/** A probe for a machine with `onPath` installed, claude signed in or not, and the plugin's packages loading. */
function fakeProbe({ onPath = ALL, signedIn = true, packages = true, launcher = true, engine = true, skillIn = ['/h'], files = {} } = {}) {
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
    exists: (p) => {
      if (p.endsWith('/scripts/impeccable')) return launcher;
      if (p.endsWith('/.claude/skills/playwright-cli/SKILL.md')) return skillIn.some((dir) => p === `${dir}/.claude/skills/playwright-cli/SKILL.md`);
      return p in files;
    },
    readFile: (p) => files[p],
  };
}

const byName = (checks) => Object.fromEntries(checks.map((c) => [c.name, c]));

afterAll(cleanup);

/** The checks by name on a complete machine, with `settings` as the project's settings state. */
const doctorWith = async (settings) => byName(await runDoctor({ pluginRoot: '/p', env: {}, home: '/h', probe: fakeProbe(), settings }));

describe('doctor', () => {
  test('a complete machine: every check ok, exit 0', async () => {
    const checks = await runDoctor({ pluginRoot: '/p', env: { OPENAI_API_KEY: 'sk-x', FAL_KEY: 'k' }, home: '/h', nodeVersion: '24.1.0', probe: fakeProbe() });
    expect(checks.map((c) => c.name)).toEqual([
      'node', 'git', 'playwright-cli', 'playwright-cli skill', 'claude', 'gh', 'ffmpeg', 'python3', 'jq', 'sharp', '@resvg/resvg-js', 'impeccable', 'OPENAI_API_KEY', 'FAL_KEY',
    ]);
    expect(checks.filter((c) => c.name !== 'jq').every((c) => c.status === 'ok')).toBe(true);
    expect(byName(checks).jq).toMatchObject({ status: 'info' });
    const { lines, exitCode } = formatDoctor(checks);
    expect(exitCode).toBe(0);
    expect(lines.at(-1)).toBe('doctor: 13 ok, 0 degraded, 0 missing');
    expect(lines.join('\n')).not.toContain('secret@example.com');
    expect(lines.join('\n')).not.toContain('sk-x');
  });

  test("the playwright-cli skill: found in the user's or the project's skills folder, else degraded with the command that installs it", async () => {
    const at = async (skillIn, projectRoot = '/proj') => byName(await runDoctor({ pluginRoot: '/p', env: {}, home: '/h', nodeVersion: '24.1.0', probe: fakeProbe({ skillIn }), projectRoot }))['playwright-cli skill'];
    expect(await at(['/h'])).toMatchObject({ status: 'ok', detail: '/h/.claude/skills/playwright-cli/SKILL.md' });
    expect(await at(['/proj'])).toMatchObject({ status: 'ok', detail: '/proj/.claude/skills/playwright-cli/SKILL.md' });
    const none = await at([]);
    expect(none.status).toBe('degraded');
    expect(none.detail).toContain('playwright-cli install --skills --global');
    expect(none.without).toMatch(/another browser tool/);
    expect(await at(['/proj'], null)).toMatchObject({ status: 'degraded' });
    const noCli = byName(await runDoctor({ pluginRoot: '/p', env: {}, home: '/h', nodeVersion: '24.1.0', probe: fakeProbe({ onPath: ALL.filter((n) => n !== 'playwright-cli') }) }));
    expect(noCli['playwright-cli skill']).toBeUndefined();
  });

  test('no ffmpeg and no image keys: degraded, each line saying what is lost, exit 0', async () => {
    const checks = await runDoctor({ pluginRoot: '/p', env: {}, home: '/h', nodeVersion: '24.1.0', probe: fakeProbe({ onPath: ALL.filter((n) => n !== 'ffmpeg') }) });
    const c = byName(checks);
    expect(c.ffmpeg).toMatchObject({ status: 'degraded', detail: 'not on PATH' });
    expect(c.ffmpeg.without).toMatch(/animate/);
    expect(c.OPENAI_API_KEY.status).toBe('degraded');
    expect(c.OPENAI_API_KEY.without).toMatch(/HTML sketches/);
    expect(c.OPENAI_API_KEY.detail).toBe('not set: paste it after `OPENAI_API_KEY=` in /h/.config/design-harness/keys.env');
    expect(c.FAL_KEY.status).toBe('degraded');
    expect(c.FAL_KEY.detail).toContain('after `FAL_KEY=` in /h/.config/design-harness/keys.env');
    expect(formatDoctor(checks).exitCode).toBe(0);
  });

  test('gh: degraded, naming the README runs, when it is not on PATH or not signed in; exit 0', async () => {
    const absent = byName(await runDoctor({ pluginRoot: '/p', env: {}, home: '/h', nodeVersion: '24.1.0', probe: fakeProbe({ onPath: ALL.filter((n) => n !== 'gh') }) }));
    expect(absent.gh).toMatchObject({ status: 'degraded', detail: 'not on PATH' });
    expect(absent.gh.without).toMatch(/README runs/);
    const probe = fakeProbe();
    const signedOut = { ...probe, run: (cmd, args) => (cmd.endsWith('/gh') ? { status: 1, stdout: '', stderr: 'not logged in' } : probe.run(cmd, args)) };
    const checks = await runDoctor({ pluginRoot: '/p', env: {}, home: '/h', nodeVersion: '24.1.0', probe: signedOut });
    expect(byName(checks).gh).toMatchObject({ status: 'degraded', detail: 'not signed in: run `gh auth login` (/usr/local/bin/gh)' });
    expect(formatDoctor(checks).exitCode).toBe(0);
  });

  test('no python3: degraded, the image log losing only its reference counts, exit 0', async () => {
    const checks = await runDoctor({ pluginRoot: '/p', env: {}, home: '/h', nodeVersion: '24.1.0', probe: fakeProbe({ onPath: ALL.filter((n) => n !== 'python3') }) });
    const c = byName(checks);
    expect(c.python3).toMatchObject({ status: 'degraded', detail: 'not on PATH' });
    expect(c.python3.without).toMatch(/reference images/);
    expect(formatDoctor(checks).exitCode).toBe(0);
  });

  test('each key says where it was found: the environment, the key file, or fal\'s own key file', async () => {
    const env = { OPENAI_API_KEY: 'sk-x', FAL_KEY: 'k' };
    const c = byName(await runDoctor({ pluginRoot: '/p', env, home: '/h', probe: fakeProbe(), keysFrom: { OPENAI_API_KEY: 'keys file', FAL_KEY: 'environment' }, keysPath: '/k/keys.env' }));
    expect(c.OPENAI_API_KEY).toMatchObject({ status: 'ok', detail: 'set in /k/keys.env' });
    expect(c.FAL_KEY).toMatchObject({ status: 'ok', detail: 'set in the environment' });
    const falFile = byName(await runDoctor({ pluginRoot: '/p', env: {}, home: '/h', nodeVersion: '24.1.0', probe: fakeProbe({ files: { '/h/.config/fal/key': 'k\n' } }) }));
    expect(falFile.FAL_KEY).toMatchObject({ status: 'ok', detail: "set in fal's key file /h/.config/fal/key" });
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

  test('the settings line: ok when version 2 holds; degraded, naming setup, when missing, version 1, invalid or stale', async () => {
    const ok = await doctorWith({ state: 'ok', path: '/r/design-harness.json', detail: '/r/design-harness.json: version 2, web (site)' });
    expect(ok.settings).toMatchObject({ status: 'ok', detail: '/r/design-harness.json: version 2, web (site)' });
    for (const state of ['none', 'old', 'invalid', 'stale']) {
      const c = await doctorWith({ state, path: '/r/design-harness.json', detail: `the ${state} detail` });
      expect(c.settings.status, state).toBe('degraded');
      expect(c.settings.detail, state).toContain(`the ${state} detail`);
      expect(c.settings.without, state).toMatch(/`\/design-harness:init` writes it/);
    }
    expect((await doctorWith({ state: 'stale', path: '/r', detail: 'x' })).settings.detail).toMatch(/^stale — /);
    const records = (await doctorWith({ state: 'records', path: '/r', detail: '/r: no records for app (no PRODUCT.md)' })).settings;
    expect(records).toMatchObject({ status: 'degraded', detail: '/r: no records for app (no PRODUCT.md)' });
    expect(records.without).toMatch(/`\/design-harness:init` writes its records/);
    expect(byName(await runDoctor({ pluginRoot: '/p', env: {}, home: '/h', probe: fakeProbe() })).settings).toBeUndefined();
  });

  test('doctor in a project reports its settings file through the dispatcher, and makes the key file once', async () => {
    const repo = makeRepo();
    const home = tempDir('dh-home-');
    const env = { ...process.env, HOME: home, XDG_CONFIG_HOME: '', OPENAI_API_KEY: '', FAL_KEY: '' };
    const keys = join(home, '.config/design-harness/keys.env');
    const out = [];
    await main(['doctor'], { pluginRoot: PLUGIN_ROOT, cwd: repo, env, out: (s) => out.push(s), err: () => {} });
    expect(out.join('\n')).toMatch(/\[degraded\] *settings +no .*design-harness\.json: the project has no settings file yet — without it: no surface is known to a run until it is written: `\/design-harness:init` writes it/);
    expect(out[0]).toBe(`made the key file ${keys} (empty, readable by its owner alone): the image keys go there`);
    expect(statSync(keys).mode & 0o777).toBe(0o600);
    expect(out.join('\n')).toMatch(/\[degraded\] *OPENAI_API_KEY +not set: paste it after/);
    writeFileSync(keys, `${readFileSync(keys, 'utf8')}\nOPENAI_API_KEY=sk-from-file\n`);
    writeFileSync(join(repo, 'design-harness.json'), JSON.stringify({ language: 'en' }));
    const old = [];
    await main(['doctor'], { pluginRoot: PLUGIN_ROOT, cwd: repo, env, out: (s) => old.push(s), err: () => {} });
    expect(old.join('\n')).toMatch(/\[degraded\] *settings +.*is a version-1 settings file/);
    expect(old.join('\n')).toMatch(new RegExp(`\\[ok\\] *OPENAI_API_KEY +set in ${keys.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`));
    expect(old.join('\n')).not.toContain('sk-from-file');
    expect(old.join('\n')).not.toContain('made the key file');
    expect(existsSync(keys)).toBe(true);
  });

  test("sharp and resvg load from the plugin's own node_modules", async () => {
    for (const pkg of ['sharp', '@resvg/resvg-js']) {
      const r = await defaultProbe.loadFromPlugin(PLUGIN_ROOT, pkg);
      expect(r).toMatchObject({ ok: true });
    }
  });
});
