#!/usr/bin/env node
/**
 * interaction-check — use an interactive element of a page as its visitors will: with the
 * mouse, a finger, the keyboard, less motion asked for, and no script. It says what
 * answered and what did not, and whether the element is calm: in its frame, changing little
 * at a time, and, where it plays by itself, still while it is used.
 *
 * Usage:
 *   design-harness interaction-check --url http://localhost:4321/ --section "#pick" \
 *     --frame "#pick .piece" --states <states.json> --out <scratch>/pick \
 *     [--pause "#pick .pause"] [--moves] [--surface NAME] [--viewport 1366x768] [--phone 390x844] [--session NAME]
 *
 * The states file is a JSON array, each state one thing the visitor does, after the one
 * before it:
 *
 *   [{ "label": "other-picked", "click": "#pick .version--left",
 *      "keyboard": { "tabTo": "#pick input", "press": ["ArrowRight"] } },
 *    { "label": "corner-lit", "hover": "#grid canvas", "at": [0.8, 0.3],
 *      "keyboard": "the label under the pointer only repeats the caption" }]
 *
 * `hover`, `click` or `drag` (with `"by": [x, y]`, pixels) names its target as a CSS
 * selector; `at` is where on it, across and down, 0 to 1 (the middle); `wait` is how long
 * the change is given before its picture (1200 ms). `keyboard` is how a visitor without a
 * pointer does the same: the control Tab must reach, then the keys pressed there (none:
 * the focus alone does it), or, in words, why they miss nothing without it.
 *
 * Five passes, each on a page loaded afresh (two more for an element that plays, below): the mouse at the judging viewport, then a
 * pointer that crosses the section fast and leaves; a finger at the phone viewport, a tap
 * for every hover and click, then a swipe begun on the element; Tab and the keys; the mouse
 * with `prefers-reduced-motion: reduce`, pictured at rest twice 2.5 s apart, as the mouse is;
 * and the section with no script.
 *
 * An element may play by itself (`docs/site/interactive.md` → „How it behaves"): two
 * pictures at rest, 2.5 s apart, differ. Then a step of its loop must move, not switch: the
 * longest CSS or Web Animations motion in its frame during one step, its delay included, is
 * timed, and under 250 ms it misses (`calm · its loop's step`); with none seen, a note. Then it must stop while it is used and hold what
 * it shows for a while after, but never for the pointer alone: the pointer is moved into the
 * frame's corner and, once a step under way has finished its own motion, it is pictured twice
 * 2.5 s apart, which must differ (`mouse · resting`); every press and touch is pictured again
 * 2 s later, and so is every control the focus reaches; those pictures must be alike. Its loop keeps the calm limits
 * of a use. `--pause` names its pause control: a sixth pass reaches it with Tab, presses
 * Enter, takes the focus and the pointer away and pictures it twice after 4.5 s; it must stand
 * still. Without `--pause`, an element that plays misses. Whether it plays again once left is a
 * note. And it must play when a visitor scrolls to it: one more pass puts the pointer still in
 * the window's middle at the page's top and turns the wheel until the frame stands under it,
 * then pictures it 2.5 s and 5.5 s later; one of them must differ from the first, since a page scrolled under a still
 * pointer changes nothing (`mouse · arrived`), and its first motion must start within 1.2 s of
 * the frame's arrival under the pointer, for a visitor scrolling past. An element in
 * the first screen is read the same way, with no wheel turned.
 *
 * A miss of use: a state that changes nothing, a control Tab never reaches, a focus that
 * cannot be seen or has no name, a swipe that does not scroll the page, a target under 24 px
 * on a phone, movement where less was asked for, a script error, a page that scrolls
 * sideways. A miss of calm, or a `look`, read off the mouse's pictures against the section at rest (where it
 * plays, against the picture taken just before each use, `-before`): its frame (`--frame`) runs the window's full width,
 * something changes outside the frame or the section changes its height, one use changes more
 * than 8 % of the window, a faint tint counted by its strength (aim under 4), or moves the
 * section's mean lightness by more than 6 of 255.
 *
 * Of these, the frame's width, the share a use changes and the lightness it moves are figures
 * well-made elements mostly keep, as is a loop's step of 500 to 1600 ms: one passed is printed
 * as a `look`, to be watched again and kept with a reason, and is no miss.
 *
 * `--moves` is for a piece whose use moves the piece itself: a row of things dragged along, a
 * viewer turned (`docs/site/graphics.md` → „Motion of any other kind"). A frame as wide as the
 * window, the share of the window a use changes and the lightness it shifts are then not said;
 * everything else is judged as above.
 *
 * Every picture is the whole section, what floats over the page hidden:
 * `<out>/<pass>-<n>-<state>.png`, `mouse-…-left.png` after the pointer left, `arrive-…-arrived`, `-held` and
 * `-focus-again` the second pictures of an element that plays,
 * `noscript-0-rest.png`. The tool never says whether an element is worth having or
 * beautiful: whoever runs it opens the pictures.
 *
 * It opens its own named playwright-cli session and closes only that one.
 *
 * Exit codes: 0 nothing missed · 1 bad arguments or an unreadable states file · 2 the browser
 * or a page failed · 3 a miss, each printed.
 *
 * The pure half is `interactionCheckLib.mjs`, tested by `interaction-check.test.mjs`.
 */
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

