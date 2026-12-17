#!/usr/bin/env node
/**
 * impeccable — the jobs Impeccable's guides call, answered by the plugin.
 *
 *   design-harness impeccable context [--target <path>]
 *   design-harness impeccable concept-seed [--scope surface|direction] [--mode <mode>] [--from <key or seed reference>] [--reroll <n>] …
 *   design-harness impeccable critique-storage <subcommand> …
 *   design-harness impeccable generate-image --prompt "…" | --prompt-file <file> --out <file> …
 *   design-harness impeccable surface-brief <path|list|read> [target]
 *   design-harness impeccable detect … · live-server … · engine-probe
 *
 * context, concept-seed, critique-storage, generate-image and surface-brief (read only) run here, in the
 * plugin's own code, and print what Impeccable's engine 0.1.18 printed for them
 * (their files say what changed). Detection (`detect`, the `live-server` overlay
 * and the `engine-probe` handshake doctor uses) still goes to the vendored
 * launcher, skills/impeccable/scripts/impeccable, which downloads and verifies
 * the engine on first use. Any other verb is refused: the plugin does not use it.
 * Nothing here contacts impeccable.style.
 *
 * Exit codes: the job's own (0 done · 1 bad arguments or a failed job); a verb
 * the plugin does not route exits 2.
 */
import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

/** The verbs answered in the plugin's own code, each a module and its function. */
export const OWN_VERBS = {
  context: ['./context.mjs', 'runContext'],
  'concept-seed': ['./conceptSeed.mjs', 'runConceptSeed'],
  'critique-storage': ['./critiqueStorage.mjs', 'runCritiqueStorage'],
  'generate-image': ['./generateImage.mjs', 'runGenerateImage'],
  'surface-brief': ['./surfaceBrief.mjs', 'runSurfaceBrief'],
};

/** Whether a verb goes to the downloaded engine: detection only. */
export const isEngineVerb = (verb) => verb === 'detect' || verb === 'engine-probe' || verb.startsWith('live');

/** What `argv` asks for: { kind: 'own' | 'engine' | 'refused', verb, args }. */
export function routeVerb(argv) {
  const [verb, ...args] = argv;
  if (verb === undefined || verb === '--help' || verb === '-h' || verb === 'help') return { kind: 'help' };
  if (Object.hasOwn(OWN_VERBS, verb)) return { kind: 'own', verb, args };
  if (isEngineVerb(verb)) return { kind: 'engine', verb, args: argv };
  return { kind: 'refused', verb };
}

export const USAGE = `usage: design-harness impeccable <verb> …
  answered by the plugin: ${Object.keys(OWN_VERBS).join(', ')}
  sent to Impeccable's engine (detection): detect, live-server, engine-probe`;

/** The plugin root: DESIGN_HARNESS_PLUGIN_ROOT from the dispatcher, else two folders up from this file. */
export function pluginRoot(env) {
  return env.DESIGN_HARNESS_PLUGIN_ROOT || resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
}

/** Runs a routed verb; resolves to the exit code. */
export async function main(argv, { cwd = process.cwd(), env = process.env, out = (t) => process.stdout.write(t), err = (t) => process.stderr.write(t) } = {}) {
  const r = routeVerb(argv);
  if (r.kind === 'help') {
    out(`${USAGE}\n`);
    return argv.length === 0 ? 2 : 0;
  }
  if (r.kind === 'refused') {
    err(`impeccable: "${r.verb}" is not a verb this plugin uses.\n${USAGE}\n`);
    return 2;
  }
  if (r.kind === 'own') {
    const [file, fn] = OWN_VERBS[r.verb];
    const mod = await import(new URL(file, import.meta.url));
    return mod[fn](r.args, { cwd, env, out, err });
  }
  const launcher = join(pluginRoot(env), 'skills', 'impeccable', 'scripts', 'impeccable');
  if (!existsSync(launcher)) {
    err(`impeccable: the vendored Impeccable launcher is missing from this copy of the plugin (expected ${launcher}); reinstall the plugin\n`);
    return 127;
  }
  return new Promise((done) => {
    const child = spawn(launcher, r.args, { cwd, env, stdio: 'inherit' });
    child.on('error', (e) => {
      err(`impeccable: could not start ${launcher}: ${e.message}\n`);
      done(127);
    });
    child.on('exit', (code, signal) => done(code ?? (signal ? 128 : 1)));
  });
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  process.exitCode = await main(process.argv.slice(2));
}
