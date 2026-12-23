/**
 * The pure half of `blind-read`: reading its arguments, assembling the reader's
 * question, building each reading's CLI call and naming its answer file.
 * Tested by `blind-read.test.mjs`.
 *
 * The question. The plugin ships its questions in `tools/questions/` (rank,
 * section-rank, gallery, likeness, transcribe, headline, piece, section, glance,
 * understand, visit, readme). Five
 * of them, headline, piece, section, understand and readme, are read by someone the
 * surface is for, and are written persona-free: `blind-read` puts the reader paragraph
 * for that question kind (the `## <kind>` section of the surface's reader paragraphs,
 * `audience/reader.md`, `surfaces.<s>.records.reader`; for readme, the README's
 * `PRODUCT.md` → „Who reads the README", `readmeReader`) in front of the body, then one
 * line naming the language (the surface's language preset). A sixth, visit, is read by
 * the `understand` reader (`READ_AS`). `gallery`
 * lists the verdict folders the surface's calibration gallery holds (its
 * subfolders, `verdictFoldersOf`); `transcribe` names the diacritics of the
 * language preset. A question file of the caller's own is used as written,
 * with a persona put in front only when `--reader <kind>` asks for one.
 */
import { basename, dirname, resolve } from 'node:path';

import { DEFAULTS } from '../../lib/defaults.mjs';

export const DEFAULT_MODEL = 'claude-opus-5-5';
export const DEFAULT_CONCURRENCY = 6;

/** The shipped questions, by name (`tools/questions/<name>.md`). */
export const QUESTIONS = ['rank', 'section-rank', 'gallery', 'likeness', 'transcribe', 'headline', 'piece', 'section', 'glance', 'understand', 'visit', 'readme'];

/**
 * The question kinds read by someone the surface is for: each takes a reader paragraph,
 * from the surface's `audience/reader.md`, or for `readme` from the README's `PRODUCT.md`.
 */
export const PERSONA_KINDS = ['headline', 'piece', 'section', 'understand', 'readme'];

/** A shipped question read by another kind's reader: a visitor going through one page is the visitor who compares pages. */
export const READ_AS = { visit: 'understand' };

/** The verdict folders a gallery reading leaves out: `anchors` are `blind-set`'s pool, never placed against. */
const NOT_GALLERY = new Set(['anchors']);

/**
 * `--question <name|file>` (required), `--reader <kind>`, `--model`, `--effort`,
 * `--concurrency`, `--out-dir`, `--print-question`, then one or more
 * `<label>=<a.png>[,<b.png>…]` groups — each group is one reading, its pictures
 * seen together by one reader. With `--print-question` no group is needed.
 * @param {string[]} argv
 */
export function parseBlindReadArgs(argv) {
  let question = null;
  let reader = null;
  let model = DEFAULT_MODEL;
  let effort = null;
  let concurrency = DEFAULT_CONCURRENCY;
  let outDir = null;
  let printQuestion = false;
  const groups = [];
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--print-question') {
      printQuestion = true;
      continue;
    }
    if (['--question', '--reader', '--model', '--effort', '--concurrency', '--out-dir'].includes(arg)) {
      const value = argv[++i];
      if (!value || value.startsWith('--')) return { error: `${arg} needs a value` };
      if (arg === '--question') question = value;
      else if (arg === '--reader') {
        if (!PERSONA_KINDS.includes(value)) return { error: `--reader must be one of ${PERSONA_KINDS.join(', ')}` };
        reader = value;
      } else if (arg === '--model') model = value;
      else if (arg === '--effort') effort = value;
      else if (arg === '--out-dir') outDir = value;
      else {
        concurrency = Number(value);
        if (!Number.isInteger(concurrency) || concurrency < 1) return { error: '--concurrency must be a whole number ≥ 1' };
      }
      continue;
    }
    if (arg.startsWith('--')) return { error: `unknown option ${arg}` };
    const eq = arg.indexOf('=');
    if (eq < 1) return { error: `"${arg}" is not <label>=<picture>[,<picture>…]` };
    const label = arg.slice(0, eq);
    if (!/^[\w.-]+$/.test(label)) return { error: `label "${label}" may hold only letters, digits, "-", "_" and "."` };
    if (groups.some((g) => g.label === label)) return { error: `label "${label}" is given twice` };
    const pictures = arg.slice(eq + 1).split(',').map((p) => p.trim()).filter(Boolean);
    if (pictures.length === 0) return { error: `label "${label}" has no picture` };
    groups.push({ label, pictures: pictures.map((p) => resolve(p)) });
  }
  if (!question) {
    return { error: `--question <name|file> is required: a shipped question (${QUESTIONS.join(', ')}) or the reader's whole brief as a file` };
  }
  if (groups.length === 0 && !printQuestion) return { error: 'give at least one <label>=<picture>[,<picture>…]' };
  return { question, reader, model, effort, concurrency, outDir, printQuestion, groups };
}