import { devStripForSurface } from '../../lib/browser/devStrip.mjs';
import { pwAsync as pw } from '../../lib/browser/playwright.mjs';
import { judgingViewport, resolveSurface, runMain, takeSurfaceOption } from '../../lib/browser/surface.mjs';
import { loadSharp } from '../../lib/deps.mjs';
import { parseViewport } from '../mock-shots/mockShotsLib.mjs';
import { buildRunCode, compare, comparisons, DEFAULT_JUDGING, DEFAULT_PHONE, judge, parseArgs, validateStates } from './interactionCheckLib.mjs';

const USAGE = `usage: design-harness interaction-check --url URL --section CSS --frame CSS --states FILE --out DIR
         [--pause CSS] [--moves] [--surface NAME] [--viewport 1366x768] [--phone 390x844] [--session NAME]
states file: [{ "label", hover | click | drag: CSS, "by"? [x, y] (drag), "at"? [0-1, 0-1], "wait"? ms,
                "keyboard": { "tabTo": CSS, "press"? [keys] } | "why none is needed" }]`;

function readJson(path, what) {
  try {
    return { json: JSON.parse(readFileSync(resolve(path), 'utf8')) };
  } catch (err) {
    return { error: `cannot read the ${what} ${path}: ${err.message}` };
  }
}

async function main() {
  const argv = process.argv.slice(2);
  const { surface, rest } = takeSurfaceOption(argv);
  const found = await resolveSurface({ surface });
  // The phone-wide viewport of the surface's own list, as the site's docs name it.
  const phone = found?.surface.viewports.default.find((v) => (parseViewport(v)?.width ?? Infinity) <= 480) ?? DEFAULT_PHONE;
  const opts = parseArgs(rest, { judging: judgingViewport(found, DEFAULT_JUDGING), phone });
  if (opts.error) {
    console.error(`interaction-check: ${opts.error}\n${USAGE}`);
    return 1;
  }
  const file = readJson(opts.states, 'states file');
  const checked = file.error ? file : validateStates(file.json);
  if (checked.error) {
    console.error(`interaction-check: ${checked.error}`);
    return 1;
  }
  const out = resolve(opts.out);
  mkdirSync(out, { recursive: true });
  const { hideCss } = devStripForSurface(found?.surface);
  const codeFile = join(out, `_interaction-check-${process.pid}.js`);
  writeFileSync(codeFile, buildRunCode({ opts, states: checked.states, out, hideCss: hideCss ?? '' }));

  let passes;
  try {
    const opened = await pw(opts.session, ['open', 'about:blank']);
    if (opened.status !== 0) {
      console.error(opened.stdout, opened.stderr);
      return 2;
    }
    const run = await pw(opts.session, ['run-code', `--filename=${codeFile}`]);
    const result = /### Result\s*\n([\s\S]*?)(?:\n###|$)/.exec(run.stdout);
    if (run.status !== 0 || /### Error/.test(run.stdout) || !result) {
      console.error(run.stdout, run.stderr);
      return 2;
    }
    passes = JSON.parse(result[1].trim());
    if (typeof passes === 'string') passes = JSON.parse(passes);
  } finally {
    await pw(opts.session, ['close']);
    rmSync(codeFile, { force: true });
  }

  const sharp = loadSharp();
  const raw = async (path) => {
    const { data, info } = await sharp(path).removeAlpha().raw().toBuffer({ resolveWithObject: true });
    return { data, width: info.width, height: info.height, channels: info.channels };
  };
  const between = new Map();
  for (const [a, b] of comparisons(passes)) if (!between.has(`${a}|${b}`)) between.set(`${a}|${b}`, compare(await raw(a), await raw(b)));
  const { width, height } = parseViewport(opts.viewport);
  const { misses, looks, notes, passed } = judge(passes, (a, b) => between.get(`${a}|${b}`) ?? between.get(`${b}|${a}`), width * height, { moves: opts.moves });
  for (const line of passed) console.log(`ok    ${line}`);
  for (const line of notes) console.log(`note  ${line}`);
  for (const line of looks) console.log(`look  ${line}`);
  for (const line of misses) console.log(`MISS  ${line}`);
  console.log(`${misses.length ? `${misses.length} missed` : 'nothing missed'}; the pictures: ${out}`);
  return misses.length ? 3 : 0;
}

runMain('interaction-check', main);
