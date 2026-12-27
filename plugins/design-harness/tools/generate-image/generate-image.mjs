#!/usr/bin/env node
// generate-image — `design-harness generate-image`: one
// picture from OpenAI's image API, billed to the user's own key, written to --out with
// its prompt embedded in the file (a PNG tEXt chunk or a JPEG comment) and a prompt
// sidecar beside it (<out>.json). With reference images (--ref, a file or an http(s)
// URL) it asks for an edit of them; without, a fresh generation. With
// DESIGN_HARNESS_IMAGE_FAKE set it calls nothing and draws a synthetic placeholder
// (gradient bands; an SVG for a .svg --out) for tests and dry runs.
//
// Derived from Impeccable 0.1.18 (Copyright 2025 Paul Bakaus, Apache License 2.0):
// crates/context/src/generate_image.rs, with the parts it calls of embed_prompt.rs,
// util.rs. Its output, exit codes and the request it sends are the engine's, byte for
// byte where Node allows. Changed from the engine: the prompt's key in the file is
// `design-harness:prompt` and the sidecar's tool `design-harness generate-image`; no
// decision page's "generated" marker is written (the plugin keeps no decision page); a
// response body is read up to 64 MiB, not the engine's 10 MiB, since a large picture's
// base64 passes 10 MiB and the engine threw away a picture it had been billed for.
//
//   design-harness generate-image (--prompt "<text>" | --prompt-file <file>)
//     --out <file> [--ref <image file or URL>]... [--size 1536x1024]
//     [--quality medium] [--model gpt-image-2.6-flare]
//     [--background transparent|opaque|auto]
//   design-harness generate-image --batch <file.json>
//
// --batch makes several pictures, five at a time: calls sent to Claude Code's Bash tool in
// one message run one after another, so a page's pictures made that way take minutes. The
// file is a JSON list with one object per picture, its keys the flags above without their
// dashes ("ref" a string or a list), its paths read from the working folder:
//   [{"prompt-file": "a.txt", "out": "a.png", "size": "1024x1536", "quality": "high"}]
// It is checked whole before anything is requested. A picture the API turns away as one too
// many at once (429) is asked for again. One that fails stops none of the others; the last
// line on stderr then names those that failed, the only ones to run again.
//
// --background needs a .png --out and also asks for PNG output. Reads OPENAI_API_KEY
// and DESIGN_HARNESS_IMAGE_FAKE from io.env. Prints one success line on stdout:
//   IMAGE: <out> (<size>, <quality>, <model>, billed to your OpenAI key); prompt embedded + sidecar at <out>.json
//   IMAGE: <out> (<W>x<H>, fake synthetic comp, $0.00, no API call)
// Exit 0 on success, 1 on any failure (its reason on stderr; of a batch, where any failed).

import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { deflateSync, inflateSync, constants as zlibConstants } from 'node:zlib';

import { mapLimit } from '../../lib/claudeCli.mjs';

export const DEFAULT_MODEL = 'gpt-image-2.6-flare';
const API_BASE = 'https://api.openai.com/v1';
/** How long one `--ref <url>` download may take, connect to last byte. */
const REF_DOWNLOAD_TIMEOUT_MS = 30_000;
/** The largest reference image a URL may hand back. */
const MAX_IMAGE_BYTES = 30 * 1024 * 1024;
/**
 * A response body is read as text up to this size, else as empty. The engine's client
 * stopped at 10 MiB, which a large picture's base64 passes (a billed picture thrown
 * away); 64 MiB holds the largest picture the API returns with room to spare.
 */
const INTO_STRING_LIMIT = 64 * 1024 * 1024;
const PROMPT_KEYWORD = 'design-harness:prompt';

// --- string and number helpers with the engine's (Rust's) semantics -------------------

