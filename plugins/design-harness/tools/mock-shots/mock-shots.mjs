#!/usr/bin/env node
/**
 * mock-shots — screenshot standalone mock pages (a design pass's direction
 * mocks) or the pages of a running site at the surface's viewports, and compose
 * a comparison sheet.
 *
 * Usage:
 *   design-harness mock-shots <dir> --pages d1.html,d2.html \
 *        [--viewports 1366x768,390x844] [--out <dir>/shots] [--session NAME] [--port 0] \
 *        [--compare sheet:d1@1366-first,d2@1366-first,/abs/current-1366-first.png] [--surface NAME] [--signed-out]
 *   design-harness mock-shots <dir> --base http://localhost:4321 \
 *        --pages /,/pricing/,/features/invoices/ --viewports 1366x768,1920x1080,390x844 --slices
 *   design-harness mock-shots <dir> --base http://localhost:4321 \
 *        --pages /,/pricing/ --element "figure.picture" [--element-wait 3000] [--sweep]
 *   design-harness mock-shots <dir> --base http://localhost:4321 \
 *        --pages / --css ".hero h1{visibility:hidden!important}"
 *   design-harness mock-shots <dir> --base https://example.com --pages / --slices --dismiss-consent --signed-out
 *
 * Defaults from the settings (`--surface`, else the first `site` surface): the
 * viewports are `surfaces.<s>.viewports.default`, and the dev chrome hidden on
 * every page is the CSS of the `surfaces.<s>.framework` preset. Outside a
 * project: 1366x768,390x844 and nothing hidden. With --base and a `ui` surface,
 * the pages are captured with the surface's saved sign-in for this tree
 * (`design-harness login <surface>`); where the surface records a sign-in page
 * and none is saved, or a page lands on the sign-in page (the state expired),
 * it stops with exit 3 naming `design-harness login <surface>`. `--signed-out`
 * loads none; a folder of mocks never loads one.
 *
 * What it does, in one process:
 *   1. serves <dir> over HTTP on --port (0 = a free one) with the shared static
 *      server (no python, no second terminal); with --base the pages come from
 *      that running site instead (each --pages entry a path), and <dir> only
 *      holds the captures and any comparison sheet;
 *   2. opens its OWN named playwright-cli session (--session), so no other
 *      session's browser is touched and none of ours is left behind;
 *   3. for every page × viewport: resizes, loads, hides the dev chrome, turns
 *      the page's smooth scrolling off, scrolls through (so anything that plays
 *      on entry has played), returns to the top, and saves
 *      <out>/<page>-<width>-first.png and <out>/<page>-<width>-full.png (where the
 *      page itself stands still and a box over most of the window scrolls, that box is
 *      scrolled instead, here and in every capture below, and the full page is laid
 *      together from its screens) — and
 *      with --slices also <out>/<page>-<width>-s01.png, -s02.png, … one viewport
 *      height apart, the page at its rendered size for reading section by section —
 *      and with --element SELECTOR also every match alone, <out>/<page>-<width>-el01.png,
 *      -el02.png … in document order, each scrolled to the screen's middle and held
 *      until nothing on the page animates, at most --element-wait ms (3000);
 *      --element repeats as NAME=SELECTOR, each group filed as
 *      <page>-<width>-NAME01.png …, all from the same load of the page; every
 *      fixed or sticky element outside the match (a floating header) is hidden
 *      for the shot unless --keep-fixed is passed; with --frames N also a
 *      filmstrip of each match, <out>/<page>-<width>-el01-f01.png … -f0N.png,
 *      --frame-interval ms apart (400) from its first moment on a freshly loaded
 *      page, however soon after the load it plays: the page's CSS and Web
 *      Animations are held from the load on and run only between two frames, and
 *      a frame is the part of the page where the match comes to rest — how a
 *      session that cannot watch motion judges it (nothing is held with
 *      --reduced-motion, nor on another site's page, with --dismiss-consent,
 *      which is filmed as it plays); with
 *      --reduced-motion beside --frames the pages are opened as by a visitor
 *      who asks for reduced motion (`prefers-reduced-motion: reduce`), and one
 *      line per match says whether it "stands still" or "MOVES": an animation
 *      longer than a display frame that ran on it from the load on (CSS, Web
 *      Animations or SVG's own), however short, or frames that are not all alike;
 *      with --sweep beside --element (and no --frames) also each match as the
 *      pointer crosses it at half its height, <out>/<page>-<width>-el01-left.png,
 *      -centre.png, -right.png, each after the piece has settled 1.5 s: what a picture drawn with depth does under a
 *      visitor's hand (`docs/site/pictures.md` → „Depth pictures"); with
 *      --scroll-frames N beside --element (and no --frames or --sweep) a
 *      filmstrip of each match as the page scrolls past it: the page is walked
 *      down in 20 px steps, then the window is captured at N scroll positions
 *      evenly apart from where the match first shows to where it last does
 *      (and, where the page held it, at 0.85 of the hold and at its end),
 *      <out>/<page>-<width>-el01-s01.png … (N frames, up to N+2 where the page
 *      held it), and one line per match says
 *      for how many px of scroll (and screens) the page held it at one place in
 *      the window and from which scroll position to which (a sticky stage the
 *      scroll plays through), and whether it is
 *      "still at rest" or "MOVES at rest" (the part of the window it covers,
 *      captured twice a second apart at the middle position), how smoothly
 *      it plays as a mouse wheel scrolls through it (100 px notches 300 ms apart,
 *      every display frame timed: the 95th-percentile and slowest frame, the
 *      share over 25 ms, "(STALLS)" past 2 % or a 95th percentile over 25 ms,
 *      or "(not judged: …)" where the browser draws without a graphics
 *      processor, as a cloud container's does, whose frame times judge the machine),
 *      and the scroll position of each frame: what a part the
 *      scroll drives does, for a session that cannot scroll (a hero that opens into
 *      the next section, a seam between two sections: `docs/site/graphics.md` →
 *      „Graphics built in the page, and their motion"); --reduced-motion
 *      without --frames opens every page as a visitor who asks for reduced
 *      motion sees it, for all its captures, and says nothing of what moved
 *      beside --scroll-frames' own line (a full-page capture of a page that holds a part while it scrolls); with
 *      --css RULES (repeatable) or --css-file PATH every page gets that
 *      stylesheet before anything is captured (never the comparison sheet);
 *      with --dismiss-consent, a cookie or consent dialog (one floating over
 *      the page, one in a consent tool's iframe or shadow root, or one whose id
 *      or class names it) is closed once the page has loaded, before any
 *      stylesheet goes in: its refusal pressed where it has one, else its
 *      acceptance, else its close button, and whatever still shows hidden, with
 *      its dimmed backdrop; one that comes up only during the scroll-through is
 *      hidden. Each page and width where it pressed or hid one is printed to
 *      stderr as `consent dialog on <url> at <width>: pressed "<label>", hid N
 *      elements`. For another site's pages (a craft-bar capture), never for the
 *      project's own: its dialog is part of what a run judges;
 *   4. with --compare NAME:…, writes <dir>/_compare-NAME.html — a 3-column grid of
 *      the named images (a path, or `page@WIDTH-first|full` for a capture of this
 *      run) — and screenshots it to <out>/NAME.png at 1800 px wide;
 *   5. closes the session and the server, and prints every file it wrote as an
 *      absolute path, one per line.
 *
 * Exit codes: 0 all captures written · 1 bad arguments or an invalid settings file ·
 * 2 a capture or the browser failed (the playwright-cli output is printed) ·
 * 3 the surface needs a sign-in it does not have (none saved for this tree, or expired).
 *
 * The pure halves are in `mockShotsLib.mjs`, tested by `mock-shots.test.mjs`.
 */
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { basename, join, resolve } from 'node:path';

