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
  test('calm: it plays nothing by itself, stays in a frame of its own and changes little', () => {
    expect(judged(facts(), ['ra|reduced-1', 'reduced-0|reduced-0b']).misses).toEqual(['calm · at rest: it plays by itself, and it answers too: a visitor cannot tell which']);
    const wide = facts();
    Object.assign(wide.mouse.shots[0].frame, { x: 0, width: 1000 });
    expect(judged(wide).misses).toEqual(["calm · the frame: it runs the window's full width, so a pointer meets it by accident"]);
    expect(judged(facts(), ALIKE, { weight: 9000, step: 9 }).misses).toEqual(["calm · picked: one use changes 9.0 % of the window, over 8; the section's lightness jumps by 9 of 255, over 6"]);
    expect(judged(facts(), ALIKE, { weight: 5000 }).passed).toContain('calm · picked: one use changes 5.0 % of the window, more than the 4 to aim under');
    expect(judged(facts(), ALIKE, { box: { x0: 200, y0: 100, x1: 400, y1: 350 } }).misses).toEqual(['calm · picked: something changes outside its frame']);
    expect(judged(facts(), ALIKE, { resized: true }).misses).toEqual(['calm · picked: the section changes its height']);
  });
  test('a target too small for a finger on a phone is a miss', () => {
    const passes = facts();
    passes.touch.states[0].target = { width: 11, height: 40 };
    expect(judged(passes).misses).toEqual(['touch · picked: its target is 11 × 40 px on a phone, under 24']);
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
