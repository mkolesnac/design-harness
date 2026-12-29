#!/usr/bin/env node
// PreToolUse on Claude in Chrome's tools (mcp__claude-in-chrome__*): refuses them and hands the agent
// `playwright-cli` and the `design-harness` capture tools instead. What counts, why, and the escape
// hatch (DESIGN_HARNESS_ALLOW_CHROME=1): `lib/hooks/chromeLib.mjs`, tested in `chrome.test.mjs` beside it.
//
// A no-op in a cloud session, and without design-harness.json or a saved run (lib/hooks/gate.mjs).
// Exit 2 with the reason on stderr blocks the call and tells the agent what to use; anything else
// is silent. Any failure to read the input exits 0 — this hook must never block on its own error.

import { readFileSync } from 'node:fs';

import { activeRoot, isCloudSession, parsePayload } from '../lib/hooks/gate.mjs';
import { REFUSAL, chromeAllowed, isChromeTool } from '../lib/hooks/chromeLib.mjs';

if (isCloudSession()) process.exit(0);

let payload;
try {
  payload = parsePayload(readFileSync(0, 'utf8'));
} catch {
  process.exit(0);
}
if (!payload) process.exit(0);
if (!isChromeTool(payload.tool_name)) process.exit(0);
if (chromeAllowed()) process.exit(0);
// The settings gate last: it costs a git call.
if (!activeRoot(payload)) process.exit(0);

// exitCode rather than process.exit: on macOS a pipe write is asynchronous, and exiting early can cut the reason off.
process.stderr.write(`${REFUSAL}\n`);
process.exitCode = 2;
