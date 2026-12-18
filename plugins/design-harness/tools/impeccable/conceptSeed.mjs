/**
 * `design-harness impeccable concept-seed --scope surface --mode persuade|operate|read|experience
 *   [--from <key or seed reference>] [--reroll <n>] [--register safer|bolder] [--candidate-count 5-7]`
 *
 * The deal (`docs/engine/directions.md` → „The deal"): dice that decide which three of
 * the agent's own candidate structures for a page or screen reach the owner, so a run
 * does not always draw its favourite. It deals structures inside a settled look only:
 * `--scope direction` is refused. It prints the surface's own principles (SURFACE
 * RULES) from the plugin's file for the mode: `docs/ui/operate.md`,
 * `docs/site/persuade.md` (experience too) or `docs/readme/read.md`. The deal is
 * reproducible from its key (`--from`), and a seed reference (`seed:` and 16 hex)
 * stands for the key on the machine that dealt it, through the same ledger and salt
 * Impeccable used (`.impeccable/questions/seeds/`, `~/.impeccable/seed-salt`), so a
 * reference made before this command was the plugin's still resolves.
 *
 * Derived from Impeccable 0.1.18 (github.com/pbakaus/impeccable, Apache-2.0):
 * crates/context/src/concept_seed.rs and crates/common/src/seed.rs. The dice, the
 * keys, the salts, the seed references and the ledger are the engine's; the printed
 * text is the plugin's own. Changed from the engine: no direction scope, no
 * challengers, no pick or canon card, no decision page, no build path, no telemetry;
 * the safer and bolder registers steer the agent's own list.
 */
import { spawnSync } from 'node:child_process';
import { createHash, randomBytes } from 'node:crypto';
import { existsSync, mkdirSync, readdirSync, readFileSync, renameSync, rmSync, statSync, writeFileSync, openSync, closeSync, writeSync } from 'node:fs';
import { join, dirname, basename } from 'node:path';

import { homedir, loadContext, safeRead } from './project.mjs';

export const SEED_MODES = ['persuade', 'operate', 'read', 'experience'];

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

// ─── the texts (the plugin's own) ────────────────────────────────────────────

const fill = (tpl, pairs) => Object.entries(pairs).reduce((s, [k, v]) => s.split(`@@${k}@@`).join(v), tpl);

const HEADER = 'DEAL (key: @@KEY@@; mode: @@MODE@@; rerun with --scope surface --mode @@MODE@@ --from @@KEY@@@@REROLL_FLAG@@@@REGISTER_FLAG@@ --candidate-count @@CANDIDATECOUNT@@ to reproduce this deal)';

const REROLL_BLOCK = 'RE-ROLL ROUND @@REROLL@@@@REGISTER_TAG@@: every structure shown in an earlier round is out and does not return reworded.@@DERIVE@@\n';
const REROLL_DERIVE = ' Derive new candidates from angles not yet tried before ranking them.';

const SAFER_BLOCK = "SAFER (the owner's request): this round's candidates come from the familiar end of your list: the plainest structures that carry the task, each with an honest risk line. Rank them; the deal below applies to that list.\n";
const BOLDER_BLOCK = "BOLDER (the owner's request): this round's candidates come from the least conventional end of your list, each committed all the way. Rank them; the deal below applies to that list.\n";

const DEALT = "DEALT INDICES: @@DEALT_INDICES@@ (index @@LEAD@@ leads)\n  Order your own @@CANDIDATECOUNT@@ candidate structures for this page or screen by how well each carries its task, 1 being your favourite, and draw the three dealt here, index @@LEAD@@ first; where the surface's procedure puts a direction of its own in a dealt structure's place, it takes that place and never the lead's. The deal decides which structures reach the owner, so a run does not simply draw its favourite, and the owner still chooses; your ranked list stays yours. Deal again on your own only when every dealt structure fails the audience or the product on named facts; taste is never grounds. No label the owner sees carries the deal's indices, key or reference.";

const AUTHORITY = "PRODUCT.md and DESIGN.md bind every candidate: the deal deals structures, never a new palette, type, material or unfamiliar control (a new palette or type comes only where the surface's procedure opens one).\nA decision the owner or the brief pinned beats the deal, always.";

