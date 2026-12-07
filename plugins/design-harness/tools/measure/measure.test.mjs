import { describe, expect, test } from 'vitest';

import {
  DEFAULT_LIMIT,
  DEFAULT_VIEWPORTS,
  SWEEP_HEIGHT,
  buildJobs,
  buildRunCode,
  formatResults,
  isNavigationRace,
  overflowRanges,
  mergeLineRects,
  parseArgs,
  parseRunResult,
  parseSweep,
  resultKey,
} from './measureLib.mjs';

describe('parseSweep', () => {
  test('a range with a step includes both ends', () => {
    expect(parseSweep('1080-1100:8')).toEqual([1080, 1088, 1096, 1100]);
  });
  test('the step defaults to 8', () => {
    expect(parseSweep('320-336')).toEqual([320, 328, 336]);
  });
  test.each(['', 'abc', '1920-320', '100-400:8', '320-400:0'])('rejects %s', (v) => {
    expect(parseSweep(v)).toBeNull();
  });
});

describe('parseArgs', () => {
  test('selectors repeat, defaults apply', () => {
    const o = parseArgs(['--base', 'http://localhost:5303/', '--pages', '/,/pricing/', '--select', '.head__link', '--select', 'text=Sign in']);
    expect(o.base).toBe('http://localhost:5303');
    expect(o.pages).toEqual(['/', '/pricing/']);
    expect(o.selectors).toEqual(['.head__link', 'text=Sign in']);
    expect(o.viewports).toEqual(DEFAULT_VIEWPORTS);
    expect(o.limit).toBe(DEFAULT_LIMIT);
    expect(o.session).toBe(`measure-${process.pid}`);
    expect(o.overflow).toBe(false);
    expect(o.password).toBeNull();
  });

  test("the surface's viewports stand in for the built-in default", () => {
    expect(parseArgs(['--base', 'http://x:1', '--pages', '/', '--overflow'], { viewports: ['1440x900'] }).viewports).toEqual(['1440x900']);
  });

  test('a folder of mocks stands in for --base; its pages get a leading slash', () => {
    const o = parseArgs(['/tmp/mocks', '--pages', 'a-plan/index.html,/b.html', '--select', 'figure.win']);
    expect(o.error).toBeUndefined();
    expect(o.dir).toBe('/tmp/mocks');
    expect(o.base).toBeNull();
    expect(o.pages).toEqual(['/a-plan/index.html', '/b.html']);
  });

  test('a folder with --base, or with --account, is refused; neither is refused too', () => {
    expect(parseArgs(['/tmp/mocks', '--base', 'http://x:1', '--pages', 'a.html', '--overflow']).error).toMatch(/not both/);
    expect(parseArgs(['/tmp/mocks', '--account', 'a@b.example', '--pages', 'a.html', '--overflow']).error).toMatch(/needs --base/);
    expect(parseArgs(['--pages', 'a.html', '--overflow']).error).toMatch(/--base is required/);
    expect(parseArgs(['--pages', '/', 'stray', '--overflow']).error).toMatch(/unknown argument stray/);
  });

  test('overflow alone and a sweep alone are each enough', () => {
    expect(parseArgs(['--base', 'http://x:1', '--pages', '/', '--overflow']).overflow).toBe(true);
    expect(parseArgs(['--base', 'http://x:1', '--pages', '/', '--sweep', '1000-1016:8']).sweep).toEqual([1000, 1008, 1016]);
  });

  test.each([
    [['--pages', '/', '--overflow'], /--base is required/],
    [['--base', 'localhost:1', '--pages', '/', '--overflow'], /http\(s\) URL/],
    [['--base', 'http://x:1', '--overflow'], /--pages is required/],
    [['--base', 'http://x:1', '--pages', '/'], /nothing to measure/],
    [['--base', 'http://x:1', '--pages', '/', '--props', 'gap', '--overflow'], /--props needs at least one --select/],
    [['--base', 'http://x:1', '--pages', '/', '--overflow', '--viewports', '1366'], /bad viewport/],
    [['--base', 'http://x:1', '--pages', '/', '--sweep', 'x'], /bad --sweep/],
    [['--base', 'http://x:1', '--pages', '/', '--overflow', '--sweep-reload'], /--sweep-reload needs --sweep/],
    [['--base', 'http://x:1', '--pages', '/', '--overflow', '--limit', '0'], /--limit/],
    [['--base', 'http://x:1', '--pages', '/', '--select'], /--select needs a value/],
    [['--base', 'http://x:1', '--pages', '/', '--frobnicate'], /unknown argument/],
    [['--base', 'http://x:1', '--pages', '/', '--overflow', '--account', ' '], /--account needs/],
    [['--base', 'http://x:1', '--pages', '/', '--overflow', '--workspace', 'acme'], /--workspace needs --account/],
  ])('%j → %s', (argv, re) => {
    expect(parseArgs(argv).error).toMatch(re);
  });

  test('an account, a password and a workspace are taken for an app route, as given (the provider reads them)', () => {
    const o = parseArgs([
      '--base', 'http://localhost:5205', '--pages', '/invoices/new', '--select', 'text=Rate',
      '--account', 'demo@wordbill.example', '--workspace', 'studio-2', '--password', 'pw',
    ]);
    expect(o.account).toBe('demo@wordbill.example');
    expect(o.workspace).toBe('studio-2');
    expect(o.password).toBe('pw');
  });
});