import { devStripForSurface } from '../../lib/browser/devStrip.mjs';
import { pwAsync as pw } from '../../lib/browser/playwright.mjs';
import { checkSignedIn, loadSignIn, savedSignIn, takeSignedOutOption, wrapForSignIn } from '../../lib/browser/signIn.mjs';
import { defaultViewports, resolveSurface, runMain, takeSurfaceOption } from '../../lib/browser/surface.mjs';
import { listen, serveFolder } from '../static-server/staticServerLib.mjs';
import {
  buildCompareHtml,
  buildRunCode,
  compareLabel,
  consentReportLines,
  DEFAULT_VIEWPORTS,
  elementPrefix,
  isNumberedCapture,
  joinInjectedCss,
  motionLine,
  parseScrollReport,
  scrollLine,
  pageStem,
  parseConsentReport,
  parseMotionReport,
  parseArgs,
  planCaptures,
  resolveCompareImages,
} from './mockShotsLib.mjs';

const USAGE = `usage: design-harness mock-shots <dir> --pages a.html,b.html [--base http://host:port] [--slices] [--element [NAME=]SELECTOR]… [--element-wait MS] [--keep-fixed] [--frames N [--frame-interval MS] | --sweep | --scroll-frames N] [--reduced-motion] [--css RULES]… [--css-file PATH]… [--dismiss-consent] [--viewports 1366x768,390x844] [--out DIR] [--session NAME] [--port N] [--compare NAME:img,img,…] [--surface NAME] [--signed-out]`;

