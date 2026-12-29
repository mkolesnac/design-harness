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
  joinResults,
  mapLimited,
  overflowRanges,
  mergeLineRects,
  parseArgs,
  parseRunResult,
  parseSweep,
  resultKey,
  splitRuns,
} from './measureLib.mjs';

describe('pages swept side by side', () => {
  const opts = { pages: ['/', '/a/'], viewports: ['1366x768', '390x844'], sweep: [320, 328], session: 'm' };

  test('each page is a run in a session of its own', () => {
    expect(splitRuns(opts).map((r) => [r.pages, r.session])).toEqual([[['/'], 'm-1'], [['/a/'], 'm-2']]);
  });

  test('one page, no sweep or a saved sign-in is one run', () => {
    expect(splitRuns({ ...opts, pages: ['/'] })).toEqual([{ ...opts, pages: ['/'] }]);
    expect(splitRuns({ ...opts, sweep: null })).toEqual([{ ...opts, sweep: null }]);
    expect(splitRuns(opts, { signedIn: true })).toEqual([opts]);
  });

  test("the runs' results are joined in the order of a single run", () => {
    const part = (page) => ({
      measure: { [resultKey(page, 1366)]: { overflow: null }, [resultKey(page, 390)]: { overflow: null } },
      sweep: { [resultKey(page, 320)]: {}, [resultKey(page, 328)]: {} },
      hold: {},
    });
    const joined = joinResults([part('/a/'), part('/')], opts);
    const jobs = buildJobs({ base: 'http://x:1', ...opts });
    expect(Object.keys(joined.measure)).toEqual(jobs.filter((j) => j.kind === 'measure').map((j) => j.key));
    expect(Object.keys(joined.sweep)).toEqual(jobs.filter((j) => j.kind === 'sweep').map((j) => j.key));
    expect(Object.keys(joinResults([null, part('/')], opts).sweep)).toEqual([resultKey('/', 320), resultKey('/', 328)]);
    expect(joinResults([null, null], opts)).toBeNull();
  });

  test('at most so many go at once, their results in order', async () => {
    let running = 0;
    let most = 0;
    const results = await mapLimited([3, 1, 2, 1, 1], 2, async (n) => {
      running += 1;
      most = Math.max(most, running);
      await new Promise((r) => setTimeout(r, n * 5));
      running -= 1;
      return n * 10;
    });
    expect(results).toEqual([30, 10, 20, 10, 10]);
    expect(most).toBe(2);
  });
});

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

