/**
 * `design-harness impeccable concept-seed [--scope surface|direction] [--mode persuade|operate|read|experience]
 *   [--from <key or seed reference>] [--reroll <n>] [--register safer|bolder] [--candidate-count 5-7]`
 * `design-harness impeccable concept-seed --check-seed <seed reference>`
 *
 * The layout deal: dice that decide which of the agent's own grounded candidates
 * is built (direction scope) or which three structures reach the owner (surface
 * scope), so a run cannot simply draw its favourite. The deal is reproducible from
 * its key (`--from`), and a seed reference (`seed:` and 16 hex) stands for the key
 * on the machine that rolled it, through the same ledger and salt Impeccable used
 * (`.impeccable/questions/seeds/`, `~/.impeccable/seed-salt`), so a reference made
 * before this command was the plugin's still resolves.
 *
 * Derived from Impeccable 0.1.18 (github.com/pbakaus/impeccable, Apache-2.0):
 * crates/context/src/concept_seed.rs, seed_text.rs, telemetry.rs (the ledger) and
 * crates/common/src/seed.rs. The dice, the assignment, MODE RULES, the seed
 * reference and the PRESENTATION block are the engine's, word for word. Changed
 * from the engine: the deal carries no challengers (Impeccable fetched them from
 * impeccable.style with usage data); its text says so and drops the challenger
 * steps; the safer and bolder registers steer the agent's own list, at surface
 * scope too (the engine refused a register there); nothing is sent anywhere, so a `--kind`/`--chosen`/`--option` choice ping
 * prints `choice ping skipped`; no roll record for Impeccable's decision page is
 * written (the plugin never serves that page).
 */
import { spawnSync } from 'node:child_process';
import { createHash, randomBytes } from 'node:crypto';
import { existsSync, mkdirSync, readdirSync, readFileSync, renameSync, rmSync, statSync, writeFileSync, openSync, closeSync, writeSync } from 'node:fs';
import { join, dirname, basename } from 'node:path';

import { recordedBuildPath } from './context.mjs';
import { homedir, loadContext, safeRead } from './project.mjs';
import { verbCmd } from './context.mjs';

export const SEED_MODES = ['persuade', 'operate', 'read', 'experience'];
export const COMPOSITION_GRAINS = ['product', 'flow', 'view', 'region'];
export const COMPOSITION_PLATFORMS = ['web', 'ios', 'android'];

// ─── seed keys, salts, references and the ledger (crates/common/src/seed.rs, telemetry.rs) ─

const sha256 = (s) => createHash('sha256').update(s).digest();
const isHex = (v, len) => typeof v === 'string' && v.length === len && /^[0-9a-f]+$/.test(v);
export const newKey = () => randomBytes(16).toString('hex');
export const tag = (salt, key) => sha256(`impeccable-seed:${salt}:${key}`).subarray(0, 8).toString('hex');
export const reference = (salt, key) => `seed:${tag(salt, key)}`;
export const parseReference = (v) => (typeof v === 'string' && v.startsWith('seed:') && isHex(v.slice(5), 16) ? v.slice(5) : null);
const NO_SALT = 'no-salt:local-ledger-name';
const RUNTIME_IGNORE_HEADER = '# Written by Impeccable: local runtime state, never committed.';

/** Makes `<dir>/.gitignore` ignore each pattern, as Impeccable's runtime folders do. */
export function ensureDirIgnored(dir, patterns) {
  const file = join(dir, '.gitignore');
  const current = safeRead(file) ?? '';
  const have = current.split('\n').map((l) => l.replace(/\r$/, '').trim());
  const missing = patterns.filter((p) => !have.includes(p));
  if (missing.length === 0) return;
  let next = current;
  if (next === '') next = `${RUNTIME_IGNORE_HEADER}\n`;
  else if (!next.endsWith('\n')) next += '\n';
  for (const p of missing) next += `${p}\n`;
  try {
    mkdirSync(dir, { recursive: true });
    writeFileSync(file, next);
  } catch {
    // best effort
  }
}

const saltPlaces = (home, project) => [...(home ? [join(home, '.impeccable', 'seed-salt')] : []), ...(project ? [join(project, '.impeccable', 'questions', 'seed-salt')] : [])];

function kept(file) {
  let text;
  try {
    text = readFileSync(file, 'utf8');
  } catch {
    return existsSync(file) ? { state: 'corrupt' } : { state: 'absent' };
  }
  return isHex(text.trim(), 32) ? { state: 'valid', salt: text.trim() } : { state: 'corrupt' };
}

function existingSalts(home, project, override) {
  if (override) return [override];
  const out = [];
  for (const f of saltPlaces(home, project)) {
    const k = kept(f);
    if (k.state === 'valid' && !out.includes(k.salt)) out.push(k.salt);
  }
  return out;
}

