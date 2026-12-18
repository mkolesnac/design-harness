#!/usr/bin/env node
/**
 * critique-storage — the dated critique snapshots a project keeps under
 * `<project root>/.design-harness/critique/`.
 *
 * Derived from Impeccable 0.1.18 (github.com/pbakaus/impeccable, Apache-2.0):
 * crates/context/src/critique_storage.rs and the parts of url.rs and util.rs it
 * calls; the project root and the slugs come from lib/target/project.mjs
 * (context.rs and target_slug.rs). Its output, exit codes and the files it writes
 * are the engine's, byte for byte, except that the usage line names
 * `design-harness critique-storage`, the command that runs this, the folder is the
 * plugin's own (`.design-harness/critique/`, not Impeccable's `.impeccable/critique/`)
 * and the metadata variable is DESIGN_HARNESS_CRITIQUE_META.
 *
 * Usage (as `design-harness critique-storage <sub> …`):
 *   slug   <target>                       print the target's stable slug
 *   write  <slug-or-target> <body-file>   store a snapshot, print its path
 *                                         (DESIGN_HARNESS_CRITIQUE_META: a JSON object
 *                                         written into its frontmatter)
 *   latest <slug-or-target> [--json]      print the newest open snapshot
 *   trend  [<slug-or-target>] [<limit>]   the last <limit> (5) snapshots' frontmatter as JSON
 *   close  <resolved-target> <snapshot-file>   mark a snapshot closed, print its path
 *
 * Exit codes: 0 done · 1 usage or a read/write error · 2 nothing to show, or refused.
 *
 *   runCritiqueStorage(args, { cwd, env, out, err, now? }) → exit code
 * `cwd` is absolute; `out`/`err` take raw text; `now` (tests) returns epoch ms.
 */
