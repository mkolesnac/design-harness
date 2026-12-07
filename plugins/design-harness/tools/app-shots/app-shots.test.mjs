import { describe, expect, test } from 'vitest';

import {
  REPORT_LIST_CAP,
  REPORT_TEXT_CAP,
  buildRunCode,
  captureName,
  parseArgs,
  planCaptures,
  routeStem,
  statesFromRoutes,
  validateStates,
} from './appShotsLib.mjs';

const REQUIRED = ['--base', 'http://localhost:5205', '--account', 'demo@wordbill.example', '--out', '/tmp/x'];
const WS = 'studio-2';
/** Sign-in lines as a login provider returns them, and its after-goto check. */
const LOGIN = [
  "  const loginAs = { base: 'http://h', account: 'a@b.c' };",
  "  await page.goto(loginAs.base + '/login', { waitUntil: 'domcontentloaded' });",
  "  await page.getByLabel('Email', { exact: true }).fill(loginAs.account);",
  "  await page.getByRole('button', { name: 'Sign in', exact: true }).click();",
].join('\n');
const AFTER_GOTO = "      if (/\\/login(\\/|$)/.test(page.url())) throw new Error('signed out: ' + requested + ' opened ' + page.url());";

describe('parseArgs', () => {
  test('defaults: 1366 only, both kinds, no password (the provider has its own), its own session', () => {
    const opts = parseArgs([...REQUIRED, '--routes', '/team']);
    expect(opts).toMatchObject({
      base: 'http://localhost:5205',
      viewports: ['1366x768'],
      kinds: ['first', 'full'],
      password: null,
      session: `app-shots-${process.pid}`,
      routes: ['/team'],
      workspace: null,
    });
  });

  test("the surface's judging viewport stands in for the built-in default", () => {
    expect(parseArgs([...REQUIRED, '--routes', '/a'], { viewports: ['1440x900'] }).viewports).toEqual(['1440x900']);
    expect(parseArgs([...REQUIRED, '--routes', '/a', '--viewports', '390x844'], { viewports: ['1440x900'] }).viewports).toEqual(['390x844']);
  });

  test('strips a trailing slash from the base and splits lists', () => {
    const opts = parseArgs([
      '--base', 'http://localhost:5205/', '--account', 'a@b.c', '--out', 'o',
      '--routes', '/team, /team/x', '--viewports', '1366x768,390x844', '--kinds', 'full',
    ]);
    expect(opts.base).toBe('http://localhost:5205');
    expect(opts.routes).toEqual(['/team', '/team/x']);
    expect(opts.viewports).toEqual(['1366x768', '390x844']);
    expect(opts.kinds).toEqual(['full']);
  });

  test.each([
    [[], '--base is required'],
    [['--base', 'localhost:5205'], '--base needs the app URL'],
    [[...REQUIRED], 'give --routes or --states'],
    [[...REQUIRED, '--routes', '/a', '--states', 's.json'], 'not both'],
    [[...REQUIRED, '--routes', 'team'], 'a route starts with "/"'],
    [[...REQUIRED, '--routes', '/a', '--viewports', '1366'], 'bad viewport'],
    [[...REQUIRED, '--routes', '/a', '--kinds', 'thumb'], 'bad kind'],
    [[...REQUIRED, '--routes', '/a', '--workspace'], '--workspace needs a value'],
    [['--base', 'http://h', '--account', '', '--out', 'o', '--routes', '/a'], '--account needs'],
    [[...REQUIRED, '--routes', '/a', '--frobnicate'], 'unknown argument'],
    [[...REQUIRED, '--routes', '/a', '--keep-open'], '--keep-open needs --session'],
    [['--base', 'http://localhost:5302', '--out', 'o', '--routes', '/a', '--workspace', WS], '--workspace needs --account'],
  ])('refuses %j', (argv, message) => {
    expect(parseArgs(argv).error).toContain(message);
  });

  test('runs without --account, for a site that needs no login', () => {
    const opts = parseArgs(['--base', 'http://localhost:5302', '--out', 'o', '--routes', '/pricing/']);
    expect(opts.error).toBeUndefined();
    expect(opts.account).toBeNull();
  });

  test('keeps the session open only on request, and only a named one', () => {
    expect(parseArgs([...REQUIRED, '--routes', '/a']).keepOpen).toBe(false);
    const opts = parseArgs([...REQUIRED, '--routes', '/a', '--session', 'meds', '--keep-open']);
    expect(opts).toMatchObject({ keepOpen: true, session: 'meds' });
    expect(parseArgs([...REQUIRED, '--routes', '/a', '--keep-open', '--session', 'meds']).keepOpen).toBe(true);
  });

  test('takes a workspace as given, for the login provider to read', () => {
    expect(parseArgs([...REQUIRED, '--routes', '/a', '--workspace', WS]).workspace).toBe(WS);
  });
});