function createSalt(file) {
  const fresh = newKey();
  const dir = dirname(file);
  try {
    mkdirSync(dir, { recursive: true });
  } catch {
    return null;
  }
  if (file.includes('questions')) ensureDirIgnored(dir, ['*']);
  let fd;
  try {
    fd = openSync(file, 'wx');
  } catch (e) {
    if (e.code === 'EEXIST') {
      const k = kept(file);
      return k.state === 'valid' ? k.salt : null;
    }
    return null;
  }
  try {
    writeSync(fd, `${fresh}\n`);
    return fresh;
  } catch {
    rmSync(file, { force: true });
    return null;
  } finally {
    closeSync(fd);
  }
}

/** The salt new references are made under, or null when none can be had. */
function primarySalt(home, project, override) {
  if (override) return override;
  const existing = existingSalts(home, project, null);
  if (existing.length) return existing[0];
  let homeCorrupt = false;
  for (const [i, file] of saltPlaces(home, project).entries()) {
    const k = kept(file);
    if (k.state === 'valid') return k.salt;
    if (k.state === 'corrupt') {
      if (i === 0 && home) homeCorrupt = true;
      continue;
    }
    if (homeCorrupt) return null;
    const s = createSalt(file);
    if (s) return s;
  }
  return null;
}

const seedsDir = (project) => join(project, '.impeccable', 'questions', 'seeds');

function ledgerKey(path) {
  const v = (() => {
    try {
      return JSON.parse(readFileSync(path, 'utf8'));
    } catch {
      return null;
    }
  })();
  if (!v || typeof v.key !== 'string') return null;
  return { key: v.key, unsalted: v.unsalted === true };
}

/** One project folder's seed ledger, as Impeccable keeps it. */
export class Ledger {
  constructor(env, cwd) {
    this.cwd = cwd;
    const home = homedir(env);
    const override = env.IMPECCABLE_SEED_SALT || null;
    this.salt = primarySalt(home, cwd, override);
    this.salts = this.salt ? [this.salt] : [];
    for (const s of existingSalts(home, cwd, override)) if (!this.salts.includes(s)) this.salts.push(s);
    this.fresh = null;
  }
  forFreshKey(key, fresh) {
    if (fresh) this.fresh = key;
    return this;
  }
  locate(key) {
    const dir = seedsDir(this.cwd);
    if (this.fresh === key) {
      const path = join(dir, `${tag(this.salt ?? NO_SALT, key)}.json`);
      return { path, exists: existsSync(path), reference: this.salt ? reference(this.salt, key) : null };
    }
    const found = (path) => {
      const l = ledgerKey(path);
      if (!l || l.key !== key) return null;
      const stem = basename(path, '.json');
      const unsalted = l.unsalted || stem === tag(NO_SALT, key);
      return { path, exists: true, reference: !unsalted && isHex(stem, 16) ? `seed:${stem}` : null };
    };
    const names = [...this.salts, NO_SALT];
    for (const s of names) {
      const l = found(join(dir, `${tag(s, key)}.json`));
      if (l) return l;
    }
    let entries = [];
    try {
      entries = readdirSync(dir).filter((n) => n.endsWith('.json')).sort();
    } catch {
      // no ledger folder
    }
    for (const n of entries) {
      const l = found(join(dir, n));
      if (l) return l;
    }
    return this.salt
      ? { path: join(dir, `${tag(this.salt, key)}.json`), exists: false, reference: reference(this.salt, key) }
      : { path: join(dir, `${tag(NO_SALT, key)}.json`), exists: false, reference: null };
  }
  reference(key) {
    return this.locate(key).reference;
  }
  /** A `--from` value: a key stands as itself; a reference resolves to the key this machine recorded for it. */
  resolve(v) {
    const t = parseReference(v);
    if (t === null) return { key: v };
    const l = ledgerKey(join(seedsDir(this.cwd), `${t}.json`));
    if (l && !l.unsalted && t !== tag(NO_SALT, l.key)) return { key: l.key };
    return { unknown: v };
  }
  /** Records the key behind a reference, which is what makes the reference usable. */
  recordKey(key) {
    const dir = seedsDir(this.cwd);
    try {
      mkdirSync(dir, { recursive: true });
    } catch {
      return;
    }
    ensureDirIgnored(join(this.cwd, '.impeccable', 'questions'), ['*']);
    const located = this.locate(key);
    let ledger = {};
    try {
      const v = JSON.parse(readFileSync(located.path, 'utf8'));
      if (v && typeof v === 'object' && !Array.isArray(v)) ledger = v;
    } catch {
      // a new ledger
    }
    const before = JSON.stringify(ledger);
    if (!located.exists && located.reference === null) ledger.unsalted = true;
    ledger.key = key;
    if (JSON.stringify(ledger) === before) return;
    const temp = `${located.path}.tmp-${process.pid}-${Date.now()}`;
    try {
      writeFileSync(temp, JSON.stringify(ledger));
      renameSync(temp, located.path);
    } catch {
      rmSync(temp, { force: true });
    }
  }
}