/** Rewrites an image path so the static server can serve it: absolute → /abs/…, relative → as is. */
function sheetSrc(path) {
  return path.startsWith('/') ? `/abs${path}` : path;
}

async function main() {
  const { surface, rest: afterSurface } = takeSurfaceOption(process.argv.slice(2));
  const { signedOut, rest } = takeSignedOutOption(afterSurface);
  const found = await resolveSurface({ surface });
  const opts = parseArgs(rest, { viewports: defaultViewports(found, DEFAULT_VIEWPORTS) });
  if (opts.error) {
    console.error(`mock-shots: ${opts.error}\n${USAGE}`);
    return 1;
  }
  const { hideCss } = devStripForSurface(found?.surface);
  // Only the pages of a running app sign in; a folder of mocks is served as it is.
  const signIn = opts.base ? savedSignIn(found, { base: opts.base, signedOut }) : null;
  const dir = resolve(opts.dir);
  const shotsDir = resolve(opts.out || join(dir, 'shots'));
  mkdirSync(shotsDir, { recursive: true });

  const captures = planCaptures(opts.pages, opts.viewports);
  let css = '';
  try {
    css = joinInjectedCss(opts.css, opts.cssFiles.map((f) => readFileSync(resolve(f), 'utf8')));
  } catch (err) {
    console.error(`mock-shots: --css-file could not be read: ${err.message}\n${USAGE}`);
    return 1;
  }

  let compare = null;
  if (opts.compare) {
    const images = resolveCompareImages(opts.compare.images, shotsDir).map((p) => (p.startsWith('/') ? p : resolve(p)));
    // A missing image renders an empty slot, and a sheet of empty slots reaches a
    // blind reader as if it were the comparison. A capture of this run
    // (page@WIDTH-kind) is made below, so only plain paths are checked here.
    const isPlainPath = (i) => resolve(opts.compare.images[i]) === images[i];
    const missing = images.filter((p, i) => isPlainPath(i) && !existsSync(p));
    if (missing.length > 0) {
      console.error(`mock-shots: --compare: no such image (a relative path is read from the current directory, not from <dir>):\n  ${missing.join('\n  ')}`);
      return 1;
    }
    const htmlFile = `_compare-${opts.compare.name}.html`;
    const entries = images.map((src) => ({ label: compareLabel(src), src: sheetSrc(src) }));
    writeFileSync(join(dir, htmlFile), buildCompareHtml(entries));
    compare = { htmlFile, pngPath: join(shotsDir, `${opts.compare.name}.png`) };
  }

  const server = serveFolder(dir);
  const port = await listen(server, opts.port);
  // Addressed as localhost (the server listens on 127.0.0.1, which localhost reaches):
  // a mock asks the site's dev server for its photographs and fonts on localhost, and
  // a dev server may refuse a cross-site request, so the mock must be the same site.
  const baseUrl = `http://localhost:${port}`;
  const written = [];
  let failed = false;
  try {
    const opened = await pw(opts.session, ['open', 'about:blank']);
    if (opened.status !== 0) {
      console.error(opened.stdout, opened.stderr);
      throw new Error('playwright-cli open failed');
    }
    await loadSignIn(pw, opts.session, signIn);
    const code = buildRunCode({
      baseUrl,
      base: opts.base,
      slices: opts.slices,
      element: opts.element,
      elements: opts.elements,
      elementWait: opts.elementWait,
      frames: opts.frames,
      frameInterval: opts.frameInterval,
      keepFixed: opts.keepFixed,
      css,
      hideCss,
      dismissConsent: opts.dismissConsent,
      reducedMotion: opts.reducedMotion,
      sweep: opts.sweep,
      scrollFrames: opts.scrollFrames,
      captures,
      shotsDir,
      compare,
    });
    const codeFile = join(shotsDir, `_mock-shots-${process.pid}.js`);
    writeFileSync(codeFile, wrapForSignIn(signIn, code, opts.base ? opts.pages.map((p) => `${opts.base}${p}`) : []));
    let run;
    try {
      run = await pw(opts.session, ['run-code', `--filename=${codeFile}`]);
    } finally {
      // The run-code script is only the browser's input: it is not left among the captures.
      rmSync(codeFile, { force: true });
    }
    if (signIn) {
      // A page that went to the sign-in page was captured under the name of the page asked for:
      // every capture of this run's pages goes, so no such picture is left to be read as the page.
      const stems = opts.pages.map((p) => `${pageStem(p)}-`);
      const ours = readdirSync(shotsDir).filter((n) => n.endsWith('.png') && stems.some((st) => n.startsWith(st)));
      checkSignedIn(signIn, run.stdout, [...ours.map((n) => join(shotsDir, n)), ...(compare ? [compare.pngPath] : [])]);
    }
    if (run.status !== 0 || /### Error/.test(run.stdout || '')) {
      console.error(run.stdout, run.stderr);
      failed = true;
    }
    if (opts.dismissConsent) for (const line of consentReportLines(parseConsentReport(run.stdout))) console.error(line);
    if (opts.scrollFrames > 0 && !failed) {
      const report = parseScrollReport(run.stdout);
      if (!report) {
        console.error('mock-shots: the run did not say how the scroll moved the pieces');
        failed = true;
      }
      for (const piece of report ?? []) console.log(scrollLine({ ...piece, tag: basename(piece.tag) }));
    }
    if (opts.reducedMotion && opts.frames > 0 && !failed) {
      const report = parseMotionReport(run.stdout);
      if (!report) {
        console.error('mock-shots: the run did not say what moved under reduced motion');
        failed = true;
      }
      for (const piece of report ?? []) {
        const frames = Array.from({ length: opts.frames }, (_, i) => readFileSync(`${piece.tag}-f${String(i + 1).padStart(2, '0')}.png`));
        console.log(motionLine({ ...piece, tag: basename(piece.tag) }, frames.every((f) => f.equals(frames[0]))));
      }
    }
    for (const c of captures) written.push(join(shotsDir, c.file));
    if (opts.slices) {
      // The slice count depends on each page's height, so the files are listed
      // after the run rather than planned before it.
      const all = readdirSync(shotsDir);
      for (const page of opts.pages) {
        for (const vp of opts.viewports) {
          const prefix = `${pageStem(page)}-${vp.split('x')[0]}-s`;
          for (const f of all.filter((n) => isNumberedCapture(n, prefix)).sort()) written.push(join(shotsDir, f));
        }
      }
    }
    if (opts.elements.length) {
      const all = readdirSync(shotsDir);
      for (const page of opts.pages) {
        for (const vp of opts.viewports) {
          for (const g of opts.elements) {
            const prefix = elementPrefix(page, vp, g.name);
            const found = all.filter((n) => isNumberedCapture(n, prefix)).sort();
            if (found.length === 0) console.error(`no match for ${g.selector} on ${page} at ${vp}`);
            for (const f of found) written.push(join(shotsDir, f));
          }
        }
      }
    }
    if (compare) written.push(compare.pngPath);
  } finally {
    signIn?.cleanup();
    await pw(opts.session, ['close']);
    server.close();
  }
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

runMain('mock-shots', main);
