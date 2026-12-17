/**
 * `design-harness doctor`: one line per prerequisite, and what a run loses
 * without it.
 *
 *   ok        present and working
 *   degraded  absent; runs still work, with the loss named on the line
 *   missing   absent; the tools or steps named on the line cannot run (exit 1)
 *   info      not a prerequisite: `jq`, which nothing in the plugin needs any more
 *             (its hooks are Node, and python3 for the image-spend hook's parser) and
 *             which is shown only for scripts of a project's own
 *
 * The image keys are read from the environment, then from the user's key file
 * (lib/keys.mjs), which `doctor` makes, empty, where there is none; a key's value
 * is never printed, only where it was found.
 *
 * Inside a project, a last line reports its settings file (design-harness.json):
 * ok when it is version 2 and every path it records is there; degraded when it is
 * missing, version 1, invalid or stale (a recorded path gone): a run's step 0 writes it
 * where it finds it so.
 *
 * `projectRoot`, when doctor runs inside a git repository, is where a project-level
 * install of the playwright-cli skill is looked for, beside the user's.
 *
 * Every probe goes through `probe` so the checks can be tested without the
 * machine's own tools. No key value is ever printed.
 */
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { homedir } from 'node:os';
import { delimiter, join, sep } from 'node:path';
import { pathToFileURL } from 'node:url';

import { keysFile } from './keys.mjs';

export const MIN_NODE_MAJOR = 24;

function whichOnPath(name, env = process.env) {
  for (const dir of (env.PATH || '').split(delimiter)) {
    if (!dir) continue;
    const candidate = join(dir, name);
    if (existsSync(candidate)) return candidate;
  }
  return null;
}

function run(cmd, args, { env, timeout = 20000 } = {}) {
  const r = spawnSync(cmd, args, { encoding: 'utf8', env, timeout });
  return { status: r.error ? null : r.status, stdout: r.stdout || '', stderr: r.stderr || '', error: r.error?.message };
}

/** Loads `pkg` from the plugin's own node_modules and exercises it once. */
async function loadFromPlugin(pluginRoot, pkg) {
  const require = createRequire(join(pluginRoot, 'package.json'));
  let resolved;
  try {
    resolved = require.resolve(pkg);
  } catch (err) {
    return { ok: false, error: `not installed in ${join(pluginRoot, 'node_modules')} (${err.code || err.message})` };
  }
  if (!resolved.startsWith(join(pluginRoot, 'node_modules') + sep)) {
    return { ok: false, error: `resolves outside the plugin (${resolved})` };
  }
  try {
    const mod = await import(pathToFileURL(resolved).href);
    const version = JSON.parse(readFileSync(join(pluginRoot, 'node_modules', ...pkg.split('/'), 'package.json'), 'utf8')).version;
    if (pkg === 'sharp') {
      const sharp = mod.default;
      await sharp({ create: { width: 1, height: 1, channels: 3, background: '#ffffff' } }).png().toBuffer();
    } else if (pkg === '@resvg/resvg-js') {
      const Resvg = mod.Resvg || mod.default?.Resvg;
      new Resvg('<svg xmlns="http://www.w3.org/2000/svg" width="1" height="1"/>').render().asPng();
    }
    return { ok: true, version };
  } catch (err) {
    return { ok: false, error: `fails to load: ${err.message.split('\n')[0]}` };
  }
}

export const defaultProbe = {
  which: (name, env) => whichOnPath(name, env),
  run,
  loadFromPlugin,
  exists: existsSync,
  readFile: (p) => readFileSync(p, 'utf8'),
};

const firstLine = (s) => (s || '').trim().split('\n')[0];

/**
 * Runs every check; returns [{ name, status, detail, without? }].
 * `nodeVersion`, `env`, `home`, `probe` and `projectRoot` are injectable for tests.
 */
