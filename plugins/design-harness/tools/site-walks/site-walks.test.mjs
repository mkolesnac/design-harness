import { spawnSync } from 'node:child_process';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

import { afterAll, describe, expect, test } from 'vitest';

import { BIN, cleanup, makeRepo, PLUGIN_ROOT } from '../../tests/helpers.mjs';
import {
  buildWalkCode,
  checkDefinitions,
  DEFAULT_FULL_SUFFIX,
  DEFAULT_VIEWPORTS,
  parseArgs,
  parseWalkError,
  parseWalkResult,
  selectRun,
  stepProblems,
  targetProblems,
  unjudgedLine,
  urlNoteLine,
  walkFileName,
} from './siteWalksLib.mjs';

afterAll(cleanup);

const FIXTURE_WALKS = join(PLUGIN_ROOT, 'tests', 'fixtures', 'site', 'walks.mjs');

describe('parseArgs', () => {
  test('defaults: the viewports, every walk, the default profiles, sending on', () => {
    const o = parseArgs(['--base', 'http://localhost:5302/', '--out', '/tmp/w']);
    expect(o.base).toBe('http://localhost:5302');
    expect(o.viewports).toEqual(DEFAULT_VIEWPORTS);
    expect(o.walks).toBeNull();
    expect(o.profiles).toBeNull();
    expect(o.definitions).toBeNull();
    expect(o.send).toBe(true);
    expect(o.session).toBe(`site-walks-${process.pid}`);
  });

  test("takes lists, --no-send, --definitions, and the surface's viewports as the default", () => {
    const o = parseArgs(['--base', 'http://h:1', '--out', '/w', '--walks', 'estimate,nav', '--profiles', 'bare', '--viewports', '390x844', '--no-send', '--definitions', 'w.mjs']);
    expect(o).toMatchObject({ walks: ['estimate', 'nav'], profiles: ['bare'], viewports: ['390x844'], send: false, definitions: 'w.mjs' });
    expect(parseArgs(['--base', 'http://h:1', '--out', '/w'], { viewports: ['1440x900'] }).viewports).toEqual(['1440x900']);
  });

  test('--list needs no base or out', () => {
    expect(parseArgs(['--list']).list).toBe(true);
  });

  test('refuses what it cannot walk', () => {
    expect(parseArgs(['--out', '/w']).error).toMatch(/--base/);
    expect(parseArgs(['--base', 'localhost:5302', '--out', '/w']).error).toMatch(/http/);
    expect(parseArgs(['--base', 'http://h', '--out', '/w', '--viewports', 'wide']).error).toMatch(/bad viewport/);
    expect(parseArgs(['--base', 'http://h']).error).toMatch(/--out/);
    expect(parseArgs(['--base', 'http://h', '--out', '/w', '--surfaces', 'x']).error).toMatch(/unknown argument/);
    expect(parseArgs(['--base', 'http://h', '--out', '/w', '--walks']).error).toMatch(/needs a value/);
  });
});

describe('names and manifest lines', () => {
  test('a file names walk, run, step, state and width, with -full for the whole page', () => {
    expect(walkFileName({ surface: 'estimate', run: 'solo', step: 3, state: 'choice', width: 1366 })).toBe('estimate-solo-03-choice-1366.png');
    expect(walkFileName({ surface: 'contact', step: 1, state: 'empty', width: 390, full: true })).toBe('contact-01-empty-390-full.png');
  });

  test('a result link is one line, run first, the whole url last; an unjudged state names why', () => {
    const url = `http://localhost:5302/estimate/?r=${'x'.repeat(900)}`;
    expect(urlNoteLine('solo', 'result link', url)).toBe(`solo result link · ${url}`);
    expect(unjudgedLine('contact', 'sent', 'production only')).toBe('unjudged · contact · sent · production only');
  });
});

