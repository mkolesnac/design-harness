#!/usr/bin/env node
/**
 * app-shots — capture routes of a product UI (signed in) or of a site (no
 * login), state by state, at the viewports a pass judges at.
 *
 *   design-harness app-shots --base http://localhost:5173 --out <scratch>/captures \
 *     [--account ACCOUNT [--workspace ID] [--password PW]] [--surface NAME] \
 *     [--viewports 1366x768,1920x1080,390x844] [--kinds first,full] [--session NAME] [--keep-open] \
 *     (--routes /invoices,/invoices/<id> | --states <states.json>)
 *
 * For every route (or state) × viewport it opens the route, scrolls it through
 * so lazy content renders, returns to the top, plays the state's steps, and
 * writes `<name>-<width>-first.png` (the first screen at rest) and
 * `<name>-<width>-full.png` (the whole page). The default viewport is the
 * surface's judging viewport (`surfaces.<s>.viewports.judging`; 1366x768
 * outside a project).
 *
 * `--account` signs that account in once, through the surface's login provider
 * (`surfaces.<s>.login`, `lib/browser/login.mjs`), which also reads
 * `--password` and `--workspace` and may check, after each route opens, that
 * the app did not send the account elsewhere. A surface with no provider
 * refuses `--account`. Without `--account` it signs in nowhere — a site that
 * needs no login — and hides the dev chrome of the surface's framework preset.
 *
 * A states file is a JSON array:
 *
 *   [{ "name": "invoice-edit", "route": "/invoices/<id>", "viewports": ["1366x768"],
 *      "kinds": ["full"],
 *      "steps": [{ "click": { "role": "button", "name": "Edit" } },
 *                { "scroll": "bottom" }, { "wait": 500 }, { "waitFor": "Saved" },
 *                { "fill": { "label": "Due date", "value": "2026-11-10" } },
 *                { "fill": { "placeholder": "Client name", "value": "Acme" } },
 *                { "measure": { "role": "button", "name": "Add a line" } },
 *                { "click": { "text": "Send invoice" } }] }]
 *
 * A `measure` step records the element's page box (x, y, width, height) at that
 * moment; it is printed with the capture's JSON line, beside the page height.
 * A state with `"kinds": []` measures without writing a picture.
 * `{ "shot": "after-save" }` writes `<name>-after-save-<width>.png` at that point
 * of the steps, and `{ "report": "after-save" }` prints what the screen says
 * then — the focused field, each open dialog's text and field values, toasts,
 * lit rows and the scroll position, each clipped — under `reports`.
 *
 * It opens its OWN named playwright-cli session (--session) and closes only that
 * one. With `--keep-open` (which needs `--session <name>`) it leaves that session
 * open after a successful run — signed in, on the last captured state — for the
 * caller's own `playwright-cli -s=<name> …` calls; the caller closes it. A failed
 * run still closes. It saves nothing: a step that submits a form is a data write
 * and the caller's to undo. Prints one JSON line per capture with the final URL,
 * the page's scrollWidth (a horizontal-overflow check at phone width), its
 * docHeight and any measured boxes, then every file written.
 *
 * Exit codes: 0 every capture written; 1 bad usage, an invalid profile or no
 * login provider; 2 the browser failed or a capture is missing (the
 * playwright-cli output is printed).
 */
import { mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

import { devStripForSurface } from '../../lib/browser/devStrip.mjs';
import { signInCode } from '../../lib/browser/login.mjs';
import { pwSync as pw } from '../../lib/browser/playwright.mjs';
import { judgingViewport, resolveSurface, runMain, takeSurfaceOption } from '../../lib/browser/surface.mjs';
import { buildRunCode, DEFAULT_VIEWPORTS, parseArgs, planCaptures, statesFromRoutes, validateStates } from './appShotsLib.mjs';

const USAGE = `usage: design-harness app-shots --base <url> [--account <account>] --out <dir> [--surface <name>]
  Without --account it signs in nowhere: a site that needs no login, the framework's dev chrome hidden.
  [--workspace <id>] [--password <pw>]  (with --account; read by the surface's login provider)
  [--viewports 1366x768,…] [--kinds first,full] [--session <name>]
  [--keep-open]  with --session: leave the session open (signed in, on the last
                 captured state) for your own playwright-cli calls; you close it
  (--routes /a,/b | --states <file.json>)
states file: [{ "name", "route", "viewports"?, "kinds"?, "steps"? }]; a step is one of
  click {role?,name|text|placeholder,nth?} · hover {…as click} (the pointer stays, so later shots
  and measures show the hovered state) · fill {label|placeholder,value} · type {label|placeholder,value}
  press "Enter"|"ArrowDown"|"Shift+Tab"… · measure {…as click, props?: ["backgroundColor",…]}
  scroll "top"|"bottom"|<css> · wait <ms> · waitFor <text>
  shot "<label>" (a screenshot at that moment: <name>-<label>-<width>.png) · report "<label>" (prints the focused
  field, open dialogs' text and field values, toasts, lit rows and scroll position at that moment, clipped)`;

async function main() {
  const argv = process.argv.slice(2);
  if (argv.includes('--help') || argv.includes('-h')) {
    console.log(USAGE);
    return 0;
  }
  const { surface, rest } = takeSurfaceOption(argv);
  const found = await resolveSurface({ surface });
  const opts = parseArgs(rest, { viewports: [judgingViewport(found, DEFAULT_VIEWPORTS[0])] });
  if (opts.error) {
    console.error(`app-shots: ${opts.error}\n${USAGE}`);
    return 1;
  }
  let states;
  if (opts.statesFile) {
    let json;
    try {
      json = JSON.parse(readFileSync(resolve(opts.statesFile), 'utf8'));
    } catch (err) {
      console.error(`app-shots: cannot read ${opts.statesFile}: ${err.message}`);
      return 1;
    }
    const checked = validateStates(json);
    if (checked.error) {
      console.error(`app-shots: ${checked.error}`);
      return 1;
    }
    states = checked.states;
  } else {
    states = statesFromRoutes(opts.routes);
  }

  const { code: login, afterGoto } = await signInCode(found, { ...opts, cwd: process.cwd(), tool: 'app-shots' });
  const { hideCss } = devStripForSurface(found?.surface);
  const outDir = resolve(opts.out);
  mkdirSync(outDir, { recursive: true });
  const plan = planCaptures(states, { viewports: opts.viewports, kinds: opts.kinds, outDir, base: opts.base });
  const codeFile = join(outDir, `_app-shots-${process.pid}.js`);
  writeFileSync(codeFile, buildRunCode({ login, afterGoto, hideCss, plan }));

  let failed = false;
  try {
    const opened = pw(opts.session, ['open', 'about:blank']);
    if (opened.status !== 0) {
      console.error(opened.stdout, opened.stderr);
      throw new Error('playwright-cli open failed');
    }
    const run = pw(opts.session, ['run-code', `--filename=${codeFile}`]);
    if (run.status !== 0 || /### Error/.test(run.stdout || '')) {
      console.error(run.stdout, run.stderr);
      failed = true;
    } else {
      // The run's return value: per capture, the final URL and the scrollWidth.
      const result = /### Result\s*\n([\s\S]*?)(?:\n###|$)/.exec(run.stdout || '');
      if (result) console.log(result[1].trim());
    }
  } finally {
    if (opts.keepOpen && !failed) {
      console.log(`session left open: ${opts.session} — close it with: playwright-cli -s=${opts.session} close`);
    } else {
      pw(opts.session, ['close']);
    }
  }

  for (const c of plan) {
    for (const file of Object.values(c.files)) {
      try {
        statSync(file);
        console.log(file);
      } catch {
        console.error(`missing: ${file}`);
        failed = true;
      }
    }
  }
  return failed ? 2 : 0;
}

runMain('app-shots', main);
