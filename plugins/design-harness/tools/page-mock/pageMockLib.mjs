/**
 * Pure half of `page-mock` — no network, no file system — so it can be
 * unit-tested (`page-mock.test.mjs`): argument parsing, turning a page served
 * by the dev server into a static file that still renders from a scratch
 * folder, and swapping elements for candidate fragments.
 *
 * The CLI exists because every site run that redraws a picture had each
 * picture agent write its own mock builder: fetch the served page, point its
 * assets back at the dev server, drop the dev toolbar, swap one figure.
 *
 * What a static copy drops of the dev server's chrome comes from the surface's
 * framework preset (`lib/browser/devStrip.mjs`), passed in as `devStrip`.
 *
 * The element finder is a small scanner, not a full HTML parser: it matches the
 * first opening tag for `#id`, `.class`, `tag`, `tag.class` or `tag#id`
 * (classes may be chained) and balances that tag name to its closing tag. It is
 * written for well-formed served HTML; a selector it cannot read is refused
 * rather than guessed.
 */
import { devStripOf } from '../../lib/browser/devStrip.mjs';

const USAGE_HINT =
  'design-harness page-mock --base <url> --page <path> --out <file.html> [--replace "<selector>=<fragment.html>"]… [--css <file>]… [--strip-scripts] [--surface NAME]';

/**
 * Parse `argv` (without node and the script). Returns
 * `{ base, page, out, replaces: [{selector, file}], css: [file], stripScripts }`,
 * or `{ error }` for anything the CLI should refuse.
 */
export function parsePageMockArgs(argv) {
  let base = null;
  let page = null;
  let out = null;
  const replaces = [];
  const css = [];
  let stripScripts = false;
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--strip-scripts') {
      stripScripts = true;
      continue;
    }
    const value = argv[i + 1];
    if (['--base', '--page', '--out', '--replace', '--css'].includes(arg)) {
      if (value === undefined || value.startsWith('--')) return { error: `${arg} needs a value (${USAGE_HINT})` };
      i += 1;
      if (arg === '--base') base = value.replace(/\/+$/, '');
      else if (arg === '--page') page = value.startsWith('/') ? value : `/${value}`;
      else if (arg === '--out') out = value;
      else if (arg === '--css') css.push(value);
      else {
        const eq = value.indexOf('=');
        if (eq <= 0 || eq === value.length - 1) return { error: `--replace takes "<selector>=<fragment file>", got "${value}"` };
        const selector = value.slice(0, eq).trim();
        if (!parseSelector(selector)) return { error: `--replace: cannot read the selector "${selector}" (use #id, .class, tag, tag.class or tag#id)` };
        replaces.push({ selector, file: value.slice(eq + 1) });
      }
      continue;
    }
    return { error: `unknown argument ${arg} (${USAGE_HINT})` };
  }
  if (!base || !/^https?:\/\//.test(base)) return { error: `--base must be the dev server's URL (${USAGE_HINT})` };
  if (!page) return { error: `--page is required (${USAGE_HINT})` };
  if (!out || !out.endsWith('.html')) return { error: `--out must be an .html file (${USAGE_HINT})` };
  return { base, page, out, replaces, css, stripScripts };
}

