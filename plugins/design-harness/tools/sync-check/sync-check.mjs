#!/usr/bin/env node
/**
 * sync-check — whether the app changed since each marketing site was last checked
 * against it, and the record a sync leaves.
 *
 *   design-harness sync-check [--surface NAME] [--json]
 *       one line per site (every `site` surface, or the one named): its status, what it
 *       was last checked against, and the default branch with its commit
 *   design-harness sync-check --record --surface NAME --sha <commit> [--branch <branch>]
 *       records the end of a sync: the commit it checked, and the branch that holds its
 *       update and waits to be merged (no --branch: it found nothing to change)
 *
 * The statuses are `checkSites`'s in `syncCheckLib.mjs`: no-facts, waiting, never,
 * changed, facts, aged, in-step. The product facts are read from the default branch, not
 * the working tree. The record is <main tree>/.design-harness/sync.json. The
 * `remind-sync` hook reads the same two.
 *
 * Exit 0 printed or recorded · 1 bad arguments or an invalid settings file · 2 no settings
 * file, or no `site` surface.
 *
 * Tested by `sync-check.test.mjs`.
 */
import { resolveSurface, runMain, takeSurfaceOption } from '../../lib/browser/surface.mjs';
import { projectContext } from '../../lib/projectRoot.mjs';
import { parseArgs, formatSite } from './syncCheckLib.mjs';
import { readSites, writeRecord } from './syncState.mjs';

const USAGE = 'usage: design-harness sync-check [--surface NAME] [--json] | --record --surface NAME --sha <commit> [--branch <branch>]';

async function main() {
  const { surface, rest } = takeSurfaceOption(process.argv.slice(2));
  const opts = parseArgs(rest);
  if (opts.error || (opts.record && !surface)) {
    console.error(`sync-check: ${opts.error ?? '--record needs --surface <the site>'}\n${USAGE}`);
    return 1;
  }
  // Resolves the settings first: an invalid file, or a surface it does not have, is named here.
  const found = await resolveSurface({ surface });
  const sites = found ? Object.entries(found.config.surfaces).filter(([, s]) => s.kind === 'site').map(([n]) => n) : [];
  if (sites.length === 0 || (surface && !sites.includes(surface))) {
    console.error(`sync-check: ${!found ? 'no settings file' : surface ? `${surface} is not a site` : 'the project has no site'}`);
    return 2;
  }
  const ctx = projectContext();
  if (opts.record) {
    console.log(`recorded in ${writeRecord(ctx, surface, { sha: opts.sha, branch: opts.branch })}`);
    return 0;
  }
  const rows = readSites(ctx).filter((r) => !surface || r.site === surface);
  console.log(opts.json ? JSON.stringify(rows, null, 2) : rows.map(formatSite).join('\n'));
  return 0;
}

runMain('sync-check', main);
