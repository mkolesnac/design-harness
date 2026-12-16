#!/usr/bin/env node
/**
 * option-sheet — put a choice's pictures on one image, each option in its own
 * column, for the owner to open from a link before the question is asked.
 *
 * Usage:
 *   design-harness option-sheet --out <scratch>/options.png \
 *        [--title "Which design should the jobs list have?"] [--session NAME] \
 *        [--note "Each column is one design, drawn on the same two screens."] [--numbered] \
 *        --option "Section on the page" /abs/a-today-1366.png::Today /abs/a-week.png::This week \
 *             --recommended --about "Calm: everything on one page. New rows slide in." \
 *        --option "Drawer" /abs/b-button-1366.png::The button /abs/b-drawer-1366.png::The drawer
 *
 * --note is the line under the title that says how to read the sheet. --numbered numbers
 * the columns, for a sheet the owner chooses from, so the question can name an option by
 * its column, and notes it for the session: the `require-sheet-link` hook refuses the
 * question that carries the sheet's title until `design-harness show` has opened it. --recommended and --about (one sentence on the option: what kind it is, and
 * what a still cannot show, such as where it moves) belong to the --option before them.
 *
 * Every argument after `--option LABEL` up to the next `--option` is one of its
 * pictures, `path::caption` or a bare path (captioned by its file name). The
 * n-th picture of every option lands on the same row, so list matching states
 * in the same order. Relative paths are resolved against the current directory.
 *
 * Writes the sheet's HTML beside --out as `_<name>.html`, renders it with
 * `mock-shots` (its own server and named playwright session; no browser window
 * is shown), saves the full-page capture as --out and prints that absolute
 * path, ready to be linked to the owner as a markdown link. A sheet whose
 * pictures would make it taller than a browser captures whole (about 16000 px)
 * is drawn with a narrower grid until it fits.
 *
 * Exit codes: 0 written · 1 bad arguments or a missing picture · 2 the render failed.
 *
 * The pure halves (argument parsing, captions, the HTML, the render call) are
 * in `optionSheetLib.mjs`, tested by `option-sheet.test.mjs`.
 */
import { statSync } from 'node:fs';
import { resolve } from 'node:path';

import { loadSharp } from '../../lib/deps.mjs';
import { buildSheetHtml, parseArgs, sheetScale } from './optionSheetLib.mjs';
import { renderSheet } from './renderSheet.mjs';

const USAGE = `usage: design-harness option-sheet --out FILE.png [--title TEXT] [--note TEXT] [--numbered] [--session NAME] --option LABEL img[::caption] … [--recommended] [--about TEXT] [--option LABEL img …]`;

const argv = process.argv.slice(2);
// Per process: playwright-cli session names are machine-wide, so parallel sheets
// under one fixed name close each other's browser.
let session = `option-sheet-${process.pid}`;
const sessionAt = argv.indexOf('--session');
if (sessionAt >= 0) {
  session = argv[sessionAt + 1];
  argv.splice(sessionAt, 2);
  if (!session) {
    console.error(`option-sheet: --session needs a name\n${USAGE}`);
    process.exit(1);
  }
}
const opts = parseArgs(argv);
if (opts.error) {
  console.error(`option-sheet: ${opts.error}\n${USAGE}`);
  process.exit(1);
}

const options = opts.options.map((o) => ({
  ...o,
  images: o.images.map((img) => ({ ...img, path: resolve(img.path) })),
}));
const missing = options.flatMap((o) => o.images).filter((img) => {
  try {
    return !statSync(img.path).isFile();
  } catch {
    return true;
  }
});
if (missing.length > 0) {
  for (const img of missing) console.error(`missing: ${img.path}`);
  process.exit(1);
}

// A sheet too tall to capture whole is narrowed until it fits (MAX_SHEET_HEIGHT).
const sharp = loadSharp();
const sizes = await Promise.all(
  options.map((o) => Promise.all(o.images.map(async (img) => {
    const { width, height } = await sharp(img.path).metadata();
    return { width, height };
  }))),
);
const head = (opts.note ? 60 : 0) + (options.some((o) => o.about) ? 100 : 0);
const html = buildSheetHtml({ ...opts, options, scale: sheetScale(sizes, { head }) });
process.exit(renderSheet({ tool: 'option-sheet', html, out: opts.out, session, forOwner: Boolean(opts.numbered), title: opts.title }));