/** `tag.a.b`, `#id`, `.a`, `tag#id` → `{ tag, id, classes }`, or null when unreadable. */
export function parseSelector(selector) {
  const m = /^([a-zA-Z][\w-]*)?((?:[#.][\w-]+)*)$/.exec(selector.trim());
  if (!m || (!m[1] && !m[2])) return null;
  const parts = m[2].match(/[#.][\w-]+/g) ?? [];
  const ids = parts.filter((p) => p.startsWith('#')).map((p) => p.slice(1));
  if (ids.length > 1) return null;
  return {
    tag: m[1] ? m[1].toLowerCase() : null,
    id: ids[0] ?? null,
    classes: parts.filter((p) => p.startsWith('.')).map((p) => p.slice(1)),
  };
}

function attr(attrs, name) {
  const m = new RegExp(`(?:^|\\s)${name}\\s*=\\s*("([^"]*)"|'([^']*)'|([^\\s>]+))`, 'i').exec(attrs);
  return m ? (m[2] ?? m[3] ?? m[4] ?? '') : null;
}

/**
 * The first element matching `selector`: `{ start, end }` offsets of its outer
 * HTML, or null. The closing tag is found by balancing the same tag name.
 */
export function findElement(html, selector) {
  const sel = parseSelector(selector);
  if (!sel) return null;
  const open = /<([a-zA-Z][\w-]*)(\s[^>]*)?>/g;
  let m;
  while ((m = open.exec(html))) {
    const tag = m[1].toLowerCase();
    const attrs = m[2] ?? '';
    if (sel.tag && tag !== sel.tag) continue;
    if (sel.id && attr(attrs, 'id') !== sel.id) continue;
    if (sel.classes.length) {
      const have = (attr(attrs, 'class') ?? '').split(/\s+/);
      if (!sel.classes.every((c) => have.includes(c))) continue;
    }
    const start = m.index;
    const afterOpen = open.lastIndex;
    if (/\/\s*>$/.test(m[0])) return { start, end: afterOpen };
    const scan = new RegExp(`<(/?)${tag}(?=[\\s>/])[^>]*>`, 'gi');
    scan.lastIndex = afterOpen;
    let depth = 1;
    let t;
    while ((t = scan.exec(html))) {
      if (t[1]) depth -= 1;
      else if (!/\/\s*>$/.test(t[0])) depth += 1;
      if (depth === 0) return { start, end: scan.lastIndex };
    }
    return null;
  }
  return null;
}

/** Replace each selector's first match with its fragment. Throws naming any selector that matches nothing. */
export function replaceElements(html, replacements) {
  let out = html;
  for (const { selector, fragment } of replacements) {
    const hit = findElement(out, selector);
    if (!hit) throw new Error(`no element matches "${selector}"`);
    out = out.slice(0, hit.start) + fragment + out.slice(hit.end);
  }
  return out;
}

/**
 * The host the mock's assets are asked for. A dev server may answer a
 * cross-site request — a photograph, a font — with 403, and it may listen only
 * where `localhost` resolves (on some machines [::1] alone, so 127.0.0.1 gets
 * no answer at all). `mock-shots` and `measure` address their folder server as
 * `localhost` too, and two `localhost` origins are one site whatever the ports,
 * so a loopback base (127.0.0.1, [::1]) is asked as `localhost`.
 */
export function assetBaseFor(base) {
  return base.replace(/^(https?:\/\/)(?:127\.0\.0\.1|\[::1\])(?=[:/]|$)/i, '$1localhost');
}

function absolute(base, path) {
  return `${base}${path}`;
}

/**
 * The served page as a static file: the framework's dev-only pieces gone (the
 * preset's strips, in order — a dev toolbar, a dev client script; with
 * `stripScripts`, every script), every root-relative URL in an attribute, a
 * srcset or a CSS `url()` pointed at the dev server, so the file renders from
 * any folder while a fragment's own relative paths still resolve next to it.
 */
export function toStaticHtml(html, base, { stripScripts = false, devStrip = devStripOf() } = {}) {
  let out = devStrip.strip(html);
  if (stripScripts) out = out.replace(/<script\b[\s\S]*?<\/script>/gi, '');
  out = out.replace(/\b(src|href|poster|action|data-src)\s*=\s*(["'])\/(?!\/)/gi, (_, a, q) => `${a}=${q}${absolute(base, '/')}`);
  out = out.replace(/\b(srcset|imagesrcset)\s*=\s*(["'])([^"']*)\2/gi, (_, a, q, v) =>
    `${a}=${q}${v.replace(/(^|,\s*)\/(?!\/)/g, (__, lead) => `${lead}${absolute(base, '/')}`)}${q}`,
  );
  out = out.replace(/url\(\s*(["']?)\/(?!\/)/gi, (_, q) => `url(${q}${absolute(base, '/')}`);
  out = out.replace(/@import\s+(["'])\/(?!\/)/gi, (_, q) => `@import ${q}${absolute(base, '/')}`);
  return out;
}

/** Add stylesheets' text just before `</head>`, each in a <style> of its own. */
export function addStyles(html, cssTexts) {
  if (!cssTexts.length) return html;
  const styles = cssTexts.map((t) => `<style data-page-mock>\n${t}\n</style>`).join('\n');
  return /<\/head>/i.test(html) ? html.replace(/<\/head>/i, `${styles}\n</head>`) : `${styles}\n${html}`;
}
