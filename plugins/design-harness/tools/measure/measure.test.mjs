import { describe, expect, test } from 'vitest';

import {
  CENSUS_MAX_ELEMENTS,
  colourTokens,
  formatCensus,
  hexOfRgb,
  nearPairs,
  offTokens,
  parseTokens,
  summariseCensus,
  DEFAULT_LIMIT,
  DEFAULT_VIEWPORTS,
  HOLD_LIST,
  formatHold,
  holdReport,
  holdWider,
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

  test('a folder with --base is refused; neither is refused too', () => {
    expect(parseArgs(['/tmp/mocks', '--base', 'http://x:1', '--pages', 'a.html', '--overflow']).error).toMatch(/not both/);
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
    [['--base', 'http://x:1', '--pages', '/', '--overflow', '--account', 'a@b.example'], /unknown argument --account/],
  ])('%j → %s', (argv, re) => {
    expect(parseArgs(argv).error).toMatch(re);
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

describe('--census: every size, face, colour and spacing value a page uses', () => {
  const census = {
    elements: 12,
    capped: false,
    type: [
      { size: 64, weight: '700', lineHeight: '68px', family: 'Fraunces', state: 'loaded', element: 'h1', text: 'Bill a job', count: 1 },
      { size: 17, weight: '400', lineHeight: '26px', family: 'Inter', state: 'loaded', element: 'p.lead', text: 'Counts words', count: 2 },
      { size: 16, weight: '400', lineHeight: '24px', family: 'Inter', state: 'loaded', element: 'p', text: 'Every file', count: 3 },
      { size: 16, weight: '600', lineHeight: '24px', family: 'Inter', state: 'loaded', element: 'a.button', text: 'Start', count: 1 },
      { size: 14, weight: '400', lineHeight: '20px', family: 'Söhne', state: 'not loaded', element: 'nav a', text: 'Pricing', count: 4 },
    ],
    colours: [
      { rgba: [11, 13, 18, 1], role: 'text', element: 'h1', count: 4 },
      { rgba: [11, 13, 18, 1], role: 'fill', element: 'a.button', count: 1 },
      { rgba: [11, 13, 18, 0.5], role: 'border', element: 'hr', count: 2 },
      { rgba: [51, 51, 51, 1], role: 'text', element: 'p.note', count: 1 },
      { rgba: [243, 241, 234, 1], role: 'fill', element: 'body', count: 1 },
    ],
    spacing: [
      { px: 24, prop: 'padding-top', element: 'section', count: 2 },
      { px: 24, prop: 'row-gap', element: 'div.grid', count: 1 },
      { px: 22, prop: 'margin-bottom', element: 'h2', count: 1 },
      { px: 48, prop: 'padding-bottom', element: 'section', count: 2 },
      { px: 3, prop: 'margin-top', element: 'small', count: 1 },
    ],
  };

  test('parses, alone is enough to measure, and --tokens needs it', () => {
    const o = parseArgs(['mocks', '--pages', 'a/index.html', '--census', '--tokens', 'card.json']);
    expect(o.census).toBe(true);
    expect(o.tokens).toBe('card.json');
    expect(parseArgs(['mocks', '--pages', 'a/index.html', '--tokens', 'card.json']).error).toMatch(/--tokens needs --census/);
    expect(parseArgs(['mocks', '--pages', 'a/index.html']).error).toMatch(/--census/);
  });

  test('the run code reads the census only when asked, after the page is measured, and stays valid JavaScript', () => {
    const base = parseArgs(['mocks', '--pages', 'a/index.html', '--census']);
    const code = buildRunCode({ ...base, base: 'http://localhost:1' });
    expect(code).toContain('const wantCensus = true;');
    expect(code).toContain('document.fonts.ready');
    expect(code).toContain(`"maxElements":${CENSUS_MAX_ELEMENTS}`);
    expect(() => new Function(`return ${code}`)).not.toThrow();
    expect(buildRunCode({ ...base, base: 'http://localhost:1', census: false })).toContain('const wantCensus = false;');
  });

  test('colourTokens finds every colour in a gradient or a shadow', () => {
    expect(colourTokens('linear-gradient(90deg, rgb(11, 13, 18) 0%, oklch(0.7 0.1 200) 100%)')).toEqual(['rgb(11, 13, 18)', 'oklch(0.7 0.1 200)']);
    expect(colourTokens('rgba(0, 0, 0, 0.2) 0px 4px 12px 0px, #fff 0 0 0 1px')).toEqual(['rgba(0, 0, 0, 0.2)', '#fff']);
    expect(colourTokens('none')).toEqual([]);
  });

  test('hexOfRgb', () => {
    expect(hexOfRgb([11, 13, 18])).toBe('#0b0d12');
  });

  test('nearPairs: neighbours under the ratio, from a floor up', () => {
    expect(nearPairs([16, 17, 20, 64, 16], { ratio: 1.1 })).toEqual([[16, 17]]);
    expect(nearPairs([2, 3, 22, 24, 48], { ratio: 1.1, from: 4 })).toEqual([[22, 24]]);
  });

  test('summariseCensus groups by value, keeps every role and face state, and finds the near pairs', () => {
    const s = summariseCensus(census);
    expect(s.sizes.map((z) => z.size)).toEqual([64, 17, 16, 14]);
    expect(s.sizes.find((z) => z.size === 16)).toMatchObject({ count: 4, weights: ['400', '600'] });
    expect(s.faces.find((f) => f.family === 'Söhne')).toMatchObject({ state: 'not loaded', count: 4 });
    const ink = s.colours.find((c) => c.hex === '#0b0d12' && c.alpha === 1);
    expect(ink).toMatchObject({ count: 5, roles: { text: 4, fill: 1 } });
    expect(s.colours.find((c) => c.alpha === 0.5)).toMatchObject({ hex: '#0b0d12', roles: { border: 2 } });
    expect(s.spacing.find((sp) => sp.px === 24)).toMatchObject({ count: 3, props: ['padding-top', 'row-gap'] });
    expect(s.near).toEqual({ sizes: [[16, 17]], spacing: [[22, 24]] });
  });

  test('parseTokens reads pixel lists, faces and hex colours, and refuses what it cannot read', () => {
    expect(parseTokens('{"fontSizes":[64,"16px"],"faces":["Inter"],"colours":["#0B0D12","f3f1ea"],"spacing":[8,"24px"]}')).toEqual({
      fontSizes: [64, 16], faces: ['Inter'], colours: ['#0b0d12', '#f3f1ea'], spacing: [8, 24],
    });
    expect(parseTokens('{"faces":["Inter"]}')).toEqual({ faces: ['Inter'] });
    expect(parseTokens('not json').error).toMatch(/not JSON/);
    expect(parseTokens('[]').error).toMatch(/must be an object/);
    expect(parseTokens('{"sizes":[16]}').error).toMatch(/unknown key/);
    expect(parseTokens('{"fontSizes":["1rem"]}').error).toMatch(/not a pixel size/);
    expect(parseTokens('{"colours":["ink"]}').error).toMatch(/not a hex colour/);
  });

  test('offTokens lists what the tokens do not name; a token laid thinner is that token', () => {
    const tokens = parseTokens('{"fontSizes":[64,16,14],"faces":["Fraunces","inter"],"colours":["#0b0d12","#f3f1ea"],"spacing":[8,24,48]}');
    const off = offTokens(summariseCensus(census), tokens);
    expect(off.sizes.map((z) => z.size)).toEqual([17]);
    expect(off.faces.map((f) => f.family)).toEqual(['Söhne']);
    expect(off.colours.map((c) => c.hex)).toEqual(['#333333']);
    expect(off.spacing.map((sp) => sp.px)).toEqual([3, 22]);
    expect(offTokens(summariseCensus(census), { faces: ['Inter'] }).sizes).toEqual([]);
  });

  test('the report prints the census, the near pairs, a face that fell back, and what is off the tokens', () => {
    const tokens = parseTokens('{"colours":["#0b0d12","#f3f1ea"]}');
    const text = formatResults({ measure: { '/a/index.html@1366': { elements: {}, overflow: null, census } }, sweep: {} }, { pages: ['/a/index.html'], sweep: null, tokens });
    expect(text).toContain('census · 12 visible element(s)');
    expect(text).toContain('64px ×1 · weight 700 · Fraunces, line 68px · h1 „Bill a job"');
    expect(text).toContain('Söhne not loaded');
    expect(text).toContain('#0b0d12 at 50 % · border ×2 · hr');
    expect(text).toContain('near · font sizes 16px and 17px · spacing 22px and 24px');
    expect(text).toContain('fallback · Söhne not loaded: its text shows another face');
    expect(text).toContain('off the tokens · 1');
    expect(text).toContain('colour #333333 (text ×1; p.note)');
    const unserved = { ...census, type: [{ ...census.type[0], family: 'Helvetica Neue', state: 'not served' }] };
    expect(formatCensus(unserved).join('\n')).toContain('fallback · Helvetica Neue not served: only a machine with it installed shows it');
    expect(formatCensus({ error: 'boom' })).toEqual(['  census · read failed: boom']);
    expect(formatCensus({ ...census, capped: true }).join('\n')).toContain('(the first 12: the page has more)');
    expect(formatCensus(census).join('\n')).not.toContain('off the tokens');
  });
});

describe('--hold: the composition on a wider window', () => {
  const read = (vw, items) => ({ vw, items: items.map(([p, x0, x1, extra = {}]) => ({ p, k: 'box', l: `div#${p}`, x0, x1, ...extra })) });

  test('parses, and stands alone as something to measure', () => {
    const o = parseArgs(['--base', 'http://x:1', '--pages', '/', '--viewports', '1920x1080', '--hold']);
    expect(o.error).toBeUndefined();
    expect(o.hold).toBe(true);
    expect(parseArgs(['--base', 'http://x:1', '--pages', '/']).error).toMatch(/--hold/);
  });

  test('the wider window is 640 px wider, its height in proportion', () => {
    expect(holdWider({ width: 1920, height: 1080 })).toEqual({ width: 2560, height: 1440 });
  });

  test('one hold job per viewport × page; no measure job where --hold is all that is asked', () => {
    const jobs = buildJobs({ base: 'http://x:1', pages: ['/'], viewports: ['1920x1080'], sweep: null, hold: true, measure: false });
    expect(jobs).toEqual([{ kind: 'hold', key: '/@1920', url: 'http://x:1/', width: 1920, height: 1080, wideWidth: 2560, wideHeight: 1440 }]);
    expect(buildJobs({ base: 'http://x:1', pages: ['/'], viewports: ['1920x1080'], sweep: null, hold: true }).map((j) => j.kind)).toEqual(['measure', 'hold']);
  });

  test('the run code asks for less motion only for the hold reads, and stays valid JavaScript', () => {
    const opts = { base: 'http://x:1', pages: ['/'], viewports: ['1920x1080'], selectors: [], props: [], overflow: false, sweep: null, waitMs: 300, limit: 5 };
    const code = buildRunCode({ ...opts, hold: true });
    expect(code).toContain("reducedMotion: 'reduce'");
    expect(code).toContain('reducedMotion: null');
    expect(code).not.toContain('"kind":"measure"');
    // eslint-disable-next-line no-new-func
    expect(() => new Function(`return (${code});`)).not.toThrow();
    expect(buildRunCode({ ...opts, overflow: true, hold: true })).toContain('"kind":"measure"');
  });

  test('content on a centred measure holds: same width, moved by half the width added', () => {
    const r = holdReport({ narrow: read(1920, [['1', 360, 1560], ['1.1', 400, 900]]), wide: read(2560, [['1', 680, 1880], ['1.1', 720, 1220]]) });
    expect(r.holds).toBe(true);
    expect(r.spans).toEqual([{ x0: 360, x1: 1560, left: 360, right: 360 }, { x0: 680, x1: 1880, left: 680, right: 680 }]);
  });

  test('things in a row wider than the window keep their width alone', () => {
    const row = { row: true };
    const narrow = read(1366, [['1', 200, 1166], ['2.1', -293, 347, row], ['2.2', 363, 1003, row]]);
    const holds = holdReport({ narrow, wide: read(2006, [['1', 520, 1486], ['2.1', 27, 667, row], ['2.2', 683, 1323, row]]) });
    expect(holds.holds).toBe(true);
    expect(holds.spans[1]).toEqual({ x0: 520, x1: 1486, left: 520, right: 520 });
    expect(holdReport({ narrow, wide: read(2006, [['1', 520, 1486], ['2.1', -400, 540, row], ['2.2', 556, 1496, row]]) }).drifts.map((d) => d.p)).toEqual(['2.2']);
  });

  test('a block that stretches with the window drifts, and only the outermost is listed', () => {
    const r = holdReport({
      narrow: read(1920, [['2', 20, 1900], ['2.1', 40, 400], ['2.2', 1500, 1880]]),
      wide: read(2560, [['2', 20, 2540], ['2.1', 40, 400], ['2.2', 2140, 2520]]),
    });
    expect(r.holds).toBe(false);
    expect(r.drifts).toHaveLength(3);
    expect(r.listed.map((d) => d.p)).toEqual(['2']);
    expect(r.listed[0]).toMatchObject({ widens: 640, moves: 0, off: -320 });
  });

  test('a column pinned to one side of the window drifts though its width holds', () => {
    const r = holdReport({ narrow: read(1920, [['1', 33, 450]]), wide: read(2560, [['1', 33, 450]]) });
    expect(r.holds).toBe(false);
    expect(r.listed[0]).toMatchObject({ widens: 0, off: -320 });
  });

  test('grounds at the edges at both widths are counted, not held; moving elements are left out', () => {
    const r = holdReport({
      narrow: read(1920, [['1', 0, 1920], ['2', 960, 1920], ['3', 500, 600, { moving: true }]]),
      wide: read(2560, [['1', 0, 2560], ['2', 1280, 2560], ['3', 100, 200, { moving: true }]]),
    });
    expect(r).toMatchObject({ holds: true, edge: 2, moving: 1 });
    expect(r.spans).toEqual([null, null]);
  });

  test('an element that reaches an edge at one width only drifts', () => {
    const r = holdReport({ narrow: read(1920, [['1', 24, 1896]]), wide: read(2560, [['1', 0, 2560]]) });
    expect(r.holds).toBe(false);
    expect(r.listed[0].edge).toBe('wide');
  });

  test('lists at most HOLD_LIST, the largest first', () => {
    const n = [];
    const w = [];
    for (let i = 1; i <= HOLD_LIST + 2; i += 1) {
      n.push([String(i), 100, 200]);
      w.push([String(i), 100 + i * 10, 200 + i * 10]);
    }
    const r = holdReport({ narrow: read(1920, n), wide: read(2560, w) });
    expect(r.drifts).toHaveLength(HOLD_LIST + 2);
    expect(r.listed).toHaveLength(HOLD_LIST);
    expect(r.listed[0].p).toBe('1');
  });

  test('prints the verdict, the content at both widths, and what drifts', () => {
    const job = { narrow: read(1920, [['1', 20, 1900]]), wide: read(2560, [['1', 20, 2540]]) };
    const lines = formatHold('/@1920', job);
    expect(lines[0]).toBe('hold / · 1920 → 2560 px · ✗ 1 element(s) stretch or drift');
    expect(lines[1]).toBe('  content · x 20–1900 (1880 px, margins 20 | 20) → x 20–2540 (2520 px, margins 20 | 20)');
    expect(lines[3]).toBe('  drifts · div#1 · x 20–1900 → 20–2540 · widens 640 px, moves 0 px (centred: 320)');
    expect(formatHold('/@1920', { error: 'boom' })).toEqual(['hold /@1920 · read failed: boom']);
    expect(formatResults({ measure: {}, sweep: {}, hold: { '/@1920': job } }, { pages: ['/'], sweep: null })).toContain('hold / · 1920 → 2560 px');
  });
});
