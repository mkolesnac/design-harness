import { describe, expect, test } from 'vitest';

import {
  DEFAULT_VIEWPORTS,
  DEFAULT_WAIT_MS,
  buildRunCode,
  defaultRulesOff,
  failingContrast,
  flattenFindings,
  formatFindings,
  overlayName,
  parseArgs,
  parseRunResult,
  resultKey,
} from './detectOverlayLib.mjs';

describe('parseArgs', () => {
  test('base, pages and out with the defaults', () => {
    const o = parseArgs(['--base', 'http://localhost:5302/', '--pages', '/,/pricing/', '--out', '/tmp/b']);
    expect(o.base).toBe('http://localhost:5302');
    expect(o.pages).toEqual(['/', '/pricing/']);
    expect(o.viewports).toEqual(DEFAULT_VIEWPORTS);
    expect(o.out).toBe('/tmp/b');
    expect(o.session).toBe(`detect-overlay-${process.pid}`);
    expect(o.waitMs).toBe(DEFAULT_WAIT_MS);
    expect(o.rulesOff).toEqual([]);
  });

  test("the default rules off, an app surface's besides, replaced by --rules-off, and none with an empty list", () => {
    expect(defaultRulesOff('ui')).toEqual(['ai-color-palette', 'overused-font', 'monotonous-spacing']);
    expect(defaultRulesOff('site')).toEqual(['ai-color-palette']);
    expect(defaultRulesOff(undefined)).toEqual(['ai-color-palette']);
    const base = ['--base', 'http://h:1', '--pages', '/', '--out', '/o'];
    expect(parseArgs(base, { rulesOff: defaultRulesOff('ui') }).rulesOff).toEqual(['ai-color-palette', 'overused-font', 'monotonous-spacing']);
    expect(parseArgs([...base, '--rules-off', 'side-tab, straggler'], { rulesOff: defaultRulesOff('ui') }).rulesOff).toEqual(['side-tab', 'straggler']);
    expect(parseArgs([...base, '--rules-off', ''], { rulesOff: defaultRulesOff('ui') }).rulesOff).toEqual([]);
  });

  test("the surface's viewports stand in for the built-in default", () => {
    expect(parseArgs(['--base', 'http://h:1', '--pages', '/', '--out', '/o'], { viewports: ['1440x900'] }).viewports).toEqual(['1440x900']);
  });

  test('viewports, session and wait override the defaults', () => {
    const o = parseArgs([
      '--base', 'http://localhost:5302', '--pages', '/', '--out', '/tmp/b',
      '--viewports', '1920x1080', '--session', 'assess-b', '--wait', '1500',
    ]);
    expect(o.viewports).toEqual(['1920x1080']);
    expect(o.session).toBe('assess-b');
    expect(o.waitMs).toBe(1500);
  });

  test.each([
    [['--pages', '/', '--out', '/tmp/b'], /--base is required/],
    [['--base', 'localhost:5302', '--pages', '/', '--out', '/tmp/b'], /http\(s\) URL/],
    [['--base', 'http://localhost:5302', '--out', '/tmp/b'], /--pages is required/],
    [['--base', 'http://localhost:5302', '--pages', '/'], /--out is required/],
    [['--base', 'http://localhost:5302', '--pages', '/', '--out', '/tmp/b', '--viewports', 'wide'], /bad viewport wide/],
    [['--base', 'http://localhost:5302', '--pages', '/', '--out', '/tmp/b', '--wait', 'soon'], /--wait/],
    [['--base'], /--base needs a value/],
    [['--frobnicate'], /unknown argument/],
    [['--base', 'http://localhost:5205', '--pages', '/', '--out', '/tmp/b', '--account', 'demo@wordbill.example'], /unknown argument --account/],
  ])('rejects %j', (argv, message) => {
    expect(parseArgs(argv).error).toMatch(message);
  });
});