/** Rust's char::is_whitespace, plus U+FEFF as the engine adds it. */
const WS = '\\t\\n\\v\\f\\r \\u0085\\u00a0\\u1680\\u2000-\\u200a\\u2028\\u2029\\u202f\\u205f\\u3000\\ufeff';
const WS_RUN = new RegExp(`[${WS}]+`, 'g');
const WS_EDGES = new RegExp(`^[${WS}]+|[${WS}]+$`, 'g');

const jsTrim = (s) => s.replace(WS_EDGES, '');
const collapseWs = (s) => jsTrim(s.replace(WS_RUN, ' '));
/** Math.round as the engine computes it: floor(x + 0.5). */
const jsRound = (x) => Math.floor(x + 0.5);
const num = (v) => String(v);
const asciiLower = (s) => s.replace(/[A-Z]/g, (c) => c.toLowerCase());
const utf8Lossy = (bytes) => new TextDecoder('utf-8', { ignoreBOM: true }).decode(bytes);

/** `--<name> <value>`: the value after the first --<name>, unless empty or another flag. */
function arg(args, name) {
  const i = args.indexOf(`--${name}`);
  if (i < 0 || i + 1 >= args.length) return null;
  const v = args[i + 1];
  return v !== '' && !v.startsWith('--') ? v : null;
}

// --- errors as the engine words them ---------------------------------------------------

const STRERROR = {
  ENOENT: 'No such file or directory',
  EACCES: 'Permission denied',
  EPERM: 'Operation not permitted',
  ENOTDIR: 'Not a directory',
  EISDIR: 'Is a directory',
  EEXIST: 'File exists',
  EROFS: 'Read-only file system',
  ENOSPC: 'No space left on device',
  ENAMETOOLONG: 'File name too long',
  ELOOP: 'Too many levels of symbolic links',
  EMFILE: 'Too many open files',
  EINVAL: 'Invalid argument',
  EIO: 'Input/output error',
  ENOTEMPTY: 'Directory not empty',
};

/** A file-system error as Rust's io::Error prints it: "<strerror> (os error <n>)". */
function rustIoError(e) {
  if (e && typeof e.errno === 'number' && typeof e.code === 'string') {
    let text = STRERROR[e.code];
    if (!text) {
      const m = /^[A-Z0-9_]+: ([^,]+)/.exec(String(e.message));
      text = m ? m[1].charAt(0).toUpperCase() + m[1].slice(1) : e.code;
    }
    return `${text} (os error ${Math.abs(e.errno)})`;
  }
  return String(e?.message ?? e);
}

/** The engine's Node-style message for a failed read or write of `p`. */
function nodeReadError(p, e) {
  if (e?.code === 'ENOENT') return `ENOENT: no such file or directory, open '${p}'`;
  if (e?.code === 'EACCES' || e?.code === 'EPERM') return `EACCES: permission denied, open '${p}'`;
  if (e?.code === 'EISDIR' || Math.abs(e?.errno) === 21) return 'EISDIR: illegal operation on a directory, read';
  return rustIoError(e);
}

// --- the synthetic placeholder (DESIGN_HARNESS_IMAGE_FAKE) -----------------------------

/** FNV-1a over the UTF-16 code units. */
export function hash32(s) {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) {
    h = (h ^ s.charCodeAt(i)) >>> 0;
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h;
}

function hslToRgb(hDeg, s, l) {
  const h = (((hDeg % 360) + 360) % 360) / 360;
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
  const p = 2 * l - q;
  const hue = (t) => {
    let tt = t;
    if (tt < 0) tt += 1;
    if (tt > 1) tt -= 1;
    if (tt < 1 / 6) return p + (q - p) * 6 * tt;
    if (tt < 1 / 2) return q;
    if (tt < 2 / 3) return p + (q - p) * (2 / 3 - tt) * 6;
    return p;
  };
  const round = (c) => Math.min(255, Math.max(0, jsRound(c * 255)));
  return [round(hue(h + 1 / 3)), round(hue(h)), round(hue(h - 1 / 3))];
}

