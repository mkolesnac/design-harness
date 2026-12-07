#!/usr/bin/env node
/**
 * measure — measure elements on the pages of a running site or app (or a folder
 * of mocks): their boxes, their computed styles, and whether the page scrolls
 * sideways — at fixed viewports or swept across a range of widths. It replaces
 * the hand-written `run-code` script a session otherwise writes for every such
 * question.
 *
 * Usage:
 *   design-harness measure --base http://localhost:4321 --pages /,/pricing/ \
 *        [--viewports 1366x768,390x844] \
 *        [--select ".nav__link" --select "text=Sign in"] [--props font-size,gap,padding-left] [--lines] \
 *        [--overflow] [--sweep 320-1920:8 [--sweep-reload]] [--limit 20] [--out FILE.json] \
 *        [--session NAME] [--wait 300] [--surface NAME] \
 *        [--account ACCOUNT [--workspace ID] [--password PW]]
 *   design-harness measure <mock folder> --pages a-plan/index.html --select "figure.picture"
 *
 *   <folder>   in place of --base: serves that folder of local pages (a design
 *              pass's mocks) itself, as mock-shots does, never through a server
 *              started by hand; --pages are file paths in it.
 *
 *   --account  sign that account in first through the surface's login provider
 *              (`surfaces.<s>.login`; `--password` and `--workspace` are passed
 *              to it), to measure a signed-in route of a product-UI surface
 *              instead of its login page. A surface without a provider refuses it.
 *
 *   --select   a CSS selector, or `text=<substring>`: the innermost elements
 *              whose text contains it. Repeat for several. Each match prints its
 *              page x/y (scroll included), width × height, visibility, its text
 *              (60 chars) and the `--props` computed styles.
 *   --lines    under each match, the box of every rendered line of its text
 *              (the glyphs, not the element's block box).
 *   --overflow at each viewport, whether the page scrolls sideways, by how much,
 *              and the five elements reaching furthest right.
 *   --sweep    FROM-TO[:STEP] (step 8 by default): loads each page once, resizes
 *              it through every width in the range and prints the widths where
 *              it scrolls sideways, merged into ranges, with the widest element.
 *              `--sweep-reload` loads the page afresh at every width instead.
 *   --css      CSS rules added to every page after it loads, before anything is
 *              measured (repeatable; `--css-file PATH` for a stylesheet).
 *   --help     print the usage line and exit.
 *
 * Defaults from the profile (`--surface`, else the first surface): the
 * viewports are `surfaces.<s>.viewports.default`; the dev chrome of the
 * surface's framework preset is hidden. Each page is scrolled through and back
 * before it is measured, so anything that plays on entry has played (a sweep
 * skips that). Runs in its OWN named playwright-cli session (--session) and
 * closes only that one; the run-code file goes to the OS temp folder.
 *
 * Exit codes: 0 measured · 1 bad arguments, an invalid profile or no login
 * provider · 2 the browser or a page failed (the output is printed).
 *
 * The pure halves are in `measureLib.mjs`, tested by `measure.test.mjs`.
 */
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

import { devStripForSurface } from '../../lib/browser/devStrip.mjs';
import { signInCode } from '../../lib/browser/login.mjs';
import { pwAsync as pw } from '../../lib/browser/playwright.mjs';
import { defaultViewports, resolveSurface, runMain, takeSurfaceOption } from '../../lib/browser/surface.mjs';
import { joinInjectedCss } from '../mock-shots/mockShotsLib.mjs';
import { listen, serveFolder } from '../static-server/staticServerLib.mjs';
import { buildRunCode, DEFAULT_VIEWPORTS, formatResults, isNavigationRace, parseArgs, parseRunResult } from './measureLib.mjs';

const USAGE =
  'usage: design-harness measure (<dir> | --base http://host:port) --pages /,/a/ [--viewports 1366x768,390x844] [--select CSS|text=…]… [--props a,b] [--lines] [--overflow] [--sweep 320-1920:8 [--sweep-reload]] [--css RULES]… [--css-file PATH]… [--limit N] [--out FILE.json] [--session NAME] [--wait MS] [--surface NAME] [--account ACCOUNT [--workspace ID] [--password PW]] [--help]';

async function main() {
  const argv = process.argv.slice(2);
  if (argv.includes('--help') || argv.includes('-h')) {
    console.log(USAGE);
    return 0;
  }
  const { surface, rest } = takeSurfaceOption(argv);
  const found = await resolveSurface({ surface });
  const opts = parseArgs(rest, { viewports: defaultViewports(found, DEFAULT_VIEWPORTS) });
  if (opts.error) {
    console.error(`measure: ${opts.error}\n${USAGE}`);
    return 1;
  }

  let css = '';
  try {
    css = joinInjectedCss(opts.css, opts.cssFiles.map((f) => readFileSync(resolve(f), 'utf8')));
  } catch (err) {
    console.error(`measure: --css-file could not be read: ${err.message}\n${USAGE}`);
    return 1;
  }
  const { hideCss } = devStripForSurface(found?.surface);
  // A folder of mocks has no login (parseArgs refuses --account with one), so
  // the provider is loaded only for --base.
  const { code: login } = await signInCode(found, { ...opts, cwd: process.cwd(), tool: 'measure' });

  let failed = false;
  let results = null;
  // A folder of mocks is served from this process (pw spawns asynchronously,
  // so the server keeps answering) and closed with the browser session.
  const server = opts.dir ? serveFolder(resolve(opts.dir)) : null;
  try {
    // localhost, not 127.0.0.1: a mock's fonts come from the site's dev server,
    // which may refuse a cross-site request (mock-shots addresses its server the same way).
    if (server) opts.base = `http://localhost:${await listen(server, 0)}`;
    const opened = await pw(opts.session, ['open', 'about:blank']);
    if (opened.status !== 0) {
      console.error(opened.stdout, opened.stderr);
      throw new Error('playwright-cli open failed');
    }
    const codeFile = join(mkdtempSync(join(tmpdir(), 'measure-')), 'run.js');
    writeFileSync(codeFile, buildRunCode({ ...opts, css, hideCss, login }));
    let run = await pw(opts.session, ['run-code', `--filename=${codeFile}`]);
    // A page that navigates while it is measured (a dev server reloading it
    // after its first load) destroys the evaluation; the page is measured once more.
    if (isNavigationRace(run.stdout)) run = await pw(opts.session, ['run-code', `--filename=${codeFile}`]);
    results = parseRunResult(run.stdout);
    if (run.status !== 0 || /### Error/.test(run.stdout || '') || !results) {
      console.error(run.stdout, run.stderr);
      failed = true;
    }
  } catch (err) {
    console.error(`measure: ${err.message}`);
    failed = true;
  } finally {
    await pw(opts.session, ['close']);
    if (server) server.close();
  }

  if (results) {
    console.log(formatResults(results, { pages: opts.pages, sweep: opts.sweep }));
    const pageFailed = Object.values({ ...results.measure, ...results.sweep }).some((r) => r && r.error);
    if (pageFailed) failed = true;
    if (opts.out) {
      const file = resolve(opts.out);
      writeFileSync(file, `${JSON.stringify(results, null, 2)}\n`);
      console.log(file);
    }
  }
  return failed ? 2 : 0;
}

runMain('measure', main);