describe('the definitions check', () => {
  test('the fixture walks module is valid, with its defaults filled', async () => {
    const mod = await import(pathToFileURL(FIXTURE_WALKS).href);
    const { def, errors, warnings } = checkDefinitions(mod);
    expect(errors).toBeUndefined();
    expect(warnings).toEqual([]);
    expect(def.walks.map((w) => w.name)).toEqual(['estimate', 'nav', 'signup']);
    expect(def.defaultProfiles).toEqual(['solo', 'agency']);
    expect(def.fullSuffix).toBe(' (full page)');
  });

  test('named exports work as a default export does; defaults are filled', () => {
    const { def } = checkDefinitions({ walks: [{ name: 'a', steps: [{ goto: '/' }] }] });
    expect(def).toEqual({ walks: [{ name: 'a', steps: [{ goto: '/' }] }], profiles: {}, defaultProfiles: [], fullSuffix: DEFAULT_FULL_SUFFIX });
  });

  test.each([
    [{}, /exports no walks/],
    [{ walks: [] }, /declares no walks/],
    [{ walks: [{ name: 'a b', steps: [{ goto: '/' }] }] }, /walks\[0\]\.name/],
    [{ walks: [{ name: 'a', steps: [{ goto: '/' }] }, { name: 'a', steps: [{ goto: '/' }] }] }, /declared twice/],
    [{ walks: [{ name: 'a', steps: [] }] }, /non-empty list of steps/],
    [{ walks: [{ name: 'a', perProfile: true, steps: [{ goto: '/' }] }] }, /perProfile needs answer profiles/],
    [{ walks: [{ name: 'a', steps: [{ goto: 'x' }] }] }, /starting with "\/"/],
    [{ walks: [{ name: 'a', steps: [{ teleport: '/' }] }] }, /one of goto/],
    [{ walks: [{ name: 'a', steps: [{ shot: 'a b' }] }] }, /file-name-safe/],
    [{ walks: [{ name: 'a', steps: [{ within: 'form' }] }] }, /within needs "steps"/],
    [{ walks: [{ name: 'a', steps: [{ ifPresent: 'form', then: [{ goto: '/' }], steps: [] }] }] }, /does not take "steps"/],
    [{ profiles: { p: { label: 'P', rules: [{ heading: '(', option: 'x' }] } }, walks: [{ name: 'a', steps: [{ goto: '/' }] }] }, /rules\[0\]\.heading/],
    [{ profiles: { p: { label: 'P', rules: [], tick: -1 } }, walks: [{ name: 'a', steps: [{ goto: '/' }] }] }, /tick/],
    [{ profiles: { p: { label: 'P', rules: [] } }, defaultProfiles: ['q'], walks: [{ name: 'a', steps: [{ goto: '/' }] }] }, /no profile "q"/],
  ])('refuses %j', (def, message) => {
    expect(checkDefinitions(def).errors.join('\n')).toMatch(message);
  });

  test('targets: a selector, or exactly one way of naming an element', () => {
    expect(targetProblems('form.x', 't')).toEqual([]);
    expect(targetProblems({ role: 'button', name: 'Send' }, 't')).toEqual([]);
    expect(targetProblems({ role: 'button', nameRe: '^(A|B)$' }, 't')).toEqual([]);
    expect(targetProblems({ self: true }, 't')).toEqual([]);
    expect(targetProblems({ role: 'button', label: 'x' }, 't')[0]).toMatch(/exactly one/);
    expect(targetProblems({ text: 'x', name: 'y' }, 't')[0]).toMatch(/go with role/);
    expect(targetProblems({ role: 'button', nameRe: '(' }, 't')[0]).toMatch(/does not compile/);
    expect(targetProblems({ selector: 'a', nth: -1 }, 't')[0]).toMatch(/nth/);
  });

  test('a wizard names its screens, and back names one of them', () => {
    const wizard = (w) => stepProblems({ wizard: { heading: 'h', done: '.d', screens: [{ type: 'choice', when: '.c', options: '.c' }], ...w } }, 's');
    expect(wizard({})).toEqual([]);
    expect(wizard({ screens: [{ type: 'radio', when: '.c' }] })[0]).toMatch(/type is one of/);
    expect(wizard({ back: { after: 'ticks', button: 'b', forward: 'f' } })[0]).toMatch(/names no screen/);
  });
});