// ─── the texts (seed_text.rs; challenger, telemetry and catalog texts left out) ─

const fill = (tpl, pairs) => Object.entries(pairs).reduce((s, [k, v]) => s.split(`@@${k}@@`).join(v), tpl);

const PROMOTED_DIRECTION = "After ordering the grounded directions by resonance, build candidate\n  @@BUILDINDEX@@ of your own grounded list. The assignment is the roll, not a suggestion: your top-ranked\n  direction is what every run would ship, so the script decides which grounded\n  direction gets built. Each direction joins a durable visual system to a\n  concrete expression for the requested first surface, decided as one. It must\n  survive the current task plus navigation, quiet and dense content,\n  interaction and state, and a substantially different future surface. In an\n  attended run, present the assigned direction fully committed and offer\n  re-roll. You may add ONE card for your top-ranked grounded candidate when\n  it is not the assigned direction, kicker IMPECCABLE’S PICK, with an honest risk line\n  naming its familiarity; one pick card, never a ranked lineup, and the pick\n  never takes the lead position. When the assignment IS your top candidate,\n  there is no pick card. Re-roll yourself only\n  on named factual grounds, when the assignment cannot carry the product's\n  truth or task; taste is never grounds.";

const PROMOTED_SURFACE = "After ordering the task's grounded structural candidates by resonance,\n  deal candidates @@DEALT_INDICES@@ of your own grounded list to the\n  table; index @@BUILDINDEX@@ leads.\n  The deal is the roll, not a suggestion: the dice decide which structures\n  reach the user, so the ranking rut stays broken while the user still gets a\n  real choice, and the full ranked list stays yours. In an attended run,\n  present the three dealt structures as full cards of equal salience, the\n  lead carrying kicker THE ROLL, with steer and re-roll, and let the user\n  lock one in; the world is already settled, so this choice is composition.\n  Visualize every dealt card: with image generation available and a\n  comp-led build path (the PRESENTATION block below names the path for\n  this surface; the page toggle handles the exception), declare a comp per card and generate after\n  serving, lead first; otherwise author each card's HTML sketch (shape in\n  the PRESENTATION block below; a wireframe field from serve-question\n  --schema only as the fallback) and the page draws it. Carry that\n  path in the payload as buildPath with toggle: true. Locking a card\n  approves its comp: a surface round that put three visualized structures on\n  the table replaces the three-option comp round in visualize.md. Re-roll\n  yourself only when every dealt structure fails audience identification or\n  product clarity on named factual grounds.";

const NO_CHALLENGERS = 'NO CHALLENGERS: this deal is your own grounded candidates alone, by design, and it is\n  the full roll, not a degraded one: say nothing to the user about a degraded roll.\n  Skip every challenger step the guides name (fusing, verdicts, donations, the\n  full-card hand of challengers); the dealt cards, with the pick and canon cards\n  where the round has them, are the hand.';

const AUTHORITY_DIRECTION = 'PRODUCT.md and explicit incumbent brand commitments constrain every direction.\nThe seed never chooses exact colors, fonts, tokens, or a user preference, and\nit never permits the world and first surface to be selected independently.';

const AUTHORITY_SURFACE = "PRODUCT.md and DESIGN.md constrain every surface candidate's identity\nvocabulary; they do not cancel task-level composition. The seed never\nauthorizes a new palette, type system, material world, or unfamiliar control\nbehavior.";

const AMBITION = 'Ambitious motion, spatial media, or interaction is welcome when it strengthens\nthe product without weakening semantics, performance, or fallback behavior.';

const MODE_RULES_BLOCK = "MODE RULES (@@MODE@@, from @@PATH@@). They govern this surface's directions and every comp you write or judge for it, the decision comps included; where shared guidance conflicts, these win.\nDIRECTIONS\n@@DIRECTIONS@@\nCOMPS\n@@COMPS@@";
const MODE_RULES_UNAVAILABLE = 'MODE RULES unavailable: read @@PATH@@ before writing directions or comps.';

const HEADER = '@@SCOPE_UPPER@@ CONCEPT SEED (key: @@KEY@@; mode: @@MODE_OR_UNSCOPED@@; rerun with --scope @@SCOPE@@@@MODE_FLAG@@ --from @@KEY@@@@REROLL_FLAG@@@@REGISTER_FLAG@@ --candidate-count @@CANDIDATECOUNT@@ to reproduce this roll)';

const REROLL_BLOCK = 'RE-ROLL ROUND @@REROLL@@@@REROLL_REGISTER_TAG@@: every candidate presented in earlier rounds is eliminated and may not return reworded.@@REROLL_DERIVE@@\n';
const REROLL_DERIVE_TEXT = ' Derive\n  genuinely new grounded candidates from unexplored angles before ranking them.';

