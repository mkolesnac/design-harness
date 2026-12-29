/**
 * A surface's records: where each one is (the records layout under the surface's
 * records folder, `recordPaths` for any exception) and the one value the loader
 * reads out of them, the canvas colour from DESIGN.md's frontmatter.
 * docs/settings.md → „The records" documents every record.
 */
import { readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

import { DEFAULTS, RECORDS } from './defaults.mjs';

/**
 * Every record's absolute path: `recordPaths[name]` when set, else the layout path
 * under the records folder. Returns `{ folder, <record>: path, … }`.
 */
export function recordFiles(projectRoot, recordsFolder, recordPaths = {}) {
  const folder = resolve(projectRoot, recordsFolder);
  const out = { folder };
  for (const [name, rec] of Object.entries(RECORDS)) out[name] = recordPaths[name] ? resolve(projectRoot, recordPaths[name]) : join(folder, rec.path);
  return out;
}

function readText(path) {
  try {
    return readFileSync(path, 'utf8');
  } catch {
    return null;
  }
}

/**
 * The canvas colour from DESIGN.md's YAML frontmatter: the first of
 * DEFAULTS.canvasTokens under `colors:` whose value is a #rrggbb hex, or null.
 */
export function canvasFromDesign(designText, tokens = DEFAULTS.canvasTokens) {
  if (typeof designText !== 'string' || !designText.startsWith('---')) return null;
  const end = designText.indexOf('\n---', 3);
  if (end < 0) return null;
  const front = designText.slice(3, end).split('\n');
  const colors = {};
  let inColors = false;
  for (const line of front) {
    if (/^colors:\s*$/.test(line)) {
      inColors = true;
      continue;
    }
    if (inColors) {
      if (/^\S/.test(line)) break;
      const m = line.match(/^\s+([A-Za-z0-9_-]+):\s*["']?(#[0-9a-fA-F]{6})["']?\s*(#.*)?$/);
      if (m) colors[m[1].toLowerCase()] = m[2].toLowerCase();
    }
  }
  for (const t of tokens) if (colors[t]) return colors[t];
  return null;
}

/** The canvas colour of a surface's records, or null when its DESIGN.md names none. */
export function recordsCanvas(files) {
  return canvasFromDesign(readText(files.design));
}
