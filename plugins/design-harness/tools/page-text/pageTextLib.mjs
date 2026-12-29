/**
 * Pure half of `page-text` — no network, no file system — so it can be
 * unit-tested (`page-text.test.mjs`): the argument parsing and the HTML-to-text
 * outline.
 *
 * The CLI exists because every design run on a site had its inventory and its
 * argument-and-copy agent write an HTML stripper by hand to read a page's words
 * in rendered order, each a few turns and one call per page.
 *
 * The outline is read from the served HTML, so it is what a statically rendered
 * page ships: an interactive island appears in its server-rendered first state
 * only, marked `[island <Name>]`, and its later screens are `site-walks`'s to
 * capture. The island's wrapping tag is the surface's framework preset's
 * `islandTag` (`lib/browser/devStrip.mjs`); without one no island is marked.
 * Elements hidden by CSS are not detected — this is the page's text, not what a
 * screenshot shows.
 */

import { pageStem } from '../mock-shots/mockShotsLib.mjs';

export { pageStem };

const USAGE_HINT = 'design-harness page-text --base <url> --pages /,/pricing/,… [--out <dir>] [--surface NAME | --site FOLDER]';

/**
 * Parse `argv` (without node and the script). Returns `{ base, pages, out }`,
 * or `{ error }` for anything the CLI should refuse.
 */
export function parsePageTextArgs(argv) {
  let base = null;
  let pages = null;
  let out = null;
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    const value = argv[i + 1];
    if (arg === '--base' || arg === '--pages' || arg === '--out') {
      if (value === undefined || value.startsWith('--')) return { error: `${arg} needs a value (${USAGE_HINT})` };
      i += 1;
      if (arg === '--base') base = value.replace(/\/+$/, '');
      else if (arg === '--out') out = value;
      else pages = value.split(',').map((s) => s.trim()).filter(Boolean);
    } else {
      return { error: `unknown argument ${arg} (${USAGE_HINT})` };
    }
  }
  if (!base) return { error: `--base is required (${USAGE_HINT})` };
  if (!/^https?:\/\//.test(base)) return { error: `--base must be an http(s) URL, got ${base}` };
  if (!pages || pages.length === 0) return { error: `--pages is required (${USAGE_HINT})` };
  const bad = pages.find((p) => !p.startsWith('/'));
  if (bad) return { error: `each page is a site path starting with /, got ${bad}` };
  return { base, pages, out };
}

const ENTITIES = {
  nbsp: ' ', amp: '&', quot: '"', apos: "'", lt: '<', gt: '>', ndash: '–', mdash: '—', hellip: '…',
  copy: '©', reg: '®', trade: '™', larr: '←', uarr: '↑', rarr: '→', darr: '↓', middot: '·', bull: '•',
  lsquo: '‘', rsquo: '’', ldquo: '“', rdquo: '”', times: '×', minus: '−', deg: '°', euro: '€', pound: '£',
};

/** Decode the named entities a page carries and every numeric one. */
export function decodeEntities(s) {
  return s.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (m, code) => {
    if (code[0] === '#') {
      const n = code[1] === 'x' || code[1] === 'X' ? parseInt(code.slice(2), 16) : parseInt(code.slice(1), 10);
      return Number.isFinite(n) ? String.fromCodePoint(n) : m;
    }
    return ENTITIES[code.toLowerCase()] ?? m;
  });
}

function attr(tag, name) {
  const m = tag.match(new RegExp(`\\s${name}="([^"]*)"`, 'i'));
  return m ? decodeEntities(m[1]) : '';
}

/**
 * `«section #id .first-class @label»` for a landmark's opening tag — guillemets,
 * since a `<…>` marker would be eaten by the tag stripping that follows.
 */
function landmark(tag, name) {
  const id = attr(tag, 'id');
  const cls = attr(tag, 'class').split(/\s+/).filter(Boolean)[0] ?? '';
  const label = attr(tag, 'aria-label');
  return `\n«${name}${id ? ` #${id}` : ''}${cls ? ` .${cls}` : ''}${label ? ` @${label}` : ''}»\n`;
}

const LANDMARKS = 'header|nav|main|footer|section|aside|figure|form|dialog|details';
const BLOCKS = 'p|li|div|figcaption|blockquote|summary|dt|dd|tr|th|td|label|button|ul|ol|dl|table';

/** A tag's attributes by lower-case name, whatever their order and quotes. */
function attributes(tag) {
  const found = {};
  for (const [, name, double, single, bare] of tag.matchAll(/\s([a-z][\w:.-]*)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+))/gi)) {
    found[name.toLowerCase()] ??= decodeEntities(double ?? single ?? bare ?? '');
  }
  return found;
}

