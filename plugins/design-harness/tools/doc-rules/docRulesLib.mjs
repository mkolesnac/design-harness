/**
 * The pure half of `doc-rules`: the mechanical rules a Markdown doc written for people
 * keeps (a README, an owner's guide), each finding with its line. What a rule cannot
 * judge (one name for each thing, the overview before the detail, a term explained where
 * it first appears) is a reader's.
 *
 * The writing rules of English prose: standard quotes, no aside between two dashes. The
 * diagram rules of a Mermaid block: no left-to-right chain wider than a page, no
 * `subgraph`, no label that starts like a list, a marking colour that reads on a light
 * page and a dark one. The README rules: every image described, every local link and
 * image there, every jump link landing on a heading, every picture with a dark version,
 * heading levels unskipped, every local picture under the size limit.
 *
 * The repository's own test of its docs for people (`tests/reader-docs.test.mjs`) runs
 * these same rules.
 */
import { posix } from 'node:path';

/** Every rule, by the name a finding carries and `--skip` takes. */
export const RULES = ['quotes', 'dash-aside', 'diagram', 'alt-text', 'missing-file', 'anchor', 'dark-version', 'heading-level', 'picture-size', 'table-row'];

/** The rules of English prose: checked where the doc's language is `en`. */
export const ENGLISH_RULES = ['quotes', 'dash-aside'];

/** Low opening quotes („ ‚): the procedure's house style, never an English doc's for people. */
export function lowQuotes(text) {
  return text.split('\n').filter((line) => /[„‚]/.test(line));
}

/** Sentences of running text (no code, no table rows) that hold an aside between two dashes. */
export function dashAsides(text) {
  const prose = text.replace(/^```[\s\S]*?^```/gm, '');
  const found = [];
  for (const para of prose.split(/\n\s*\n/)) {
    if (/^\s*\|/.test(para)) continue;
    for (const sentence of para.replace(/\n/g, ' ').split(/(?<=[.?!])\s+/)) {
      if ((sentence.match(/ — /g) ?? []).length >= 2) found.push(sentence.trim());
    }
  }
  return found;
}

/** The body of every ```mermaid block. */
export function mermaidBlocks(text) {
  return [...text.matchAll(/^```mermaid\n([\s\S]*?)^```/gm)].map((m) => m[1]);
}

