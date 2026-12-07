import { spawnSync } from 'node:child_process';
import { join } from 'node:path';

import { afterAll, describe, expect, test } from 'vitest';

import cs from '../../lib/languages/cs.mjs';
import en from '../../lib/languages/en.mjs';
import { BIN, cleanup, makeRepo } from '../../tests/helpers.mjs';
import {
  buildWalkCode,
  chooseAdvance,
  chooseToggle,
  classifyScreen,
  DEFAULT_PAGES,
  DEFAULT_VIEWPORTS,
  describeShot,
  ENGINE_HELPERS,
  fieldValue,
  isBackControl,
  isSendControl,
  manifestLines,
  matchesWords,
  MAX_DISCLOSURES,
  normaliseLabel,
  parseArgs,
  parseWalkError,
  parseWalkResult,
  planFields,
  planParts,
  runSiteWalks,
  walkerWords,
  walkFileName,
} from './siteWalksLib.mjs';

afterAll(cleanup);

const WORDS = walkerWords(en, [cs, en]);

describe('parseArgs', () => {
  test("defaults: the index page, the viewports, a session of this process's own", () => {
    const o = parseArgs(['--base', 'http://localhost:47311/', '--out', '/tmp/w']);
    expect(o.base).toBe('http://localhost:47311');
    expect(o.pages).toEqual(DEFAULT_PAGES);
    expect(o.viewports).toEqual(DEFAULT_VIEWPORTS);
    expect(o.session).toBe(`site-walks-${process.pid}`);
  });

  test("takes the sample's pages, and the surface's viewports as the default", () => {
    const o = parseArgs(['--base', 'http://h:1', '--out', '/w', '--pages', '/,/estimate/', '--viewports', '390x844']);
    expect(o).toMatchObject({ pages: ['/', '/estimate/'], viewports: ['390x844'] });
    expect(parseArgs(['--base', 'http://h:1', '--out', '/w'], { viewports: ['1440x900'] }).viewports).toEqual(['1440x900']);
  });

  test('refuses what it cannot walk, and the removed definitions flags', () => {
    expect(parseArgs(['--out', '/w']).error).toMatch(/--base/);
    expect(parseArgs(['--base', 'localhost:47311', '--out', '/w']).error).toMatch(/http/);
    expect(parseArgs(['--base', 'http://h', '--out', '/w', '--viewports', 'wide']).error).toMatch(/bad viewport/);
    expect(parseArgs(['--base', 'http://h']).error).toMatch(/--out/);
    expect(parseArgs(['--base', 'http://h', '--out', '/w', '--pages', 'estimate']).error).toMatch(/starts with "\/"/);
    expect(parseArgs(['--base', 'http://h', '--out', '/w', '--pages']).error).toMatch(/needs a value/);
    for (const flag of ['--definitions', '--walks', '--profiles', '--no-send', '--list']) {
      expect(parseArgs(['--base', 'http://h', '--out', '/w', flag, 'x']).error).toMatch(/unknown argument/);
    }
  });
});

describe('the words the walker goes by', () => {
  test("the surface's preset with English send and back words added; every preset's without a surface", () => {
    const czech = walkerWords(cs, [cs, en]);
    expect(czech.fill).toEqual(cs.fillValues);
    expect(czech.send).toEqual(expect.arrayContaining([...cs.sendWords, 'send', 'submit']));
    expect(czech.back).toEqual(expect.arrayContaining(['back']));
    const none = walkerWords(null, [cs, en]);
    expect(none.send).toEqual(expect.arrayContaining([...cs.sendWords, ...en.sendWords]));
    expect(none.fill).toEqual(en.fillValues);
    expect(WORDS.send).toEqual(en.sendWords);
  });

  test('a label matches a word at the start of one of its words, case, accents and punctuation ignored', () => {
    expect(normaliseLabel('  Sign-up!  ')).toBe('sign up');
    expect(matchesWords('Sign-up now', WORDS.send)).toBe(true);
    expect(matchesWords('Send the estimate', WORDS.send)).toBe(true);
    expect(matchesWords('Booking a call', WORDS.send)).toBe(true);
    expect(matchesWords('Show my estimate', WORDS.send)).toBe(false);
    expect(matchesWords('Continue', WORDS.send)).toBe(false);
    expect(matchesWords('Resend', WORDS.send)).toBe(false);
  });
});

/** A control as the scope collector describes it. */
const ctl = (c, label, extra = {}) => ({ c, label, tag: 'button', type: 'button', role: '', pressed: null, expanded: null, cls: '', parent: 0, form: null, formAction: false, formMethod: false, visible: true, disabled: false, ...extra });

