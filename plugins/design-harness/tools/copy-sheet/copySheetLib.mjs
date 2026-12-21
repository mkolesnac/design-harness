/**
 * Pure halves of `copy-sheet` — no file system, no browser — so they can be
 * unit-tested (`copy-sheet.test.mjs`): the argument parsing, the reading of a
 * page's words from its file, and the sheet's HTML.
 *
 * The sheet exists because versions of a page's text handed over as files have to
 * be opened one by one, and hold what only the run can read (the headlines not
 * picked, the numbers of the points a section rests on). The sheet draws each
 * version as the plain page a visitor would scroll, beside the others, with
 * nothing of the run's in it.
 */

import { escapeHtml } from '../mock-shots/mockShotsLib.mjs';
import { HEAD_CSS, columnHead } from '../option-sheet/optionSheetLib.mjs';

/** One column's width, the gap between two, and the sheet's margin. */
export const COLUMN = 552;
export const GAP = 28;
export const MARGIN = 40;

/** What every sheet says under its title. */
export const HOW_TO_READ =
  'Each column is one version of the whole page, in the words a visitor would read. Grey boxes are where pictures go, with what each will show.';

/** The flags that take a text and belong to the `--option` before them. */
const OPTION_TEXTS = { '--for': 'audience', '--readers': 'readers', '--weak': 'weak' };

/** The fields a page's file may hold: the name in the file → the name on the parsed section. */
const FIELDS = {
  headline: 'heading',
  heading: 'heading',
  line: 'heading',
  lead: 'lead',
  text: 'text',
  button: 'button',
  caption: 'caption',
  picture: 'picture',
};

export function sheetWidth(columns) {
  return 2 * MARGIN + columns * COLUMN + (columns - 1) * GAP;
}

/**
 * Parse `argv` (without node and the script) into
 * `{ out, title, note, options: [{ name, file, recommended, audience, readers, weak }] }`,
 * or `{ error }` for anything the CLI should refuse.
 */
export function parseArgs(argv) {
  const opts = { out: null, title: 'Which version should the page use?', note: '', options: [] };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    const next = () => {
      const v = argv[i + 1];
      if (v === undefined || v.startsWith('--')) return undefined;
      i += 1;
      return v;
    };
    const current = opts.options[opts.options.length - 1];
    if (arg === '--out') {
      opts.out = next();
      if (!opts.out) return { error: '--out needs the path of the .png file to write' };
    } else if (arg === '--title' || arg === '--note') {
      const v = next();
      if (!v) return { error: `${arg} needs a text` };
      opts[arg.slice(2)] = v;
    } else if (arg === '--option') {
      const name = next();
      const file = next();
      if (!name || !file) return { error: '--option needs a name and the file of its words, e.g. --option "Bills clients can check" copy/a.md' };
      opts.options.push({ name, file, recommended: false });
    } else if (arg === '--recommended' || OPTION_TEXTS[arg]) {
      if (!current) return { error: `${arg} comes before any --option` };
      if (arg === '--recommended') {
        current.recommended = true;
      } else {
        const v = next();
        if (!v) return { error: `${arg} needs a text` };
        current[OPTION_TEXTS[arg]] = v;
      }
    } else {
      return { error: `unexpected argument ${arg}` };
    }
  }
  if (!opts.out) return { error: '--out is required' };
  if (!/\.png$/i.test(opts.out)) return { error: '--out must name a .png file' };
  if (opts.options.length === 0) return { error: 'at least one --option is required' };
  if (opts.options.filter((o) => o.recommended).length > 1) return { error: 'only one --option can be --recommended' };
  return opts;
}

/**
 * A page's words from its file: `{ sections: [{ name, heading, lead, text, button,
 * picture, shows, items: [{ name, text }] }] }`, `shows` the words of its Picture line
 * (what the picture will show), if any, the first section the hero, or `{ error }`.
 * A field the sheet does not know is refused, so no line of the page goes missing
 * from it unseen; a text runs on over the lines right under it; a runner-up (`- 2 …`)
 * and any other line are the run's own notes.
 */
