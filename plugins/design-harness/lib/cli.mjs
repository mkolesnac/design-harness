/**
 * The dispatcher behind bin/design-harness. `route` decides what an argv asks
 * for; `main` does it and returns the exit code.
 *
 *   design-harness setup [--surface <name>] [--yes] [--dry-run] [--json] [--set …] [--drop …]
 *   design-harness setup --help         its usage (lib/setup.mjs's header comment)
 *   design-harness config show [--surface <name>] [--json] [--port <n>|auto] [--wait <seconds>]
 *   design-harness config check        (also has git ignore the folders runs write into a tree)
 *   design-harness docs path <name> | docs list
 *   design-harness doctor
 *   design-harness <tool> [args]        one row of lib/tools.mjs each
 *   design-harness <tool> --help        the tool's header comment (not impeccable)
 *   design-harness help
 *
 * Exit codes: 0 done · 1 the command failed (a missing, version-1 or invalid settings file, a missing
 * file, a failed check) · 2 used wrongly · 127 the tool is not in this copy of
 * the plugin · otherwise the tool's own exit code.
 */
import { spawn } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { constants } from 'node:os';
import { join } from 'node:path';

import { checkSettings, flatten, loadConfig, settingsStatus } from './config.mjs';
import { docPath, listDocs } from './docs.mjs';
import { formatDoctor, runDoctor } from './doctor.mjs';
import { HarnessError, UsageError } from './errors.mjs';
import { projectContext, projectRoot } from './projectRoot.mjs';
import { excludeRunFolders, runSetup, terminalAsk } from './setup.mjs';
import { TOOLS } from './tools.mjs';

export const BUILTINS = ['setup', 'config', 'docs', 'doctor', 'help'];

export function usage(pluginRoot, tools = TOOLS) {
  const width = Math.max(10, ...tools.map((t) => t.name.length));
  return [
    'usage: design-harness <command> [args]',
    '',
    '  setup [--surface <name>] [--yes] [--dry-run] [--json] [--set <s>.<key>=<v>] [--drop <s>]',
    '                       detect the surfaces, ask the owner, write design-harness.json (setup --help)',
    '  config show [--surface <name>] [--json] [--port <n>|auto] [--wait <seconds>]',
    '                       the resolved settings (records, defaults and presets merged, paths absolute)',
    '  config check         validate design-harness.json and every path it records',
    '  docs path <name>     the absolute path of a plugin doc (engine/steps, site/core, …)',
    '  docs list            every plugin doc name',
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
  if (tool && tool.name !== 'impeccable' && args.length === 1 && (args[0] === '--help' || args[0] === '-h')) {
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

async function configCommand(args, io) {
  const [sub, ...rest] = args;
  if (sub === 'show') {
    const opts = parseShowArgs(rest);
    const load = () => loadConfig({ cwd: io.cwd, surface: opts.surface, port: opts.port, pluginRoot: io.pluginRoot });
    const got = opts.wait === undefined ? { ...(await load()), answered: true } : await waitForUrl({ load, surface: opts.surface, seconds: opts.wait });
    const { config, warnings } = got;
    for (const w of warnings) io.err(`design-harness: warning: ${w}`);
    if (opts.json) io.out(JSON.stringify(config, null, 2));
    else io.out(flatten(config).join('\n'));
    if (!got.answered) {
      io.err(`design-harness: nothing answered at surfaces.${opts.surface}.url (${config.surfaces?.[opts.surface]?.url ?? 'no URL'}) within ${opts.wait} s`);
      return 1;
    }
    return 0;
  }
  if (sub === 'check') {
    if (rest.length) throw new UsageError(`config check takes no arguments (got ${rest.join(' ')})`);
    let excluded = [];
    try {
      excluded = excludeRunFolders(projectContext(io.cwd).projectRoot);
    } catch {
      // not a git clone: nothing to have git ignore
    }
    if (excluded.length) io.out(`git now ignores ${excluded.join(', ')} in this clone (added to its .git/info/exclude): design runs write them into the tree.`);
    const { settingsPath, errors, warnings, checked } = await checkSettings({ cwd: io.cwd, pluginRoot: io.pluginRoot });
    for (const w of warnings) io.out(`warning: ${w}`);
    for (const e of errors) io.out(`error: ${e}`);
    if (errors.length) {
      io.out(`config check: ${settingsPath}: ${errors.length} error(s), ${warnings.length} warning(s); run \`design-harness setup\` to rewrite it`);
      return 1;
    }
    io.out(`config check: ${settingsPath} is valid; ${checked} referenced path(s) checked, ${warnings.length} warning(s)`);
    return 0;
  }
  throw new UsageError(`config: unknown subcommand "${sub ?? ''}" (show, check)`);
}

function docsCommand(args, io) {
  const [sub, ...rest] = args;
  if (sub === 'list') {
    if (rest.length) throw new UsageError('docs list takes no arguments');
    const names = listDocs(io.pluginRoot);
    if (names.length) io.out(names.join('\n'));
    else io.err(`design-harness: no docs yet under ${join(io.pluginRoot, 'docs')}`);
    return 0;
  }
  if (sub === 'path') {
    if (rest.length !== 1) throw new UsageError('usage: design-harness docs path <name>');
    io.out(docPath(io.pluginRoot, rest[0]));
    return 0;
  }
  throw new UsageError(`docs: unknown subcommand "${sub ?? ''}" (path, list)`);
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
  const checks = await runDoctor({ pluginRoot: io.pluginRoot, env: io.env, settings, projectRoot: root });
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
    if (r.command === 'setup') return await runSetup(r.args, { ...ctx, ask: 'ask' in ctx ? ctx.ask : terminalAsk() });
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
