import { describe, expect, test } from 'vitest';

import {
  COMPARE_SHEET_WIDTH,
  CONSENT_PASS_FN,
  CONSENT_REPORT_MARK,
  consentButtonRank,
  consentReportLines,
  parseConsentReport,
  DEFAULT_ELEMENT_WAIT_MS,
  DEFAULT_FRAME_INTERVAL_MS,
  DEFAULT_VIEWPORTS,
  INSTANT_SCROLL_CSS,
  MOTION_INSTANT_MS,
  MOTION_REPORT_MARK,
  parseScrollReport,
  scrollLine,
  scrollWalk,
  frameStats,
  softwareRenderer,
  WATCH_MOTION_FN,
  motionLine,
  parseMotionReport,
  PAGE_SCROLLER_FN,
  SCROLL_SETTLE_CAP_MS,
  buildCompareHtml,
  isNumberedCapture,
  SWEEP_SETTLE_MS,
  parseElementGroup,
  joinInjectedCss,
  buildRunCode,
  HIDE_FIXED_OUTSIDE_FN,
  captureName,
  compareLabel,
  elementPrefix,
  pageStem,
  pageUrl,
  parseArgs,
  parseCompareSpec,
  parseViewport,
  planCaptures,
  resolveCompareImages,
} from './mockShotsLib.mjs';

/** The dev chrome CSS of a framework preset, as the CLI passes it in. */
const HIDE_DEV_TOOLBAR_CSS = 'dev-toolbar{display:none!important}';

describe('parseArgs', () => {
  test('a dir with pages uses the default viewports and session', () => {
    const o = parseArgs(['/tmp/mock', '--pages', 'd1.html,d2.html']);
    expect(o.dir).toBe('/tmp/mock');
    expect(o.pages).toEqual(['d1.html', 'd2.html']);
    expect(o.viewports).toEqual(DEFAULT_VIEWPORTS);
    expect(o.session).toBe(`mock-shots-${process.pid}`);
    expect(o.port).toBe(0);
    expect(o.compare).toBeNull();
  });

  test('viewports, session, port, out and compare are read', () => {
    const o = parseArgs([
      'm', '--pages', 'a.html', '--viewports', '1920x1080', '--session', 's1', '--port', '4871',
      '--out', '/x/shots', '--compare', 'sheet:a@1920-first,/abs/ref.png',
    ]);
    expect(o.viewports).toEqual(['1920x1080']);
    expect(o.session).toBe('s1');
    expect(o.port).toBe(4871);
    expect(o.out).toBe('/x/shots');
    expect(o.compare).toEqual({ name: 'sheet', images: ['a@1920-first', '/abs/ref.png'] });
  });

  test('a second --compare in one call is refused rather than overwriting the first sheet', () => {
    const o = parseArgs(['m', '--compare', 'one:/a.png', '--compare', 'two:/b.png']);
    expect(o.error).toMatch(/one --compare per call/);
  });

  test('--base takes a running site and --slices asks for viewport-height slices', () => {
    const o = parseArgs(['/tmp/shots', '--base', 'http://localhost:5302/', '--pages', '/,/pricing,/features/invoices/', '--slices']);
    expect(o.base).toBe('http://localhost:5302');
    expect(o.pages).toEqual(['/', '/pricing', '/features/invoices/']);
    expect(o.slices).toBe(true);
    expect(parseArgs(['/tmp/shots', '--base', 'localhost:5302', '--pages', '/']).error).toMatch(/server URL/);
    expect(parseArgs(['/tmp/shots', '--base', 'http://h', '--pages', 'd1.html']).error).toMatch(/path starting with/);
  });

  test('refuses a missing dir, two dirs, a bad viewport, an unknown flag and an idle run', () => {
    expect(parseArgs(['--pages', 'a.html']).error).toMatch(/one <dir>/);
    expect(parseArgs(['a', 'b', '--pages', 'a.html']).error).toMatch(/one <dir>/);
    expect(parseArgs(['m', '--pages', 'a.html', '--viewports', 'wide']).error).toMatch(/WIDTHxHEIGHT/);
    expect(parseArgs(['m', '--pages', 'a.html', '--bogus']).error).toMatch(/unknown option/);
    expect(parseArgs(['m']).error).toMatch(/nothing to do/);
    expect(parseArgs(['m', '--pages', 'a.html', '--port', 'x']).error).toMatch(/port/);
  });
});

describe("the surface's viewports", () => {
  test('stand in for the built-in default, and --viewports still wins', () => {
    expect(parseArgs(['m', '--pages', 'a.html'], { viewports: ['1440x900'] }).viewports).toEqual(['1440x900']);
    expect(parseArgs(['m', '--pages', 'a.html', '--viewports', '390x844'], { viewports: ['1440x900'] }).viewports).toEqual(['390x844']);
  });
});

describe('viewports and names', () => {
  test('parseViewport accepts WIDTHxHEIGHT only', () => {
    expect(parseViewport('1366x768')).toEqual({ width: 1366, height: 768 });
    expect(parseViewport('390x844')).toEqual({ width: 390, height: 844 });
    expect(parseViewport('1366')).toBeNull();
    expect(parseViewport('13x7')).toBeNull();
  });

  test('pageStem drops the extension and flattens folders', () => {
    expect(pageStem('d1.html')).toBe('d1');
    expect(pageStem('dir/sub/page.htm')).toBe('dir-sub-page');
    expect(pageStem('odd name!.html')).toBe('odd_name_');
  });

  test('pageStem names a site path by its segments, the root as index, without a query', () => {
    expect(pageStem('/')).toBe('index');
    expect(pageStem('/features/invoices/')).toBe('features-invoices');
    expect(pageStem('/tools/rate-check/?v=1&x=2')).toBe('tools-rate-check');
    expect(pageUrl('/pricing', { base: 'http://localhost:5302', serverUrl: 'http://127.0.0.1:1' })).toBe('http://localhost:5302/pricing');
    expect(pageUrl('d1.html', { base: null, serverUrl: 'http://127.0.0.1:1' })).toBe('http://127.0.0.1:1/d1.html');
  });

  test('captureName follows <stem>-<width>-<kind>.png', () => {
    expect(captureName('d1.html', '1366x768', 'first')).toBe('d1-1366-first.png');
    expect(captureName('d1.html', { width: 390 }, 'full')).toBe('d1-390-full.png');
  });

  test('planCaptures yields first and full per page and viewport, in order', () => {
    const plan = planCaptures(['a.html', 'b.html'], ['1366x768', '390x844']);
    expect(plan.map((c) => c.file)).toEqual([
      'a-1366-first.png', 'a-1366-full.png', 'a-390-first.png', 'a-390-full.png',
      'b-1366-first.png', 'b-1366-full.png', 'b-390-first.png', 'b-390-full.png',
    ]);
    expect(plan[0].viewport).toEqual({ width: 1366, height: 768 });
  });
});

