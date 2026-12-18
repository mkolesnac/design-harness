/**
 * How a sheet, a picture or a page reaches the owner when the session runs in the cloud.
 *
 * On the owner's own machine `design-harness show` opens a picture in the system's viewer,
 * and a link to a path or to `http://localhost:<port>` opens with one click. In a cloud
 * session (`CLAUDE_CODE_REMOTE=true`) the files and the servers are on a machine the owner
 * never sees: a path or a local address in a message opens nothing. Where someone is there
 * to answer (not `claude -p`, `CLAUDE_CODE_SESSION_ATTENDED=0`), the tool that shows a file
 * or serves a page says, on stderr, how to hand it over instead: a picture attached to the
 * message that asks about it, a page published as a private page whose address is the
 * link. The plugin cannot attach or publish itself: those are the session's own tools,
 * which differ by where the session runs, so the note names what to do, not a tool.
 *
 * The pure half only; `handover.test.mjs` tests it.
 */

/** True in a cloud session someone is there to answer. */
export function isAttendedCloud(env = process.env) {
  return env.CLAUDE_CODE_REMOTE === 'true' && env.CLAUDE_CODE_SESSION_ATTENDED !== '0';
}

/**
 * What `show` adds in an attended cloud session, for the files it was given (`isPicture`
 * tells a picture from a page): one sentence for the pictures, one for the pages, each only
 * where there are some.
 */
export function handoverNote(paths, isPicture) {
  const pictures = paths.filter((p) => isPicture(p)).length;
  const pages = paths.length - pictures;
  const parts = ['a cloud session: these paths are on the cloud machine, and the owner cannot open them.'];
  if (pictures > 0) {
    parts.push(
      `Attach ${pictures === 1 ? 'the picture' : `each of the ${pictures} pictures`} to the message that asks about ${pictures === 1 ? 'it' : 'them'}, ` +
        "with your tool for sending the owner a file (where it sends files from one folder only, copy them there first); " +
        'where you have no such tool, publish them on a private page and link it.',
    );
  }
  if (pages > 0) {
    parts.push(
      `Publish ${pages === 1 ? 'the page' : `each of the ${pages} pages`} as a private page, with every file it loads, ` +
        "and put that page's address in the link line in place of the path.",
    );
  }
  return parts.join(' ');
}

/** What a tool that serves pages on this machine adds in an attended cloud session. */
export function servedNote(instead) {
  return `a cloud session: this address answers only on the cloud machine, and the owner cannot open it; ${instead}`;
}