import { createHash } from 'node:crypto';
import { closeSync, lstatSync, mkdirSync, openSync, readFileSync, readdirSync, statSync, writeFileSync, writeSync } from 'node:fs';
import { basename, dirname, isAbsolute, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import { parseEngineUrl } from '../../lib/target/engineUrl.mjs';
import { exists, legacySlugFromTarget, resolveProjectRoot, slugFromTarget } from '../../lib/target/project.mjs';

const USAGE = 'usage: design-harness critique-storage <slug|write|latest|trend|close> [args]\n';

// ─── util.rs: JS-flavoured strings and numbers ───────────────────────────────

/** util.rs js_trim: Rust's Unicode whitespace (which adds U+0085 to JS's) plus U+FEFF. */
export const jsTrim = (s) => s.replace(/^[\s\u0085]+|[\s\u0085]+$/g, '');

const asciiLower = (s) => s.replace(/[A-Z]/g, (c) => c.toLowerCase());

/** `fs.readFileSync(p, 'utf-8')` or null (invalid UTF-8 becomes U+FFFD). */
function safeRead(p) {
  try {
    return readFileSync(p).toString('utf8');
  } catch {
    return null;
  }
}

/** util.rs js_number_to_string: JS `String(n)`, but integral values below 1e21 print exactly. */
function jsNumberToString(v) {
  if (Number.isNaN(v)) return 'NaN';
  if (!Number.isFinite(v)) return v > 0 ? 'Infinity' : '-Infinity';
  if (v === 0) return '0';
  if (Number.isInteger(v) && Math.abs(v) < 1e21) return BigInt(v).toString();
  return String(v);
}

/** The engine's JSON float output: ryu's layout (`1.5`, `100.0`, `1.2345e-7`) with a signed positive exponent (`1e+20`). */
function ryu(v) {
  if (v === 0) return Object.is(v, -0) ? '-0.0' : '0.0';
  const [mant, expStr] = Math.abs(v).toExponential().split('e');
  const digits = mant.replace('.', '');
  const len = digits.length;
  const kk = Number(expStr) + 1;
  const k = kk - len;
  const sign = v < 0 ? '-' : '';
  let body;
  if (k >= 0 && kk <= 16) body = `${digits}${'0'.repeat(k)}.0`;
  else if (kk > 0 && kk <= 16) body = `${digits.slice(0, kk)}.${digits.slice(kk)}`;
  else if (kk > -5 && kk <= 0) body = `0.${'0'.repeat(-kk)}${digits}`;
  else {
    const exp = kk - 1 >= 0 ? `+${kk - 1}` : `${kk - 1}`;
    body = len === 1 ? `${digits}e${exp}` : `${digits[0]}.${digits.slice(1)}e${exp}`;
  }
  return sign + body;
}

/** critique_storage.rs js_number: `Number(str)` as the engine reads it. */
export function jsNumber(s) {
  const t = jsTrim(s);
  if (t === '') return 0;
  if (t === 'Infinity' || t === '+Infinity') return Infinity;
  if (t === '-Infinity') return -Infinity;
  if (t.startsWith('0x') || t.startsWith('0X')) {
    const h = t.slice(2);
    if (!/^[+-]?[0-9a-fA-F]+$/.test(h)) return NaN;
    const n = (h.startsWith('-') ? -1n : 1n) * BigInt(`0x${h.replace(/^[+-]/, '')}`);
    return n > 9223372036854775807n || n < -9223372036854775808n ? NaN : Number(n);
  }
  if (/[A-DF-Za-df-z]/.test(t)) return NaN;
  return /^[+-]?(\d+\.?\d*|\.\d+)([eE][+-]?\d+)?$/.test(t) ? Number(t) : NaN;
}

// ─── JSON as serde_json (preserve_order) reads and writes it ─────────────────

/** A JSON number as serde holds it: an integer that fits u64/i64, or an f64. */
class JNum {
  constructor(int, float) {
    this.int = int; // BigInt or null
    this.float = float;
  }
  toJs() {
    return this.int !== null ? this.int.toString() : jsNumberToString(this.float);
  }
  toJson() {
    return this.int !== null ? this.int.toString() : ryu(this.float);
  }
}

function numberFromLexeme(lex) {
  if (/^-?\d+$/.test(lex)) {
    const n = BigInt(lex);
    if (lex.startsWith('-') ? n < 0n && n >= -9223372036854775808n : n <= 18446744073709551615n) return new JNum(n, null);
  }
  const f = Number(lex);
  if (!Number.isFinite(f)) throw new Error('number out of range');
  return new JNum(null, f);
}

/** serde_json::from_str: strict JSON; objects are Maps in key order; throws on what serde refuses. */
export function parseSerdeJson(text) {
  let i = 0;
  let depth = 0;
  const ws = () => {
    while (i < text.length && ' \t\n\r'.includes(text[i])) i++;
  };
  const fail = () => {
    throw new Error(`invalid JSON at ${i}`);
  };
  const str = () => {
    i++;
    let out = '';
    for (;;) {
      if (i >= text.length) fail();
      const c = text[i];
      if (c === '"') {
        i++;
        return out;
      }
      if (c.charCodeAt(0) < 0x20) fail();
      if (c !== '\\') {
        out += c;
        i++;
        continue;
      }
      const e = text[i + 1];
      i += 2;
      const simple = { '"': '"', '\\': '\\', '/': '/', b: '\b', f: '\f', n: '\n', r: '\r', t: '\t' };
      if (e in simple) {
        out += simple[e];
        continue;
      }
      if (e !== 'u') fail();
      const hex = () => {
        const h = text.slice(i, i + 4);
        if (!/^[0-9a-fA-F]{4}$/.test(h)) fail();
        i += 4;
        return parseInt(h, 16);
      };
      const cu = hex();
      if (cu >= 0xdc00 && cu <= 0xdfff) fail();
      if (cu >= 0xd800 && cu <= 0xdbff) {
        if (text[i] !== '\\' || text[i + 1] !== 'u') fail();
        i += 2;
        const lo = hex();
        if (lo < 0xdc00 || lo > 0xdfff) fail();
        out += String.fromCharCode(cu, lo);
      } else out += String.fromCharCode(cu);
    }
  };
  const value = () => {
    ws();
    const c = text[i];
    if (c === '"') return str();
    if (c === '{' || c === '[') {
      if (++depth >= 128) fail();
      i++;
      ws();
      const close = c === '{' ? '}' : ']';
      const coll = c === '{' ? new Map() : [];
      if (text[i] === close) {
        i++;
        depth--;
        return coll;
      }
      for (;;) {
        if (c === '{') {
          ws();
          if (text[i] !== '"') fail();
          const k = str();
          ws();
          if (text[i] !== ':') fail();
          i++;
          coll.set(k, value());
        } else coll.push(value());
        ws();
        if (text[i] === ',') {
          i++;
          continue;
        }
        if (text[i] === close) {
          i++;
          depth--;
          return coll;
        }
        fail();
      }
    }
    for (const [lit, v] of [['true', true], ['false', false], ['null', null]]) {
      if (text.startsWith(lit, i)) {
        i += lit.length;
        return v;
      }
    }
    const m = /^-?(0|[1-9]\d*)(\.\d+)?([eE][+-]?\d+)?/.exec(text.slice(i));
    if (!m || /^[0-9]/.test(text.slice(i + m[0].length, i + m[0].length + 1))) fail();
    i += m[0].length;
    return numberFromLexeme(m[0]);
  };
  const v = value();
  ws();
  if (i !== text.length) fail();
  return v;
}

/** `String(value)` for a frontmatter value: arrays join with ',', objects are "[object Object]". */
function jsStringOf(v) {
  if (v === null) return 'null';
  if (typeof v === 'string') return v;
  if (typeof v === 'boolean') return String(v);
  if (v instanceof JNum) return v.toJs();
  if (Array.isArray(v)) return v.map((e) => (e === null ? '' : jsStringOf(e))).join(',');
  return '[object Object]';
}

/** serde_json::to_string_pretty for the scalars, Maps and arrays this verb prints. */
function jsonPretty(v, indent = '') {
  if (v === null) return 'null';
  if (typeof v === 'string' || typeof v === 'boolean') return JSON.stringify(v);
  if (v instanceof JNum) return v.toJson();
  const inner = `${indent}  `;
  if (Array.isArray(v)) {
    if (v.length === 0) return '[]';
    return `[\n${v.map((e) => inner + jsonPretty(e, inner)).join(',\n')}\n${indent}]`;
  }
  if (v.size === 0) return '{}';
  return `{\n${[...v].map(([k, e]) => `${inner}${JSON.stringify(k)}: ${jsonPretty(e, inner)}`).join(',\n')}\n${indent}}`;
}

// ─── critique_storage.rs ─────────────────────────────────────────────────────

const getCritiqueDir = (cwd, env) => join(resolveProjectRoot(cwd, {}, env), '.design-harness', 'critique');

/** `new Date().toISOString()` with ':' and '.' made '-' and the milliseconds dropped. */
export function nowFilenameStamp(ms) {
  return new Date(Math.floor(ms)).toISOString().replace(/[:.]/g, '-').replace(/-\d+Z$/, 'Z');
}

/** The frontmatter block: null values left out, a string with ':' or '#' JSON-quoted. */
function serializeFrontmatter(obj) {
  const lines = ['---'];
  for (const [k, v] of obj) {
    if (v === null) continue;
    const s = jsStringOf(v);
    const quote = typeof v === 'string' && (s.includes(':') || s.includes('#'));
    lines.push(`${k}: ${quote ? JSON.stringify(s) : s}`);
  }
  lines.push('---');
  return lines.join('\n');
}

const isIntLiteral = (s) => /^-?[0-9]+$/.test(s);

/** A snapshot's frontmatter: a Map of strings, JSON-quoted strings, integers and booleans. */
export function parseFrontmatter(text) {
  const out = new Map();
  let rest;
  if (text.startsWith('---\r\n')) rest = text.slice(5);
  else if (text.startsWith('---\n')) rest = text.slice(4);
  else return out;
  let inner = null;
  for (let i = 0; i < rest.length; i++) {
    if (rest[i] === '\n' && rest.startsWith('---', i + 1)) {
      inner = rest.slice(0, i > 0 && rest[i - 1] === '\r' ? i - 1 : i);
      break;
    }
  }
  if (inner === null) return out;
  for (let line of inner.split('\n')) {
    if (line.endsWith('\r')) line = line.slice(0, -1);
    const colon = line.indexOf(':');
    if (colon === -1) continue;
    const key = jsTrim(line.slice(0, colon));
    const value = jsTrim(line.slice(colon + 1));
    let v;
    if (value.length >= 2 && value.startsWith('"') && value.endsWith('"') && !value.slice(1).includes('\n')) {
      try {
        v = parseSerdeJson(value);
      } catch {
        v = value;
      }
    } else if (isIntLiteral(value)) {
      const n = BigInt(value);
      if (n >= -9223372036854775808n && n <= 9223372036854775807n) v = new JNum(n, null);
      else {
        const f = Number(value);
        v = Number.isFinite(f) ? new JNum(null, f) : null; // serde: a non-finite f64 is null
      }
    } else if (value === 'true' || value === 'false') v = value === 'true';
    else v = value;
    out.set(key, v);
  }
  return out;
}

/** `^\d{4}-\d{2}-\d{2}T\d{2}-\d{2}-\d{2}Z(?:~\d{4})?__.+\.md$`, as the engine checks it. */
export function isSnapshotName(f) {
  return /^\d{4}-\d{2}-\d{2}T\d{2}-\d{2}-\d{2}Z(?:~\d{4})?__[^\n]+\.md$/.test(f);
}

const byteCompare = (a, b) => Buffer.compare(Buffer.from(a, 'utf8'), Buffer.from(b, 'utf8'));

function listSnapshots(suffix, cwd, env) {
  const dir = getCritiqueDir(cwd, env);
  if (!exists(dir)) return [];
  let names;
  try {
    names = readdirSync(dir);
  } catch {
    return [];
  }
  return names
    .filter((f) => isSnapshotName(f) && f.endsWith(suffix))
    .sort(byteCompare)
    .map((f) => join(dir, f));
}

const isHttp = (target) => {
  const l = asciiLower(target);
  return l.startsWith('http://') || l.startsWith('https://');
};

const resolveLocalTargetPath = (target, cwd) => (target === '' || isHttp(target) ? null : resolve(cwd, target));

/** `url:<origin><path without trailing />` or `file:<absolute path>`. */
export function resolveTargetIdentity(target, cwd) {
  if (target === '') return null;
  if (isHttp(target)) {
    const u = parseEngineUrl(target);
    if (u === null) return null;
    const pathname = u.pathname.replace(/\/+$/, '') || '/';
    return `url:${u.scheme}://${u.hostname}${u.port ? `:${u.port}` : ''}${pathname}`;
  }
  const fp = resolveLocalTargetPath(target, cwd);
  return fp === null ? null : `file:${fp}`;
}

function fingerprintTarget(target, cwd) {
  const filePath = resolveLocalTargetPath(target, cwd);
  if (filePath === null) return null;
  try {
    if (!statSync(filePath).isFile()) return null;
    return `sha256:${createHash('sha256').update(readFileSync(filePath)).digest('hex')}`;
  } catch {
    return null;
  }
}

function readSnapshotAt(path) {
  const body = safeRead(path);
  return body === null ? null : { path, body, meta: parseFrontmatter(body) };
}

function snapshotTargetIdentity(s) {
  const id = s.meta.get('target_identity');
  if (typeof id === 'string' && id !== '') return id;
  const tp = s.meta.get('target_path');
  if (typeof tp === 'string' && tp !== '') return `file:${tp}`;
  return null;
}

const metaClosed = (s) => s.meta.get('closed') === true;

function readNewestSnapshot(slug, cwd, env) {
  const files = listSnapshots(`__${slug}.md`, cwd, env);
  return files.length ? readSnapshotAt(files.at(-1)) : null;
}

function readNewestSnapshotForIdentity(slug, want, cwd, env) {
  const hits = listSnapshots(`__${slug}.md`, cwd, env)
    .map(readSnapshotAt)
    .filter((s) => s !== null && snapshotTargetIdentity(s) === want);
  return hits.at(-1) ?? null;
}

/** The newer of two snapshots by path; on a tie, the second (Rust's max_by). */
function newer(a, b) {
  if (a === null) return b;
  if (b === null) return a;
  return byteCompare(b.path, a.path) >= 0 ? b : a;
}

/** Inserts `\nclosed: true` before the first frontmatter block's closing `---`. */
export const insertClosedFlag = (body) => body.replace(/^(---\r?\n[\s\S]*?)(\r?\n---)/, (_, a, b) => `${a}\nclosed: true${b}`);

class Uncaught extends Error {}

/** Marks a snapshot closed: its path, or null for a silent no-op; throws Uncaught where the engine fails. */
function closeSnapshot(snapshotFile, cwd, env) {
  if (snapshotFile === '') return null;
  const dir = resolve(cwd, getCritiqueDir(cwd, env));
  const snapshotPath = isAbsolute(snapshotFile) ? resolve(cwd, snapshotFile) : resolve(cwd, dir, snapshotFile);
  if (dirname(snapshotPath) !== dir || !isSnapshotName(basename(snapshotPath))) return null;
  try {
    if (!lstatSync(snapshotPath).isFile()) return null;
  } catch {
    return null;
  }
  const snapshot = readSnapshotAt(snapshotPath);
  if (snapshot === null || metaClosed(snapshot)) return null;
  const closedBody = insertClosedFlag(snapshot.body);
  if (closedBody === snapshot.body) throw new Uncaught(`Cannot close snapshot without frontmatter: ${snapshot.path}`);
  try {
    writeFileSync(snapshot.path, closedBody);
  } catch {
    /* the engine ignores a failed write */
  }
  return snapshot.path;
}

export const isReadySlug = (value) => value !== '' && /^[a-z0-9-]+$/.test(value);

function coerceSlug(value, cwd) {
  if (value === undefined || value === '') return null;
  return isReadySlug(value) ? value : slugFromTarget(value, cwd);
}

function slugCandidates(value, cwd) {
  if (value === undefined || value === '') return [];
  if (isReadySlug(value)) return [value];
  const slugs = [];
  const slug = slugFromTarget(value, cwd);
  if (slug !== null) slugs.push(slug);
  const legacy = legacySlugFromTarget(value, cwd);
  if (legacy !== null && !slugs.includes(legacy)) slugs.push(legacy);
  return slugs;
}

function readNewestSafeSnapshotForSlugs(slugs, targetIdentity, cwd, env) {
  const current = slugs.length ? readNewestSnapshot(slugs[0], cwd, env) : null;
  const legacy = targetIdentity !== null && slugs.length > 1 ? readNewestSnapshotForIdentity(slugs[1], targetIdentity, cwd, env) : null;
  return newer(current, legacy);
}

function readNewestSnapshotForIdentitySlugs(slugs, targetIdentity, cwd, env) {
  const current = slugs.length ? readNewestSnapshotForIdentity(slugs[0], targetIdentity, cwd, env) : null;
  const legacy = targetIdentity !== null && slugs.length > 1 ? readNewestSnapshotForIdentity(slugs[1], targetIdentity, cwd, env) : null;
  return newer(current, legacy);
}

/** strerror text as Rust's io::Error prints it: `<text> (os error N)`. */
const STRERROR = {
  ENOENT: 'No such file or directory',
  EACCES: 'Permission denied',
  EPERM: 'Operation not permitted',
  ENOTDIR: 'Not a directory',
  EISDIR: 'Is a directory',
  EEXIST: 'File exists',
  ELOOP: 'Too many levels of symbolic links',
  ENAMETOOLONG: 'File name too long',
  EROFS: 'Read-only file system',
  ENOSPC: 'No space left on device',
};
const rustIoError = (e) => `${STRERROR[e.code] ?? e.code} (os error ${-e.errno})`;

/** util.rs node_read_error: the engine's message for a body file it cannot read. */
function nodeReadError(p, e) {
  if (e.code === 'ENOENT') return `ENOENT: no such file or directory, open '${p}'`;
  if (e.code === 'EACCES' || e.code === 'EPERM') return `EACCES: permission denied, open '${p}'`;
  if (e.code === 'EISDIR') return 'EISDIR: illegal operation on a directory, read';
  return rustIoError(e);
}

/** `arr.slice(-limit)` for a JS number limit. */
function sliceLast(all, limit) {
  if (Number.isNaN(limit)) return all.slice();
  const s = Math.trunc(-limit);
  const start = s < 0 ? Math.max(all.length + s, 0) : Math.min(s, all.length);
  return all.slice(start);
}

function write(rest, io) {
  const { cwd, env } = io;
  const slugArg = rest[0] ?? '';
  const slug = coerceSlug(rest[0], cwd);
  const bodyFile = rest[1];
  if (slug === null || !bodyFile) {
    io.err('usage: write <slug-or-target> <body-file>\n');
    return 1;
  }
  let raw;
  try {
    raw = readFileSync(resolve(cwd, bodyFile)).toString('utf8');
  } catch (e) {
    io.err(`Error: ${nodeReadError(bodyFile, e)}\n`);
    return 1;
  }
  let parsed = new Map();
  const metaEnv = env.DESIGN_HARNESS_CRITIQUE_META;
  if (metaEnv) {
    try {
      const v = parseSerdeJson(metaEnv);
      if (v instanceof Map) parsed = v;
    } catch {
      /* not JSON: no caller metadata */
    }
  }
  // The helper, not the caller, owns the target's fingerprint and identity.
  const front = new Map([...parsed].filter(([k]) => !['target_fingerprint', 'target_path', 'target_identity'].includes(k)));
  const identity = resolveTargetIdentity(slugArg, cwd);
  if (identity !== null) front.set('target_identity', identity);
  const fp = fingerprintTarget(slugArg, cwd);
  if (fp !== null) {
    front.set('target_fingerprint', fp);
    const lp = resolveLocalTargetPath(slugArg, cwd);
    if (lp !== null) front.set('target_path', lp);
  }
  const dir = getCritiqueDir(cwd, env);
  try {
    mkdirSync(dir, { recursive: true });
  } catch {
    /* the open below reports it */
  }
  const timestamp = nowFilenameStamp((io.now ?? Date.now)());
  front.set('timestamp', timestamp);
  front.set('slug', slug);
  const contents = `${serializeFrontmatter(front)}\n${jsTrim(raw)}\n`;
  // Exclusive create with a fixed-width suffix, so a second critique in the same second keeps the first.
  for (let n = 0; n <= 9999; n++) {
    const filePath = join(dir, `${timestamp}${n === 0 ? '' : `~${String(n).padStart(4, '0')}`}__${slug}.md`);
    let fd;
    try {
      fd = openSync(filePath, 'wx');
    } catch (e) {
      if (e.code === 'EEXIST') continue;
      io.err(`Error: ${rustIoError(e)}\n`);
      return 1;
    }
    try {
      writeSync(fd, contents);
    } catch {
      /* the engine ignores a failed write */
    } finally {
      closeSync(fd);
    }
    io.out(`${filePath}\n`);
    return 0;
  }
  io.err(`Error: Too many critique snapshots for ${slug} at ${timestamp}\n`);
  return 1;
}

function latest(rest, io) {
  const { cwd, env } = io;
  const target = rest[0] ?? '';
  const format = rest[1];
  const slugs = slugCandidates(rest[0], cwd);
  if (slugs.length === 0 || (format !== undefined && format !== '' && format !== '--json')) {
    io.err('usage: latest <slug-or-target> [--json]\n');
    return 1;
  }
  const targetFingerprint = fingerprintTarget(target, cwd);
  const targetPath = resolveLocalTargetPath(target, cwd);
  const targetIdentity = resolveTargetIdentity(target, cwd);
  const readySlug = isReadySlug(target);
  const newestForSlug = readNewestSafeSnapshotForSlugs(slugs, targetIdentity, cwd, env);
  if (newestForSlug === null) return 2;
  let snap = readNewestSnapshotForIdentitySlugs(slugs, targetIdentity, cwd, env);
  // Identity-less snapshots are safe only under the current, collision-resistant slug.
  if (snap === null && !readySlug) snap = readNewestSnapshotForIdentity(slugs[0], null, cwd, env);
  snap ??= newestForSlug;
  if (metaClosed(snap)) return 2;
  const recorded = snapshotTargetIdentity(snap);
  const matching = recorded === targetIdentity;
  if (readySlug && targetPath !== null && exists(targetPath) && !matching) {
    io.err('ambiguous snapshot slug; use an explicit ./path or remove the local name collision\n');
    return 2;
  }
  const concreteTarget = !readySlug || matching;
  if (concreteTarget && recorded !== null && !matching) return 2;
  if (concreteTarget && targetPath !== null) {
    const fp = snap.meta.get('target_fingerprint');
    if (!(typeof fp === 'string' && targetFingerprint !== null && fp === targetFingerprint)) {
      try {
        closeSnapshot(snap.path, cwd, env);
      } catch (e) {
        if (!(e instanceof Uncaught)) throw e;
        io.err(`Error: ${e.message}\n`);
        return 1;
      }
      return 2;
    }
  }
  if (format === '--json') {
    io.out(`${jsonPretty(new Map([['snapshot_file', basename(snap.path)], ['body', snap.body]]))}\n`);
  } else io.out(snap.body);
  return 0;
}

function close(rest, io) {
  const { cwd, env } = io;
  const slugArg = rest[0] ?? '';
  const snapshotFile = rest[1];
  const slugs = slugCandidates(rest[0], cwd);
  if (slugs.length === 0 || !snapshotFile || rest.length > 2) {
    io.err('usage: close <resolved-target> <snapshot-file>\n');
    return 1;
  }
  if (basename(snapshotFile) !== snapshotFile || !isSnapshotName(snapshotFile) || !slugs.some((s) => snapshotFile.endsWith(`__${s}.md`))) return 2;
  const snapshotPath = join(getCritiqueDir(cwd, env), snapshotFile);
  try {
    if (!lstatSync(snapshotPath).isFile()) return 2;
  } catch {
    return 2;
  }
  const snapshot = readSnapshotAt(snapshotPath);
  if (snapshot === null) return 2;
  // A slug and a file name do not prove ownership: a modern snapshot's recorded identity must match.
  const recorded = snapshotTargetIdentity(snapshot);
  const legacyMatch = slugs.length > 1 && snapshotFile.endsWith(`__${slugs[1]}.md`);
  if (legacyMatch && recorded === null) return 2;
  if (recorded !== null && recorded !== resolveTargetIdentity(slugArg, cwd)) return 2;
  let p;
  try {
    p = closeSnapshot(snapshotFile, cwd, env);
  } catch (e) {
    if (!(e instanceof Uncaught)) throw e;
    io.err(`Error: ${e.message}\n`);
    return 1;
  }
  if (p === null) return 2;
  io.out(`${p}\n`);
  return 0;
}

function trend(rest, io) {
  const { cwd, env } = io;
  const slugs = slugCandidates(rest[0], cwd);
  if (slugs.length === 0) slugs.push('null');
  const limit = rest[1] ? jsNumber(rest[1]) : 5;
  const targetIdentity = resolveTargetIdentity(rest[0] ?? '', cwd);
  const all = listSnapshots(`__${slugs[0]}.md`, cwd, env);
  if (slugs.length > 1) {
    for (const p of listSnapshots(`__${slugs[1]}.md`, cwd, env)) {
      const s = readSnapshotAt(p);
      if ((s === null ? null : snapshotTargetIdentity(s)) === targetIdentity) all.push(p);
    }
  }
  all.sort(byteCompare);
  const rows = sliceLast(all, limit).map((f) => parseFrontmatter(safeRead(f) ?? ''));
  io.out(`${jsonPretty(rows)}\n`);
  return 0;
}

export async function runCritiqueStorage(args, io) {
  const cmd = args[0] ?? '';
  const rest = args.slice(1);
  switch (cmd) {
    case 'slug': {
      const slug = slugFromTarget(rest[0], io.cwd);
      if (slug === null) {
        io.err('no stable slug for input\n');
        return 1;
      }
      io.out(`${slug}\n`);
      return 0;
    }
    case 'write':
      return write(rest, io);
    case 'latest':
      return latest(rest, io);
    case 'close':
      return close(rest, io);
    case 'trend':
      return trend(rest, io);
    default:
      io.err(USAGE);
      return 1;
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  process.exitCode = await runCritiqueStorage(process.argv.slice(2), {
    cwd: process.cwd(),
    env: process.env,
    out: (t) => process.stdout.write(t),
    err: (t) => process.stderr.write(t),
  });
}