describe('routeStem and statesFromRoutes', () => {
  test.each([
    ['/', 'home'],
    ['/team', 'team'],
    ['/team/E31edcfe-4521', 'team-e31edcfe-4521'],
    ['/documents?tab=paid', 'documents-tab-paid'],
  ])('%s → %s', (route, stem) => {
    expect(routeStem(route)).toBe(stem);
  });

  test('one stepless state per route', () => {
    expect(statesFromRoutes(['/', '/team'])).toEqual([
      { name: 'home', route: '/', steps: [] },
      { name: 'team', route: '/team', steps: [] },
    ]);
  });
});

describe('validateStates', () => {
  const ok = { name: 'invoice-edit', route: '/team/x', steps: [{ click: { role: 'button', name: 'Edit' } }] };

  test('accepts every step kind', () => {
    const states = [
      {
        ...ok,
        viewports: ['390x844'],
        kinds: ['full'],
        steps: [
          { click: { text: 'Send invoice', nth: 1 } },
          { click: { placeholder: 'Client name' } },
          { fill: { label: 'Due date', value: '2026-11-10' } },
          { fill: { placeholder: 'Client name', value: 'Acme' } },
          { type: { placeholder: 'E.g. Acme Ltd', value: 'Acm' } },
          { type: { label: 'Rate per word', value: '0.12' } },
          { press: 'ArrowDown' },
          { press: 'Enter' },
          { press: 'Shift+Tab' },
          { press: 'a' },
          { measure: { role: 'button', name: 'Add a line' } },
          { measure: { text: 'Total', nth: 1 } },
          { scroll: 'bottom' },
          { scroll: '#lines' },
          { wait: 500 },
          { waitFor: 'Saved' },
        ],
      },
    ];
    expect(validateStates(states)).toEqual({ states });
  });

  test.each([
    [[], 'non-empty JSON array'],
    [[{ ...ok, name: 'a b' }], 'file-name-safe'],
    [[ok, ok], 'duplicate name'],
    [[{ ...ok, route: 'team' }], 'must start with "/"'],
    [[{ ...ok, viewports: ['big'] }], 'bad viewport'],
    [[{ ...ok, kinds: ['thumb'] }], 'bad kind'],
    [[{ ...ok, steps: [{ drag: 'x' }] }], 'one of click'],
    [[{ ...ok, steps: [{ click: {}, wait: 1 }] }], 'one of click'],
    [[{ ...ok, steps: [{ click: { role: 'button' } }] }], 'click needs'],
    [[{ ...ok, steps: [{ fill: { label: 'x' } }] }], 'fill needs'],
    [[{ ...ok, steps: [{ fill: { value: 'x' } }] }], 'fill needs "label" or "placeholder"'],
    [[{ ...ok, steps: [{ measure: { role: 'button' } }] }], 'measure needs'],
    [[{ ...ok, steps: [{ type: { label: 'x' } }] }], 'type needs'],
    [[{ ...ok, steps: [{ press: '' }] }], 'press needs a key name'],
    [[{ ...ok, steps: [{ press: 'enter now' }] }], 'press needs a key name'],
    [[{ ...ok, steps: [{ press: { key: 'Enter' } }] }], 'press needs a key name'],
    [[{ ...ok, steps: [{ wait: 60_000 }] }], 'wait is milliseconds'],
    [[{ ...ok, steps: [{ scroll: '' }] }], 'scroll needs a string'],
  ])('refuses %j', (json, message) => {
    expect(validateStates(json).error).toContain(message);
  });
});

