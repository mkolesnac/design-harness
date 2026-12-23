/**
 * The dispatcher behind bin/design-harness. `route` decides what an argv asks
 * for; `main` does it and returns the exit code.
 *
 * Every command is Claude's: the owner starts the plugin's skills, and the skills
 * call these (docs/settings.md → „The commands the skills call").
 *
 *   design-harness setup (--dry-run | --yes) [--surface <name>] [--json] [--set …] [--drop …]
 *   design-harness setup --help         its usage (lib/setup.mjs's header comment)
 *   design-harness config show [--surface <name>] [--json] [--port <n>|auto] [--wait <seconds>]
 *                                       (checks the settings first, and has git ignore the
 *                                       folders runs write into a tree)
 *   design-harness docs path <name>
 *   design-harness docs reads <name>…
 *   design-harness doctor               (makes the empty key file where there is none)
 *   design-harness <tool> [args]        one row of lib/tools.mjs each
 *   design-harness <tool> --help        the tool's header comment
 *   design-harness help
 *
 * Exit codes: 0 done · 1 the command failed (a missing, version-1 or invalid settings file, a missing
 * file, a failed check) · 2 used wrongly · 127 the tool is not in this copy of
 * the plugin · otherwise the tool's own exit code.
 */
import { spawn } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { constants, homedir } from 'node:os';
import { join } from 'node:path';

import { checkSettings, flatten, loadConfig, settingsStatus } from './config.mjs';
import { IMPROVE_COMMANDS } from './defaults.mjs';
import { docPath, docReads } from './docs.mjs';
import { formatDoctor, runDoctor } from './doctor.mjs';
import { HarnessError, UsageError } from './errors.mjs';
import { ensureKeysFile, keysFile, withKeys } from './keys.mjs';
import { projectContext, projectRoot } from './projectRoot.mjs';
import { excludeRunFolders, runSetup } from './setup.mjs';
import { TOOLS } from './tools.mjs';

export const BUILTINS = ['setup', 'config', 'docs', 'doctor', 'help'];

export function usage(pluginRoot, tools = TOOLS) {
  const width = Math.max(10, ...tools.map((t) => t.name.length));
  return [
    'usage: design-harness <command> [args]',
    '',
    '  setup (--dry-run | --yes) [--surface <name>] [--json] [--set <s>.<key>=<v>] [--drop <s>]',
    '                       detect the surfaces (--dry-run), or write design-harness.json (--yes) (setup --help)',
    '  config show [--surface <name>] [--json] [--port <n>|auto] [--wait <seconds>]',
    '                       check the settings and every record they point to, then print them resolved',
    '  docs path <name>     the absolute path of a plugin doc (engine/steps, site/core, …)',
    '  docs reads <name>…   the Read calls that load those docs whole, to make in one message (skills/improve-site names a skill)',
    '  doctor               check the prerequisites and say what is degraded without each',
    '  help                 this text',
    '',
    'tools:',
    ...tools.map((t) => `  ${t.name.padEnd(width)}  ${t.summary}`),
    '',
    `plugin root: ${pluginRoot}`,
  ].join('\n');
}

/**
 * What `argv` asks for: { kind: 'help' | 'builtin' | 'tool' | 'unknown', … }.
 * A tool row's name wins over nothing: built-in names are reserved.
 */
export function route(argv, tools = TOOLS) {
  const [name, ...args] = argv;
  if (name === undefined) return { kind: 'help', exitCode: 2 };
  if (name === 'help' || name === '--help' || name === '-h') return { kind: 'help', exitCode: 0 };
  if (BUILTINS.includes(name)) return { kind: 'builtin', command: name, args };
  const tool = tools.find((t) => t.name === name);
  if (tool && args.length === 1 && (args[0] === '--help' || args[0] === '-h')) {
    return { kind: 'toolHelp', tool };
  }
  if (tool) return { kind: 'tool', tool, args };
  return { kind: 'unknown', name };
}

/**
 * A tool's help: the comment block at the head of its program (after the
 * shebang), comment markers stripped — each tool documents its usage there.
 */
