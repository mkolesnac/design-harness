/**
 * Pure half of `link-check`: the arguments, the links and jump targets a page's HTML
 * holds, where each link leads, what a status says, and the printed report. Tested by
 * `link-check.test.mjs`.
 */
import { decodeEntities } from '../page-text/pageTextLib.mjs';

export const DEFAULT_MAX = 500;
const USAGE_HINT = 'design-harness link-check [--base <url>] [--surface NAME | --site FOLDER] [--start /,/new/] [--external [--own-host <domain>|none]] [--max 500] [--out FILE.json]';

/** argv → `{ base, start, external, ownHost, max, out }`, or `{ error }`. */
export function parseArgs(argv) {
  const opts = { base: null, start: ['/'], external: false, ownHost: null, max: DEFAULT_MAX, out: null };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--external') {
      opts.external = true;
      continue;
    }
    if (!['--base', '--start', '--own-host', '--max', '--out'].includes(arg)) return { error: `unknown argument ${arg} (${USAGE_HINT})` };
    const value = argv[i + 1];
    if (value === undefined || value.startsWith('--')) return { error: `${arg} needs a value (${USAGE_HINT})` };
    i += 1;
    if (arg === '--start') opts.start = value.split(',').map((s) => s.trim()).filter(Boolean);
    else if (arg === '--own-host') opts.ownHost = value.replace(/^https?:\/\//, '').replace(/\/.*$/, '').toLowerCase();
    else if (arg === '--max') opts.max = Number(value);
    else if (arg === '--base') opts.base = value.replace(/\/+$/, '');
    else opts.out = value;
  }
  if (!opts.base) return { error: `--base is required (${USAGE_HINT})` };
  if (!/^https?:\/\//.test(opts.base)) return { error: `--base must be an http(s) URL, got ${opts.base}` };
  const bad = opts.start.find((p) => !p.startsWith('/'));
  if (bad || !opts.start.length) return { error: `--start takes site paths starting with /${bad ? `, got ${bad}` : ''}` };
  if (!Number.isInteger(opts.max) || opts.max < 1) return { error: '--max takes a whole number of pages' };
  return opts;
}

