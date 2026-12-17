/**
 * Pure halves of `option-sheet` — no file system, no browser — so they can be
 * unit-tested (`option-sheet.test.mjs`): the argument parsing, the captions,
 * the sheet's HTML and the `mock-shots` call that renders it.
 *
 * The sheet exists because a design checkpoint that asks the owner to choose
 * between options whose pictures are a list of paths makes each be opened on
 * its own, and A is never seen beside B. The sheet puts every option under its
 * head, the n-th picture of each option in the same place, so "today at 1366" of
 * A sits beside or above "today at 1366" of B, drawn as wide, and each such place
 * as wide against the others as its pictures are, so a phone screen is as narrow
 * beside a desktop screen as it is. It is rendered to a PNG rather than handed
 * over as a page, because an editor tab shows an image but only the source of
 * an .html file.
 */

import { captureName, escapeAttr, escapeHtml } from '../mock-shots/mockShotsLib.mjs';

/** Separates an image path from its caption in an argument: `a.png::Today at 1366`. */
export const CAPTION_SEPARATOR = '::';

/** The sheet is rendered this wide, so two 1366 captures side by side stay readable when zoomed. */
export const SHEET_WIDTH = 2400;

/**
 * The tallest sheet rendered whole: Chromium repeats the top of a full-page
 * capture taller than 16384 px instead of drawing the rest, so a sheet whose
 * pictures would run past this narrows its grid until it fits.
 */
export const MAX_SHEET_HEIGHT = 16000;

/**
 * How much smaller a sheet's pictures may be drawn in columns than in rows before the
 * options are set one under the other: at 1.5 or more, rows. Two desktop screens side by
 * side stay columns; three or more, or a desktop screen beside a phone's, go to rows.
 */
export const ROWS_GAIN = 1.5;

// The sheet's measures, as `buildSheetHtml`'s styles set them.
const PAD = 32; // the sheet's side padding
const GAP = 32; // between columns
const FIG = 20; // a figure's padding, both sides together
const CAPTION = 40; // a caption under its picture
const ROW_GAP = 24; // between the rows of a grid, and between the figures of a line
const TOP = 90 + 40; // the title, and the grid's padding
const HEAD = 60; // an option's name
const ABOUT = 40; // its sentence

/**
 * Each picture's size as the sheet draws it, in picture pixels: the n-th pictures of every
 * option drawn at one width, the widest of them, their heights in their own proportion. So a
 * render made at 1536 px stands as wide as the 1366 px capture of the same screen beside it,
 * while a phone screen's row stays as much narrower than a desktop screen's as it is.
 * Blank places (width 0) stay blank.
 */
export function levelRows(sizes) {
  const slots = slotWidths(sizes);
  return sizes.map((o) => o.map((s, r) => (s.width ? { width: slots[r], height: Math.round((s.height * slots[r]) / s.width) } : s)));
}

/** The widest picture of the sheet, in its own pixels. */
const widest = (sizes) => Math.max(1, ...sizes.flat().map((s) => s.width));

/**
 * The widths of the sheet's slots, in the pictures' own pixels: slot r is as wide as the
 * widest r-th picture of any option, so the n-th pictures of every option line up.
 */
export function slotWidths(sizes) {
  const rows = Math.max(0, ...sizes.map((o) => o.length));
  return Array.from({ length: rows }, (_, r) => Math.max(1, ...sizes.map((o) => (o[r] ? o[r].width : 0))));
}

/**
 * The slots packed into lines at scale `scale`, each line no wider than `inner` px: the
 * indices of the slots of each line, left to right.
 */
export function packLines(slots, scale, inner) {
  const lines = [];
  let line = [];
  let used = 0;
  slots.forEach((w, i) => {
    const need = w * scale + FIG + (line.length ? ROW_GAP : 0);
    if (line.length && used + need > inner) {
      lines.push(line);
      line = [];
      used = 0;
    }
    used += line.length ? need : w * scale + FIG;
    line.push(i);
  });
  if (line.length) lines.push(line);
  return lines;
}

/**
 * The sheet's estimated height, the options set as `layout` ('columns' or 'rows') and every
 * picture drawn at `scale` (sheet pixels per picture pixel). `note`: whether a line stands
 * under the title; `about`: whether each option carries a sentence.
 */