export function toolHeader(source) {
  const lines = source.split('\n');
  let i = lines[0]?.startsWith('#!') ? 1 : 0;
  const out = [];
  if (lines[i]?.trim().startsWith('/**')) {
    for (i += 1; i < lines.length && !lines[i].trim().startsWith('*/'); i++) out.push(lines[i].replace(/^\s*\* ?/, ''));
  } else {
    const marker = lines[i]?.trim().startsWith('//') ? /^\s*\/\/ ?/ : /^\s*# ?/;
    for (; i < lines.length && marker.test(lines[i]) && lines[i].trim() !== ''; i++) out.push(lines[i].replace(marker, ''));
  }
  return out.join('\n').trim();
}

/** Parses `config show` flags. */
export function parseShowArgs(args) {
  const opts = { json: false };
  for (let i = 0; i < args.length; i++) {
    const a = args[i];
    const [flag, inline] = a.startsWith('--') && a.includes('=') ? [a.slice(0, a.indexOf('=')), a.slice(a.indexOf('=') + 1)] : [a, undefined];
    const value = () => {
      const v = inline ?? args[++i];
      if (v === undefined || v === '') throw new UsageError(`${flag} needs a value`);
      return v;
    };
    if (flag === '--json') opts.json = true;
    else if (flag === '--surface') opts.surface = value();
    else if (flag === '--port') opts.port = value();
    else if (flag === '--wait') {
      const v = value();
      if (!/^\d+$/.test(v) || Number(v) < 1) throw new UsageError(`--wait takes a number of seconds (got ${v})`);
      opts.wait = Number(v);
    } else throw new UsageError(`config show: unknown argument "${a}" (takes --surface <name>, --json, --port <n>|auto, --wait <seconds>)`);
  }
  if (opts.wait !== undefined && !opts.surface) throw new UsageError('config show --wait needs --surface <name>: it waits for that surface\'s URL');
  if (opts.wait !== undefined && opts.port === 'auto') throw new UsageError('config show --wait takes the port the server was started on (--port <n>), not --port auto');
  return opts;
}

/** Whether anything answers at a URL over HTTP (any status counts). */
export async function answers(url, timeoutMs = 3000) {
  try {
    await fetch(url, { method: 'GET', redirect: 'manual', signal: AbortSignal.timeout(timeoutMs) });
    return true;
  } catch {
    return false;
  }
}

/**
 * `config show --wait <seconds>`: resolves the settings again — running the surface's
 * urlCommand again — until a server answers at its URL, for at most that long, in one
 * command (a run waits on it, never in a loop of its own). Returns the last resolution
 * and whether it answered.
 */
export async function waitForUrl({ load, surface, seconds, probe = answers, pause = (ms) => new Promise((r) => setTimeout(r, ms)), now = Date.now }) {
  const deadline = now() + seconds * 1000;
  for (;;) {
    const got = await load();
    const url = got.config.surfaces?.[surface]?.url;
    if (url && (await probe(url))) return { ...got, answered: true };
    if (now() >= deadline) return { ...got, answered: false };
    await pause(2000);
  }
}

/**
 * `config show`'s check, before anything is printed: the file against the schema and
 * every path it records. An out-of-date file throws a HarnessError saying to write the
 * settings again. A surface with no PRODUCT.md throws only where `--surface` names it
 * (the improve command of its kind writes its records first); any other is a warning, so a run on
 * one surface is not stopped by another's missing records. Returns the warnings,
 * those of `surface` alone where one is named.
 */
export async function checkBeforeShow({ cwd, pluginRoot, surface }) {
  const { settingsPath, errors, warnings, kinds } = await checkSettings({ cwd, pluginRoot });
  const isNoRecords = (e) => /^surfaces\.[^.]+\.records → product: /.test(e);
  const stale = errors.filter((e) => !isNoRecords(e));
  if (stale.length) {
    throw new HarnessError(`${settingsPath} is out of date (${stale.length} problem${stale.length === 1 ? '' : 's'}); write it again as docs/settings.md → „Writing the settings" says:`, { details: errors });
  }
  const noRecords = errors.filter(isNoRecords);
  const command = (e) => `\`${IMPROVE_COMMANDS[kinds[e.split('.')[1]]]}\``;
  const named = noRecords.filter((e) => e.split('.')[1] === surface);
  if (named.length) {
    throw new HarnessError(`no records for ${surface}: a surface without PRODUCT.md has nothing to judge against; ${command(named[0])} writes its records first:`, { details: named });
  }
  const all = [...noRecords.map((e) => `surfaces.${e.split('.')[1]}: no records for ${e.split('.')[1]} (${e.slice(e.indexOf(': ') + 2)}); ${command(e)} writes them first`), ...warnings];
  return surface === undefined ? all : all.filter((w) => w.startsWith(`surfaces.${surface}.`) || w.startsWith(`surfaces.${surface}:`));
}