describe('what would send', () => {
  test('the submit of a form with an action or a method, whatever its label', () => {
    expect(isSendControl(ctl(0, 'Go', { type: 'submit', form: 1, formAction: true }), WORDS)).toBe(true);
    expect(isSendControl(ctl(0, 'Go', { type: '', form: 1, formMethod: true }), WORDS)).toBe(true);
    expect(isSendControl(ctl(0, 'Go', { type: 'submit', form: 1 }), WORDS)).toBe(false);
    expect(isSendControl(ctl(0, 'Go', { type: 'button', form: 1, formAction: true }), WORDS)).toBe(false);
  });

  test('a button with a send word; never a toggle, whose label is an answer', () => {
    expect(isSendControl(ctl(0, 'Sign up'), WORDS)).toBe(true);
    expect(isSendControl(ctl(0, 'Pay now'), WORDS)).toBe(true);
    expect(isSendControl(ctl(0, 'Create invoice'), WORDS)).toBe(true);
    expect(isSendControl(ctl(0, 'A purchase order number', { pressed: 'false' }), WORDS)).toBe(false);
    expect(isSendControl(ctl(0, 'Order', { role: 'tab' }), WORDS)).toBe(false);
  });

  test('a back button by its word or its arrow', () => {
    expect(isBackControl(ctl(0, '← Back'), WORDS)).toBe(true);
    expect(isBackControl(ctl(0, '‹'), WORDS)).toBe(true);
    expect(isBackControl(ctl(0, 'Previous step'), WORDS)).toBe(true);
    expect(isBackControl(ctl(0, 'Continue'), WORDS)).toBe(false);
  });
});

describe('a screen: its choices, toggles and the way forward', () => {
  const choiceScreen = [0, 1, 2].map((i) => ctl(i, ['1 to 5 clients', '6 to 20 clients', 'More than 20 clients'][i], { cls: 'estimate__choice' }));
  const tickScreen = [
    ...['Per-word rates', 'Minimum fees', 'Rush surcharges', 'Hourly proofreading'].map((l, i) => ctl(i, l, { pressed: 'false', parent: 1 })),
    ctl(4, '← Back', { cls: 'estimate__back', parent: 2 }),
    ctl(5, 'Continue', { cls: 'button estimate__next', parent: 2 }),
  ];
  const resultScreen = [ctl(0, 'Send the estimate', { cls: 'button', type: 'submit', form: 1 }), ctl(1, 'What you bill for', { tag: 'summary' })];

  test('a group of like sibling buttons is a choice; the first or the last option goes forward', () => {
    const s = classifyScreen(choiceScreen, WORDS);
    expect(s.choices.map((c) => c.c)).toEqual([0, 1, 2]);
    expect(s.primary).toBeNull();
    expect(chooseAdvance(s, 'first', WORDS)).toMatchObject({ kind: 'choice', control: { c: 0 }, options: 3 });
    expect(chooseAdvance(s, 'last', WORDS)).toMatchObject({ kind: 'choice', control: { c: 2 } });
  });

  test('toggles are ticked (the first or the last); the styled button goes forward, never back', () => {
    const s = classifyScreen(tickScreen, WORDS);
    expect(s.toggles).toHaveLength(4);
    expect(s.backs.map((c) => c.c)).toEqual([4]);
    expect(chooseToggle(s, 'first').label).toBe('Per-word rates');
    expect(chooseToggle(s, 'last').label).toBe('Hourly proofreading');
    expect(chooseAdvance(s, 'first', WORDS)).toMatchObject({ kind: 'primary', control: { label: 'Continue' }, choose: null });
  });

  test('a screen whose only way on is a send stops there; a fold is no way on', () => {
    expect(chooseAdvance(classifyScreen(resultScreen, WORDS), 'first', WORDS)).toMatchObject({ kind: 'send', control: { label: 'Send the estimate' } });
    expect(chooseAdvance(classifyScreen([ctl(0, 'More', { expanded: 'false' })], WORDS), 'first', WORDS)).toEqual({ kind: 'none' });
  });

  test('options and a primary button: the option is chosen, the primary goes forward; an option that would send is skipped', () => {
    const cards = [ctl(0, 'Monthly', { cls: 'card' }), ctl(1, 'Yearly', { cls: 'card' }), ctl(2, 'Buy it', { cls: 'card' }), ctl(3, 'Next', { cls: 'btn', parent: 1 })];
    const s = classifyScreen(cards, WORDS);
    expect(s.choices.map((c) => c.c)).toEqual([0, 1, 2]);
    expect(chooseAdvance(s, 'last', WORDS)).toMatchObject({ kind: 'primary', control: { c: 3 }, choose: { c: 1 }, options: 2 });
  });
});

