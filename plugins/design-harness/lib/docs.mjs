/**
 * The plugin's docs by name: `docs/engine/steps.md` is `engine/steps`. A
 * consuming project's own commands read the engine through
 * `design-harness docs path <name>`, since they cannot use ${CLAUDE_PLUGIN_ROOT}.
 */
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join, relative, sep } from 'node:path';

import { HarnessError } from './errors.mjs';

export function docsDir(pluginRoot) {
  return join(pluginRoot, 'docs');
}

/** Every doc name, sorted. */
export function listDocs(pluginRoot) {
  const root = docsDir(pluginRoot);
  if (!existsSync(root)) return [];
  const out = [];
  const walk = (dir) => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const full = join(dir, entry.name);
      if (entry.isDirectory()) walk(full);
      else if (entry.isFile() && entry.name.endsWith('.md')) out.push(relative(root, full).slice(0, -3).split(sep).join('/'));
    }
  };
  walk(root);
  return out.sort();
}

/** The absolute path of a doc; `name` may carry the .md suffix. */
export function docPath(pluginRoot, name) {
  const clean = name.replace(/\.md$/, '').replace(/^\/+/, '').replace(/^docs\//, '');
  if (!clean || clean.split('/').some((part) => part === '..' || part === '.' || part === '')) {
    throw new HarnessError(`not a doc name: "${name}" (names look like engine/steps or site/core)`, { exitCode: 2 });
  }
  const path = join(docsDir(pluginRoot), `${clean}.md`);
  if (!existsSync(path)) {
    const names = listDocs(pluginRoot);
    throw new HarnessError(
      `no doc "${clean}" in ${docsDir(pluginRoot)} (${names.length ? `known: ${names.join(', ')}` : 'the plugin has no docs yet'})`,
    );
  }
  return path;
}

/** The most characters one Read call takes of a doc: the tool refuses a range over 25,000 tokens, and the docs run at about 2.8 characters a token, line numbers included. */
export const READ_CHARS = 55_000;

/** The absolute path of a doc or a skill: `engine/steps`, or `skills/improve-site` for `skills/improve-site/SKILL.md`. */
function readPath(pluginRoot, name) {
  const skill = /^\/?skills\/([a-z][a-z0-9-]*)(?:\/SKILL(?:\.md)?)?$/.exec(name);
  if (!skill) return docPath(pluginRoot, name);
  const path = join(pluginRoot, 'skills', skill[1], 'SKILL.md');
  if (!existsSync(path)) throw new HarnessError(`no skill "${skill[1]}" in ${join(pluginRoot, 'skills')}`);
  return path;
}

/**
 * The Read calls that load each named doc whole, in the order named, a doc named twice once:
 * `[{ path, offset, limit }]`, the ranges of one doc following on from each other, each at most
 * `maxChars`. A range ends before a heading where one stands in its last third.
 */
export function docReads(pluginRoot, names, { maxChars = READ_CHARS } = {}) {
  const out = [];
  for (const path of new Set(names.map((name) => readPath(pluginRoot, name)))) {
    const lines = readFileSync(path, 'utf8').replace(/\n$/, '').split('\n');
    let start = 0;
    while (start < lines.length) {
      let end = start;
      let chars = 0;
      let heading = null;
      while (end < lines.length && (end === start || chars + lines[end].length + 1 <= maxChars)) {
        if (chars > (maxChars * 2) / 3 && /^#{1,6} /.test(lines[end])) heading = end;
        chars += lines[end].length + 1;
        end++;
      }
      if (end < lines.length && heading !== null) end = heading;
      out.push({ path, offset: start + 1, limit: end - start });
      start = end;
    }
  }
  return out;
}
