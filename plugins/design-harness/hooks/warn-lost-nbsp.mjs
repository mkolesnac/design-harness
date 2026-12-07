#!/usr/bin/env node
// PostToolUse on Edit | Write | MultiEdit | NotebookEdit: the Write and Edit tools normalise
// U+00A0 to a plain space, so a non-breaking space typed into a file through them is silently
// lost (a full-file rewrite of a home page once dropped every one). For a file under a surface's
// source (`<root>/src/**` of a surface of the settings file), compare its non-breaking spaces with the
// committed copy and print one line when there are fewer. Warn only — a deliberate removal is
// fine; the line tells the session how to write one that survives, where the language keeps one
// (the surface language's preset, its nbspRules) and which tool checks every changed file
// (`design-harness nbsp-diff`). Scoping and the line: lib/hooks/nbspScope.mjs.
//
// A no-op in a cloud session and in a project without design-harness.json (lib/hooks/gate.mjs).
// Always exits 0.

import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

import { loadPreset } from '../lib/config.mjs';
import { SETTINGS_FILE, activeRoot, gitToplevel, isCloudSession, parsePayload } from '../lib/hooks/gate.mjs';
import { nbspWarning, relativeTo, surfaceForFile } from '../lib/hooks/nbspScope.mjs';
import { countNbsp } from '../tools/nbsp-diff/nbspDiffLib.mjs';

async function main() {
  if (isCloudSession()) return;
  const payload = parsePayload(readFileSync(0, 'utf8'));
  if (!payload) return;
  const input = payload.tool_input ?? {};
  const file = input.file_path || input.notebook_path || '';
  if (!file || !existsSync(file)) return;
  if (!activeRoot(payload)) return;

  // The file's own tree (a worktree's root inside a worktree) holds the settings its surfaces' roots are relative to.
  const root = gitToplevel(dirname(file));
  if (!root || !existsSync(join(root, SETTINGS_FILE))) return;
  const rel = relativeTo(root, file);
  if (!rel) return;
  let settings;
  try {
    settings = JSON.parse(readFileSync(join(root, SETTINGS_FILE), 'utf8'));
  } catch {
    return;
  }
  const surface = surfaceForFile(rel, settings);
  if (!surface) return;

  const now = countNbsp(readFileSync(file, 'utf8'));
  let committed = '';
  try {
    committed = execFileSync('git', ['show', `HEAD:${rel}`], { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], maxBuffer: 64 * 1024 * 1024 });
  } catch {
    return; // not committed yet: nothing to compare with
  }
  const was = countNbsp(committed);
  if (was <= now) return;

  let preset = null;
  const language = settings.surfaces[surface.name]?.language;
  if (typeof language === 'string' && /^[a-z]{2,3}$/.test(language)) {
    try {
      preset = await loadPreset('languages', language);
    } catch {
      // an unknown language: the line goes without its rules
    }
  }
  console.log(nbspWarning({ rel, now, was, surface: surface.name, preset }));
}

// Never a non-zero exit, and no process.exit: on macOS a pipe write is asynchronous.
main().catch(() => {});
