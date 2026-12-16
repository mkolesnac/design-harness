#!/usr/bin/env node
/**
 * sync-check — whether the app changed since each marketing site was last checked against
 * it, and the repository since its README was, and the record a sync leaves.
 *
 *   design-harness sync-check [--surface NAME] [--json]
 *       one line per site, then one per README (every `site` and `readme` surface, or the
 *       one named): its status, what it was last checked against, and the default branch
 *       with its commit; with --json, a site's row names it as `site`, a README's as `readme`
 *   design-harness sync-check --record --surface NAME --sha <commit> [--branch <branch>]
 *       records the end of a sync: the commit it checked, and the branch that holds its
 *       update and waits to be merged (no --branch: it found nothing to change)
 *
 * A site's statuses are `checkSites`'s in `syncCheckLib.mjs`: no-facts, waiting, never,
 * changed, facts, aged, behind, in-step. A README's are `checkReadmes`'s: no-readme,
 * waiting, never, changed, in-step. The product facts are read from the default branch, not
 * the working tree. The record is <main tree>/.design-harness/sync.json.
 *
 * Exit 0 printed or recorded · 1 bad arguments or an invalid settings file · 2 no settings
 * file, or no `site` or `readme` surface.
 *
 * Tested by `sync-check.test.mjs` and `syncRecord.test.mjs`.
 */
import { resolveSurface, runMain, takeSurfaceOption } from '../../lib/browser/surface.mjs';
import { projectContext } from '../../lib/projectRoot.mjs';
import { formatReadme, formatSite, parseArgs } from './syncCheckLib.mjs';
import { readReadmes, readSites, writeRecord } from './syncState.mjs';

const USAGE = 'usage: design-harness sync-check [--surface NAME] [--json] | --record --surface NAME --sha <commit> [--branch <branch>]';

async function main() {
  const { surface, rest } = takeSurfaceOption(process.argv.slice(2));
  const opts = parseArgs(rest);
  if (opts.error || (opts.record && !surface)) {
    console.error(`sync-check: ${opts.error ?? '--record needs --surface <the site or the README>'}\n${USAGE}`);
    return 1;
  }
  // Resolves the settings first: an invalid file, or a surface it does not have, is named here.
  const found = await resolveSurface({ surface });
  const checked = found ? Object.entries(found.config.surfaces).filter(([, s]) => s.kind === 'site' || s.kind === 'readme').map(([n]) => n) : [];
  if (checked.length === 0 || (surface && !checked.includes(surface))) {
    console.error(`sync-check: ${!found ? 'no settings file' : surface ? `${surface} is neither a site nor a README` : 'the project has no site and no README'}`);
    return 2;
  }
  const ctx = projectContext();
  if (opts.record) {
    console.log(`recorded in ${writeRecord(ctx, surface, { sha: opts.sha, branch: opts.branch })}`);
    return 0;
  }
  const named = (name) => !surface || name === surface;
  const sites = readSites(ctx).filter((r) => named(r.site));
  const readmes = readReadmes(ctx).filter((r) => named(r.readme));
  console.log(opts.json ? JSON.stringify([...sites, ...readmes], null, 2) : [...sites.map(formatSite), ...readmes.map(formatReadme)].join('\n'));
  return 0;
}

runMain('sync-check', main);