describe('planCaptures', () => {
  test('state viewports and kinds win over the run defaults', () => {
    const plan = planCaptures(
      [
        { name: 'team', route: '/team', steps: [] },
        { name: 'edit', route: '/team/x', viewports: ['390x844'], kinds: ['full'], steps: [{ wait: 1 }] },
      ],
      { viewports: ['1366x768', '1920x1080'], kinds: ['first', 'full'], outDir: '/o', base: 'http://h' },
    );
    expect(plan).toEqual([
      {
        name: 'team', url: 'http://h/team', viewport: { width: 1366, height: 768 }, steps: [],
        files: { first: '/o/team-1366-first.png', full: '/o/team-1366-full.png' },
      },
      {
        name: 'team', url: 'http://h/team', viewport: { width: 1920, height: 1080 }, steps: [],
        files: { first: '/o/team-1920-first.png', full: '/o/team-1920-full.png' },
      },
      {
        name: 'edit', url: 'http://h/team/x', viewport: { width: 390, height: 844 }, steps: [{ wait: 1 }],
        files: { full: '/o/edit-390-full.png' },
      },
    ]);
  });

  test('captureName uses the width alone', () => {
    expect(captureName('team', { width: 390, height: 844 }, 'first')).toBe('team-390-first.png');
  });
});

describe('buildRunCode', () => {
  const plan = planCaptures([{ name: 'team', route: '/team', steps: [] }], {
    viewports: ['1366x768'], kinds: ['first'], outDir: '/o', base: 'http://h',
  });

  test("signs in once with the provider's lines, before the plan, and captures it", () => {
    const code = buildRunCode({ login: LOGIN, plan });
    expect(code.startsWith('async page => {')).toBe(true);
    expect(code.indexOf("name: 'Sign in'")).toBeLessThan(code.indexOf('const plan ='));
    expect(code).toContain('"/o/team-1366-first.png"');
    expect(code).not.toContain('addInitScript');
  });

  test("runs the provider's after-goto check after each route opens, with the requested URL", () => {
    const code = buildRunCode({ login: LOGIN, afterGoto: AFTER_GOTO, plan });
    const goto = code.indexOf("await page.goto(c.url, { waitUntil: 'networkidle' });");
    const check = code.indexOf('signed out: ');
    expect(check).toBeGreaterThan(goto);
    expect(check).toBeLessThan(code.indexOf('scroll-behavior'));
    expect(code).toContain('})(c.url);');
    // eslint-disable-next-line no-new-func
    expect(() => new Function(`return (${code});`)).not.toThrow();
  });

  test("without an account it signs in nowhere and hides the framework's dev chrome", () => {
    const code = buildRunCode({ hideCss: 'astro-dev-toolbar{display:none!important}', plan });
    expect(code).not.toContain("name: 'Sign in'");
    expect(code).toContain('addInitScript');
    expect(code).toContain('"astro-dev-toolbar{display:none!important}"');
    expect(code).toContain('"/o/team-1366-first.png"');
    // eslint-disable-next-line no-new-func
    expect(() => new Function(`return (${code});`)).not.toThrow();
  });

  test('a framework with no dev chrome adds no init script', () => {
    expect(buildRunCode({ plan })).not.toContain('addInitScript');
  });

  test('a failed step still fails the run, naming the step and what is on screen', () => {
    const code = buildRunCode({ login: LOGIN, plan });
    expect(code).toContain('} catch (err) {');
    expect(code).toContain("'\\nOn screen at step '");
    expect(code).toContain("buttons: pick('button,[role=button]')");
    expect(code).toContain('throw new Error(first');
  });

  test('the generated code is valid JavaScript', () => {
    const code = buildRunCode({ login: LOGIN, afterGoto: AFTER_GOTO, hideCss: 'x{}', plan });
    // eslint-disable-next-line no-new-func
    expect(() => new Function(`return (${code});`)).not.toThrow();
  });

  test('fills by placeholder, measures page boxes, and reports the page height', () => {
    const code = buildRunCode({ login: LOGIN, plan });
    expect(code).toContain('page.getByPlaceholder(f.placeholder');
    expect(code).toContain('r.top + window.scrollY');
    expect(code).toContain('docHeight');
    expect(code).toContain('entry.measured = measured');
  });

  test('types key by key and presses keys on the focused element', () => {
    const code = buildRunCode({ login: LOGIN, plan });
    expect(code).toContain('page.keyboard.type(f.value');
    expect(code).toContain('page.keyboard.press(step.press)');
  });

  test('a measure-only state (no kinds) plans no files', () => {
    const measureOnly = planCaptures([{ name: 'm', route: '/x', kinds: [], steps: [{ measure: { text: 'Total' } }] }], {
      viewports: ['1366x768'], kinds: ['first', 'full'], outDir: '/o', base: 'http://h',
    });
    expect(measureOnly[0].files).toEqual({});
  });
});

