/**
 * The surface a tool runs for, and the defaults it takes from it: the
 * framework's dev strip, the viewports, the canvas colour and the records it
 * reads.
 *
 * A tool takes `--surface <name>`; without it the settings file's first `site`
 * surface is used, else its first surface. Outside a project — no git
 * repository, or no design-harness.json at its root — a tool still runs on its own built-in defaults (a folder of mocks needs
 * no settings); `--surface` then is an error. A settings file that is present but
 * version 1 or invalid is always an error, naming every bad key.
 */
import { existsSync } from 'node:fs';

import { loadConfig, PLUGIN_ROOT, primarySurface } from '../config.mjs';
import { HarnessError, UsageError } from '../errors.mjs';
import { projectContext } from '../projectRoot.mjs';

/**
 * Takes `--surface <name>` (or `--surface=<name>`) out of `argv`. Returns
 * `{ surface, rest }`; `surface` is undefined when the option is absent.
 * Throws a UsageError when it has no value or is given twice.
 */
export function takeSurfaceOption(argv) {
  const rest = [];
  let surface;
  for (let i = 0; i < argv.length; i += 1) {
    const a = argv[i];
    let value;
    if (a === '--surface') {
      value = argv[i + 1];
      i += 1;
    } else if (a.startsWith('--surface=')) {
      value = a.slice('--surface='.length);
    } else {
      rest.push(a);
      continue;
    }
    if (value === undefined || value === '' || value.startsWith('--')) throw new UsageError('--surface needs the name of a surface of the settings file');
    if (surface !== undefined) throw new UsageError('--surface is given twice');
    surface = value;
  }
  return { surface, rest };
}

/**
 * The project's settings resolved for one surface, or null when the working
 * directory has no settings file. Returns `{ name, surface, config }`.
 */
export async function resolveSurface({ cwd = process.cwd(), surface, pluginRoot = PLUGIN_ROOT } = {}) {
  let ctx = null;
  try {
    ctx = projectContext(cwd);
  } catch {
    ctx = null;
  }
  if (!ctx || !existsSync(ctx.settingsPath)) {
    if (surface !== undefined) {
      const where = ctx ? `${ctx.settingsPath} does not exist; write it as docs/settings.md → „Writing the settings" says` : `${cwd} is not inside a git repository`;
      throw new HarnessError(`--surface ${surface}: no settings file to read it from (${where})`);
    }
    return null;
  }
  const { config: all } = await loadConfig({ cwd, runUrl: false, pluginRoot });
  const names = Object.keys(all.surfaces);
  const name = primarySurface(all, surface);
  if (!(name in all.surfaces)) {
    throw new HarnessError(`surfaces.${name}: no such surface in ${all.settingsPath} (it has: ${names.join(', ')})`);
  }
  return { name, surface: all.surfaces[name], config: all };
}

/**
 * The URL the surface's server answers at: `base` where the run names one, else
 * the surface's resolved `url` (its `urlCommand` run). Throws a HarnessError
 * (exit 1) naming `--base` where the surface has no URL a run can use.
 */
export async function surfaceBase(found, base, { cwd = process.cwd() } = {}) {
  if (base) return base;
  const { config } = await loadConfig({ cwd, surface: found.name, runUrl: true });
  const s = config.surfaces[found.name];
  if (!s.url && s.urlCommand?.includes('{port}')) {
    throw new HarnessError(`surfaces.${found.name}.urlCommand needs the run's {port}: give --base <the URL the surface's server answers at>`);
  }
  if (!s.url) throw new HarnessError(`surfaces.${found.name}.url: ${s.urlError ?? 'no URL'}; start the surface's server, or give --base <its URL>`);
  if (s.url.includes('{port}')) {
    throw new HarnessError(`surfaces.${found.name}.url is ${s.url}: give --base <the URL the surface's server answers at> (its {port} is the run's)`);
  }
  return s.url.replace(/\/+$/, '');
}

/**
 * A tool's arguments with `--base <the surface's URL>` in front where the run
 * names no `--base` of its own and a surface was resolved: a tool that takes
 * `--surface` needs no `--base` for a surface whose URL the settings give.
 * Without a surface (no settings file) the arguments are returned as they are.
 */
export async function withSurfaceBase(found, argv, opts = {}) {
  if (!found || argv.includes('--base')) return argv;
  return ['--base', await surfaceBase(found, undefined, opts), ...argv];
}

/** `surfaces.<s>.viewports.default`, or `fallback` without a surface. */
export function defaultViewports(found, fallback) {
  return found ? [...found.surface.viewports.default] : [...fallback];
}

/** `[surfaces.<s>.viewports.judging]`, or `fallback` without a surface. */
export function judgingViewport(found, fallback) {
  return found ? found.surface.viewports.judging : fallback;
}

/** `surfaces.<s>.canvasHex`, or `fallback` without a surface. */
export function canvasHex(found, fallback) {
  return found ? found.surface.canvasHex : fallback;
}

/**
 * Runs a tool's `main` and exits with the code it returns. A HarnessError is
 * printed as `<tool>: <message>` (and its detail lines) and exits 1 (a usage
 * error, an unusable settings file) or its own code; anything else exits 2.
 */
export function runMain(tool, main) {
  Promise.resolve()
    .then(main)
    .then((code) => {
      if (Number.isInteger(code)) process.exit(code);
    })
    .catch((err) => {
      if (err instanceof HarnessError) {
        console.error(`${tool}: ${err.message}`);
        for (const d of err.details) console.error(`  ${d}`);
        // A tool's own convention: 1 for bad arguments or an unusable settings file.
        process.exit(err instanceof UsageError ? 1 : err.exitCode);
      }
      console.error(`${tool}: ${err && err.message ? err.message : err}`);
      process.exit(2);
    });
}