/**
 * Which question `--question` names: a shipped one by its name (`section`, or
 * `section.md`) or by its path under the questions folder, else a file of the
 * caller's. Returns `{ path, kind, shipped }`; `kind` is the shipped question's
 * name (the reader's kind, where `READ_AS` gives it one), or `reader` (from `--reader`) for a file of the caller's.
 * @param {string} arg
 * @param {{ questionsDir: string, cwd?: string, reader?: string|null }} where
 */
export function resolveQuestion(arg, { questionsDir, cwd = process.cwd(), reader = null }) {
  const bare = arg.replace(/\.md$/, '');
  if (!arg.includes('/') && QUESTIONS.includes(bare)) {
    return { path: resolve(questionsDir, `${bare}.md`), kind: reader ?? READ_AS[bare] ?? bare, shipped: true };
  }
  const path = resolve(cwd, arg);
  const name = basename(path).replace(/\.md$/, '');
  if (dirname(path) === resolve(questionsDir) && QUESTIONS.includes(name)) {
    return { path, kind: reader ?? READ_AS[name] ?? name, shipped: true };
  }
  return { path, kind: reader, shipped: false };
}

/** Whether a question of this kind is read by someone the site is for. */
export function needsPersona(kind) {
  return PERSONA_KINDS.includes(kind);
}

/** The line that tells a persona reader the language of what they read (`what`: the website, the README). */
export function languageLine(preset, what = 'The website') {
  const name = preset.name;
  if (preset.code === 'en') return `${what} is in ${name}; quote its words exactly as they are written.`;
  return `${what} is in ${name}; quote its words exactly as they are written, in ${name}.`;
}

/**
 * The reader paragraph of the `readme` question: the README's `PRODUCT.md` section whose
 * heading (level 2 or 3) opens with `defaults.readme.readerSection`, the reader told they
 * are that person. Throws where the section is missing or empty.
 * @param {string} productText
 */
