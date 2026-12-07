/**
 * The profile loader: reads <project root>/design-harness.json, validates it
 * against schema/design-harness.schema.json and the checks the schema cannot
 * express (the presets exist, the stamp pattern compiles, …), fills defaults,
 * merges the language and framework presets, makes every path absolute and
 * substitutes the {port} and {tree} placeholders of a surface's dev server and
 * build gates. `devServer.urlCommand`, when set, is run in place of `url`.
 *
 * `design-harness config show` prints what loadConfig returns;
 * `design-harness config check` prints what checkProfile finds.
 */
import { spawnSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync, realpathSync, statSync } from 'node:fs';
import { createServer } from 'node:net';
import { homedir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

import { HarnessError, UsageError } from './errors.mjs';
import { projectContext } from './projectRoot.mjs';
import { applyDefaults, validate } from './schemaCheck.mjs';

/** The plugin root, from this file's own location (symlinks followed). */
export const PLUGIN_ROOT = resolve(dirname(realpathSync(fileURLToPath(import.meta.url))), '..');

export function loadSchema(pluginRoot = PLUGIN_ROOT) {
  return JSON.parse(readFileSync(join(pluginRoot, 'schema', 'design-harness.schema.json'), 'utf8'));
}

/** The preset names of a kind ('languages' | 'frameworks'): the .mjs files under lib/<kind>/. */
export function presetNames(kind, pluginRoot = PLUGIN_ROOT) {
  const dir = join(pluginRoot, 'lib', kind);
  if (!existsSync(dir)) return [];
  return readdirSync(dir)
    .filter((f) => f.endsWith('.mjs') && !f.endsWith('.test.mjs'))
    .map((f) => f.slice(0, -4))
    .sort();
}

export async function loadPreset(kind, name, pluginRoot = PLUGIN_ROOT) {
  const mod = await import(pathToFileURL(join(pluginRoot, 'lib', kind, `${name}.mjs`)).href);
  return structuredClone(mod.default);
}

/** Reads and parses the profile; a missing or unparsable file is a HarnessError naming it. */
export function readProfile(profilePath, projectRoot = dirname(profilePath)) {
  if (!existsSync(profilePath)) {
    throw new HarnessError(
      `no profile: ${profilePath} does not exist. The profile is design-harness.json at the project root (${projectRoot}); ` +
        'run /design-harness:site-init to write one.',
    );
  }
  const text = readFileSync(profilePath, 'utf8');
  try {
    return JSON.parse(text);
  } catch (err) {
    throw new HarnessError(`${profilePath} is not valid JSON: ${err.message}`);
  }
}

function getPath(obj, dotted) {
  return dotted.split('.').reduce((o, k) => (o && typeof o === 'object' ? o[k] : undefined), obj);
}

/** The checks the schema cannot express. `profile` has passed the schema. */
export function semanticErrors(profile, { languages, frameworks }) {
  const errors = [];
  if (!languages.includes(profile.language)) {
    errors.push({ path: 'language', message: `no language preset "${profile.language}" (known: ${languages.join(', ')})` });
  }
  for (const [name, surface] of Object.entries(profile.surfaces)) {
    if (!frameworks.includes(surface.framework)) {
      errors.push({
        path: `surfaces.${name}.framework`,
        message: `no framework preset "${surface.framework}" (known: ${frameworks.join(', ')})`,
      });
    }
    if (!surface.viewports.default.includes(surface.viewports.judging)) {
      errors.push({ path: `surfaces.${name}.viewports.judging`, message: `"${surface.viewports.judging}" is not one of viewports.default` });
    }
  }
  try {
    const re = new RegExp(profile.product.facts.stampPattern, 'u');
    if (!/\(\?<date>/.test(re.source)) {
      errors.push({ path: 'product.facts.stampPattern', message: 'needs a named group (?<date>…)' });
    }
  } catch (err) {
    errors.push({ path: 'product.facts.stampPattern', message: `is not a valid regular expression: ${err.message}` });
  }
  const contextFrom = profile.copy.modes.site.contextFrom;
  if (typeof getPath(profile, contextFrom) !== 'string') {
    errors.push({ path: 'copy.modes.site.contextFrom', message: `"${contextFrom}" does not name a text key of the profile` });
  }
  return errors;
}

/** Schema errors, then (when the schema passes) the semantic ones. */
export function validateProfile(raw, { schema = loadSchema(), pluginRoot = PLUGIN_ROOT } = {}) {
  const errors = validate(raw, schema);
  if (errors.length) return errors;
  const withDefaults = applyDefaults(raw, schema);
  return semanticErrors(withDefaults, {
    languages: presetNames('languages', pluginRoot),
    frameworks: presetNames('frameworks', pluginRoot),
  });
}

function invalid(profilePath, errors) {
  return new HarnessError(`${profilePath} is incomplete or invalid (${errors.length} problem${errors.length === 1 ? '' : 's'}):`, {
    details: errors.map((e) => `${e.path}: ${e.message}`),
  });
}

/** Replaces {port} (when a port is known) and {tree} in a string. */
export function substitute(text, { port, tree }) {
  if (typeof text !== 'string') return text;
  let out = text.replaceAll('{tree}', tree);
  if (port !== undefined && port !== null) out = out.replaceAll('{port}', String(port));
  return out;
}

/** A free TCP port on localhost, picked by the system. */
export function freePort() {
  return new Promise((resolvePort, reject) => {
    const server = createServer();
    server.unref();
    server.on('error', reject);
    server.listen(0, '127.0.0.1', () => {
      const { port } = server.address();
      server.close(() => resolvePort(port));
    });
  });
}

/** Runs a surface's urlCommand; returns { url } or { error }. */
export function runUrlCommand(command, { cwd, env = {}, timeoutMs = 15000 }) {
  const result = spawnSync('/bin/sh', ['-c', command], {
    cwd,
    env: { ...process.env, ...env },
    encoding: 'utf8',
    timeout: timeoutMs,
  });
  if (result.error) return { error: `devServer.urlCommand failed to run: ${result.error.message}` };
  if (result.status !== 0) {
    const why = (result.stderr || '').trim().split('\n').pop() || `exit ${result.status}`;
    return { error: `devServer.urlCommand exited ${result.status}: ${why}` };
  }
  const url = result.stdout.trim().split('\n').pop()?.trim();
  if (!url) return { error: 'devServer.urlCommand printed nothing' };
  return { url };
}

const abs = (root, p) => (p === null || p === undefined ? p : resolve(root, p));

/**
 * The resolved profile: defaults filled, presets merged, every record path
 * absolute, placeholders substituted. `profile` has passed validateProfile.
 */
export async function resolveProfile(profile, ctx, { surface, port, runUrl = true, pluginRoot = PLUGIN_ROOT } = {}) {
  const p = structuredClone(profile);
  delete p.$schema;
  const root = ctx.projectRoot;
  const vars = { port, tree: ctx.tree };

  p.product.factsFile = abs(root, p.product.factsFile);
  p.product.facts.codePaths = p.product.facts.codePaths.map((c) => abs(root, c));
  for (const key of ['personasFile', 'voiceFile', 'readerFile']) p.audience[key] = abs(root, p.audience[key]);
  p.calibration.dir = abs(root, p.calibration.dir);
  p.copy.examplesDir = abs(root, p.copy.examplesDir);
  for (const [name, mode] of Object.entries(p.copy.modes)) {
    if (name !== 'site' && mode) mode.rulesFile = abs(root, mode.rulesFile);
  }
  p.images.stylesDir = abs(root, p.images.stylesDir);

  let names = Object.keys(p.surfaces);
  if (surface !== undefined) {
    if (!(surface in p.surfaces)) {
      throw new HarnessError(`surfaces.${surface}: no such surface in ${ctx.profilePath} (it has: ${names.join(', ')})`);
    }
    names = [surface];
  }
  const surfaces = {};
  const warnings = [];
  for (const name of names) {
    const s = p.surfaces[name];
    s.root = abs(root, s.root);
    s.pagesDir = abs(root, s.pagesDir);
    for (const key of Object.keys(s.records)) s.records[key] = abs(root, s.records[key]);
    s.walks = abs(root, s.walks);
    s.login = abs(root, s.login);
    s.inboundSources = s.inboundSources.map((i) => abs(root, i));
    const dev = s.devServer;
    dev.env = Object.fromEntries(Object.entries(dev.env).map(([k, v]) => [k, substitute(v, vars)]));
    dev.start = substitute(dev.start, vars);
    dev.url = substitute(dev.url, vars);
    dev.urlCommand = substitute(dev.urlCommand, vars);
    if (dev.urlCommand && runUrl) {
      const got = runUrlCommand(dev.urlCommand, { cwd: root, env: dev.env });
      if (got.url) {
        dev.url = got.url;
        dev.urlFrom = 'urlCommand';
      } else {
        dev.url = null;
        dev.urlFrom = 'urlCommand';
        dev.urlError = got.error;
        warnings.push(`surfaces.${name}.devServer.url: ${got.error}`);
      }
    } else {
      dev.urlFrom = 'url';
    }
    s.build.gates = s.build.gates.map((g) => substitute(g, vars));
    s.frameworkPreset = await loadPreset('frameworks', s.framework, pluginRoot);
    surfaces[name] = s;
  }

  const config = {
    profilePath: ctx.profilePath,
    projectRoot: root,
    mainTree: ctx.mainTree,
    tree: ctx.tree,
    stateDir: ctx.stateDir,
    userStateDir: join(homedir(), '.cache', 'design-harness', ctx.projectSlug),
    port: port ?? null,
    ...(surface !== undefined ? { surface } : {}),
    ...p,
    surfaces,
    languagePreset: await loadPreset('languages', p.language, pluginRoot),
  };
  return { config, warnings };
}

/**
 * Loads, validates and resolves the profile of the project at `cwd`.
 * Throws a HarnessError naming the missing file or every invalid key.
 * `port`: a number, 'auto' (a free port is picked) or undefined ({port} stays).
 */
export async function loadConfig({ cwd = process.cwd(), surface, port, runUrl = true, pluginRoot = PLUGIN_ROOT } = {}) {
  const ctx = projectContext(cwd);
  const raw = readProfile(ctx.profilePath, ctx.projectRoot);
  const schema = loadSchema(pluginRoot);
  const errors = validateProfile(raw, { schema, pluginRoot });
  if (errors.length) throw invalid(ctx.profilePath, errors);
  let chosenPort = port;
  if (port === 'auto') chosenPort = await freePort();
  else if (port !== undefined && port !== null) {
    chosenPort = Number(port);
    if (!Number.isInteger(chosenPort) || chosenPort < 1 || chosenPort > 65535) throw new UsageError(`--port must be 1–65535 or "auto", got ${port}`);
  }
  return resolveProfile(applyDefaults(raw, schema), ctx, { surface, port: chosenPort, runUrl, pluginRoot });
}

function kindOf(path) {
  try {
    return statSync(path).isDirectory() ? 'dir' : 'file';
  } catch {
    return null;
  }
}

/**
 * Every file the resolved profile references, with whether it must exist:
 * [{ key, path, want: 'file' | 'dir' | 'any', required }]. A record that is
 * optional on a brand-new site (DESIGN.md, the gallery's folders, the copy
 * examples the engine fills later) is checked but only warned about.
 */
export function referencedFiles(config) {
  const refs = [];
  const add = (key, path, want, required = true) => {
    if (path !== null && path !== undefined) refs.push({ key, path, want, required });
  };
  add('product.factsFile', config.product.factsFile, 'file');
  config.product.facts.codePaths.forEach((p, i) => add(`product.facts.codePaths[${i}]`, p, 'any', false));
  add('audience.personasFile', config.audience.personasFile, 'file');
  add('audience.voiceFile', config.audience.voiceFile, 'file');
  add('audience.readerFile', config.audience.readerFile, 'file');
  add('calibration.dir', config.calibration.dir, 'dir');
  add('calibration.dir (README.md)', join(config.calibration.dir, 'README.md'), 'file', false);
  for (const folder of config.calibration.verdictFolders) {
    add(`calibration.verdictFolders (${folder})`, join(config.calibration.dir, folder), 'dir', false);
  }
  add('copy.examplesDir', config.copy.examplesDir, 'dir', false);
  for (const [name, mode] of Object.entries(config.copy.modes)) {
    if (name !== 'site' && mode) add(`copy.modes.${name}.rulesFile`, mode.rulesFile, 'file');
  }
  add('images.stylesDir', config.images.stylesDir, 'dir', false);
  for (const [name, s] of Object.entries(config.surfaces)) {
    const at = `surfaces.${name}`;
    add(`${at}.root`, s.root, 'dir');
    add(`${at}.pagesDir`, s.pagesDir, 'dir');
    add(`${at}.records.product`, s.records.product, 'file');
    add(`${at}.records.design`, s.records.design, 'file', false);
    add(`${at}.records.identity`, s.records.identity, 'file');
    add(`${at}.records.instructions`, s.records.instructions, 'file');
    add(`${at}.records.siteRules`, s.records.siteRules, 'file');
    add(`${at}.walks`, s.walks, 'file');
    add(`${at}.login`, s.login, 'file');
    s.inboundSources.forEach((p, i) => add(`${at}.inboundSources[${i}]`, p, 'any'));
  }
  return refs;
}

/**
 * `config check`: the profile against the schema, then every referenced file.
 * Returns { profilePath, errors: [string], warnings: [string], checked: n }.
 * Throws only when there is no profile to check (or it is not JSON).
 */
export async function checkProfile({ cwd = process.cwd(), pluginRoot = PLUGIN_ROOT } = {}) {
  const ctx = projectContext(cwd);
  const raw = readProfile(ctx.profilePath, ctx.projectRoot);
  const schema = loadSchema(pluginRoot);
  const invalidKeys = validateProfile(raw, { schema, pluginRoot });
  if (invalidKeys.length) {
    return { profilePath: ctx.profilePath, errors: invalidKeys.map((e) => `${e.path}: ${e.message}`), warnings: [], checked: 0 };
  }
  const { config } = await resolveProfile(applyDefaults(raw, schema), ctx, { runUrl: false, pluginRoot });
  const errors = [];
  const warnings = [];
  const refs = referencedFiles(config);
  for (const ref of refs) {
    const kind = kindOf(ref.path);
    let problem = null;
    if (!kind) problem = `${ref.path} does not exist`;
    else if (ref.want !== 'any' && kind !== ref.want) problem = `${ref.path} is a ${kind === 'dir' ? 'directory' : 'file'}, expected a ${ref.want === 'dir' ? 'directory' : 'file'}`;
    if (problem) (ref.required ? errors : warnings).push(`${ref.key}: ${problem}`);
  }
  return { profilePath: ctx.profilePath, errors, warnings, checked: refs.length };
}

/** The resolved config as `key.path: value` lines (arrays and empty objects inline as JSON). */
export function flatten(value, prefix = '') {
  if (value === null || typeof value !== 'object' || Array.isArray(value) || Object.keys(value).length === 0) {
    const shown = typeof value === 'string' ? value : JSON.stringify(value);
    return [`${prefix}: ${shown}`];
  }
  return Object.entries(value).flatMap(([k, v]) => flatten(v, prefix ? `${prefix}.${k}` : k));
}