describe('filling a form', () => {
  const f = (c, extra) => ({ c, tag: 'input', type: 'text', name: '', id: '', autocomplete: '', label: '', placeholder: '', min: null, max: null, maxLength: null, value: '', checked: false, disabled: false, readOnly: false, options: null, ...extra });
  const contact = [
    f(0, { name: 'name', label: 'Your name', autocomplete: 'name' }),
    f(1, { type: 'email', name: 'email', label: 'Email' }),
    f(2, { tag: 'select', type: '', name: 'topic', options: [{ label: 'Choose a topic', value: '' }, { label: 'Rates', value: 'rates' }, { label: 'Files', value: 'files' }, { label: 'Billing', value: 'billing' }] }),
    f(3, { type: 'radio', name: 'reply', label: 'By email' }),
    f(4, { type: 'radio', name: 'reply', label: 'By phone' }),
    f(5, { tag: 'textarea', type: '', name: 'message', label: 'Message' }),
    f(6, { type: 'checkbox', name: 'consent', label: 'You may keep my address' }),
  ];

  test('plausible values from the preset, by type and by what the field is called', () => {
    expect(fieldValue(f(0, { type: 'email' }), WORDS)).toBe(en.fillValues.email);
    expect(en.fillValues.email).toMatch(/@example\.com$/);
    expect(fieldValue(f(0, { label: 'Your name' }), WORDS)).toBe(en.fillValues.name);
    expect(fieldValue(f(0, { label: 'Company name' }), WORDS)).toBe(en.fillValues.company);
    expect(fieldValue(f(0, { name: 'mobile' }), WORDS)).toBe(en.fillValues.phone);
    expect(fieldValue(f(0, { tag: 'textarea', type: '' }), WORDS)).toBe(en.fillValues.sentence);
    expect(fieldValue(f(0, { type: 'number', min: '50' }), WORDS)).toBe('50');
    expect(fieldValue(f(0, { maxLength: 4 }), WORDS)).toBe(en.fillValues.text.slice(0, 4));
    expect(fieldValue(f(0, { type: 'password' }), WORDS)).toBeNull();
    expect(fieldValue(f(0, { value: 'kept' }), WORDS)).toBeNull();
  });

  test('the first walk takes the first options, the last the last; a lone checkbox (consent) is ticked in both', () => {
    const first = planFields(contact, 'first', WORDS);
    expect(first.varied).toBe(true);
    expect(first.actions).toEqual([
      { c: 0, do: 'fill', value: en.fillValues.name, label: 'Your name' },
      { c: 1, do: 'fill', value: en.fillValues.email, label: 'Email' },
      { c: 2, do: 'select', index: 1, label: 'Rates' },
      { c: 5, do: 'fill', value: en.fillValues.sentence, label: 'Message' },
      { c: 3, do: 'check', kind: 'radio', label: 'By email' },
      { c: 6, do: 'check', kind: 'checkbox', label: 'You may keep my address' },
    ]);
    const last = planFields(contact, 'last', WORDS);
    expect(last.actions.find((a) => a.c === 2)).toMatchObject({ index: 3, label: 'Billing' });
    expect(last.actions.some((a) => a.c === 4)).toBe(true);
    expect(last.actions.some((a) => a.c === 6)).toBe(true);
  });

  test('a signup with one field and a consent has nothing to choose between', () => {
    const signup = [f(0, { type: 'email' }), f(1, { type: 'checkbox', name: 'consent' })];
    expect(planFields(signup, 'first', WORDS).varied).toBe(false);
  });
});