describe('selectRun', () => {
  const def = checkDefinitions({
    profiles: { a: { label: 'A', rules: [] }, b: { label: 'B', rules: [] } },
    defaultProfiles: ['a'],
    walks: [{ name: 'x', steps: [{ goto: '/' }] }, { name: 'y', steps: [{ goto: '/' }] }],
  }).def;

  test('every walk and the default profiles, or the ones named', () => {
    expect(selectRun(def).walks.map((w) => w.name)).toEqual(['x', 'y']);
    expect(selectRun(def).runs).toEqual([{ name: 'a', label: 'A', rules: [] }]);
    expect(selectRun(def, { walks: ['y'], profiles: ['b', 'a'] })).toMatchObject({ walks: [{ name: 'y' }], runs: [{ name: 'b' }, { name: 'a' }] });
  });

  test('refuses a walk or a profile the module does not declare', () => {
    expect(selectRun(def, { walks: ['z'] }).error).toMatch(/unknown walk z \(known: x, y\)/);
    expect(selectRun(def, { profiles: ['c'] }).error).toMatch(/unknown profile c/);
  });
});

describe('buildWalkCode', () => {
  test('is JavaScript that parses, with the settings, the dev chrome CSS and the engine baked in', async () => {
    const { def } = checkDefinitions(await import(pathToFileURL(FIXTURE_WALKS).href));
    const { walks, runs } = selectRun(def);
    const code = buildWalkCode({ base: 'http://localhost:5302', outDir: '/w', viewports: ['1366x768', '390x844'], walks, runs, send: true, hideCss: 'astro-dev-toolbar{display:none!important}' });
    expect(code.startsWith('async page => {')).toBe(true);
    expect(() => new Function(`return (${code})`)).not.toThrow();
    expect(code).toContain('"base":"http://localhost:5302"');
    expect(code).toContain('"name":"solo"');
    expect(code).toContain('"hideCss":"astro-dev-toolbar{display:none!important}"');
    expect(code).toContain('const runWalks = async function runWalks(');
  });
});

// ---------------------------------------------------------------------------
// The engine, run as inlined, on a scripted fake page.

/**
 * A fake page over a tiny scripted world: an element is a key (a selector, or
 * `role:<role>:<name>` for an accessible name) with count/text/click/visible,
 * resolved relative to its parent's key inside within/forEach.
 */