function palette(prompt) {
  const h = hash32(prompt);
  const base = h % 360;
  const bands = 2 + ((h >>> 9) % 2);
  const spread = 40 + ((h >>> 3) % 120);
  const out = [];
  for (let i = 0; i < bands; i++) {
    const light = 0.32 + ((h >>> (i * 5)) % 40) / 100;
    out.push(hslToRgb(base + i * spread, 0.55, light));
  }
  return out;
}

const toHex = (c) => `#${c.map((v) => v.toString(16).padStart(2, '0')).join('')}`;

export function svgFake(prompt, w, h) {
  const colors = palette(prompt).map(toHex);
  const n = colors.length;
  const stops = colors.map((c, i) => `<stop offset="${num(jsRound((i / (n - 1)) * 100))}%" stop-color="${c}"/>`).join('');
  const perLine = Math.max(12, Math.floor(w / 26));
  const lines = [];
  let cur = '';
  for (const word of collapseWs(prompt).split(' ')) {
    const candidate = jsTrim(`${cur} ${word}`);
    if (candidate.length > perLine) {
      if (cur !== '') lines.push(cur);
      cur = word;
    } else {
      cur = candidate;
    }
    if (lines.length >= 10) break;
  }
  if (cur !== '' && lines.length < 11) lines.push(cur);
  const escape = (s) => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
  const fontSize = jsRound(w / 24);
  const startY = h / 2 - ((lines.length - 1) * fontSize * 1.3) / 2;
  const text = lines
    .map(
      (line, i) =>
        `<text x="${num(w / 2)}" y="${num(jsRound(startY + i * fontSize * 1.3))}" font-family="Helvetica, Arial, sans-serif" font-size="${num(fontSize)}" fill="#ffffff" text-anchor="middle" dominant-baseline="middle">${escape(line)}</text>`,
    )
    .join('');
  const W = num(w);
  const H = num(h);
  return (
    `<?xml version="1.0" encoding="UTF-8"?>\n<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">\n` +
    `  <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">${stops}</linearGradient></defs>\n` +
    `  <rect width="${W}" height="${H}" fill="url(#g)"/>\n` +
    `  <rect x="0" y="0" width="${W}" height="${H}" fill="#000000" fill-opacity="0.22"/>\n` +
    `  ${text}\n` +
    `  <rect x="${num(w - jsRound(w / 4.2))}" y="${num(h - jsRound(h / 16))}" width="${num(jsRound(w / 4.2))}" height="${num(jsRound(h / 16))}" fill="#000000" fill-opacity="0.55"/>\n` +
    `  <text x="${num(w - jsRound(w / 8.4))}" y="${num(h - jsRound(h / 32))}" font-family="Helvetica, Arial, sans-serif" font-size="${num(jsRound(w / 60))}" letter-spacing="2" fill="#ffffff" text-anchor="middle" dominant-baseline="middle">SYNTHETIC COMP</text>\n` +
    `</svg>\n`
  );
}

const CRC_TABLE = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c >>> 0;
  }
  return t;
})();

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function pngChunk(type, data) {
  const body = Buffer.concat([Buffer.from(type, 'latin1'), data]);
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(body));
  return Buffer.concat([len, body, crc]);
}

/** The synthetic PNG: one flat band per palette colour; `transparent` clears an eighth all round. */
export function pngFake(prompt, w, h, transparent = false) {
  const colors = palette(prompt);
  const bandH = Math.ceil(h / colors.length);
  const channels = transparent ? 4 : 3;
  const stride = w * channels;
  const raw = Buffer.alloc(h * (stride + 1));
  const edgeX = Math.floor(w / 8);
  const edgeY = Math.floor(h / 8);
  for (let y = 0; y < h; y++) {
    const row = y * (stride + 1);
    const [r, g, b] = colors[Math.min(colors.length - 1, bandH === 0 ? 0 : Math.floor(y / bandH))];
    for (let x = 0; x < w; x++) {
      const p = row + 1 + x * channels;
      raw[p] = r;
      raw[p + 1] = g;
      raw[p + 2] = b;
      if (transparent) raw[p + 3] = x < edgeX || x >= w - edgeX || y < edgeY || y >= h - edgeY ? 0 : 255;
    }
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(w >>> 0, 0);
  ihdr.writeUInt32BE(h >>> 0, 4);
  ihdr[8] = 8;
  ihdr[9] = transparent ? 6 : 2;
  const text = Buffer.concat([Buffer.from('Comment\0', 'latin1'), Buffer.from(`SYNTHETIC COMP: ${collapseWs(prompt)}`, 'latin1')]);
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    pngChunk('IHDR', ihdr),
    pngChunk('tEXt', text),
    pngChunk('IDAT', deflateSync(raw, { level: 9 })),
    pngChunk('IEND', Buffer.alloc(0)),
  ]);
}

