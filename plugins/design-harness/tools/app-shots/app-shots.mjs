#!/usr/bin/env node
/**
 * app-shots — capture routes of a product UI or of a site, state by state, at
 * the viewports a pass judges at.
 *
 *   design-harness app-shots [--base http://localhost:5173] --out <scratch>/captures \
 *     [--surface NAME] [--signed-out] \
 *     [--viewports 1366x768,1920x1080,390x844] [--kinds first,full] [--session NAME] [--keep-open] \
 *     [--reduced-motion] \
 *     (--routes /invoices,/invoices/<id> | --states <states.json>)
 *
 * For every route (or state) × viewport it opens the route, scrolls it through
 * so lazy content renders, returns to the top, plays the state's steps, and
 * writes `<name>-<width>-first.png` (the first screen at rest) and
 * `<name>-<width>-full.png` (the whole page). The default viewport is the
 * surface's judging viewport (`surfaces.<s>.viewports.judging`; 1366x768
 * outside a project).
 *
 * `--base` defaults to the surface's resolved URL (`surfaces.<s>.url`, its
 * `urlCommand` run) — as `login` takes it — so `--surface NAME` alone suffices;
 * outside a project it is required. A route the server redirects elsewhere is
 * still saved under the route's name: the run prints a warning line naming the
 * requested and the final path. A page that stands blank at the capture's end, or
 * that threw an error no code caught (an app that crashed), is saved too and warned
 * about; its JSON line carries `blank` and `errors`.
 *
 * It hides the dev chrome of the surface's framework preset on every page it
 * opens. For a `ui` surface it loads the surface's saved sign-in for this tree
 * (`design-harness login <surface>` saves it) before the first page, so the
 * routes are captured signed in; where the surface records a sign-in page
 * (`signIn`) and none is saved, or a page lands on the sign-in page (the app
 * has expired the state), it stops with exit 3 naming `design-harness login
 * <surface>`. `--signed-out` loads none: the routes as an anonymous visitor
 * sees them (the sign-in page itself, a public page).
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
 * of the steps; `{ "film": { "label": "panel-opens", "frames": 6, "click": {
 * "text": "Atelier Morel" } } }` (or `"press": "Enter"` in place of `click`)
 * makes that press with the page's animations held, then steps every CSS
 * animation, transition and Web Animation it started from its start to its
 * end, writing `<name>-panel-opens-<width>-f01.png` … `-f06.png` — a filmstrip
 * of motion a press starts, however short, how a session that cannot watch
 * motion judges it; the capture's JSON line gains `films`, each with the count
 * of animations stepped through and the longest one's duration (an endless one
 * is filmed for one round and counted under `endless` too; 0 animations:
 * nothing moved, or a script drew the motion frame by frame, which is not
 * held, and every frame shows the screen as it then stood); and
 * `{ "report": "after-save" }` prints what the screen says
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
 * `--reduced-motion` opens every page as a browser that asks for reduced motion
 * (`prefers-reduced-motion: reduce`) does: a film step then shows what such a
 * user sees after the press.
 *
 * Exit codes: 0 every capture written; 1 bad usage or an invalid settings
 * file; 2 the browser failed or a capture is missing (the
 * playwright-cli output is printed); 3 the surface needs a sign-in it does
 * not have (none saved for this tree, or expired).
 */
import { mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

import { devStripForSurface } from '../../lib/browser/devStrip.mjs';
import { pwSync as pw } from '../../lib/browser/playwright.mjs';
import { checkSignedIn, loadSignIn, savedSignIn, takeSignedOutOption, wrapForSignIn } from '../../lib/browser/signIn.mjs';
import { judgingViewport, resolveSurface, runMain, takeSurfaceOption, withSurfaceBase } from '../../lib/browser/surface.mjs';
import { brokenPageWarnings, buildRunCode, DEFAULT_VIEWPORTS, parseArgs, planCaptures, redirectWarnings, statesFromRoutes, validateStates } from './appShotsLib.mjs';

const USAGE = `usage: design-harness app-shots [--base <url>] --out <dir> [--surface <name>] [--signed-out]
  --base defaults to the surface's URL (surfaces.<s>.url); a route that redirects is warned about,
  as is a page that is blank or threw an error no code caught.
  The framework's dev chrome is hidden on every page. A ui surface is captured with its saved
  sign-in (design-harness login <surface>); --signed-out captures it as an anonymous visitor.
  [--viewports 1366x768,…] [--kinds first,full] [--session <name>]
  [--keep-open]  with --session: leave the session open (on the last captured
                 state) for your own playwright-cli calls; you close it
  [--reduced-motion]  open every page as a browser that asks for reduced motion
  (--routes /a,/b | --states <file.json>)
states file: [{ "name", "route", "viewports"?, "kinds"?, "steps"? }]; a step is one of
  click {role?,name|text|placeholder,nth?} · hover {…as click} (the pointer stays, so later shots
  and measures show the hovered state) · fill {label|placeholder|role+name,nth?,value} · type {…as fill}
  press "Enter"|"ArrowDown"|"Shift+Tab"… · measure {…as click, props?: ["backgroundColor",…]}
  scroll "top"|"bottom"|<css> · wait <ms> · waitFor <text>
  shot "<label>" (a screenshot at that moment: <name>-<label>-<width>.png) ·
  film {label, frames? (6; 2–24), click {…as click} | press "<key>"} (the press made with animations held, its
  motion stepped from start to end: <name>-<label>-<width>-f01.png …; the JSON line's films count what moved) ·
  report "<label>" (prints the focused field, open dialogs' text and field values, toasts, lit rows and
  scroll position at that moment, clipped)`;

async function main() {
  const argv = process.argv.slice(2);
  if (argv.includes('--help') || argv.includes('-h')) {
    console.log(USAGE);
    return 0;
  }
  const { surface, rest: afterSurface } = takeSurfaceOption(argv);
  const { signedOut, rest } = takeSignedOutOption(afterSurface);
  const found = await resolveSurface({ surface });
  const opts = parseArgs(await withSurfaceBase(found, rest), { viewports: [judgingViewport(found, DEFAULT_VIEWPORTS[0])] });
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

  const { hideCss } = devStripForSurface(found?.surface);
  // Before anything opens: a ui surface with no saved sign-in stops here.
  const signIn = savedSignIn(found, { base: opts.base, signedOut });
  const outDir = resolve(opts.out);
  mkdirSync(outDir, { recursive: true });
  const plan = planCaptures(states, { viewports: opts.viewports, kinds: opts.kinds, outDir, base: opts.base });
  const codeFile = join(outDir, `_app-shots-${process.pid}.js`);
  writeFileSync(codeFile, wrapForSignIn(signIn, buildRunCode({ hideCss, plan, reducedMotion: opts.reducedMotion }), plan.map((c) => c.url)));

  let failed = false;
  try {
    const opened = pw(opts.session, ['open', 'about:blank']);
    if (opened.status !== 0) {
      console.error(opened.stdout, opened.stderr);
      throw new Error('playwright-cli open failed');
    }
    await loadSignIn(pw, opts.session, signIn);
    const run = pw(opts.session, ['run-code', `--filename=${codeFile}`]);
    checkSignedIn(signIn, run.stdout, [codeFile, ...plan.flatMap((c) => Object.values(c.files))]);
    if (run.status !== 0 || /### Error/.test(run.stdout || '')) {
      console.error(run.stdout, run.stderr);
      failed = true;
    } else {
      // The run's return value: per capture, the final URL and the scrollWidth.
      const result = /### Result\s*\n([\s\S]*?)(?:\n###|$)/.exec(run.stdout || '');
      if (result) {
        console.log(result[1].trim());
        for (const line of [...redirectWarnings(plan, result[1].trim()), ...brokenPageWarnings(result[1].trim())]) console.error(line);
      }
    }
  } catch (err) {
    failed = true;
    throw err;
  } finally {
    signIn?.cleanup();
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