describe('comparison sheet', () => {
  test('parseCompareSpec splits the name from the images', () => {
    expect(parseCompareSpec('sheet:a.png,b.png')).toEqual({ name: 'sheet', images: ['a.png', 'b.png'] });
    expect(parseCompareSpec('a.png').error).toMatch(/NAME:/);
    expect(parseCompareSpec('bad name:a.png').error).toMatch(/letters/);
    expect(parseCompareSpec('x:').error).toMatch(/at least one/);
  });

  test('resolveCompareImages maps capture references to paths and leaves paths alone', () => {
    expect(resolveCompareImages(['d1@1366-first', '/abs/ref.png', 'rel/cur.png'], '/m/shots')).toEqual([
      '/m/shots/d1-1366-first.png', '/abs/ref.png', 'rel/cur.png',
    ]);
  });

  test('compareLabel is the file name without its extension', () => {
    expect(compareLabel('/a/b/home-1366-first.png')).toBe('home-1366-first');
    expect(compareLabel('ref.jpg')).toBe('ref');
  });

  test('buildCompareHtml renders one labelled cell per image and escapes', () => {
    const html = buildCompareHtml([
      { label: 'A <now>', src: 'x"y.png' },
      { label: 'B', src: 'b.png' },
    ]);
    expect(html).toContain('<h4>A &lt;now&gt;</h4>');
    expect(html).toContain('src="x&quot;y.png"');
    expect((html.match(/<div class="c">/g) || []).length).toBe(2);
  });
});

describe('--sweep', () => {
  test('needs --element, and stands alone beside --frames and --dismiss-consent', () => {
    expect(parseArgs(['m', '--pages', 'd.html', '--sweep']).error).toMatch(/--sweep needs --element/);
    expect(parseArgs(['m', '--pages', 'd.html', '--element', 'canvas', '--sweep', '--frames', '4']).error).toMatch(/without --frames/);
    expect(parseArgs(['m', '--pages', 'd.html', '--element', 'canvas', '--sweep', '--dismiss-consent']).error).toMatch(/without --frames/);
    expect(parseArgs(['m', '--pages', 'd.html', '--element', 'canvas', '--sweep']).sweep).toBe(true);
  });

  test('moves the pointer across each match and captures it settled at the left, the centre and the right', () => {
    const code = buildRunCode({
      baseUrl: 'http://h',
      element: '.hero canvas',
      sweep: true,
      captures: planCaptures(['/'], ['1366x768']),
      shotsDir: '/s',
      compare: null,
    });
    expect(code).toContain('page.mouse.move(box.x + box.width * at, box.y + box.height / 2, { steps: 12 })');
    expect(code).toContain(`page.waitForTimeout(${SWEEP_SETTLE_MS})`);
    expect(code).toContain('[["left",0.1],["centre",0.5],["right",0.9]]');
    expect(code).toContain("'-' + name + '.png'");
    expect(() => new Function(`return (${code})`)).not.toThrow();
    expect(buildRunCode({ baseUrl: 'http://h', element: 'canvas', captures: [], shotsDir: '/s', compare: null })).not.toContain('page.mouse.move');
  });

  test('its captures are listed with the match they belong to', () => {
    expect(isNumberedCapture('index-1366-el01-left.png', 'index-1366-el')).toBe(true);
    expect(isNumberedCapture('index-1366-el01-right.png', 'index-1366-el')).toBe(true);
    expect(isNumberedCapture('index-1366-el01-up.png', 'index-1366-el')).toBe(false);
  });
});

