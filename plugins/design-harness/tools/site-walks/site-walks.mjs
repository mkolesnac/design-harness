#!/usr/bin/env node
/**
 * site-walks — walk a site's interactive parts like a wizard and capture every
 * screen: a question flow from its first screen to its result (once per answer
 * profile), a form to the point of sending, a header's menus open — whatever the
 * project's walks module declares.
 *
 * Usage:
 *   design-harness site-walks --base http://localhost:4321 --out <scratch>/walks \
 *        [--viewports 1366x768,390x844] [--walks estimate,nav] [--profiles solo,agency] \
 *        [--session NAME] [--no-send] [--surface NAME | --definitions FILE] [--list]
 *
 * The walks are declared, as data, by the module `surfaces.<s>.walks` names
 * (`--definitions FILE` names one directly): which pages, which steps (by
 * selector or accessible name), which answer profiles, where to capture, and
 * which states cannot be reached locally (named „unjudged" in the manifest).
 * `siteWalksLib.mjs` documents the module's shape. A surface without a walks
 * module has nothing to walk: its interactive parts are captured at rest and
 * named unwalked; the command says so and exits 1.
 *
 * Defaults from the profile: the viewports are `surfaces.<s>.viewports.default`,
 * and the dev chrome of the surface's framework preset is hidden after every
 * load. `--walks` picks walks by name (default: all, in the module's order);
 * `--profiles` picks answer profiles (default: the module's defaultProfiles);
 * `--no-send` skips every `sends` block (a form stops at „filled"); `--list`
 * prints the module's walks and profiles and exits.
 *
 * Output: one line per file — absolute path · what it shows — then the
 * manifest lines (result links, skipped steps, unjudged states). Exit codes: 0
 * every capture written · 1 bad arguments, an invalid profile or walks module ·
 * 2 the walk or the browser failed (the error is printed, with the files
 * written before it).
 *
 * The pure halves (arguments, the module's check, file names, the engine, the
 * Playwright code, reading the result back) are in `siteWalksLib.mjs`, tested
 * by `site-walks.test.mjs`.
 */
import { existsSync, mkdirSync, statSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

import { devStripForSurface } from '../../lib/browser/devStrip.mjs';
import { pwSync as pw } from '../../lib/browser/playwright.mjs';
import { defaultViewports, resolveSurface, runMain, takeSurfaceOption } from '../../lib/browser/surface.mjs';
import { HarnessError } from '../../lib/errors.mjs';
import { buildWalkCode, checkDefinitions, DEFAULT_VIEWPORTS, parseArgs, parseWalkError, parseWalkResult, selectRun } from './siteWalksLib.mjs';

const USAGE =
  'usage: design-harness site-walks --base http://localhost:PORT --out DIR [--viewports 1366x768,390x844] [--walks a,b] [--profiles a,b] [--session NAME] [--no-send] [--surface NAME | --definitions FILE] [--list]';

/** The walks module: --definitions, else surfaces.<s>.walks. */
function definitionsFile(opts, found) {
  if (opts.definitions) return resolve(opts.definitions);
  if (!found) {
    throw new HarnessError('no walks to run: there is no design-harness.json here to name surfaces.<s>.walks; pass --definitions <module>');
  }
  if (!found.surface.walks) {
    throw new HarnessError(
      `surfaces.${found.name}.walks is not set: this surface declares no walks, so its interactive parts are captured at rest (mock-shots) and named unwalked`,
    );
  }
  return found.surface.walks;
}

async function loadDefinitions(file) {
  if (!existsSync(file)) throw new HarnessError(`the walks module ${file} does not exist`);
  let mod;
  try {
    mod = await import(pathToFileURL(file).href);
  } catch (err) {
    throw new HarnessError(`the walks module ${file} could not be loaded: ${err.message}`);
  }
  const checked = checkDefinitions(mod);
  if (checked.errors) throw new HarnessError(`the walks module ${file} is not valid:`, { details: checked.errors });
  for (const w of checked.warnings) console.error(`site-walks: warning: ${w}`);
  return checked.def;
}

async function main() {
  const { surface, rest } = takeSurfaceOption(process.argv.slice(2));
  const found = await resolveSurface({ surface });
  const opts = parseArgs(rest, { viewports: defaultViewports(found, DEFAULT_VIEWPORTS) });
  if (opts.error) {
    console.error(`site-walks: ${opts.error}\n${USAGE}`);
    return 1;
  }
  const file = definitionsFile(opts, found);
  const def = await loadDefinitions(file);
  if (opts.list) {
    console.log(`walks (${file}):`);
    for (const w of def.walks) console.log(`  ${w.name}${w.perProfile ? ' (once per profile)' : ''}`);
    const names = Object.keys(def.profiles);
    console.log(names.length ? 'profiles:' : 'profiles: none');
    for (const n of names) console.log(`  ${n}${def.defaultProfiles.includes(n) ? ' (default)' : ''} — ${def.profiles[n].label}`);
    return 0;
  }
  const chosen = selectRun(def, { walks: opts.walks, profiles: opts.profiles });
  if (chosen.error) {
    console.error(`site-walks: ${chosen.error}`);
    return 1;
  }
  const { hideCss } = devStripForSurface(found?.surface);
  const outDir = resolve(opts.out);
  mkdirSync(outDir, { recursive: true });
  const codeFile = join(outDir, `_site-walks-${process.pid}.js`);
  writeFileSync(
    codeFile,
    buildWalkCode({ base: opts.base, outDir, viewports: opts.viewports, walks: chosen.walks, runs: chosen.runs, send: opts.send, hideCss, fullSuffix: def.fullSuffix }),
  );

  let failed = false;
  let files = [];
  let notes = [];
  const opened = pw(opts.session, ['open', 'about:blank']);
  if (opened.status !== 0) {
    console.error(opened.stdout, opened.stderr);
    console.error('site-walks: playwright-cli open failed');
    return 2;
  }
  try {
    const run = pw(opts.session, ['run-code', `--filename=${codeFile}`]);
    const result = parseWalkResult(run.stdout);
    if (run.status !== 0 || !result || result.error) {
      failed = true;
      const why = result?.error ?? parseWalkError(run.stdout) ?? (run.stderr.trim() || 'no result');
      console.error(`site-walks: the walk stopped — ${why}`);
    }
    files = result?.files ?? [];
    notes = result?.notes ?? [];
  } finally {
    pw(opts.session, ['close']);
  }
  for (const f of files) {
    try {
      statSync(f.file);
      console.log(`${f.file} · ${f.what}`);
    } catch {
      console.error(`missing: ${f.file}`);
      failed = true;
    }
  }
  for (const n of notes) console.log(n);
  return failed ? 2 : 0;
}

runMain('site-walks', main);