export async function runDoctor({
  pluginRoot,
  env = process.env,
  home = homedir(),
  nodeVersion = process.versions.node,
  probe = defaultProbe,
  settings = null,
  projectRoot = null,
  keysFrom = {},
  keysPath = keysFile({ HOME: home }),
}) {
  const checks = [];
  const add = (name, status, detail, without) => checks.push({ name, status, detail, ...(without ? { without } : {}) });

  const major = Number(nodeVersion.split('.')[0]);
  if (major >= MIN_NODE_MAJOR) add('node', 'ok', `${nodeVersion} (needs ${MIN_NODE_MAJOR} or later)`);
  else add('node', 'missing', `${nodeVersion} is older than ${MIN_NODE_MAJOR}`, 'the dispatcher and every tool need Node 24 or later');

  const onPath = (name, { status, without, versionArgs }) => {
    const path = probe.which(name, env);
    if (!path) {
      add(name, status, 'not on PATH', without);
      return null;
    }
    let detail = path;
    if (versionArgs) {
      const v = probe.run(path, versionArgs, { env });
      const line = firstLine(v.stdout) || firstLine(v.stderr);
      if (v.status === 0 && line) detail = `${line} (${path})`;
    }
    add(name, 'ok', detail);
    return path;
  };

  onPath('git', { status: 'missing', without: 'no project root, main tree or worktree state; every command that reads the settings fails', versionArgs: ['--version'] });
  const playwrightCli = onPath('playwright-cli', {
    status: 'missing',
    without: 'no browser captures or measurements (mock-shots, app-shots, measure, page-mock, page-set, detect-overlay, site-walks, find-path, craft-bar, pw-walk)',
    versionArgs: ['--version'],
  });
  // The skill playwright-cli ships, installed where Claude Code finds skills: the
  // user's (`install --skills --global`) or the project's (`install --skills`).
  // docs/engine/steps.md → 2 has every agent that looks at a page use it.
  if (playwrightCli) {
    const skillFiles = [home, projectRoot].filter(Boolean).map((dir) => join(dir, '.claude', 'skills', 'playwright-cli', 'SKILL.md'));
    const found = skillFiles.find((f) => probe.exists(f));
    if (found) add('playwright-cli skill', 'ok', found);
    else {
      add(
        'playwright-cli skill',
        'degraded',
        'not installed for Claude Code: run `playwright-cli install --skills --global`',
        'agents drive playwright-cli from its `--help` alone, and are likelier to reach for another browser tool',
      );
    }
  }

  const claude = probe.which('claude', env);
  if (!claude) {
    add('claude', 'missing', 'not on PATH', 'no blind reads or copy evaluation (blind-read, blind-set, find-path, evaluate-copy call `claude -p`)');
  } else {
    const r = probe.run(claude, ['auth', 'status', '--json'], { env });
    let loggedIn = false;
    let method = '';
    try {
      const status = JSON.parse(r.stdout);
      loggedIn = status.loggedIn === true;
      method = status.authMethod ? ` (${status.authMethod})` : '';
    } catch {
      // not JSON: treated as signed out below
    }
    if (loggedIn) add('claude', 'ok', `signed in${method} (${claude})`);
    else add('claude', 'missing', `not signed in: run \`claude auth login\` (${claude})`, 'no blind reads or copy evaluation (blind-read, blind-set, find-path, evaluate-copy call `claude -p`)');
  }

  // A README run sees its README as GitHub shows it: md-preview renders it through
  // GitHub's own Markdown renderer, with the user's gh sign-in.
  const gh = probe.which('gh', env);
  const noGh = 'no README runs: `md-preview` renders a README through GitHub (`gh api markdown`)';
  if (!gh) add('gh', 'degraded', 'not on PATH', noGh);
  else {
    const r = probe.run(gh, ['auth', 'status'], { env });
    if (r.status === 0) add('gh', 'ok', `signed in (${gh})`);
    else add('gh', 'degraded', `not signed in: run \`gh auth login\` (${gh})`, noGh);
  }

  onPath('ffmpeg', {
    status: 'degraded',
    without: 'no video: `image animate` and `image finish` cannot encode clips and `composite-masked` cannot write one; still pictures are unaffected',
    versionArgs: ['-version'],
  });
  // Only the image-spend hook calls python3, to read which generate-image calls a command
  // made. Without it every image is still logged (a background command that names
  // generate-image is queued whether or not it runs it), without its reference count.
  onPath('python3', {
    status: 'degraded',
    without: 'the OpenAI image log records each generated image without how many reference images its call sent',
    versionArgs: ['--version'],
  });
  // No hook, tool or skill of the plugin calls jq (the hooks read their payloads in
  // Node and python3); the line is information for a project's own scripts.
  const jq = probe.which('jq', env);
  if (jq) {
    const v = probe.run(jq, ['--version'], { env });
    const line = firstLine(v.stdout) || firstLine(v.stderr);
    add('jq', 'info', `${v.status === 0 && line ? `${line} (${jq})` : jq} — not needed by the plugin`);
  } else {
    add('jq', 'info', 'not on PATH — not needed by the plugin (its hooks read their payloads in Node and python3)');
  }

  for (const pkg of ['sharp', '@resvg/resvg-js']) {
    const r = await probe.loadFromPlugin(pluginRoot, pkg);
    if (r.ok) add(pkg, 'ok', `${r.version}, loads from the plugin's node_modules`);
    else add(pkg, 'missing', `${r.error}; run \`npm ci\` in ${pluginRoot}`, 'no image processing (crop, contrast, lightest-pixel, option-sheet, prepare-web, composites, SVG previews)');
  }

  const launcher = join(pluginRoot, 'skills', 'impeccable', 'scripts', 'impeccable');
  if (!probe.exists(launcher)) {
    add('impeccable', 'missing', `the vendored Impeccable skill is not in this copy of the plugin (no ${launcher})`, 'no detection: `design-harness impeccable detect` and `design-harness detect-overlay` fail (context, concept-seed, critique-storage and generate-image are the plugin\'s own and still run)');
  } else {
    const r = probe.run(launcher, ['engine-probe'], { env: { ...env, IMPECCABLE_LAUNCHER_PROBE: '1' } });
    const line = firstLine(r.stdout);
    if (r.status === 0 && line.startsWith('impeccable-engine')) add('impeccable', 'ok', `${line} (${launcher})`);
    else {
      add(
        'impeccable',
        'degraded',
        `engine not available yet (${firstLine(r.stderr) || r.error || `exit ${r.status}`}); the first detection (\`design-harness impeccable detect\`, \`detect-overlay\`) downloads and verifies it`,
        'until it is downloaded, the first detection starts with the download',
      );
    }
  }

  // The keys: from the environment, or from the user's key file (lib/keys.mjs),
  // which the dispatcher has already added to `env`; `keysFrom` says which.
  const where = (name) => (keysFrom[name] === 'keys file' ? `set in ${keysPath}` : 'set in the environment');
  const fill = (name) => `not set: paste it after \`${name}=\` in ${keysPath}`;
  if ((env.OPENAI_API_KEY || '').trim() !== '') add('OPENAI_API_KEY', 'ok', where('OPENAI_API_KEY'));
  else add('OPENAI_API_KEY', 'degraded', fill('OPENAI_API_KEY'), 'no Impeccable image generation: comps are skipped or drawn as HTML sketches, generated pieces drawn in HTML (docs/site/core.md → „Build paths" → „Without image generation")');

  // fal's own key file (~/.config/fal/key) still counts, after the environment and ours.
  const falFile = join(home, '.config', 'fal', 'key');
  let fal = null;
  if ((env.FAL_KEY || '').trim() !== '') fal = where('FAL_KEY');
  else if (probe.exists(falFile) && probe.readFile(falFile).trim() !== '') fal = `set in fal's key file ${falFile}`;
  if (fal) add('FAL_KEY', 'ok', fal);
  else add('FAL_KEY', 'degraded', fill('FAL_KEY'), 'no `design-harness image` (generate, adopt, train, animate): what it would make falls back as docs/site/core.md → „Build paths" → „Without image generation" says');

  if (settings) {
    const fix = 'no surface is known to a run until it is written: a run\'s step 0 writes it';
    if (settings.state === 'ok') add('settings', 'ok', settings.detail);
    else if (settings.state === 'none') add('settings', 'degraded', `${settings.detail}: the project has no settings file yet`, fix);
    else if (settings.state === 'old') add('settings', 'degraded', `${settings.detail}`, fix);
    else if (settings.state === 'stale') add('settings', 'degraded', `stale — ${settings.detail}`, fix);
    else if (settings.state === 'records') add('settings', 'degraded', settings.detail, 'a surface without PRODUCT.md has nothing to judge against: `/design-harness:improve` on it writes its records first');
    else add('settings', 'degraded', `invalid — ${settings.detail}`, fix);
  }
  return checks;
}

/** The report's lines and its exit code (1 when anything is missing). */
export function formatDoctor(checks) {
  const width = Math.max(...checks.map((c) => c.name.length));
  const lines = checks.map((c) => {
    const tag = `[${c.status}]`.padEnd(11);
    const without = c.without ? ` — without it: ${c.without}` : '';
    return `${tag}${c.name.padEnd(width)}  ${c.detail}${without}`;
  });
  const count = (s) => checks.filter((c) => c.status === s).length;
  const missing = count('missing');
  lines.push(`doctor: ${count('ok')} ok, ${count('degraded')} degraded, ${missing} missing`);
  return { lines, exitCode: missing > 0 ? 1 : 0 };
}