/**
 * Whether each image key is set (never its value): the environment the dispatcher
 * filled from the key file, and fal's own key file for FAL_KEY.
 */
export function imageKeys(env, exists = existsSync, read = (p) => readFileSync(p, 'utf8')) {
  const set = (name) => (env[name] || '').trim() !== '';
  const falFile = join(env.HOME || homedir(), '.config', 'fal', 'key');
  let falFromFile = false;
  try {
    falFromFile = exists(falFile) && read(falFile).trim() !== '';
  } catch {
    // an unreadable key file holds no key
  }
  return { OPENAI_API_KEY: set('OPENAI_API_KEY'), FAL_KEY: set('FAL_KEY') || falFromFile };
}

async function configCommand(args, io) {
  const [sub, ...rest] = args;
  if (sub !== 'show') throw new UsageError(`config: unknown subcommand "${sub ?? ''}" (show)`);
  const opts = parseShowArgs(rest);
  try {
    const excluded = excludeRunFolders(projectContext(io.cwd).projectRoot);
    if (excluded.length) io.err(`design-harness: git now ignores ${excluded.join(', ')} in this clone (added to its .git/info/exclude): design runs write them into the tree.`);
  } catch {
    // not a git clone: nothing to have git ignore, and the check below says so
  }
  const checked = await checkBeforeShow({ cwd: io.cwd, pluginRoot: io.pluginRoot, surface: opts.surface });
  const load = () => loadConfig({ cwd: io.cwd, surface: opts.surface, port: opts.port, pluginRoot: io.pluginRoot });
  const got = opts.wait === undefined ? { ...(await load()), answered: true } : await waitForUrl({ load, surface: opts.surface, seconds: opts.wait });
  const { config, warnings } = got;
  config.imageKeys = imageKeys(io.env);
  for (const w of [...checked, ...warnings]) io.err(`design-harness: warning: ${w}`);
  if (opts.json) io.out(JSON.stringify(config, null, 2));
  else io.out(flatten(config).join('\n'));
  if (!got.answered) {
    io.err(`design-harness: nothing answered at surfaces.${opts.surface}.url (${config.surfaces?.[opts.surface]?.url ?? 'no URL'}) within ${opts.wait} s`);
    return 1;
  }
  return 0;
}

function docsCommand(args, io) {
  const [sub, ...rest] = args;
  if (sub === 'reads') {
    if (!rest.length) throw new UsageError('usage: design-harness docs reads <name>…');
    const reads = docReads(io.pluginRoot, rest);
    io.out(`${reads.length} Read call${reads.length === 1 ? '' : 's'}, all to be made in one message:`);
    for (const r of reads) io.out(JSON.stringify({ file_path: r.path, offset: r.offset, limit: r.limit }));
    return 0;
  }
  if (sub !== 'path') throw new UsageError(`docs: unknown subcommand "${sub ?? ''}" (path, reads)`);
  if (rest.length !== 1) throw new UsageError('usage: design-harness docs path <name>');
  io.out(docPath(io.pluginRoot, rest[0]));
  return 0;
}

async function doctorCommand(args, io) {
  if (args.length) throw new UsageError('doctor takes no arguments');
  // Outside a git repository there is no settings line.
  const settings = await settingsStatus({ cwd: io.cwd, pluginRoot: io.pluginRoot });
  let root = null;
  try {
    root = projectRoot(io.cwd);
  } catch {
    // outside a git repository: only the user's skills folder is looked in
  }
  // The key file is made, empty, where there is none: the one file the owner fills.
  const made = ensureKeysFile(io.env);
  const keysPath = keysFile(io.env);
  const checks = await runDoctor({ pluginRoot: io.pluginRoot, env: io.env, settings, projectRoot: root, keysFrom: io.keysFrom ?? {}, keysPath });
  if (made) io.out(`made the key file ${keysPath} (empty, readable by its owner alone): the image keys go there`);
  const { lines, exitCode } = formatDoctor(checks);
  io.out(lines.join('\n'));
  return exitCode;
}