function fakeWorld() {
  const w = { screen: 0, url: 'about:blank', log: [], shots: [], styles: [], media: [], ticks: { 1: [], 2: [] } };
  const SCREENS = [
    { heading: 'How many clients?', count: '1 of 3' },
    { heading: 'What do you bill for?', count: '2 of 3', rows: ['Rates', 'Minimums', 'Rush'] },
    { heading: 'What do you send?', count: '3 of 3', rows: ['Count', 'File name'] },
  ];
  const onTicks = () => w.screen === 1 || w.screen === 2;
  w.els = {
    '.q': { count: () => (w.screen < 3 ? 1 : 0), text: () => SCREENS[w.screen].heading },
    '.p': { count: () => (w.screen < 3 ? 1 : 0), text: () => SCREENS[w.screen].count },
    '.done': { count: () => (w.screen === 3 ? 1 : 0) },
    '.verdict': { count: () => (w.screen === 3 ? 1 : 0), text: () => 'About 2 hours a month' },
    'button.choice': {
      count: () => (w.screen === 0 ? 3 : 0),
      text: (i) => ['1 to 5', '6 to 20', 'More than 20'][i],
      click: (i) => {
        w.clients = i;
        w.screen = 1;
      },
    },
    '[aria-pressed]': { count: () => (onTicks() ? SCREENS[w.screen].rows.length : 0), text: (i) => SCREENS[w.screen].rows[i], click: (i) => w.ticks[w.screen].push(i) },
    'role:button:^(Continue|None)$': {
      count: () => (onTicks() ? 1 : 0),
      click: () => {
        w.screen += 1;
        if (w.screen === 3) w.url = 'http://h/estimate/?r=1';
      },
    },
    'role:button:Back': { count: () => (onTicks() ? 1 : 0), click: () => (w.screen -= 1) },
    'form.send': { count: () => (w.screen === 3 ? 1 : 0) },
    'form.send >> button[type=submit]': { count: () => 1, click: () => w.log.push('submit') },
    'header details': { count: () => 2, visible: (i) => i === 1 },
    'header details >> summary': { count: () => 1, text: (i, at) => (at === 1 ? 'Help' : 'Product') },
    'footer form': { count: () => 0 },
  };
  const lookup = (key) => w.els[key] || { count: () => 0 };
  const roleKey = (role, o) => `role:${role}:${o && o.name instanceof RegExp ? o.name.source : (o?.name ?? '')}`;
  const loc = (key, idx = null, parentIdx = null) => {
    const el = () => lookup(key);
    const at = idx ?? 0;
    const child = (k) => loc(`${key} >> ${k}`, null, at);
    return {
      count: async () => (idx === null ? el().count() : at < el().count() ? 1 : 0),
      nth: (i) => loc(key, i, parentIdx),
      first: () => loc(key, 0, parentIdx),
      click: async () => {
        w.log.push(`click ${key}#${at}`);
        el().click?.(at);
      },
      hover: async () => w.log.push(`hover ${key}`),
      check: async () => w.log.push(`check ${key}`),
      fill: async (v) => w.log.push(`fill ${key} ${v}`),
      innerText: async () => el().text(at, parentIdx),
      allInnerTexts: async () => Array.from({ length: el().count() }, (_, i) => el().text(i, parentIdx)),
      waitFor: async () => {
        if (!el().count()) throw new Error(`timeout waiting for ${key}`);
      },
      isVisible: async () => (el().visible ? el().visible(at) : true),
      scrollIntoViewIfNeeded: async () => {},
      evaluateAll: async () => w.log.push(`open ${key}`),
      locator: (sel) => child(sel),
      getByRole: (role, o) => child(roleKey(role, o)),
      getByText: (t) => child(`text:${t}`),
      getByLabel: (t) => child(`label:${t}`),
      getByPlaceholder: (t) => child(`placeholder:${t}`),
    };
  };
  const page = (label = 'main') => ({
    setViewportSize: async (vp) => w.log.push(`viewport ${vp.width}`),
    goto: async (url) => {
      w.url = url;
      if (url.endsWith('/estimate/')) w.screen = 0;
      w.log.push(`${label} goto ${url}`);
    },
    reload: async () => w.log.push(`${label} reload`),
    addStyleTag: async ({ content }) => w.styles.push(content),
    waitForTimeout: async () => {},
    screenshot: async ({ path, fullPage }) => w.shots.push(`${label}:${path.split('/').pop()}${fullPage ? ' (full)' : ''}`),
    url: () => w.url,
    emulateMedia: async ({ media }) => w.media.push(media),
    keyboard: { press: async (k) => w.log.push(`press ${k}`) },
    context: () => ({ browser: () => ({ newContext: async () => ({ newPage: async () => page('fresh'), close: async () => w.log.push('fresh closed') }) }) }),
    locator: (sel) => loc(sel),
    getByRole: (role, o) => loc(roleKey(role, o)),
    getByText: (t) => loc(`text:${t}`),
    getByLabel: (t) => loc(`label:${t}`),
    getByPlaceholder: (t) => loc(`placeholder:${t}`),
  });
  return { w, page: page() };
}

const WALKS = {
  profiles: {
    many: { label: 'many clients, all ticked', rules: [{ heading: 'clients', option: 'more than' }], tick: 'all' },
    none: { label: 'first answer, nothing ticked', rules: [], tick: 0 },
  },
  walks: [
    {
      name: 'est',
      perProfile: true,
      steps: [
        { goto: '/estimate/' },
        {
          wizard: {
            heading: '.q',
            count: '.p',
            done: '.done',
            screens: [
              { type: 'choice', when: 'button.choice', options: 'button.choice', shot: { state: 'choice', what: 'Q: {heading}', full: true } },
              {
                type: 'ticks',
                when: '[aria-pressed]',
                rows: '[aria-pressed]',
                next: { role: 'button', nameRe: '^(Continue|None)$' },
                shot: { state: 'ticks', what: 'T: {heading}' },
                ticked: { state: 'ticked', what: 'Ticked {n}' },
              },
            ],
            back: { after: 'ticks', from: 1, button: { role: 'button', name: 'Back' }, forward: { role: 'button', nameRe: '^(Continue|None)$' }, shot: { state: 'back', what: 'Back: {previous}' } },
          },
        },
        { shot: { state: 'result', what: 'R: {text}', textOf: '.verdict', full: true } },
        { open: 'details.fold' },
        { noteUrl: 'result link' },
        { reload: true },
        { waitFor: { selector: '.missing', orNote: '{run} reloaded · no result' } },
        { fresh: [{ shot: { state: 'forwarded', what: 'F' } }] },
        { media: 'print', steps: [{ shot: { state: 'print', what: 'P (full page)', full: 'only' } }] },
        {
          within: 'form.send',
          prefix: 'send',
          steps: [{ shot: 'empty' }, { sends: [{ click: 'button[type=submit]' }, { shot: 'sent' }] }, { unjudged: { state: 'sent', why: 'production only' } }],
        },
      ],
    },
    {
      name: 'nav',
      steps: [
        { goto: '/' },
        { shot: 'closed' },
        { forEach: 'header details', visibleOnly: true, label: 'summary', steps: [{ click: 'summary' }, { shot: { state: 'open', what: 'Menu {label}' } }] },
        { step: [{ shot: 'a' }, { shot: 'b' }] },
        { ifPresent: 'footer form', then: [{ shot: 'x' }], else: [{ note: 'nav · no footer form' }] },
      ],
    },
  ],
};