describe('--hold: how a page takes a wider window', () => {
  /** One read: items as [place, x0, x1, extra], each in a band of its own unless `y0`, `y1` say otherwise. */
  const read = (vw, items) => ({ vw, items: items.map(([p, x0, x1, extra = {}], i) => ({ p, k: 'box', l: `div#${p}`, x0, x1, y0: i * 100, y1: i * 100 + 80, ...extra })) });
  const band = { y0: 0, y1: 80 };
  const kinds = (r) => r.marks.map((m) => `${m.kind} ${m.p}`);

  test('parses, stands alone as something to measure, and needs a viewport with a wider window', () => {
    const o = parseArgs(['--base', 'http://x:1', '--pages', '/', '--viewports', '1920x1080', '--hold']);
    expect(o.error).toBeUndefined();
    expect(o.hold).toBe(true);
    expect(parseArgs(['--base', 'http://x:1', '--pages', '/']).error).toMatch(/--hold/);
    expect(parseArgs(['--base', 'http://x:1', '--pages', '/', '--viewports', '3840x2160', '--hold']).error).toMatch(/narrower than 3840/);
  });

  test('a viewport is compared with a large monitor and a 4K one, those wider than it', () => {
    expect(holdWider({ width: 1920, height: 1080 })).toEqual([{ width: 2560, height: 1440 }, { width: 3840, height: 2160 }]);
    expect(holdWider({ width: 2560, height: 1440 })).toEqual([{ width: 3840, height: 2160 }]);
    expect(holdWider({ width: 3840, height: 2160 })).toEqual([]);
  });

  test('one hold job per viewport × page that has a wider window; no measure job where --hold is all that is asked', () => {
    const jobs = buildJobs({ base: 'http://x:1', pages: ['/'], viewports: ['1920x1080', '3840x2160'], sweep: null, hold: true, measure: false });
    expect(jobs).toEqual([{ kind: 'hold', key: '/@1920', url: 'http://x:1/', width: 1920, height: 1080, wider: [{ width: 2560, height: 1440 }, { width: 3840, height: 2160 }] }]);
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

  test('a page that stays its size, centred, holds', () => {
    const r = holdReport({ narrow: read(1920, [['1', 360, 1560], ['1.1', 400, 900]]), wide: read(3840, [['1', 1320, 2520], ['1.1', 1360, 1860]]) });
    expect(r).toMatchObject({ way: 'centred', holds: true, others: 0 });
    expect(r.spans).toEqual([{ x0: 360, x1: 1560, left: 360, right: 360 }, { x0: 1320, x1: 2520, left: 1320, right: 1320 }]);
  });

  test('a page that grows with its window holds, close to its edges as it may stand', () => {
    const r = holdReport({ narrow: read(1920, [['1', 33, 760], ['2', 33, 1887], ['3', 1200, 1887]]), wide: read(3840, [['1', 66, 1520], ['2', 66, 3774], ['3', 2400, 3774]]) });
    expect(r).toMatchObject({ way: 'grows', holds: true, others: 0 });
    expect(r.times).toBeCloseTo(2, 2);
  });

  test('one that grows to a point and is centred from there holds', () => {
    const r = holdReport({ narrow: read(1920, [['1', 60, 960], ['2', 60, 1860]]), wide: read(3840, [['1', 570, 1920], ['2', 570, 3270]]) });
    expect(r).toMatchObject({ way: 'grows', holds: true });
    expect(r.times).toBeCloseTo(1.5, 2);
  });

  test('columns that widen to the window hold while they fill it', () => {
    const r = holdReport({
      narrow: read(1920, [['1.1', 40, 640, band], ['1.2', 660, 1260, band], ['1.3', 1280, 1880, band]]),
      wide: read(3840, [['1.1', 40, 1280, band], ['1.2', 1300, 2540, band], ['1.3', 2560, 3800, band]]),
    });
    expect(r).toMatchObject({ way: 'widens', holds: true });
  });

  test('a card that stretches while what is in it keeps its size leaves a gap', () => {
    const r = holdReport({
      narrow: read(1920, [['2', 20, 1900, band], ['2.1', 40, 900, band], ['2.2', 1300, 1880, band]]),
      wide: read(3840, [['2', 20, 3820, band], ['2.1', 40, 900, band], ['2.2', 3220, 3800, band]]),
    });
    expect(kinds(r)).toEqual(['gap 2.1']);
    expect(r.marks[0]).toMatchObject({ next: 'div#2.2', size: 2320 });
    expect(r.holds).toBe(false);
  });

  test('something lying across an empty stretch fills it', () => {
    const items = (a, b, c) => [['1', ...a, band], ['2', ...b, band], ['3', ...c, band]];
    const r = holdReport({ narrow: read(1920, items([40, 500], [400, 1500], [1400, 1880])), wide: read(3840, items([40, 500], [400, 3400], [3360, 3800])) });
    expect(kinds(r)).toEqual([]);
  });

  test('words pinned to one side with nothing beside them are marked; beside a picture that runs off the page they are not', () => {
    const alone = holdReport({ narrow: read(1920, [['1', 33, 750]]), wide: read(3840, [['1', 33, 750]]) });
    expect(kinds(alone)).toEqual(['side 1']);
    expect(alone.marks[0]).toMatchObject({ from: [33, 1170], to: [33, 3090] });
    const beside = holdReport({ narrow: read(1920, [['1', 33, 750, band], ['2', 800, 1920, band]]), wide: read(3840, [['1', 33, 750, band], ['2', 800, 3840, band]]) });
    expect(kinds(beside)).toEqual([]);
  });

  test('two columns pinned together to one side are marked once, by the first', () => {
    const cols = [['1', 40, 900, band], ['2', 980, 1880, band]];
    const r = holdReport({ narrow: read(1920, cols), wide: read(3840, cols) });
    expect(kinds(r)).toEqual(['side 1']);
    expect(r.marks[0]).toMatchObject({ alone: false, from: [40, 40], to: [40, 1960] });
  });

  test('a staggered wall that takes in more cards is not marked, nor what is in a card', () => {
    const text = { k: 'text' };
    const r = holdReport({
      narrow: read(1920, [['1', 60, 900, { y0: 0, y1: 300 }], ['2', 960, 1860, { y0: 120, y1: 420 }], ['2.1', 980, 1200, { ...text, y0: 330, y1: 350 }]]),
      wide: read(3840, [['1', 60, 1260, { y0: 0, y1: 300 }], ['2', 1320, 2520, { y0: 210, y1: 510 }], ['2.1', 1340, 1560, { ...text, y0: 440, y1: 460 }], ['3', 2580, 3780, { y0: 0, y1: 300 }]]),
    });
    expect(kinds(r)).toEqual([]);
  });

  test("a gap is not read across to what moves, nor to the page's own navigation", () => {
    for (const extra of [{ moving: true }, { frame: true }]) {
      const r = holdReport({ narrow: read(1920, [['1', 730, 1190, band], ['2', 1300, 1800, { ...band, ...extra }]]), wide: read(3840, [['1', 1690, 2150, band], ['2', 3300, 3800, { ...band, ...extra }]]) });
      expect(kinds(r)).toEqual([]);
    }
  });

  test("the page's own header may stand at both ends", () => {
    const f = { ...band, frame: true };
    const r = holdReport({ narrow: read(1920, [['1', 40, 160, f], ['2', 1700, 1880, f]]), wide: read(3840, [['1', 40, 160, f], ['2', 3620, 3800, f]]) });
    expect(r.holds).toBe(true);
  });

  test('a long line is marked, and a ground that stops short of the edge it reached', () => {
    const r = holdReport({
      narrow: read(1920, [['1', 0, 1920], ['2', 360, 1560, { k: 'text', c: 80 }]]),
      wide: read(3840, [['1', 640, 3200], ['2', 640, 3200, { k: 'text', c: 170 }]]),
    });
    expect(kinds(r)).toEqual(['line 2', 'short 1']);
    const oneEdge = holdReport({ narrow: read(1920, [['1', 0, 1920]]), wide: read(3840, [['1', 0, 2560]]) });
    expect(kinds(oneEdge)).toContain('short 1');
  });

  test('text that grew with the window is marked, a headline too; text that was always large, stayed small or grew by a tenth is not', () => {
    const at = (f) => ({ k: 'text', c: 60, f });
    const r = holdReport({ narrow: read(1920, [['1', 60, 900, at(25)], ['2', 60, 900, at(32)], ['3', 60, 900, at(18)], ['4', 60, 900, at(58)], ['5', 60, 900, at(60)]]), wide: read(3840, [['1', 120, 1800, at(50)], ['2', 120, 1800, at(32)], ['3', 120, 1800, at(24)], ['4', 120, 1800, at(77)], ['5', 120, 1800, at(66)]]) });
    expect(kinds(r).sort()).toEqual(['zoomed 1', 'zoomed 4']);
  });

  test('things in a row wider than the window may show more of it, or grow with the page', () => {
    const row = { row: true, ...band };
    const r = holdReport({
      narrow: read(1920, [['1', 200, 1720], ['2.1', -293, 347, row], ['2.2', 363, 1003, row]]),
      wide: read(3840, [['1', 1160, 2680], ['2.1', 27, 667, row], ['2.2', 683, 1323, row]]),
    });
    expect(r).toMatchObject({ way: 'centred', holds: true, others: 0 });
  });

  test('what is at the edges at both widths is counted; what moves is left out', () => {
    const r = holdReport({
      narrow: read(1920, [['1', 0, 1920], ['2', 960, 1920], ['3', 500, 600, { moving: true }]]),
      wide: read(2560, [['1', 0, 2560], ['2', 1280, 2560], ['3', 100, 200, { moving: true }]]),
    });
    expect(r).toMatchObject({ holds: true, edge: 2, moving: 1 });
    expect(r.spans).toEqual([null, null]);
  });

  test('lists at most HOLD_LIST of a kind, the outermost and the largest first', () => {
    const items = Array.from({ length: HOLD_LIST + 2 }, (_, i) => [String(i + 1), 40, 200 + i * 10]);
    const r = holdReport({ narrow: read(1920, items), wide: read(3840, [...items, ['1.1', 40, 100]]) });
    expect(r.marked).toBe(HOLD_LIST + 2);
    expect(r.marks).toHaveLength(HOLD_LIST);
    expect(r.marks[0].p).toBe('1');
  });

  test('prints a verdict per wider window, the marks, and what goes another way', () => {
    const job = {
      narrow: read(1920, [['1', 360, 1560], ['2', 400, 900], ['3', 33, 750]]),
      wider: [read(2560, [['1', 680, 1880], ['2', 720, 1220], ['3', 353, 1070]]), read(3840, [['1', 1320, 2520], ['2', 1360, 1860], ['3', 33, 750]])],
    };
    const lines = formatHold('/@1920', job);
    expect(lines[0]).toBe('hold / · 1920 → 2560 px · stays its size, centred · holds ✓');
    expect(lines[1]).toBe('  content · x 33–1560 (1527 px, margins 33 | 360) → x 353–1880 (1527 px, margins 353 | 680)');
    expect(lines.slice(3)).toEqual([
      'hold / · 1920 → 3840 px · stays its size, centred · ✗ 1 mark(s)',
      '  content · x 33–1560 (1527 px, margins 33 | 360) → x 33–2520 (2487 px, margins 33 | 1320)',
      "  at the window's edges at both widths · 0 · moving, left out · 0",
      '  ✗ to one side · div#3 · nothing beside it, margins 33 | 1170 → 33 | 3090',
      '  1 of 3 go another way: div#3 x 33–750 → 33–750',
    ]);
    expect(formatHold('/@1920', { error: 'boom' })).toEqual(['hold /@1920 · read failed: boom']);
    expect(formatResults({ measure: {}, sweep: {}, hold: { '/@1920': job } }, { pages: ['/'], sweep: null })).toContain('hold / · 1920 → 2560 px');
  });
});