export function sheetHeight(sizes, { layout = 'columns', scale = 1, width = SHEET_WIDTH, note = false, about = [] } = {}) {
  let height = TOP + (note ? 60 : 0);
  const head = HEAD + (about.some(Boolean) ? ABOUT : 0);
  if (layout === 'columns') {
    height += head + 40;
    const rows = Math.max(0, ...sizes.map((o) => o.length));
    for (let r = 0; r < rows; r += 1) {
      height += Math.max(0, ...sizes.map((o) => (o[r] ? o[r].height * scale : 0))) + FIG + CAPTION + ROW_GAP;
    }
    return Math.ceil(height);
  }
  const lines = packLines(slotWidths(sizes), scale, width - 2 * PAD);
  sizes.forEach((o, i) => {
    height += HEAD + (about[i] ? ABOUT : 0) + 16 + 40;
    for (const line of lines) {
      height += Math.max(0, ...line.map((r) => (o[r] ? o[r].height * scale : 0))) + FIG + CAPTION + ROW_GAP;
    }
  });
  return Math.ceil(height);
}

/**
 * How the sheet is laid out, from each option's picture sizes (`sizes[option][row]` =
 * `{ width, height }`, as `levelRows` gives them). Every picture is drawn at one scale of
 * those sizes, so a phone screen stays as narrow beside a desktop screen as it is. In columns, an option a column, the widest picture
 * fills its column; in rows, an option a row with its pictures left to right (wrapping onto
 * lines that every option shares), pictures are drawn at most at those sizes. Rows are
 * chosen where they draw the pictures `ROWS_GAIN` times larger. Either way the scale steps
 * down until the sheet fits `MAX_SHEET_HEIGHT`. Returns `{ layout, scale, lines, slots }`
 * (`lines` and `slots` for rows; `slots` in the pictures' pixels).
 */
export function sheetLayout(sizes, { width = SHEET_WIDTH, maxHeight = MAX_SHEET_HEIGHT, note = false, about = [] } = {}) {
  const fit = (layout, scale) => {
    let s = scale;
    while (s > 0.05 && sheetHeight(sizes, { layout, scale: s, width, note, about }) > maxHeight) s *= 0.97;
    return Math.round(s * 1000) / 1000;
  };
  const columns = sizes.length;
  const content = (width - 2 * PAD - GAP * (columns - 1)) / columns - FIG;
  const cols = fit('columns', content / widest(sizes));
  const slots = slotWidths(sizes);
  const rows = fit('rows', Math.min(1, (width - 2 * PAD - FIG) / Math.max(...slots)));
  if (columns > 1 && rows >= cols * ROWS_GAIN) return { layout: 'rows', scale: rows, slots, lines: packLines(slots, rows, width - 2 * PAD) };
  return { layout: 'columns', scale: cols };
}

/**
 * Parse `argv` (without node and the script) into
 * `{ out, title, note, numbered, options: [{ label, about, recommended, images: [{ path, caption }] }] }`.
 * Every argument after `--option LABEL` up to the next `--option` is one of
 * that option's images, or its `--about TEXT` or `--recommended`. Returns `{ error }` for anything the CLI should refuse.
 */
export function parseArgs(argv) {
  const opts = { out: null, title: 'Design options', note: '', numbered: false, options: [] };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    const next = () => {
      i += 1;
      return i < argv.length ? argv[i] : undefined;
    };
    if (arg === '--out') {
      const v = next();
      if (!v) return { error: '--out needs the path of the .png file to write' };
      opts.out = v;
    } else if (arg === '--title') {
      const v = next();
      if (!v) return { error: "--title needs the question's first sentence" };
      opts.title = v;
    } else if (arg === '--note') {
      const v = next();
      if (!v || v.startsWith('--')) return { error: '--note needs a text' };
      opts.note = v;
    } else if (arg === '--numbered') {
      opts.numbered = true;
    } else if (arg === '--about' || arg === '--recommended') {
      const current = opts.options[opts.options.length - 1];
      if (!current) return { error: `${arg} comes before any --option` };
      if (arg === '--recommended') {
        current.recommended = true;
      } else {
        const v = next();
        if (!v || v.startsWith('--')) return { error: '--about needs a text' };
        current.about = v;
      }
    } else if (arg === '--option') {
      const v = next();
      if (!v || v.startsWith('--')) return { error: '--option needs a label, e.g. --option "A: section on the page"' };
      opts.options.push({ label: v, images: [] });
    } else if (arg.startsWith('--')) {
      return { error: `unknown option ${arg}` };
    } else {
      const current = opts.options[opts.options.length - 1];
      if (!current) return { error: `image "${arg}" comes before any --option` };
      current.images.push(parseImage(arg));
    }
  }
  if (!opts.out) return { error: '--out is required' };
  if (!/\.png$/i.test(opts.out)) return { error: '--out must name a .png file' };
  if (opts.options.length === 0) return { error: 'at least one --option with images is required' };
  const empty = opts.options.find((o) => !o.images.some((img) => !img.blank));
  if (empty) return { error: `option "${empty.label}" has no images` };
  if (opts.options.filter((o) => o.recommended).length > 1) return { error: 'only one --option can be --recommended' };
  return opts;
}

