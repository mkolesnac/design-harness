/**
 * The pure half of `run`: its arguments, what a saved run holds, which session holds it,
 * which answers are never saved, and the text it prints. The disk and git are
 * `runStore.mjs`'s.
 */
import { dirname } from 'node:path';

/** The creations, the runs that are saved. */
export const CREATIONS = ['create-site', 'create-app', 'create-readme'];
/** A creation's jobs, each saved as a part of it. `homepage` and `page` stand only in runs saved before 11.0. */
export const PARTS = ['setup', 'homepage', 'page', 'app', 'new-look', 'screens', 'readme'];
export const COMMANDS = [...CREATIONS, ...PARTS];

/** The file of the run's folder that tells a later session what each step found. */
export const NOTES_FILE = 'run.md';

/**
 * The step whose save marks a run as reported, by its name („7 — Report"): nothing of it is
 * left to do but the owner's changes.
 */
export const REPORT_STEP = /— Report$/;

/** A reported run's record is dropped after this many days, its branch untouched. */
export const REPORTED_MAX_DAYS = 14;

const VALUE_OPTIONS = {
  start: ['--command', '--surface', '--scope', '--words', '--words-file', '--scratch', '--replace', '--part-of'],
  save: ['--step', '--id'],
  list: ['--command', '--part-of'],
  resume: ['--scratch'],
  pause: [],
  finish: [],
  discard: [],
  merge: [],
};
const FLAGS = { start: [], save: ['--entered-tree', '--goes-on'], list: ['--all'], resume: ['--take-over'], pause: [], finish: [], discard: [], merge: [] };
const TAKES_ID = { resume: true, pause: false, finish: false, discard: true };

/** `{ verb, id, … }` with each option under its name without dashes, or `{ error }`. */
export function parseArgs(argv) {
  const [verb, ...rest] = argv;
  if (!verb || !(verb in VALUE_OPTIONS)) return { error: verb ? `unknown command ${verb}` : 'no command given' };
  const opts = { verb };
  for (let i = 0; i < rest.length; i += 1) {
    const a = rest[i];
    if (VALUE_OPTIONS[verb].includes(a)) {
      const v = rest[(i += 1)];
      if (v === undefined) return { error: `${a} needs a value` };
      opts[a.slice(2)] = v;
    } else if (FLAGS[verb].includes(a)) {
      opts[a.slice(2)] = true;
    } else if (a.startsWith('--')) {
      return { error: `unknown option ${a}` };
    } else if (verb in TAKES_ID && !opts.id) {
      opts.id = a;
    } else {
      return { error: `unexpected argument ${a}` };
    }
  }
  if (TAKES_ID[verb] && !opts.id) return { error: `${verb} needs a run's id (\`run list\` prints them)` };
  if (opts.id !== undefined && !/^\d{8}-[0-9a-f]{4}$/.test(opts.id)) return { error: `${opts.id} is not a run's id` };
  for (const key of ['replace', 'part-of']) {
    if (opts[key] !== undefined && !/^\d{8}-[0-9a-f]{4}$/.test(opts[key])) return { error: `${opts[key]} is not a run's id` };
  }
  if ((verb === 'start' || verb === 'resume') && !opts.scratch) return { error: `${verb} needs --scratch <the session's scratchpad>` };
  if (verb === 'start' && !COMMANDS.includes(opts.command)) return { error: `start needs --command ${COMMANDS.join('|')}` };
  if (verb === 'start' && PARTS.includes(opts.command) && !opts['part-of']) return { error: `--command ${opts.command} is a part of a creation: it needs --part-of <the creation's id>` };
  if (verb === 'start' && CREATIONS.includes(opts.command) && opts['part-of']) return { error: `--command ${opts.command} is a creation, and part of no other run` };
  if (verb === 'start' && opts.words !== undefined && opts['words-file'] !== undefined) return { error: '--words and --words-file are given together' };
  if (opts['goes-on'] && opts.step === undefined) return { error: '--goes-on goes with --step' };
  if (opts.step !== undefined && !opts.step.trim()) return { error: '--step needs the step\'s name' };
  return opts;
}

/**
 * The paths `git status --porcelain -z --untracked-files=all` lists, a rename's both sides
 * included: every file of the tree that differs from its last commit.
 */
