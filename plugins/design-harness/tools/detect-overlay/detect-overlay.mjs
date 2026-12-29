#!/usr/bin/env node
/**
 * detect-overlay — Impeccable's in-page detector, carried in the plugin
 * (`detect.js` beside this file), on the pages of a running site: the detector
 * of Assessment B (docs/engine/assessments.md) and of the builder's check
 * (docs/engine/steps.md → 5), without a hand-written injection script.
 *
 * Usage:
 *   design-harness detect-overlay --base http://localhost:4321 \
 *        --pages /,/pricing/,/features/invoices/ --out <scratch>/assessment-b \
 *        [--viewports 1366x768,390x844] [--rules-off id,id] [--session NAME] [--wait 3000]
 *        [--surface NAME | --site FOLDER] [--signed-out]
 *
 * Defaults from the settings (`--surface`, or `--site` for a website; else the settings file's first surface): the viewports are `surfaces.<s>.viewports.default`,
 * the dev chrome of the surface's framework preset is hidden, and the rules of
 * `defaults.detector.off` are switched off, on a `ui` surface with those of
 * `defaults.detector.offOnUi` (`--rules-off` names the list instead;
 * `--rules-off ''` switches none off).
 * A `ui` surface's pages are overlaid with its saved sign-in for this tree
 * (`design-harness login <surface>`); where the surface records a sign-in page
 * and none is saved, or a page lands on the sign-in page (the state expired),
 * it stops with exit 3 naming `design-harness login <surface>`. `--signed-out`
 * loads none.
 *
 * What it does, in one process:
 *   1. opens its OWN named playwright-cli session (--session), and loads the
 *      surface's saved sign-in into it where it has one;
 *   2. for every viewport × page: loads the page, scrolls through it and back to
 *      the top, loads the plugin's `detect.js` with its automatic scan off and
 *      in its extension mode (the only mode whose core drops the rules switched
 *      off), reads its findings and contrast reads on the page as it is, then draws
 *      the overlay, waits (--wait ms) and saves a full-page screenshot of it as
 *      <out>/overlay-<page>-<width>.png, keeping the page's `impeccable`
 *      console lines;
 *   3. writes every page's findings to <out>/overlay-findings.json and prints
 *      them, then every file it wrote as an absolute path;
 *   4. always closes the session.
 *
 * Nothing is downloaded or started besides the browser session, and nothing is
 * written into the project's pages.
 *
 * Exit codes: 0 every overlay written · 1 bad arguments or an invalid settings
 * file · 2 the browser or a capture failed (the output is printed) · 3 the
 * surface needs a sign-in it does not have (none saved for this tree, or
 * expired).
 *
 * The pure halves are in `detectOverlayLib.mjs`, tested by `detect-overlay.test.mjs`.
 */
import { mkdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import { devStripForSurface } from '../../lib/browser/devStrip.mjs';
import { pwAsync as pw } from '../../lib/browser/playwright.mjs';
import { checkSignedIn, loadSignIn, savedSignIn, takeSignedOutOption, wrapForSignIn } from '../../lib/browser/signIn.mjs';
import { defaultViewports, resolveSurface, runMain, takeSurfaceOption } from '../../lib/browser/surface.mjs';
import { HarnessError } from '../../lib/errors.mjs';
import {
  buildRunCode,
  DEFAULT_VIEWPORTS,
  defaultRulesOff,
  formatFindings,
  overlayName,
  parseArgs,
  parseRunResult,
} from './detectOverlayLib.mjs';

const USAGE =
  'usage: design-harness detect-overlay --base http://host:port --pages /,/a/ --out DIR [--viewports 1366x768,390x844] [--rules-off id,id] [--session NAME] [--wait MS] [--surface NAME | --site FOLDER] [--signed-out]';

/** Impeccable's in-page detector, as the plugin carries it. */
const DETECT_JS = join(dirname(fileURLToPath(import.meta.url)), 'detect.js');

async function main() {
  const { surface, rest: afterSurface } = takeSurfaceOption(process.argv.slice(2));
  const { signedOut, rest } = takeSignedOutOption(afterSurface);
  const found = await resolveSurface({ surface });
  const opts = parseArgs(rest, { viewports: defaultViewports(found, DEFAULT_VIEWPORTS), rulesOff: defaultRulesOff(found?.surface?.kind) });
  if (opts.error) {
    console.error(`detect-overlay: ${opts.error}\n${USAGE}`);
    return 1;
  }
  const { hideCss } = devStripForSurface(found?.surface);
  // Before the browser opens: a ui surface with no saved sign-in stops here.
  const signIn = savedSignIn(found, { base: opts.base, signedOut });
  const out = resolve(opts.out);
  mkdirSync(out, { recursive: true });

  let failed = false;
  let results = null;
  try {
    const opened = await pw(opts.session, ['open', 'about:blank']);
    if (opened.status !== 0) {
      console.error(opened.stdout, opened.stderr);
      throw new Error('playwright-cli open failed');
    }
    await loadSignIn(pw, opts.session, signIn);
    const code = buildRunCode({
      base: opts.base,
      pages: opts.pages,
      viewports: opts.viewports,
      out,
      detectPath: DETECT_JS,
      disabledRules: opts.rulesOff,
      waitMs: opts.waitMs,
      hideCss,
    });
    const codeFile = join(out, `_detect-overlay-${process.pid}.js`);
    writeFileSync(codeFile, wrapForSignIn(signIn, code, opts.pages.map((p) => `${opts.base}${p}`)));
    let run;
    try {
      run = await pw(opts.session, ['run-code', `--filename=${codeFile}`]);
    } finally {
      // The run-code script is only the browser's input: it is not left among the overlays.
      rmSync(codeFile, { force: true });
    }
    checkSignedIn(signIn, run.stdout, opts.viewports.flatMap((v) => opts.pages.map((page) => join(out, overlayName(page, v)))));
    results = parseRunResult(run.stdout);
    if (run.status !== 0 || /### Error/.test(run.stdout || '') || !results) {
      console.error(run.stdout, run.stderr);
      failed = true;
    }
  } catch (err) {
    // A missing or expired sign-in is the caller's to fix: it ends the run with its own message.
    if (err instanceof HarnessError) throw err;
    console.error(`detect-overlay: ${err.message}`);
    failed = true;
  } finally {
    signIn?.cleanup();
    await pw(opts.session, ['close']);
  }

  const written = [];
  if (results) {
    const findingsFile = join(out, 'overlay-findings.json');
    writeFileSync(findingsFile, `${JSON.stringify(results, null, 2)}\n`);
    console.log(formatFindings(results));
    written.push(findingsFile);
  }
  for (const v of opts.viewports) for (const page of opts.pages) written.push(join(out, overlayName(page, v)));
  for (const f of written) {
    try {
      statSync(f);
      console.log(f);
    } catch {
      console.error(`missing: ${f}`);
      failed = true;
    }
  }
  return failed ? 2 : 0;
}

runMain('detect-overlay', main);
