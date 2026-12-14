#!/usr/bin/env node
// SessionStart (a new session, not a resumed, cleared or compacted one): where the app changed since
// the marketing site was last checked against it, hands the session one sentence to pass on to the
// owner, naming `/design-harness:sync`. When, how often and in what words: lib/hooks/syncReminderLib.mjs,
// tested in syncReminder.test.mjs beside it. What changed: tools/sync-check.
//
// The day of the last reminder is kept in <main tree>/.design-harness/sync-reminder.json. A no-op in a
// cloud session, in a project without design-harness.json (lib/hooks/gate.mjs) and in a worktree, whose
// session is already at work on something. It starts nothing and never blocks: always exits 0.

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

import { activeRoot, isCloudSession, parsePayload } from '../lib/hooks/gate.mjs';
import { REMINDED_FILE, reminder, reminderOutput } from '../lib/hooks/syncReminderLib.mjs';
import { projectContext } from '../lib/projectRoot.mjs';
import { readJson, readSites, today } from '../tools/sync-check/syncState.mjs';

function main() {
  if (isCloudSession()) return;
  const payload = parsePayload(readFileSync(0, 'utf8'));
  if (!payload || payload.source !== 'startup') return;
  const root = activeRoot(payload);
  if (!root) return;
  const ctx = projectContext(root);
  if (ctx.tree !== 'main') return;
  const path = join(ctx.stateDir, REMINDED_FILE);
  const date = today();
  const remindedOn = readJson(path)?.date ?? null;
  if (remindedOn === date) return; // before any of sync-check's git calls
  const text = reminder(readSites(ctx, { date }), { today: date, remindedOn });
  if (!text) return;
  mkdirSync(ctx.stateDir, { recursive: true });
  writeFileSync(path, `${JSON.stringify({ date })}\n`);
  process.stdout.write(reminderOutput(text));
}

try {
  main();
} catch {
  // a reminder is never worth an error at the start of a session
}
// No process.exit: on macOS a pipe write is asynchronous, and exiting early can cut the output off.