const SAFER_BLOCK = 'SAFER REGISTER (user-requested): the assigned index is suspended this\n  round; the user picks, and no candidate is mandated. Present the familiar\n  register: your remaining grounded candidates from the conventional end, at\n  most three, as full cards with an honest risk line each, plus the canon\n  executed against two or three named competitors. This is the one sanctioned\n  lineup of your own ranked candidates; it exists only by this explicit\n  request. When the user voices a standing preference for it, record a brand\n  commitment in PRODUCT.md.';

const BOLDER_BLOCK = 'BOLDER REGISTER (user-requested): this deal carries no foreign forms, so the\n  bolder hand comes from your own list: derive new grounded candidates from its\n  least conventional end, each committed all the way, rank them, and the\n  @@WHAT@@ below applies to that list.\n';

const SURFACE_SAFER_BLOCK = 'SAFER REGISTER (user-requested): derive this round\'s structural candidates\n  from the familiar end of your own list: the plainest structures that carry the\n  task, each with an honest risk line, rank them, and the deal below applies to\n  that list.\n';

const ASSIGNED_BLOCK = '@@ASSIGNED_OR_DEALT@@\n  @@PROMOTEDINSTRUCTION@@\n  The assignment exists to refuse the model\'s ranking rut, never to outrank\n  the user or the brief. Never expose assignment metadata in user-facing labels.';

const RESTATED_DIRECTION = 'ASSIGNED INDEX (restated for truncated readers): @@BUILDINDEX@@. Build candidate\n@@BUILDINDEX@@ of your own grounded list; seed key @@KEY@@.';
const RESTATED_SURFACE = 'DEALT INDICES (restated for truncated readers): @@DEALT_INDICES@@; index\n@@BUILDINDEX@@ leads. Present all three dealt structures; seed key @@KEY@@.';
const RESTATED_REGISTER = 'REGISTER (restated for truncated readers): @@REGISTER@@, user-requested; the\nassigned index is suspended this round; seed key @@KEY@@.';

const MAIN = '@@HEADER@@\n@@REROLLBLOCK@@@@REGISTERBLOCK@@@@ASSIGNEDBLOCK@@\n@@NOCHALLENGERS@@\n@@AUTHORITYINSTRUCTION@@\nA user- or brief-pinned decision beats the roll, always.\n@@RESTATED@@\n';
const SAFER_MAIN = '@@HEADER@@\n@@REROLLBLOCK@@@@REGISTERBLOCK@@\n@@NOCHALLENGERS@@\n@@AUTHORITYINSTRUCTION@@\nA user- or brief-pinned decision beats the roll, always.\n@@RESTATED@@\n';

