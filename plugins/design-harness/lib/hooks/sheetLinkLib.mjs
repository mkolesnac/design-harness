// Pure half of the `require-sheet-link` hook (`hooks/require-sheet-link.mjs`): recognises
// `/design-harness:init`'s craft-bar sheet question (`skills/init/SKILL.md` → S1 → topic 6 →
// „The sheets") and says what it lacks.
//
// Why a refusal: the owner picks sites from pictures they must open, and the session twice asked
// the question with no link the owner could see — once with the message that should have held
// the links written into its own reasoning, once with no message at all. And a message that is
// written can still be hidden: while a question is open, the owner may see only the question.
// So each sheet's question carries its sheet's absolute path itself, and this hook refuses one
// that does not name an existing `sheet-<n>.png` of the same number.
//
// The question is recognised by its own wording, not by the settings file: on a new project the
// interview runs before `design-harness.json` is written (`skills/init/SKILL.md` → step 3).

/** The craft-bar sheet question, with the sheet's number as its one group. */
export const SHEET_QUESTION = /Which of the sites on sheet (\d+) look well made to you\?/;

/**
 * Every absolute path in `text` that ends in `/sheet-<n>.png`, longest first. A path may hold
 * spaces, so each `/` before the file name starts a candidate; `exists` tells the real one.
 */
function sheetPaths(text, n) {
  const name = `/sheet-${n}.png`;
  const paths = [];
  for (let end = text.indexOf(name); end !== -1; end = text.indexOf(name, end + 1)) {
    const stop = end + name.length;
    for (let start = text.lastIndexOf('/', end); start !== -1; start = start === 0 ? -1 : text.lastIndexOf('/', start - 1)) {
      paths.push(text.slice(start, stop));
    }
  }
  return paths.sort((a, b) => b.length - a.length);
}

/**
 * The craft-bar sheet questions in an AskUserQuestion input that lack their sheet's link:
 * one line each, naming the sheet. Empty when every sheet question names an existing
 * `sheet-<n>.png` of its own number by absolute path, or when the call holds no sheet question.
 * `exists` is injectable for tests.
 */
export function missingSheetLinks(toolInput, { exists }) {
  const questions = Array.isArray(toolInput?.questions) ? toolInput.questions : [];
  const missing = [];
  for (const q of questions) {
    const text = typeof q?.question === 'string' ? q.question : '';
    const m = SHEET_QUESTION.exec(text);
    if (!m) continue;
    const n = m[1];
    const paths = sheetPaths(text, n);
    if (paths.length === 0) missing.push(`sheet ${n}: the question names no path to sheet-${n}.png`);
    else if (!paths.some((p) => exists(p))) {
      const shown = paths.filter((p) => !/\s/.test(p))[0] ?? paths[paths.length - 1];
      missing.push(`sheet ${n}: no file at ${shown}`);
    }
  }
  return missing;
}

/** The reason given to the session, from `missingSheetLinks`'s lines. */
export function refusal(missing) {
  return (
    'The craft-bar sheet question must carry each sheet\'s link: the owner may see only the question while it is open, ' +
    'and the sheets are what they answer from. Missing: ' +
    missing.join('; ') +
    '. Ask each question as „Which of the sites on sheet <n> look well made to you? Tick any. The sheet: <the sheet\'s full absolute path>", ' +
    'the path the candidates\' agent reported, in one piece (`skills/init/SKILL.md` → topic 6 → „The sheets"). ' +
    'Write the sheets\' link lines as the text of your reply right before the call too, not in your reasoning.'
  );
}