describe('the parts of a page', () => {
  const snap = {
    forms: [{ f: 0, hasAction: false, hasMethod: false, label: 'Monthly notes', visible: true, chrome: false }],
    controls: [
      ctl(0, 'Product', { tag: 'summary', chrome: true, scope: 0 }),
      ctl(1, 'Sign up', { type: 'submit', form: 0, scope: 1 }),
      ctl(2, '1 to 5', { scope: 2, cls: 'choice' }),
      ctl(3, '6 to 20', { scope: 2, cls: 'choice' }),
      ctl(4, 'Open the menu', { expanded: 'false', chrome: true, scope: 0 }),
      ctl(5, 'Hidden', { scope: 3, visible: false }),
    ],
    scopes: [
      { s: 0, tag: 'body', label: '', chrome: true, outer: false },
      { s: 1, tag: 'form', label: '', chrome: false, outer: false },
      { s: 2, tag: 'astro-island', label: 'Estimate your invoicing time', chrome: false, outer: true },
      { s: 3, tag: 'section', label: 'Later', chrome: false, outer: false },
    ],
    menus: [{ m: 0, label: 'Product', kind: 'details', visible: true }, { m: 1, label: 'Help', kind: 'details', visible: false }],
    disclosures: [{ d: 0, label: 'Which files?', kind: 'details', visible: true, inPart: false }, { d: 1, label: 'Inside a form', kind: 'details', visible: true, inPart: true }],
  };

  test('forms, then flows (outside the header and forms), then header menus, then disclosures', () => {
    const { parts, capped } = planParts(snap);
    expect(capped).toBe(false);
    expect(parts.map((p) => [p.key, p.visible, p.sel])).toEqual([
      ['form1', true, '[data-dh-f="0"]'],
      ['flow1', true, '[data-dh-s="2"]'],
      ['flow2', false, '[data-dh-s="3"]'],
      ['menu1', true, '[data-dh-m="0"]'],
      ['menu2', false, '[data-dh-m="1"]'],
      ['disclosure1', true, '[data-dh-d="0"]'],
    ]);
    expect(parts[1]).toMatchObject({ label: 'Estimate your invoicing time', outer: '[data-dh-o="2"]' });
  });

  test("a control of the page's first form is in a form: no flow of its own beside the form", () => {
    const formFirst = {
      forms: [{ f: 0, hasAction: false, hasMethod: false, label: 'New invoice', visible: true, chrome: false }],
      controls: [ctl(0, 'Continue', { form: 0, scope: 1 }), ctl(1, 'Add a line', { form: 0, scope: 2 })],
      scopes: [
        { s: 1, tag: 'section', label: 'Who is it for?', chrome: false, outer: false },
        { s: 2, tag: 'section', label: 'What did you deliver?', chrome: false, outer: false },
      ],
      menus: [],
      disclosures: [],
    };
    expect(planParts(formFirst).parts.map((p) => p.key)).toEqual(['form1']);
  });

  test('a form hidden behind a tab not selected names its tab, and is walked with the tab selected', () => {
    const tabbed = {
      forms: [
        { f: 0, hasAction: false, hasMethod: false, label: 'Profile', visible: true, tab: null, chrome: false },
        { f: 1, hasAction: false, hasMethod: false, label: 'Invoices', visible: false, tab: 'Invoices', chrome: false },
      ],
      controls: [],
      scopes: [],
      menus: [],
      disclosures: [],
    };
    expect(planParts(tabbed).parts.map((p) => [p.key, p.visible, p.tab])).toEqual([
      ['form1', true, null],
      ['form2', false, 'Invoices'],
    ]);
  });

  test(`at most ${MAX_DISCLOSURES} disclosures a page`, () => {
    const many = { ...snap, disclosures: Array.from({ length: MAX_DISCLOSURES + 3 }, (_, d) => ({ d, label: `Q${d}`, kind: 'details', visible: true, inPart: false })) };
    const { parts, capped } = planParts(many);
    expect(parts.filter((p) => p.kind === 'disclosure')).toHaveLength(MAX_DISCLOSURES);
    expect(capped).toBe(true);
  });
});

describe('names, descriptions and the manifest', () => {
  const part = { kind: 'flow', n: 1, label: 'Estimate your invoicing time' };

  test('a file names page, part, walk, screen, state and width', () => {
    expect(walkFileName({ page: 'estimate', part: 'flow1', pass: 'first', screen: 2, state: 'filled', width: 1366 })).toBe('estimate-flow1-first-02-filled-1366.png');
    expect(walkFileName({ page: 'home', part: 'menu1', state: 'open', width: 390 })).toBe('home-menu1-open-390.png');
    expect(walkFileName({ page: 'estimate', part: 'flow1', pass: 'last', screen: 4, state: 'open', width: 390, whole: true })).toBe('estimate-flow1-last-04-open-390-whole.png');
  });

  test('what a capture shows, in one line', () => {
    expect(describeShot({ path: '/estimate/', part, pass: 'first', screen: 2, state: 'filled', heading: 'What do you bill for?', detail: 'ticked „Per-word rates"' })).toBe(
      '/estimate/ · flow 1 „Estimate your invoicing time" · first options · screen 2 „What do you bill for?" · filled · ticked „Per-word rates"',
    );
    expect(describeShot({ path: '/', part: { kind: 'menu', n: 1, label: 'Product' }, state: 'opened' })).toBe('/ · menu 1 „Product" · open');
  });

  test('one line per outcome, its widths gathered, page by page', () => {
    const menu = { kind: 'menu', n: 1, label: 'Product' };
    const lines = manifestLines([
      { path: '/estimate/', part, pass: 'first', width: 1366, status: 'walked', screens: 4 },
      { path: '/estimate/', part, pass: 'first', width: 1366, status: 'not walked', reason: 'sent', detail: '„Send the estimate" would send' },
      { path: '/', part: menu, width: 1366, status: 'opened' },
      { path: '/estimate/', part, pass: 'first', width: 390, status: 'walked', screens: 4 },
      { path: '/estimate/', part, pass: 'first', width: 390, status: 'not walked', reason: 'sent', detail: '„Send the estimate" would send' },
      { path: '/', part: menu, width: 390, status: 'not walked', reason: 'hidden' },
      { path: '/', part: { kind: 'form', n: 1, label: '' }, pass: 'first', onePass: true, width: 390, status: 'walked', screens: 1 },
    ]);
    expect(lines).toEqual([
      'walked · /estimate/ · flow 1 „Estimate your invoicing time" · first options · 4 screens · at 1366, 390',
      'not walked · /estimate/ · flow 1 „Estimate your invoicing time" · first options · sent state not walked („Send the estimate" would send) · at 1366, 390',
      'opened · / · menu 1 „Product" · at 1366',
      'not walked · / · menu 1 „Product" · hidden at this width · at 390',
      'walked · / · form 1 · first options (nothing to choose between: one walk) · 1 screen · at 390',
    ]);
  });
});