describe('names', () => {
  test('overlay file name follows mock-shots page stems', () => {
    expect(overlayName('/', '1366x768')).toBe('overlay-index-1366.png');
    expect(overlayName('/features/invoices/', { width: 390, height: 844 })).toBe('overlay-features-invoices-390.png');
  });

  test('a page and the same page with a query string get different files', () => {
    expect(overlayName('/invoices', '1366x768')).toBe('overlay-invoices-1366.png');
    expect(overlayName('/invoices?add=1', '1366x768')).toBe('overlay-invoices_add-1-1366.png');
    expect(overlayName('/invoices?count=1&row=a:b', '390x844')).toBe('overlay-invoices_count-1-row-a_b-390.png');
  });

  test('a long query becomes a short name with a hash, and two long queries stay apart', () => {
    const long = (seed) => `/tools/rate-check/?r=${seed}${'abcdefghij'.repeat(90)}`;
    const a = overlayName(long('a'), '1366x768');
    const b = overlayName(long('b'), '1366x768');
    expect(long('a').length).toBeGreaterThan(900);
    expect(a.length).toBeLessThan(120);
    expect(b.length).toBeLessThan(120);
    expect(a).not.toBe(b);
    expect(a).toMatch(/^overlay-tools-rate-check_r-a[A-Za-z0-9_.-]*_[0-9a-f]{8}-1366\.png$/);
    expect(overlayName(long('a'), '1366x768')).toBe(a);
  });

  test('result key is the path and the width', () => {
    expect(resultKey('/pricing/', '390x844')).toBe('/pricing/@390');
  });
});

describe('buildRunCode', () => {
  const code = buildRunCode({
    base: 'http://localhost:5302',
    pages: ['/', '/pricing/'],
    viewports: ['1366x768', '390x844'],
    out: '/tmp/b/',
    detectPath: '/plugin/tools/detect-overlay/detect.js',
    disabledRules: ['overused-font'],
    waitMs: 2500,
  });

  test('runs every viewport × page, in viewport order', () => {
    const jobs = JSON.parse(/const jobs = (\[.*\]);/.exec(code)[1]);
    expect(jobs.map((j) => j.key)).toEqual(['/@1366', '/pricing/@1366', '/@390', '/pricing/@390']);
    expect(jobs[1]).toEqual({
      width: 1366,
      height: 768,
      url: 'http://localhost:5302/pricing/',
      key: '/pricing/@1366',
      path: '/tmp/b/overlay-pricing-1366.png',
    });
  });

  test("loads the plugin's detector with its automatic scan off and the rules switched off, reads, then draws and waits", () => {
    expect(code).toContain('addScriptTag({ path: "/plugin/tools/detect-overlay/detect.js" })');
    expect(code).toContain('autoScan: false, disabledRules');
    expect(code).toContain('}, ["overused-font"]);');
    const read = code.indexOf('impeccableDetectAsync()');
    const draw = code.indexOf('window.impeccableScan()');
    const shot = code.indexOf('page.screenshot');
    expect(code.indexOf('__IMPECCABLE_CONFIG__')).toBeLessThan(code.indexOf('addScriptTag'));
    // the core drops disabledRules only in its extension mode
    expect(code.indexOf("dataset.impeccableExtension = 'true'")).toBeGreaterThan(-1);
    expect(code.indexOf("dataset.impeccableExtension = 'true'")).toBeLessThan(code.indexOf('addScriptTag({ path'));
    expect(read).toBeLessThan(draw);
    expect(draw).toBeLessThan(code.indexOf('waitForTimeout(2500)'));
    expect(code.indexOf('waitForTimeout(2500)')).toBeLessThan(shot);
    expect(code).not.toContain('url: "http');
  });

  test("hides the framework's dev chrome after each load only when it has any", () => {
    expect(code.split('addStyleTag').length - 1).toBe(1);
    const dev = buildRunCode({ base: 'http://h:1', pages: ['/'], viewports: ['1366x768'], out: '/o', detectPath: '/p/detect.js', waitMs: 1, hideCss: 'x-bar{display:none}' });
    expect(dev.indexOf('"x-bar{display:none}"')).toBeGreaterThan(dev.indexOf('page.goto(job.url'));
    expect(() => new Function(`return (${dev});`)).not.toThrow();
  });

  test('keeps only impeccable console lines and returns them marked', () => {
    expect(code).toContain('/impeccable/i.test(t)');
    expect(code).toContain('"@@DETECT@@"');
  });
});