export function parsePage(markdown) {
  const sections = [];
  let section = null;
  let more = null; // adds a line to the text it runs on from
  for (const raw of markdown.split(/\r?\n/)) {
    const line = raw.trim();
    const title = line.match(/^##\s+(.+)$/);
    if (title) {
      section = { name: title[1], items: [] };
      sections.push(section);
      more = null;
      continue;
    }
    const item = line.match(/^[-*]\s+\*\*(.+?)\*\*\s*(.*)$/);
    const field = line.match(/^\*\*([^*]+?):\*\*\s*(.*)$/);
    if (!item && !field) {
      if (line === '' || /^([-*]|\d+\.)\s/.test(line)) more = null;
      else if (more) more(line);
      continue;
    }
    more = null;
    if (!section) return { error: `„${line}" comes before the first "## " section` };
    if (item) {
      if (/^\d+\b[^\p{L}]*$/u.test(item[1])) continue;
      const entry = { name: item[1].replace(/:$/, ''), text: item[2].replace(/^\([^)]*\)/, '').replace(/^\s*:/, '').trim() };
      section.items.push(entry);
      more = (l) => { entry.text = `${entry.text} ${l}`.trim(); };
      continue;
    }
    const name = field[1].replace(/\s*\(.*$/, '').toLowerCase();
    const key = Object.hasOwn(FIELDS, name) ? FIELDS[name] : null;
    if (!key) return { error: `section „${section.name}" holds a field the sheet does not know, „${field[1]}" (known: Headline, Heading, Lead, Text, Button, Caption, Picture)` };
    if (key === 'caption') {
      section.picture = true;
      continue;
    }
    if (key === 'picture') {
      section.picture = true;
      if (field[2]) {
        const into = section;
        into.shows = field[2];
        more = (l) => { into.shows += ` ${l}`; };
      }
      continue;
    }
    if (!field[2]) return { error: `section „${section.name}": „${field[1]}" has no words on its line` };
    if (key === 'text' && section.text) section.text += `\n${field[2]}`;
    else if (section[key]) return { error: `section „${section.name}" holds two of „${field[1]}"` };
    else section[key] = field[2];
    const into = section;
    more = (l) => { into[key] += ` ${l}`; };
  }
  if (sections.length === 0) return { error: 'no "## " section in it' };
  if (!sections[0].heading) return { error: `its first section, „${sections[0].name}", has no **Headline:**` };
  return { sections };
}

function sectionHtml(s, i, last) {
  const hero = i === 0;
  const parts = [];
  if (hero) parts.push('<nav><i></i><span></span><span></span><span></span></nav>');
  if (s.heading) parts.push(hero ? `<h3>${escapeHtml(s.heading)}</h3>` : `<h4>${escapeHtml(s.heading)}</h4>`);
  if (s.lead) parts.push(`<p>${escapeHtml(s.lead)}</p>`);
  for (const t of s.text ? s.text.split('\n') : []) parts.push(`<p>${escapeHtml(t)}</p>`);
  if (s.items.length > 0) {
    parts.push(`<div class="items">${s.items.map((it) => `<div><strong>${escapeHtml(it.name)}</strong>${it.text ? `<p>${escapeHtml(it.text)}</p>` : ''}</div>`).join('')}</div>`);
  }
  if (s.button) parts.push(`<b class="button">${escapeHtml(s.button)}</b>`);
  if (hero || s.picture) parts.push(s.shows ? `<div class="picture shows"><span>${escapeHtml(s.shows)}</span></div>` : '<div class="picture"></div>');
  const cls = [hero && 'hero', last && 'last'].filter(Boolean).join(' ');
  return `<section${cls ? ` class="${cls}"` : ''}>${parts.join('')}</section>`;
}

/**
 * The sheet: a column per option, its name and what it promises above the page, what the
 * readers said under it. The n-th sections of all the columns share a row, so the
 * first screens stand level and the pages are compared straight across.
 */
export function buildSheetHtml({ title, note = '', options }) {
  const columns = options.map((o, i) => {
    const head = columnHead({ number: i + 1, name: o.name, recommended: o.recommended, about: o.audience });
    const said = [['Test readers', o.readers], ['Weak spot', o.weak]]
      .filter(([, text]) => text)
      .map(([label, text]) => `<p><strong>${label}:</strong> ${escapeHtml(text)}</p>`);
    const sections = o.sections.map((s, n) => sectionHtml(s, n, n === o.sections.length - 1));
    return `<article style="grid-row:1/span ${sections.length + 2}">${head}${sections.join('')}<footer>${said.join('')}</footer></article>`;
  });
  return `<!doctype html><html lang="en"><head><meta charset="utf-8">
<title>${escapeHtml(title)}</title><style>
*{box-sizing:border-box}
body{margin:0;padding:${MARGIN}px;background:#e9ebee;color:#1b2027;font:19px/1.45 system-ui,-apple-system,sans-serif;overflow-wrap:anywhere}
h1,h2,h3,h4,p{margin:0}
h1{font-size:38px;line-height:1.2}
${HEAD_CSS}
.note{margin-bottom:32px}
main{display:grid;grid-template-columns:repeat(${options.length},minmax(0,1fr));gap:0 ${GAP}px}
article{display:grid;grid-template-rows:subgrid}
.option{padding:0 4px 20px}
section{display:flex;flex-direction:column;gap:12px;padding:30px;border-top:1px solid #e1e4e8;background:#fff}
section p{color:#3b434d}
.hero{gap:16px;border:0;border-radius:10px 10px 0 0}
.last{border-radius:0 0 10px 10px;background:#f7f8f9}
nav{display:flex;gap:12px;align-items:center;margin-bottom:18px}
nav i{width:90px;height:12px;margin-right:auto;background:#aeb5be}
nav span{width:40px;height:8px;background:#d5d9df}
h3{font-size:38px;line-height:1.12;letter-spacing:-.02em;text-wrap:balance}
h4{font-size:25px;line-height:1.2;text-wrap:balance}
.button{align-self:flex-start;padding:10px 18px;border-radius:6px;background:#1b2027;color:#fff;font-weight:600}
.picture{height:110px;margin-top:auto;border-radius:6px;background:linear-gradient(to top right,transparent 49.8%,#cdd2d8 49.8%,#cdd2d8 50.2%,transparent 50.2%),linear-gradient(to bottom right,#eef0f2 49.8%,#cdd2d8 49.8%,#cdd2d8 50.2%,#eef0f2 50.2%)}
.hero .picture{height:200px}
.picture.shows{display:flex;align-items:center;justify-content:center;padding:12px 16px;background:#eef0f2}
.picture.shows span{font-size:15px;line-height:1.35;color:#555c66;text-align:center;font-style:italic}
.items{display:grid;grid-template-columns:1fr 1fr;gap:18px;font-size:17px}
footer{display:grid;gap:4px;align-content:start;padding:18px 4px}
</style></head><body>
<h1>${escapeHtml(title)}</h1>
<p class="note">${escapeHtml([HOW_TO_READ, note].filter(Boolean).join(' '))}</p>
<main>
${columns.join('\n')}
</main></body></html>
`;
}
