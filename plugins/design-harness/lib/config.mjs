/**
 * The settings loader: reads <project root>/design-harness.json (version 2, written
 * by `design-harness setup`), validates it against schema/design-harness.schema.json
 * and the checks the schema cannot express (the language preset exists, signIn is
 * a `ui` surface's), resolves each surface's records through the records layout and
 * `recordPaths`, merges the plugin defaults (lib/defaults.mjs) and the language and
 * framework presets, makes every path absolute and fills the {port} and {tree}
 * placeholders of `start`, `url`, `urlCommand` and `checks`. `urlCommand`, when
 * set, is run in place of `url`. A version-1 file (no `version`) is refused with
 * „run `design-harness setup`".
 *
 * `design-harness config show` prints what loadConfig returns;
 * `design-harness config check` prints what checkSettings finds;
 * `design-harness doctor` prints settingsStatus.
 */
import { spawnSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync, realpathSync, statSync } from 'node:fs';
import { createServer } from 'node:net';
import { homedir } from 'node:os';
import { dirname, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

import { DEFAULTS, frameworkOf, RECORDS, ROUTE_FOLDERS, SETTINGS_VERSION } from './defaults.mjs';
import { HarnessError, UsageError } from './errors.mjs';
import { projectContext } from './projectRoot.mjs';
import { recordFiles, recordValues } from './records.mjs';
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

const SETUP = 'run `design-harness setup`';

/** Reads and parses the settings file; a missing or unparsable file is a HarnessError naming it. */
export function readSettings(settingsPath, projectRoot = dirname(settingsPath)) {
  if (!existsSync(settingsPath)) {
    throw new HarnessError(
      `no settings file: ${settingsPath} does not exist. The settings file is design-harness.json at the project root (${projectRoot}); ` +
        `${SETUP} to write it (a skill's step 0 runs it too).`,
    );
  }
  const text = readFileSync(settingsPath, 'utf8');
  try {
    return JSON.parse(text);
  } catch (err) {
    throw new HarnessError(`${settingsPath} is not valid JSON: ${err.message}; ${SETUP} to rewrite it`);
  }
}

/** Null when `raw` is a version-2 file; otherwise the reason it is not one. */
export function versionProblem(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return `is not a settings object; ${SETUP} to rewrite it`;
  if (raw.version === SETTINGS_VERSION) return null;
  if (raw.version === undefined || raw.version === 1) {
    return `is a version-1 settings file (the hand-written profile of design-harness 1.x); this plugin reads version ${SETTINGS_VERSION}: ${SETUP} to replace it`;
  }
  return `has version ${JSON.stringify(raw.version)}; this plugin reads version ${SETTINGS_VERSION}: ${SETUP} to rewrite it`;
}

/** The checks the schema cannot express. `settings` has passed the schema. */
export function semanticErrors(settings, { languages }) {
  const errors = [];
  for (const [name, s] of Object.entries(settings.surfaces)) {
    if (!languages.includes(s.language)) {
      errors.push({ path: `surfaces.${name}.language`, message: `no language preset "${s.language}" (known: ${languages.join(', ')})` });
    }
    if (s.kind !== 'ui' && s.signIn !== null && s.signIn !== undefined) {
      errors.push({ path: `surfaces.${name}.signIn`, message: 'is for ui surfaces only (a marketing site signs no one in)' });
    }
  }
  return errors;
}

/** The version problem, else the schema errors, then (when the schema passes) the semantic ones. */
export function validateSettings(raw, { schema = loadSchema(), pluginRoot = PLUGIN_ROOT } = {}) {
  const old = versionProblem(raw);
  if (old) return [{ path: 'version', message: old }];
  const errors = validate(raw, schema);
  if (errors.length) return errors;
  return semanticErrors(applyDefaults(raw, schema), { languages: presetNames('languages', pluginRoot) });
}

function invalid(settingsPath, errors) {
  if (errors.length === 1 && errors[0].path === 'version') return new HarnessError(`${settingsPath} ${errors[0].message}`);
  return new HarnessError(`${settingsPath} is incomplete or invalid (${errors.length} problem${errors.length === 1 ? '' : 's'}); ${SETUP} to rewrite it:`, {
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
export function runUrlCommand(command, { cwd, timeoutMs = 15000 }) {
  const result = spawnSync('/bin/sh', ['-c', command], { cwd, env: process.env, encoding: 'utf8', timeout: timeoutMs });
  if (result.error) return { error: `urlCommand failed to run: ${result.error.message}` };
  if (result.status !== 0) {
    const why = (result.stderr || '').trim().split('\n').pop() || `exit ${result.status}`;
    return { error: `urlCommand exited ${result.status}: ${why}` };
  }
  const url = result.stdout.trim().split('\n').pop()?.trim();
  if (!url) return { error: 'urlCommand printed nothing' };
  return { url };
}

function readJson(path) {
  try {
    return JSON.parse(readFileSync(path, 'utf8'));
  } catch {
    return null;
  }
}

const isDir = (p) => {
  try {
    return statSync(p).isDirectory();
  } catch {
    return false;
  }
};

/** A path relative to the project root with forward slashes ('.' for the root itself). */
export function relPath(root, abs) {
  const r = relative(root, abs);
  return r === '' ? '.' : r.split(sep).join('/');
}

/**
 * What the loader derives from a surface's folder: the framework (from its
 * package.json), the folder of its routes, and the glob of its source.
 */
export function surfaceLayout(projectRoot, rootAbs) {
  const framework = frameworkOf(readJson(join(rootAbs, 'package.json')));
  const candidates = [...(framework?.pages ?? []), ...ROUTE_FOLDERS];
  const pages = candidates.find((p) => isDir(join(rootAbs, p)));
  const rootRel = relPath(projectRoot, rootAbs);
  const prefix = rootRel === '.' ? '' : `${rootRel}/`;
  return {
    framework: framework?.name ?? 'none',
    preset: framework?.preset ?? 'none',
    pagesDir: pages ? join(rootAbs, pages) : rootAbs,
    srcGlob: isDir(join(rootAbs, 'src')) ? `${prefix}src/**` : `${prefix}**`,
  };
}

/** The surface the top-level values of the resolved config are read from: the named one, else the first site, else the first. */
export function primarySurface(settings, surface) {
  if (surface !== undefined) return surface;
  const entries = Object.entries(settings.surfaces);
  return (entries.find(([, s]) => s.kind === 'site') ?? entries[0])[0];
}

/**
 * The resolved settings: defaults filled, records resolved, presets merged, every
 * path absolute, placeholders substituted. `settings` has passed validateSettings.
 */
export async function resolveSettings(settings, ctx, { surface, port, runUrl = true, pluginRoot = PLUGIN_ROOT } = {}) {
  const root = ctx.projectRoot;
  const vars = { port, tree: ctx.tree };
  let names = Object.keys(settings.surfaces);
  if (surface !== undefined) {
    if (!(surface in settings.surfaces)) {
      throw new HarnessError(`surfaces.${surface}: no such surface in ${ctx.settingsPath} (it has: ${names.join(', ')}); ${SETUP} --surface ${surface} to add it`);
    }
    names = [surface];
  }
  const surfaces = {};
  const recordValuesOf = {};
  const warnings = [];
  for (const name of names) {
    const raw = settings.surfaces[name];
    const rootAbs = resolve(root, raw.root);
    const layout = surfaceLayout(root, rootAbs);
    const records = recordFiles(root, raw.records, raw.recordPaths);
    const values = recordValues(records);
    const s = {
      kind: raw.kind,
      root: rootAbs,
      records,
      recordPaths: structuredClone(raw.recordPaths),
      start: substitute(raw.start, vars),
      url: substitute(raw.url, vars),
      urlCommand: substitute(raw.urlCommand, vars),
      urlFrom: 'url',
      language: raw.language,
      languagePreset: await loadPreset('languages', raw.language, pluginRoot),
      checks: raw.checks.map((c) => substitute(c, vars)),
      signIn: raw.signIn,
      framework: layout.framework,
      frameworkPreset: await loadPreset('frameworks', layout.preset, pluginRoot),
      pagesDir: layout.pagesDir,
      srcGlob: layout.srcGlob,
      viewports: structuredClone(DEFAULTS.viewports[raw.kind]),
      canvasHex: values.canvasHex ?? DEFAULTS.canvasHex,
      craftBar: values.craftBar,
    };
    recordValuesOf[name] = values;
    if (s.urlCommand && runUrl) {
      s.urlFrom = 'urlCommand';
      const got = runUrlCommand(s.urlCommand, { cwd: root });
      if (got.url) s.url = got.url;
      else {
        s.url = null;
        s.urlError = got.error;
        warnings.push(`surfaces.${name}.url: ${got.error}`);
      }
    } else if (s.urlCommand) s.urlFrom = 'urlCommand';
    surfaces[name] = s;
  }

  const config = {
    settingsPath: ctx.settingsPath,
    projectRoot: root,
    mainTree: ctx.mainTree,
    tree: ctx.tree,
    stateDir: ctx.stateDir,
    userStateDir: join(homedir(), '.cache', 'design-harness', ctx.projectSlug),
    port: port ?? null,
    ...(surface !== undefined ? { surface } : {}),
    version: settings.version,
    surfaces,
    defaults: structuredClone(DEFAULTS),
  };
  const primary = primarySurface(settings, surface);
  addLegacyNames(config, surfaces[primary], recordValuesOf[primary], settings);
  return { config, warnings };
}

/*
 * ---------------------------------------------------------------------------
 * 1.0.0 names, derived. The tools and procedure docs not yet rewritten for the
 * version-2 settings read the resolved config by the 1.0.0 profile's key names;
 * addLegacyNames puts those names on the resolved config, each derived from the
 * version-2 file, the records layout and the plugin defaults. None of them is a
 * setting. They go when their last reader reads the version-2 names
 * (docs/settings.md → „Names kept from 1.0.0").
 * ---------------------------------------------------------------------------
 */
function addLegacyNames(config, primary, values, settings) {
  const r = primary.records;
  const exists = (p) => existsSync(p);
  const uiRoots = Object.values(settings.surfaces)
    .filter((s) => s.kind === 'ui')
    .map((s) => resolve(config.projectRoot, s.root));
  config.profilePath = config.settingsPath;
  config.language = primary.language;
  config.languagePreset = primary.languagePreset;
  config.product = {
    name: values.productName,
    oneParagraph: values.oneParagraph,
    factsFile: r.facts,
    facts: { stampPattern: DEFAULTS.facts.stampPattern, codePaths: uiRoots, countsCommand: null },
  };
  config.audience = {
    personasFile: r.personas,
    voiceFile: exists(r.voice) ? r.voice : null,
    voiceMaxAgeMonths: DEFAULTS.voice.maxAgeMonths,
    readerFile: r.reader,
  };
  config.calibration = { dir: r.calibration, verdictFolders: [...DEFAULTS.calibration.verdictFolders] };
  config.craftBar = {
    sites: [...primary.craftBar],
    maxAgeDays: DEFAULTS.craftBar.maxAgeDays,
    minCrops: DEFAULTS.craftBar.minCrops,
    minCropSites: DEFAULTS.craftBar.minCropSites,
  };
  config.copy = {
    examplesDir: r.copyExamples,
    model: DEFAULTS.copy.model,
    maxRequests: DEFAULTS.copy.maxRequests,
    modes: { site: { contextFrom: 'product.oneParagraph', readerSection: DEFAULTS.copy.readerSection, voiceSection: DEFAULTS.copy.voiceSection } },
  };
  config.images = { stylesDir: r.imageStyles, clipCap: DEFAULTS.images.clipCap };
  config.pictures = { appCapture: null };
  config.hooks = { isolation: 'worktree', landing: null, learnings: null, plan: null, factsRefresh: null, voiceRefresh: null, settle: null };
  for (const s of Object.values(config.surfaces)) {
    s.records.instructions = join(s.root, 'CLAUDE.md');
    s.records.siteRules = null;
    s.indexPage = DEFAULTS.indexPage;
    s.samplePages = [...DEFAULTS.samplePages];
    s.devServer = { start: s.start, url: s.url, urlCommand: s.urlCommand, env: {}, urlFrom: s.urlFrom, ...(s.urlError ? { urlError: s.urlError } : {}) };
    s.build = { gates: [...s.checks] };
    s.productionDomain = null;
    s.walks = null;
    s.inboundSources = [];
    s.login = null;
  }
}

/**
 * Loads, validates and resolves the settings of the project at `cwd`.
 * Throws a HarnessError naming the missing file, a version-1 file, or every invalid key.
 * `port`: a number, 'auto' (a free port is picked) or undefined ({port} stays).
 */
export async function loadConfig({ cwd = process.cwd(), surface, port, runUrl = true, pluginRoot = PLUGIN_ROOT } = {}) {
  const ctx = projectContext(cwd);
  const raw = readSettings(ctx.settingsPath, ctx.projectRoot);
  const schema = loadSchema(pluginRoot);
  const errors = validateSettings(raw, { schema, pluginRoot });
  if (errors.length) throw invalid(ctx.settingsPath, errors);
  let chosenPort = port;
  if (port === 'auto') chosenPort = await freePort();
  else if (port !== undefined && port !== null) {
    chosenPort = Number(port);
    if (!Number.isInteger(chosenPort) || chosenPort < 1 || chosenPort > 65535) throw new UsageError(`--port must be 1–65535 or "auto", got ${port}`);
  }
  return resolveSettings(applyDefaults(raw, schema), ctx, { surface, port: chosenPort, runUrl, pluginRoot });
}

function kindOf(path) {
  try {
    return statSync(path).isDirectory() ? 'dir' : 'file';
  } catch {
    return null;
  }
}

/**
 * Every path the resolved settings reference, with how its absence counts:
 * [{ key, path, want: 'file' | 'dir', absent: 'error' | 'warn' }]. The surface's
 * folders and every `recordPaths` entry must exist (a path the file records that
 * is gone makes the file stale); a record in the layout counts as RECORDS says.
 */
export function referencedFiles(config) {
  const refs = [];
  for (const [name, s] of Object.entries(config.surfaces)) {
    const at = `surfaces.${name}`;
    refs.push({ key: `${at}.root`, path: s.root, want: 'dir', absent: 'error' });
    refs.push({ key: `${at}.records`, path: s.records.folder, want: 'dir', absent: 'error' });
    for (const [key, rel] of Object.entries(s.recordPaths)) {
      const want = key in RECORDS ? RECORDS[key].want : 'dir';
      refs.push({ key: `${at}.recordPaths.${key}`, path: resolve(config.projectRoot, rel), want, absent: 'error' });
    }
    for (const [rec, def] of Object.entries(RECORDS)) {
      if (rec in s.recordPaths || def.absent === 'none') continue;
      if (def.kinds && !def.kinds.includes(s.kind)) continue;
      refs.push({ key: `${at}.records → ${rec}`, path: s.records[rec], want: def.want, absent: def.absent });
    }
  }
  return refs;
}

/**
 * `config check`: the file against the schema, then every referenced path.
 * Returns { settingsPath, errors: [string], warnings: [string], checked: n }.
 * Throws only when there is no file to check (or it is not JSON).
 */
export async function checkSettings({ cwd = process.cwd(), pluginRoot = PLUGIN_ROOT } = {}) {
  const ctx = projectContext(cwd);
  const raw = readSettings(ctx.settingsPath, ctx.projectRoot);
  const schema = loadSchema(pluginRoot);
  const invalidKeys = validateSettings(raw, { schema, pluginRoot });
  if (invalidKeys.length) {
    return { settingsPath: ctx.settingsPath, errors: invalidKeys.map((e) => `${e.path}: ${e.message}`), warnings: [], checked: 0 };
  }
  const { config } = await resolveSettings(applyDefaults(raw, schema), ctx, { runUrl: false, pluginRoot });
  const errors = [];
  const warnings = [];
  const refs = referencedFiles(config);
  for (const ref of refs) {
    const kind = kindOf(ref.path);
    let problem = null;
    if (!kind) problem = `${ref.path} does not exist`;
    else if (kind !== ref.want) problem = `${ref.path} is a ${kind === 'dir' ? 'directory' : 'file'}, expected a ${ref.want === 'dir' ? 'directory' : 'file'}`;
    if (problem) (ref.absent === 'error' ? errors : warnings).push(`${ref.key}: ${problem}`);
  }
  return { settingsPath: ctx.settingsPath, errors, warnings, checked: refs.length };
}

/**
 * The settings file's state for `doctor` and a skill's step 0:
 * { state: 'none' | 'old' | 'invalid' | 'stale' | 'ok', path, detail }.
 * `stale` means a path the file records is gone; `old`, a version-1 file.
 * Null outside a git repository.
 */
export async function settingsStatus({ cwd = process.cwd(), pluginRoot = PLUGIN_ROOT } = {}) {
  let ctx;
  try {
    ctx = projectContext(cwd);
  } catch {
    return null;
  }
  const path = ctx.settingsPath;
  if (!existsSync(path)) return { state: 'none', path, detail: `no ${path}` };
  let raw;
  try {
    raw = JSON.parse(readFileSync(path, 'utf8'));
  } catch (err) {
    return { state: 'invalid', path, detail: `${path} is not valid JSON (${err.message})` };
  }
  const old = versionProblem(raw);
  if (old) return { state: 'old', path, detail: `${path} ${old.split(':')[0]}` };
  const r = await checkSettings({ cwd, pluginRoot });
  if (r.checked === 0 && r.errors.length) return { state: 'invalid', path, detail: `${path}: ${r.errors[0]}${r.errors.length > 1 ? ` (and ${r.errors.length - 1} more)` : ''}` };
  if (r.errors.length) return { state: 'stale', path, detail: `${path}: ${r.errors[0]}${r.errors.length > 1 ? ` (and ${r.errors.length - 1} more)` : ''}` };
  const list = Object.entries(raw.surfaces)
    .map(([n, s]) => `${n} (${s.kind})`)
    .join(', ');
  return { state: 'ok', path, detail: `${path}: version 2, ${list}${r.warnings.length ? `; ${r.warnings.length} warning(s) in \`design-harness config check\`` : ''}` };
}

/** The resolved config as `key.path: value` lines (arrays and empty objects inline as JSON). */
export function flatten(value, prefix = '') {
  if (value === null || typeof value !== 'object' || Array.isArray(value) || Object.keys(value).length === 0) {
    const shown = typeof value === 'string' ? value : JSON.stringify(value);
    return [`${prefix}: ${shown}`];
  }
  return Object.entries(value).flatMap(([k, v]) => flatten(v, prefix ? `${prefix}.${k}` : k));
}