describe('buildRunCode', () => {
  test('bakes one step per page and viewport with both file paths, and the sheet when asked', () => {
    const captures = planCaptures(['d1.html'], ['1366x768']);
    const code = buildRunCode({
      baseUrl: 'http://localhost:4871',
      captures,
      shotsDir: '/m/shots',
      compare: { htmlFile: '_compare-sheet.html', pngPath: '/m/shots/sheet.png' },
    });
    expect(code.startsWith('async page => {')).toBe(true);
    expect(code).toContain('"first":"/m/shots/d1-1366-first.png"');
    expect(code).toContain('"full":"/m/shots/d1-1366-full.png"');
    expect(code).toContain(`width: ${COMPARE_SHEET_WIDTH}`);
    expect(code).toContain('_compare-sheet.html');
    expect(code).toContain('"/m/shots/sheet.png"');
    // The code is JavaScript: it must at least parse.
    expect(() => new Function(`return (${code})`)).not.toThrow();
  });

  test('omits the sheet when no comparison was asked for', () => {
    const code = buildRunCode({ baseUrl: 'http://h', captures: [], shotsDir: '/s', compare: null });
    expect(code).not.toContain('_compare');
  });

  test('with --base loads each page from that site, and with --slices bakes a slice prefix per step', () => {
    const captures = planCaptures(['/', '/pricing'], ['1366x768']);
    const code = buildRunCode({ baseUrl: 'http://127.0.0.1:1', base: 'http://localhost:5302', slices: true, captures, shotsDir: '/s', compare: null });
    expect(code).toContain('"url":"http://localhost:5302/"');
    expect(code).toContain('"url":"http://localhost:5302/pricing"');
    expect(code).toContain('"slicePrefix":"/s/index-1366-s"');
    expect(code).toContain('"slicePrefix":"/s/pricing-1366-s"');
    expect(code).toContain("padStart(2, '0')");
    expect(() => new Function(`return (${code})`)).not.toThrow();
    const mock = buildRunCode({ baseUrl: 'http://127.0.0.1:1', captures: planCaptures(['d1.html'], ['390x844']), shotsDir: '/s', compare: null });
    expect(mock).toContain('"url":"http://127.0.0.1:1/d1.html"');
    expect(mock).toContain('"slicePrefix":null');
  });

  test("hides the framework's dev chrome on every page it loads, before any capture", () => {
    const code = buildRunCode({ baseUrl: 'http://127.0.0.1:1', base: 'http://localhost:5302', hideCss: HIDE_DEV_TOOLBAR_CSS, captures: planCaptures(['/'], ['1366x768']), shotsDir: '/s', compare: null });
    const hide = code.indexOf(`addStyleTag({ content: ${JSON.stringify(HIDE_DEV_TOOLBAR_CSS)} })`);
    expect(hide).toBeGreaterThan(code.indexOf('page.goto(s.url'));
    expect(hide).toBeLessThan(code.indexOf('page.screenshot('));
  });

  test('a framework with no dev chrome adds no hiding rule', () => {
    const code = buildRunCode({ baseUrl: 'http://127.0.0.1:1', captures: planCaptures(['d1.html'], ['1366x768']), shotsDir: '/s', compare: null });
    expect(code.split('addStyleTag').length - 1).toBe(1);
    expect(code).not.toContain('dev-toolbar');
  });

  test('turns smooth scrolling off before the scroll-through, and ends it by waiting for motion to stop', () => {
    const code = buildRunCode({ baseUrl: 'http://127.0.0.1:1', base: 'http://localhost:5302', captures: planCaptures(['/'], ['1366x768']), shotsDir: '/s', compare: null });
    expect(INSTANT_SCROLL_CSS).toContain('scroll-behavior:auto');
    const instant = code.indexOf(`addStyleTag({ content: ${JSON.stringify(INSTANT_SCROLL_CSS)} })`);
    expect(instant).toBeGreaterThan(code.indexOf('page.goto(s.url'));
    expect(instant).toBeLessThan(code.indexOf('window.__mockShotsScroll.to(yy)'));
    const settle = code.indexOf(`{ timeout: ${SCROLL_SETTLE_CAP_MS} }`);
    expect(settle).toBeGreaterThan(code.indexOf('window.__mockShotsScroll.to(yy)'));
    expect(settle).toBeLessThan(code.indexOf('page.screenshot('));
    expect(code).toContain('document.getAnimations()');
  });

  test('skips a page that answers 404, captures the rest, then fails naming it', async () => {
    const code = buildRunCode({
      baseUrl: 'http://127.0.0.1:1',
      base: 'http://localhost:5302',
      captures: planCaptures(['/features/invoice/', '/pricing/'], ['1366x768']),
      shotsDir: '/s',
      compare: null,
    });
    const shots = [];
    const page = {
      setViewportSize: async () => {},
      goto: async (url) => ({ status: () => (url.includes('invoice/') ? 404 : 200) }),
      waitForLoadState: async () => {},
      addInitScript: async () => {},
      addStyleTag: async () => {},
      waitForTimeout: async () => {},
      waitForFunction: async () => {},
      // no box scrolls here, and every measure is one screen
      evaluate: async (fn) => (String(fn).includes('.shown()') ? null : 768),
      screenshot: async ({ path }) => shots.push(path),
    };
    const run = (0, eval)(code);
    await expect(run(page)).rejects.toThrow('page not found: 404 http://localhost:5302/features/invoice/');
    expect(shots.some((p) => p.includes('pricing'))).toBe(true);
    expect(shots.some((p) => p.includes('invoice'))).toBe(false);
  });
});

describe('a page whose content scrolls inside a box', () => {
  /** A stand-in window: the page `doc` px high, and the boxes given, in a 1000 × 800 window. */
  const install = (doc, boxes) => {
    const els = boxes.map((b) => ({
      isConnected: true,
      scrollTop: 0,
      clientHeight: b.height,
      scrollHeight: b.content,
      overflowY: b.overflowY ?? 'auto',
      style: { setProperty() {} },
      getBoundingClientRect: () => ({ left: 0, top: b.top ?? 0, right: b.width, bottom: (b.top ?? 0) + b.height }),
      checkVisibility: () => !b.hidden,
    }));
    const window = { scrollY: 0, scrollTo(_, y) { this.scrollY = y; } };
    const document = { documentElement: { scrollHeight: doc }, querySelectorAll: () => els };
    new Function('window', 'document', 'innerWidth', 'innerHeight', 'getComputedStyle', `(${PAGE_SCROLLER_FN})()`)(window, document, 1000, 800, (el) => el);
    return { scroll: window.__mockShotsScroll, window, els };
  };

  test('the box is scrolled where the page stands still, and measured as the page would be', () => {
    const { scroll, window, els } = install(800, [{ width: 1000, height: 740, top: 60, content: 5000 }]);
    expect(scroll.box()).toBe(els[0]);
    scroll.to(900);
    expect(els[0].scrollTop).toBe(900);
    expect(window.scrollY).toBe(0);
    expect(scroll.y()).toBe(900);
    expect(scroll.max()).toBe(4260);
    expect(scroll.height()).toBe(5000);
    expect(scroll.view()).toBe(740);
    expect(scroll.shown()).toEqual({ left: 0, top: 60, width: 1000, height: 740 });
  });

  test('the window is scrolled on every other page: one that scrolls itself, a small, hidden or fixed list', () => {
    const list = { width: 1000, height: 800, content: 5000 };
    for (const [doc, box] of [[6000, list], [800, { ...list, width: 300 }], [800, { ...list, hidden: true }], [800, { ...list, overflowY: 'hidden' }], [800, { ...list, content: 800 }]]) {
      const { scroll, window } = install(doc, [box]);
      expect(scroll.box()).toBeNull();
      scroll.to(100);
      expect(window.scrollY).toBe(100);
      expect(scroll.height()).toBe(doc);
      expect(scroll.shown()).toBeNull();
    }
  });

  test('every step of a capture scrolls by it, and the full page is laid together from the box\'s screens', () => {
    for (const extra of [{ slices: true }, { element: '.x' }, { element: '.x', frames: 4 }, { element: '.x', scrollFrames: 4 }]) {
      const code = buildRunCode({ baseUrl: 'http://h', captures: planCaptures(['d.html'], ['1366x768']), shotsDir: '/s', compare: null, ...extra });
      expect(() => new Function(`return (${code})`)).not.toThrow();
      expect(code.replace(PAGE_SCROLLER_FN, '')).not.toContain('window.scrollTo(');
      expect(code.indexOf('page.addInitScript(')).toBeLessThan(code.indexOf('page.goto('));
      expect(code).toContain('page.context().newPage()');
    }
  });
});