// PRESENTATION: the decision round, condensed from new-work.md (the engine's text).
const PRESENTATION_HEADER = 'PRESENTATION (the decision round, condensed from new-work.md; follow it even when your read of that file came back cut):';
const PRESENT_FIRST = '- Present this hand on the decision page: write the options payload (`@@SQ@@ --schema` prints its shape), run `@@SQ@@ --start --payload <file>`, and open the URL it prints for the user.';
const PRESENT_REROLL = '- Re-roll round: while the page is open on a key, deliver this hand to it with `@@SQ@@ --update --key <same key> --payload <file>` and never --start a second server. A re-roll made before any page opened starts one with `@@SQ@@ --start --payload <file>`; a round already on the structured-tool fallback stays there.';
const PRESENT_WAIT = '- @@WHEN@@ hold `@@SQ@@ --wait --key <key>`. If your shell hands back a session before --wait exits, keep polling that session until it exits; rerun --wait only after it exits 3 with no answer.';
const COMPS_DIRECTION = '- With image generation, every card declares a comp under .impeccable/mocks/decision/, canon included. Serve first, then generate each comp in reading order (assigned, pick, canon), writing its prompt sidecar as it lands (a.png gets a.png.json).';
const COMPS_DIRECTION_CODE = '- Code-led round: every card carries an HTML sketch: one self-contained file of the first viewport only (1440 x 900 for a desktop surface; a phone or native surface sketches the device\'s first screen and declares it as htmlFrame, e.g. "390x844"; fixed height, overflow hidden) at .impeccable/mocks/decision/<card id>.html, declared as the card\'s html, with real content from the product, inline CSS, no JavaScript, nothing fetched but Google Fonts, under 200 lines. Serve first, then write the sketches, in parallel subagents where your harness has them; the page draws each as a skeleton as it lands. With image generation, every card still declares a comp path under .impeccable/mocks/decision/ as a flip reserve, canon included. Generate those comps only when --wait prints BUILD PATH FLIPPED, in reading order, each with its prompt sidecar (a.png gets a.png.json).';
const COMPS_SURFACE = '- With image generation, each dealt card declares a comp under .impeccable/mocks/decision/; serve first, then generate them in reading order, lead first, each with its prompt sidecar (a.png gets a.png.json). Without image generation, each card carries an HTML sketch: one self-contained file of the first viewport only (1440 x 900 for a desktop surface; a phone or native surface sketches the device\'s first screen and declares it as htmlFrame, e.g. "390x844"; fixed height, overflow hidden) at .impeccable/mocks/decision/<card id>.html, declared as the card\'s html, with real content from the product, inline CSS, no JavaScript, nothing fetched but Google Fonts, under 200 lines. Serve first, then write the sketches, in parallel subagents where your harness has them; the page draws each as a skeleton as it lands; a card without one falls back to a wireframe (shape in --schema). Surface rounds have no pick card and no canon card.';
const COMPS_SURFACE_CODE = '- Code-led round: each dealt card carries an HTML sketch: one self-contained file of the first viewport only (1440 x 900 for a desktop surface; a phone or native surface sketches the device\'s first screen and declares it as htmlFrame, e.g. "390x844"; fixed height, overflow hidden) at .impeccable/mocks/decision/<card id>.html, declared as the card\'s html, with real content from the product, inline CSS, no JavaScript, nothing fetched but Google Fonts, under 200 lines. Serve first, then write the sketches, in parallel subagents where your harness has them; the page draws each as a skeleton as it lands; a card without one falls back to a wireframe (shape in --schema). With image generation, each card also declares a comp path under .impeccable/mocks/decision/ as a flip reserve; generate those comps only when --wait prints BUILD PATH FLIPPED, lead first, each with its prompt sidecar (a.png gets a.png.json). Surface rounds have no pick card and no canon card.';
const BUILD_PATH_RECORDED = '- Build path: recorded default @@VALUE@@ (from @@SOURCE@@). With image generation, put "buildPath": {"value": "@@VALUE@@", "toggle": true} in the payload; without it there is no toggle and the build is code-led. Never ask the user about the build path.';
const BUILD_PATH_MODE = '- Build path: code-led. A surface in @@MODE@@ mode builds in code whatever the project records@@RECORDED@@. With image generation, put "buildPath": {"value": "code", "toggle": true} in the payload, so the user can still flip this one round to comp; without it there is no toggle. Never ask the user about the build path, and never offer to record a flip made on this surface.';
const BUILD_PATH_NONE = '- Build path: none recorded in .impeccable/config.json or .impeccable/config.local.json, so comp-led whenever image generation exists. Then put "buildPath": {"value": "comp", "toggle": true} in the payload; without image generation there is no toggle and the build is code-led. Never ask about the build path during the round; only when the ANSWER returns buildPathFlipped: true, offer once afterwards to keep the flipped value as the default.';
const WAIT_AFTER_COMPS = 'After the last comp or sketch lands (at once when this round makes none),';
const WAIT_AFTER_SKETCHES = 'After the last sketch lands,';
const PRESENT_FALLBACK = '- The structured question tool is the fallback, never the first channel: take it when --start exits 2, when --wait exits 4 after the page closed unanswered, or when your harness cannot hold a blocking --wait at all (say so in your first reply). It carries the same options and asks nothing about the build path.';
const SEED_REFERENCE = 'SEED REFERENCE: @@REFERENCE@@. Write this, never the key, wherever the seed is recorded (the surface brief\'s FORM line, build-phase start --direction); on this machine --from accepts it in place of the key.\n';
const SEED_REFERENCE_UNAVAILABLE = 'SEED REFERENCE: unavailable on this machine (no seed salt could be kept in ~/.impeccable/ or .impeccable/questions/). Record no seed: write `seed: none (unavailable)` on the surface brief\'s FORM line and pass --direction none to build-phase start; never write the key.\n';

/** The guide file that carries a mode's rules: experience shares persuade's. */
export const modeRulesFile = (mode) => (mode === 'operate' ? 'mode-operate' : mode === 'read' ? 'mode-read' : 'mode-persuade');
export const codeLedMode = (mode) => mode === 'operate' || mode === 'read';

/** A level-2 section's body, verbatim and trimmed of blank lines at both ends; null when absent or empty. */
export function extractSection(text, name) {
  const lines = text.replace(/\r\n/g, '\n').split('\n');
  const start = lines.findIndex((l) => l.trimEnd() === `## ${name}`);
  if (start === -1) return null;
  const body = [];
  for (const l of lines.slice(start + 1)) {
    if (l.startsWith('## ')) break;
    body.push(l);
  }
  const first = body.findIndex((l) => l.trim() !== '');
  if (first === -1) return null;
  let last = body.length - 1;
  while (body[last].trim() === '') last--;
  return body.slice(first, last + 1).join('\n');
}