/** WCAG relative luminance of a #rgb or #rrggbb colour. */
export function luminance(hex) {
  let h = hex.replace('#', '');
  if (h.length === 3) h = [...h].map((c) => c + c).join('');
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrast(a, b) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

/** Boxes a left-to-right diagram may chain across before a page shrinks it to fit. */
export const MAX_ACROSS = 6;

/** The most boxes one path of a diagram's links runs through. */
export function longestChain(block) {
  const next = new Map();
  for (const raw of block.split('\n')) {
    const line = raw.replace(/"[^"]*"/g, '""');
    const ids = line
      .split(/\s*(?:\|[^|]*\||<?[-.=~]{2,}>?)\s*/)
      .map((part) => part.trim().match(/^([A-Za-z_][\w-]*)/)?.[1])
      .filter((id) => id && !['flowchart', 'graph', 'classDef', 'class', 'style', 'subgraph', 'end', 'direction'].includes(id));
    if (!/[-.=~]{2,}/.test(line) || /^\s*(classDef|class|style)\b/.test(line)) continue;
    for (let i = 0; i + 1 < ids.length; i++) {
      if (!next.has(ids[i])) next.set(ids[i], new Set());
      next.get(ids[i]).add(ids[i + 1]);
    }
  }
  const memo = new Map();
  const depth = (id, seen = new Set()) => {
    if (memo.has(id)) return memo.get(id);
    if (seen.has(id)) return 0;
    seen.add(id);
    let best = 1;
    for (const n of next.get(id) ?? []) best = Math.max(best, 1 + depth(n, seen));
    seen.delete(id);
    memo.set(id, best);
    return best;
  };
  return Math.max(0, ...[...next.keys()].map((id) => depth(id)));
}

/**
 * What a diagram breaks: a left-to-right chain of more than MAX_ACROSS boxes, a
 * `subgraph` (it boxes its rows in), a label that starts like a list ("1. …", which
 * Mermaid renders as "Unsupported markdown: list"), or a fill that marks something but is
 * too pale to tell from white on a dark page, too dark to tell from a dark page, or
 * carries no text colour that reads on it.
 */
export function diagramProblems(block) {
  const problems = [];
  if (/^\s*(?:flowchart|graph)\s+(LR|RL)\b/m.test(block)) {
    const across = longestChain(block);
    if (across > MAX_ACROSS) problems.push(`${across} boxes across: more than ${MAX_ACROSS} get shrunk to fit the page; turn it on its side (flowchart TD)`);
  }
  if (/^\s*subgraph\b/m.test(block)) problems.push('a subgraph: rows to compare go in one diagram, one row each, without boxes');
  for (const m of block.matchAll(/(?:\[\[|\(\[|\[|\(|\{)"\s*(\d+\.\s[^"]*)"/g)) {
    problems.push(`a label that starts like a list: "${m[1]}"`);
  }
  for (const line of block.split('\n')) {
    const style = line.match(/^\s*(?:classDef|style)\s+\S+\s+(.*)$/);
    if (!style) continue;
    const fill = style[1].match(/(?:^|,)\s*fill:\s*(#[0-9a-fA-F]{3,6})\b/);
    if (!fill) continue;
    const lum = luminance(fill[1]);
    if (lum > 0.75) problems.push(`fill ${fill[1]} is too pale to read as a colour on a dark page`);
    if (lum < 0.15) problems.push(`fill ${fill[1]} is too dark to read as a colour on a dark page`);
    const color = style[1].match(/(?:^|,)\s*color:\s*(#[0-9a-fA-F]{3,6})\b/);
    if (!color) problems.push(`fill ${fill[1]} sets no text colour, so a dark theme's light text may land on it`);
    else if (contrast(fill[1], color[1]) < 4.5) problems.push(`text ${color[1]} on ${fill[1]} is below 4.5:1`);
  }
  return problems;
}

/** Each line of the doc outside fenced code: `{ n, text }`, inline code spans blanked. */
export function proseLines(text) {
  const out = [];
  let fence = null;
  text.split('\n').forEach((line, i) => {
    const f = line.match(/^\s*(`{3,}|~{3,})/);
    if (f) {
      if (!fence) fence = f[1][0];
      else if (f[1][0] === fence) fence = null;
      return;
    }
    if (!fence) out.push({ n: i + 1, text: line.replace(/`+[^`]*`+/g, (m) => ' '.repeat(m.length)) });
  });
  return out;
}

/**
 * The first line of each run of table rows with no separator row (`|---|---|`): rows cut
 * off from their table, by a paragraph put inside it, which a page shows as plain text.
 */
export function looseTableRows(prose) {
  const blocks = [];
  for (const { n, text } of prose) {
    if (!/^\s*\|.*\|\s*$/.test(text)) continue;
    if (blocks.at(-1)?.end === n - 1) Object.assign(blocks.at(-1), { end: n, ruled: blocks.at(-1).ruled || isSeparator(text) });
    else blocks.push({ start: n, end: n, ruled: isSeparator(text) });
  }
  return blocks.filter((b) => !b.ruled).map((b) => b.start);
}

const isSeparator = (row) => /^\s*\|(?:\s*:?-+:?\s*\|)+\s*$/.test(row);

/** The line each ```mermaid block opens on. */
function mermaidLines(text) {
  return text.split('\n').flatMap((l, i) => (/^```mermaid\s*$/.test(l) ? [i + 1] : []));
}

const attr = (tag, name) => tag.match(new RegExp(`\\b${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s>]+))`, 'i'))?.slice(1).find((v) => v !== undefined) ?? null;

/**
 * Every link and image a line holds: `{ kind: 'image' | 'link', target, alt?, tag? }` —
 * Markdown images and links, reference definitions, and the `src`, `srcset` and `href`
 * of HTML tags.
 */
export function references(line) {
  const out = [];
  for (const m of line.matchAll(/(!?)\[([^\]]*)\]\(\s*<?([^)\s>]+)>?(?:\s+(?:"[^"]*"|'[^']*'))?\s*\)/g)) {
    out.push(m[1] ? { kind: 'image', target: m[3], alt: m[2] } : { kind: 'link', target: m[3] });
  }
  const def = line.match(/^\s{0,3}\[[^\]]+\]:\s*<?(\S+?)>?(?:\s|$)/);
  if (def) out.push({ kind: 'link', target: def[1] });
  for (const m of line.matchAll(/<(img|source|a)\b[^>]*>/gi)) {
    const name = m[1].toLowerCase();
    if (name === 'img' && attr(m[0], 'src')) out.push({ kind: 'image', target: attr(m[0], 'src'), alt: attr(m[0], 'alt'), tag: 'img' });
    if (name === 'source' && attr(m[0], 'srcset')) out.push({ kind: 'image', target: attr(m[0], 'srcset').split(/\s+/)[0], tag: 'source' });
    if (name === 'a' && attr(m[0], 'href')) out.push({ kind: 'link', target: attr(m[0], 'href') });
  }
  return out;
}

/** Whether a target is in the repository: no scheme, no protocol-relative host, not a jump link. */
export const isLocal = (target) => !/^(?:[a-z][a-z0-9+.-]*:|\/\/|#)/i.test(target);

/** A local target as a path relative to the repository root, from the doc's folder (`docDir`, '' for the root). */
export function localPath(target, docDir) {
  const clean = decodeURIComponent(target.split('#')[0].split('?')[0]);
  if (!clean) return null;
  return clean.startsWith('/') ? posix.normalize(clean.slice(1)) : posix.normalize(posix.join(docDir || '.', clean));
}

/** The anchor GitHub gives a heading's text: lower case, punctuation dropped, spaces as hyphens. */
export function slug(heading) {
  return heading
    .replace(/!?\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/<[^>]+>/g, '')
    .replace(/[*_`~]/g, '')
    .trim()
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s-]/gu, '')
    .replace(/\s/g, '-');
}

/** Every heading: `{ n, level, text }`, Markdown `#` headings and HTML `<h1>`–`<h6>`. */
export function headings(text) {
  const out = [];
  for (const { n, text: line } of proseLines(text)) {
    const md = line.match(/^ {0,3}(#{1,6})\s+(.*?)\s*#*\s*$/);
    if (md) out.push({ n, level: md[1].length, text: md[2] });
    for (const m of line.matchAll(/<h([1-6])\b[^>]*>(.*?)<\/h\1>/gi)) out.push({ n, level: Number(m[1]), text: m[2] });
  }
  return out;
}

/** The anchors of the doc's headings, a repeated one numbered as GitHub numbers it. */
export function anchors(text) {
  const seen = new Map();
  const out = new Set();
  for (const h of headings(text)) {
    const base = slug(h.text);
    const count = seen.get(base) ?? 0;
    seen.set(base, count + 1);
    out.add(count ? `${base}-${count}` : base);
  }
  return out;
}

/**
 * The findings of a doc: `[{ line, rule, message }]`, in line order.
 *
 * `opts`: `language` (`en` checks the rules of English prose), `docDir` (the doc's
 * folder relative to the repository root), `exists(path)` and `sizeKB(path)` (of a path
 * relative to the repository root; leave them out and the file rules are not checked),
 * `maxKB` (the picture size limit), `skip` (rule names).
 */
export function docRules(text, { language = 'en', docDir = '', exists = null, sizeKB = null, maxKB = 500, skip = [] } = {}) {
  const on = (rule) => !skip.includes(rule) && (!ENGLISH_RULES.includes(rule) || language === 'en');
  const findings = [];
  const add = (line, rule, message) => findings.push({ line, rule, message });
  const lines = text.split('\n');
  const lineOf = (fragment) => Math.max(1, lines.findIndex((l) => l.includes(fragment)) + 1);

  if (on('quotes')) lines.forEach((l, i) => /[„‚]/.test(l) && add(i + 1, 'quotes', `low quotes: write "…" in English (${l.trim().slice(0, 60)})`));
  if (on('dash-aside')) for (const s of dashAsides(text)) add(lineOf(s.split(' — ')[0].slice(-40)), 'dash-aside', `an aside between two dashes: "${s.slice(0, 80)}"`);
  if (on('diagram')) {
    const at = mermaidLines(text);
    mermaidBlocks(text).forEach((block, i) => {
      for (const p of diagramProblems(block)) add(at[i] ?? 1, 'diagram', p);
    });
  }

  const prose = proseLines(text);
  const own = anchors(text);
  if (on('table-row')) for (const n of looseTableRows(prose)) add(n, 'table-row', 'a table row outside a table: the text above it cut the table in two, so it shows as plain text');
  // A <picture> runs from its opening line to its closing one; what lies between is read together.
  const pictures = [];
  let open = null;
  for (const { n, text: line } of prose) {
    for (const m of line.matchAll(/<\/?picture\b[^>]*>/gi)) {
      if (m[0][1] !== '/') open = { start: n, body: '' };
      else if (open) {
        pictures.push({ ...open, end: n });
        open = null;
      }
    }
    if (open) open.body += `${line}\n`;
  }
  const inPicture = (n) => pictures.some((p) => n >= p.start && n <= p.end);

  const checkedFiles = new Set();
  for (const { n, text: line } of prose) {
    for (const ref of references(line)) {
      if (ref.kind === 'image' && ref.tag !== 'source' && on('alt-text') && !(ref.alt ?? '').trim()) add(n, 'alt-text', `the image ${ref.target} has no text description (alt)`);
      if (ref.target.startsWith('#') && on('anchor') && !own.has(decodeURIComponent(ref.target.slice(1)).toLowerCase())) {
        add(n, 'anchor', `the jump link ${ref.target} lands on no heading of this doc`);
      }
      if (!isLocal(ref.target)) continue;
      const path = localPath(ref.target, docDir);
      if (!path) continue;
      if (path.startsWith('..')) {
        if (on('missing-file')) add(n, 'missing-file', `${ref.target} points outside the repository`);
        continue;
      }
      if (exists && on('missing-file') && !exists(path)) add(n, 'missing-file', `${ref.target} is not in the repository (${path})`);
      if (ref.kind === 'image' && on('dark-version') && /-light\.[a-z0-9]+$/i.test(path) && !inPicture(n)) {
        add(n, 'dark-version', `${ref.target} is a light version shown outside a <picture>: dark mode would show it too`);
      }
      if (ref.kind === 'image' && sizeKB && exists?.(path) && on('picture-size') && !checkedFiles.has(path)) {
        checkedFiles.add(path);
        const kb = sizeKB(path);
        if (kb > maxKB) add(n, 'picture-size', `${ref.target} weighs ${Math.round(kb)} KB, over ${maxKB} KB`);
      }
    }
  }
  if (on('dark-version')) {
    for (const p of pictures) {
      if (!/<source\b[^>]*prefers-color-scheme:\s*dark/i.test(p.body)) add(p.start, 'dark-version', 'a <picture> with no source for dark mode (media="(prefers-color-scheme: dark)")');
      if (!/<img\b/i.test(p.body)) add(p.start, 'dark-version', 'a <picture> with no <img> for the light mode and the description');
    }
  }
  if (on('heading-level')) {
    const hs = headings(text);
    const tops = hs.filter((h) => h.level === 1);
    for (const h of tops.slice(1)) add(h.n, 'heading-level', `a second top-level heading ("${h.text.slice(0, 40)}"): a doc has one title`);
    hs.forEach((h, i) => {
      if (i && h.level > hs[i - 1].level + 1) add(h.n, 'heading-level', `the heading "${h.text.slice(0, 40)}" skips from level ${hs[i - 1].level} to ${h.level}`);
    });
  }
  return findings.sort((a, b) => a.line - b.line);
}

/** `--skip a,b`, `--language xx`, `--max-kb N`, then the files. */
export function parseArgs(argv) {
  const opts = { files: [], language: 'en', maxKB: null, skip: [], help: false };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    const value = () => argv[++i];
    if (a === '--help' || a === '-h') opts.help = true;
    else if (a === '--language') {
      opts.language = value();
      if (!/^[a-z]{2,3}$/.test(opts.language ?? '')) return { error: '--language takes a language code (en, cs …)' };
    } else if (a === '--max-kb') {
      opts.maxKB = Number(value());
      if (!(opts.maxKB > 0)) return { error: '--max-kb takes a number of kilobytes' };
    } else if (a === '--skip') {
      opts.skip = String(value() ?? '')
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
      const bad = opts.skip.filter((r) => !RULES.includes(r));
      if (bad.length) return { error: `--skip: no rule ${bad.join(', ')} (rules: ${RULES.join(', ')})` };
    } else if (a.startsWith('--')) return { error: `unknown option ${a}` };
    else opts.files.push(a);
  }
  if (!opts.help && !opts.files.length) return { error: 'name the Markdown file(s) to check' };
  return opts;
}

/** A finding as the line the CLI prints. */
export const formatFinding = (file, f) => `${file}:${f.line}: ${f.rule}: ${f.message}`;