describe('buildJobs', () => {
  test('measure jobs per viewport × page, then sweep jobs per page × width', () => {
    const jobs = buildJobs({ base: 'http://x:1', pages: ['/', '/a/'], viewports: ['1366x768'], sweep: [1000, 1008] });
    expect(jobs.map((j) => `${j.kind} ${j.key}`)).toEqual([
      'measure /@1366',
      'measure /a/@1366',
      'sweep /@1000',
      'sweep /@1008',
      'sweep /a/@1000',
      'sweep /a/@1008',
    ]);
    expect(jobs[0].url).toBe('http://x:1/');
    expect(jobs[2].height).toBe(SWEEP_HEIGHT);
  });

  test('a sweep loads each page once and resizes it for the other widths', () => {
    const jobs = buildJobs({ base: 'http://x:1', pages: ['/', '/a/'], viewports: ['1366x768'], sweep: [1000, 1008, 1016] });
    expect(jobs.filter((j) => j.kind === 'sweep').map((j) => `${j.key} ${j.load}`)).toEqual([
      '/@1000 true',
      '/@1008 false',
      '/@1016 false',
      '/a/@1000 true',
      '/a/@1008 false',
      '/a/@1016 false',
    ]);
  });

  test('--sweep-reload loads the page afresh at every width', () => {
    const jobs = buildJobs({ base: 'http://x:1', pages: ['/'], viewports: ['1366x768'], sweep: [1000, 1008], sweepReload: true });
    expect(jobs.filter((j) => j.kind === 'sweep').every((j) => j.load)).toBe(true);
  });

  test('no sweep jobs without a sweep', () => {
    expect(buildJobs({ base: 'http://x:1', pages: ['/'], viewports: ['390x844'], sweep: null })).toHaveLength(1);
  });
});

describe('buildRunCode', () => {
  test('carries the jobs, selectors and props, and returns a marked result', () => {
    const code = buildRunCode({
      base: 'http://x:1', pages: ['/'], viewports: ['1366x768'], selectors: ['.a', 'text=b'],
      props: ['gap'], overflow: true, sweep: null, waitMs: 100, limit: 5,
    });
    expect(code).toMatch(/^async \(page\) =>/);
    expect(code).toContain('"/@1366"');
    expect(code).toContain('[".a","text=b"]');
    expect(code).toContain('["gap"]');
    expect(code).toContain('@@MEASURE@@');
    expect(code).not.toContain('Sign in');
  });

  test('a sweep resizes a loaded page instead of loading it again, and stays valid JavaScript', () => {
    const code = buildRunCode({
      base: 'http://x:1', pages: ['/'], viewports: ['1366x768'], selectors: [], props: [],
      overflow: false, sweep: [1000, 1008], waitMs: 300, limit: 5,
    });
    expect(code).toContain("const resizeOnly = job.kind === 'sweep' && !job.load;");
    expect(code).toContain('page.waitForTimeout(resizeOnly ? 150 : 300)');
    expect(code).toContain('"load":true');
    expect(code).toContain('"load":false');
    // eslint-disable-next-line no-new-func
    expect(() => new Function(`return (${code});`)).not.toThrow();
  });

  test("with the provider's sign-in lines it signs in first, and stays valid JavaScript", () => {
    const login = "  await page.goto('http://x:1/login');\n  await page.getByRole('button', { name: 'Sign in' }).click();";
    const code = buildRunCode({
      base: 'http://x:1', pages: ['/'], viewports: ['1366x768'], selectors: ['text=b'], props: [],
      overflow: false, sweep: null, waitMs: 100, limit: 5, login,
    });
    expect(code.indexOf("name: 'Sign in'")).toBeLessThan(code.indexOf('const jobs ='));
    // eslint-disable-next-line no-new-func
    expect(() => new Function(`return (${code});`)).not.toThrow();
  });
});

