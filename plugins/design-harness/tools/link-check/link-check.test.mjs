import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { join } from 'node:path';

import { describe, expect, test } from 'vitest';

import { PLUGIN_ROOT } from '../../tests/helpers.mjs';
import { DEFAULT_MAX, externalVerdict, formatReport, groupFindings, parseArgs, readPage, resolveLink } from './linkCheckLib.mjs';

const PAGE = 'http://localhost:4100/pricing/';

describe('parseArgs', () => {
  test('a base, with the defaults', () => {
    expect(parseArgs(['--base', 'http://localhost:4100/'])).toEqual({ base: 'http://localhost:4100', start: ['/'], external: false, ownHost: null, max: DEFAULT_MAX, out: null });
    expect(parseArgs(['--base', PAGE, '--start', '/, /new/', '--external'])).toMatchObject({ start: ['/', '/new/'], external: true });
    expect(parseArgs(['--base', PAGE, '--own-host', 'https://Wordbill.example/']).ownHost).toBe('wordbill.example');
  });
  test('refuses no base, a start that is no path, a bad cap and an unknown option', () => {
    expect(parseArgs([]).error).toMatch(/--base is required/);
    expect(parseArgs(['--base', PAGE, '--start', 'new']).error).toMatch(/starting with \//);
    expect(parseArgs(['--base', PAGE, '--max', '0']).error).toMatch(/--max/);
    expect(parseArgs(['--base', PAGE, '--pages', '/']).error).toMatch(/unknown argument --pages/);
  });
});

describe('readPage', () => {
  test('reads links with their words, files, jump targets and the live address', () => {
    const p = readPage(`<link rel="canonical" href="https://wordbill.example/"><link rel="preconnect" href="https://cdn.example">
      <link rel=stylesheet href=/styles.css><h2 id="rates">Rates</h2><a name='old'></a>
      <a href="/pricing/?a=1&amp;b=2" title="a > b"><b>See</b> the price</a><a href="/x/" aria-label="Close"><svg></svg></a>
      <img src="/a.webp" srcset="/a.webp 1x, /b.webp 2x"><video poster="/p.webp"></video>`);
    expect(p.canonical).toBe('https://wordbill.example/');
    expect([...p.ids]).toEqual(['rates', 'old']);
    expect(p.links.filter((l) => l.kind === 'link')).toEqual([
      { to: '/pricing/?a=1&b=2', kind: 'link', text: 'See the price' },
      { to: '/x/', kind: 'link', text: 'Close' },
    ]);
    expect(p.links.filter((l) => l.kind === 'file').map((l) => l.to)).toEqual(['/styles.css', '/a.webp', '/a.webp', '/b.webp', '/p.webp']);
  });
  test('leaves out a form’s address, a comment and a script’s text, and keeps the script’s file', () => {
    const p = readPage('<form action="/send/"></form><!-- <a href="/c/">c</a> --><script src="/s.js">var x = \'<a href="/in/">\'</script>');
    expect(p.links).toEqual([{ to: '/s.js', kind: 'file', text: '' }]);
  });
});

describe('resolveLink', () => {
  test('a path and a jump, relative to the page', () => {
    expect(resolveLink('../estimate/#start', PAGE)).toEqual({ internal: 'http://localhost:4100/estimate/', jump: 'start' });
    expect(resolveLink('#faq', PAGE)).toEqual({ internal: PAGE, jump: 'faq' });
    expect(resolveLink('#top', PAGE).jump).toBeNull();
    expect(resolveLink('#:~:text=word', PAGE).jump).toBeNull();
  });
  test('the site’s own live address is the same path here, another host is outside', () => {
    expect(resolveLink('https://wordbill.example/pricing/#faq', PAGE, ['wordbill.example'])).toEqual({ internal: PAGE, jump: 'faq' });
    expect(resolveLink('https://www.wordbill.example/pricing/', PAGE, ['wordbill.example']).internal).toBe(PAGE);
    expect(resolveLink('https://other.example/a#b', PAGE, ['wordbill.example'])).toEqual({ external: 'https://other.example/a' });
  });
  test('mail, telephone and data lead nowhere to check; a broken address is said so', () => {
    for (const to of ['mailto:help@wordbill.example', 'tel:123', 'data:image/gif;base64,AA']) expect(resolveLink(to, PAGE)).toEqual({ skip: true });
    expect(resolveLink('http://[', PAGE)).toEqual({ invalid: true });
  });
});

describe('externalVerdict', () => {
  test('only an address that is gone is broken; a refusal is unsure', () => {
    expect(externalVerdict({ status: 200 }).state).toBe('ok');
    expect(externalVerdict({ status: 410 })).toEqual({ state: 'broken', why: 'answers 410' });
    expect(externalVerdict({ code: 'ENOTFOUND' }).state).toBe('broken');
    expect(externalVerdict({ status: 403 })).toEqual({ state: 'unsure', why: 'answers 403' });
    expect(externalVerdict({ code: 'timeout' })).toEqual({ state: 'unsure', why: 'no answer in time' });
  });
});

describe('the report', () => {
  test('names each broken address once, with every page that links to it', () => {
    const broken = groupFindings([
      { to: '/old/', why: 'answers 404', from: '/', text: 'Old' },
      { to: '/old/', why: 'answers 404', from: '/', text: 'Old' },
      { to: '/old/', why: 'answers 404', from: '/pricing/', text: '' },
    ]);
    const text = formatReport({ broken, external: [], pages: 2, files: 1, capped: true, externalCount: null });
    expect(text).toContain('✗ /old/  answers 404\n      on /  „Old"\n      on /pricing/\n');
    expect(text).toContain('2 pages and 1 files read, other sites not asked: 1 broken inside the site');
    expect(text).toContain('stopped at 2 pages');
  });
});

describe('the command, on a served site', () => {
  /** Serves `pages` ({ path: html }), any other path answered by `missing` (status, html), and runs the command. */
  async function check(pages, missing, ...args) {
    const server = createServer((req, res) => {
      const html = pages[req.url];
      res.writeHead(html === undefined ? missing[0] : 200, { 'content-type': 'text/html' });
      res.end(html ?? missing[1]);
    });
    await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
    try {
      return await new Promise((done) => {
        const child = spawn(process.execPath, [join(PLUGIN_ROOT, 'tools/link-check/link-check.mjs'), '--base', `http://127.0.0.1:${server.address().port}`, ...args], { cwd: '/' });
        let out = '';
        child.stdout.on('data', (d) => (out += d));
        child.stderr.on('data', (d) => (out += d));
        child.on('close', (code) => done({ code, out }));
      });
    } finally {
      server.close();
    }
  }

  test('follows every page, and exits 3 naming a page and a jump that are not there', async () => {
    const site = { '/': '<a href="/pricing/#faq">Questions</a>', '/pricing/': '<h2 id="faq">Q</h2><a href="/#how">How</a><a href="/gone/">Gone</a>' };
    const { code, out } = await check(site, [404, 'no']);
    expect(code).toBe(3);
    expect(out).toContain('✗ /gone/  answers 404');
    expect(out).toContain('✗ /#how  no such place on the page');
    expect(out).not.toContain('#faq');
  });
  test('a server that gives one page for every unknown address hides nothing', async () => {
    const { code, out } = await check({ '/': '<a href="/gone/">Gone</a>' }, [200, '<p>Not here</p>']);
    expect(code).toBe(3);
    expect(out).toContain('✗ /gone/  gives the page for an address that does not exist');
  });
  test('asks no other site until it knows the site’s own live address, which it never asks', async () => {
    const site = { '/': '<a href="https://live.invalid/gone/">Own</a><a href="/about/">About</a>', '/about/': '<p>About</p>' };
    const unknown = await check(site, [404, 'no'], '--external');
    expect(unknown.code).toBe(0);
    expect(unknown.out).toContain('no page states the site\'s live address, so no other site was asked');
    const named = await check(site, [404, 'no'], '--external', '--own-host', 'live.invalid');
    expect(named.out).toContain('✗ /gone/  answers 404');
    const later = await check({ ...site, '/about/': '<link rel="canonical" href="https://live.invalid/about/">' }, [404, 'no'], '--external');
    expect(later.out).toContain('✗ /gone/  answers 404');
    expect(later.out).toContain('0 addresses on other sites');
  });
  test('exits 2 where a start page does not answer, 0 where all is well', async () => {
    expect((await check({}, [404, 'no'])).code).toBe(2);
    expect((await check({ '/': '<p id="a">x</p><a href="#a">a</a>' }, [404, 'no'])).code).toBe(0);
  });
});