/** The argument that holds an option's place for a picture it has not: `-`, or `-::caption`. */
export const BLANK = '-';

/**
 * `a.png::Today` → `{ path: 'a.png', caption: 'Today' }`; without `::` the caption is the file name.
 * `-::Not captured today` → `{ blank: true, caption: 'Not captured today' }`: an empty place, so the
 * option's later pictures stay beside the other options' of the same state.
 */
export function parseImage(arg) {
  if (arg === BLANK || arg.startsWith(BLANK + CAPTION_SEPARATOR)) {
    return { blank: true, caption: arg.slice(BLANK.length + CAPTION_SEPARATOR.length).trim() };
  }
  const idx = arg.indexOf(CAPTION_SEPARATOR);
  if (idx < 0) return { path: arg, caption: fileCaption(arg) };
  const path = arg.slice(0, idx);
  const caption = arg.slice(idx + CAPTION_SEPARATOR.length).trim();
  return { path, caption: caption || fileCaption(path) };
}

/** A file's name without its image extension: `/x/final2-A-today-1366.png` → `final2-A-today-1366`. */
export function fileCaption(path) {
  const base = path.split(/[\\/]/).pop() || path;
  return base.replace(/\.(png|jpe?g|webp|gif)$/i, '');
}

/**
 * The head of one column of a sheet the owner chooses from: its number, as the question
 * names it, its name, whether it is the recommended one, and one sentence on it. Shared
 * with `copy-sheet`, so every sheet the owner is shown reads the same.
 */
export function columnHead({ number, name, recommended, about }) {
  return (
    `<header class="option">${number ? `<b>${number}</b>` : ''}<div><h2>${escapeHtml(name)}${recommended ? ' <em>Recommended</em>' : ''}</h2>` +
    `${about ? `<p>${escapeHtml(about)}</p>` : ''}</div></header>`
  );
}

/** The styles of `columnHead` and of the line under a sheet's title. */
export const HEAD_CSS = `.note{margin:8px 0 0;color:#48515c;font-size:22px}
.option{display:flex;gap:14px;align-items:flex-start}
.option>b{flex:none;display:grid;place-items:center;width:44px;height:44px;border-radius:50%;background:#1b2027;color:#fff;font-size:22px}
.option h2{margin:0;font-size:25px;line-height:1.25;font-weight:700}
.option p{margin:0;color:#48515c;font-size:19px}
.option em{padding:3px 10px;border-radius:99px;background:#1d6b45;color:#fff;font:600 15px system-ui,sans-serif;vertical-align:3px;white-space:nowrap}`;

/**
 * The sheet: every option under its head, the n-th image of every option in the same
 * place, as `layout` (from `sheetLayout`) sets them — in columns, an option a column and
 * the n-th images on one row; in rows, an option a row and the n-th images in one slot.
 * Each image carries its `width` and `height`, drawn at `layout.scale`; without a layout an
 * image fills its column. Image paths must be absolute; they are served by `mock-shots`,
 * whose static server answers `/abs/<path>` from anywhere on disk (`playwright-cli`
 * refuses `file:` URLs).
 */
