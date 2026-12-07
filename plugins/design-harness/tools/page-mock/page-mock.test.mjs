import { describe, expect, it } from 'vitest';
import { devStripOf } from '../../lib/browser/devStrip.mjs';
import astro from '../../lib/frameworks/astro.mjs';
import { addStyles, assetBaseFor, findElement, parsePageMockArgs, parseSelector, replaceElements, toStaticHtml } from './pageMockLib.mjs';

const BASE = 'http://localhost:5302';

describe('parsePageMockArgs', () => {
  it('reads every option', () => {
    const args = parsePageMockArgs([
      '--base', `${BASE}/`, '--page', 'features/', '--out', '/tmp/a.html',
      '--replace', '.hero__card=/tmp/f.html', '--css', '/tmp/a.css', '--strip-scripts',
    ]);
    expect(args).toEqual({
      base: BASE, page: '/features/', out: '/tmp/a.html',
      replaces: [{ selector: '.hero__card', file: '/tmp/f.html' }],
      css: ['/tmp/a.css'], stripScripts: true,
    });
  });
  it('refuses a missing base, a non-html out, a bad replace and an unreadable selector', () => {
    expect(parsePageMockArgs(['--page', '/', '--out', 'a.html']).error).toMatch(/--base/);
    expect(parsePageMockArgs(['--base', BASE, '--page', '/', '--out', 'a.png']).error).toMatch(/\.html/);
    expect(parsePageMockArgs(['--base', BASE, '--page', '/', '--out', 'a.html', '--replace', 'figure']).error).toMatch(/selector/);
    expect(parsePageMockArgs(['--base', BASE, '--page', '/', '--out', 'a.html', '--replace', 'div > p=x.html']).error).toMatch(/cannot read/);
  });
});

describe('parseSelector', () => {
  it('reads tag, id and chained classes', () => {
    expect(parseSelector('figure.hero-piece.lit')).toEqual({ tag: 'figure', id: null, classes: ['hero-piece', 'lit'] });
    expect(parseSelector('#docs-stage')).toEqual({ tag: null, id: 'docs-stage', classes: [] });
    expect(parseSelector('section#a.b')).toEqual({ tag: 'section', id: 'a', classes: ['b'] });
  });
  it('refuses combinators and two ids', () => {
    expect(parseSelector('div p')).toBeNull();
    expect(parseSelector('#a#b')).toBeNull();
  });
});

describe('findElement and replaceElements', () => {
  const html = '<main><div class="a"><div class="b x">in<div>deep</div></div><div class="b">2</div></div><img class="b" src="/i.png"/></main>';
  it('balances nested tags of the same name', () => {
    const hit = findElement(html, '.b');
    expect(html.slice(hit.start, hit.end)).toBe('<div class="b x">in<div>deep</div></div>');
  });
  it('matches every class of a chained selector, and a tag', () => {
    const hit = findElement(html, 'img.b');
    expect(html.slice(hit.start, hit.end)).toBe('<img class="b" src="/i.png"/>');
    expect(findElement(html, '.b.y')).toBeNull();
  });
  it('replaces in order and names a selector that matches nothing', () => {
    expect(replaceElements(html, [{ selector: '.b', fragment: '<p>new</p>' }])).toContain('<div class="a"><p>new</p><div class="b">2</div>');
    expect(() => replaceElements(html, [{ selector: '#none', fragment: '' }])).toThrow(/#none/);
  });
  it('an empty fragment removes the element', () => {
    expect(replaceElements('<p>a</p><figure id="f">x</figure>', [{ selector: '#f', fragment: '' }])).toBe('<p>a</p>');
  });
});

describe('toStaticHtml', () => {
  const served = [
    '<head><script type="module" src="/@vite/client"></script>',
    '<script>window.__astro_dev_toolbar__ = {}</script>',
    '<link rel="stylesheet" href="/src/styles/global.css">',
    '<style>.h{background:url(/photos/a.webp)} @import "/x.css"; .k{background:url("//cdn.x/y.png")}</style></head>',
    '<body><img src="/captures/a.webp" srcset="/a-1x.webp 1x, /a-2x.webp 2x"><a href="https://x.example/">x</a>',
    '<img src="local.png"><script type="module" src="/src/components/Wires.astro?astro&type=script"></script>',
    '<script type="module" src="/src/styles/global.css"></script>',
    '<script type="module" src="/src/components/Logo.astro?astro&type=style&index=0&lang.css"></script>',
    '<astro-dev-toolbar><b>tools</b></astro-dev-toolbar></body>',
  ].join('');
  const ASTRO = devStripOf(astro);
  const out = toStaticHtml(served, BASE, { devStrip: ASTRO });
  it('drops the dev toolbar and the Vite client (the astro preset\'s strips), keeps the page scripts', () => {
    expect(out).not.toMatch(/@vite\/client|__astro_dev_toolbar__|<astro-dev-toolbar/);
    expect(out).not.toMatch(/global\.css"><\/script>|type=style/);
    expect(out).toContain(`src="${BASE}/src/components/Wires.astro?astro&type=script"`);
  });
  it('points root-relative URLs at the dev server and leaves the rest alone', () => {
    expect(out).toContain(`href="${BASE}/src/styles/global.css"`);
    expect(out).toContain(`url(${BASE}/photos/a.webp)`);
    expect(out).toContain(`@import "${BASE}/x.css"`);
    expect(out).toContain(`srcset="${BASE}/a-1x.webp 1x, ${BASE}/a-2x.webp 2x"`);
    expect(out).toContain('url("//cdn.x/y.png")');
    expect(out).toContain('href="https://x.example/"');
    expect(out).toContain('src="local.png"');
  });
  it('strips every script when asked', () => {
    expect(toStaticHtml(served, BASE, { stripScripts: true, devStrip: ASTRO })).not.toMatch(/<script/);
  });
  it('a framework with no strips keeps the dev chrome and still points URLs at the dev server', () => {
    const plain = toStaticHtml(served, BASE);
    expect(plain).toContain('<astro-dev-toolbar>');
    expect(plain).toContain(`src="${BASE}/@vite/client"`);
  });
});

describe('assetBaseFor', () => {
  it('asks a loopback dev server as localhost, the host mock-shots serves the mock under', () => {
    expect(assetBaseFor('http://localhost:5302')).toBe('http://localhost:5302');
    expect(assetBaseFor('http://127.0.0.1:5302')).toBe('http://localhost:5302');
    expect(assetBaseFor('http://[::1]:5302')).toBe('http://localhost:5302');
    expect(assetBaseFor('http://127.0.0.10:5302')).toBe('http://127.0.0.10:5302');
    expect(assetBaseFor('http://localhostx.example')).toBe('http://localhostx.example');
  });
});

describe('addStyles', () => {
  it('adds each stylesheet before </head>', () => {
    expect(addStyles('<head></head>', ['a{}', 'b{}'])).toBe('<head><style data-page-mock>\na{}\n</style>\n<style data-page-mock>\nb{}\n</style>\n</head>');
  });
});
