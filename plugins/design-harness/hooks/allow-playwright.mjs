#!/usr/bin/env node
// PreToolUse on Bash: conservatively auto-approve playwright-cli inspection commands whose
// quoted arguments hold shell metacharacters (which Claude Code's permission matcher splits on).
// What counts and why: lib/hooks/allowPlaywrightLib.mjs. It never denies: a command it does not
// approve gets no decision (exit 0, no output) and the normal permission flow runs.
//
// A no-op in a cloud session, and without design-harness.json or a saved run (lib/hooks/gate.mjs).

import { readFileSync } from 'node:fs';

import { activeRoot, isCloudSession, parsePayload } from '../lib/hooks/gate.mjs';
import { allowOutput, approves } from '../lib/hooks/allowPlaywrightLib.mjs';

function main() {
  if (isCloudSession()) return;
  let payload;
  try {
    payload = parsePayload(readFileSync(0, 'utf8'));
  } catch {
    return;
  }
  if (!payload || payload.tool_name !== 'Bash') return;
  if (!approves(payload.tool_input && payload.tool_input.command)) return;
  if (!activeRoot(payload)) return;
  process.stdout.write(allowOutput());
}

main();
// No process.exit: on macOS a pipe write is asynchronous, and exiting early can cut the decision off.
