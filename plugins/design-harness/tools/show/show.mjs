#!/usr/bin/env node
/**
 * show — open a sheet or a picture on the owner's screen, and print its link line.
 *
 * Usage:
 *   design-harness show "/abs/scratch/looks.png::The three looks" [/abs/other.png …]
 *   design-harness show --drop /abs/scratch/old-sheet.png
 *
 * Opens each picture in the system's picture viewer (Preview on a Mac), so the owner sees
 * the sheet without hunting for it; a file that is not a picture, a page, is not opened,
 * since it would open in the owner's own browser, which a run never uses. It prints
 * one markdown link line per file, `[<label>](<absolute path>)`, to paste as the
 * reply's own text right before the question: a question's text can be neither clicked
 * nor copied. The label is the file's name where none is given. Nothing is opened in a
 * cloud session, in an unattended one (`claude -p`: a trial, a dry run) or with
 * `DESIGN_HARNESS_NO_OPEN=1`; the link lines are printed all the same. In a cloud session
 * someone is there to answer, the paths open nothing for the owner, so it also says on stderr
 * how to hand the files over: the pictures attached to the message that asks, the pages
 * published as private pages (`lib/handover.mjs`).
 *
 * Marks each file shown for this session (`lib/sheets.mjs`): the `require-sheet-link`
 * hook refuses the question about a sheet `option-sheet --numbered` or `copy-sheet` made for
 * the owner, the one carrying its title, while it has not been shown. `--drop` forgets such a sheet without opening it, for one a
 * redraw under another name replaced.
 *
 * Exit codes: 0 shown (a viewer that failed to start is reported, and the links still
 * stand) · 1 bad arguments or a missing file, before anything is opened.
 *
 * The pure half is `showLib.mjs`, tested by `show.test.mjs`.
 */
import { spawnSync } from 'node:child_process';
import { resolve } from 'node:path';

import { handoverNote, isAttendedCloud } from '../../lib/handover.mjs';
import { dropSheet, markShown, mtimeOf } from '../../lib/sheets.mjs';
import { isPicture, linkLine, openerCommand, parseShowArgs, whyNotOpened } from './showLib.mjs';

const USAGE = 'usage: design-harness show FILE[::LABEL] … | design-harness show --drop FILE …';

const opts = parseShowArgs(process.argv.slice(2));
if (opts.error) {
  console.error(`show: ${opts.error}\n${USAGE}`);
  process.exit(1);
}
const files = opts.files.map((f) => ({ ...f, path: resolve(f.path) }));

if (opts.drop) {
  for (const f of files) dropSheet(f.path);
  process.exit(0);
}

const missing = files.filter((f) => mtimeOf(f.path) === null);
if (missing.length > 0) {
  for (const f of missing) console.error(`show: no file at ${f.path}`);
  process.exit(1);
}

const why = whyNotOpened(process.env);
for (const f of files) {
  if (!why && isPicture(f.path)) {
    const { cmd, args } = openerCommand(process.platform, f.path);
    const run = spawnSync(cmd, args, { stdio: 'ignore', timeout: 15000 });
    if (run.error || run.status !== 0) console.error(`show: could not open ${f.path} with ${cmd}; the link below still opens it`);
  }
  markShown(f.path);
  console.log(linkLine(f.path, f.label));
}
if (why) console.error(`show: nothing opened (${why}); the link lines stand`);
if (isAttendedCloud(process.env)) console.error(`show: ${handoverNote(files.map((f) => f.path), isPicture)}`);
