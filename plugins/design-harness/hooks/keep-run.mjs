#!/usr/bin/env node
// PostToolUse on AskUserQuestion, SubagentStop and SessionEnd: saves the run this session is on
// (`design-harness run`), so what the owner answered and what an agent made outlives a session cut
// short before the run's next `run save`. An answer is kept in the owner's words; one that may hold
// a password or a key is not. What it saves and why: `lib/hooks/keepRunLib.mjs`, tested in
// `keepRun.test.mjs` beside it.
//
// A no-op in a cloud session, whose disk goes with it, and in a session on no saved run. Always
// exits 0, silent: a failed save never blocks an answer or an agent.

import { readFileSync } from 'node:fs';

import { isCloudSession, parsePayload } from '../lib/hooks/gate.mjs';
import { keepRun } from '../lib/hooks/keepRunLib.mjs';

try {
  if (!isCloudSession()) keepRun(parsePayload(readFileSync(0, 'utf8')));
} catch {
  // never block anything
}