/** The MODE RULES block for a mode, read from the vendored guide, or the one-line fallback. */
export function modeRulesBlock(skillDir, mode) {
  const file = modeRulesFile(mode);
  const path = join(skillDir, 'reference', `${file}.md`);
  const text = safeRead(path);
  const directions = text === null ? null : extractSection(text, 'Directions');
  const comps = text === null ? null : extractSection(text, 'Comps');
  if (directions !== null && comps !== null) return fill(MODE_RULES_BLOCK, { MODE: mode, PATH: path, DIRECTIONS: directions, COMPS: comps });
  return fill(MODE_RULES_UNAVAILABLE, { PATH: path });
}

/** The PRESENTATION block every roll ends with. */
export function presentationBlock(scope, reroll, mode, buildPath) {
  const sq = verbCmd('serve-question');
  const present = fill(reroll > 0 ? PRESENT_REROLL : PRESENT_FIRST, { SQ: sq });
  const modeCode = mode && codeLedMode(mode) ? mode : null;
  const codeLed = modeCode !== null || buildPath?.value === 'code';
  const comps = scope === 'direction' ? (codeLed ? COMPS_DIRECTION_CODE : COMPS_DIRECTION) : codeLed ? COMPS_SURFACE_CODE : COMPS_SURFACE;
  let build;
  if (modeCode !== null) {
    const recorded = buildPath && buildPath.value !== 'code' ? ` (the recorded default ${buildPath.value} from ${buildPath.source} governs Persuade and Experience surfaces)` : '';
    build = fill(BUILD_PATH_MODE, { MODE: modeCode, RECORDED: recorded });
  } else if (buildPath) build = fill(BUILD_PATH_RECORDED, { VALUE: buildPath.value, SOURCE: buildPath.source });
  else build = BUILD_PATH_NONE;
  const wait = fill(PRESENT_WAIT, { SQ: sq, WHEN: codeLed ? WAIT_AFTER_SKETCHES : WAIT_AFTER_COMPS });
  return `${[PRESENTATION_HEADER, present, comps, wait, build, PRESENT_FALLBACK].join('\n')}\n`;
}

/** The die for a scope, salt and key: a number in [0, 1]. */
export const unit = (scope, salt, key) => sha256(`${scope}:${salt}:${key}`).readUInt32BE(0) / 4294967295;

/** The deal: { buildIndex, dealt } for a scope, key, re-roll round and candidate count. */
export function deal(scope, key, reroll, candidateCount) {
  const indexSalt = reroll === 0 ? 'index' : `index:reroll-${reroll}`;
  const buildIndex = 3 + Math.floor(unit(scope, indexSalt, key) * (candidateCount - 2));
  const dealt = [buildIndex];
  const want = Math.min(3, candidateCount);
  for (let draw = 0; scope === 'surface' && dealt.length < want; draw++) {
    const idx = 1 + Math.floor(unit(scope, `${indexSalt}:deal-${draw}`, key) * candidateCount);
    if (!dealt.includes(idx)) dealt.push(idx);
    if (draw > 64) for (let f = 1; dealt.length < want; f++) if (!dealt.includes(f)) dealt.push(f);
  }
  return { buildIndex, dealt };
}

/** JS `Number(s)`, the engine's reading of a numeric flag. */
const jsNumber = (s) => Number(s);

