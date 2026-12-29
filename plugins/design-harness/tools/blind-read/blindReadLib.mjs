/**
 * The pure half of `blind-read`: reading its arguments, assembling the reader's
 * question, building each reading's CLI call and naming its answer file.
 * Tested by `blind-read.test.mjs`.
 *
 * The question. A question file of the caller's is the reader's whole brief, used as written.
 * The plugin ships one, `readme` (`tools/questions/readme.md`), read by someone a README is
 * written for and so persona-free: `blind-read` puts the README's `PRODUCT.md` → „Who reads the
 * README" in front of the body, then one line naming the language (the surface's language
 * preset).
 */
import { basename, dirname, resolve } from 'node:path';

import { DEFAULTS } from '../../lib/defaults.mjs';

export const DEFAULT_MODEL = 'claude-opus-5-5';
export const DEFAULT_CONCURRENCY = 6;

/** The shipped question, `tools/questions/readme.md`. */
export const SHIPPED = 'readme';

/**
 * `--question <readme|file>` (required), `--model`, `--effort`,
 * `--concurrency`, `--out-dir`, `--print-question`, then one or more
 * `<label>=<a.png>[,<b.png>…]` groups — each group is one reading, its pictures
 * seen together by one reader. With `--print-question` no group is needed.
 * @param {string[]} argv
 */
export function parseBlindReadArgs(argv) {
  let question = null;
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
    if (['--question', '--model', '--effort', '--concurrency', '--out-dir'].includes(arg)) {
      const value = argv[++i];
      if (!value || value.startsWith('--')) return { error: `${arg} needs a value` };
      if (arg === '--question') question = value;
      else if (arg === '--model') model = value;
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
    return { error: `--question <${SHIPPED}|file> is required: the shipped question, or the reader's whole brief as a file` };
  }
  if (groups.length === 0 && !printQuestion) return { error: 'give at least one <label>=<picture>[,<picture>…]' };
  return { question, model, effort, concurrency, outDir, printQuestion, groups };
}

/**
 * Which question `--question` names: the shipped one by its name (`readme`, or `readme.md`), else
 * a file of the caller's. Returns `{ path, shipped }`.
 * @param {string} arg
 * @param {{ questionsDir: string, cwd?: string }} where
 */
export function resolveQuestion(arg, { questionsDir, cwd = process.cwd() }) {
  if (arg.replace(/\.md$/, '') === SHIPPED) return { path: resolve(questionsDir, `${SHIPPED}.md`), shipped: true };
  return { path: resolve(cwd, arg), shipped: false };
}

/** The line that tells the README's reader the language of what they read. */
export function languageLine({ code, name }) {
  return `The README is in ${name}; quote its words exactly as they are written${code === 'en' ? '' : `, in ${name}`}.`;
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

/**
 * The shipped question as the reader's whole system prompt: who they are (`readmeReader`), the
 * language line, then the body.
 * @param {{ body: string, readerText: string, preset: { code: string, name: string } }} input
 */
export function assembleQuestion({ body, readerText, preset }) {
  return `${readerText.trim()}\n\n${languageLine(preset)}\n\n${body.trim()}`;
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