describe('buildWalkCode', () => {
  test('is JavaScript that parses, with the pages, the words, the dev chrome CSS, the deciders and the collectors baked in', () => {
    const code = buildWalkCode({ base: 'http://localhost:47311', outDir: '/w', pages: ['/', '/estimate/'], viewports: ['1366x768', '390x844'], words: WORDS, hideCss: 'astro-dev-toolbar{display:none!important}' });
    expect(code.startsWith('async page => {')).toBe(true);
    expect(() => new Function(`return (${code})`)).not.toThrow();
    expect(code).toContain('"base":"http://localhost:47311"');
    expect(code).toContain('"pages":["/","/estimate/"]');
    expect(code).toContain('"hideCss":"astro-dev-toolbar{display:none!important}"');
    expect(code).toContain('"jane.doe@example.com"');
    expect(code).toContain('const runSiteWalks = async function runSiteWalks(');
    expect(code).toContain('const classifyScreen = function classifyScreen(');
    expect(code).toContain('collectPage: "(function collectPage()');
    for (const fn of ['collectScope', 'frameScope', 'pageBox', 'openFolds', 'fingerprintOf']) expect(code).toContain(`${fn}: "(function ${fn}(`);
  });

  test("each collector's expression parses on its own", () => {
    const code = buildWalkCode({ base: 'http://h', outDir: '/w', pages: ['/'], viewports: ['390x844'], words: WORDS });
    const src = /const SRC = \{([\s\S]*?)\n {2}\};/.exec(code)[1];
    for (const m of src.matchAll(/^\s*(\w+): ("(?:[^"\\]|\\.)*"),$/gm)) {
      expect(() => new Function(`return ${JSON.parse(m[2])}`), m[1]).not.toThrow();
    }
  });
});

// ---------------------------------------------------------------------------
// The engine on a scripted fake page: the fixture site's four cases — a
// three-step flow with choices, a contact form with an action, a newsletter
// signup, a header menu — and a press that leaves the page, one that changes
// nothing.