const RULES_BLOCK = "SURFACE RULES (@@MODE@@, from @@PATH@@). They govern this surface's candidates and every mock or picture drawn of them.\nDIRECTIONS\n@@DIRECTIONS@@\nDRAWING\n@@DRAWING@@";
const RULES_UNAVAILABLE = 'SURFACE RULES unavailable: read @@PATH@@ before writing candidates or drawing them.';

const RESTATED = 'DEALT INDICES (restated for a reader whose output came back cut): @@DEALT_INDICES@@; index @@LEAD@@ leads; seed key @@KEY@@.';

const SEED_REFERENCE = 'SEED REFERENCE: @@REFERENCE@@. Return it with the cards, never the key; on this machine --from accepts it in place of the key.\n';
const SEED_REFERENCE_UNAVAILABLE = 'SEED REFERENCE: unavailable on this machine (no seed salt could be kept in ~/.impeccable/ or .impeccable/questions/). Return `seed: none (unavailable)` with the cards, never the key.\n';

const NO_PRODUCT = "NO_PRODUCT_MD: the deal needs the surface's PRODUCT.md, which grounds every candidate: run it from the surface's root (`surfaces.<s>.root`), where the surface's setup wrote PRODUCT.md.\n";

/** The plugin doc that carries a mode's rules: experience shares persuade's. */
export const rulesFile = (mode) => (mode === 'operate' ? 'docs/ui/operate.md' : mode === 'read' ? 'docs/readme/read.md' : 'docs/site/persuade.md');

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

/** The SURFACE RULES block for a mode, read from the plugin's doc, or the one-line fallback. */
export function rulesBlock(pluginRoot, mode) {
  const path = join(pluginRoot, rulesFile(mode));
  const text = safeRead(path);
  const directions = text === null ? null : extractSection(text, 'Directions');
  const drawing = text === null ? null : extractSection(text, 'Drawing');
  if (directions !== null && drawing !== null) return fill(RULES_BLOCK, { MODE: mode, PATH: path, DIRECTIONS: directions, DRAWING: drawing });
  return fill(RULES_UNAVAILABLE, { PATH: path });
}

/** The die for a scope, salt and key: a number in [0, 1]. */
export const unit = (scope, salt, key) => sha256(`${scope}:${salt}:${key}`).readUInt32BE(0) / 4294967295;

/** The deal: { buildIndex, dealt } for a key, re-roll round and candidate count; the engine's surface dice. */
export function deal(key, reroll, candidateCount) {
  const scope = 'surface';
  const indexSalt = reroll === 0 ? 'index' : `index:reroll-${reroll}`;
  const buildIndex = 3 + Math.floor(unit(scope, indexSalt, key) * (candidateCount - 2));
  const dealt = [buildIndex];
  const want = Math.min(3, candidateCount);
  for (let draw = 0; dealt.length < want; draw++) {
    const idx = 1 + Math.floor(unit(scope, `${indexSalt}:deal-${draw}`, key) * candidateCount);
    if (!dealt.includes(idx)) dealt.push(idx);
    if (draw > 64) for (let f = 1; dealt.length < want; f++) if (!dealt.includes(f)) dealt.push(f);
  }
  return { buildIndex, dealt };
}

/** JS `Number(s)`, the engine's reading of a numeric flag. */
const jsNumber = (s) => Number(s);