describe('--element: every match captured alone', () => {
  test('reads the selector and the wait, and refuses a missing selector or a bad wait', () => {
    const o = parseArgs(['d', '--base', 'http://localhost:5302', '--pages', '/', '--element', 'figure.vig', '--element-wait', '4500']);
    expect(o.element).toBe('figure.vig');
    expect(o.elementWait).toBe(4500);
    expect(parseArgs(['d', '--pages', 'a.html']).elementWait).toBe(DEFAULT_ELEMENT_WAIT_MS);
    expect(parseArgs(['d', '--pages', 'a.html', '--element']).error).toMatch(/selector/);
    expect(parseArgs(['d', '--pages', 'a.html', '--element-wait', 'soon']).error).toMatch(/milliseconds/);
  });

  test('names the captures <stem>-<width>-elNN in document order', () => {
    expect(elementPrefix('/features/invoices/', '1366x768')).toBe('features-invoices-1366-el');
    expect(elementPrefix('/', { width: 390 })).toBe('index-390-el');
  });

  test('scrolls each match into view and waits for motion to stop, at most the wait, before its screenshot', () => {
    const code = buildRunCode({
      baseUrl: 'http://127.0.0.1:1', base: 'http://localhost:5302', element: 'figure.vig', elementWait: 4500,
      captures: planCaptures(['/'], ['1366x768']), shotsDir: '/s', compare: null,
    });
    expect(code).toContain('"elGroups":[{"selector":"figure.vig","prefix":"/s/index-1366-el"}]');
    expect(code).toContain('page.locator(g.selector)');
    const scroll = code.indexOf("scrollIntoView({ block: 'center' })");
    expect(scroll).toBeGreaterThan(0);
    expect(code.indexOf('{ timeout: 4500 }')).toBeGreaterThan(scroll);
    expect(code.indexOf('el.screenshot(')).toBeGreaterThan(code.indexOf('{ timeout: 4500 }'));
    expect(() => new Function(`return (${code})`)).not.toThrow();
    const none = buildRunCode({ baseUrl: 'http://127.0.0.1:1', captures: planCaptures(['d1.html'], ['390x844']), shotsDir: '/s', compare: null });
    expect(none).toContain('"elGroups":null');
  });
});

