#!/usr/bin/env node
// PreToolUse on AskUserQuestion: refuses the question about a sheet made for the owner this
// session (`option-sheet --numbered`, `copy-sheet`), the one that carries the sheet's title,
// while the sheet has not been opened with `design-harness show`. What counts and why:
// `lib/hooks/sheetLinkLib.mjs`, tested in `sheetLink.test.mjs` beside it; the session's
// record of sheets: `lib/sheets.mjs`.
//
// A no-op in a cloud session. Unlike most hooks it does not wait for design-harness.json: on a
// new project the setup's interview asks about its sheets before the settings are written; a
// session that made no sheet for the owner has no record, and passes. Exit 2 with the reason on
// stderr blocks the call; anything else is silent. Any failure to read the input exits 0: this
// hook must never block on its own error.

import { readFileSync } from 'node:fs';

import { isCloudSession, parsePayload } from '../lib/hooks/gate.mjs';
import { refusal, unshownSheets } from '../lib/hooks/sheetLinkLib.mjs';

if (isCloudSession()) process.exit(0);

let payload;
try {
  payload = parsePayload(readFileSync(0, 'utf8'));
} catch {
  process.exit(0);
}
if (!payload || payload.tool_name !== 'AskUserQuestion') process.exit(0);

let unshown;
try {
  unshown = unshownSheets(payload);
} catch {
  process.exit(0);
}
if (unshown.length === 0) process.exit(0);

// exitCode rather than process.exit: on macOS a pipe write is asynchronous, and exiting early can cut the reason off.
process.stderr.write(`${refusal(unshown)}\n`);
process.exitCode = 2;
