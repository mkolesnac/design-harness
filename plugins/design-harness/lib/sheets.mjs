/**
 * The sheets a session made for the owner to choose from, and whether each has been shown.
 *
 * `option-sheet --numbered` and `copy-sheet` note each sheet they write, with its title
 * (`noteSheet`); `design-harness show` marks a sheet shown (`markShown`), with the file's
 * modification time, so a sheet drawn again over the same path counts as not shown until it
 * is shown again. The `require-sheet-link` hook refuses the question about a noted sheet,
 * the one that carries its title, while the sheet is unshown (`pendingSheets`). A question
 * about anything else passes: a sheet an agent draws in the background does not hold up
 * the questions asked before its own. A run once asked which look to take with the sheet named in its
 * message but not linked, and nothing opened it, so the owner had to dig its path out of
 * the transcript.
 *
 * The record is per session, `~/.cache/design-harness/sessions/<session id>/`, one small
 * JSON file per sheet (named by a hash of its path), so sheets written at once by parallel
 * agents never overwrite each other's notes. The session is `CLAUDE_CODE_SESSION_ID`,
 * which a session's agents share with it, and which the hook gets as the payload's
 * `session_id`. Without a session id nothing is noted.
 *
 * Nothing here throws: a note that cannot be written loses the check, never a sheet.
 */
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join, resolve } from 'node:path';

/** The session's folder of notes, or null without a usable session id. */
export function sessionSheetsDir(sessionId, home = homedir()) {
  if (typeof sessionId !== 'string' || !/^[A-Za-z0-9_-]{1,128}$/.test(sessionId)) return null;
  return join(home, '.cache', 'design-harness', 'sessions', sessionId);
}

const noteName = (path) => `${createHash('sha1').update(path).digest('hex').slice(0, 16)}.json`;

/** The file's modification time in ms, or null where there is no file. */
export function mtimeOf(path) {
  try {
    const s = statSync(path);
    return s.isFile() ? s.mtimeMs : null;
  } catch {
    return null;
  }
}

function write(dir, path, note) {
  try {
    mkdirSync(dir, { recursive: true });
    writeFileSync(join(dir, noteName(path)), `${JSON.stringify({ path, ...note })}\n`);
    return true;
  } catch {
    return false;
  }
}

/** Notes a sheet made for the owner, with its title (its question's first sentence), as not shown yet. */
export function noteSheet(path, { title = '', env = process.env, home } = {}) {
  const dir = sessionSheetsDir(env.CLAUDE_CODE_SESSION_ID, home);
  return dir ? write(dir, resolve(path), { title, shown: null }) : false;
}

/** Marks a sheet shown as it is now on disk; any picture may be shown, noted or not. */
export function markShown(path, { env = process.env, home, mtime = mtimeOf } = {}) {
  const dir = sessionSheetsDir(env.CLAUDE_CODE_SESSION_ID, home);
  const abs = resolve(path);
  if (!dir) return false;
  let title = '';
  try {
    title = JSON.parse(readFileSync(join(dir, noteName(abs)), 'utf8')).title ?? '';
  } catch {
    // a picture no sheet tool noted
  }
  return write(dir, abs, { title, shown: mtime(abs) });
}

/** Forgets a sheet that will not be shown: one a redraw under another name replaced. */
export function dropSheet(path, { env = process.env, home } = {}) {
  const dir = sessionSheetsDir(env.CLAUDE_CODE_SESSION_ID, home);
  if (!dir) return false;
  rmSync(join(dir, noteName(resolve(path))), { force: true });
  return true;
}

/** Every note in a session's folder, as `{ path, title, shown }`. */
export function readNotes(sessionId, { home } = {}) {
  const dir = sessionSheetsDir(sessionId, home);
  if (!dir) return [];
  let names;
  try {
    names = readdirSync(dir).filter((n) => n.endsWith('.json'));
  } catch {
    return [];
  }
  const notes = [];
  for (const name of names) {
    try {
      const note = JSON.parse(readFileSync(join(dir, name), 'utf8'));
      if (note && typeof note.path === 'string') notes.push(note);
    } catch {
      // a half-written note is no note
    }
  }
  return notes;
}

/**
 * The notes of the sheets the owner has not been shown: the file is there, and it was never
 * shown or has changed since. A sheet whose file is gone is not pending. Sorted by path.
 */
export function pendingSheets(notes, { mtime = mtimeOf } = {}) {
  return notes
    .filter((n) => {
      const now = mtime(n.path);
      return now !== null && n.shown !== now;
    })
    .sort((a, b) => a.path.localeCompare(b.path));
}

/** A title or a question as the match reads it: letters and digits, lower case, single spaces. */
export function plainWords(text) {
  return String(text ?? '')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim();
}

/** Whether `question` carries `title`, case, quotes and punctuation aside. An empty title never matches. */
export function asksAbout(question, title) {
  const t = plainWords(title);
  return t !== '' && ` ${plainWords(question)} `.includes(` ${t} `);
}
