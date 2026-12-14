/**
 * When a session that starts should tell the owner that the site may have fallen behind
 * the app, and in what words: the pure half of the `remind-sync` hook. What changed is
 * `design-harness sync-check`'s answer (`tools/sync-check/syncCheckLib.mjs`), so the
 * reminder names only what `/design-harness:sync` would look at.
 *
 * It is a nudge, kept rare: only once the last check is `defaults.sync.remindAfterDays`
 * days old, at most once a day, never while the product is not available yet, and
 * never where nothing changed. It cannot tell whether a change matters to a visitor, and
 * says so to the session, which must not present it as a fault found.
 */
import { DEFAULTS } from '../defaults.mjs';

export const REMINDED_FILE = 'sync-reminder.json';

/** True where a site's row (`checkSites`) is worth a reminder today. */
export function isDue(row, { afterDays = DEFAULTS.sync.remindAfterDays, maxAgeDays = DEFAULTS.facts.maxAgeDays } = {}) {
  if (row.status === 'no-facts' || row.status === 'in-step' || row.planned || !row.last) return false;
  if (row.ageDays < afterDays) return false;
  if (row.status === 'never') return row.app ? row.commits !== 0 : row.ageDays > maxAgeDays;
  return true;
}

function says(row) {
  if (row.status === 'waiting') return `an update of the site \`${row.site}\`, made on ${row.last.date}, waits on the branch \`${row.waiting}\` and is not merged`;
  if (row.status === 'facts') return `the product facts changed after the site \`${row.site}\` was last checked against them, on ${row.last.date}`;
  if (!row.app) return `the site \`${row.site}\` was last checked against the product on ${row.last.date}, ${row.ageDays} days ago`;
  return `the app has changed${row.commits ? ` (${row.commits} commit${row.commits === 1 ? '' : 's'})` : ''} since the site \`${row.site}\` was last checked against it, on ${row.last.date}`;
}

/** The context handed to the session, or null where nothing is due or a reminder was given today. */
export function reminder(rows, { today, remindedOn = null } = {}) {
  if (remindedOn === today) return null;
  const due = rows.filter((r) => isDue(r));
  if (due.length === 0) return null;
  const merge = due.every((r) => r.status === 'waiting');
  return [
    `design-harness: ${due.map(says).join('; ')}.`,
    `At the end of your first reply to the owner, after answering what they asked, tell them so in one plain sentence in the language they write in, and that ${
      merge ? 'merging that branch brings the site up to date' : '`/design-harness:sync`, typed with nothing after it, finds what changed and brings the site up to date'
    }. Whether the change matters to a visitor is not known: do not say that the site is wrong. Do not start the command yourself, and do not bring it up again in this session. Where a script or another agent started this session, say nothing of it.`,
  ].join(' ');
}

/** The hook's output for Claude Code. */
export function reminderOutput(text) {
  return JSON.stringify({ hookSpecificOutput: { hookEventName: 'SessionStart', additionalContext: text } });
}