/** `WxH` in digits, else 1536x1024; a side too large for the engine's integer is its default. */
export function parseSize(s) {
  const i = s.indexOf('x');
  if (i >= 0) {
    const a = s.slice(0, i);
    const b = s.slice(i + 1);
    if (/^[0-9]+$/.test(a) && /^[0-9]+$/.test(b)) {
      const side = (d, fallback) => (BigInt(d) <= 0xffffffffffffffffn ? Number(BigInt(d)) : fallback);
      return [side(a, 1536), side(b, 1024)];
    }
  }
  return [1536, 1024];
}

// --- reference images ------------------------------------------------------------------

/** Whether a `--ref` value is a URL rather than a path. */
export const isUrl = (s) => s.startsWith('https://') || s.startsWith('http://');

export function sniffedType(bytes) {
  const b = Buffer.from(bytes);
  if (b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return 'image/png';
  if (b.length >= 12 && b.toString('latin1', 0, 4) === 'RIFF' && b.toString('latin1', 8, 12) === 'WEBP') return 'image/webp';
  if (b.length >= 3 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return 'image/jpeg';
  return null;
}

/** The multipart file name for a URL ref: its last path segment, else `ref`. */
export function urlFileName(url) {
  const end = url.search(/[?#]/);
  const path = end < 0 ? url : url.slice(0, end);
  const scheme = path.indexOf('://');
  const rest = scheme < 0 ? '' : path.slice(scheme + 3);
  const slash = rest.indexOf('/');
  const segment = slash < 0 ? '' : rest.slice(slash + 1).split('/').pop();
  const name = [...segment].filter((c) => !/^[\u0000-\u001f\u007f-\u009f]$/.test(c) && c !== '"' && c !== '\\').join('');
  return name === '' ? 'ref' : name;
}

/**
 * Downloads one png, webp or jpeg image, following up to `redirects` redirects. The
 * bytes' signature decides the type and is required. Returns { bytes, type } or
 * { error } with a short reason.
 */
async function fetchImage(fetchFn, url, timeoutMs, redirects) {
  const signal = AbortSignal.timeout(timeoutMs);
  let current = url;
  let response;
  for (let hop = 0; ; hop++) {
    try {
      response = await fetchFn(current, { method: 'GET', redirect: 'manual', signal });
    } catch {
      return { error: 'the request failed' };
    }
    const location = response.headers.get('location');
    if ([301, 302, 303, 307, 308].includes(response.status) && location && hop < redirects) {
      await response.body?.cancel().catch(() => {});
      current = new URL(location, current).href;
      continue;
    }
    break;
  }
  if (response.status < 200 || response.status >= 300) {
    await response.body?.cancel().catch(() => {});
    return { error: `HTTP ${response.status}` };
  }
  const parts = [];
  let size = 0;
  try {
    if (response.body) {
      const reader = response.body.getReader();
      while (size <= MAX_IMAGE_BYTES) {
        const { done, value } = await reader.read();
        if (done) break;
        parts.push(value);
        size += value.length;
      }
      if (size > MAX_IMAGE_BYTES) await reader.cancel().catch(() => {});
    }
  } catch {
    return { error: 'the response was cut short' };
  }
  if (size > MAX_IMAGE_BYTES) return { error: 'the image is larger than 30 MB' };
  if (size === 0) return { error: 'the response was empty' };
  const bytes = Buffer.concat(parts);
  const type = sniffedType(bytes);
  return type ? { bytes, type } : { error: 'the response is not a png, webp, or jpeg image' };
}

// --- the prompt embedded in the image (embed_prompt.rs, the write path) ----------------

function parsePngChunks(b) {
  const chunks = [];
  let existing = null;
  let off = 8;
  while (off + 12 <= b.length) {
    const len = b.readUInt32BE(off);
    const type = b.toString('latin1', off + 4, off + 8);
    const data = b.subarray(Math.min(off + 8, b.length), Math.min(off + 8 + len, b.length));
    const nul = data.indexOf(0);
    const promptChunk = (type === 'tEXt' || type === 'zTXt') && nul >= 0 && data.toString('latin1', 0, nul) === PROMPT_KEYWORD;
    if (existing === null && promptChunk) {
      if (type === 'tEXt') existing = utf8Lossy(data.subarray(nul + 1));
      else {
        try {
          existing = utf8Lossy(inflateSync(data.subarray(Math.min(nul + 2, data.length)), { finishFlush: zlibConstants.Z_SYNC_FLUSH }));
        } catch {
          existing = null;
        }
      }
    }
    chunks.push({ offset: off, type, promptChunk, end: Math.min(off + 12 + len, b.length) });
    off += 12 + len;
  }
  return { chunks, existing };
}

/** Embeds the prompt in the file (the engine's embed-prompt): the exit code; its output is not shown. */
function embedPrompt(cwd, file, prompt) {
  const fileAbs = resolve(cwd, file);
  if (!existsSync(fileAbs)) return 1;
  let buf;
  try {
    buf = readFileSync(fileAbs);
  } catch {
    buf = Buffer.alloc(0);
  }
  const png = buf.length > 8 && buf.readUInt32BE(0) === 0x89504e47;
  const jpeg = !png && buf.length > 3 && buf[0] === 0xff && buf[1] === 0xd8;
  const textData = Buffer.concat([Buffer.from(`${PROMPT_KEYWORD}\0`, 'latin1'), Buffer.from(prompt, 'utf8')]);
  const write = (path, data) => {
    try {
      writeFileSync(path, data);
    } catch {
      // as the engine: best effort
    }
  };
  if (png) {
    const { chunks, existing } = parsePngChunks(buf);
    const iend = chunks.find((c) => c.type === 'IEND')?.offset ?? -1;
    if (iend < 8) return 1;
    const textChunk = pngChunk('tEXt', textData);
    const out =
      existing !== null
        ? Buffer.concat([
            buf.subarray(0, 8),
            ...chunks.filter((c) => c.offset < iend && !c.promptChunk).map((c) => buf.subarray(c.offset, c.end)),
            textChunk,
            pngChunk('IEND', Buffer.alloc(0)),
          ])
        : Buffer.concat([buf.subarray(0, iend), textChunk, buf.subarray(iend)]);
    write(fileAbs, out);
    return 0;
  }
  if (jpeg) {
    if (textData.length + 2 > 0xffff) return 1;
    const com = Buffer.alloc(4);
    com[0] = 0xff;
    com[1] = 0xfe;
    com.writeUInt16BE(textData.length + 2, 2);
    write(fileAbs, Buffer.concat([buf.subarray(0, 2), com, textData, buf.subarray(2)]));
    return 0;
  }
  write(`${fileAbs}.json`, JSON.stringify({ prompt, createdAt: new Date().toISOString() }, null, 2));
  return 0;
}

// --- the response ----------------------------------------------------------------------

/** The engine's lenient base64: both alphabets, anything else (padding included) skipped. */
export function base64Decode(s) {
  const out = [];
  let acc = 0;
  let bits = 0;
  for (const b of Buffer.from(s, 'utf8')) {
    let v;
    if (b >= 0x41 && b <= 0x5a) v = b - 0x41;
    else if (b >= 0x61 && b <= 0x7a) v = b - 0x61 + 26;
    else if (b >= 0x30 && b <= 0x39) v = b - 0x30 + 52;
    else if (b === 0x2b || b === 0x2d) v = 62;
    else if (b === 0x2f || b === 0x5f) v = 63;
    else continue;
    acc = ((acc << 6) | v) & 0xffffff;
    bits += 6;
    if (bits >= 8) {
      bits -= 8;
      out.push((acc >>> bits) & 0xff);
    }
  }
  return Buffer.from(out);
}

/** A response body as text: UTF-8 (lossy), empty past INTO_STRING_LIMIT or on a read error. */
async function bodyText(response) {
  try {
    const bytes = new Uint8Array(await response.arrayBuffer());
    return bytes.length > INTO_STRING_LIMIT ? '' : utf8Lossy(bytes);
  } catch {
    return '';
  }
}

// --- several pictures in one call (--batch), the plugin's own ----------------------------

const BATCH_AT_ONCE = 5;
const BATCH_KEYS = ['prompt', 'prompt-file', 'out', 'ref', 'size', 'quality', 'model', 'background'];
/** How often a picture turned away with a 429 is asked for again, and how long is waited before each. */
const BATCH_RETRIES = 4;
const BATCH_RETRY_MS = 20_000;

/**
 * A batch file's pictures, each as the arguments of a call of its own (after the verb).
 * Throws, naming the picture by its place, on anything a call could not be made from.
 * @param {string} text the file's content
 * @returns {string[][]}
 */
export function batchArgs(text) {
  const list = JSON.parse(text);
  if (!Array.isArray(list) || list.length === 0) throw new Error('it must be a list with one object per picture');
  const outs = new Set();
  return list.map((entry, i) => {
    const fail = (why) => {
      throw new Error(`picture ${i + 1}: ${why}`);
    };
    if (!entry || typeof entry !== 'object' || Array.isArray(entry)) fail('not an object');
    const args = [];
    for (const [key, value] of Object.entries(entry)) {
      if (!BATCH_KEYS.includes(key)) fail(`unknown key "${key}" (${BATCH_KEYS.join(', ')})`);
      for (const v of key === 'ref' && Array.isArray(value) ? value : [value]) {
        if (typeof v !== 'string' || v === '' || v.startsWith('--')) fail(`"${key}" must be text that does not start with --`);
        args.push(`--${key}`, v);
      }
    }
    if (!entry.out) fail('no "out"');
    if (!entry.prompt && !entry['prompt-file']) fail('no "prompt" or "prompt-file"');
    if (outs.has(entry.out)) fail(`"out" ${entry.out} is an earlier picture's too`);
    outs.add(entry.out);
    return args;
  });
}

/** Runs a batch file's pictures; the exit code is 1 where any of them failed. */
async function runBatch(args, io) {
  const file = arg(args, 'batch');
  if (file === null || args.length !== 2) {
    io.err('generate-image: --batch takes one JSON file and no other flag.\n');
    return 1;
  }
  let calls;
  try {
    calls = batchArgs(readFileSync(resolve(io.cwd, file), 'utf8'));
  } catch (e) {
    io.err(`generate-image: --batch ${file}: ${e.code ? nodeReadError(file, e) : e.message}; nothing was generated.\n`);
    return 1;
  }
  const sleep = io.sleep ?? ((ms) => new Promise((done) => setTimeout(done, ms)));
  const failed = [];
  await mapLimit(calls, BATCH_AT_ONCE, async (call) => {
    const out = arg(call, 'out');
    for (let tries = 0; ; tries++) {
      let said = '';
      const code = await runGenerateImage(call, { ...io, err: (t) => (said += t) });
      const tooMany = said.includes('API error 429') && !said.includes('insufficient_quota');
      if (code !== 0 && tooMany && tries < BATCH_RETRIES) {
        await sleep(BATCH_RETRY_MS);
        continue;
      }
      if (said) io.err(`${out}: ${said}`);
      if (code !== 0) failed.push(out);
      return;
    }
  });
  if (failed.length > 0) io.err(`generate-image: ${failed.length} of ${calls.length} pictures failed: ${failed.join(', ')}\n`);
  return failed.length > 0 ? 1 : 0;
}

// --- the job ---------------------------------------------------------------------------

/**
 * Runs `generate-image` with `args` (after the verb). `io` is { cwd, env, out(text),
 * err(text), fetch? }; `fetch` defaults to globalThis.fetch. Returns the exit code.
 */
export async function runGenerateImage(args, io) {
  if (args.includes('--batch')) return runBatch(args, io);
  const fetchFn = io.fetch ?? globalThis.fetch;
  const env = io.env ?? {};
  const cwd = io.cwd;
  const abs = (p) => resolve(cwd, p);

  const background = arg(args, 'background');
  if (args.includes('--background') && !['transparent', 'opaque', 'auto'].includes(background)) {
    io.err('generate-image: --background must be transparent, opaque, or auto.\n');
    return 1;
  }
  const transparent = background === 'transparent';
  const outArg = arg(args, 'out');
  if (background !== null && outArg !== null && !asciiLower(outArg).endsWith('.png')) {
    io.err('generate-image: --background requires a .png --out path.\n');
    return 1;
  }
  /** The prompt, null when none is given, or { code } when the prompt file cannot be read. */
  const readPrompt = () => {
    const pf = arg(args, 'prompt-file');
    if (pf === null) return arg(args, 'prompt');
    try {
      return utf8Lossy(readFileSync(abs(pf)));
    } catch (e) {
      io.err(`Error: ${nodeReadError(pf, e)}\n`);
      return { code: 1 };
    }
  };

  if (env.DESIGN_HARNESS_IMAGE_FAKE) {
    const prompt = readPrompt();
    if (prompt?.code) return prompt.code;
    const out = arg(args, 'out');
    if (!prompt || out === null) {
      io.err('generate-image: --prompt (or --prompt-file) and --out are required.\n');
      return 1;
    }
    const [w, h] = parseSize(arg(args, 'size') ?? '1536x1024');
    const bytes = out.endsWith('.svg') ? Buffer.from(svgFake(prompt, w, h), 'utf8') : pngFake(prompt, w, h, transparent);
    try {
      writeFileSync(abs(out), bytes);
    } catch (e) {
      io.err(`Error: ${nodeReadError(out, e)}\n`);
      return 1;
    }
    io.out(`IMAGE: ${out} (${w}x${h}, fake synthetic comp, $0.00, no API call)\n`);
    return 0;
  }

  const key = env.OPENAI_API_KEY;
  if (!key) {
    io.err('generate-image: OPENAI_API_KEY is not set; use the harness-native image tool instead.\n');
    return 1;
  }
  const prompt = readPrompt();
  if (prompt?.code) return prompt.code;
  const out = arg(args, 'out');
  if (!prompt || out === null) {
    io.err('generate-image: --prompt (or --prompt-file) and --out are required.\n');
    return 1;
  }
  const size = arg(args, 'size') ?? '1536x1024';
  const quality = arg(args, 'quality') ?? 'medium';
  const model = arg(args, 'model') ?? DEFAULT_MODEL;
  const refs = [];
  for (let i = 0; i < args.length; i++) {
    const next = args[i + 1];
    if (args[i] === '--ref' && next !== undefined && next !== '' && !next.startsWith('--')) refs.push(next);
  }

  let request;
  if (refs.length > 0) {
    const boundary = `----design-harness${Date.now().toString(16)}`;
    const parts = [];
    const field = (name, value) =>
      parts.push(Buffer.from(`--${boundary}\r\nContent-Disposition: form-data; name="${name}"\r\n\r\n${value}\r\n`, 'utf8'));
    field('model', model);
    field('prompt', prompt);
    field('size', size);
    field('quality', quality);
    field('n', '1');
    if (background !== null) {
      field('background', background);
      field('output_format', 'png');
    }
    for (const r of refs) {
      let bytes;
      let type;
      let filename;
      if (isUrl(r)) {
        const got = await fetchImage(fetchFn, r, REF_DOWNLOAD_TIMEOUT_MS, 5);
        if (got.error) {
          io.err(`generate-image: could not download --ref ${r}: ${got.error}; nothing was generated.\n`);
          return 1;
        }
        ({ bytes, type } = got);
        filename = urlFileName(r);
      } else {
        try {
          bytes = readFileSync(abs(r));
        } catch (e) {
          io.err(`Error: ${nodeReadError(r, e)}\n`);
          return 1;
        }
        type = r.endsWith('.png') ? 'image/png' : r.endsWith('.webp') ? 'image/webp' : 'image/jpeg';
        filename = r.split('/').pop();
      }
      parts.push(
        Buffer.from(`--${boundary}\r\nContent-Disposition: form-data; name="image[]"; filename="${filename}"\r\nContent-Type: ${type}\r\n\r\n`, 'utf8'),
        bytes,
        Buffer.from('\r\n'),
      );
    }
    parts.push(Buffer.from(`--${boundary}--\r\n`));
    request = {
      url: `${API_BASE}/images/edits`,
      headers: { Authorization: `Bearer ${key}`, 'Content-Type': `multipart/form-data; boundary=${boundary}` },
      body: Buffer.concat(parts),
    };
  } else {
    const body = { model, prompt, size, quality, n: 1 };
    if (background !== null) {
      body.background = background;
      body.output_format = 'png';
    }
    request = {
      url: `${API_BASE}/images/generations`,
      headers: { Authorization: `Bearer ${key}`, 'content-type': 'application/json' },
      body: JSON.stringify(body),
    };
  }

  let response;
  try {
    response = await fetchFn(request.url, { method: 'POST', headers: request.headers, body: request.body });
  } catch (e) {
    io.err(`TypeError: fetch failed: ${e?.cause?.message ?? e?.message ?? e}\n`);
    return 1;
  }
  const status = response.status;
  const text = await bodyText(response);
  if (status < 200 || status >= 300) {
    io.err(`generate-image: API error ${status}: ${Array.from(text).slice(0, 300).join('')}\n`);
    return 1;
  }
  let json = null;
  try {
    json = JSON.parse(text);
  } catch {
    json = null;
  }
  const data = json && typeof json === 'object' && !Array.isArray(json) ? json.data : undefined;
  const first = Array.isArray(data) ? data[0] : undefined;
  const b64 = first && typeof first === 'object' && !Array.isArray(first) ? first.b64_json : undefined;
  if (typeof b64 !== 'string' || b64 === '') {
    io.err('generate-image: no image in response\n');
    return 1;
  }
  try {
    writeFileSync(abs(out), base64Decode(b64));
  } catch {
    // as the engine: the write is not checked
  }
  const embedded = embedPrompt(cwd, out, prompt) === 0;
  if (!embedded) io.err('generate-image: failed to embed prompt in the image\n');
  const sidecar = { prompt, createdAt: new Date().toISOString(), tool: 'design-harness generate-image', model };
  if (background !== null) {
    sidecar.background = background;
    sidecar.outputFormat = 'png';
  }
  if (refs.length > 0) sidecar.refs = refs;
  try {
    writeFileSync(abs(`${out}.json`), JSON.stringify(sidecar, null, 2));
  } catch {
    // as the engine: best effort
  }
  io.out(
    `IMAGE: ${out} (${size}, ${quality}, ${model}, billed to your OpenAI key); ${embedded ? 'prompt embedded + sidecar' : 'sidecar'} at ${out}.json\n`,
  );
  return 0;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  process.exitCode = await runGenerateImage(process.argv.slice(2), {
    cwd: process.cwd(),
    env: process.env,
    out: (t) => process.stdout.write(t),
    err: (t) => process.stderr.write(t),
  });
}
