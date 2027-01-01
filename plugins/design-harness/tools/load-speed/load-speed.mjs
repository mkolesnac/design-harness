#!/usr/bin/env node
/**
 * load-speed — how fast a site's built pages load on a mid-range phone with a slow
 * connection: when the main content is there (the largest contentful paint), how far the
 * page jumps while it loads (the cumulative layout shift), and what is downloaded.
 *
 * Usage:
 *   design-harness load-speed --site <folder> --pages /,/pricing/ \
 *     [--dir <built folder>] [--runs 3] [--out FILE.json] [--session NAME]
 *
 * It measures the pages the site's build wrote, never a dev server's, whose scripts and
 * styles are not what a visitor downloads. The folder is `--dir`, else the first of the
 * usual ones under the site's folder (or, with `--surface`, the surface's root) that holds an index.html (`lib/builtSite.mjs`:
 * dist, build, out, …); the tool serves it itself, text compressed as a host sends it,
 * and builds nothing. Without `--dir`, a build older than a source file there is
 * refused, naming the file: it is not the site as it is now.
 *
 * Each page is loaded `--runs` times from an empty cache, with the phone, the connection
 * and the processor Lighthouse's mobile run uses, and the middle run is printed beside its
 * target: the main content within 2.5 s, jumps under 0.1 (Google's „good" for each). Then
 * the download by kind, the five heaviest files, and any file the page asks for that is
 * not there. A request to another host is stopped and its host named, so that no visitor
 * counter takes the check for a visit; a stylesheet or a font is let through.
 *
 * What it cannot say: how fast the site's host answers, or what real visitors get.
 *
 * Exit codes: 0 every page meets both targets · 1 bad arguments or an invalid settings
 * file · 2 the browser or a page failed · 3 a page misses a target · 4 nothing measured:
 * no built pages, or a build older than the source (the message says which).
 *
 * The pure half is `loadSpeedLib.mjs`, tested by `load-speed.test.mjs`.
 */
import { existsSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, relative, resolve } from 'node:path';

import { resolveSurface, runMain, takeSurfaceOption } from '../../lib/browser/surface.mjs';
import { pwAsync as pw } from '../../lib/browser/playwright.mjs';
import { BUILT_PAGES, builtFolder, changedSince } from '../../lib/builtSite.mjs';
import { listen, serveFolder } from '../static-server/staticServerLib.mjs';
import { buildRunCode, formatReport, pageFigures, parseArgs, parseRunResult } from './loadSpeedLib.mjs';

/** The folder to measure, or null once the reason there is none has been printed. */
function folderToMeasure(opts, found) {
  if (opts.dir) {
    const dir = resolve(opts.dir);
    if (existsSync(join(dir, 'index.html'))) return dir;
    console.error(`load-speed: ${dir} holds no index.html`);
    return null;
  }
  if (!found) {
    console.error("load-speed: give --site <the site's folder>, or --dir <the folder its build writes>");
    return null;
  }
  const { root, records } = found.surface;
  const dir = builtFolder(root);
  if (!dir) {
    console.error(`load-speed: no built pages under ${root} (looked for ${BUILT_PAGES.join(', ')})`);
    return null;
  }
  // No build reads a surface's CLAUDE.md, and a run writes the everyday sections after the build.
  const instructions = Object.values(found.config.surfaces).map((s) => join(s.root, 'CLAUDE.md'));
  const passedOver = [...Object.values(records ?? {}).filter((r) => typeof r === 'string'), ...instructions];
  const newer = changedSince(root, dir, passedOver);
  if (!newer) return dir;
  console.error(`load-speed: the build in ${dir} is older than ${relative(root, newer)}: run the site's build first`);
  return null;
}

async function main() {
  const { surface, rest } = takeSurfaceOption(process.argv.slice(2));
  const found = await resolveSurface({ surface });
  const opts = parseArgs(rest);
  if (opts.error) {
    console.error(`load-speed: ${opts.error}`);
    return 1;
  }
  const dir = folderToMeasure(opts, found);
  if (!dir) return 4;

  const server = serveFolder(dir, { abs: false, gzip: true });
  let raw = null;
  let base;
  try {
    base = `http://localhost:${await listen(server, 0)}`;
    const opened = await pw(opts.session, ['open', 'about:blank']);
    if (opened.status !== 0) throw new Error(`playwright-cli open failed: ${opened.stdout}${opened.stderr}`);
    const codeFile = join(mkdtempSync(join(tmpdir(), 'load-speed-')), 'run.js');
    writeFileSync(codeFile, buildRunCode({ base, pages: opts.pages, runs: opts.runs }));
    const run = await pw(opts.session, ['run-code', `--filename=${codeFile}`]);
    raw = parseRunResult(run.stdout);
    if (!raw) throw new Error(`the browser step failed: ${run.stdout}${run.stderr}`);
  } finally {
    await pw(opts.session, ['close']);
    server.close();
  }

  const pages = Object.fromEntries(Object.entries(raw).map(([path, runs]) => [path, pageFigures(runs, base)]));
  console.log(formatReport(pages));
  if (opts.out) {
    const file = resolve(opts.out);
    writeFileSync(file, `${JSON.stringify({ dir, pages }, null, 2)}\n`);
    console.log(`\n${file}`);
  }
  if (Object.values(pages).some((p) => p.error)) return 2;
  return Object.values(pages).some((p) => p.misses.length) ? 3 : 0;
}

runMain('load-speed', main);