export function porcelainPaths(out) {
  const fields = out.split('\0').filter(Boolean);
  const paths = [];
  for (let i = 0; i < fields.length; i += 1) {
    const f = fields[i];
    paths.push(f.slice(3));
    // A rename or a copy is followed by the path it came from, in a field of its own.
    if (f[0] === 'R' || f[0] === 'C') paths.push(fields[(i += 1)]);
  }
  return paths;
}

/**
 * What stands in the way of merging a branch into the main tree: of the files the branch
 * changed, those the main tree also holds changed or new. One whose working copy is already
 * what the branch makes of it (`sameAsBranch`) is put aside and the merge brings it back,
 * so nothing is lost; any other blocks the merge. `{ setAside, blocking }`, each sorted.
 */
export function mergeBlockers(changed, dirty, sameAsBranch) {
  const mine = new Set(dirty);
  const both = [...new Set(changed)].filter((p) => mine.has(p)).sort();
  return {
    setAside: both.filter((p) => sameAsBranch(p)),
    blocking: both.filter((p) => !sameAsBranch(p)),
  };
}

/**
 * A run's id: the day and four hex digits. It names the run's folder, whose path blind
 * readers are given, so it says nothing of the page, the surface or the side.
 */
export function newId(date, hex) {
  const two = (n) => String(n).padStart(2, '0');
  return `${date.getFullYear()}${two(date.getMonth() + 1)}${two(date.getDate())}-${hex}`;
}

/** The steps of `run` with `step` recorded: one saved again takes its new place at the end. */
export function withStep(steps, step) {
  return [...steps.filter((s) => s.name !== step.name), step];
}

