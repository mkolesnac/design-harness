import { describe, expect, test } from 'vitest';

import {
  FILM_FRAMES_DEFAULT,
  FILM_INSTANT_MS,
  FILM_FRAMES_MAX,
  REPORT_LIST_CAP,
  REPORT_TEXT_CAP,
  brokenPageWarnings,
  buildRunCode,
  captureName,
  compareControls,
  controlLines,
  controlsName,
  filmFrameName,
  parseArgs,
  planCaptures,
  redirectWarnings,
  routeStem,
  statesFromRoutes,
  takeControls,
  validateStates,
} from './appShotsLib.mjs';

const REQUIRED = ['--base', 'http://localhost:5205', '--out', '/tmp/x'];

describe('parseArgs', () => {
  test('defaults: 1366 only, both kinds, its own session', () => {
    const opts = parseArgs([...REQUIRED, '--routes', '/team']);
    expect(opts).toMatchObject({
      base: 'http://localhost:5205',
      viewports: ['1366x768'],
      kinds: ['first', 'full'],
      session: `app-shots-${process.pid}`,
      routes: ['/team'],
    });
  });

  test("the surface's judging viewport stands in for the built-in default", () => {
    expect(parseArgs([...REQUIRED, '--routes', '/a'], { viewports: ['1440x900'] }).viewports).toEqual(['1440x900']);
    expect(parseArgs([...REQUIRED, '--routes', '/a', '--viewports', '390x844'], { viewports: ['1440x900'] }).viewports).toEqual(['390x844']);
  });

  test('strips a trailing slash from the base and splits lists', () => {
    const opts = parseArgs([
      '--base', 'http://localhost:5205/', '--out', 'o',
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
    [[...REQUIRED, '--routes', '/a', '--frobnicate'], 'unknown argument'],
    [[...REQUIRED, '--routes', '/a', '--keep-open'], '--keep-open needs --session'],
    [[...REQUIRED, '--routes', '/a', '--account', 'demo@wordbill.example'], 'unknown argument: --account'],
  ])('refuses %j', (argv, message) => {
    expect(parseArgs(argv).error).toContain(message);
  });

  test('keeps the session open only on request, and only a named one', () => {
    expect(parseArgs([...REQUIRED, '--routes', '/a']).keepOpen).toBe(false);
    const opts = parseArgs([...REQUIRED, '--routes', '/a', '--session', 'meds', '--keep-open']);
    expect(opts).toMatchObject({ keepOpen: true, session: 'meds' });
    expect(parseArgs([...REQUIRED, '--routes', '/a', '--keep-open', '--session', 'meds']).keepOpen).toBe(true);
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
    [[{ ...ok, steps: [{ fill: { value: 'x' } }] }], 'fill needs "label", "placeholder" or "role" with "name"'],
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

describe('redirectWarnings', () => {
  const plan = planCaptures(
    [{ name: 'invoices', route: '/invoices?status=open', steps: [] }, { name: 'team', route: '/team/', steps: [] }, { name: 'home', route: '/', steps: [] }],
    { viewports: ['1366x768'], kinds: ['first'], outDir: '/o', base: 'http://h' },
  );
  const result = (urls) => JSON.stringify(urls.map((url, i) => ({ name: plan[i].name, width: 1366, url })));

  test('names the route asked for and the path the page ended on, once per capture that was sent elsewhere', () => {
    const lines = redirectWarnings(plan, result(['http://h/login?next=%2Finvoices', 'http://h/team', 'http://h/welcome']));
    expect(lines).toEqual([
      'app-shots: warning: invoices at 1366: asked for /invoices, the page ended on /login (a redirect); the captures are saved under „invoices"',
      'app-shots: warning: home at 1366: asked for /, the page ended on /welcome (a redirect); the captures are saved under „home"',
    ]);
  });

  test('a query, a hash or a trailing slash is no redirect, and unreadable output is no warning', () => {
    expect(redirectWarnings(plan, result(['http://h/invoices?status=paid#top', 'http://h/team?x=1', 'http://h/']))).toEqual([]);
    expect(redirectWarnings(plan, 'not json')).toEqual([]);
    expect(redirectWarnings(plan, JSON.stringify(result(['http://h/login', 'http://h/team', 'http://h/'])))).toHaveLength(1);
  });
});

describe('brokenPageWarnings', () => {
  const at = { width: 1366, url: 'http://h/' };

  test('names a blank page and what a page threw, and no page that stands', () => {
    const json = JSON.stringify([
      { name: 'invoices', ...at, blank: true, errors: ['rows is undefined', 'draw failed'] },
      { name: 'team', ...at, errors: ['late'] },
      { name: 'home', ...at },
    ]);
    const lines = [
      'app-shots: warning: invoices at 1366: the page is blank: no text, picture or control on it',
      'app-shots: warning: invoices at 1366: the page threw an error no code caught: rows is undefined (and 1 more, under „errors" in its line)',
      'app-shots: warning: team at 1366: the page threw an error no code caught: late',
    ];
    expect(brokenPageWarnings(json)).toEqual(lines);
    expect(brokenPageWarnings(JSON.stringify(json))).toEqual(lines);
  });

  test('unreadable output is no warning', () => {
    expect(brokenPageWarnings('not json')).toEqual([]);
    expect(brokenPageWarnings('{}')).toEqual([]);
  });
});

describe('buildRunCode', () => {
  const plan = planCaptures([{ name: 'team', route: '/team', steps: [] }], {
    viewports: ['1366x768'], kinds: ['first'], outDir: '/o', base: 'http://h',
  });

  test('opens each route of the plan and captures it, signing no one in', () => {
    const code = buildRunCode({ plan });
    expect(code.startsWith('async page => {')).toBe(true);
    expect(code).toContain("await page.goto(c.url, { waitUntil: 'load' });");
    expect(code).toContain("await page.waitForLoadState('networkidle', { timeout: 10000 }).catch(() => {});");
    expect(code).toContain('"/o/team-1366-first.png"');
    expect(code).not.toContain('Sign in');
    expect(code).not.toContain('addInitScript');
  });

  test("hides the framework's dev chrome", () => {
    const code = buildRunCode({ hideCss: 'astro-dev-toolbar{display:none!important}', plan });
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
    const code = buildRunCode({ plan });
    expect(code).toContain('} catch (err) {');
    expect(code).toContain("'\\nOn screen at step '");
    expect(code).toContain("buttons: pick('button,[role=button]')");
    expect(code).toContain('throw new Error(first');
  });

  test('listens for what the page throws, and looks at the end whether it is blank', () => {
    const code = buildRunCode({ plan });
    expect(code).toContain("page.on('pageerror', onThrown)");
    expect(code).toContain("'\\nThe page threw: '");
    expect(code).toContain('entry.blank = true');
    expect(code).toContain('entry.errors = [...thrown]');
  });

  test('the generated code is valid JavaScript', () => {
    const code = buildRunCode({ hideCss: 'x{}', plan });
    // eslint-disable-next-line no-new-func
    expect(() => new Function(`return (${code});`)).not.toThrow();
  });

  test('fills by placeholder, measures page boxes, and reports the page height', () => {
    const code = buildRunCode({ plan });
    expect(code).toContain('page.getByPlaceholder(f.placeholder');
    expect(code).toContain('r.top + window.scrollY');
    expect(code).toContain('docHeight');
    expect(code).toContain('entry.measured = measured');
  });

  test('types key by key and presses keys on the focused element', () => {
    const code = buildRunCode({ plan });
    expect(code).toContain('page.keyboard.type(step.type.value');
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
    const code = buildRunCode({ plan });
    expect(code).toContain("c.files['shot:' + step.shot]");
    expect(code).toContain(`{ cap: ${REPORT_TEXT_CAP}, max: ${REPORT_LIST_CAP} }`);
    expect(code).toContain('entry.reports = reports');
    // eslint-disable-next-line no-new-func
    expect(() => new Function(`return (${code});`)).not.toThrow();
  });
});

describe('film steps and reduced motion', () => {
  const state = (steps) => [{ name: 'clients', route: '/clients/', steps }];
  const opts = { viewports: ['1366x768', '390x844'], kinds: [], outDir: '/o', base: 'http://h' };

  test('a film makes one press, a click or a key, under a file-name-safe label', () => {
    expect(validateStates(state([{ film: { label: 'panel-opens', click: { text: 'Atelier Morel' } } }]))).toHaveProperty('states');
    expect(validateStates(state([{ film: { label: 'menu', press: 'Enter', frames: 8 } }]))).toHaveProperty('states');
    expect(validateStates(state([{ film: { label: 'x' } }])).error).toContain('one press');
    expect(validateStates(state([{ film: { label: 'x', click: { text: 'A' }, press: 'Enter' } }])).error).toContain('one press');
    expect(validateStates(state([{ film: { label: 'x', click: { role: 'button' } } }])).error).toContain('film "click" needs');
    expect(validateStates(state([{ film: { label: 'x', press: 'not a key' } }])).error).toContain('film "press"');
    expect(validateStates(state([{ film: { label: 'a b', press: 'Enter' } }])).error).toContain('file-name-safe "label"');
    expect(validateStates(state([{ film: 'panel' }])).error).toContain('film takes');
    expect(validateStates(state([{ film: { label: 'x', press: 'Enter', wait: 3 } }])).error).toContain('not "wait"');
  });

  test('its frame count is 2 to the most, its label shared with the shots and never a capture kind', () => {
    expect(validateStates(state([{ film: { label: 'x', press: 'Enter', frames: 1 } }])).error).toContain(`2–${FILM_FRAMES_MAX}`);
    expect(validateStates(state([{ film: { label: 'x', press: 'Enter', frames: FILM_FRAMES_MAX + 1 } }])).error).toContain('whole number');
    expect(validateStates(state([{ shot: 'x' }, { film: { label: 'x', press: 'Enter' } }])).error).toContain('duplicate film "x"');
    expect(validateStates(state([{ film: { label: 'full', press: 'Enter' } }])).error).toContain('capture kind');
  });

  test('plans one file per frame and viewport, numbered as mock-shots numbers a filmstrip', () => {
    const plan = planCaptures(state([{ film: { label: 'panel-opens', click: { text: 'Atelier Morel' } } }]), opts);
    const frames = Object.entries(plan[0].files).filter(([k]) => k.startsWith('film:'));
    expect(frames).toHaveLength(FILM_FRAMES_DEFAULT);
    expect(plan[0].files['film:panel-opens:1']).toBe('/o/clients-panel-opens-1366-f01.png');
    expect(plan[1].files[`film:panel-opens:${FILM_FRAMES_DEFAULT}`]).toBe(`/o/clients-panel-opens-390-f0${FILM_FRAMES_DEFAULT}.png`);
    expect(filmFrameName('a', 'b', { width: 1440 }, 12)).toBe('a-b-1440-f12.png');
    const eight = planCaptures(state([{ film: { label: 'm', press: 'Enter', frames: 8 } }]), opts);
    expect(Object.keys(eight[0].files)).toHaveLength(8);
  });

  test('the code holds the timeline before the press, steps every animation it started, an endless one for a round, lets go, and stays valid JavaScript', () => {
    const plan = planCaptures(state([{ film: { label: 'panel-opens', click: { text: 'Atelier Morel' } } }]), opts);
    const code = buildRunCode({ plan });
    const hold = code.indexOf("'Animation.setPlaybackRate', { playbackRate: 0 }");
    const press = code.indexOf('if (f.click) await locate(f.click)');
    expect(hold).toBeGreaterThan(0);
    expect(press).toBeGreaterThan(hold);
    expect(code).toContain('Number.isFinite(t.endTime)');
    // A reduced-motion style that shortens an animation to 0.01 ms is no motion.
    expect(code).toContain(`lengthOf(a) > ${FILM_INSTANT_MS}`);
    expect(code).toContain('t.delay + (Number(t.duration) || 0)');
    expect(code).toContain('else a.play();');
    // What the page already held before the press (a load animation that keeps its last frame) is no motion of it.
    const before = code.indexOf('window.__appShotsBefore = new Map(');
    expect(before).toBeGreaterThan(hold);
    expect(before).toBeLessThan(press);
    expect(code).toContain('document.getAnimations().filter(started)');
    expect(code).toContain("c.files['film:' + f.label + ':' + i]");
    expect(code).toContain("'Animation.setPlaybackRate', { playbackRate: 1 }");
    expect(code).toContain('entry.films = films');
    expect(code).not.toContain('emulateMedia');
    // eslint-disable-next-line no-new-func
    expect(() => new Function(`return (${code});`)).not.toThrow();
  });

  test('--reduced-motion opens every page as a browser asking for reduced motion', () => {
    expect(parseArgs([...REQUIRED, '--routes', '/a']).reducedMotion).toBe(false);
    expect(parseArgs([...REQUIRED, '--routes', '/a', '--reduced-motion']).reducedMotion).toBe(true);
    const plan = planCaptures(state([]), opts);
    const code = buildRunCode({ plan, reducedMotion: true });
    expect(code.indexOf("emulateMedia({ reducedMotion: 'reduce' })")).toBeLessThan(code.indexOf('page.goto'));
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
    const code = buildRunCode({ plan });
    expect(code).toContain('.hover()');
    expect(code).toContain('getComputedStyle');
    expect(new Function(`return (${code});`)).not.toThrow();
  });
});

describe('a field by its role and name, and among fields that share one', () => {
  const state = (steps) => [{ name: 'lines', route: '/invoices/new', steps }];

  test('fill and type take a role with a name, or a label or placeholder, and an optional nth', () => {
    expect(validateStates(state([
      { fill: { role: 'textbox', name: 'Words 2. line', value: '1200' } },
      { type: { placeholder: 'Client name', nth: 1, value: 'Northword' } },
      { fill: { label: 'Due date', nth: 0, value: '2026-11-10' } },
    ])).error).toBeUndefined();
  });

  test('a role without a name, or a negative or fractional nth, is refused', () => {
    expect(validateStates(state([{ fill: { role: 'textbox', value: 'x' } }])).error).toContain('"role" with "name"');
    expect(validateStates(state([{ type: { placeholder: 'Client name', nth: -1, value: 'x' } }])).error).toContain('"nth"');
    expect(validateStates(state([{ fill: { label: 'Due date', nth: 1.5, value: 'x' } }])).error).toContain('"nth"');
  });

  test('the run code finds the field by placeholder, role and name, or label, then picks its nth', () => {
    const plan = planCaptures(state([{ fill: { role: 'textbox', name: 'Words 2. line', value: '1200' } }]), {
      viewports: ['1366x768'], kinds: [], outDir: '/o', base: 'http://h',
    });
    const code = buildRunCode({ plan });
    expect(code).toContain('page.getByRole(f.role, { name: f.name, exact: true })');
    expect(code).toContain('.nth(f.nth ?? 0)');
    expect(code).toContain('await fieldOf(step.fill).fill(step.fill.value);');
    // eslint-disable-next-line no-new-func
    expect(() => new Function(`return (${code});`)).not.toThrow();
  });
});

describe('--controls', () => {
  const plan = planCaptures(statesFromRoutes(['/invoices']), { viewports: ['1366x768'], kinds: ['first'], outDir: '/o', base: 'http://localhost:1' });

  test('is off unless asked for, and --against needs it', () => {
    expect(parseArgs([...REQUIRED, '--routes', '/a'])).toMatchObject({ controls: false, against: null });
    expect(parseArgs([...REQUIRED, '--routes', '/a', '--controls', '--against', '/before'])).toMatchObject({ controls: true, against: '/before' });
    expect(parseArgs([...REQUIRED, '--routes', '/a', '--against', '/before']).error).toContain('needs --controls');
    expect(parseArgs([...REQUIRED, '--routes', '/a', '--controls', '--against']).error).toContain('--against needs');
  });

  test('the generated code reads them only then, and is valid JavaScript', () => {
    expect(buildRunCode({ plan })).not.toContain('entry.controls');
    const code = buildRunCode({ plan, controls: true });
    expect(code).toContain('entry.controls');
    expect(() => new Function(`return (${code})`)).not.toThrow();
  });

  test('a list names each control once, with its count, in one order', () => {
    expect(controlLines(['link „Clients" → /clients', 'button „Send"', 'button „Send"'])).toEqual(['button „Send" ×2', 'link „Clients" → /clients']);
    expect(controlsName('invoices', 1366)).toBe('invoices-1366-controls.txt');
  });

  test('what is gone and what is new, counted', () => {
    const before = 'button „Send" ×3\nfield „Search"\nlink „Clients" → /clients\n';
    expect(compareControls(before, before)).toEqual({ gone: [], more: [] });
    expect(compareControls(before, 'button „Send"\nbutton „Filter"\nlink „Clients" → /clients')).toEqual({ gone: ['button „Send" ×2', 'field „Search"'], more: ['button „Filter"'] });
  });

  test('the lists go into files, and the printed line keeps their length', () => {
    const { lists, printed } = takeControls(JSON.stringify(JSON.stringify([{ name: 'a', width: 1366, url: 'u', controls: ['button „Send"'] }, { name: 'b', width: 1366, url: 'u' }])));
    expect(lists).toEqual([{ name: 'a', width: 1366, controls: ['button „Send"'] }]);
    expect(JSON.parse(printed)).toEqual([{ name: 'a', width: 1366, url: 'u', controls: 1 }, { name: 'b', width: 1366, url: 'u' }]);
  });
});