/** A tag's attributes by lower-case name, quoted or not. */
function attributes(tag) {
  const out = {};
  for (const m of tag.matchAll(/([^\s"'<>/=]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+))/g)) out[m[1].toLowerCase()] ??= decodeEntities(m[2] ?? m[3] ?? m[4]).trim();
  return out;
}

/** The addresses in a `srcset`. */
const srcset = (value) => value.split(/,\s+/).map((part) => part.trim().split(/\s+/)[0]).filter(Boolean);

/** `<link>` relations that name no file of the site: a host to reach early, a pingback. */
const NO_FILE = /\b(preconnect|dns-prefetch|pingback|webmention|me|author|license)\b/i;

/**
 * What a page's HTML points at: `links`, each `{ to, kind: 'link' | 'file', text }`, and
 * `ids`, the targets a jump link can land on. A form's address is left out (asking for it
 * could send something), and so is anything in a comment, a template or a script's text.
 * `canonical` is the page's own address on the live site, where it states one.
 */
export function readPage(html) {
  const text = html.replace(/<!--[\s\S]*?-->/g, '').replace(/<(script|style|template)\b([^>]*)>[\s\S]*?<\/\1>/gi, '<$1$2></$1>');
  const links = [];
  const ids = new Set();
  let canonical = null;
  for (const m of text.matchAll(/<([a-z][a-z0-9-]*)\b((?:"[^"]*"|'[^']*'|[^'">])*)>/gi)) {
    const name = m[1].toLowerCase();
    const a = attributes(m[2]);
    if (a.id) ids.add(a.id);
    if (name === 'a' && a.name) ids.add(a.name);
    const file = (to) => to && links.push({ to, kind: 'file', text: '' });
    if ((name === 'a' || name === 'area') && a.href !== undefined) {
      const inner = name === 'a' ? text.slice(m.index + m[0].length).split(/<\/a>/i)[0] : '';
      const words = decodeEntities(inner.replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();
      links.push({ to: a.href, kind: 'link', text: (words || a['aria-label'] || a.alt || '').slice(0, 60) });
    } else if (name === 'link' && a.href) {
      if (/\bcanonical\b/i.test(a.rel ?? '')) canonical = a.href;
      else if (!NO_FILE.test(a.rel ?? '')) file(a.href);
    } else if (['img', 'source', 'script', 'video', 'audio', 'iframe', 'track', 'embed'].includes(name)) {
      file(a.src);
      file(a.poster);
      if (a.srcset) srcset(a.srcset).forEach(file);
    }
  }
  return { links, ids, canonical };
}

/** A host without its `www.`: both names are the one site. */
export const bareHost = (host) => host.toLowerCase().replace(/^www\./, '');

/**
 * Where a link found on `page` (a full URL on the checked server) leads: `{ skip: true }`
 * (mail, telephone, a script, data), `{ external: url }`, or `{ internal: url, jump }`. An
 * address on one of the site's own live hosts (`ownHosts`, with or without `www.`) is the same path here: the live
 * site is never asked.
 */
export function resolveLink(to, page, ownHosts = []) {
  if (/^(mailto|tel|sms|javascript|data|blob|about):/i.test(to)) return { skip: true };
  let url;
  try {
    url = new URL(to, page);
  } catch {
    return { invalid: true };
  }
  if (!/^https?:$/.test(url.protocol)) return { skip: true };
  const here = new URL(page);
  if (url.origin !== here.origin) {
    if (!ownHosts.some((h) => bareHost(h) === bareHost(url.host))) {
      url.hash = '';
      return { external: url.href };
    }
    url = new URL(`${url.pathname}${url.search}${url.hash}`, here.origin);
  }
  let jump = url.hash.slice(1).split(':~:')[0];
  try {
    jump = decodeURIComponent(jump);
  } catch {
    // as written
  }
  url.hash = '';
  return { internal: url.href, jump: jump && jump.toLowerCase() !== 'top' ? jump : null };
}

/**
 * What an outside address's answer says: `ok`, `broken` (gone, or no such host), or
 * `unsure` with why: many sites turn an automated visit away from a page that is there.
 */
export function externalVerdict({ status, code }) {
  if (status >= 200 && status < 400) return { state: 'ok' };
  if (status === 404 || status === 410) return { state: 'broken', why: `answers ${status}` };
  if (code === 'ENOTFOUND') return { state: 'broken', why: 'no such host' };
  return { state: 'unsure', why: status ? `answers ${status}` : code === 'timeout' ? 'no answer in time' : `no answer (${code ?? 'unknown'})` };
}

/** Findings (`{ to, why, from, text }`) grouped by where they lead, each with the pages that hold it. */
export function groupFindings(findings) {
  const groups = new Map();
  for (const f of findings) {
    const key = `${f.to}\n${f.why}`;
    if (!groups.has(key)) groups.set(key, { to: f.to, why: f.why, on: [] });
    const on = groups.get(key).on;
    if (!on.some((o) => o.page === f.from && o.text === f.text)) on.push({ page: f.from, text: f.text });
  }
  return [...groups.values()];
}

const SHOWN = 5;

/** The report: what is broken inside the site, then the outside addresses, then the count. */
export function formatReport({ broken, external, pages, files, capped, externalCount, noOwnHost = false }) {
  const lines = [];
  const list = (title, groups) => {
    if (!groups.length) return;
    if (lines.length) lines.push('');
    lines.push(title);
    for (const g of groups) {
      lines.push(`  ✗ ${g.to}  ${g.why}`);
      for (const o of g.on.slice(0, SHOWN)) lines.push(`      on ${o.page}${o.text ? `  „${o.text}"` : ''}`);
      if (g.on.length > SHOWN) lines.push(`      and in ${g.on.length - SHOWN} more places`);
    }
  };
  list('Broken inside the site', broken);
  list('Broken on other sites', external.filter((g) => g.state === 'broken'));
  list('Other sites that gave no clear answer (look by hand)', external.filter((g) => g.state === 'unsure'));
  if (lines.length) lines.push('');
  const outside = externalCount === null ? 'other sites not asked' : `${externalCount} addresses on other sites`;
  lines.push(`${pages} pages and ${files} files read, ${outside}: ${broken.length} broken inside the site${externalCount === null ? '' : `, ${external.filter((g) => g.state === 'broken').length} on other sites`}`);
  if (noOwnHost) lines.push('no page states the site\'s live address, so no other site was asked: name it with --own-host <domain>, or --own-host none where it has none');
  if (capped) lines.push(`stopped at ${pages} pages (--max): the rest of the site was not read`);
  return lines.join('\n');
}
