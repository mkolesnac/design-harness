// Pure half of the `refuse-hand-measure` hook (`hooks/refuse-hand-measure.mjs`): recognises a
// hand-written Playwright script that loads a page and reads element boxes or computed styles —
// the job `design-harness measure` already does (repeatable `--select`, `--props`, `--viewports`,
// `--lines`, `--overflow`, `--sweep`; a folder of mocks; a signed-in route with `--surface <ui surface>`).
//
// Why a refusal: in the project this was extracted from, a design session wrote four such scripts
// in four subagents although their briefs named the measuring tool, and 36 earlier sessions over
// four weeks had written the same kind (page boxes, computed styles, page height). Each copy costs
// a few turns of an agent carrying a few hundred thousand tokens of context.
//
// The escape hatch is a line `measure cannot: <reason>` anywhere in the script (as a comment), for
// a measurement the shipped tools genuinely lack. The older marker `measure.mjs cannot:` is
// accepted too, so scripts that already carry it keep passing.

/** The marker that lets a script through, with the reason the shipped tools fall short. */
export const ESCAPE_MARKER = 'measure cannot:';

/** Every marker accepted: the current one and the one scripts written before the plugin carry. */
export const ESCAPE_MARKERS = [ESCAPE_MARKER, 'measure.mjs cannot:'];

const LOADS_A_PAGE = /\b(?:page\.goto|setViewportSize)\s*\(/;
const READS_GEOMETRY_OR_STYLE = /\b(?:getBoundingClientRect|getComputedStyle)\s*\(/;
const RUNS_IN_THE_PAGE = /\b(?:evaluate|\$\$?eval)\s*\(/;

/**
 * True when `text` is a page-measuring script the shipped tools cover.
 * @param {string} text a written file's content, or a Bash command
 */
export function isHandMeasureScript(text) {
  if (typeof text !== 'string' || text.length === 0) return false;
  if (ESCAPE_MARKERS.some((m) => text.includes(m))) return false;
  return LOADS_A_PAGE.test(text) && READS_GEOMETRY_OR_STYLE.test(text) && RUNS_IN_THE_PAGE.test(text);
}

/**
 * True for a path the hook never judges: a script under one of the project's own `scripts/`
 * folders (committed tooling), and a test.
 * @param {string} filePath absolute or relative path of a written file ('' for a Bash command)
 */
export function isExemptPath(filePath) {
  if (!filePath) return false;
  return /(?:^|\/)scripts\//.test(filePath) || /\.(?:test|spec)\.[cm]?[jt]sx?$/.test(filePath);
}

/** The refusal text: the ready-made command and the escape hatch. */
export const REFUSAL =
  'This script loads a page and reads element boxes or computed styles — `design-harness measure` does that, tested: ' +
  '`design-harness measure --base <url> --pages / --viewports 1366x768,390x844 --select "<css>" --select "<css>" --props font-size,color [--lines] [--overflow] [--sweep 320-1920:8]` ' +
  '(a folder of mocks: `design-harness measure <dir> --pages a/index.html …`; a signed-in route of a product-UI surface: add `--surface <s>`, which loads its saved sign-in (`design-harness login <s>` saves it); measuring after a click or a fill: `design-harness app-shots` with `measure` steps). ' +
  'See `design-harness measure --help`. If neither can do it, put a comment line `measure cannot: <reason>` in the script and write it again.';
