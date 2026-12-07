/**
 * A surface's records: where each one is (the records layout under the surface's
 * records folder, `recordPaths` for any exception) and the few values the loader
 * reads out of them — the craft bar from PRODUCT.md, the product's name and one
 * paragraph from the product facts, the canvas colour from DESIGN.md's
 * frontmatter. docs/settings.md → „The records" documents every record.
 */
import { readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

import { DEFAULTS, RECORD_GROUPS, RECORDS } from './defaults.mjs';
import { markdownSection } from './markdown.mjs';

/**
 * Every record's absolute path: `recordPaths[name]` when set, else the path in
 * its group's folder override (`recordPaths.audience`), else the layout path
 * under the records folder. Returns `{ folder, <record>: path, … }`.
 */
export function recordFiles(projectRoot, recordsFolder, recordPaths = {}) {
  const folder = resolve(projectRoot, recordsFolder);
  const out = { folder };
  for (const [name, rec] of Object.entries(RECORDS)) {
    if (recordPaths[name]) out[name] = resolve(projectRoot, recordPaths[name]);
    else if (rec.group && recordPaths[rec.group]) {
      const inFolder = rec.path.slice(RECORD_GROUPS[rec.group].folder.length + 1);
      out[name] = join(resolve(projectRoot, recordPaths[rec.group]), inFolder);
    } else out[name] = join(folder, rec.path);
  }
  return out;
}

function readText(path) {
  try {
    return readFileSync(path, 'utf8');
  } catch {
    return null;
  }
}

/** The lines of the first `##` section whose heading starts with `title` (case ignored), or null. */
export function sectionStartingWith(markdown, title) {
  if (typeof markdown !== 'string') return null;
  const lines = markdown.split('\n');
  const want = title.toLowerCase();
  const start = lines.findIndex((l) => /^##\s/.test(l) && l.replace(/^##\s+/, '').trim().toLowerCase().startsWith(want));
  if (start < 0) return null;
  let end = lines.length;
  for (let i = start + 1; i < lines.length; i++) {
    if (/^#{1,2}\s/.test(lines[i])) {
      end = i;
      break;
    }
  }
  return lines.slice(start + 1, end).join('\n').trim();
}

/**
 * The craft bar of a PRODUCT.md text: the sites of its „The craft bar" section,
 * one per bullet, each as a host name with its path when it has one
 * (`https://stripe.com/` → `stripe.com`). A bullet without a URL is skipped.
 */
export function craftBarSites(productText, section = DEFAULTS.craftBar.section) {
  const body = sectionStartingWith(productText, section);
  if (!body) return [];
  const sites = [];
  for (const line of body.split('\n')) {
    const bullet = line.match(/^\s*[-*]\s+(.*)$/);
    if (!bullet) continue;
    const url = bullet[1].match(/https?:\/\/[^\s)>\]`'"]+/) ?? bullet[1].match(/^[`<]?((?:[A-Za-z0-9-]+\.)+[A-Za-z]{2,}(?:\/[^\s)>\]`'"]*)?)/);
    if (!url) continue;
    const site = (url[1] ?? url[0])
      .replace(/^https?:\/\//, '')
      .replace(/^www\./, '')
      .replace(/[.,;:]+$/, '')
      .replace(/\/+$/, '');
    if (site && !sites.includes(site)) sites.push(site);
  }
  return sites;
}

/** The product's name from the facts' title (`# What <name> does …`), or null. */
export function productName(factsText) {
  const m = typeof factsText === 'string' ? factsText.match(/^#\s+What\s+(.+?)\s+does\b/m) : null;
  return m ? m[1].trim() : null;
}

/** The facts' „In one paragraph" section, or null. */
export function oneParagraph(factsText, heading = DEFAULTS.facts.paragraphSection) {
  if (typeof factsText !== 'string') return null;
  try {
    return markdownSection(factsText, heading) || null;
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

/** The values the loader reads out of a surface's records (each null when its record says nothing). */
export function recordValues(files) {
  const product = readText(files.product);
  const facts = readText(files.facts);
  const design = readText(files.design);
  return {
    craftBar: craftBarSites(product),
    productName: productName(facts),
    oneParagraph: oneParagraph(facts),
    canvasHex: canvasFromDesign(design),
  };
}