/** The deal's text, or { error }. */
export function renderDeal(a, pluginRoot) {
  if (a.scope === 'direction') return { error: 'concept-seed: --scope direction is not dealt: the plugin deals structures inside a settled look only (docs/engine/directions.md)' };
  if (a.scope !== 'surface') return { error: 'concept-seed: --scope must be surface' };
  if (!(Number.isFinite(a.reroll) && Number.isInteger(a.reroll)) || a.reroll < 0) return { error: 'concept-seed: --reroll must be a non-negative integer' };
  const reroll = a.reroll;
  let register = null;
  if (a.register !== undefined) {
    if (a.register === 'safer' || a.register === 'bolder') register = a.register;
    else return { error: 'concept-seed: --register must be safer or bolder' };
  }
  if (register && reroll < 1) return { error: 'concept-seed: --register steers a re-roll round; pass --reroll <n> with it' };
  if (!SEED_MODES.includes(a.mode)) return { error: 'concept-seed: --mode must be persuade, operate, read, or experience' };
  const mode = a.mode;
  if (!(Number.isFinite(a.candidateCount) && Number.isInteger(a.candidateCount)) || a.candidateCount < 5 || a.candidateCount > 7) {
    return { error: 'concept-seed: --candidate-count must be an integer from 5 to 7' };
  }
  const key = a.key;
  const { buildIndex, dealt } = deal(key, reroll, a.candidateCount);
  const common = {
    KEY: key,
    MODE: mode,
    REROLL_FLAG: reroll > 0 ? ` --reroll ${reroll}` : '',
    REGISTER_FLAG: register ? ` --register ${register}` : '',
    CANDIDATECOUNT: String(a.candidateCount),
    LEAD: String(buildIndex),
    DEALT_INDICES: dealt.join(', '),
  };
  const rerollBlock = reroll > 0
    ? fill(REROLL_BLOCK, { REROLL: String(reroll), REGISTER_TAG: register ? ` (${register.toUpperCase()}, the owner's request)` : '', DERIVE: register ? '' : REROLL_DERIVE })
    : '';
  const registerBlock = register === 'safer' ? SAFER_BLOCK : register === 'bolder' ? BOLDER_BLOCK : '';
  const text = [
    fill(HEADER, common),
    `${rerollBlock}${registerBlock}${fill(DEALT, common)}`,
    AUTHORITY,
    rulesBlock(pluginRoot, mode),
    fill(RESTATED, common),
  ].join('\n');
  return { reroll, mode, text: `${text}\n` };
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
  return `TRACKED RUNTIME FILES: git already tracks ${tracked.length} file(s) under .impeccable/ that hold local runtime state (seed keys, dealt hands, choices): ${shown.join(', ')}${tracked.length > shown.length ? ', ...' : ''}. A .gitignore does not untrack files already committed, so the next commit can still publish them. Tell the user once, and suggest they run \`git rm -r --cached ${roots.join(' ')}\` and commit; it keeps the files on disk.\n`;
}

// ─── the job ─────────────────────────────────────────────────────────────────

/** The plugin root, whose docs carry the SURFACE RULES. */
export function pluginRootFor(env) {
  return env.DESIGN_HARNESS_PLUGIN_ROOT || join(dirname(new URL(import.meta.url).pathname), '..', '..');
}

/** Runs `concept-seed` with the arguments after the verb. `io` = { cwd, env, out, err }; returns the exit code. */
export async function runConceptSeed(args, io) {
  const { cwd, env } = io;
  const idx = (name) => args.indexOf(name);
  /** undefined: the flag is absent; null: present with nothing after it; else the next argument. */
  const val = (name) => (idx(name) === -1 ? undefined : (args[idx(name) + 1] ?? null));

  const ctx = loadContext(cwd, { targetPath: null }, env);
  if (!ctx.hasProduct) {
    io.out(NO_PRODUCT);
    return 1;
  }
  const from = val('--from');
  const supplied = from !== undefined ? (from ?? 'undefined') : env.IMPECCABLE_CONCEPT_SEED || null;
  const fresh = supplied === null;
  const given = supplied ?? newKey();
  const ledger = new Ledger(env, cwd).forFreshKey(given, fresh);
  const resolved = ledger.resolve(given);
  if (resolved.unknown !== undefined) {
    io.err(`concept-seed: ${resolved.unknown} is a seed reference this machine has no record of. A reference resolves only where its deal was made (in .impeccable/questions/seeds/, which is never committed). To reproduce that deal here, pass the original key with --from; otherwise deal anew without --from.\n`);
    return 1;
  }
  const key = resolved.key;
  const num = (v) => (v === undefined ? undefined : v === null ? NaN : jsNumber(v));
  const opt = (v) => (v === undefined ? undefined : v ?? '\u0000none');
  const scopeArg = val('--scope');
  const result = renderDeal(
    {
      scope: scopeArg === undefined ? 'surface' : opt(scopeArg),
      key,
      reroll: num(val('--reroll')) ?? 0,
      register: opt(val('--register')),
      mode: opt(val('--mode')),
      candidateCount: num(val('--candidate-count')) ?? 7,
    },
    pluginRootFor(env),
  );
  if (result.error) {
    io.err(`${result.error}\n`);
    return 1;
  }
  const ref = ledger.reference(key);
  const text = result.text + (ref ? fill(SEED_REFERENCE, { REFERENCE: ref }) : SEED_REFERENCE_UNAVAILABLE);
  ledger.recordKey(key);
  const notice = trackedRuntimeNotice(cwd);
  if (notice) io.out(notice);
  io.out(text);
  return 0;
}

export { statSync };
