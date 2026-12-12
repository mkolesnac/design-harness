#!/usr/bin/env node
// PreToolUse on AskUserQuestion: refuses `/design-harness:init`'s craft-bar sheet question when a
// sheet's question does not carry that sheet's absolute path. What counts and why:
// `lib/hooks/sheetLinkLib.mjs`, tested in `sheetLink.test.mjs` beside it.
//
// A no-op in a cloud session. Unlike the other hooks it does not wait for design-harness.json: on a
// new project the interview asks this question before the settings are written; the question's own
// wording is the gate. Exit 2 with the reason on stderr blocks the call; anything else is silent.
// Any failure to read the input exits 0 — this hook must never block on its own error.

import { existsSync, readFileSync } from 'node:fs';

import { isCloudSession, parsePayload } from '../lib/hooks/gate.mjs';
import { missingSheetLinks, refusal } from '../lib/hooks/sheetLinkLib.mjs';

if (isCloudSession()) process.exit(0);

let payload;
try {
  payload = parsePayload(readFileSync(0, 'utf8'));
} catch {
  process.exit(0);
}
if (!payload || payload.tool_name !== 'AskUserQuestion') process.exit(0);

let missing;
try {
  missing = missingSheetLinks(payload.tool_input, { exists: existsSync });
} catch {
  process.exit(0);
}
if (missing.length === 0) process.exit(0);

// exitCode rather than process.exit: on macOS a pipe write is asynchronous, and exiting early can cut the reason off.
process.stderr.write(`${refusal(missing)}\n`);
process.exitCode = 2;