function fakeSite() {
  const w = { path: null, state: 0, mark: null, clicks: [], filled: [], shots: [], styles: [], back: 0, ticks: [] };
  const choice = (i, label) => ctl(i, label, { cls: 'estimate__choice' });
  const estimate = () => {
    if (w.state === 0) return { heading: 'How many clients?', controls: ['1 to 5', '6 to 20', 'More than 20'].map((l, i) => choice(i, l)), fields: [], closedFolds: 0 };
    if (w.state === 1 || w.state === 2) {
      const rows = w.state === 1 ? ['Rates', 'Minimums', 'Rush'] : ['Count', 'A purchase order number'];
      return {
        heading: w.state === 1 ? 'What do you bill for?' : 'What do you send?',
        controls: [...rows.map((l, i) => ctl(i, l, { pressed: 'false', parent: 1 })), ctl(rows.length, '← Back', { parent: 2 }), ctl(rows.length + 1, 'Continue', { cls: 'button', parent: 2 })],
        fields: [],
        closedFolds: 0,
      };
    }
    return {
      heading: '',
      controls: [ctl(0, 'Send the estimate', { type: 'submit', form: 1, cls: 'button' })],
      fields: [{ c: 1, tag: 'input', type: 'email', name: '', id: 'send-email', label: 'Email me this estimate' }, { c: 2, tag: 'input', type: 'checkbox', name: '', label: 'You may email me' }],
      closedFolds: w.foldsOpen ? 0 : 2,
    };
  };
  const PAGES = {
    '/': {
      snap: {
        forms: [{ f: 0, hasAction: false, hasMethod: false, label: 'Monthly notes', visible: true, chrome: false }],
        controls: [
          ctl(0, 'Product', { tag: 'summary', chrome: true, scope: 0 }),
          ctl(1, 'Sign up', { type: 'submit', form: 0, scope: 1 }),
          ctl(2, 'See how it works', { scope: 2 }),
          ctl(3, 'Show more', { scope: 3 }),
        ],
        scopes: [
          { s: 0, tag: 'body', label: '', chrome: true, outer: false },
          { s: 1, tag: 'form', label: '', chrome: false, outer: false },
          { s: 2, tag: 'section', label: 'How it works', chrome: false, outer: false },
          { s: 3, tag: 'aside', label: 'Footer', chrome: false, outer: false },
        ],
        menus: [{ m: 0, label: 'Product', kind: 'details', visible: true }],
        disclosures: [],
      },
      scope: (sel) => {
        if (sel === '[data-dh-f="0"]') {
          return {
            heading: '',
            controls: [ctl(0, 'Sign up', { type: 'submit', form: 1, cls: 'button' })],
            fields: [{ c: 1, tag: 'input', type: 'email', label: 'Monthly notes' }, { c: 2, tag: 'input', type: 'checkbox', name: 'consent', label: 'Send me the notes' }],
            closedFolds: 0,
          };
        }
        if (sel === '[data-dh-s="2"]') return { heading: 'How it works', controls: [ctl(0, 'See how it works', { cls: 'button' })], fields: [], closedFolds: 0 };
        return { heading: '', controls: [ctl(0, 'Show more')], fields: [], closedFolds: 0 };
      },
      click: (sel) => {
        if (sel === '[data-dh-s="2"] 0') return 'navigate';
        return null;
      },
    },
    '/estimate/': {
      snap: {
        forms: [],
        controls: [0, 1, 2].map((i) => ctl(i, ['1 to 5', '6 to 20', 'More than 20'][i], { scope: 0, cls: 'estimate__choice' })),
        scopes: [{ s: 0, tag: 'astro-island', label: 'Estimate your invoicing time', chrome: false, outer: true }],
        menus: [],
        disclosures: [],
      },
      scope: () => estimate(),
      click: (sel, c) => {
        const s = estimate();
        const hit = s.controls.find((x) => x.c === c);
        if (!hit) return null;
        if (w.state === 0) {
          w.clients = c;
          w.state = 1;
        } else if (hit.pressed !== null) w.ticks.push(`${w.state}:${hit.label}`);
        else if (hit.label === 'Continue') w.state += 1;
        else if (hit.label === 'Send the estimate') w.sent = true;
        return null;
      },
    },
    '/contact/': {
      snap: {
        forms: [{ f: 0, hasAction: true, hasMethod: true, label: 'Write to us', visible: true, chrome: false }],
        controls: [ctl(0, 'Send message', { type: 'submit', form: 0, scope: 0 })],
        scopes: [{ s: 0, tag: 'form', label: '', chrome: false, outer: false }],
        menus: [],
        disclosures: [],
      },
      scope: () => ({
        heading: '',
        controls: [ctl(0, 'Send message', { type: 'submit', form: 1, formAction: true, formMethod: true, cls: 'button' })],
        fields: [
          { c: 1, tag: 'input', type: 'text', name: 'name', label: 'Your name' },
          { c: 2, tag: 'select', type: '', name: 'topic', options: [{ label: 'Choose', value: '' }, { label: 'Rates', value: 'r' }, { label: 'Billing', value: 'b' }] },
        ],
        closedFolds: 0,
      }),
      click: (sel, c) => {
        if (c === 0) w.sent = true;
        return null;
      },
    },
  };
  let current = { sel: null };
  const fingerprint = () => `${w.path}|${w.state}|${w.ticks.length}`;
  const inPage = async (pg, name, arg) => {
    const p = PAGES[w.path];
    if (name === 'collectPage') return structuredClone(p.snap);
    if (name === 'collectScope') {
      current = arg;
      return { found: true, fingerprint: fingerprint(), ...p.scope(arg.sel) };
    }
    if (name === 'frameScope') return { found: true, tall: false };
    if (name === 'pageBox') return { x: 0, y: 0, width: 10, height: 10 };
    if (name === 'openFolds') {
      w.foldsOpen = true;
      return 2;
    }
    if (name === 'fingerprintOf') return fingerprint();
    throw new Error(`no collector ${name}`);
  };
  const locator = (sel) => {
    const m = /^\[data-dh-c="(\d+)"\]$/.exec(sel);
    const c = m ? Number(m[1]) : null;
    const api = {
      first: () => api,
      count: async () => 1,
      click: async () => {
        w.clicks.push(`${w.path} ${c === null ? sel : `${current.sel} ${c}`}`);
        if (c === null) return;
        const r = PAGES[w.path].click(`${current.sel} ${c}`, c);
        if (r === 'navigate') {
          w.before = w.path;
          w.path = '/how/';
          w.mark = null;
        }
      },
      fill: async (v) => w.filled.push(`${c}=${v}`),
      check: async () => w.filled.push(`${c}=checked`),
      selectOption: async ({ index }) => w.filled.push(`${c}=option ${index}`),
    };
    return api;
  };
  const page = {
    setViewportSize: async () => {},
    goto: async (url) => {
      w.path = url.replace('http://h', '');
      w.state = 0;
      w.foldsOpen = false;
      w.mark = null;
    },
    waitForLoadState: async () => {},
    goBack: async () => {
      w.back += 1;
      w.path = w.before;
    },
    addStyleTag: async ({ content }) => w.styles.push(content),
    waitForTimeout: async () => {},
    screenshot: async ({ path }) => w.shots.push(path.split('/').pop()),
    evaluate: async (expr) => {
      const set = /^window\.__dhMark = "(.*)"$/.exec(expr);
      if (set) {
        w.mark = set[1];
        return undefined;
      }
      if (expr === 'window.__dhMark') return w.mark;
      throw new Error(`unexpected evaluate ${expr}`);
    },
    locator,
  };
  return { w, page, inPage };
}