/** The command line a tool row runs, or a HarnessError when its program is absent. */
export function toolCommand(tool, args, pluginRoot) {
  const program = join(pluginRoot, tool.path);
  if (!existsSync(program)) {
    throw new HarnessError(`${tool.name}: ${tool.missing || `${tool.path} is not in this copy of the plugin`}`, { exitCode: 127 });
  }
  if (tool.run === 'node') return { cmd: process.execPath, args: [program, ...args] };
  if (tool.run === 'sh') return { cmd: 'sh', args: [program, ...args] };
  if (tool.run === 'exec') return { cmd: program, args };
  throw new Error(`tool table: ${tool.name} has an unknown run kind "${tool.run}"`);
}

/** Runs a tool row with the caller's cwd and stdio; resolves to its exit code. */
export function runTool(tool, args, { pluginRoot, cwd = process.cwd(), env = process.env, stdio = 'inherit' }) {
  const { cmd, args: argv } = toolCommand(tool, args, pluginRoot);
  return new Promise((resolveCode, reject) => {
    const child = spawn(cmd, argv, { cwd, env: { ...env, DESIGN_HARNESS_PLUGIN_ROOT: pluginRoot }, stdio });
    // The terminal's Ctrl-C reaches the child directly; the dispatcher waits for it.
    const ignore = () => {};
    const forward = (sig) => child.kill(sig);
    process.on('SIGINT', ignore);
    process.on('SIGTERM', forward);
    const done = () => {
      process.off('SIGINT', ignore);
      process.off('SIGTERM', forward);
    };
    child.on('error', (err) => {
      done();
      reject(new HarnessError(`${tool.name}: could not start ${cmd}: ${err.message}`));
    });
    child.on('close', (code, signal) => {
      done();
      resolveCode(code ?? 128 + (constants.signals[signal] || 0));
    });
  });
}

/**
 * Runs the command `argv` asks for and returns its exit code. `io` carries the
 * plugin root, the working directory, the environment and the two writers.
 */
export async function main(argv, io) {
  const ctx = {
    cwd: process.cwd(),
    env: process.env,
    out: (s) => process.stdout.write(`${s}\n`),
    err: (s) => process.stderr.write(`${s}\n`),
    tools: TOOLS,
    ...io,
  };
  // The user's key file fills the keys the environment lacks, for every tool started
  // and for doctor (lib/keys.mjs).
  const keys = withKeys(ctx.env);
  ctx.keysFrom = keys.from;
  ctx.env = keys.env;
  const r = route(argv, ctx.tools);
  try {
    if (r.kind === 'help') {
      (r.exitCode === 0 ? ctx.out : ctx.err)(usage(ctx.pluginRoot, ctx.tools));
      return r.exitCode;
    }
    if (r.kind === 'unknown') throw new UsageError(`unknown command "${r.name}" (run \`design-harness help\` for the list)`);
    if (r.kind === 'toolHelp') {
      const file = join(ctx.pluginRoot, r.tool.path);
      if (!existsSync(file)) throw new HarnessError(`${r.tool.name}: ${r.tool.missing || `${r.tool.path} is not in this copy of the plugin`}`, { exitCode: 127 });
      ctx.out(toolHeader(readFileSync(file, 'utf8')) || r.tool.summary);
      return 0;
    }
    if (r.kind === 'tool') return await runTool(r.tool, r.args, { pluginRoot: ctx.pluginRoot, cwd: ctx.cwd, env: ctx.env, stdio: ctx.stdio });
    if (r.command === 'setup') return await runSetup(r.args, ctx);
    if (r.command === 'config') return await configCommand(r.args, ctx);
    if (r.command === 'docs') return docsCommand(r.args, ctx);
    if (r.command === 'doctor') return await doctorCommand(r.args, ctx);
    throw new Error(`unrouted command ${r.command}`);
  } catch (err) {
    if (err instanceof HarnessError) {
      ctx.err(`design-harness: ${err.message}`);
      for (const d of err.details) ctx.err(`  ${d}`);
      return err.exitCode;
    }
    throw err;
  }
}
