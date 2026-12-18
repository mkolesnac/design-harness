/**
 * The engine's own reading of an http(s) address (Impeccable 0.1.18's url.rs, a
 * subset of WHATWG URL, Apache-2.0), ported so slugs and target identities come
 * out as the engine made them. Node's URL differs on unusual hosts (IDN, numeric
 * IPv4 forms), so it is not used for these.
 */
const asciiLower = (s) => s.replace(/[A-Z]/g, (c) => c.toLowerCase());

const FORBIDDEN_HOST = new Set(['\0', '\t', '\n', '\r', ' ', '#', '/', ':', '<', '>', '?', '@', '[', '\\', ']', '^', '|', '%']);
const PATH_ENCODE_SET = new Set([' ', '"', '#', '<', '>', '?', '`', '{', '}']);

function percentEncode(s, set) {
  let out = '';
  for (const c of s) {
    const cp = c.codePointAt(0);
    if (cp <= 0x1f || cp >= 0x7f || set.has(c)) {
      for (const b of Buffer.from(c, 'utf8')) out += `%${b.toString(16).toUpperCase().padStart(2, '0')}`;
    } else out += c;
  }
  return out;
}

function percentDecode(s) {
  const bytes = Buffer.from(s, 'utf8');
  const out = [];
  for (let i = 0; i < bytes.length; ) {
    if (bytes[i] === 0x25 && i + 2 < bytes.length) {
      const h = bytes.subarray(i + 1, i + 3).toString('latin1');
      // Rust's u8::from_str_radix also takes a leading '+'.
      if (/^(?:[0-9a-fA-F]{2}|\+[0-9a-fA-F])$/.test(h) && bytes[i + 1] < 0x80 && bytes[i + 2] < 0x80) {
        out.push(parseInt(h, 16));
        i += 3;
        continue;
      }
    }
    out.push(bytes[i]);
    i += 1;
  }
  return Buffer.from(out).toString('utf8');
}

/** url.rs parse: { scheme, hostname, port, pathname } of an http(s) URL, or null where it fails. */
export function parseEngineUrl(input) {
  const trimmed = input.replace(/^[\u0000- ]+|[\u0000- ]+$/g, '');
  const cleaned = trimmed.replace(/[\t\n\r]/g, '');
  const colon = cleaned.indexOf(':');
  if (colon === -1) return null;
  const scheme = asciiLower(cleaned.slice(0, colon));
  if (scheme !== 'http' && scheme !== 'https') return null;
  const rest = cleaned.slice(colon + 1).replace(/^[/\\]+/, '');
  let authEnd = rest.search(/[/\\?#]/);
  if (authEnd === -1) authEnd = rest.length;
  const authority = rest.slice(0, authEnd);
  const after = rest.slice(authEnd);
  const at = authority.lastIndexOf('@');
  const hostport = at === -1 ? authority : authority.slice(at + 1);
  let hostRaw;
  let portRaw = null;
  if (hostport.startsWith('[')) {
    const close = hostport.indexOf(']');
    if (close === -1) return null;
    hostRaw = hostport.slice(0, close + 1);
    const p = hostport.slice(close + 1);
    if (p.startsWith(':')) portRaw = p.slice(1);
  } else {
    const c = hostport.lastIndexOf(':');
    if (c === -1) hostRaw = hostport;
    else {
      hostRaw = hostport.slice(0, c);
      portRaw = hostport.slice(c + 1);
    }
  }
  if (hostRaw === '') return null;
  let hostname;
  if (hostRaw.startsWith('[')) hostname = asciiLower(hostRaw);
  else {
    const decoded = percentDecode(hostRaw);
    for (const ch of decoded) if (FORBIDDEN_HOST.has(ch)) return null;
    hostname = decoded.toLowerCase();
  }
  let port = '';
  if (portRaw !== null && portRaw !== '') {
    if (!/^[0-9]+$/.test(portRaw)) return null;
    const n = BigInt(portRaw);
    if (n > 18446744073709551615n || n > 65535n) return null;
    if (n !== (scheme === 'http' ? 80n : 443n)) port = n.toString();
  }
  const hashAt = after.indexOf('#');
  const pathQ = hashAt === -1 ? after : after.slice(0, hashAt);
  const qAt = pathQ.indexOf('?');
  const pathPart = (qAt === -1 ? pathQ : pathQ.slice(0, qAt)).replaceAll('\\', '/');
  const segs = [];
  const raw = pathPart === '' ? [] : pathPart.slice(1).split('/');
  raw.forEach((seg, i) => {
    const lower = asciiLower(seg);
    const last = i === raw.length - 1;
    if (['..', '.%2e', '%2e.', '%2e%2e'].includes(lower)) {
      segs.pop();
      if (last) segs.push('');
    } else if (lower === '.' || lower === '%2e') {
      if (last) segs.push('');
    } else segs.push(percentEncode(seg, PATH_ENCODE_SET));
  });
  const pathname = segs.length === 0 ? '/' : `/${segs.join('/')}`;
  return { scheme, hostname, port, pathname };
}