/** Whether the run's notes hold a section headed with the step's own name. */
export function notesHoldStep(notes, step) {
  return notes.split('\n').some((line) => /^#{1,6}\s/.test(line) && line.replace(/^#{1,6}\s+/, '').trim() === step.trim());
}

export const isReported = (run) => run.steps.some((s) => REPORT_STEP.test(s.name));

/**
 * Who holds a run: `here` (this session, or an earlier conversation of this same Claude
 * process), `elsewhere` (another Claude process still running), or `free`.
 * `alive(holder)` says whether the process that saved it last still runs.
 */
export function holderOf(run, { session, pid, pidStart, alive }) {
  if (run.session && run.session === session) return 'here';
  if (run.pid && run.pid === pid && run.pidStart === pidStart) return 'here';
  return run.pid && alive({ pid: run.pid, pidStart: run.pidStart }) ? 'elsewhere' : 'free';
}

// ---- the answers -------------------------------------------------------------

const SECRET_QUESTION = /\bpassword|\bpassphrase|\bcredential|\bsecret\b|\bsign(ed|ing)?[ -]?in\b|\blog(ged|ging)?[ -]?in\b|\bneeds keys\b|\bapi keys?\b|\btoken\b/i;
const SECRET_VALUE = /\b(sk|pk|rk|ghp|gho|github_pat|xox[abp]|fal)[-_][A-Za-z0-9_-]{12,}|\b[0-9a-f-]{32,}:[0-9a-f]{16,}\b/;

export const WITHHELD = '(not saved: it may hold a password or a key)';

/** Whether a question's answer may hold a secret, read from its words, its options and the answer. */
export function mayHoldSecret({ question = '', header = '', options = [] }, answer = '') {
  const words = [question, header, ...options.flatMap((o) => [o?.label, o?.description])].filter((t) => typeof t === 'string');
  return words.some((t) => SECRET_QUESTION.test(t)) || SECRET_VALUE.test(answer);
}

/**
 * Whether `answer` is nothing but labels the question offered: one, or several joined as
 * a multi-select's are („A, B"; a label may hold a comma itself).
 */
export function isPick(answer, labels) {
  return labels.some((l) => answer === l || (answer.startsWith(`${l}, `) && isPick(answer.slice(l.length + 2), labels)));
}

/**
 * The questions and answers of one `AskUserQuestion` call, as they are saved: the
 * question whole, its options' labels, and the owner's answer in their words, one that
 * may hold a secret withheld. A pick of the options offered holds nothing the owner
 * typed, so it is saved whatever was asked („Which design for the sign-in page?").
 * `response` is the hook's `tool_response`.
 */
export function answersOf(input, response) {
  const answers = response && typeof response === 'object' ? response.answers : null;
  if (!answers || typeof answers !== 'object') return [];
  const notes = response.annotations && typeof response.annotations === 'object' ? response.annotations : {};
  return (Array.isArray(input?.questions) ? input.questions : [])
    .filter((q) => q && typeof q.question === 'string' && answers[q.question] !== undefined)
    .map((q) => {
      const raw = answers[q.question];
      const answer = Array.isArray(raw) ? raw.join(', ') : String(raw);
      const note = typeof notes[q.question]?.notes === 'string' ? notes[q.question].notes : '';
      const options = (q.options ?? []).map((o) => o?.label).filter(Boolean);
      const secret = isPick(answer, options) ? SECRET_VALUE.test(answer) : mayHoldSecret(q, answer);
      return {
        question: q.question,
        options,
        answer: secret ? WITHHELD : answer,
        ...(note && !mayHoldSecret(q, note) ? { note } : {}),
      };
    });
}

// ---- the paths ---------------------------------------------------------------

const TEXT = /\.(html?|css|m?js|json|jsonl|md|txt|svg|xml|csv|tsx?|jsx|astro|svelte|vue|ya?ml|sh)$/i;

export const isTextFile = (name) => TEXT.test(name);

/** `text` with every path under one of `from` put under `to`; a longer name that only starts alike is left. */
export function movePaths(text, from, to) {
  let out = text;
  for (const old of [...new Set(from)].filter((p) => p && p !== to).sort((a, b) => b.length - a.length)) {
    const escaped = old.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    out = out.replace(new RegExp(`${escaped}(?![A-Za-z0-9_-])`, 'g'), () => to);
  }
  return out;
}

/** A folder name the plugin cache gives a version: a commit's first twelve hex digits, or a version number. */
const VERSION_DIR = '(?:[0-9a-f]{12}|\\d+\\.\\d+\\.\\d+(?:[-+][0-9A-Za-z]+)?)';

/**
 * The paths in `text` into another version of the plugin than the one at `root`: a folder
 * beside it named as the cache names a version. The cache keeps older versions, so such a
 * path still reads — and reads that version's docs, in a run resumed after an update.
 */
export function otherPluginRoots(text, root) {
  const parent = dirname(root);
  if (!parent || parent === root) return [];
  const escaped = parent.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const found = text.match(new RegExp(`${escaped}[\\\\/]${VERSION_DIR}(?![A-Za-z0-9_-])`, 'g')) ?? [];
  return [...new Set(found)].filter((p) => p !== root);
}

// ---- what is printed ---------------------------------------------------------

/** How long ago, in one plain count: „5 minutes ago", „3 hours ago", „4 days ago". */
export function ago(ms) {
  const minutes = Math.max(0, Math.round(ms / 60000));
  if (minutes < 60) return `${minutes} minute${minutes === 1 ? '' : 's'} ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 48) return `${hours} hour${hours === 1 ? '' : 's'} ago`;
  return `${Math.round(hours / 24)} days ago`;
}

const HOLDER = {
  here: 'held by this session',
  elsewhere: 'STILL OPEN in another Claude window',
  free: 'free to resume',
};

/** One run as `run list` prints it. */
export function formatRun(run, { holder, saved, now, answers }) {
  const last = run.steps.at(-1);
  return [
    `${run.id}  ${run.command}${run.scope ? ` ${run.scope}` : ''} — ${HOLDER[holder]}`,
    ...(run.partOf ? [`  part of: ${run.partOf}`] : []),
    ...(run.surface ? [`  surface: ${run.surface}`] : []),
    `  request: ${run.words || '(none)'}`,
    `  started ${ago(now - Date.parse(run.created))}, last saved ${ago(now - saved)}`,
    `  finished: ${run.steps.length ? run.steps.map((s) => s.name).join('; ') : 'nothing yet'}`,
    ...(last && isReported(run) ? ['  reported: only the owner\'s changes and the merge are left'] : []),
    ...answers.filter((a) => a.answer !== WITHHELD).map((a) => `  answered: ${a.question.split('\n')[0]} → ${a.answer.split('\n')[0]}`),
    ...(run.tree ? [`  branch: ${run.tree.branch}${run.tree.own ? '' : ' (not the run\'s own)'}`] : []),
  ].join('\n');
}
