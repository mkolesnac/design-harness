/**
 * Pure halves of `option-sheet` — no file system, no browser — so they can be
 * unit-tested (`option-sheet.test.mjs`): the argument parsing, the captions,
 * the sheet's HTML and the `mock-shots` call that renders it.
 *
 * The sheet exists because a design checkpoint that asks the owner to choose
 * between options whose pictures are a list of paths makes each be opened on
 * its own, and A is never seen beside B. The sheet puts every option in its own
 * column, the n-th picture of each option on one row, so "today at 1366" of A
 * sits beside "today at 1366" of B. It is rendered to a PNG rather than handed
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
 * The sheet's estimated height at grid scale `scale` (the grid's share of the
 * sheet's width), from each option's picture sizes (`sizes[option][row]` =
 * `{ width, height }`): the header, the label row, and per row the tallest
 * picture at its column's width plus its caption and the gaps.
 */
export function sheetHeight(sizes, { scale = 1, width = SHEET_WIDTH } = {}) {
  const columns = sizes.length;
  const column = (scale * width - 64 - 32 * (columns - 1)) / columns - 20;
  const rows = Math.max(...sizes.map((o) => o.length));
  let height = 90 + 60 + 40;
  for (let r = 0; r < rows; r += 1) {
    const tallest = Math.max(0, ...sizes.map((o) => (o[r] ? (column * o[r].height) / o[r].width : 0)));
    height += tallest + 20 + 40 + 24;
  }
  return Math.ceil(height);
}

/** The largest grid scale (1, or down in steps of 0.02 to 0.2) whose sheet fits `MAX_SHEET_HEIGHT`. */
export function sheetScale(sizes, { width = SHEET_WIDTH, maxHeight = MAX_SHEET_HEIGHT } = {}) {
  for (let scale = 1; scale > 0.2; scale = Math.round((scale - 0.02) * 100) / 100) {
    if (sheetHeight(sizes, { scale, width }) <= maxHeight) return scale;
  }
  return 0.2;
}

/**
 * Parse `argv` (without node and the script) into
 * `{ out, title, options: [{ label, images: [{ path, caption }] }] }`.
 * Every argument after `--option LABEL` up to the next `--option` is one of
 * that option's images. Returns `{ error }` for anything the CLI should refuse.
 */
export function parseArgs(argv) {
  const opts = { out: null, title: 'Design options', options: [] };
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
      if (!v) return { error: '--title needs the question text' };
      opts.title = v;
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
  const empty = opts.options.find((o) => o.images.length === 0);
  if (empty) return { error: `option "${empty.label}" has no images` };
  return opts;
}

/** `a.png::Today` → `{ path: 'a.png', caption: 'Today' }`; without `::` the caption is the file name. */
export function parseImage(arg) {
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
 * The sheet: one column per option, its label on top, the n-th image of every
 * option on the same row. Image paths must be absolute; they are served by
 * `mock-shots`, whose static server answers `/abs/<path>` from anywhere on
 * disk (`playwright-cli` refuses `file:` URLs).
 */
export function buildSheetHtml({ title, options, scale = 1 }) {
  const columns = options.length;
  const rows = Math.max(...options.map((o) => o.images.length));
  const cells = [];
  options.forEach((o, col) => {
    cells.push(`<h2 style="grid-column:${col + 1};grid-row:1">${escapeHtml(o.label)}</h2>`);
    o.images.forEach((img, row) => {
      cells.push(
        `<figure style="grid-column:${col + 1};grid-row:${row + 2}">` +
          `<img src="${escapeAttr(sheetSrc(img.path))}" alt="${escapeAttr(img.caption)}">` +
          `<figcaption>${escapeHtml(img.caption)}</figcaption></figure>`,
      );
    });
  });
  return `<!doctype html><html lang="en"><head><meta charset="utf-8">
<title>${escapeHtml(title)}</title><style>
*{box-sizing:border-box}
body{margin:0;background:#eceef1;color:#1d232b;font:18px/1.45 system-ui,-apple-system,sans-serif}
header{padding:28px 32px 4px}
h1{margin:0;font-size:26px;font-weight:650}
.grid{display:grid;grid-template-columns:repeat(${columns},minmax(0,1fr));gap:24px 32px;padding:20px 32px 40px;align-items:start${scale < 1 ? `;width:${Math.round(scale * 1000) / 10}%` : ''}}
h2{margin:0;padding-bottom:10px;border-bottom:2px solid #d5d9df;font-size:21px;font-weight:650}
figure{margin:0;background:#fff;border-radius:8px;padding:10px;box-shadow:0 1px 4px rgba(0,0,0,.12)}
figure img{display:block;width:100%;height:auto;border-radius:4px}
figcaption{margin-top:8px;color:#5b6470;font-size:17px}
</style></head><body>
<header><h1>${escapeHtml(title)}</h1></header>
<main class="grid" style="grid-template-rows:auto repeat(${rows},auto)">
${cells.join('\n')}
</main></body></html>
`;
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
