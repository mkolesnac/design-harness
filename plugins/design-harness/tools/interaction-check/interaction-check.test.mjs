import { spawnSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';

import { afterAll, describe, expect, test } from 'vitest';

import { BIN, cleanup, tempDir } from '../../tests/helpers.mjs';
import { buildRunCode, compare, comparisons, judge, parseArgs, validateStates } from './interactionCheckLib.mjs';

afterAll(cleanup);

const ARGS = ['--url', 'http://localhost:4100/', '--section', '#pick', '--frame', '#pick .piece', '--states', 's.json', '--out', '/tmp/x/pick'];
const KEYS = { tabTo: '#pick input', press: ['ArrowRight'] };

describe('parseArgs', () => {
  test('a check, with the viewports it is given as defaults', () => {
    expect(parseArgs(ARGS, { judging: '1440x900', phone: '375x812', pid: 7 })).toMatchObject({ url: 'http://localhost:4100/', section: '#pick', viewport: '1440x900', phone: '375x812', session: 'interaction-check-7', frame: '#pick .piece' });
    expect(parseArgs([...ARGS, '--viewport', '1280x720'])).toMatchObject({ viewport: '1280x720' });
    expect(parseArgs(ARGS).pause).toBe(null);
    expect(parseArgs([...ARGS, '--pause', '#pick .pause']).pause).toBe('#pick .pause');
    expect(parseArgs(ARGS).moves).toBe(false);
    expect(parseArgs([...ARGS, '--moves', '--phone', '360x800'])).toMatchObject({ moves: true, phone: '360x800' });
  });
  test('refuses a missing option, an address that is none, a bad viewport and an unknown option', () => {
    expect(parseArgs(ARGS.slice(2)).error).toMatch(/--url is required/);
    expect(parseArgs(['--url', '/pricing/', ...ARGS.slice(2)]).error).toMatch(/whole address/);
    expect(parseArgs([...ARGS, '--phone', 'small']).error).toMatch(/bad --phone/);
    expect(parseArgs([...ARGS, '--fast', 'yes']).error).toMatch(/unknown argument --fast/);
    expect(parseArgs([...ARGS, '--phone']).error).toMatch(/--phone needs a value/);
    expect(parseArgs([...ARGS.slice(0, 4), ...ARGS.slice(6)]).error).toMatch(/--frame is required/);
  });
});

describe('validateStates', () => {
  test('fills the place and the wait in', () => {
    expect(validateStates([{ label: 'other', click: '.left', keyboard: KEYS }]).states).toEqual([{ label: 'other', click: '.left', keyboard: KEYS, at: [0.5, 0.5], wait: 1200 }]);
    expect(validateStates([{ label: 'lit', hover: 'canvas', at: [0.8, 0.1], wait: 300, keyboard: 'it repeats the caption' }]).states[0]).toMatchObject({ at: [0.8, 0.1], wait: 300 });
  });
  test('every state says how a keyboard visitor does it, or why they miss nothing', () => {
    expect(validateStates([{ label: 'a', click: '.a' }]).error).toMatch(/state 1 needs "keyboard"/);
    expect(validateStates([{ label: 'a', click: '.a', keyboard: { press: ['Enter'] } }]).error).toMatch(/needs "keyboard"/);
  });
  test('refuses what a run could not play', () => {
    const bad = (s) => validateStates([{ label: 'a', keyboard: 'x', ...s }]).error;
    expect(validateStates([]).error).toMatch(/at least one/);
    expect(bad({})).toMatch(/does one thing/);
    expect(bad({ click: '.a', hover: '.b' })).toMatch(/does one thing/);
    expect(bad({ drag: '.a' })).toMatch(/needs "by"/);
    expect(bad({ click: '.a', by: [1, 2] })).toMatch(/goes with "drag"/);
    expect(bad({ click: '.a', at: [2, 0] })).toMatch(/"at"/);
    expect(bad({ click: '.a', wait: -1 })).toMatch(/"wait"/);
    expect(bad({ click: '.a', label: 'Two words' })).toMatch(/needs a "label"/);
    expect(bad({ press: 'Enter' })).toMatch(/unknown key "press"/);
    expect(validateStates([{ label: 'a', click: '.a', keyboard: 'x' }, { label: 'a', click: '.b', keyboard: 'x' }]).error).toMatch(/used twice/);
  });
});

test('the run code is one function the browser can parse, its plan inside', () => {
  const code = buildRunCode({ opts: parseArgs(ARGS), states: validateStates([{ label: 'a', click: '.a', keyboard: KEYS }]).states, out: '/tmp/x', hideCss: 'astro-dev-toolbar{display:none}' });
  expect(() => new Function(`return (${code})`)).not.toThrow();
  expect(code).toContain('astro-dev-toolbar');
  expect(code).toContain('"phone":{"width":390,"height":844');
  expect(code).toContain('"pause":null,"hold":2000,"resume":3000,"restApart":2500');
});

describe('compare', () => {
  const pic = (values, width = values.length) => ({ data: Uint8Array.from(values.flatMap((v) => [v, v, v])), width, height: values.length / width, channels: 3 });
  test('counts what changed past the step, a faint change by its strength, and where', () => {
    const c = compare(pic([0, 0, 0, 100], 2), pic([5, 32, 0, 200], 2));
    expect(c).toMatchObject({ pixels: 2, weight: 1.5, box: { x0: 1, y0: 0, x1: 1, y1: 1 }, resized: false });
    expect(c.step).toBeCloseTo((5 + 32 + 100) / 4);
  });
  test('pictures of two sizes differ whole', () => {
    expect(compare(pic([0, 0, 0, 0], 2), pic([0, 0, 0, 0], 4))).toMatchObject({ pixels: 4, resized: true, box: null });
  });
});

/** A run in which everything answers: each picture its own name, `same` the pairs that look alike. */
function facts({ states = [{ label: 'picked' }], swipe = 160 } = {}) {
  const pass = (name, extra = {}) => ({
    errors: [],
    shots: [{ label: 'rest', file: `${name}-0`, pageHeight: 3000, sideways: 0, window: 1000, frame: { x: 100, y: 200, width: 800, height: 400 } }],
    rest: `${name}-0`,
    states: states.map((s, i) => ({ ...s, file: `${name}-${i + 1}`, ...extra })),
  });
  return {
    mouse: { ...pass('mouse'), restAgain: 'mouse-0b' },
    touch: { ...pass('touch'), swipe },
    keyboard: pass('keyboard', { name: 'Cream', focused: 'kf', unfocused: 'ku' }),
    reduced: { ...pass('reduced', { moving: 0, atOnce: 'ra' }), restAgain: 'reduced-0b' },
    noscript: { ...pass('noscript'), states: [] },
  };
}
const ALIKE = ['ra|reduced-1', 'reduced-0|reduced-0b', 'mouse-0|mouse-0b'];
/** Every pair differs by one per cent of the window inside the frame, but those that look alike. */
const CHANGE = { pixels: 1000, weight: 1000, box: { x0: 200, y0: 300, x1: 400, y1: 350 }, resized: false, step: 1 };
const judged = (passes, alike = ALIKE, change = {}) => judge(passes, (a, b) => (alike.includes(`${a}|${b}`) ? { ...CHANGE, pixels: 0, weight: 0, box: null } : { ...CHANGE, ...change }), 100000);

describe('judge', () => {
  test('passes an element that answers every way', () => {
    const r = judged(facts());
    expect(r.misses).toEqual([]);
    expect(r.passed).toEqual(['mouse · picked', 'touch · picked', 'keyboard · picked', 'less motion · picked', 'calm · picked: one use changes 1.0 % of the window', 'touch · a swipe begun on it scrolls the page']);
  });
  test('names the pass and the state that did not answer', () => {
    expect(judged(facts(), [...ALIKE, 'touch-0|touch-1']).misses).toEqual(['touch · picked: nothing changed']);
    expect(judged(facts(), [...ALIKE, 'kf|ku']).misses).toEqual(['keyboard · picked: the focus cannot be seen']);
  });
  test('a control without a name, one Tab never reaches, and a reason given in words', () => {
    const passes = facts({ states: [{ label: 'a' }, { label: 'b' }, { label: 'c' }] });
    passes.keyboard.states[0].name = '';
    passes.keyboard.states[1] = { label: 'b', unreachable: '.b', skipped: 'not reached' };
    passes.keyboard.states[2] = { label: 'c', skipped: 'it repeats the caption' };
    const r = judged(passes, [...ALIKE, 'ra|reduced-2', 'ra|reduced-3']);
    expect(r.misses).toEqual(['keyboard · a: the focused control has no name for a screen reader', 'keyboard · b: Tab never reaches .b']);
    expect(r.notes).toEqual(['keyboard · c: no keyboard way, for this reason: it repeats the caption']);
  });
  test('movement where less was asked for, at rest and on an action', () => {
    expect(judged(facts(), ['mouse-0|mouse-0b']).misses).toEqual(['less motion · picked: it still moves', 'less motion · at rest: it moves by itself']);
    const passes = facts();
    passes.reduced.states[0].moving = 2;
    expect(judged(passes).misses).toEqual(['less motion · picked: it still moves']);
  });
  test('a trapped swipe, a script error and sideways scroll are misses; a page that grows is a note', () => {
    const passes = facts({ swipe: 0 });
    passes.mouse.errors.push('TypeError: x');
    passes.touch.shots[0].sideways = 12;
    passes.mouse.shots.push({ label: 'picked', file: 'mouse-1', pageHeight: 3040, sideways: 0 });
    const r = judged(passes);
    expect(r.misses).toEqual(['mouse: a script error, TypeError: x', 'touch · rest: the page scrolls sideways by 12 px', 'touch: a swipe begun on it does not scroll the page']);
    expect(r.notes).toEqual(["mouse · picked: the page's height changes by 40 px, moving what stands below"]);
  });
  test('compares every pair the verdicts ask about', () => {
    const passes = facts({ states: [{ label: 'a' }, { label: 'b' }] });
    const pairs = comparisons(passes).map((p) => p.join('|'));
    judge(passes, (a, b) => {
      expect(pairs).toContain(`${a}|${b}`);
      return CHANGE;
    }, 100000);
  });
  test('calm: it stays in a frame of its own and changes little', () => {
    const wide = facts();
    Object.assign(wide.mouse.shots[0].frame, { x: 0, width: 1000 });
    expect(judged(wide).misses).toEqual([]);
    expect(judged(wide).looks).toEqual(["calm · the frame: it runs the window's full width, so a pointer meets it by accident"]);
    expect(judged(facts(), ALIKE, { weight: 9000, step: 9 }).looks).toEqual(["calm · picked: one use changes 9.0 % of the window, over 8; the section's lightness jumps by 9 of 255, over 6"]);
    expect(judged(facts(), ALIKE, { weight: 5000 }).passed).toContain('calm · picked: one use changes 5.0 % of the window, more than the 4 to aim under');
    expect(judged(facts(), ALIKE, { box: { x0: 200, y0: 100, x1: 400, y1: 350 } }).misses).toEqual(['calm · picked: something changes outside its frame']);
    expect(judged(facts(), ALIKE, { resized: true }).misses).toEqual(['calm · picked: the section changes its height']);
  });
  test('--moves: a piece its use moves may span the window and change much of it, and nothing else is let off', () => {
    const wide = facts();
    Object.assign(wide.mouse.shots[0].frame, { x: 0, width: 1000 });
    const moved = (passes, change) => judge(passes, (a, b) => (ALIKE.includes(`${a}|${b}`) ? { ...CHANGE, pixels: 0, weight: 0, box: null } : { ...CHANGE, ...change }), 100000, { moves: true });
    const r = moved(wide, { weight: 40000, step: 20 });
    expect(r.misses).toEqual([]);
    expect(r.passed).toContain('calm · picked: one use changes 40.0 % of the window');
    expect(moved(wide, { box: { x0: 200, y0: 100, x1: 400, y1: 350 } }).misses).toEqual(['calm · picked: something changes outside its frame']);
    expect(moved(facts({ swipe: 0 }), {}).misses).toEqual(['touch: a swipe begun on it does not scroll the page']);
  });
  test('a target too small for a finger on a phone is a miss', () => {
    const passes = facts();
    passes.touch.states[0].target = { width: 11, height: 40 };
    expect(judged(passes).misses).toEqual(['touch · picked: its target is 11 × 40 px on a phone, under 24']);
  });
});

/** A run of an element that plays by itself, stops when held and when focused, and has a pause control. */
function playing() {
  const passes = facts();
  Object.assign(passes.mouse, { held: 'mh', heldAgain: 'mh2', resumed: 'mr', resumedAgain: 'mr2', loopStep: 950 });
  passes.mouse.states[0].held = 'mouse-1h';
  passes.mouse.states[0].before = 'mb';
  passes.touch.states[0].held = 'touch-1h';
  passes.keyboard.states[0].focusedAgain = 'kf2';
  passes.pause = { errors: [], shots: [], states: [], name: 'Pause', paused: 'p1', pausedAgain: 'p2' };
  passes.arrive = { errors: [], shots: [], states: [], underPointer: true, arrived: 'a1', arrivedMid: 'am', arrivedAgain: 'a2', firstMotion: 450 };
  return passes;
}
/** Alike: what a press or the focus holds stays put; the reduced-motion pictures as ever. Not alike: the two pictures at rest, so it plays, and the two under a resting pointer, so it plays on. */
const HELD = ['ra|reduced-1', 'reduced-0|reduced-0b', 'mouse-1|mouse-1h', 'touch-1|touch-1h', 'kf|kf2', 'p1|p2'];

describe('judge, an element that plays by itself', () => {
  test('passes one that stops while used, holds its answer, pauses, and plays calmly', () => {
    const r = judged(playing(), HELD);
    expect(r.misses).toEqual([]);
    expect(r.passed).toEqual(expect.arrayContaining(['calm · playing by itself: in 2.5 s it changes 1.0 % of the window', 'mouse · resting: it plays on under a resting pointer', 'pause · it stays still once its pause control is pressed', 'mouse · arrived: it plays when the page is scrolled to it under a still pointer']));
    expect(r.notes).toEqual([]);
  });
  test('its uses are read against the moment just before them, not a picture at rest', () => {
    const r = judged(playing(), [...HELD, 'mb|mouse-1']);
    expect(r.misses).toEqual(['mouse · picked: nothing changed']);
  });
  test('one that plays on while held, after a use, with the focus in it, or once paused', () => {
    expect(judged(playing(), [...HELD, 'mh|mh2']).misses).toEqual(['mouse · resting: it stops under a resting pointer; only a press, a touch or the focus stops it']);
    const pressed = playing();
    pressed.mouse.states[0].kind = 'click';
    expect(judged(pressed, [...HELD, 'mb|mouse-1']).misses).toEqual([]);
    const hovered = playing();
    hovered.mouse.states[0].kind = 'hover';
    expect(judged(hovered, HELD.filter((p) => p !== 'mouse-1|mouse-1h')).misses).toEqual([]);
    expect(judged(playing(), HELD.filter((p) => p !== 'touch-1|touch-1h')).misses).toEqual(['touch · picked: it went on playing after it answered']);
    expect(judged(playing(), HELD.filter((p) => p !== 'kf|kf2')).misses).toEqual(['keyboard · picked: it went on playing with the focus in it']);
    expect(judged(playing(), HELD.filter((p) => p !== 'p1|p2')).misses).toEqual(['pause: it plays on once its pause control is pressed']);
  });
  test('one that stands still when scrolled to under a still pointer misses; a frame the wheel never brings under it is a note', () => {
    expect(judged(playing(), [...HELD, 'a1|a2']).misses).toEqual([]);
    expect(judged(playing(), [...HELD, 'a1|a2', 'a1|am']).misses).toEqual(['mouse · arrived: scrolled to by the wheel under a pointer standing still mid-window, it stands still; a page scrolled under a still pointer is not use']);
    const never = playing();
    never.arrive = { errors: [], shots: [], states: [], underPointer: false };
    expect(judged(never, HELD).notes).toEqual(['mouse · arrived: the wheel never brought its frame under a pointer standing mid-window']);
    const broken = playing();
    broken.arrive.errors.push('TypeError: y');
    expect(judged(broken, HELD).misses).toEqual(['mouse · arrived: a script error, TypeError: y']);
  });
  test('a step of its loop that switches misses; one that travels passes; none seen is a note', () => {
    expect(judged(playing(), HELD).passed).toContain("calm · its loop's step: it moves over 950 ms");
    const quick = playing();
    quick.mouse.loopStep = 220;
    expect(judged(quick, HELD).misses).toEqual(["calm · its loop's step: it switches in 220 ms; a step it plays by itself is told, mostly over 500 to 1600 ms, eased in and out"]);
    const dragging = playing();
    dragging.mouse.loopStep = 2400;
    expect(judged(dragging, HELD).looks).toEqual(["calm · its loop's step: it moves over 2400 ms, past the 1600 a step mostly takes; watch that it does not drag"]);
    const unseen = playing();
    unseen.mouse.loopStep = 0;
    expect(judged(unseen, HELD).notes).toEqual(["calm · its loop's step: no CSS or Web Animations motion was seen in 8 s; a step that only switches looks cheap, so watch one"]);
  });
  test('a pause control missing, out of Tab\'s reach or without a name', () => {
    const none = playing();
    delete none.pause;
    expect(judged(none, HELD).misses).toEqual(['pause: it plays by itself, and no pause control was named (--pause)']);
    const far = playing();
    far.pause = { unreachable: '.pause' };
    expect(judged(far, HELD).misses).toEqual(['pause: Tab never reaches .pause']);
    const nameless = playing();
    nameless.pause.name = '';
    expect(judged(nameless, HELD).misses).toEqual(['pause: the control has no name for a screen reader']);
  });
  test('a loop past the calm limits is a look; one that never plays again is a note', () => {
    expect(judged(playing(), HELD, { weight: 9000 }).looks).toContain('calm · playing by itself: in 2.5 s it changes 9.0 % of the window, over 8');
    expect(judged(playing(), [...HELD, 'mr|mr2']).notes).toEqual(['mouse · left: it had not played again 5 s after the pointer left']);
  });
  test('compares every pair the verdicts ask about', () => {
    const passes = playing();
    const pairs = comparisons(passes).map((p) => p.join('|'));
    judge(passes, (a, b) => {
      expect(pairs).toContain(`${a}|${b}`);
      return CHANGE;
    }, 100000);
  });
});

describe('the command', () => {
  const run = (args) => spawnSync(process.execPath, [BIN, 'interaction-check', ...args], { encoding: 'utf8', cwd: tempDir('interaction') });
  test('refuses bad arguments and a states file it cannot play before a browser opens', () => {
    expect(run([]).status).toBe(1);
    const dir = tempDir('interaction-states');
    const file = join(dir, 's.json');
    writeFileSync(file, '[{"label":"a","click":".a"}]');
    const r = run(['--url', 'http://localhost:1/', '--section', '#a', '--frame', '#a', '--states', file, '--out', join(dir, 'out')]);
    expect(r.status).toBe(1);
    expect(r.stderr).toMatch(/needs "keyboard"/);
  });
});