async function walk({ profiles = ['many', 'none'], send = true, hideCss = 'dev{display:none}' } = {}) {
  const { def } = checkDefinitions(WALKS);
  const { walks, runs } = selectRun(def, { profiles });
  const code = buildWalkCode({ base: 'http://h', outDir: '/w', viewports: ['1366x768'], walks, runs, send, hideCss });
  const fake = fakeWorld();
  const out = JSON.parse(await (0, eval)(`(${code})`)(fake.page));
  return { out, ...fake };
}

describe('the walk engine, as inlined', () => {
  test('walks the wizard by the profile, numbers each screen once, and goes back once', async () => {
    const { out, w } = await walk({ profiles: ['many'] });
    expect(out.error).toBeUndefined();
    expect(w.clients).toBe(2);
    expect(w.ticks[1]).toEqual([0, 1, 2]);
    expect(w.shots.slice(0, 9)).toEqual([
      'main:est-many-01-choice-1366.png',
      'main:est-many-01-choice-1366-full.png (full)',
      'main:est-many-02-ticks-1366.png',
      'main:est-many-02-ticked-1366.png',
      'main:est-many-02-back-1366.png',
      'main:est-many-03-ticks-1366.png',
      'main:est-many-03-ticked-1366.png',
      'main:est-many-04-result-1366.png',
      'main:est-many-04-result-1366-full.png (full)',
    ]);
    const what = Object.fromEntries(out.files.map((f) => [f.file.split('/').pop(), f.what]));
    expect(what['est-many-01-choice-1366.png']).toBe('Q: How many clients? (1 of 3)');
    expect(what['est-many-01-choice-1366-full.png']).toBe('Q: How many clients? (1 of 3) (full page)');
    expect(what['est-many-02-ticked-1366.png']).toBe('Ticked 3');
    expect(what['est-many-02-back-1366.png']).toBe('Back: What do you bill for? (2 of 3)');
    expect(what['est-many-04-result-1366.png']).toBe('R: About 2 hours a month');
  });

  test('after the wizard: open, the result link, reload, a fresh browser, print, and a form under its own prefix', async () => {
    const { out, w } = await walk({ profiles: ['many'] });
    expect(w.log).toContain('open details.fold');
    expect(w.log).toContain('main reload');
    expect(w.log).toContain('fresh goto http://h/estimate/?r=1');
    expect(w.log).toContain('fresh closed');
    expect(w.media).toEqual(['print', null]);
    expect(w.shots).toContain('fresh:est-many-05-forwarded-1366.png');
    expect(w.shots).toContain('main:est-many-06-print-1366-full.png (full)');
    expect(w.shots).toContain('main:send-many-01-empty-1366.png');
    expect(w.shots).toContain('main:send-many-02-sent-1366.png');
    expect(w.log).toContain('click form.send >> button[type=submit]#0');
    expect(out.notes).toEqual(['many result link · http://h/estimate/?r=1', 'many reloaded · no result', 'unjudged · many · sent · production only', 'nav · no footer form']);
    const print = out.files.find((f) => f.file.endsWith('est-many-06-print-1366-full.png'));
    expect(print.what).toBe('P (full page)');
  });

  test('the dev chrome CSS and instant scrolling go on after every load, the fresh browser too', async () => {
    const { w } = await walk({ profiles: ['many'] });
    expect(w.styles.filter((s) => s === 'dev{display:none}').length).toBe(4);
    expect(w.styles.filter((s) => s.includes('scroll-behavior:auto')).length).toBe(4);
    const { w: bare } = await walk({ profiles: ['many'], hideCss: '' });
    expect(bare.styles.every((s) => s.includes('scroll-behavior'))).toBe(true);
  });

  test('without --no-send a sends block runs; with it, it is skipped', async () => {
    const { w } = await walk({ profiles: ['many'], send: false });
    expect(w.shots).not.toContain('main:send-many-02-sent-1366.png');
    expect(w.log).not.toContain('click form.send >> button[type=submit]#0');
  });

  test('a profile with no rule takes the first option and ticks nothing; the back pair still runs', async () => {
    const { w, out } = await walk({ profiles: ['none'] });
    expect(out.error).toBeUndefined();
    expect(w.clients).toBe(0);
    expect(w.ticks[1]).toEqual([]);
    expect(w.shots).not.toContain('main:est-none-02-ticked-1366.png');
    expect(w.shots).toContain('main:est-none-02-back-1366.png');
  });

  test('forEach skips a hidden match and labels the rest; a step group shares one number', async () => {
    const { w, out } = await walk({ profiles: ['none'] });
    const nav = w.shots.filter((s) => s.startsWith('main:nav-'));
    expect(nav).toEqual(['main:nav-01-closed-1366.png', 'main:nav-02-open-1366.png', 'main:nav-03-a-1366.png', 'main:nav-03-b-1366.png']);
    expect(out.files.find((f) => f.file.endsWith('nav-02-open-1366.png')).what).toBe('Menu Help');
    expect(w.log).toContain('click header details >> summary#0');
  });

  test('every profile runs a perProfile walk; a plain walk runs once', async () => {
    const { w } = await walk();
    expect(w.shots.filter((s) => s.includes('-closed-')).length).toBe(1);
    expect(w.shots.some((s) => s.includes('est-many-01'))).toBe(true);
    expect(w.shots.some((s) => s.includes('est-none-01'))).toBe(true);
  });

  test('a screen it does not recognise stops the walk, keeping the files before it and naming the place', async () => {
    const def = structuredClone(WALKS);
    def.walks[0].steps[1].wizard.screens = def.walks[0].steps[1].wizard.screens.slice(0, 1);
    delete def.walks[0].steps[1].wizard.back;
    const { walks, runs } = selectRun(checkDefinitions(def).def, { profiles: ['many'] });
    const code = buildWalkCode({ base: 'http://h', outDir: '/w', viewports: ['1366x768'], walks, runs, send: true });
    const fake = fakeWorld();
    const out = JSON.parse(await (0, eval)(`(${code})`)(fake.page));
    expect(out.error).toBe('est (many) at 1366 · wizard: est: unknown screen „What do you bill for? (2 of 3)"');
    expect(out.files.map((f) => f.file)).toEqual(['/w/est-many-01-choice-1366.png', '/w/est-many-01-choice-1366-full.png']);
  });
});

