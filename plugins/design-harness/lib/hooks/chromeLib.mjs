// Pure half of the `refuse-chrome` hook (`hooks/refuse-chrome.mjs`): recognises a call to Claude in
// Chrome, the browser extension whose tools drive the user's own Chrome, and says what to use
// instead.
//
// Why a refusal: the procedure judges captures at the surface's viewports (`surfaces.<s>.viewports`),
// reads them as files (crop, lightest-pixel, measure, the option sheets) and signs in from the saved
// sign-in. A screenshot from the user's own Chrome has none of that — its size is the window's, its
// pixels carry the user's zoom, extensions and colour scheme, it is an image in the agent's context
// rather than a file — and driving it takes over the browser the user is working in. When the
// extension is connected, every session (and every subagent) is offered its tools with instructions
// to use them, and the vendored Impeccable critique prefers „the harness's native browser tool" over
// a script; without this hook an agent reaches for it although `docs/engine/steps.md` names
// `playwright-cli`.
//
// The escape hatch is the environment variable `DESIGN_HARNESS_ALLOW_CHROME=1` in the session's
// environment, for the owner's own work outside a design run; a run never uses the owner's browser
// (`docs/engine/steps.md` → 2 → „The browser").

/** Every Claude in Chrome tool is named with this prefix. */
export const CHROME_TOOL_PREFIX = 'mcp__claude-in-chrome__';

/** The environment variable that lets Claude in Chrome through for a session. */
export const ALLOW_ENV = 'DESIGN_HARNESS_ALLOW_CHROME';

/** True when `toolName` is a Claude in Chrome tool. */
export function isChromeTool(toolName) {
  return typeof toolName === 'string' && toolName.startsWith(CHROME_TOOL_PREFIX);
}

/** True when the session's environment lets Claude in Chrome through. */
export function chromeAllowed(env = process.env) {
  return env[ALLOW_ENV] === '1';
}

export const REFUSAL =
  "Claude in Chrome is not used in a design-harness project: it drives the owner's own Chrome, so a screenshot is the window's size " +
  "with the owner's zoom, extensions and sign-ins, not a file at the surface's viewports, and it takes over the browser they are working in. " +
  'Use `playwright-cli` in a named session of your own (`playwright-cli -s=<name> open <url>`, `resize <w> <h>`, `screenshot`, `close`; ' +
  '`playwright-cli --help` lists the rest), or the capture tool that does the job, with `--surface <s>`: `design-harness app-shots` (a route state by state, ' +
  'signed in from the saved sign-in), `mock-shots`, `site-walks`, `measure`, `detect-overlay`. ' +
  `If the owner asked you, outside a design run, to use their own browser, tell them this hook refuses it and that a session started with ${ALLOW_ENV}=1 allows it.`;