describe('shot and report steps', () => {
  const state = (steps) => [{ name: 'add', route: '/invoices', steps }];

  test('a labelled shot and a labelled report are valid steps', () => {
    expect(validateStates(state([{ shot: 'after-save' }, { report: 'after-save' }])).states).toHaveLength(1);
  });

  test('a label must be file-name-safe, a shot label unique in its state and never a capture kind', () => {
    expect(validateStates(state([{ shot: 'after save' }])).error).toContain('file-name-safe label');
    expect(validateStates(state([{ report: 3 }])).error).toContain('file-name-safe label');
    expect(validateStates(state([{ shot: 'a' }, { shot: 'a' }])).error).toContain('duplicate shot "a"');
    expect(validateStates(state([{ shot: 'first' }])).error).toContain('capture kind');
  });

  test('a shot step plans a file of its own beside the state captures, per viewport', () => {
    const plan = planCaptures(state([{ shot: 'after-save' }]), {
      viewports: ['1366x768', '390x844'], kinds: ['first'], outDir: '/o', base: 'http://h',
    });
    expect(plan[0].files).toEqual({ first: '/o/add-1366-first.png', 'shot:after-save': '/o/add-after-save-1366.png' });
    expect(plan[1].files['shot:after-save']).toBe('/o/add-after-save-390.png');
  });

  test('the generated code writes the shot, clips the report and stays valid JavaScript', () => {
    const plan = planCaptures(state([{ shot: 'after-save' }, { report: 'after-save' }]), {
      viewports: ['1366x768'], kinds: [], outDir: '/o', base: 'http://h',
    });
    const code = buildRunCode({ login: LOGIN, plan });
    expect(code).toContain("c.files['shot:' + step.shot]");
    expect(code).toContain(`{ cap: ${REPORT_TEXT_CAP}, max: ${REPORT_LIST_CAP} }`);
    expect(code).toContain('entry.reports = reports');
    // eslint-disable-next-line no-new-func
    expect(() => new Function(`return (${code});`)).not.toThrow();
  });
});

describe('hover and style reads', () => {
  const state = (steps) => [{ name: 's', route: '/invoices', steps }];

  test('a hover step takes the same target as a click', () => {
    expect(validateStates(state([{ hover: { role: 'button', name: 'Mark as paid' } }]))).toHaveProperty('states');
    expect(validateStates(state([{ hover: { role: 'button' } }])).error).toMatch(/hover needs/);
  });

  test('a measure step may read computed styles by their camelCase names', () => {
    expect(validateStates(state([{ measure: { text: 'Acme', props: ['backgroundColor', 'boxShadow'] } }]))).toHaveProperty('states');
    expect(validateStates(state([{ measure: { text: 'Acme', props: ['background-color'] } }])).error).toMatch(/camelCase/);
    expect(validateStates(state([{ measure: { text: 'Acme', props: [] } }])).error).toMatch(/camelCase/);
  });

  test('the run code hovers and reads computed styles', () => {
    const plan = planCaptures(state([{ hover: { text: 'Acme' } }, { measure: { text: 'Acme', props: ['backgroundColor'] } }]), {
      viewports: ['1366x768'],
      kinds: ['first'],
      outDir: '/tmp/x',
      base: 'http://h',
    });
    const code = buildRunCode({ login: LOGIN, plan });
    expect(code).toContain('.hover()');
    expect(code).toContain('getComputedStyle');
    expect(new Function(`return (${code});`)).not.toThrow();
  });
});