/** The roll's text, or { error }. */
export function renderRoll(a, skillDir) {
  const scope = a.scope === 'surface' || a.scope === 'direction' ? a.scope : null;
  if (!scope) return { error: 'concept-seed: --scope must be direction or surface' };
  if (!(Number.isFinite(a.reroll) && Number.isInteger(a.reroll)) || a.reroll < 0) return { error: 'concept-seed: --reroll must be a non-negative integer' };
  const reroll = a.reroll;
  let register = null;
  if (a.register !== undefined) {
    if (a.register === 'safer' || a.register === 'bolder') register = a.register;
    else return { error: 'concept-seed: --register must be safer or bolder' };
  }
  if (register && reroll < 1) return { error: 'concept-seed: --register steers a re-roll round; pass --reroll <n> with it' };
  let mode = null;
  if (a.mode !== undefined) {
    if (SEED_MODES.includes(a.mode)) mode = a.mode;
    else return { error: 'concept-seed: --mode must be persuade, operate, read, or experience' };
  }
  if (a.grain !== undefined && !COMPOSITION_GRAINS.includes(a.grain)) return { error: `concept-seed: --grain must be one of ${COMPOSITION_GRAINS.join(', ')}` };
  if (a.platform !== undefined && !COMPOSITION_PLATFORMS.includes(a.platform)) return { error: `concept-seed: --platform must be one of ${COMPOSITION_PLATFORMS.join(', ')}` };
  if (!(Number.isFinite(a.candidateCount) && Number.isInteger(a.candidateCount)) || a.candidateCount < 5 || a.candidateCount > 7) {
    return { error: 'concept-seed: --candidate-count must be an integer from 5 to 7' };
  }
  const key = a.key;
  const { buildIndex, dealt } = deal(scope, key, reroll, a.candidateCount);
  const dealtStr = dealt.join(', ');
  const common = {
    SCOPE_UPPER: scope.toUpperCase(),
    SCOPE: scope,
    KEY: key,
    MODE_OR_UNSCOPED: mode ?? 'unscoped',
    MODE_FLAG: mode ? ` --mode ${mode}` : '',
    REROLL_FLAG: reroll > 0 ? ` --reroll ${reroll}` : '',
    REGISTER_FLAG: register ? ` --register ${register}` : '',
    CANDIDATECOUNT: String(a.candidateCount),
    BUILDINDEX: String(buildIndex),
    DEALT_INDICES: dealtStr,
  };
  const promoted = fill(scope === 'direction' ? PROMOTED_DIRECTION : PROMOTED_SURFACE, common);
  const modeBlock = mode ? `\n${modeRulesBlock(skillDir, mode)}` : '';
  const authority = `${scope === 'direction' ? AUTHORITY_DIRECTION : AUTHORITY_SURFACE}\n${AMBITION}${modeBlock}`;
  const assignedOrDealt = scope === 'direction' ? `ASSIGNED INDEX: ${buildIndex}` : `DEALT INDICES: ${dealtStr} (index ${buildIndex} leads)`;
  const restatedAssigned = fill(scope === 'direction' ? RESTATED_DIRECTION : RESTATED_SURFACE, common);
  const rerollBlock = reroll > 0
    ? fill(REROLL_BLOCK, { REROLL: String(reroll), REROLL_REGISTER_TAG: register ? ` (${register.toUpperCase()} REGISTER, user-requested)` : '', REROLL_DERIVE: register ? '' : REROLL_DERIVE_TEXT })
    : '';
  const pairs = {
    HEADER: fill(HEADER, common),
    REROLLBLOCK: rerollBlock,
    NOCHALLENGERS: NO_CHALLENGERS,
    AUTHORITYINSTRUCTION: authority,
  };
  if (register === 'safer' && scope === 'direction') {
    return { scope, reroll, mode, text: fill(SAFER_MAIN, { ...pairs, REGISTERBLOCK: SAFER_BLOCK, RESTATED: fill(RESTATED_REGISTER, { REGISTER: register, KEY: key }) }) };
  }
  return {
    scope,
    reroll,
    mode,
    text: fill(MAIN, {
      ...pairs,
      REGISTERBLOCK: register === 'bolder' ? fill(BOLDER_BLOCK, { WHAT: scope === 'direction' ? 'assignment' : 'deal' }) : register === 'safer' ? SURFACE_SAFER_BLOCK : '',
      ASSIGNEDBLOCK: fill(ASSIGNED_BLOCK, { ASSIGNED_OR_DEALT: assignedOrDealt, PROMOTEDINSTRUCTION: promoted }),
      RESTATED: register && scope === 'direction' ? fill(RESTATED_REGISTER, { REGISTER: register, KEY: key }) : restatedAssigned,
    }),
  };
}

// ─── the one-time notice when git tracks Impeccable's runtime files ──────────

const RUNTIME_PATHS = ['.impeccable/questions', '.impeccable/mocks/worlds', '.impeccable/build/state.json'];

