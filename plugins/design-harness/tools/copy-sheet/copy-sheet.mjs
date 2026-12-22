#!/usr/bin/env node
/**
 * copy-sheet — put several versions of a page's text side by side on one image,
 * each drawn as a plain wireframe of the whole page, for the owner to open from a
 * link before choosing what the page says. No image model: the words come from the
 * files, and grey boxes stand where pictures go.
 *
 * Usage:
 *   design-harness copy-sheet --out <scratch>/messages.png \
 *        [--title "Which version should your homepage use?"] [--session NAME] \
 *        [--note "Colours, pictures and layout are chosen in the next step."] \
 *        --option "From job to invoice" copy/a.md --recommended \
 *             --for "A finished job becomes a sent invoice." \
 *             --readers "Ranked 1st, 1st and 3rd" --weak "No customer's word for it yet" \
 *        --option "Today's text" copy/today.md
 *
 * --recommended, --for (what the version promises), --readers (what the readers who
 * compared the versions said) and --weak (what speaks against it) belong to the
 * --option before them, each optional. --note is added to the line under the title
 * that says how to read the sheet.
 *
 * An option's file holds one page's words in Markdown, a "## " heading per section in
 * the page's order, the hero first:
 *
 *   ## Hero
 *   **Headline:** From finished job to sent invoice
 *   - 2: a runner-up, left off the sheet
 *   **Lead:** Wordbill is invoicing for translators. Every invoice shows the words it charges for.
 *   **Button:** Try it on your last job
 *
 *   ## The count (M2)
 *   **Heading:** An invoice nobody has to question
 *   **Lead:** Its files and their words are listed under the total.
 *   **Picture:** an invoice with its list of files
 *   - **Word files**: an entry of a list on the page, such as a question and its answer
 *
 * The fields are Headline or Heading, Lead, Text (any other line a visitor reads, a
 * second button included, as many as there are), Button, and Caption or Picture, which
 * draw the grey box: a Picture line's words, what the picture will show, are set in its
 * box, and a Caption's stay off the sheet. Another field is refused, so no line goes missing
 * unseen. A text may run on over the next lines, up to an empty one. Section names,
 * runners-up (a list entry that opens on its number) and any other line are the run's
 * own notes and are left off.
 *
 * Writes the sheet's HTML beside --out as `_<name>.html`, saves its capture as --out
 * and prints that absolute path. The sheet is noted for the session: the
 * `require-sheet-link` hook refuses the question that carries the sheet's title until
 * `design-harness show` has opened it and printed its link line.
 *
 * Exit codes: 0 written · 1 bad arguments, or a file missing or not in this form ·
 * 2 the render failed.
 *
 * The pure halves are in `copySheetLib.mjs`, tested by `copy-sheet.test.mjs`.
 */
import { readFileSync } from 'node:fs';

import { renderSheet } from '../option-sheet/renderSheet.mjs';
import { buildSheetHtml, parseArgs, parsePage, sheetWidth } from './copySheetLib.mjs';

const USAGE = `usage: design-harness copy-sheet --out FILE.png [--title TEXT] [--note TEXT] [--session NAME] --option NAME FILE.md [--recommended] [--for TEXT] [--readers TEXT] [--weak TEXT] … [--option NAME FILE.md …]`;

function refuse(message) {
  console.error(`copy-sheet: ${message}`);
  process.exit(1);
}

const argv = process.argv.slice(2);
// Per process: playwright-cli session names are machine-wide, so parallel sheets
// under one fixed name close each other's browser.
let session = `copy-sheet-${process.pid}`;
const sessionAt = argv.indexOf('--session');
if (sessionAt >= 0) {
  session = argv[sessionAt + 1];
  argv.splice(sessionAt, 2);
  if (!session) refuse(`--session needs a name\n${USAGE}`);
}
const opts = parseArgs(argv);
if (opts.error) refuse(`${opts.error}\n${USAGE}`);

const options = opts.options.map((o) => {
  let words;
  try {
    words = readFileSync(o.file, 'utf8');
  } catch {
    refuse(`cannot read ${o.file}`);
  }
  const page = parsePage(words);
  if (page.error) refuse(`${o.file}: ${page.error}`);
  return { ...o, sections: page.sections };
});

const html = buildSheetHtml({ title: opts.title, note: opts.note, options });
process.exit(renderSheet({ tool: 'copy-sheet', html, out: opts.out, session, width: sheetWidth(options.length), forOwner: true, title: opts.title }));
