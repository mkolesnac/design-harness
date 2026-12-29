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
 *        [--overflow] [--sweep 320-1920:8 [--sweep-reload]] [--census [--tokens FILE.json]] [--hold] \
 *        [--limit 20] [--out FILE.json] \
 *        [--session NAME] [--wait 300] [--surface NAME | --site FOLDER] [--signed-out]
 *   design-harness measure <mock folder> --pages a-plan/index.html --select "figure.picture"
 *
 *   <folder>   in place of --base: serves that folder of local pages (a design
 *              pass's mocks) itself, as mock-shots does, never through a server
 *              started by hand; --pages are file paths in it.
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
 *              Several pages are swept side by side, at most four at once; with
 *              a saved sign-in, one after another.
 *   --census   at each viewport, every distinct value the page's visible
 *              elements use, each with how often and one element that uses it:
 *              its font sizes (with weight, face and line height), its faces
 *              (loaded; not loaded, where the page serves it but its text
 *              shows a fallback; not served, with no @font-face, shown only
 *              where the face is installed; or generic), its colours (text, fill,
 *              gradient, border, shadow, svg), and its spacing (padding,
 *              vertical margins, gaps); then the near pairs, two font sizes or
 *              two spacing values under 10 % apart (one step of a scale, or
 *              two?). The page's fonts are waited for first. At most the first
 *              4000 visible elements are read.
 *   --tokens   with --census: a JSON file of the values the page should use,
 *              `{ "fontSizes": [72, 20, 16], "faces": ["Inter"],
 *              "colours": ["#0b0d12", "#f3f1ea"], "spacing": [8, 16, 24, 48] }`
 *              (each list optional; sizes in px at the viewport measured).
 *              The census then lists each value off its list: a colour within
 *              a rounding of a token is that token, at any alpha.
 *   --hold     how each page takes a wide window, and what goes wrong there: the
 *              page is loaded at each viewport and in the windows wider than it
 *              of 2560x1440 and 3840x2160 (a large monitor, a 4K one at its full
 *              width), with less motion asked for. For each window it prints the
 *              way most of the page goes (it stays its size, centred; it grows,
 *              all by one factor; or it widens, each part by its
 *              own measure), the content's extent and
 *              margins, what goes another way, and `holds ✓` or `✗` with:
 *              a `gap` between two things side by side that takes a larger share
 *              of the window than before (25 % of it or more); a thing left `to
 *              one side`, with whatever stands beside it; a `long line` of running text
 *              (over 90 characters); text, a headline's too, that grew past 28 px and by
 *              more than a tenth, so the page looks `zoomed in`; a ground or a picture that `stops short` of
 *              the edge it reached before. No way is a fault, and a mark may be
 *              meant: the picture and the page's design say. The page's own
 *              header, footer and navigation are not read for gaps and sides,
 *              nor things in a row wider than the window (three or more side by
 *              side); one whose box moves between two reads 250 ms apart is left
 *              out as moving.
 *   --css      CSS rules added to every page after it loads, before anything is
 *              measured (repeatable; `--css-file PATH` for a stylesheet).
 *   --help     print the usage line and exit.
 *
 * Defaults from the settings (`--surface`, or `--site` for a website; else the settings file's first surface): the
 * viewports are `surfaces.<s>.viewports.default`; the dev chrome of the
 * surface's framework preset is hidden. With --base, a `ui` surface's pages are
 * measured with its saved sign-in for this tree (`design-harness login
 * <surface>`); where the surface records a sign-in page and none is saved, or a
 * page lands on the sign-in page (the state expired), it stops with exit 3
 * naming `design-harness login <surface>`. `--signed-out` loads none. Each page is scrolled through and back
 * before it is measured, so anything that plays on entry has played (a sweep
 * skips that). Runs in its OWN named playwright-cli session (--session; pages
 * swept side by side in NAME-1, NAME-2 …) and closes only its own; the run-code file goes to the OS temp folder.
 *
 * Exit codes: 0 measured · 1 bad arguments or an invalid settings file ·
 * 2 the browser or a page failed (the output is printed) · 3 the surface needs
 * a sign-in it does not have (none saved for this tree, or expired).
 *
 * The pure halves are in `measureLib.mjs`, tested by `measure.test.mjs`.
 */
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

import { devStripForSurface } from '../../lib/browser/devStrip.mjs';
import { HarnessError } from '../../lib/errors.mjs';
import { pwAsync as pw } from '../../lib/browser/playwright.mjs';
import { checkSignedIn, loadSignIn, savedSignIn, takeSignedOutOption, wrapForSignIn } from '../../lib/browser/signIn.mjs';
import { defaultViewports, resolveSurface, runMain, takeSurfaceOption } from '../../lib/browser/surface.mjs';
import { joinInjectedCss } from '../mock-shots/mockShotsLib.mjs';
import { listen, serveFolder } from '../static-server/staticServerLib.mjs';
import { buildRunCode, DEFAULT_VIEWPORTS, formatResults, isNavigationRace, joinResults, mapLimited, parseArgs, parseRunResult, parseTokens, splitRuns, SWEEP_SESSIONS } from './measureLib.mjs';

const USAGE =
  'usage: design-harness measure (<dir> | --base http://host:port) --pages /,/a/ [--viewports 1366x768,390x844] [--select CSS|text=…]… [--props a,b] [--lines] [--overflow] [--sweep 320-1920:8 [--sweep-reload]] [--census [--tokens FILE.json]] [--hold] [--css RULES]… [--css-file PATH]… [--limit N] [--out FILE.json] [--session NAME] [--wait MS] [--surface NAME | --site FOLDER] [--signed-out] [--help]';

/** One run in a session of its own, closed when it ends: `{ results, failed }`, a failure's output printed. */
async function measureRun(opts, { css, hideCss, signIn }) {
  try {
    const opened = await pw(opts.session, ['open', 'about:blank']);
    if (opened.status !== 0) {
      console.error(opened.stdout, opened.stderr);
      throw new Error('playwright-cli open failed');
    }
    await loadSignIn(pw, opts.session, signIn);
    const codeFile = join(mkdtempSync(join(tmpdir(), 'measure-')), 'run.js');
    const targets = opts.pages.map((p) => `${opts.base}${p}`);
    writeFileSync(codeFile, wrapForSignIn(signIn, buildRunCode({ ...opts, css, hideCss }), targets));
    let run = await pw(opts.session, ['run-code', `--filename=${codeFile}`]);
    // A page that navigates while it is measured (a dev server reloading it
    // after its first load) destroys the evaluation; the page is measured once more.
    if (isNavigationRace(run.stdout)) run = await pw(opts.session, ['run-code', `--filename=${codeFile}`]);
    checkSignedIn(signIn, run.stdout);
    const results = parseRunResult(run.stdout);
    const failed = run.status !== 0 || /### Error/.test(run.stdout || '') || !results;
    if (failed) console.error(run.stdout, run.stderr);
    return { results, failed };
  } catch (err) {
    // A missing or expired sign-in is the caller's to fix: it ends the call with its own message.
    if (err instanceof HarnessError) throw err;
    console.error(`measure: ${err.message}`);
    return { results: null, failed: true };
  } finally {
    await pw(opts.session, ['close']);
  }
}

async function main() {
  const argv = process.argv.slice(2);
  if (argv.includes('--help') || argv.includes('-h')) {
    console.log(USAGE);
    return 0;
  }
  const { surface, rest: afterSurface } = takeSurfaceOption(argv);
  const { signedOut, rest } = takeSignedOutOption(afterSurface);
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
  let tokens = null;
  if (opts.tokens !== null) {
    let text;
    try {
      text = readFileSync(resolve(opts.tokens), 'utf8');
    } catch (err) {
      console.error(`measure: --tokens could not be read: ${err.message}\n${USAGE}`);
      return 1;
    }
    tokens = parseTokens(text);
    if (tokens.error) {
      console.error(`measure: --tokens ${opts.tokens}: ${tokens.error}`);
      return 1;
    }
  }
  const { hideCss } = devStripForSurface(found?.surface);
  // A folder of mocks is no page of the app: only a run against --base signs in.
  const signIn = opts.dir ? null : savedSignIn(found, { base: opts.base, signedOut });

  let failed = false;
  let results = null;
  // A folder of mocks is served from this process (pw spawns asynchronously,
  // so the server keeps answering) and closed with the browser session.
  const server = opts.dir ? serveFolder(resolve(opts.dir)) : null;
  try {
    // localhost, not 127.0.0.1: a mock's fonts come from the site's dev server,
    // which may refuse a cross-site request (mock-shots addresses its server the same way).
    if (server) opts.base = `http://localhost:${await listen(server, 0)}`;
    const runs = await mapLimited(splitRuns(opts, { signedIn: Boolean(signIn) }), SWEEP_SESSIONS, (part) => measureRun(part, { css, hideCss, signIn }));
    results = joinResults(runs.map((r) => r.results), opts);
    failed = runs.some((r) => r.failed);
  } catch (err) {
    // A missing or expired sign-in is the caller's to fix: it ends the run with its own message.
    if (err instanceof HarnessError) throw err;
    console.error(`measure: ${err.message}`);
    failed = true;
  } finally {
    signIn?.cleanup();
    if (server) server.close();
  }

  if (results) {
    console.log(formatResults(results, { pages: opts.pages, sweep: opts.sweep, tokens }));
    const pageFailed = [results.measure, results.sweep, results.hold].flatMap((r) => Object.values(r || {})).some((r) => r && (r.error || r.census?.error));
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