async function walkFake(pages, hideCss = 'dev{display:none}') {
  const fake = fakeSite();
  const C = { base: 'http://h', outDir: '/w', pages, viewports: [{ width: 1366, height: 768 }], words: WORDS, hideCss, instantCss: 'html{scroll-behavior:auto}', maxScreens: 15, maxDisclosures: MAX_DISCLOSURES, settleMs: 0, changeTries: 3 };
  const out = JSON.parse(await runSiteWalks(fake.page, C, { ...ENGINE_HELPERS, inPage: fake.inPage }));
  return { out, ...fake };
}

describe('the walk engine', () => {
  test('a three-step flow with choices, walked twice: first options, then last, each screen shot, stopping before the send', async () => {
    const { out, w } = await walkFake(['/estimate/']);
    expect(out.errors).toEqual([]);
    expect(w.shots).toEqual([
      'estimate-flow1-first-01-screen-1366.png',
      'estimate-flow1-first-02-screen-1366.png',
      'estimate-flow1-first-02-filled-1366.png',
      'estimate-flow1-first-03-screen-1366.png',
      'estimate-flow1-first-03-filled-1366.png',
      'estimate-flow1-first-04-screen-1366.png',
      'estimate-flow1-first-04-filled-1366.png',
      'estimate-flow1-first-04-open-1366.png',
      'estimate-flow1-last-01-screen-1366.png',
      'estimate-flow1-last-02-screen-1366.png',
      'estimate-flow1-last-02-filled-1366.png',
      'estimate-flow1-last-03-screen-1366.png',
      'estimate-flow1-last-03-filled-1366.png',
      'estimate-flow1-last-04-screen-1366.png',
      'estimate-flow1-last-04-filled-1366.png',
      'estimate-flow1-last-04-open-1366.png',
    ]);
    expect(w.clients).toBe(2);
    expect(w.ticks).toEqual(['1:Rates', '2:Count', '1:Rush', '2:A purchase order number']);
    expect(w.sent).toBeUndefined();
    expect(w.filled).toContain(`1=${en.fillValues.email}`);
    const lines = manifestLines(out.events);
    expect(lines).toEqual([
      'walked · /estimate/ · flow 1 „Estimate your invoicing time" · first options · 4 screens · at 1366',
      'not walked · /estimate/ · flow 1 „Estimate your invoicing time" · first options · sent state not walked („Send the estimate" would send) · at 1366',
      'walked · /estimate/ · flow 1 „Estimate your invoicing time" · last options · 4 screens · at 1366',
      'not walked · /estimate/ · flow 1 „Estimate your invoicing time" · last options · sent state not walked („Send the estimate" would send) · at 1366',
    ]);
    const what = Object.fromEntries(out.files.map((f) => [f.file.split('/').pop(), f.what]));
    expect(what['estimate-flow1-last-02-filled-1366.png']).toBe('/estimate/ · flow 1 „Estimate your invoicing time" · last options · screen 2 „What do you bill for?" · filled · ticked „Rush"');
  });

  test('a contact form with an action: filled, never submitted, its sent state named', async () => {
    const { out, w } = await walkFake(['/contact/']);
    expect(w.sent).toBeUndefined();
    expect(w.shots).toEqual(['contact-form1-first-01-empty-1366.png', 'contact-form1-first-01-filled-1366.png', 'contact-form1-last-01-empty-1366.png', 'contact-form1-last-01-filled-1366.png']);
    expect(w.filled).toEqual([`1=${en.fillValues.name}`, '2=option 1', `1=${en.fillValues.name}`, '2=option 2']);
    expect(manifestLines(out.events)).toContain('not walked · /contact/ · form 1 „Write to us" · last options · sent state not walked („Send message" would submit the form off the page) · at 1366');
  });

  test('the newsletter signup, the header menu, a link and a dead button on the index page', async () => {
    const { out, w } = await walkFake(['/']);
    expect(w.clicks.filter((c) => /Sign up/.test(c))).toEqual([]);
    expect(w.shots).toEqual([
      'home-form1-first-01-empty-1366.png',
      'home-form1-first-01-filled-1366.png',
      'home-flow1-first-01-screen-1366.png',
      'home-flow2-first-01-screen-1366.png',
      'home-menu1-open-1366.png',
    ]);
    expect(w.back).toBe(1);
    expect(manifestLines(out.events)).toEqual([
      'walked · / · form 1 „Monthly notes" · first options (nothing to choose between: one walk) · 1 screen · at 1366',
      'not walked · / · form 1 „Monthly notes" · first options (nothing to choose between: one walk) · sent state not walked („Sign up" would send) · at 1366',
      'walked · / · flow 1 „How it works" · first options (nothing to choose between: one walk) · 1 screen · at 1366',
      'not walked · / · flow 1 „How it works" · first options (nothing to choose between: one walk) · the primary button leaves the page: a link, not a flow („See how it works") · at 1366',
      'walked · / · flow 2 „Footer" · first options (nothing to choose between: one walk) · 1 screen · at 1366',
      'not walked · / · flow 2 „Footer" · first options (nothing to choose between: one walk) · no screen change after the primary button („Show more") · at 1366',
      'opened · / · menu 1 „Product" · at 1366',
    ]);
    expect(w.clicks).toContain('/ [data-dh-m="0"]');
  });

  test('the dev chrome CSS and instant scrolling go on after every load', async () => {
    const { w } = await walkFake(['/contact/']);
    expect(w.styles.filter((s) => s === 'dev{display:none}').length).toBe(3);
    expect(w.styles.filter((s) => s.includes('scroll-behavior')).length).toBe(3);
    const { w: bare } = await walkFake(['/contact/'], '');
    expect(bare.styles.every((s) => s.includes('scroll-behavior'))).toBe(true);
  });
});

