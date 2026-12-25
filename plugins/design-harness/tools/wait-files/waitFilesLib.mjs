// Pure half of `design-harness wait-files` (`wait-files.mjs`), tested by `wait-files.test.mjs`.

/** The default wait, and the longest: under the 180 seconds after which Claude Code moves a call to the background (the agent then ends its turn, and its cache dies while it waits). */
export const DEFAULT_TIMEOUT = 170;
export const MAX_TIMEOUT = 175;

/**
 * The arguments: `[--timeout SECONDS] FILE …`. Returns `{ timeout, files }` or `{ error }`.
 */
export function parseWaitArgs(argv) {
  const files = [];
  let timeout = DEFAULT_TIMEOUT;
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--timeout') {
      const value = argv[++i];
      if (value === undefined || !/^\d+$/.test(value)) return { error: '--timeout takes a whole number of seconds' };
      timeout = Number(value);
      if (timeout < 1 || timeout > MAX_TIMEOUT) return { error: `--timeout is 1 to ${MAX_TIMEOUT} seconds` };
    } else if (arg.startsWith('--')) return { error: `unknown option ${arg}` };
    else files.push(arg);
  }
  if (files.length === 0) return { error: 'name at least one file' };
  return { timeout, files };
}

/**
 * The files as they stand: `{ done: [paths that exist], waiting: [the rest] }`, in the
 * order given. `exists` is the check (`existsSync` in the CLI).
 */
export function fileStatus(files, exists) {
  const done = [];
  const waiting = [];
  for (const f of files) (exists(f) ? done : waiting).push(f);
  return { done, waiting };
}

/**
 * The lines printed: for each file there, `done <path>` and the file's text under it (an
 * agent's return, so the caller needs no read of its own); then `waiting <path>` for the
 * rest. `read` gives a file's text (`readFileSync` in the CLI).
 */
export function statusLines({ done, waiting }, read = () => '') {
  const lines = [];
  for (const f of done) {
    lines.push(`done ${f}`);
    const text = read(f).replace(/\s+$/, '');
    if (text) lines.push(text);
  }
  return [...lines, ...waiting.map((f) => `waiting ${f}`)];
}
