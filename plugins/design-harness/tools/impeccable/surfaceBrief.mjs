/**
 * `design-harness impeccable surface-brief <path|list|read> [target]`: the surface briefs
 * Impeccable kept in `.impeccable/surfaces/`, read only. `context` points an agent here
 * where briefs exist but none was picked for the target.
 *
 * Derived from Impeccable 0.1.18 (github.com/pbakaus/impeccable, Apache-2.0):
 * crates/context/src/surface_brief_cli.rs. Changed from the engine: `write` is refused
 * (a run of the plugin records its decisions in the project's own records, never in a
 * brief), and the usage line names `design-harness impeccable`.
 */
import { relative } from 'node:path';

import { listSurfaceBriefs, resolveProjectRoot, resolveSurfaceBrief, surfaceBriefPathForTarget } from './project.mjs';

const summary = (b, projectRoot) => ({ slug: b.slug ?? null, path: relative(projectRoot, b.path ?? ''), primaryTarget: b.primaryTarget ?? null, relatedTargets: b.relatedTargets });

/** Runs `surface-brief` with the arguments after the verb; `io` = { cwd, env, out, err }; returns the exit code. */
export async function runSurfaceBrief(args, io) {
  const { cwd, env } = io;
  const [command] = args;
  const target = args[1] ? args[1] : null;
  const projectRoot = resolveProjectRoot(cwd, { targetPath: target }, env);
  if (command === 'path') {
    const fp = surfaceBriefPathForTarget(target, projectRoot);
    if (fp === null) {
      io.err('surface brief path requires a concrete target\n');
      return 1;
    }
    io.out(`${relative(cwd, fp) || fp}\n`);
    return 0;
  }
  if (command === 'list') {
    io.out(`${JSON.stringify(listSurfaceBriefs(projectRoot).map((b) => summary(b, projectRoot)), null, 2)}\n`);
    return 0;
  }
  if (command === 'read') {
    const r = resolveSurfaceBrief(projectRoot, target);
    if (r.brief) {
      io.out(r.brief.text);
      return 0;
    }
    if (r.candidates.length) io.err(`${JSON.stringify(r.candidates.map((b) => summary(b, projectRoot)), null, 2)}\n`);
    return 2;
  }
  if (command === 'write') {
    io.err('surface-brief write: not used by this plugin; a run records its decisions in the project\'s own records\n');
    return 2;
  }
  io.err('usage: design-harness impeccable surface-brief <path|list|read> [target]\n');
  return 1;
}