export function buildSheetHtml({ title, note = '', numbered = false, options, layout = { layout: 'columns', scale: 0 } }) {
  const px = (n) => `${Math.round(n)}px`;
  const figure = (img, style) => img.blank
    ? `<div class="blank"${style ? ` style="${style}"` : ''}>${escapeHtml(img.caption)}</div>`
    : `<figure${style ? ` style="${style}"` : ''}><img src="${escapeAttr(sheetSrc(img.path))}" alt="${escapeAttr(img.caption)}"` +
    `${layout.scale && img.width ? ` style="width:${px(img.width * layout.scale)}"` : ''}>` +
    `<figcaption>${escapeHtml(img.caption)}</figcaption></figure>`;
  const head = (o, i) => columnHead({ number: numbered ? i + 1 : 0, name: o.label, recommended: o.recommended, about: o.about });
  let body;
  if (layout.layout === 'rows') {
    body = `<main class="rows">\n${options.map((o, i) => {
      const lines = layout.lines.map((line) => `<div class="line">${line.map((r) => {
        const style = `width:${px(layout.slots[r] * layout.scale + FIG)}`;
        return o.images[r] ? figure(o.images[r], style) : `<div style="${style}"></div>`;
      }).join('')}</div>`);
      return `<section><div class="head">${head(o, i)}</div>${lines.join('')}</section>`;
    }).join('\n')}\n</main>`;
  } else {
    const columns = options.length;
    const rows = Math.max(...options.map((o) => o.images.length));
    const cells = [];
    options.forEach((o, col) => {
      cells.push(`<div class="head" style="grid-column:${col + 1};grid-row:1">${head(o, col)}</div>`);
      o.images.forEach((img, row) => cells.push(figure(img, `grid-column:${col + 1};grid-row:${row + 2}`)));
    });
    body =
      `<main class="grid" style="grid-template-columns:repeat(${columns},minmax(0,1fr));grid-template-rows:auto repeat(${rows},auto)">\n` +
      `${cells.join('\n')}\n</main>`;
  }
  return `<!doctype html><html lang="en"><head><meta charset="utf-8">
<title>${escapeHtml(title)}</title><style>
*{box-sizing:border-box}
body{margin:0;background:#eceef1;color:#1d232b;font:18px/1.45 system-ui,-apple-system,sans-serif}
body>header{padding:28px ${PAD}px 4px}
h1{margin:0;font-size:38px;line-height:1.2;font-weight:700}
.grid{display:grid;gap:${ROW_GAP}px ${GAP}px;padding:20px ${PAD}px 40px;align-items:start;justify-items:start}
.rows{padding:20px ${PAD}px 40px}
.rows section{margin-bottom:40px}
.rows .head{margin-bottom:16px}
.line{display:flex;gap:${ROW_GAP}px;align-items:flex-start;margin-bottom:${ROW_GAP}px}
${HEAD_CSS}
.head{align-self:stretch;justify-self:stretch;padding-bottom:12px;border-bottom:2px solid #d5d9df}
figure{margin:0;max-width:100%;background:#fff;border-radius:8px;padding:${FIG / 2}px;box-shadow:0 1px 4px rgba(0,0,0,.12)}
figure img{display:block;width:100%;max-width:100%;height:auto;border-radius:4px}
.line figure{flex:none}
figcaption{margin-top:8px;color:#5b6470;font-size:17px}
.blank{padding:10px;color:#5b6470;font-size:17px}
</style></head><body>
<header><h1>${escapeHtml(title)}</h1>${note ? `<p class="note">${escapeHtml(note)}</p>` : ''}</header>
${body}
</body></html>
`;
}

/**
 * The line under a sheet's title as the sheet is laid out. The procedures write it of
 * columns („Each column is one layout"); where the options stand in rows, its „column" and
 * „columns" read „row" and „rows", so the line says what the owner sees.
 */
export function noteFor(note, layout) {
  if (!note || layout?.layout !== 'rows') return note;
  return note.replace(/\b([Cc])olumn(s?)\b/g, (_, c, s) => `${c === 'C' ? 'R' : 'r'}ow${s}`);
}

/** An absolute path as the `mock-shots` server serves it: `/abs/<path>`, URI-encoded. */
export function sheetSrc(path) {
  return `/abs${encodeURI(path)}`;
}

/**
 * Arguments for `mock-shots` to render `<dir>/<htmlFile>` at `width` (SHEET_WIDTH),
 * and the name of the full-page capture it writes into `shotsDir`.
 */
export function renderCall({ dir, htmlFile, shotsDir, session, width = SHEET_WIDTH }) {
  return {
    args: [dir, '--pages', htmlFile, '--viewports', `${width}x1200`, '--out', shotsDir, '--session', session],
    capture: captureName(htmlFile, { width }, 'full'),
  };
}