/**
 * What stands for the page outside the site, read from its head: the meta
 * description a search result shows, the address of the icon a browser tab
 * shows (`rel="icon"`, or „shortcut icon"), and the picture a shared link shows
 * (`og:image`, else `twitter:image`). Each is '' where the head names none.
 */
export function readHead(html) {
  const head = (html.match(/<head\b[^>]*>([\s\S]*?)<\/head>/i) ?? [null, html])[1]
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<(script|style|noscript|template)\b[\s\S]*?<\/\1>/gi, '');
  const metas = [...head.matchAll(/<meta\b[^>]*>/gi)].map(([tag]) => attributes(tag));
  const meta = (name) => metas.find((m) => (m.name ?? m.property ?? '').toLowerCase() === name && m.content?.trim())?.content.trim() ?? '';
  const icon = [...head.matchAll(/<link\b[^>]*>/gi)]
    .map(([tag]) => attributes(tag))
    .find((l) => l.href && (l.rel ?? '').toLowerCase().split(/\s+/).includes('icon'));
  return { description: meta('description'), icon: icon?.href ?? '', sharePicture: meta('og:image') || meta('twitter:image') };
}

/**
 * The page's title, its head's facts (`readHead`) and its visible text in rendered order:
 * headings as `#h1 …`, links as `text → href`, landmarks as `«tag #id .class
 * @label»`, images with alt text as `[img: …]`, islands (elements named
 * `islandTag`, their component from `component-url`) as `[island Name]` …
 * `[/island]`, one block per line.
 */
export function htmlToOutline(html, { islandTag = null } = {}) {
  const title = decodeEntities((html.match(/<title[^>]*>([\s\S]*?)<\/title>/i) ?? [])[1]?.trim() ?? '');
  let body = (html.match(/<body[\s\S]*<\/body>/i) ?? [html])[0];
  body = body.replace(/<!--[\s\S]*?-->/g, '').replace(/<(script|style|svg|noscript|template)\b[\s\S]*?<\/\1>/gi, '');
  // A `>` inside a quoted attribute value does not end its tag: it is escaped before the tags are read.
  body = body.replace(/<[a-z](?:"[^"]*"|'[^']*'|[^>"'])*>/gi, (tag) =>
    tag.replace(/"[^"]*"|'[^']*'/g, (value) => value.replace(/</g, '&lt;').replace(/>/g, '&gt;')));
  if (islandTag) {
    const tag = islandTag.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    body = body
      .replace(new RegExp(`<${tag}\\b[^>]*>`, 'gi'), (open) => {
        const url = attr(open, 'component-url');
        const name = url.split('/').pop()?.replace(/\.[jt]sx?$/, '') || 'unnamed';
        return `\n[island ${name}]\n`;
      })
      .replace(new RegExp(`<\\/${tag}>`, 'gi'), '\n[/island]\n');
  }
  body = body
    .replace(/<a\b([^>]*)>([\s\S]*?)<\/a>/gi, (m, attrs, inner) => {
      const href = attr(` ${attrs}`, 'href');
      const text = inner.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
      return ` ${text || attr(` ${attrs}`, 'aria-label')} → ${href} `;
    })
    .replace(/<img\b[^>]*>/gi, (tag) => {
      const alt = attr(tag, 'alt');
      return alt ? ` [img: ${alt}] ` : '';
    })
    .replace(new RegExp(`<(${LANDMARKS})\\b[^>]*>`, 'gi'), (tag, name) => landmark(tag, name.toLowerCase()))
    .replace(/<h([1-6])\b[^>]*>/gi, '\n#h$1 ')
    .replace(new RegExp(`<\\/(h[1-6]|${LANDMARKS}|${BLOCKS})>`, 'gi'), '\n')
    .replace(new RegExp(`<(${BLOCKS})\\b[^>]*>`, 'gi'), '\n')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<[^>]+>/g, '');
  const text = decodeEntities(body)
    .replace(/ /g, ' ')
    .split('\n')
    .map((line) => line.replace(/[ \t]+/g, ' ').trim())
    .filter(Boolean)
    .join('\n');
  return { title, ...readHead(html), text };
}

/**
 * The block printed for one page: its path, HTTP status, title, description,
 * tab icon, share picture and text. A head's fact the page lacks is printed
 * `(none)`, so it is seen to be missing.
 */
export function formatPage(page, status, outline) {
  return [
    `## ${page} · ${status}`,
    `TITLE ${outline.title}`,
    `DESCRIPTION ${outline.description || '(none)'}`,
    `TAB ICON ${outline.icon || '(none)'}`,
    `SHARE PICTURE ${outline.sharePicture || '(none)'}`,
    '',
    outline.text,
    '',
  ].join('\n');
}