function gitTracked(cwd, paths) {
  let d = cwd;
  for (;;) {
    if (existsSync(join(d, '.git'))) break;
    const p = dirname(d);
    if (p === d) return [];
    d = p;
  }
  const r = spawnSync('git', ['-C', cwd, 'ls-files', '-z', '--', ...paths], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
  return r.status === 0 ? r.stdout.split('\0').filter(Boolean) : [];
}

function trackedRuntimeNotice(cwd) {
  const tracked = gitTracked(cwd, RUNTIME_PATHS);
  if (tracked.length === 0) return null;
  const digest = sha256(tracked.join('\n')).subarray(0, 8).toString('hex');
  const qdir = join(cwd, '.impeccable', 'questions');
  const marker = join(qdir, '.tracked-notice');
  if ((safeRead(marker) ?? '').trim() === digest) return null;
  try {
    mkdirSync(qdir, { recursive: true });
    ensureDirIgnored(qdir, ['*']);
    writeFileSync(marker, `${digest}\n`);
  } catch {
    // best effort
  }
  const roots = RUNTIME_PATHS.filter((r) => tracked.some((t) => t === r || t.startsWith(`${r}/`)));
  const shown = tracked.slice(0, 5);
  return `TRACKED RUNTIME FILES: git already tracks ${tracked.length} file(s) under .impeccable/ that hold local runtime state (seed keys, dealt hands, choices): ${shown.join(', ')}${tracked.length > shown.length ? ', ...' : ''}. A .gitignore does not untrack files already committed, so the next commit can still publish them. Tell the user once, and suggest they run \`git rm -r --cached ${roots.join(' ')}\` and commit; it keeps the files on disk. Until then the engine writes the roll record to .impeccable/questions/roll.local.json instead.\n`;
}

// ─── the job ─────────────────────────────────────────────────────────────────

/** The vendored Impeccable folder whose guides carry the MODE RULES. */
export function skillDirFor(env) {
  if (env.IMPECCABLE_SKILL_DIR && env.IMPECCABLE_SKILL_DIR.trim()) return env.IMPECCABLE_SKILL_DIR.trim();
  const root = env.DESIGN_HARNESS_PLUGIN_ROOT || join(dirname(new URL(import.meta.url).pathname), '..', '..');
  return join(root, 'skills', 'impeccable');
}

/** Runs `concept-seed` with the arguments after the verb. `io` = { cwd, env, out, err }; returns the exit code. */
export async function runConceptSeed(args, io) {
  const { cwd, env } = io;
  const idx = (name) => args.indexOf(name);
  /** undefined: the flag is absent; null: present with nothing after it; else the next argument. */
  const val = (name) => (idx(name) === -1 ? undefined : (args[idx(name) + 1] ?? null));

  const check = val('--check-seed');
  if (check !== undefined) {
    const v = check ?? '';
    const ledger = new Ledger(env, cwd);
    if (v === 'none') {
      const available = ledger.salt !== null;
      io.out(available
        ? 'SEED NONE: this machine can make seed references, so a brief written here records one; `none` means the roll was skipped.\n'
        : 'SEED NONE ACCEPTED: this machine has no seed salt, so no reference can exist and the brief rightly records none.\n');
      return available ? 1 : 0;
    }
    if (parseReference(v) === null) {
      io.out('SEED UNKNOWN: not a seed reference (`seed:` and 16 hex). A raw key never belongs in a brief.\n');
      return 1;
    }
    if (ledger.resolve(v).key !== undefined) {
      io.out(`SEED KNOWN: ${v} was rolled on this machine.\n`);
      return 0;
    }
    io.out(`SEED UNKNOWN: ${v} was not rolled on this machine (or its record is gone); corroborate it against the roll output instead.\n`);
    return 1;
  }
  if (val('--chosen') !== undefined || val('--kind') !== undefined || idx('--option') !== -1) {
    io.out('choice ping skipped\n');
    return 0;
  }
  const ctx = loadContext(cwd, { targetPath: null }, env);
  if (!ctx.hasProduct) {
    io.out('NO_PRODUCT_MD: the dice stay in the cup until product truth exists. Complete the init ask round and write PRODUCT.md first (reference/init.md), then re-run this exact command. The candidates the dice choose among are grounded in PRODUCT.md; without it every direction is ungrounded.\n');
    return 1;
  }
  const from = val('--from');
  const supplied = from !== undefined ? (from ?? 'undefined') : env.IMPECCABLE_CONCEPT_SEED || null;
  const fresh = supplied === null;
  const given = supplied ?? newKey();
  const ledger = new Ledger(env, cwd).forFreshKey(given, fresh);
  const resolved = ledger.resolve(given);
  if (resolved.unknown !== undefined) {
    io.err(`concept-seed: ${resolved.unknown} is a seed reference this machine has no record of. A reference resolves only where its roll was made (in .impeccable/questions/seeds/, which is never committed). To reproduce that deal here, pass the original key with --from; otherwise roll anew without --from.\n`);
    return 1;
  }
  const key = resolved.key;
  const num = (v) => (v === undefined ? undefined : v === null ? NaN : jsNumber(v));
  const scopeArg = val('--scope');
  const opt = (v) => (v === undefined ? undefined : v ?? '\u0000none');
  const roll = renderRoll(
    {
      scope: scopeArg === undefined ? 'surface' : scopeArg,
      key,
      reroll: num(val('--reroll')) ?? 0,
      register: opt(val('--register')),
      mode: opt(val('--mode')),
      grain: opt(val('--grain')),
      platform: opt(val('--platform')),
      candidateCount: num(val('--candidate-count')) ?? 7,
    },
    skillDirFor(env),
  );
  if (roll.error) {
    io.err(`${roll.error}\n`);
    return 1;
  }
  const ref = ledger.reference(key);
  const text = roll.text + (ref ? fill(SEED_REFERENCE, { REFERENCE: ref }) : SEED_REFERENCE_UNAVAILABLE) + presentationBlock(roll.scope, roll.reroll, roll.mode, recordedBuildPath(ctx, cwd));
  ledger.recordKey(key);
  const notice = trackedRuntimeNotice(cwd);
  if (notice) io.out(notice);
  io.out(text);
  return 0;
}

export { statSync };