describe('parseRunResult', () => {
  const payload = { measure: { '/@1366': { elements: {}, overflow: null } }, sweep: {} };
  test('reads the JSON-encoded string under ### Result', () => {
    const stdout = `### Result\n${JSON.stringify(`@@MEASURE@@${JSON.stringify(payload)}@@END@@`)}\n### Ran Playwright code`;
    expect(parseRunResult(stdout)).toEqual(payload);
  });
  test('null without the marked result', () => {
    expect(parseRunResult('### Error\nboom')).toBeNull();
  });
});

const sweepResult = (px, offender = 'div.head__bar') => ({
  overflow: { scrollWidth: 1000 + px, clientWidth: 1000, overflowPx: px, offenders: px ? [{ element: offender, right: 1000 + px, width: 900 }] : [] },
});

describe('overflowRanges', () => {
  test('merges consecutive overflowing widths and keeps the worst offender', () => {
    const sweep = {
      [resultKey('/', 1080)]: sweepResult(0),
      [resultKey('/', 1088)]: sweepResult(38),
      [resultKey('/', 1096)]: sweepResult(30, 'nav.head__nav'),
      [resultKey('/', 1104)]: sweepResult(0),
      [resultKey('/', 1112)]: sweepResult(4, 'img'),
      [resultKey('/a/', 1088)]: sweepResult(99),
    };
    expect(overflowRanges(sweep, '/')).toEqual([
      { from: 1088, to: 1096, maxOverflowPx: 38, offender: 'div.head__bar' },
      { from: 1112, to: 1112, maxOverflowPx: 4, offender: 'img' },
    ]);
  });
  test('none when nothing overflows', () => {
    expect(overflowRanges({ [resultKey('/', 390)]: sweepResult(0) }, '/')).toEqual([]);
  });
});

describe('formatResults', () => {
  test('prints elements, overflow and the sweep', () => {
    const results = {
      measure: {
        '/@1366': {
          elements: {
            '.head__link': {
              count: 8,
              items: [{ element: 'a.head__link', text: 'Pricing', x: 431, y: 26, w: 41, h: 22, visible: true, style: { 'font-weight': '600' } }],
            },
          },
          overflow: { scrollWidth: 1366, clientWidth: 1366, overflowPx: 0, offenders: [] },
        },
      },
      sweep: { '/@1088': sweepResult(38) },
    };
    const text = formatResults(results, { pages: ['/'], sweep: [1088] });
    expect(text).toContain('/@1366');
    expect(text).toContain('.head__link · 8 match(es), first 1 shown');
    expect(text).toContain('a.head__link x431 y26 41×22 „Pricing" · font-weight: 600');
    expect(text).toContain('overflow: none');
    expect(text).toContain('sweep / · scrolls sideways at 1088–1088 px (up to 38 px, widest div.head__bar)');
  });
});

