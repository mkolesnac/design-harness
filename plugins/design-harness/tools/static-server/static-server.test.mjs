import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

import { afterAll, describe, expect, test } from 'vitest';

import { cleanup, tempDir } from '../../tests/helpers.mjs';
import { contentTypeFor, listen, parseArgs, resolveRequest, servedFile, serveFolder } from './staticServerLib.mjs';

afterAll(cleanup);

describe('resolveRequest', () => {
  test('the root is index.html', () => {
    expect(resolveRequest('/tmp/mocks', '/')).toEqual({ file: '/tmp/mocks/index.html' });
  });

  test('a page under the folder, query string dropped, escapes decoded', () => {
    expect(resolveRequest('/tmp/mocks', '/a-plan/index.html?v=2')).toEqual({ file: '/tmp/mocks/a-plan/index.html' });
    expect(resolveRequest('/tmp/mocks', '/caf%C3%A9.html')).toEqual({ file: '/tmp/mocks/café.html' });
  });

  test('a path that climbs out of the folder is refused', () => {
    expect(resolveRequest('/tmp/mocks', '/../secret.txt')).toEqual({ status: 403 });
    expect(resolveRequest('/tmp/mocks', '/%2e%2e/secret.txt')).toEqual({ status: 403 });
  });

  test('a sibling folder sharing the prefix is not inside', () => {
    expect(resolveRequest('/tmp/mocks', '/../mocks-other/a.html')).toEqual({ status: 403 });
  });

  test('/abs/ names a file anywhere on disk, unless switched off', () => {
    expect(resolveRequest('/tmp/mocks', '/abs/Users/me/shot.png')).toEqual({ file: '/Users/me/shot.png' });
    expect(resolveRequest('/tmp/mocks', '/abs/Users/me/shot.png', { abs: false })).toEqual({ status: 403 });
  });
});

describe('contentTypeFor', () => {
  test('known types, case-insensitive; the rest as bytes', () => {
    expect(contentTypeFor('a.HTML')).toBe('text/html; charset=utf-8');
    expect(contentTypeFor('a.webp')).toBe('image/webp');
    expect(contentTypeFor('a.bin')).toBe('application/octet-stream');
  });
});

describe('servedFile and the server', () => {
  const dir = tempDir('dh-static-');
  mkdirSync(join(dir, 'pricing'));
  writeFileSync(join(dir, 'index.html'), '<h1>home</h1>');
  writeFileSync(join(dir, 'pricing', 'index.html'), '<h1>pricing</h1>');
  mkdirSync(join(dir, 'empty'));

  test('a folder serves its index.html; a folder without one is nothing', () => {
    expect(servedFile(join(dir, 'pricing'))).toBe(join(dir, 'pricing', 'index.html'));
    expect(servedFile(join(dir, 'empty'))).toBeNull();
    expect(servedFile(join(dir, 'nope.html'))).toBeNull();
  });

  test('serves pages, folders and 404s over HTTP', async () => {
    const server = serveFolder(dir, { abs: false });
    const port = await listen(server, 0);
    try {
      const get = async (p) => {
        const r = await fetch(`http://127.0.0.1:${port}${p}`);
        return { status: r.status, text: await r.text(), type: r.headers.get('content-type') };
      };
      expect(await get('/')).toMatchObject({ status: 200, text: '<h1>home</h1>', type: 'text/html; charset=utf-8' });
      expect(await get('/pricing/')).toMatchObject({ status: 200, text: '<h1>pricing</h1>' });
      expect((await get('/missing.html')).status).toBe(404);
      expect((await get(`/abs${join(dir, 'index.html')}`)).status).toBe(403);
    } finally {
      server.close();
    }
  });
});

describe('gzip', () => {
  test('sends text compressed and a picture as it is, only where asked', async () => {
    const dir = tempDir();
    writeFileSync(join(dir, 'index.html'), '<p>invoice</p>'.repeat(50));
    writeFileSync(join(dir, 'shot.webp'), 'not really a picture');
    const encodings = async (opts) => {
      const server = serveFolder(dir, opts);
      const port = await listen(server, 0);
      try {
        const get = async (path) => {
          const r = await fetch(`http://127.0.0.1:${port}${path}`);
          await r.text();
          return r.headers.get('content-encoding');
        };
        return [await get('/'), await get('/shot.webp')];
      } finally {
        server.close();
      }
    };
    expect(await encodings({ gzip: true })).toEqual(['gzip', null]);
    expect(await encodings({})).toEqual([null, null]);
  });
});

describe('parseArgs', () => {
  test('a folder, a port and --abs', () => {
    expect(parseArgs(['site'])).toEqual({ dir: 'site', port: 0, abs: false });
    expect(parseArgs(['site', '--port', '4870', '--abs'])).toEqual({ dir: 'site', port: 4870, abs: true });
  });

  test('refuses no folder, two folders, a bad port and an unknown option', () => {
    expect(parseArgs([]).error).toMatch(/one <dir>/);
    expect(parseArgs(['a', 'b']).error).toMatch(/one <dir>/);
    expect(parseArgs(['a', '--port', 'x']).error).toMatch(/--port/);
    expect(parseArgs(['a', '--open']).error).toMatch(/unknown option/);
  });
});
