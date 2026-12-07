#!/usr/bin/env node
/**
 * site-walks — the plugin's walker: on each page of a run's sample it finds the
 * interactive parts itself and walks them, shooting every screen. No project
 * definitions: it finds every `<form>`, every step-by-step flow (a container
 * whose buttons advance a sequence of screens without leaving the page — told by
 * pressing its primary button and seeing the container's content change), the
 * header's menus and the page's other disclosure widgets. A form in a tab panel
 * not selected is walked with its tab selected first.
 *
 * Usage:
 *   design-harness site-walks [--base http://localhost:4321] --out <scratch>/walks \
 *        [--pages /,/estimate/] [--viewports 1366x768,390x844] [--surface NAME] \
 *        [--max-screens N] [--signed-out] [--session NAME]
 *
 * `--base` defaults to the surface's resolved URL (`surfaces.<s>.url`, its
 * `urlCommand` run); outside a project it is required. `--pages` names the run's
 * sample (default `/`, the surface's index page). At
 * each viewport (default the surface's `viewports.default`, outside a project
 * 1366x768 and 390x844), each form and each flow is walked twice from a fresh
 * load — once taking the first option at every choice, once the last (once only
 * when it offers no choice of two or more options) — screen by screen: at rest,
 * filled (text fields get plausible values from the surface language's preset: a
 * name, an e-mail at example.com, a short sentence, …), its folds open, then the
 * way forward pressed. It never presses a control that would send data off the
 * page — the submit of a form with an `action` or a `method`, or a button whose
 * label has one of the preset's send words (English ones too, always): the walk
 * stops there and names it „sent state not walked". A press that leaves the page
 * is undone (back), and the part named a link, not a flow. A press that lands on
 * a screen the walk has already shot (a result page's „edit my answers") ends the
 * walk there: the screen it came from was its end. A walk stops after 60 screens
 * (`--max-screens N`, up to 500), naming the screen it stopped on. Header menus and
 * disclosure widgets are opened and shot. The dev chrome of the surface's
 * framework preset is hidden after every load. A `ui` surface is walked with its
 * saved sign-in (`design-harness login <surface>`); `--signed-out` walks it as an
 * anonymous visitor.
 *
 * Every walk starts in a clean browser: before each page opens, the cookies,
 * localStorage, sessionStorage, IndexedDB, Cache Storage and service workers a
 * walk (or a viewport before it) left are cleared, so a site that saves progress
 * in the browser starts at its first screen each time. What the saved sign-in
 * holds is put back; nothing else survives.
 *
 * Output: one line per file — absolute path · what it shows — then the manifest:
 * a line per part and walk, `walked · <page> · <part> · <first|last> options · N
 * screens · at <widths>`, `opened · …` for a menu or a disclosure, and
 * `not walked · <page> · <part> · <reason> · at <widths>` for every part or rest
 * of a walk not walked („sent state not walked", „no screen change after the
 * primary button", „the primary button leaves the page: a link, not a flow",
 * „the way forward goes back to a screen already walked", „no end within the
 * screen limit", „hidden at this width", „the walk stopped (<error>)", …).
 *
 * Exit codes: 0 every page read and every capture written (parts not walked are
 * named, not failures) · 1 bad arguments or an invalid settings file · 2 the
 * browser failed, a page could not be read or a capture is missing (printed, with
 * the files written before it) · 3 the surface needs a sign-in it does not have
 * (none saved for this tree, or expired).
 *
 * The pure halves (arguments, the deciders, file names, the manifest, the engine
 * and the code that runs in the page) are in `siteWalksLib.mjs`, tested by
 * `site-walks.test.mjs`.
 */
import { mkdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

import { loadPreset, presetNames } from '../../lib/config.mjs';
import { devStripForSurface } from '../../lib/browser/devStrip.mjs';
import { pwSync as pw } from '../../lib/browser/playwright.mjs';
import { checkSignedIn, loadSignIn, savedSignIn, takeSignedOutOption, wrapForSignIn } from '../../lib/browser/signIn.mjs';
import { defaultViewports, resolveSurface, runMain, takeSurfaceOption, withSurfaceBase } from '../../lib/browser/surface.mjs';
import { buildWalkCode, DEFAULT_VIEWPORTS, manifestLines, parseArgs, parseWalkError, parseWalkResult, walkerWords } from './siteWalksLib.mjs';

const USAGE = `usage: design-harness site-walks [--base http://localhost:PORT] --out DIR [--pages /,/a/] [--viewports 1366x768,390x844]
       [--surface NAME] [--max-screens N] [--signed-out] [--session NAME]
  --base defaults to the surface's URL (surfaces.<s>.url). A walk starts in a clean browser (only a saved sign-in is kept),
  ends at a press that goes back to a screen already walked, and stops after 60 screens (--max-screens N).
  Finds each page's forms, step-by-step flows, header menus and disclosures and walks them: every
  form and flow twice (first option at every choice, then last), each screen shot at each viewport;
  never presses a control that would send (named „sent state not walked").`;

async function main() {
  const argv = process.argv.slice(2);
  if (argv.includes('--help') || argv.includes('-h')) {
    console.log(USAGE);
    return 0;
  }
  const { surface, rest: afterSurface } = takeSurfaceOption(argv);
  const { signedOut, rest } = takeSignedOutOption(afterSurface);
  const found = await resolveSurface({ surface });
  const opts = parseArgs(await withSurfaceBase(found, rest), { viewports: defaultViewports(found, DEFAULT_VIEWPORTS) });
  if (opts.error) {
    console.error(`site-walks: ${opts.error}\n${USAGE}`);
    return 1;
  }
  const all = await Promise.all(presetNames('languages').map((n) => loadPreset('languages', n)));
  const words = walkerWords(found?.surface.languagePreset ?? null, all);
  const { hideCss } = devStripForSurface(found?.surface);
  // Before anything opens: a ui surface with no saved sign-in stops here.
  const signIn = savedSignIn(found, { base: opts.base, signedOut });
  const outDir = resolve(opts.out);
  mkdirSync(outDir, { recursive: true });
  const codeFile = join(outDir, `_site-walks-${process.pid}.js`);
  writeFileSync(
    codeFile,
    wrapForSignIn(signIn, buildWalkCode({ base: opts.base, outDir, pages: opts.pages, viewports: opts.viewports, words, hideCss, maxScreens: opts.maxScreens }), opts.pages.map((p) => opts.base + p)),
  );

  let failed = false;
  let result = null;
  try {
    const opened = pw(opts.session, ['open', 'about:blank']);
    if (opened.status !== 0) {
      console.error(opened.stdout, opened.stderr);
      console.error('site-walks: playwright-cli open failed');
      return 2;
    }
    await loadSignIn(pw, opts.session, signIn);
    const run = pw(opts.session, ['run-code', `--filename=${codeFile}`]);
    result = parseWalkResult(run.stdout);
    checkSignedIn(signIn, run.stdout, [codeFile, ...(result?.files ?? []).map((f) => f.file)]);
    if (run.status !== 0 || !result) {
      failed = true;
      const why = parseWalkError(run.stdout) ?? (run.stderr.trim() || 'no result');
      console.error(`site-walks: the walk stopped — ${why}`);
    }
  } finally {
    signIn?.cleanup();
    pw(opts.session, ['close']);
    rmSync(codeFile, { force: true });
  }
  for (const f of result?.files ?? []) {
    try {
      statSync(f.file);
      console.log(`${f.file} · ${f.what}`);
    } catch {
      console.error(`missing: ${f.file}`);
      failed = true;
    }
  }
  for (const line of manifestLines(result?.events ?? [])) console.log(line);
  for (const e of result?.errors ?? []) {
    console.error(`site-walks: ${e}`);
    failed = true;
  }
  return failed ? 2 : 0;
}

runMain('site-walks', main);
