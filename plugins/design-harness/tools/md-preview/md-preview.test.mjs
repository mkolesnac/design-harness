import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { describe, expect, test } from 'vitest';

import { DEFAULTS } from '../../lib/defaults.mjs';
import { buildPage, buildRunCode, CSS_PATH, githubRepo, MERMAID, parseArgs, planCaptures, renderRequest, routeOf } from './mdPreviewLib.mjs';

describe('md-preview', () => {
  test('arguments: a file and --out or --serve; the README viewports, both themes and both kinds by default', () => {
    expect(parseArgs(['README.md', '--out', 'shots'])).toMatchObject({
      file: 'README.md',
      out: 'shots',
      serve: false,
      viewports: DEFAULTS.viewports.readme.default,
      themes: ['light', 'dark'],
      kinds: ['first', 'full'],
    });
    expect(parseArgs(['README.md', '--serve', '--port', '4000'])).toMatchObject({ serve: true, port: 4000, out: null });
    expect(parseArgs(['README.md', '--out', 'x', '--viewports', '800x600', '--themes', 'dark', '--kinds', 'full'])).toMatchObject({ viewports: ['800x600'], themes: ['dark'], kinds: ['full'] });
    expect(parseArgs([]).error).toMatch(/name the Markdown file/);
    expect(parseArgs(['README.md']).error).toMatch(/--out <dir>.*or --serve/);
    expect(parseArgs(['README.md', '--out', 'x', '--serve']).error).toMatch(/not both/);
    expect(parseArgs(['a.md', 'b.md', '--out', 'x']).error).toMatch(/one Markdown file/);
    expect(parseArgs(['a.md', '--out', 'x', '--themes', 'sepia']).error).toMatch(/bad theme/);
    expect(parseArgs(['a.md', '--out', 'x', '--viewports', 'wide']).error).toMatch(/bad viewport/);
    expect(parseArgs(['a.md', '--out']).error).toMatch(/--out needs a value/);
    expect(parseArgs(['--help']).help).toBe(true);
    expect(parseArgs(['README.md', '--out', 'x', '--open-folds']).openFolds).toBe(true);
    expect(parseArgs(['README.md', '--serve', '--open-folds']).error).toMatch(/--open-folds is for captures/);
  });

  test('the page opens every fold at ?folds=open, before it says it is ready', () => {
    const html = buildPage('<details><summary>More</summary>x</details>');
    expect(html).toContain("get('folds') === 'open'");
    expect(html.indexOf("get('folds') === 'open'")).toBeLessThan(html.indexOf("dataset.mdPreview = 'ready'"));
  });

  test("the repository of a GitHub remote, https or ssh; none for another host", () => {
    expect(githubRepo('https://github.com/acme/wordbill.git')).toBe('acme/wordbill');
    expect(githubRepo('https://github.com/acme/wordbill')).toBe('acme/wordbill');
    expect(githubRepo('git@github.com:acme/word.bill.git')).toBe('acme/word.bill');
    expect(githubRepo('ssh://git@github.com/acme/wordbill.git')).toBe('acme/wordbill');
    expect(githubRepo('https://gitlab.com/acme/wordbill.git')).toBeNull();
    expect(githubRepo(null)).toBeNull();
  });

  test('the request GitHub renders: GitHub-flavoured, in the repository context where there is one', () => {
    expect(JSON.parse(renderRequest('# Hi', 'acme/wordbill'))).toEqual({ text: '# Hi', mode: 'gfm', context: 'acme/wordbill' });
    expect(JSON.parse(renderRequest('# Hi'))).toEqual({ text: '# Hi', mode: 'gfm' });
  });

  test("the page: GitHub's body in a README box as wide as the column, GitHub's grounds, relative paths from the README's folder, charts drawn", () => {
    const html = buildPage('<h1>Hi</h1>', { title: 'README.md', baseHref: '/docs/' });
    expect(html).toContain('<base href="/docs/">');
    expect(html).toContain(`<link rel="stylesheet" href="${CSS_PATH}">`);
    expect(html).toContain('<article class="markdown-body">\n<h1>Hi</h1>\n</article>');
    expect(html).toContain(`max-width: ${DEFAULTS.readme.columnWidth + 2}px`);
    expect(html).toContain('background: #0d1117');
    expect(html).toContain(MERMAID);
    // Every form GitHub sends a chart in is replaced whole, its spinner with it.
    expect(html).toContain('[data-type="mermaid"], .highlight-source-mermaid, pre[lang="mermaid"]');
    expect(html).toContain("document.body.dataset.mdPreview = 'ready'");
    expect(buildPage('', { title: '<x>' })).toContain('<title>&lt;x&gt;</title>');
  });

  test('the captures: one per viewport, theme and kind, named so they sort by width, theme and kind', () => {
    const plan = planCaptures({ stem: 'readme', viewports: ['1280x800', '390x844'], themes: ['light', 'dark'], kinds: ['first', 'full'], outDir: '/o' });
    expect(plan).toHaveLength(8);
    expect(plan[0]).toEqual({ viewport: { width: 1280, height: 800 }, theme: 'light', kind: 'first', file: '/o/readme-1280-light-first.png' });
    expect(plan.at(-1).file).toBe('/o/readme-390-dark-full.png');
  });

  test('the browser code: the colour scheme set before each load, the page awaited until ready, then the first screen and the full page', () => {
    const code = buildRunCode({ url: 'http://localhost:1/__md-preview/', captures: planCaptures({ stem: 'r', viewports: ['1280x800'], themes: ['dark'], kinds: ['first', 'full'], outDir: '/o' }) });
    const at = (s) => code.indexOf(s);
    expect(at("emulateMedia({ colorScheme: s.theme, reducedMotion: 'reduce' })")).toBeGreaterThan(-1);
    expect(at('emulateMedia')).toBeLessThan(at('page.goto('));
    expect(at('page.goto(')).toBeLessThan(at('data-md-preview="ready"'));
    expect(code).toContain('fullPage: true');
    expect(code).toContain('/o/r-1280-dark-first.png');
  });

  test("the server's routes: the page, the stylesheet, any other path a file of the repository", () => {
    expect(routeOf('/__md-preview/')).toEqual({ kind: 'page' });
    expect(routeOf('/__md-preview/?x=1')).toEqual({ kind: 'page' });
    expect(routeOf(CSS_PATH)).toEqual({ kind: 'css' });
    expect(routeOf('/docs/readme/pictures/a%20b.png')).toEqual({ kind: 'file', path: '/docs/readme/pictures/a b.png' });
  });

  test('the vendored stylesheet carries its license and both colour schemes', () => {
    const css = readFileSync(join(import.meta.dirname, 'github-markdown.css'), 'utf8');
    expect(css.slice(0, 600)).toMatch(/github-markdown-css 5\.8\.1[\s\S]*MIT License/);
    expect(css).toContain('prefers-color-scheme: dark');
    expect(css).toContain('.markdown-alert');
  });
});
