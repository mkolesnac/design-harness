#!/usr/bin/env node
/**
 * page-text — a served page's words in rendered order, for reading what a page
 * says without a screenshot or a hand-written HTML stripper.
 *
 * Usage:
 *   design-harness page-text --base http://localhost:4321 \
 *     --pages /,/pricing/,/features/invoices/ [--out <dir>] [--surface NAME]
 *
 * For each page: its path and HTTP status, `<title>`, then what stands for the page
 * outside the site: its meta description (what a search result shows), its browser-tab
 * icon's address (the `/favicon.ico` a browser asks for by itself where the page names
 * none and the site serves one) and the picture a shared link shows (`og:image`), each
 * `(none)` where the page has none. Then the visible text one block per line — headings as `#h1 …`, links as
 * `text → href`, landmarks as `«section #id .class @label»`, images with alt
 * text as `[img: …]`, and an interactive island (the element the surface's
 * framework preset names as its island tag) as `[island Name]` … `[/island]` in
 * its server-rendered first state (its later screens are `site-walks`'s).
 * Without `--out` everything is printed; with it each page is written to
 * `<dir>/<stem>.txt` (stems as `mock-shots` names them: `/` → `index`,
 * `/features/invoices/` → `features-invoices`) and only the paths are printed.
 *
 * It fetches the HTML (no browser), so it reads what the page ships, not what
 * CSS hides; the framework preset's dev-only pieces (a dev toolbar) are
 * stripped first, as `page-mock` strips them. Use it on this worktree's own dev server,
 * never the project's deployed site; it also reads another site's words (a craft-bar
 * site's, for the register of a run's arguments).
 *
 * Exit codes: 0 every page read · 1 bad arguments or an invalid settings file · 2 a
 * page answered 4xx/5xx or could not be fetched (the others are still read and
 * printed).
 *
 * The pure half is `pageTextLib.mjs`, tested by `page-text.test.mjs`.
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

import { devStripForSurface } from '../../lib/browser/devStrip.mjs';
import { resolveSurface, runMain, takeSurfaceOption } from '../../lib/browser/surface.mjs';
import { formatPage, htmlToOutline, pageStem, parsePageTextArgs } from './pageTextLib.mjs';

/**
 * The icon a browser asks for by itself when a page names none: `/favicon.ico` at
 * the site's root, where the site answers with a picture (a site that answers every
 * unknown address with a page has none), else ''.
 */
async function faviconAtRoot(pageUrl) {
  try {
    const res = await fetch(new URL('/favicon.ico', pageUrl));
    await res.body?.cancel();
    return res.ok && /^image\//i.test(res.headers.get('content-type') ?? '') ? '/favicon.ico' : '';
  } catch {
    return '';
  }
}

async function main() {
  const { surface, rest } = takeSurfaceOption(process.argv.slice(2));
  const found = await resolveSurface({ surface });
  const opts = parsePageTextArgs(rest);
  if (opts.error) {
    console.error(`page-text: ${opts.error}`);
    return 1;
  }
  const devStrip = devStripForSurface(found?.surface);
  const outDir = opts.out ? resolve(opts.out) : null;
  if (outDir) mkdirSync(outDir, { recursive: true });
  const failed = [];
  let unnamedIcon;
  for (const page of opts.pages) {
    const url = `${opts.base}${page}`;
    let res;
    try {
      res = await fetch(url);
    } catch (err) {
      failed.push(`${url} (${err.message})`);
      continue;
    }
    if (!res.ok) {
      failed.push(`${res.status} ${url}`);
      continue;
    }
    const outline = htmlToOutline(devStrip.strip(await res.text()), { islandTag: devStrip.islandTag });
    if (!outline.icon) outline.icon = unnamedIcon ??= await faviconAtRoot(url);
    const block = formatPage(page, res.status, outline);
    if (outDir) {
      const file = join(outDir, `${pageStem(page)}.txt`);
      writeFileSync(file, block);
      console.log(file);
    } else {
      console.log(block);
    }
  }
  if (failed.length > 0) {
    for (const f of failed) console.error(`page-text: not read: ${f}`);
    return 2;
  }
  return 0;
}

runMain('page-text', main);
