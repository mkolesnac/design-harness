/**
 * The pure half of `openai-usage`, and the ledger it reads: what the project's OpenAI
 * calls spend, written to one ledger shared by every worktree, so a month's bill can be
 * traced to the runs that made it. A line is one generated image (`design-harness
 * generate-image`, the OpenAI picture maker): the model, size and quality it printed on
 * success, and how many reference images its call sent. generate-image discards the tokens
 * the Images API reports and keeps no log, so a line counts the image and its kind, never
 * its tokens. It is written by the plugin's hook after every Bash call that printed one
 * (`parseImageLines` reads the line, unchanged).
 *
 * The ledger is `<main tree>/.design-harness/openai-usage.jsonl`, one JSON line per image.
 * Read it with `design-harness openai-usage` (images by day, size and quality).
 *
 * Tested by `openai-usage.test.mjs`; `appendLedger` touches the disk.
 */
import { appendFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';

/** The ledger's file name under the project state folder. */
export const LEDGER_NAME = 'openai-usage.jsonl';

/**
 * What a `generate-image` call asked for, from its arguments (starting at the
 * subcommand): the `--out` path and how many `--ref` images it sent (any ref makes it an
 * edit request, which also bills the references as input). The size, quality and model
 * it actually used come from its output line instead (`parseImageLines`). A `--batch` call
 * gives its file as `batch`: its pictures are listed there (`batchArgs` in generate-image).
 * Returns null for arguments that are not a generate-image call.
 * @param {string[]} args
 */
export function readGenerateImageArgs(args) {
  if (args[0] !== 'generate-image') return null;
  const rest = args.slice(1);
  const call = { out: null, refs: 0 };
  for (let i = 0; i < rest.length; i++) {
    const [flag, inline] = rest[i].split(/=(.*)/s);
    const take = () => {
      if (inline !== undefined) return inline;
      i++;
      return rest[i] ?? null;
    };
    if (flag === '--out') call.out = take();
    else if (flag === '--batch') call.batch = take();
    else if (flag === '--ref') {
      take();
      call.refs += 1;
    } else if (['--prompt', '--prompt-file', '--size', '--quality', '--background'].includes(flag)) take();
  }
  return call;
}

/**
 * The images a run of `design-harness generate-image` reports it made, one per line it
 * prints on success:
 * `IMAGE: <path> (<size>, <quality>, <model>, billed to your OpenAI key); prompt embedded …`
 * — a picture refused or failed prints none, so these lines are what OpenAI billed.
 * @param {string} text the command's output
 * @returns {{ out: string, size: string, quality: string, model: string }[]}
 */
export function parseImageLines(text) {
  const images = [];
  for (const m of String(text).matchAll(/^IMAGE: (.+?) \(([^,()]+), ([^,()]+), ([^,()]+)(?:, [^()]*)?\)/gm)) {
    images.push({ out: m[1], size: m[2].trim(), quality: m[3].trim(), model: m[4].trim() });
  }
  return images;
}

/**
 * One ledger line for one generated image.
 * @param {{ image: ReturnType<typeof parseImageLines>[number], refs: number|null, at: Date }} input
 */
export function imageLedgerEntry({ image, refs, at }) {
  return {
    at: at.toISOString(),
    tool: 'generate-image',
    model: image.model,
    effort: null,
    requests: 1,
    images: 1,
    size: image.size,
    quality: image.quality,
    refs,
    out: image.out,
  };
}

/** The ledger's path under the project state folder (`<main tree>/.design-harness/`). */
export function ledgerFile(stateDir) {
  return join(stateDir, LEDGER_NAME);
}

/** Appends one line to the ledger; a failure to write is reported, never fatal. Returns the file or null. */
export function appendLedger(entry, file) {
  try {
    mkdirSync(dirname(file), { recursive: true });
    appendFileSync(file, `${JSON.stringify(entry)}\n`);
    return file;
  } catch (err) {
    console.error(`openai usage: could not write the ledger (${err.message})`);
    return null;
  }
}

/**
 * The ledger's images folded by day, for the report script.
 * @param {string} text the ledger file's content
 * @returns {{ day: string, images: number, kinds: Record<string, number>, qualities: Record<string, number> }[]}
 */
export function summarizeLedger(text) {
  const rows = new Map();
  for (const line of text.split('\n')) {
    if (!line.trim()) continue;
    let e;
    try {
      e = JSON.parse(line);
    } catch {
      continue;
    }
    if (!e.images) continue;
    const day = String(e.at).slice(0, 10);
    const row = rows.get(day) ?? { day, images: 0, kinds: {}, qualities: {} };
    row.images += e.images;
    row.qualities[e.quality ?? '?'] = (row.qualities[e.quality ?? '?'] ?? 0) + e.images;
    const kind = imageKind(e);
    row.kinds[kind] = (row.kinds[kind] ?? 0) + e.images;
    rows.set(day, row);
  }
  return [...rows.values()].sort((a, b) => a.day.localeCompare(b.day));
}

/**
 * `gpt-image-2.6-flare 1536x1024 high, 2 refs` — what one image line was, the unit OpenAI
 * prices an image by. A line whose references could not be read says „refs ?".
 */
export function imageKind(e) {
  const refs = e.refs === null || e.refs === undefined ? ', refs ?' : e.refs ? `, ${e.refs} ref${e.refs === 1 ? '' : 's'}` : '';
  return `${e.model ?? '?'} ${e.size ?? '?'} ${e.quality ?? '?'}${refs}`;
}

/**
 * `5 images (m 1536x1024 high ×3, …)`, most frequent kind first.
 */
export function formatImages(images, kinds) {
  return `${imageCount(images)}${kindList(kinds)}`;
}

/** `31 images · high 28, medium 3` — one day's line. */
export function formatImageDay(images, qualities) {
  const parts = Object.entries(qualities)
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .map(([quality, n]) => `${quality} ${n}`);
  return `${imageCount(images)}${parts.length ? ` · ${parts.join(', ')}` : ''}`;
}

function imageCount(images) {
  return `${images} image${images === 1 ? '' : 's'}`;
}

function kindList(kinds) {
  const parts = Object.entries(kinds)
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .map(([kind, n]) => `${kind} ×${n}`);
  return parts.length ? ` (${parts.join(', ')})` : '';
}

/**
 * `[--since YYYY-MM-DD] [--ledger <file>]`. Returns `{ since, ledger }` or `{ error }`.
 * @param {string[]} argv
 */
export function parseUsageArgs(argv) {
  const opts = { since: null, ledger: null };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--since' || a === '--ledger') {
      const v = argv[++i];
      if (!v || v.startsWith('--')) return { error: `${a} needs a value` };
      if (a === '--since') {
        if (!/^\d{4}-\d{2}-\d{2}$/.test(v)) return { error: '--since takes a day, YYYY-MM-DD' };
        opts.since = v;
      } else opts.ledger = v;
    } else return { error: `unknown argument ${a} (takes --since YYYY-MM-DD, --ledger <file>)` };
  }
  return opts;
}
