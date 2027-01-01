import { spawnSync } from 'node:child_process';
import { chmodSync, existsSync, mkdirSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

import { afterAll, describe, expect, test } from 'vitest';

import { createServer } from 'node:http';

import { BUILTINS, imageKeys, main, parseShowArgs, route, toolCommand, toolHeader, waitForUrl } from '../lib/cli.mjs';
import { TOOLS } from '../lib/tools.mjs';
import { BIN, cleanup, makeRepo, PLUGIN_ROOT, tempDir } from './helpers.mjs';

afterAll(cleanup);

/** Runs main() with captured output. */
async function run(argv, io = {}) {
  const out = [];
  const err = [];
  const code = await main(argv, { pluginRoot: PLUGIN_ROOT, out: (s) => out.push(s), err: (s) => err.push(s), stdio: 'ignore', ...io });
  return { code, out: out.join('\n'), err: err.join('\n') };
}

function runBin(args, { cwd = PLUGIN_ROOT, bin = BIN } = {}) {
  const r = spawnSync(bin, args, { cwd, encoding: 'utf8' });
  return { code: r.status, out: r.stdout, err: r.stderr };
}

/** A plugin root with docs and three fake tools (node, sh, exec) that record how they were called. */
function fakePlugin() {
  const root = tempDir('dh-plugin-');
  mkdirSync(join(root, 'docs', 'engine'), { recursive: true });
  mkdirSync(join(root, 'docs', 'site'), { recursive: true });
  writeFileSync(join(root, 'docs', 'engine', 'steps.md'), '# steps\n');
  writeFileSync(join(root, 'docs', 'site', 'core.md'), '# core\n');
  mkdirSync(join(root, 'tools'));
  const record = (via) =>
    `require('node:fs').writeFileSync(process.argv[2], JSON.stringify({ via: '${via}', args: process.argv.slice(3), cwd: process.cwd(), root: process.env.DESIGN_HARNESS_PLUGIN_ROOT, keys: [process.env.OPENAI_API_KEY ?? null] }));\n` +
    'process.exit(Number(process.env.FAKE_EXIT || 0));\n';
  writeFileSync(join(root, 'tools', 'rec.cjs'), record('node'));
  writeFileSync(join(root, 'tools', 'rec-sh.cjs'), record('sh'));
  writeFileSync(join(root, 'tools', 'rec.sh'), `exec "${process.execPath}" "$(dirname "$0")/rec-sh.cjs" "$@"\n`);
  writeFileSync(join(root, 'tools', 'rec-exec'), `#!${process.execPath}\n${record('exec')}`);
  chmodSync(join(root, 'tools', 'rec-exec'), 0o755);
  const tools = [
    { name: 'rec-node', run: 'node', path: 'tools/rec.cjs', summary: 'node tool' },
    { name: 'rec-sh', run: 'sh', path: 'tools/rec.sh', summary: 'shell tool' },
    { name: 'rec-exec', run: 'exec', path: 'tools/rec-exec', summary: 'executable tool' },
    { name: 'absent', run: 'node', path: 'tools/absent.mjs', summary: 'not shipped' },
  ];
  return { root, tools };
}

describe('route', () => {
  const tools = [{ name: 'crop', run: 'node', path: 'tools/crop/crop.mjs', summary: 'x' }];

  test('no arguments is help with exit 2; help, --help and -h are help with exit 0', () => {
    expect(route([], tools)).toEqual({ kind: 'help', exitCode: 2 });
    for (const h of ['help', '--help', '-h']) expect(route([h], tools)).toEqual({ kind: 'help', exitCode: 0 });
  });

  test('built-ins route with their arguments', () => {
    expect(route(['config', 'show', '--json'], tools)).toEqual({ kind: 'builtin', command: 'config', args: ['show', '--json'] });
    expect(route(['docs', 'list'], tools)).toEqual({ kind: 'builtin', command: 'docs', args: ['list'] });
    expect(route(['doctor'], tools)).toEqual({ kind: 'builtin', command: 'doctor', args: [] });
    expect(route(['setup', '--yes'], tools)).toEqual({ kind: 'builtin', command: 'setup', args: ['--yes'] });
  });

  test('a tool row routes with every argument after its name, untouched', () => {
    expect(route(['crop', 'in.png', '--json', '--', '-x'], tools)).toEqual({ kind: 'tool', tool: tools[0], args: ['in.png', '--json', '--', '-x'] });
  });

  test('a built-in name cannot be taken by a tool row', () => {
    expect(route(['config', 'check'], [{ name: 'config', run: 'node', path: 'x', summary: 'x' }]).kind).toBe('builtin');
  });

  test('anything else is unknown', () => {
    expect(route(['crops'], tools)).toEqual({ kind: 'unknown', name: 'crops' });
  });

  test('a tool with --help or -h alone is its help; with other arguments it runs', () => {
    for (const h of ['--help', '-h']) expect(route(['crop', h], tools)).toEqual({ kind: 'toolHelp', tool: tools[0] });
    expect(route(['crop', 'in.png', '--help'], tools).kind).toBe('tool');
  });
});

describe('a tool\'s help', () => {
  test('toolHeader reads a /** */ block, // lines or # lines after the shebang', () => {
    expect(toolHeader('#!/usr/bin/env node\n/**\n * crop — cut.\n *\n *   design-harness crop <in>\n */\nimport x;')).toBe('crop — cut.\n\n  design-harness crop <in>');
    expect(toolHeader('#!/usr/bin/env node\n// image — makes.\n//   design-harness image styles\n\nimport x;')).toBe('image — makes.\n  design-harness image styles');
    expect(toolHeader('#!/bin/sh\n# walk — drive.\n#\n# Usage: x\nset -e\n')).toBe('walk — drive.\n\nUsage: x');
  });

  test('every shipped tool prints a header naming it, exit 0', async () => {
    for (const t of TOOLS) {
      const r = await run([t.name, '--help']);
      expect(r.code, t.name).toBe(0);
      expect(r.out, t.name).toContain(t.name);
    }
  });
});

describe('the tool table', () => {
  // `--help` prints a tool's header without running it, so it passes on a file that does not parse.
  test('every node tool parses', () => {
    for (const t of TOOLS.filter((tool) => tool.run === 'node')) {
      const r = spawnSync(process.execPath, ['--check', join(PLUGIN_ROOT, t.path)], { encoding: 'utf8' });
      expect(r.status, `${t.name}: ${r.stderr}`).toBe(0);
    }
  });

  test('rows are well formed, uniquely named and never a built-in name', () => {
    const names = TOOLS.map((t) => t.name);
    expect(new Set(names).size).toBe(names.length);
    for (const t of TOOLS) {
      expect(t.name).toMatch(/^[a-z][a-z0-9-]*$/);
      expect(BUILTINS).not.toContain(t.name);
      expect(['node', 'sh', 'exec']).toContain(t.run);
      expect(t.path).not.toMatch(/^\//);
      expect(typeof t.summary).toBe('string');
    }
  });

  test('no tool is Impeccable\'s: no `impeccable` command and no vendored folder', () => {
    expect(TOOLS.find((t) => t.name === 'impeccable')).toBeUndefined();
    expect(existsSync(join(PLUGIN_ROOT, 'skills/impeccable'))).toBe(false);
    for (const name of ['context', 'critique-storage', 'generate-image']) {
      expect(TOOLS.find((t) => t.name === name)).toMatchObject({ run: 'node', path: `tools/${name}/${name}.mjs` });
    }
  });

  test('toolCommand builds the command line of each run kind', () => {
    const { root, tools } = fakePlugin();
    expect(toolCommand(tools[0], ['a'], root)).toEqual({ cmd: process.execPath, args: [join(root, 'tools/rec.cjs'), 'a'] });
    expect(toolCommand(tools[1], ['a'], root)).toEqual({ cmd: 'sh', args: [join(root, 'tools/rec.sh'), 'a'] });
    expect(toolCommand(tools[2], ['a'], root)).toEqual({ cmd: join(root, 'tools/rec-exec'), args: ['a'] });
  });
});

describe('main', () => {
  test('each run kind gets the arguments, the caller cwd and the plugin root; the exit code passes through', async () => {
    const { root, tools } = fakePlugin();
    const cwd = tempDir('dh-cwd-');
    for (const name of ['rec-node', 'rec-sh', 'rec-exec']) {
      const outFile = join(cwd, `${name}.json`);
      const r = await run([name, outFile, 'a b', '--flag'], { pluginRoot: root, tools, cwd });
      expect(r.code).toBe(0);
      const got = JSON.parse(readFileSync(outFile, 'utf8'));
      expect(got).toMatchObject({ via: name.slice(4), args: ['a b', '--flag'], cwd, root });
    }
    const failing = await run(['rec-node', join(cwd, 'x.json')], { pluginRoot: root, tools, cwd, env: { ...process.env, FAKE_EXIT: '3' } });
    expect(failing.code).toBe(3);
  });

  test('a tool not in this copy of the plugin exits 127 with its message', async () => {
    const { root, tools } = fakePlugin();
    const r = await run(['absent'], { pluginRoot: root, tools });
    expect(r.code).toBe(127);
    expect(r.err).toBe('design-harness: absent: tools/absent.mjs is not in this copy of the plugin');
  });

  test('an unknown command exits 2 and points at help', async () => {
    const r = await run(['bogus']);
    expect(r.code).toBe(2);
    expect(r.err).toMatch(/unknown command "bogus"/);
  });

  test('help lists the built-ins, every tool row and the plugin root', async () => {
    const { root, tools } = fakePlugin();
    const r = await run(['help'], { pluginRoot: root, tools });
    expect(r.code).toBe(0);
    for (const t of tools) expect(r.out).toContain(t.name);
    expect(r.out).toContain('config show');
    expect(r.out).toContain(`plugin root: ${root}`);
  });

  test('docs path', async () => {
    const { root } = fakePlugin();
    expect((await run(['docs', 'list'], { pluginRoot: root })).code).toBe(2);
    expect((await run(['docs', 'path', 'engine/steps'], { pluginRoot: root })).out).toBe(join(root, 'docs/engine/steps.md'));
    expect((await run(['docs', 'path', 'site/core.md'], { pluginRoot: root })).out).toBe(join(root, 'docs/site/core.md'));
    const missing = await run(['docs', 'path', 'site/nope'], { pluginRoot: root });
    expect(missing.code).toBe(1);
    expect(missing.err).toMatch(/no doc "site\/nope" .*known: engine\/steps, site\/core/);
    expect((await run(['docs', 'path', '../package'], { pluginRoot: root })).code).toBe(2);
    expect((await run(['docs', 'path'], { pluginRoot: root })).code).toBe(2);
    expect((await run(['docs', 'open'], { pluginRoot: root })).code).toBe(2);
  });

  test('docs reads', async () => {
    const { root } = fakePlugin();
    const r = await run(['docs', 'reads', 'engine/steps', 'site/core'], { pluginRoot: root });
    expect(r.code).toBe(0);
    const [head, ...lines] = r.out.split('\n');
    expect(head).toBe('2 Read calls, all to be made in one message:');
    expect(lines.map((l) => JSON.parse(l))).toEqual([
      { file_path: join(root, 'docs/engine/steps.md'), offset: 1, limit: 1 },
      { file_path: join(root, 'docs/site/core.md'), offset: 1, limit: 1 },
    ]);
    expect((await run(['docs', 'reads'], { pluginRoot: root })).code).toBe(2);
    expect((await run(['docs', 'reads', 'site/nope'], { pluginRoot: root })).code).not.toBe(0);
  });

  test('a tool gets the key file\'s keys where the environment has none; the environment wins', async () => {
    const { root, tools } = fakePlugin();
    const home = tempDir('dh-home-');
    mkdirSync(join(home, '.config', 'design-harness'), { recursive: true });
    writeFileSync(join(home, '.config', 'design-harness', 'keys.env'), 'OPENAI_API_KEY=from-file\n');
    const outFile = join(tempDir(), 'rec.json');
    const env = { PATH: process.env.PATH, HOME: home };
    expect((await run(['rec-node', outFile], { pluginRoot: root, tools, env })).code).toBe(0);
    expect(JSON.parse(readFileSync(outFile, 'utf8')).keys).toEqual(['from-file']);
    expect((await run(['rec-node', outFile], { pluginRoot: root, tools, env: { ...env, OPENAI_API_KEY: 'from-env' } })).code).toBe(0);
    expect(JSON.parse(readFileSync(outFile, 'utf8')).keys).toEqual(['from-env']);
  });

  test('config subcommands and flags are checked', async () => {
    expect((await run(['config'])).code).toBe(2);
    expect((await run(['config', 'edit'])).code).toBe(2);
    expect((await run(['config', 'check'])).code).toBe(2);
    expect((await run(['config', 'show', '--surfaces', 'web'])).code).toBe(2);
    expect((await run(['doctor', '--fix'])).code).toBe(2);
  });

  test('config show prints JSON with --json and key: value lines without', async () => {
    const repo = makeRepo({ fixture: true });
    const json = await run(['config', 'show', '--surface', 'readme', '--json', '--port', '4000'], { cwd: repo });
    expect(json.code).toBe(0);
    const config = JSON.parse(json.out);
    expect(config.surfaces.readme.url).toBe('http://localhost:4000');
    const text = await run(['config', 'show', '--surface=app'], { cwd: repo });
    expect(text.out.split('\n')).toContain(`surfaces.app.records.product: ${join(repo, 'app/PRODUCT.md')}`);
  });

  test('config show checks first: it has git ignore the run folders once, and exits 1 saying what to do on an error', async () => {
    const repo = makeRepo({ fixture: true });
    const first = await run(['config', 'show'], { cwd: repo });
    expect(first.code).toBe(0);
    expect(first.err).toContain('git now ignores .design-harness/, .playwright-cli/, .claude/worktrees/ in this clone');
    const again = await run(['config', 'show', '--surface', 'readme'], { cwd: repo });
    expect(again.err).not.toContain('git now ignores');
    expect(again.code).toBe(0);
    expect(again.out).toMatch(/^imageKeys\.OPENAI_API_KEY: (true|false)$/m);
    rmSync(join(repo, 'app/PRODUCT.md'));
    const otherSurface = await run(['config', 'show', '--surface', 'readme'], { cwd: repo });
    expect(otherSurface.code).toBe(0);
    expect(otherSurface.err).not.toContain('no records');
    const whole = await run(['config', 'show'], { cwd: repo });
    expect(whole.code).toBe(0);
    expect(whole.err).toMatch(/warning: surfaces\.app: no records for app \(.*PRODUCT\.md does not exist\); `\/design-harness:improve-app` writes them first/);
    expect(whole.out).toContain('surfaces.app.kind: ui');
    const noRecords = await run(['config', 'show', '--surface', 'app'], { cwd: repo });
    expect(noRecords.code).toBe(1);
    expect(noRecords.err).toMatch(/^design-harness: no records for app: a surface without PRODUCT\.md has nothing to judge against; `\/design-harness:improve-app` writes its records first:/);
    expect(noRecords.out).toBe('');
    rmSync(join(repo, 'app'), { recursive: true });
    const stale = await run(['config', 'show'], { cwd: repo });
    expect(stale.code).toBe(1);
    expect(stale.err).toMatch(/is out of date \(\d+ problems?\); write it again as docs\/settings\.md → „Writing the settings" says:/);
    expect(stale.err).toContain('surfaces.app.root:');
    writeFileSync(join(repo, 'design-harness.json'), JSON.stringify({ version: 2, surfaces: { app: { kind: 'ui' } } }));
    const bad = await run(['config', 'show'], { cwd: repo });
    expect(bad.code).toBe(1);
    expect(bad.err).toContain('surfaces.app.root: required key missing');
  });

  test('imageKeys says whether each key is set, never its value', () => {
    expect(imageKeys({ OPENAI_API_KEY: 'sk' })).toEqual({ OPENAI_API_KEY: true });
    expect(imageKeys({ OPENAI_API_KEY: ' ' })).toEqual({ OPENAI_API_KEY: false });
  });

  test('parseShowArgs', () => {
    expect(parseShowArgs(['--surface', 'web', '--json', '--port=auto'])).toEqual({ surface: 'web', json: true, port: 'auto' });
    expect(() => parseShowArgs(['--surface'])).toThrow(/needs a value/);
    expect(parseShowArgs(['--surface', 'web', '--port', '4000', '--wait', '90'])).toEqual({ surface: 'web', json: false, port: '4000', wait: 90 });
    expect(() => parseShowArgs(['--wait', '90'])).toThrow(/needs --surface/);
    expect(() => parseShowArgs(['--surface', 'web', '--port', 'auto', '--wait', '9'])).toThrow(/not --port auto/);
    expect(() => parseShowArgs(['--surface', 'web', '--wait', 'soon'])).toThrow(/number of seconds/);
  });

  test('waitForUrl resolves again until the URL answers, then stops at its deadline', async () => {
    let t = 0;
    const urls = [null, 'http://a', 'http://a', 'http://a'];
    let calls = 0;
    const load = async () => ({ config: { surfaces: { app: { url: urls[Math.min(calls++, 3)] } } }, warnings: [] });
    const pause = async (ms) => { t += ms; };
    const got = await waitForUrl({ load, surface: 'app', seconds: 10, probe: async () => calls >= 3, pause, now: () => t });
    expect(got.answered).toBe(true);
    expect(calls).toBe(3);
    const never = await waitForUrl({ load: async () => ({ config: { surfaces: { app: { url: null } } }, warnings: ['w'] }), surface: 'app', seconds: 5, pause, now: () => t });
    expect(never.answered).toBe(false);
    expect(never.warnings).toEqual(['w']);
  });

  test('config show --wait prints the settings once a server answers, exits 1 when none does', async () => {
    const repo = makeRepo({ fixture: true });
    const server = createServer((req, res) => res.end('ok'));
    await new Promise((r) => server.listen(0, '127.0.0.1', r));
    const { port } = server.address();
    try {
      const up = await run(['config', 'show', '--surface', 'readme', '--port', String(port), '--wait', '5'], { cwd: repo });
      expect(up.code).toBe(0);
      expect(up.out).toContain(`surfaces.readme.url: http://localhost:${port}`);
    } finally {
      await new Promise((r) => server.close(r));
    }
    const down = await run(['config', 'show', '--surface', 'readme', '--port', String(port), '--wait', '1'], { cwd: repo });
    expect(down.code).toBe(1);
    expect(down.err).toContain(`nothing answered at surfaces.readme.url (http://localhost:${port}) within 1 s`);
  }, 15000);
});

describe('bin/design-harness', () => {
  test('finds the plugin root from its own location, through a symlink too', () => {
    const direct = runBin(['help']);
    expect(direct.code).toBe(0);
    expect(direct.out).toContain(`plugin root: ${PLUGIN_ROOT}`);
    const linkDir = tempDir('dh-bin-');
    const link = join(linkDir, 'design-harness');
    symlinkSync(BIN, link);
    const viaLink = runBin(['help'], { bin: link, cwd: linkDir });
    expect(viaLink.code).toBe(0);
    expect(viaLink.out).toContain(`plugin root: ${PLUGIN_ROOT}`);
  });

  test('does not read CLAUDE_PLUGIN_ROOT', () => {
    expect(readFileSync(BIN, 'utf8')).not.toMatch(/process\.env\.CLAUDE_PLUGIN_ROOT/);
  });

  test('config show without a settings file exits 1 naming the missing file and how it is written', () => {
    const repo = makeRepo();
    const r = runBin(['config', 'show'], { cwd: repo });
    expect(r.code).toBe(1);
    expect(r.err).toContain(`no settings file: ${join(repo, 'design-harness.json')} does not exist`);
    expect(r.err).toContain('write it as docs/settings.md → „Writing the settings" says');
  });

});