export function readmeReader(productText) {
  const lines = String(productText ?? '').split('\n');
  const want = DEFAULTS.readme.readerSection.toLowerCase();
  const start = lines.findIndex((l) => /^#{2,3}\s/.test(l) && l.replace(/^#{2,3}\s+/, '').toLowerCase().startsWith(want));
  if (start < 0) throw new Error(`no „${DEFAULTS.readme.readerSection}" section`);
  const level = lines[start].match(/^#+/)[0].length;
  let end = lines.length;
  for (let i = start + 1; i < lines.length; i++) {
    const m = lines[i].match(/^(#+)\s/);
    if (m && m[1].length <= level) {
      end = i;
      break;
    }
  }
  const text = lines.slice(start + 1, end).join('\n').trim();
  if (!text) throw new Error(`the „${DEFAULTS.readme.readerSection}" section is empty`);
  return `The README you are about to read is written for this reader, and you are that reader:\n\n${text}`;
}

/** What a gallery reading says each verdict folder holds (folders not named here read by their name); `liked` is an earlier version's second folder of kept pages. */
const KEPT = ['approved', 'liked'];
const TURNED_DOWN_WHY = {
  'too-analogue': 'too analogue: read as stationery or a brand from the past rather than software',
  'wireframe-like': 'wireframe-like: read as a wireframe, a generated template or a dashboard rather than a finished site',
};

const listWords = (names) => {
  const quoted = names.map((n) => `\`${n}\``);
  return quoted.length > 1 ? `${quoted.slice(0, -1).join(', ')} and ${quoted.at(-1)}` : quoted[0];
};

/**
 * The verdict folders of a calibration gallery, from the names of its subfolders
 * (hidden ones skipped): the usual ones (`defaults.calibration.verdictFolders`) in
 * their order, then any other by name. A gallery with no subfolder yet — or none at
 * all (`null`) — gives the usual ones, so the question still says what each means.
 * @param {string[]|null} subfolders
 */
export function verdictFoldersOf(subfolders) {
  const names = (subfolders ?? []).filter((n) => n && !n.startsWith('.'));
  if (names.length === 0) return [...DEFAULTS.calibration.verdictFolders];
  const usual = DEFAULTS.calibration.verdictFolders.filter((f) => names.includes(f));
  const other = names.filter((n) => !usual.includes(n)).sort();
  return [...usual, ...other];
}

/**
 * The gallery question's list of verdict folders, one Markdown bullet per kind,
 * from the gallery's verdict folders (`verdictFoldersOf`): the kept ones, the
 * references, those turned
 * down (`too-…` and `wireframe-like`, with what the less obvious names mean),
 * then any other folder by its own name. `anchors` is left out.
 * @param {string[]} verdictFolders
 */
export function galleryFolderLines(verdictFolders) {
  const folders = verdictFolders.filter((f) => !NOT_GALLERY.has(f));
  const kept = folders.filter((f) => KEPT.includes(f));
  const refs = folders.filter((f) => f === 'references');
  const down = folders.filter((f) => f.startsWith('too-') || f === 'wireframe-like');
  const other = folders.filter((f) => !kept.includes(f) && !refs.includes(f) && !down.includes(f));
  const lines = [];
  if (kept.length) lines.push(`- ${listWords(kept)} — pages the site's owner kept;`);
  if (refs.length) lines.push("- `references` — sections of other companies' websites the owner pointed at for their finish;");
  if (down.length) {
    const why = down.filter((f) => TURNED_DOWN_WHY[f]).map((f) => TURNED_DOWN_WHY[f]);
    lines.push(`- ${listWords(down)} — pages the owner turned down for that reason${why.length ? ` (${why.join('; ')})` : ''};`);
  }
  for (const f of other) lines.push(`- \`${f}\` — pages the owner filed under that name, which is the owner's verdict on them;`);
  return lines.join('\n');
}

/**
 * Replaces every `{{name}}` in a question with its value; a placeholder with no
 * value is an error naming it.
 * @param {string} text
 * @param {Record<string, string>} values
 */
export function fillPlaceholders(text, values) {
  return text.replace(/\{\{(\w+)\}\}/g, (_, name) => {
    if (!(name in values)) throw new Error(`the question has a placeholder {{${name}}} the tool does not fill`);
    return values[name];
  });
}

/** The placeholder values of the shipped questions, from the surface (or the defaults). */
export function questionValues({ preset, verdictFolders }) {
  return {
    verdictFolders: galleryFolderLines(verdictFolders),
    diacritics: preset.diacritics.length ? ` (${preset.diacritics.join(', ')})` : '',
    transcriptionNote: preset.transcriptionNote ? ` (${preset.transcriptionNote})` : '',
  };
}

/**
 * The reader's whole system prompt: for a persona kind, the reader paragraph
 * (the `## <kind>` section of the surface's `audience/reader.md`, given as `readerText`) and
 * the language line in front of the body; the body alone otherwise. The body's
 * placeholders are filled from `values`.
 * @param {{ body: string, kind: string|null, readerText?: string|null, preset: { code: string, name: string }, values: Record<string, string> }} input
 */
export function assembleQuestion({ body, kind, readerText = null, preset, values }) {
  const filled = fillPlaceholders(body.trim(), values);
  if (!needsPersona(kind)) return filled;
  if (!readerText || !readerText.trim()) throw new Error(`the ${kind} question needs its reader paragraph`);
  return `${readerText.trim()}\n\n${languageLine(preset, kind === 'readme' ? 'The README' : 'The website')}\n\n${filled}`;
}

/**
 * One reading's call to the Claude Code CLI: the question as the whole system prompt, the
 * Read tool alone (allowed without asking, on the pictures' folders only), no settings (so
 * no hooks, no CLAUDE.md, no memory), no MCP server and no saved session — so the reader
 * sees nothing of the repository, the run or the brief behind the pictures. The CLI must be
 * started outside the repository (the caller's `cwd`), or the project's CLAUDE.md is read in.
 *
 * `--tools` and `--setting-sources` do not keep out the servers connected to the user's
 * account; `--strict-mcp-config` does. Without it their tools join the request that follows
 * the Read, every definition in full (tool search, which defers them, is off where Read is
 * the only tool), and a large server costs many times the reading itself.
 * @param {{ model: string, question: string, pictures: string[], effort?: string|null }} input
 * @returns {{ args: string[], input: string }}
 */
export function buildReadCall({ model, question, pictures, effort = null }) {
  const dirs = [...new Set(pictures.map((p) => dirname(p)))];
  const args = [
    '-p',
    '--model', model,
    '--system-prompt', question,
    '--tools', 'Read',
    '--allowedTools', 'Read',
    ...dirs.flatMap((d) => ['--add-dir', d]),
    '--setting-sources', '',
    '--strict-mcp-config',
    '--no-session-persistence',
    '--output-format', 'json',
  ];
  if (effort) args.push('--effort', effort);
  const list = pictures.map((p) => `- ${p}`).join('\n');
  const noun = pictures.length === 1 ? 'this picture' : `these ${pictures.length} pictures, together`;
  return {
    args,
    input: `Open ${noun} with the Read tool, and no other file, then answer:\n${list}`,
  };
}

/**
 * Where a reading's answer is written: `<label>.reading.md` in `--out-dir`, else beside
 * the group's first picture.
 * @param {{ label: string, pictures: string[] }} group
 * @param {string|null} outDir
 */
export function readingPath(group, outDir) {
  return resolve(outDir ?? dirname(group.pictures[0]), `${group.label}.reading.md`);
}

/**
 * The answer file's text: the pictures read, then the reader's answer verbatim.
 * @param {{ label: string, pictures: string[] }} group
 * @param {string} answer
 */
export function readingFile(group, answer) {
  return `# ${group.label}\n\nPictures: ${group.pictures.map((p) => basename(p)).join(', ')}\n\n${answer.trim()}\n`;
}