describe('reading the result back', () => {
  test('reads the returned string under „### Result"', () => {
    const value = JSON.stringify({ files: [{ file: '/w/a.png', what: 'x' }], events: [{ status: 'opened' }], errors: [] });
    expect(parseWalkResult(`### Result\n${JSON.stringify(value)}\n### Ran Playwright code\n…`)).toEqual({ files: [{ file: '/w/a.png', what: 'x' }], events: [{ status: 'opened' }], errors: [] });
  });

  test('no result and a thrown error read as such', () => {
    expect(parseWalkResult('### Error\nError: boom')).toBeNull();
    expect(parseWalkError('### Error\nError: boom')).toBe('Error: boom');
    expect(parseWalkError('### Result\n"{}"')).toBeNull();
  });
});

describe('the CLI', () => {
  test('--help prints the usage; the removed definitions flags are refused', () => {
    const repo = makeRepo({ fixture: true });
    const help = spawnSync(process.execPath, [BIN, 'site-walks', '--help'], { cwd: repo, encoding: 'utf8' });
    expect(help.status).toBe(0);
    expect(help.stdout).toMatch(/design-harness site-walks --base/);
    expect(help.stdout).toMatch(/sent state not walked/);
    const old = spawnSync(process.execPath, [BIN, 'site-walks', '--base', 'http://localhost:1', '--out', join(repo, 'walks'), '--definitions', 'walks.mjs'], { cwd: repo, encoding: 'utf8' });
    expect(old.status).toBe(1);
    expect(old.stderr).toMatch(/unknown argument --definitions/);
  });
});