describe('parseRunResult', () => {
  const results = { '/@1366': ['[impeccable] 2 findings: "nested-cards"'] };
  const marked = `@@DETECT@@${JSON.stringify(results)}@@END@@`;

  test('reads the JSON-encoded string playwright-cli prints under ### Result', () => {
    const stdout = `### Result\n${JSON.stringify(marked)}\n### Ran Playwright code\n\`\`\`js\n…\n\`\`\``;
    expect(parseRunResult(stdout)).toEqual(results);
  });

  test('reads a raw marked string too', () => {
    expect(parseRunResult(`noise ${marked} noise`)).toEqual(results);
  });

  test('null when the result is missing', () => {
    expect(parseRunResult('### Error\nTimeout 30000ms exceeded')).toBeNull();
  });
});

describe('flattenFindings and failingContrast', () => {
  const findings = [
    {
      selector: 'body',
      tagName: 'body',
      findings: [{ type: 'cream-palette', severity: 'warning', advisory: false, detail: 'cream/beige page background' }],
    },
    {
      selector: '.docs .vig-stage',
      findings: [
        { type: 'nested-cards', severity: 'warning', detail: 'card inside a card' },
        { type: 'design-system-font-size', severity: 'info', advisory: true, detail: '1.35rem' },
      ],
    },
  ];

  test('one row per finding, with its element', () => {
    expect(flattenFindings(findings)).toEqual([
      { selector: 'body', type: 'cream-palette', severity: 'warning', advisory: false, detail: 'cream/beige page background' },
      { selector: '.docs .vig-stage', type: 'nested-cards', severity: 'warning', advisory: false, detail: 'card inside a card' },
      { selector: '.docs .vig-stage', type: 'design-system-font-size', severity: 'info', advisory: true, detail: '1.35rem' },
    ]);
  });

  test('nothing when detect.js returned nothing', () => {
    expect(flattenFindings(null)).toEqual([]);
    expect(failingContrast(undefined)).toEqual([]);
  });

  test('only contrast reads that did not pass', () => {
    expect(
      failingContrast([
        { selector: 'h1', ratio: 9.96, threshold: 3, status: 'pass' },
        { selector: '.lead', ratio: 3.1, threshold: 4.5, status: 'fail' },
        { selector: '.btn', status: 'unresolved' },
      ]),
    ).toEqual([
      { selector: '.lead', ratio: 3.1, threshold: 4.5, status: 'fail' },
      { selector: '.btn', ratio: null, threshold: null, status: 'unresolved' },
    ]);
  });
});

describe('formatFindings', () => {
  test('one header per page × viewport, each finding and failing contrast read indented', () => {
    const results = {
      '/@1366': {
        console: ['%c[impeccable] 1 anti-pattern found'],
        findings: [{ selector: 'body', findings: [{ type: 'cream-palette', detail: 'cream canvas' }] }],
        contrast: [{ selector: '.lead', ratio: 3.1, threshold: 4.5, status: 'fail' }],
      },
      '/@390': { console: [], findings: null, contrast: null },
    };
    expect(formatFindings(results)).toBe(
      [
        '/@1366 · 1 finding(s) · 1 contrast read(s) not passing',
        '    cream-palette · body · cream canvas',
        '    contrast fail · .lead · 3.1 : 1 (needs 4.5)',
        '/@390 · 0 finding(s) · 0 contrast read(s) not passing · detect.js returned nothing',
      ].join('\n'),
    );
  });
});
