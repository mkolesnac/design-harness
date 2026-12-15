/**
 * The small static file server the browser tools use to show a folder of local
 * pages (a design pass's mocks, a comparison sheet, the fixture site) to the
 * browser, which refuses `file:` pages. Shared by `mock-shots`, `measure` and
 * the `static-server` command, so no session starts a server of its own (a
 * hand-started `python3 -m http.server` outlives the run that started it).
 *
 * A server started by a tool lives in the calling process: run every other
 * command through an asynchronous spawn, never `spawnSync`, or the server stops
 * answering.
 *
 * The pure half — which file a request names — is `resolveRequest`.
 */
import { readFileSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, resolve } from 'node:path';
import { gzipSync } from 'node:zlib';

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.htm': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
  '.json': 'application/json',
};

/** The content type a file is served with. */
export function contentTypeFor(file) {
  return MIME[extname(file).toLowerCase()] || 'application/octet-stream';
}

/**
 * Which file a request URL names under `root`: `{ file }`, or `{ status: 403 }`
 * for a path that climbs out of the folder. `/` is `index.html`. With `abs`
 * (the default, as the tools need it), a path under `/abs/` names a file
 * anywhere on disk, so a comparison sheet can show captures that live outside
 * the mock folder; without it such a path is refused.
 */
export function resolveRequest(root, url, { abs = true } = {}) {
  const base = resolve(root);
  const urlPath = decodeURIComponent((url || '/').split('?')[0]);
  if (urlPath.startsWith('/abs/')) {
    if (!abs) return { status: 403 };
    return { file: `/${urlPath.slice('/abs/'.length)}` };
  }
  const file = join(base, urlPath === '/' ? '/index.html' : urlPath);
  if (file !== base && !file.startsWith(`${base}/`)) return { status: 403 };
  return { file };
}

/** Whether a host sends this content type compressed: text, not a picture or a font. */
const compresses = (type) => /^(text\/|application\/json|image\/svg)/.test(type);

/**
 * The file actually served for a resolved path: the file itself, or a folder's
 * `index.html` (so `/pricing/` serves `pricing/index.html`, as a site's server
 * does). Null when neither is a file.
 */
export function servedFile(file, stat = statSync) {
  try {
    const st = stat(file);
    if (st.isFile()) return file;
    if (st.isDirectory()) {
      const index = join(file, 'index.html');
      if (stat(index).isFile()) return index;
    }
  } catch {
    // not there
  }
  return null;
}

/**
 * An http server for `dir` (not yet listening). With `gzip`, text is sent compressed to a
 * client that takes it, as a site's host sends it, so a page's download is weighed right.
 */
export function serveFolder(dir, { abs = true, gzip = false } = {}) {
  return createServer((req, res) => {
    const target = resolveRequest(dir, req.url, { abs });
    if (target.status) {
      res.writeHead(target.status);
      res.end();
      return;
    }
    const file = servedFile(target.file);
    if (!file) {
      res.writeHead(404);
      res.end('not found');
      return;
    }
    const type = contentTypeFor(file);
    const body = readFileSync(file);
    if (gzip && compresses(type) && /\bgzip\b/.test(String(req.headers['accept-encoding'] ?? ''))) {
      res.writeHead(200, { 'content-type': type, 'content-encoding': 'gzip' });
      res.end(gzipSync(body));
      return;
    }
    res.writeHead(200, { 'content-type': type });
    res.end(body);
  });
}

/** Starts `server` on 127.0.0.1:`port` (0 = a free one) and resolves with the port. */
export function listen(server, port = 0) {
  return new Promise((ok, fail) => {
    server.once('error', fail);
    server.listen(port, '127.0.0.1', () => ok(server.address().port));
  });
}

/** `static-server <dir> [--port N] [--abs]` → `{ dir, port, abs }` or `{ error }`. */
export function parseArgs(argv) {
  const opts = { dir: null, port: 0, abs: false };
  const rest = [];
  for (let i = 0; i < argv.length; i += 1) {
    const a = argv[i];
    if (a === '--port') {
      const v = Number(argv[i + 1]);
      i += 1;
      if (!Number.isInteger(v) || v < 0 || v > 65535) return { error: '--port needs an integer 0–65535 (0 picks a free one)' };
      opts.port = v;
    } else if (a === '--abs') {
      opts.abs = true;
    } else if (a.startsWith('--')) {
      return { error: `unknown option ${a}` };
    } else {
      rest.push(a);
    }
  }
  if (rest.length !== 1) return { error: 'exactly one <dir> is required' };
  opts.dir = rest[0];
  return opts;
}
