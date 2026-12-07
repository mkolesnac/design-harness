#!/usr/bin/env node
/**
 * page-mock — a static mock of a page a site's dev server serves, with elements
 * swapped for candidate fragments: what a picture agent puts each candidate
 * into before capturing it with `mock-shots`.
 *
 *   design-harness page-mock --base http://localhost:4321 --page / \
 *     --out <scratch>/mocks/cand-a.html \
 *     --replace ".hero__card=<scratch>/frags/hero-a.html" [--replace …] \
 *     [--css <scratch>/frags/hero-a.css] [--strip-scripts] [--surface NAME]
 *
 * Without `--replace` it writes the page as served („keep the current piece");
 * a fragment of an empty file removes the element („no picture, the words
 * alone"). The dev server's own chrome is stripped by the surface's framework
 * preset (`surfaces.<s>.framework`; nothing outside a project). Assets keep
 * loading from the dev server, so it must be up; a fragment's own relative
 * paths resolve next to `--out`. Prints the file's absolute path.
 *
 * Exit 0 written · 1 bad arguments, an invalid settings file or an unreadable file ·
 * 2 the page did not load or a selector matched nothing.
 * Pure half in `pageMockLib.mjs`, tested by `page-mock.test.mjs`.
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

import { devStripForSurface } from '../../lib/browser/devStrip.mjs';
import { resolveSurface, runMain, takeSurfaceOption } from '../../lib/browser/surface.mjs';
import { addStyles, assetBaseFor, parsePageMockArgs, replaceElements, toStaticHtml } from './pageMockLib.mjs';

async function main() {
  const { surface, rest } = takeSurfaceOption(process.argv.slice(2));
  const found = await resolveSurface({ surface });
  const args = parsePageMockArgs(rest);
  if (args.error) {
    console.error(`page-mock: ${args.error}`);
    return 1;
  }

  let replacements;
  let cssTexts;
  try {
    replacements = args.replaces.map(({ selector, file }) => ({ selector, fragment: readFileSync(file, 'utf8') }));
    cssTexts = args.css.map((file) => readFileSync(file, 'utf8'));
  } catch (error) {
    console.error(`page-mock: cannot read a fragment or stylesheet: ${error.message}`);
    return 1;
  }

  let html;
  try {
    const response = await fetch(`${args.base}${args.page}`);
    if (!response.ok) {
      console.error(`page-mock: page not found: ${response.status} ${args.base}${args.page}`);
      return 2;
    }
    html = await response.text();
  } catch (error) {
    console.error(`page-mock: the dev server did not answer at ${args.base}: ${error.message}`);
    return 2;
  }

  let out;
  try {
    const devStrip = devStripForSurface(found?.surface);
    out = addStyles(replaceElements(toStaticHtml(html, assetBaseFor(args.base), { stripScripts: args.stripScripts, devStrip }), replacements), cssTexts);
  } catch (error) {
    console.error(`page-mock: ${error.message}`);
    return 2;
  }

  const target = resolve(args.out);
  mkdirSync(dirname(target), { recursive: true });
  writeFileSync(target, out);
  console.log(target);
  return 0;
}

runMain('page-mock', main);
