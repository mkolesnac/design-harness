#!/usr/bin/env node
/**
 * option-sheet — put a choice's pictures on one image, each option under its own
 * head, for the owner to open from a link before the question is asked.
 *
 * Usage:
 *   design-harness option-sheet --out <scratch>/options.png \
 *        [--title "Which design should the jobs list have?"] [--session NAME] \
 *        [--note "Each option is one design, drawn on the same two screens."] [--numbered] \
 *        --option "Section on the page" /abs/a-today-1366.png::Today /abs/a-week.png::This week \
 *             --recommended --about "Calm: everything on one page. New rows slide in." \
 *        --option "Drawer" /abs/b-button-1366.png::The button /abs/b-drawer-1366.png::The drawer
 *
 * --note is the line under the title that says how to read the sheet. Where the tool
 * sets the options in rows, its words „column" and „columns" are drawn as „row" and „rows". --numbered numbers the options, for a sheet the
 * owner chooses from, so the question can name an option by its number, and notes it for the session: the `require-sheet-link` hook refuses the
 * question that carries the sheet's title until `design-harness show` has opened it. --recommended and --about (one sentence on the option: what kind it is, and
 * what a still cannot show, such as where it moves) belong to the --option before them.
 *
 * Every argument after `--option LABEL` up to the next `--option` is one of its
 * pictures, `path::caption` or a bare path (captioned by its file name). The
 * n-th picture of every option lands in the same place, so list matching states
 * in the same order; `-::caption` (or a bare `-`) holds the place of a state an option
 * has no picture of, its caption saying why. Relative paths are resolved against the
 * current directory.
 *
 * The n-th pictures of every option are drawn at one width, so a render made at
 * 1536 px stands as wide as the 1366 px capture of the same screen; each such row of
 * pictures is as wide against the others as its widest picture is, so a phone screen
 * stays as narrow beside a desktop screen as it is. The options stand side by side,
 * a column each, the widest picture filling its column; where that would draw the
 * pictures less than two thirds as large as one option to a row does, each option
 * takes a row, its pictures left to right at most at their place's width, wrapping onto
 * lines every option shares.
 *
 * Writes the sheet's HTML beside --out as `_<name>.html`, renders it with
 * `mock-shots` (its own server and named playwright session; no browser window
 * is shown), saves the full-page capture as --out and prints that absolute
 * path, ready to be linked to the owner as a markdown link. A sheet whose
 * pictures would make it taller than a browser captures whole (about 16000 px)
 * is drawn at a smaller scale until it fits.
 *
 * Exit codes: 0 written · 1 bad arguments or a missing picture · 2 the render failed.
 *
 * The pure halves (argument parsing, captions, the HTML, the render call) are
 * in `optionSheetLib.mjs`, tested by `option-sheet.test.mjs`.
 */
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, renameSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { basename, dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import { loadSharp } from '../../lib/deps.mjs';
import { noteSheet } from '../../lib/sheets.mjs';
import { buildSheetHtml, levelRows, noteFor, parseArgs, renderCall, sheetLayout } from './optionSheetLib.mjs';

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
  images: o.images.map((img) => (img.blank ? img : { ...img, path: resolve(img.path) })),
}));
const missing = options.flatMap((o) => o.images).filter((img) => !img.blank).filter((img) => {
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

// The n-th pictures at one width, each place in proportion; the options in columns, or in rows where that draws them
// larger; narrowed until the sheet captures whole (sheetLayout, MAX_SHEET_HEIGHT).
const sharp = loadSharp();
const sizes = await Promise.all(
  options.map((o) => Promise.all(o.images.map(async (img) => {
    if (img.blank) return { width: 0, height: 0 };
    const { width, height } = await sharp(img.path).metadata();
    return { width, height };
  }))),
);
const drawn = levelRows(sizes);
const layout = sheetLayout(drawn, { note: Boolean(opts.note), about: options.map((o) => Boolean(o.about)) });
const sized = options.map((o, i) => ({ ...o, images: o.images.map((img, r) => ({ ...img, ...drawn[i][r] })) }));
const html = buildSheetHtml({ ...opts, note: noteFor(opts.note, layout), options: sized, layout });

const out = resolve(opts.out);
const dir = dirname(out);
const htmlFile = `_${basename(out).replace(/\.png$/i, '')}.html`;
mkdirSync(dir, { recursive: true });
writeFileSync(join(dir, htmlFile), html);

const shotsDir = mkdtempSync(join(dir, '_option-sheet-'));
const { args, capture } = renderCall({ dir, htmlFile, shotsDir, session });
const mockShots = join(dirname(fileURLToPath(import.meta.url)), '..', 'mock-shots', 'mock-shots.mjs');
const run = spawnSync(process.execPath, [mockShots, ...args], { encoding: 'utf8' });
let rendered = run.status === 0;
if (rendered) {
  try {
    renameSync(join(shotsDir, capture), out);
  } catch {
    rendered = false;
  }
}
rmSync(shotsDir, { recursive: true, force: true });
if (!rendered) {
  console.error(run.stdout, run.stderr);
  console.error('option-sheet: rendering the sheet failed');
  process.exit(2);
}
console.log(out);
if (opts.numbered) {
  noteSheet(out, { title: opts.title });
  console.error(`option-sheet: noted as a sheet for the owner's question; the session that asks that question shows it right before asking (design-harness show ${out}), an agent that only makes it opens nothing`);
}
