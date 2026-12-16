// Pure half of the `require-sheet-link` hook (`hooks/require-sheet-link.mjs`): which sheets
// made for the owner this session has not shown, and the refusal that says so.
//
// Why a refusal: the owner chooses from a sheet they must see, and runs asked without it
// more than once. A setup asked which sites look well made with the links written into the
// session's reasoning, and once with no message at all. A site run asked which look to
// take after a message that named the sheet without its link. Both times the owner dug
// the path out of the transcript. A question's own text can be neither clicked nor copied,
// so a path inside it does not help. So `option-sheet --numbered` and `copy-sheet` note
// each sheet they make for the session with its title (`lib/sheets.mjs`), `design-harness
// show` opens a sheet on the owner's screen and prints its link line, and the hook refuses
// a question while a sheet whose title it carries has not been shown.
//
// The question is tied to its sheet by the title, which is the question's first sentence
// (`docs/engine/steps.md` → 4 → „A choice between pictures is made on one sheet"), not by
// the session alone: a setup's background agent draws its sheets while the interview asks
// other questions, and those must not wait on sheets that are asked about last. The check
// holds for every stop, and in a project whose settings a setup has not written yet.

import { asksAbout, pendingSheets, readNotes } from '../sheets.mjs';

/**
 * The paths of the payload session's unshown sheets that one of its questions asks about;
 * `notes` and `mtime` are injectable for tests.
 */
export function unshownSheets(payload, { notes = readNotes, mtime } = {}) {
  const sessionId = payload?.session_id;
  if (typeof sessionId !== 'string' || !sessionId) return [];
  const questions = Array.isArray(payload?.tool_input?.questions) ? payload.tool_input.questions : [];
  const texts = questions.map((q) => (typeof q?.question === 'string' ? q.question : ''));
  return pendingSheets(notes(sessionId), mtime ? { mtime } : {})
    .filter((n) => texts.some((t) => asksAbout(t, n.title)))
    .map((n) => n.path);
}

/** The reason given to the session, from `unshownSheets`'s paths. */
export function refusal(paths) {
  const list = paths.join(' ');
  return (
    `A sheet made for the owner has not been shown: ${list}. ` +
    `Run \`design-harness show ${list}\`: it opens the sheet on the owner's screen and prints its link line. ` +
    'Then write that link line as the text of your reply right before the question, not in your reasoning: ' +
    "while a question is open the owner may see only the question, whose text can be neither clicked nor copied. " +
    'A sheet that is not going to the owner, one a redraw under another name replaced, is forgotten with ' +
    '`design-harness show --drop <path>` (`docs/engine/steps.md` → 4 → „A choice between pictures is made on one sheet").'
  );
}
