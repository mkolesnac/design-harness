#!/usr/bin/env node
// PreToolUse on Write | Bash: refuses a hand-written Playwright script that loads a page and reads
// element boxes or computed styles, and hands the agent the ready-made `design-harness measure`
// command instead. The pattern and the reasons live in `lib/hooks/handMeasureLib.mjs` (tested by
// `handMeasure.test.mjs` beside it). A script the shipped tools genuinely cannot replace carries a
// comment line `measure cannot: <reason>` and passes. Files under the project's `scripts/` folders
// and tests are never judged.
//
// A no-op in a cloud session, and without design-harness.json or a saved run (lib/hooks/gate.mjs).
// Exit 2 with the reason on stderr blocks the call and tells the agent what to run; anything else
// is silent. Any failure to read the input exits 0 — this hook must never block on its own error.

import { readFileSync } from 'node:fs';

import { activeRoot, isCloudSession, parsePayload } from '../lib/hooks/gate.mjs';
import { REFUSAL, isExemptPath, isHandMeasureScript } from '../lib/hooks/handMeasureLib.mjs';

if (isCloudSession()) process.exit(0);

let payload;
try {
  payload = parsePayload(readFileSync(0, 'utf8'));
} catch {
  process.exit(0);
}
if (!payload) process.exit(0);

const tool = payload.tool_name ?? '';
const input = payload.tool_input ?? {};

let text = '';
let filePath = '';
if (tool === 'Write') {
  text = input.content ?? '';
  filePath = input.file_path ?? '';
} else if (tool === 'Bash') {
  text = input.command ?? '';
} else {
  process.exit(0);
}

if (isExemptPath(filePath)) process.exit(0);
if (!isHandMeasureScript(text)) process.exit(0);
// The settings gate last: it costs a git call, and most calls are let through above.
if (!activeRoot(payload)) process.exit(0);

// exitCode rather than process.exit: on macOS a pipe write is asynchronous, and exiting early can cut the reason off.
process.stderr.write(`${REFUSAL}\n`);
process.exitCode = 2;