describe('reading the result back', () => {
  test('reads the returned string under „### Result"', () => {
    const value = JSON.stringify({ files: [{ file: '/w/a.png', what: 'Question: How many clients?' }], notes: ['n'] });
    const stdout = `### Result\n${JSON.stringify(value)}\n### Ran Playwright code\n…`;
    expect(parseWalkResult(stdout)).toEqual({ files: [{ file: '/w/a.png', what: 'Question: How many clients?' }], notes: ['n'], error: null });
  });

  test('carries the walk error with the files before it', () => {
    const value = JSON.stringify({ files: [{ file: '/w/a.png', what: 'x' }], error: 'estimate: unknown screen „X"' });
    expect(parseWalkResult(`### Result\n${JSON.stringify(value)}`).error).toMatch(/unknown screen/);
  });

  test('no result and a thrown error read as such', () => {
    expect(parseWalkResult('### Error\nError: boom')).toBeNull();
    expect(parseWalkError('### Error\nError: boom')).toBe('Error: boom');
    expect(parseWalkError('### Result\n"{}"')).toBeNull();
  });
});

describe('the CLI against the fixture project', () => {
  test('no setting names a walks module: without --definitions there is nothing to walk', () => {
    const repo = makeRepo({ fixture: true });
    const r = spawnSync(process.execPath, [BIN, 'site-walks', '--base', 'http://localhost:1', '--out', join(repo, 'walks')], { cwd: repo, encoding: 'utf8' });
    expect(r.status).toBe(1);
    expect(r.stderr).toMatch(/no walks to run: pass --definitions <module>/);
    expect(r.stderr).toMatch(/captured at rest .* and named unwalked/);
  });
});
