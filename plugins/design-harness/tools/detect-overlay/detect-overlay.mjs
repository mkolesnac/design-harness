#!/usr/bin/env node
/**
 * detect-overlay — Impeccable's detector overlay on the pages of a running
 * site: the browser half of a critique's Assessment B, without a hand-written
 * injection script.
 *
 * Usage:
 *   design-harness detect-overlay --base http://localhost:4321 \
 *        --pages /,/pricing/,/features/invoices/ --out <scratch>/assessment-b \
 *        [--viewports 1366x768,390x844] [--session NAME] [--wait 3000] [--surface NAME] \
 *        [--account ACCOUNT [--workspace ID] [--password PW]]
 *
 * `--account` signs that account in first through the surface's login provider
 * (`surfaces.<s>.login`), so a signed-in route of a product-UI surface is
 * overlaid rather than its login page; a surface without one refuses it.
 * Defaults from the profile: the viewports are `surfaces.<s>.viewports.default`,
 * and the dev chrome of the surface's framework preset is hidden.
 *
 * What it does, in one process:
 *   1. starts `design-harness impeccable live-server --background` (the vendored
 *      launcher, through the dispatcher, in the project root) and reads its port;
 *   2. opens its OWN named playwright-cli session (--session);
 *   3. for every viewport × page: loads the page, scrolls through it and back to
 *      the top, injects `http://localhost:<port>/detect.js`, waits (--wait ms),
 *      saves a full-page screenshot of the overlay as
 *      <out>/overlay-<page>-<width>.png and keeps the page's `impeccable`
 *      console lines;
 *   4. writes every page's console lines to <out>/overlay-findings.json and
 *      prints them, then every file it wrote as an absolute path;
 *   5. always closes the session and runs `design-harness impeccable live-server
 *      stop --keep-inject` (the overlay went in through the browser, so the
 *      project's HTML has no tag to strip).
 *
 * The CLI scan (`design-harness impeccable detect --json <markup files>`) is a
 * separate call; this tool does only the browser overlay.
 *
 * Exit codes: 0 every overlay written · 1 bad arguments, an invalid profile or
 * no login provider · 2 the live server, the browser or a capture failed (the
 * output is printed).
 *
 * The pure halves are in `detectOverlayLib.mjs`, tested by `detect-overlay.test.mjs`.
 */
import { spawnSync } from 'node:child_process';
import { mkdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

import { devStripForSurface } from '../../lib/browser/devStrip.mjs';
import { signInCode } from '../../lib/browser/login.mjs';
import { pwAsync as pw } from '../../lib/browser/playwright.mjs';
import { defaultViewports, resolveSurface, runMain, takeSurfaceOption } from '../../lib/browser/surface.mjs';
import { PLUGIN_ROOT } from '../../lib/config.mjs';
import { projectRoot } from '../../lib/projectRoot.mjs';
import {
  buildRunCode,
  DEFAULT_VIEWPORTS,
  formatFindings,
  overlayName,
  parseArgs,
  parseLiveServerOutput,
  parseRunResult,
} from './detectOverlayLib.mjs';

const USAGE =
  'usage: design-harness detect-overlay --base http://host:port --pages /,/a/ --out DIR [--viewports 1366x768,390x844] [--session NAME] [--wait MS] [--surface NAME] [--account ACCOUNT [--workspace ID] [--password PW]]';

const pluginRoot = process.env.DESIGN_HARNESS_PLUGIN_ROOT || PLUGIN_ROOT;
const DISPATCHER = join(pluginRoot, 'bin', 'design-harness');

/** The folder the live server runs in: the project root, or the working directory outside a repository. */
function launcherCwd() {
  try {
    return projectRoot(process.cwd());
  } catch {
    return process.cwd();
  }
}

/** `design-harness impeccable <args…>`, run with this process's Node. */
function impeccable(args) {
  return spawnSync(process.execPath, [DISPATCHER, 'impeccable', ...args], { cwd: launcherCwd(), encoding: 'utf8' });
}

function stopLiveServer() {
  const stop = impeccable(['live-server', 'stop', '--keep-inject']);
  if (stop.status !== 0) console.error(`detect-overlay: live-server stop failed:\n${stop.stdout}${stop.stderr}`);
}

async function main() {
  const { surface, rest } = takeSurfaceOption(process.argv.slice(2));
  const found = await resolveSurface({ surface });
  const opts = parseArgs(rest, { viewports: defaultViewports(found, DEFAULT_VIEWPORTS) });
  if (opts.error) {
    console.error(`detect-overlay: ${opts.error}\n${USAGE}`);
    return 1;
  }
  const { hideCss } = devStripForSurface(found?.surface);
  const { code: login } = await signInCode(found, { ...opts, cwd: process.cwd(), tool: 'detect-overlay' });
  const out = resolve(opts.out);
  mkdirSync(out, { recursive: true });

  const started = impeccable(['live-server', '--background']);
  const server = started.status === 0 ? parseLiveServerOutput(started.stdout) : null;
  if (!server) {
    console.error(`detect-overlay: could not start the Impeccable live server (design-harness impeccable live-server --background):\n${started.stdout}${started.stderr}`);
    return 2;
  }

  let failed = false;
  let results = null;
  try {
    const opened = await pw(opts.session, ['open', 'about:blank']);
    if (opened.status !== 0) {
      console.error(opened.stdout, opened.stderr);
      throw new Error('playwright-cli open failed');
    }
    const code = buildRunCode({
      base: opts.base,
      pages: opts.pages,
      viewports: opts.viewports,
      out,
      detectUrl: `http://localhost:${server.port}/detect.js`,
      waitMs: opts.waitMs,
      login,
      hideCss,
    });
    const codeFile = join(out, `_detect-overlay-${process.pid}.js`);
    writeFileSync(codeFile, code);
    let run;
    try {
      run = await pw(opts.session, ['run-code', `--filename=${codeFile}`]);
    } finally {
      // The run-code script is only the browser's input: it is not left among the overlays.
      rmSync(codeFile, { force: true });
    }
    results = parseRunResult(run.stdout);
    if (run.status !== 0 || /### Error/.test(run.stdout || '') || !results) {
      console.error(run.stdout, run.stderr);
      failed = true;
    }
  } catch (err) {
    console.error(`detect-overlay: ${err.message}`);
    failed = true;
  } finally {
    await pw(opts.session, ['close']);
    stopLiveServer();
  }

  const written = [];
  if (results) {
    const findingsFile = join(out, 'overlay-findings.json');
    writeFileSync(findingsFile, `${JSON.stringify(results, null, 2)}\n`);
    console.log(formatFindings(results));
    written.push(findingsFile);
  }
  for (const v of opts.viewports) for (const page of opts.pages) written.push(join(out, overlayName(page, v)));
  for (const f of written) {
    try {
      statSync(f);
      console.log(f);
    } catch {
      console.error(`missing: ${f}`);
      failed = true;
    }
  }
  return failed ? 2 : 0;
}

runMain('detect-overlay', main);