describe('--lines', () => {
  test('parses, and needs a selector', () => {
    expect(parseArgs(['--base', 'http://localhost:5303', '--pages', '/', '--select', 'h1', '--lines']).lines).toBe(true);
    expect(parseArgs(['--base', 'http://localhost:5303', '--pages', '/', '--overflow', '--lines']).error).toMatch(/--lines needs/);
  });

  test('the run code reads text rectangles only when asked', () => {
    const opts = parseArgs(['--base', 'http://localhost:5303', '--pages', '/', '--select', 'h1', '--lines']);
    expect(buildRunCode(opts)).toContain('const wantLines = true;');
    expect(buildRunCode({ ...opts, lines: false })).toContain('const wantLines = false;');
  });

  test('rectangles of one line merge, lines stay apart and come out top to bottom', () => {
    const lines = mergeLineRects([
      { x: 111, y: 235, w: 120, h: 65 }, // line 3, first word
      { x: 111, y: 130, w: 435, h: 65 }, // line 1
      { x: 240, y: 238, w: 101, h: 60 }, // line 3, a span set a little lower
      { x: 111, y: 183, w: 359, h: 65 }, // line 2
      { x: 0, y: 0, w: 0, h: 20 }, // empty, dropped
    ]);
    expect(lines).toEqual([
      { x: 111, y: 130, w: 435, h: 65 },
      { x: 111, y: 183, w: 359, h: 65 },
      { x: 111, y: 235, w: 230, h: 65 },
    ]);
  });

  test('the report prints each line under its match', () => {
    const results = {
      measure: {
        '/@1366': {
          elements: {
            h1: {
              count: 1,
              items: [{ element: 'h1#hero-title', text: 'Invoices', x: 111, y: 130, w: 456, h: 170, visible: true, style: {}, textRects: [{ x: 111, y: 130, w: 435, h: 65 }] }],
            },
          },
          overflow: null,
        },
      },
      sweep: {},
    };
    expect(formatResults(results, { pages: ['/'], sweep: null })).toContain('line 1: x111–546 y130–195 (435×65)');
  });
});

describe('--css: a stylesheet added to every page before it is measured', () => {
  const HIDE = '.hero__words > *{visibility:hidden!important}';
  const base = { base: 'http://localhost:5302', pages: ['/'], viewports: ['1366x768'], selectors: ['h1'], props: [], lines: false, overflow: false, sweep: null, sweepReload: false, waitMs: 300, limit: 20 };

  test('parseArgs collects repeated --css rules and --css-file paths', () => {
    const opts = parseArgs(['--base', 'http://localhost:5302', '--pages', '/', '--select', 'h1', '--css', HIDE, '--css-file', 'x.css', '--css', 'html{font-size:16px}']);
    expect(opts.css).toEqual([HIDE, 'html{font-size:16px}']);
    expect(opts.cssFiles).toEqual(['x.css']);
    expect(parseArgs(['--base', 'http://localhost:5302', '--pages', '/', '--select', 'h1', '--css']).error).toMatch(/--css needs a value/);
  });

  const DEV = 'dev-toolbar{display:none!important}';

  test('the stylesheet follows the dev-chrome rule on every load', () => {
    const code = buildRunCode({ ...base, css: HIDE, hideCss: DEV });
    const added = code.indexOf(JSON.stringify(HIDE));
    expect(code.indexOf(JSON.stringify(DEV))).toBeGreaterThan(code.indexOf('page.goto(job.url'));
    expect(added).toBeGreaterThan(code.indexOf(JSON.stringify(DEV)));
    expect(added).toBeLessThan(code.indexOf("job.kind === 'measure'"));
  });

  test('without it, and with the unjoined list parseArgs returns, nothing is added', () => {
    expect(buildRunCode({ ...base, hideCss: DEV }).split('addStyleTag').length - 1).toBe(1);
    expect(buildRunCode({ ...base, css: [], hideCss: DEV }).split('addStyleTag').length - 1).toBe(1);
    expect(buildRunCode(base).split('addStyleTag').length - 1).toBe(0);
  });
});

describe('isNavigationRace', () => {
  test('only a run-code error naming a destroyed execution context is retried', () => {
    expect(isNavigationRace('### Error\nError: page.evaluate: Execution context was destroyed, most likely because of a navigation.')).toBe(true);
    expect(isNavigationRace('### Error\nError: page.goto: net::ERR_CONNECTION_REFUSED')).toBe(false);
    expect(isNavigationRace('### Result\n{}')).toBe(false);
    expect(isNavigationRace(undefined)).toBe(false);
  });
});