describe('--element groups: several selectors from one load', () => {
  test('reads NAME=SELECTOR, keeps a bare selector as el, and refuses a reserved or repeated name', () => {
    const o = parseArgs(['d', '--pages', '/', '--element', 'sections=section[aria-labelledby="docs-title"], footer.x', '--element', 'pictures=figure.y:has(img)']);
    expect(o.elements).toEqual([
      { name: 'sections', selector: 'section[aria-labelledby="docs-title"], footer.x' },
      { name: 'pictures', selector: 'figure.y:has(img)' },
    ]);
    expect(o.element).toBe('section[aria-labelledby="docs-title"], footer.x');
    expect(parseElementGroup('section[data-x="a=b"]')).toEqual({ name: 'el', selector: 'section[data-x="a=b"]' });
    expect(parseElementGroup('s=.x').error).toMatch(/reserved/);
    expect(parseArgs(['d', '--pages', '/', '--element', '.a', '--element', '.b']).error).toMatch(/twice/);
  });

  test('captures every group from the same load of each page and viewport', () => {
    const code = buildRunCode({
      baseUrl: 'http://127.0.0.1:1', base: 'http://localhost:5302',
      elements: [{ name: 'sections', selector: 'section' }, { name: 'pictures', selector: 'figure' }],
      captures: planCaptures(['/'], ['1366x768']), shotsDir: '/s', compare: null,
    });
    expect(code).toContain('{"selector":"section","prefix":"/s/index-1366-sections"},{"selector":"figure","prefix":"/s/index-1366-pictures"}');
    expect(code.match(/page\.goto\(s\.url/g)).toHaveLength(1);
    expect(code).toContain('for (const g of s.elGroups)');
    expect(() => new Function(`return (${code})`)).not.toThrow();
  });

  test('lists a prefix\'s numbered captures exactly, never another group\'s or the slices\'', () => {
    expect(isNumberedCapture('index-1366-el01.png', 'index-1366-el')).toBe(true);
    expect(isNumberedCapture('index-1366-el03-f02.png', 'index-1366-el')).toBe(true);
    expect(isNumberedCapture('index-1366-elements01.png', 'index-1366-el')).toBe(false);
    expect(isNumberedCapture('index-1366-sections01.png', 'index-1366-s')).toBe(false);
    expect(isNumberedCapture('index-1366-s04.png', 'index-1366-s')).toBe(true);
    expect(elementPrefix('/', '1366x768', 'sections')).toBe('index-1366-sections');
  });
});

describe('--element hides a floating header over the match', () => {
  test('hides fixed and sticky elements outside the match right before each shot, and restores them after', () => {
    const code = buildRunCode({
      baseUrl: 'http://127.0.0.1:1', base: 'http://localhost:5302', element: 'figure.vig',
      captures: planCaptures(['/'], ['1366x768']), shotsDir: '/s', compare: null,
    });
    const each = code.slice(code.indexOf('if (s.elGroups)'));
    const hide = each.indexOf('data-mockshots-hidden');
    const shot = each.indexOf('el.screenshot(');
    expect(hide).toBeGreaterThan(each.indexOf('{ timeout: 3000 }'));
    expect(shot).toBeGreaterThan(hide);
    expect(each.indexOf('removeAttribute', shot)).toBeGreaterThan(shot);
    expect(() => new Function(`return (${code})`)).not.toThrow();
  });

  test('--keep-fixed leaves them in place, and the frames path hides them too', () => {
    expect(parseArgs(['d', '--pages', 'a.html', '--element', '.x', '--keep-fixed']).keepFixed).toBe(true);
    expect(parseArgs(['d', '--pages', 'a.html']).keepFixed).toBe(false);
    const kept = buildRunCode({
      baseUrl: 'http://127.0.0.1:1', element: '.x', keepFixed: true,
      captures: planCaptures(['d.html'], ['390x844']), shotsDir: '/s', compare: null,
    });
    expect(kept.slice(kept.indexOf('if (s.elGroups)'))).not.toContain('data-mockshots-hidden');
    const strip = buildRunCode({
      baseUrl: 'http://127.0.0.1:1', element: '.x', frames: 4,
      captures: planCaptures(['d.html'], ['390x844']), shotsDir: '/s', compare: null,
    });
    const film = strip.slice(strip.indexOf('if (s.elGroups)'));
    expect(film.indexOf('data-mockshots-hidden')).toBeGreaterThan(0);
    expect(film.indexOf('data-mockshots-hidden')).toBeLessThan(film.indexOf("'-f'"));
  });

  test('the hide function skips the match, its ancestors and its descendants', () => {
    const fn = new Function(`return (${HIDE_FIXED_OUTSIDE_FN})`)();
    const mk = (pos, kids = []) => {
      const n = { pos, kids, parent: null, style: { v: '', setProperty(_, val) { this.v = val; }, getPropertyValue() { return ''; } }, attrs: {},
        setAttribute(k, v) { this.attrs[k] = v; },
        contains(o) { for (let x = o; x; x = x.parent) if (x === this) return true; return false; } };
      kids.forEach((k) => { k.parent = n; });
      return n;
    };
    const header = mk('fixed');
    const target = mk('static');
    const stickyInside = mk('sticky');
    target.kids.push(stickyInside); stickyInside.parent = target;
    const wrapper = mk('sticky', [target]);
    const all = [header, wrapper, target, stickyInside];
    globalThis.document = { querySelectorAll: () => all };
    globalThis.getComputedStyle = (n) => ({ position: n.pos });
    try {
      expect(fn(target)).toBe(1);
      expect(header.style.v).toBe('hidden');
      expect(wrapper.style.v).toBe('');
      expect(stickyInside.style.v).toBe('');
    } finally {
      delete globalThis.document;
      delete globalThis.getComputedStyle;
    }
  });
});

describe('--frames: a filmstrip of each element', () => {
  test('reads the count and the interval, and refuses frames without an element or out of range', () => {
    const o = parseArgs(['d', '--pages', 'a.html', '--element', '.loop', '--frames', '8', '--frame-interval', '250']);
    expect(o.frames).toBe(8);
    expect(o.frameInterval).toBe(250);
    const plain = parseArgs(['d', '--pages', 'a.html']);
    expect(plain.frames).toBe(0);
    expect(plain.frameInterval).toBe(DEFAULT_FRAME_INTERVAL_MS);
    expect(parseArgs(['d', '--pages', 'a.html', '--frames', '8']).error).toMatch(/--element/);
    expect(parseArgs(['d', '--pages', 'a.html', '--element', '.x', '--frames', '1']).error).toMatch(/2–60/);
    expect(parseArgs(['d', '--pages', 'a.html', '--element', '.x', '--frames', '4', '--frame-interval', '10']).error).toMatch(/50–10000/);
  });

  test('films each match from its first moment: its resting place read, the page reloaded with its animations held, run an interval between frames', () => {
    const args = {
      baseUrl: 'http://127.0.0.1:1', element: '.loop', elementWait: 3000, frames: 4, frameInterval: 500,
      captures: planCaptures(['d1.html'], ['1366x768']), shotsDir: '/s', compare: null,
    };
    const code = buildRunCode(args);
    const film = code.slice(code.indexOf('if (s.elGroups)'));
    const hold = "'Animation.setPlaybackRate', { playbackRate: 0 }";
    const run = "'Animation.setPlaybackRate', { playbackRate: 1 }";
    // Where it rests, then held before the load, so a motion shorter than the load's waits is not over.
    expect(film.indexOf('rests.push(')).toBeLessThan(film.indexOf('page.goto(s.url'));
    expect(film.indexOf(hold)).toBeLessThan(film.indexOf('page.goto(s.url'));
    const frames = film.slice(film.indexOf('for (let f = 0; f < 4; f += 1)'));
    expect(frames.indexOf(run)).toBeLessThan(frames.indexOf('waitForTimeout(500)'));
    expect(frames.indexOf('waitForTimeout(500)')).toBeLessThan(frames.indexOf(hold));
    // The part of the window it rests in, never its own screenshot, which waits for it to stop.
    expect(frames).toContain("'-f' + String(f + 1).padStart(2, '0') + '.png', clip, fullPage: whole }");
    expect(film).not.toContain('el.screenshot(');
    // What is left of the 3000 ms wait after three 500 ms gaps.
    expect(film).toContain('await page.waitForTimeout(1500);');
    expect(() => new Function(`return (${code})`)).not.toThrow();
    // A visitor who asks for reduced motion sees the page unheld; another site's page is filmed as it plays.
    expect(buildRunCode({ ...args, reducedMotion: true })).not.toContain('setPlaybackRate');
    const other = buildRunCode({ ...args, dismissConsent: true });
    expect(other).not.toContain('setPlaybackRate');
    expect(other).toContain('el.screenshot(');
  });


  test('--reduced-motion with --frames opens the page as such a visitor does, and watches from before its scripts', () => {
    expect(parseArgs(['d', '--pages', 'a.html', '--element', '.x', '--frames', '4', '--reduced-motion', '--dismiss-consent']).error).toMatch(/one of them/);
    expect(parseArgs(['d', '--pages', 'a.html', '--element', '.x', '--frames', '4', '--reduced-motion']).reducedMotion).toBe(true);
    const args = { baseUrl: 'http://127.0.0.1:1', element: '.loop', frames: 4, captures: planCaptures(['d1.html'], ['1366x768']), shotsDir: '/s', compare: null };
    const code = buildRunCode({ ...args, reducedMotion: true });
    expect(code.indexOf("emulateMedia({ reducedMotion: 'reduce' })")).toBeLessThan(code.indexOf('page.goto('));
    expect(code.indexOf('page.addInitScript(')).toBeLessThan(code.indexOf('page.goto('));
    expect(code).toContain(`}, ${MOTION_INSTANT_MS});`);
    expect(code).toContain(`return ${JSON.stringify(MOTION_REPORT_MARK)}`);
    expect(() => new Function(`return (${code})`)).not.toThrow();
    expect(() => new Function(`return (${WATCH_MOTION_FN})`)).not.toThrow();
    // SVG's own animations start no CSS or Web Animation; a short one shows in no frame either.
    expect(WATCH_MOTION_FN).toContain("addEventListener('beginEvent'");
    const plain = buildRunCode(args);
    expect(plain).not.toContain('emulateMedia');
    expect(plain).not.toContain('motionReport');
  });

  test('its report says of each piece whether it stands still, and why it does not', () => {
    const report = [{ tag: '/s/d1-1366-el01', count: 0, longest: 0 }];
    expect(parseMotionReport(`### Result\n${JSON.stringify(MOTION_REPORT_MARK + JSON.stringify(report))}\n### Ran`)).toEqual(report);
    expect(parseMotionReport('### Result\nundefined')).toBe(null);
    expect(motionLine({ tag: 'el01', count: 0, longest: 0 }, true)).toBe('reduced motion, el01: stands still');
    expect(motionLine({ tag: 'el01', count: 1, longest: 1200 }, true)).toBe('reduced motion, el01: MOVES (1 animation ran, the longest 1200 ms)');
    expect(motionLine({ tag: 'el01', count: 2, longest: null }, false)).toBe('reduced motion, el01: MOVES (2 animations ran, the longest endless; its frames differ)');
    expect(motionLine({ tag: 'el01', count: 0, longest: 0 }, false)).toBe('reduced motion, el01: MOVES (its frames differ)');
  });

  test('a filmstrip longer than the wait leaves no wait before the capture at rest', () => {
    const code = buildRunCode({
      baseUrl: 'http://127.0.0.1:1', element: '.loop', elementWait: 1000, frames: 10, frameInterval: 400,
      captures: planCaptures(['d1.html'], ['1366x768']), shotsDir: '/s', compare: null,
    });
    expect(code).toContain('await page.waitForTimeout(0);');
  });
});

describe('--css: a stylesheet added to every page before it is captured', () => {
  const HIDE = '.hero__words > *{visibility:hidden!important}';

  test('parseArgs collects repeated --css rules and --css-file paths in order', () => {
    const opts = parseArgs(['dir', '--pages', 'a.html', '--css', HIDE, '--css-file', 'x.css', '--css', 'html{font-size:16px}']);
    expect(opts.css).toEqual([HIDE, 'html{font-size:16px}']);
    expect(opts.cssFiles).toEqual(['x.css']);
    expect(parseArgs(['dir', '--pages', 'a.html']).css).toEqual([]);
    expect(parseArgs(['dir', '--pages', 'a.html', '--css']).error).toMatch(/--css needs/);
    expect(parseArgs(['dir', '--pages', 'a.html', '--css-file']).error).toMatch(/--css-file needs/);
  });

  test('joinInjectedCss puts the rules first, then each file, and drops blanks', () => {
    expect(joinInjectedCss([HIDE, '  '], ['a{color:red}\n', ''])).toBe(`${HIDE}\na{color:red}`);
    expect(joinInjectedCss()).toBe('');
  });

  test('the stylesheet is added after the page loads and before the first capture', () => {
    const code = buildRunCode({
      baseUrl: 'http://127.0.0.1:1',
      base: 'http://localhost:5302',
      css: HIDE,
      hideCss: HIDE_DEV_TOOLBAR_CSS,
      captures: planCaptures(['/'], ['1366x768']),
      shotsDir: '/s',
      compare: null,
    });
    const added = code.indexOf(JSON.stringify(HIDE));
    expect(added).toBeGreaterThan(code.indexOf('page.goto(s.url'));
    expect(added).toBeGreaterThan(code.indexOf(JSON.stringify(HIDE_DEV_TOOLBAR_CSS)));
    expect(added).toBeLessThan(code.indexOf('page.screenshot'));
  });

  test('a filmstrip reloads the page, so the stylesheet is added again there', () => {
    const code = buildRunCode({
      baseUrl: 'http://127.0.0.1:1',
      element: 'figure.win',
      frames: 3,
      css: HIDE,
      captures: planCaptures(['d1.html'], ['1366x768']),
      shotsDir: '/s',
      compare: null,
    });
    expect(code.split(JSON.stringify(HIDE)).length - 1).toBe(2);
  });

  test('without --css the page script carries only the dev-toolbar and instant-scroll rules, and the sheet never gets one', () => {
    const plain = buildRunCode({ baseUrl: 'http://127.0.0.1:1', hideCss: HIDE_DEV_TOOLBAR_CSS, captures: planCaptures(['d1.html'], ['390x844']), shotsDir: '/s', compare: null });
    expect(plain.split('addStyleTag').length - 1).toBe(2);
    const sheet = buildRunCode({ baseUrl: 'http://h', css: HIDE, captures: [], shotsDir: '/s', compare: { htmlFile: '_compare-x.html', pngPath: '/s/x.png' } });
    // The rule sits in the per-page loop only, before the sheet's own load.
    expect(sheet.split(JSON.stringify(HIDE)).length - 1).toBe(1);
    expect(sheet.indexOf(JSON.stringify(HIDE))).toBeLessThan(sheet.indexOf('_compare-x.html'));
  });
});

describe("--dismiss-consent: another site's cookie or consent dialog closed before the capture", () => {
  const run = (extra = {}) =>
    buildRunCode({
      baseUrl: 'http://127.0.0.1:1',
      base: 'https://example.com',
      css: '.x{color:red}',
      hideCss: HIDE_DEV_TOOLBAR_CSS,
      captures: planCaptures(['/'], ['1366x768']),
      shotsDir: '/s',
      compare: null,
      ...extra,
    });

  test('parseArgs takes the flag; it is off by default', () => {
    expect(parseArgs(['dir', '--base', 'https://example.com', '--pages', '/', '--dismiss-consent']).dismissConsent).toBe(true);
    expect(parseArgs(['dir', '--pages', 'a.html']).dismissConsent).toBe(false);
  });

  test('a refusal outranks an acceptance, which outranks a bare close', () => {
    for (const t of ['Reject All', 'Decline', 'Deny', 'Only necessary cookies', 'Use necessary cookies only', 'Continue without accepting', 'Reject optional cookies']) {
      expect(consentButtonRank(t), t).toBe(3);
    }
    for (const t of ['Accept All Cookies', 'Allow all', 'I agree', 'Yes, I agree', 'Got it', 'OK']) expect(consentButtonRank(t), t).toBe(2);
    for (const t of ['Close', '×', 'Dismiss cookie notice']) expect(consentButtonRank(t), t).toBe(1);
  });

  test('settings, policy links, paywalls and sentences are never pressed', () => {
    for (const t of ['Cookie Settings', 'Manage preferences', 'Customize', 'Cookie Policy', 'Reject all and subscribe', 'Accept and sign in', 'Sign up', '', 'We use cookies to make this site work and to measure how it is used by everyone']) {
      expect(consentButtonRank(t), t).toBe(0);
    }
  });

  test('the page pass carries its ranking with it, so it runs in the page alone', () => {
    expect(CONSENT_PASS_FN).toContain('function consentButtonRank(');
    expect(CONSENT_PASS_FN).toContain('function consentPass(');
    expect(() => new Function(`return (${CONSENT_PASS_FN});`)).not.toThrow();
  });

  test('the dialog is pressed after the load and before any stylesheet, and hidden again after the scroll-through', () => {
    const code = run({ dismissConsent: true });
    const press = code.indexOf('await dismissConsent(s, true);');
    expect(press).toBeGreaterThan(code.indexOf('page.goto(s.url'));
    expect(press).toBeLessThan(code.indexOf(JSON.stringify(HIDE_DEV_TOOLBAR_CSS)));
    expect(press).toBeLessThan(code.indexOf(JSON.stringify(INSTANT_SCROLL_CSS)));
    const hides = code.split('await dismissConsent(s, false);').length - 1;
    expect(hides).toBe(2);
    expect(code.lastIndexOf('await dismissConsent(s, false);')).toBeLessThan(code.indexOf('page.screenshot'));
    expect(code.lastIndexOf('await dismissConsent(s, false);')).toBeGreaterThan(code.indexOf('window.__mockShotsScroll.to(yy)'));
    expect(code).toContain(`return ${JSON.stringify(CONSENT_REPORT_MARK)} + JSON.stringify(consentReport);`);
  });

  test('a filmstrip reloads the page, so the dialog is pressed again there', () => {
    const code = run({ dismissConsent: true, element: 'figure.win', frames: 3 });
    expect(code.split('await dismissConsent(s, true);').length - 1).toBe(2);
  });

  test('without the flag the page script holds none of it', () => {
    const code = run();
    expect(code).not.toContain('dismissConsent');
    expect(code).not.toContain(CONSENT_REPORT_MARK);
  });

  test('the report is read from run-code output, JSON-encoded or raw, and printed one line per page and width', () => {
    const report = [
      { url: 'https://example.com/', width: 1366, pressed: 'Reject All', hidden: 0 },
      { url: 'https://example.com/', width: 390, pressed: null, hidden: 2 },
    ];
    const raw = `${CONSENT_REPORT_MARK}${JSON.stringify(report)}`;
    expect(parseConsentReport(`### Result\n${JSON.stringify(raw)}\n### Ran Playwright code\n…`)).toEqual(report);
    expect(parseConsentReport(raw)).toEqual(report);
    expect(parseConsentReport('### Result\nundefined')).toBeNull();
    expect(consentReportLines(report)).toEqual([
      'consent dialog on https://example.com/ at 1366: pressed "Reject All"',
      'consent dialog on https://example.com/ at 390: hid 2 elements',
    ]);
    expect(consentReportLines(null)).toEqual([]);
  });
});

describe('--scroll-frames', () => {
  test('needs --element, a count, and stands alone beside --frames, --sweep and --dismiss-consent', () => {
    expect(parseArgs(['m', '--pages', 'd.html', '--scroll-frames', '6']).error).toMatch(/needs --element/);
    expect(parseArgs(['m', '--pages', 'd.html', '--element', '.x', '--scroll-frames', '1']).error).toMatch(/2–60/);
    expect(parseArgs(['m', '--pages', 'd.html', '--element', '.x', '--scroll-frames', '6', '--frames', '4']).error).toMatch(/capture of its own/);
    expect(parseArgs(['m', '--pages', 'd.html', '--element', '.x', '--scroll-frames', '6', '--sweep']).error).toMatch(/capture of its own/);
    expect(parseArgs(['m', '--pages', 'd.html', '--element', '.x', '--scroll-frames', '6', '--dismiss-consent']).error).toMatch(/capture of its own/);
    expect(parseArgs(['m', '--pages', 'd.html', '--element', '.x', '--scroll-frames', '6']).scrollFrames).toBe(6);
    expect(parseArgs(['m', '--pages', 'd.html', '--element', '.x', '--scroll-frames', '6', '--reduced-motion']).reducedMotion).toBe(true);
  });

  test('--reduced-motion alone opens every page as such a visitor sees it, and reports no motion', () => {
    const opts = parseArgs(['m', '--pages', 'd.html', '--reduced-motion']);
    expect(opts.error).toBeUndefined();
    const code = buildRunCode({ baseUrl: 'http://localhost:1', reducedMotion: true, captures: planCaptures(['d.html'], ['1366x768']), shotsDir: '/s' });
    expect(code.indexOf("emulateMedia({ reducedMotion: 'reduce' })")).toBeLessThan(code.indexOf('page.goto('));
    expect(code).not.toContain('mock-shots-motion:');
  });

  test('films from where a piece first shows to where it last does, and measures how long the page held it', () => {
    // a stage held at the window's top for 900 px of scroll, then scrolled away
    const seen = [];
    for (let y = 0; y <= 2000; y += 20) {
      const top = y <= 900 ? 0 : 900 - y;
      seen.push([y, top, top + 900]);
    }
    const walk = scrollWalk(seen, 900, 5);
    expect(walk.start).toBe(0);
    expect(walk.end).toBe(1780);
    expect(walk.positions).toEqual([0, 445, 765, 890, 900, 1335, 1780]);
    expect(walk.heldPx).toBe(900);
    expect(walk.heldFrom).toBe(0);
  });

  test('a piece that scrolls with the page is held for nothing; one never shown gives no walk', () => {
    const seen = [];
    for (let y = 0; y <= 1000; y += 20) seen.push([y, 1200 - y, 1500 - y]);
    expect(scrollWalk(seen, 900, 3).heldPx).toBe(0);
    expect(scrollWalk([[0, 1000, 1200]], 900, 3)).toBeNull();
  });

  test('says how long it was held, in px and screens, and whether it moved with the page at rest', () => {
    expect(scrollLine({ tag: 'index-1440-hero01', heldPx: 900, heldFrom: 120, vh: 900, still: false })).toBe('scroll, index-1440-hero01: held for 900 px of scroll (1.00 screens, from 120 to 1020 px); MOVES at rest');
    expect(scrollLine({ tag: 'index-1440-seam01', heldPx: 0, vh: 900, still: true })).toBe('scroll, index-1440-seam01: held for 0 px of scroll (0.00 screens); still at rest');
    expect(scrollLine({ tag: 'h', heldPx: 900, heldFrom: 0, vh: 900, still: true, positions: [0, 450, 900] })).toBe('scroll, h: held for 900 px of scroll (1.00 screens, from 0 to 900 px); still at rest; frames at 0, 450, 900 px');
  });

  test('times the display frames of a wheel pass, and names one that stalls', () => {
    const smooth = Array(200).fill(16.7);
    expect(frameStats(smooth)).toEqual({ frames: 200, p95: 17, slowest: 17, slowShare: 0 });
    const stalls = [...Array(180).fill(16.7), ...Array(20).fill(250)];
    const f = frameStats(stalls);
    expect(f.p95).toBe(250);
    expect(f.slowShare).toBeCloseTo(0.1);
    expect(frameStats([])).toEqual({ frames: 0, p95: 0, slowest: 0, slowShare: 0 });
    expect(scrollLine({ tag: 'h', heldPx: 0, vh: 900, still: true, intervals: smooth })).toBe('scroll, h: held for 0 px of scroll (0.00 screens); still at rest; wheel-scrolled: 200 display frames, 95% within 17 ms, slowest 17 ms, 0% over 25 ms');
    expect(scrollLine({ tag: 'h', heldPx: 0, vh: 900, still: true, intervals: stalls, renderer: 'ANGLE (Apple, ANGLE Metal Renderer: Apple M2, Unspecified Version)' })).toContain('10% over 25 ms (STALLS)');
  });

  test('a browser that draws without a graphics processor has its frame times named, not judged', () => {
    expect(softwareRenderer('ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device (Subzero) (0x0000C0DE)), SwiftShader driver)')).toBe(true);
    expect(softwareRenderer('llvmpipe (LLVM 15.0.7, 256 bits)')).toBe(true);
    expect(softwareRenderer('')).toBe(true);
    expect(softwareRenderer('ANGLE (Apple, ANGLE Metal Renderer: Apple M2, Unspecified Version)')).toBe(false);
    const stalls = [...Array(180).fill(16.7), ...Array(20).fill(250)];
    const line = scrollLine({ tag: 'h', heldPx: 0, vh: 900, still: true, intervals: stalls, renderer: 'SwiftShader driver' });
    expect(line).toContain('(not judged: this browser draws without a graphics processor, SwiftShader driver)');
    expect(line).not.toContain('(STALLS)');
  });

  test('the run code walks, films each position and reports behind its mark', () => {
    const code = buildRunCode({ baseUrl: 'http://localhost:1', element: '.stage', scrollFrames: 4, captures: planCaptures(['d.html'], ['1440x900']), shotsDir: '/s' });
    expect(code).toContain("'-s' + String(f + 1)");
    expect(code).toContain('mock-shots-scroll:');
    expect(code).not.toContain('mock-shots-motion:');
    expect(code).toContain('page.mouse.wheel(0, 100)');
    expect(code).toContain('requestAnimationFrame(tick)');
    expect(code).toContain('UNMASKED_RENDERER_WEBGL');
    expect(parseScrollReport('### Result\n' + JSON.stringify('mock-shots-scroll:[{"tag":"/s/d-1440-el01","heldPx":900,"vh":900,"still":true}]'))).toEqual([{ tag: '/s/d-1440-el01', heldPx: 900, vh: 900, still: true }]);
    expect(isNumberedCapture('d-1440-el01-s03.png', 'd-1440-el')).toBe(true);
  });
});
