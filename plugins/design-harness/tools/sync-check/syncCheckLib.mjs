/**
 * Whether the README still says what the repository holds, as far as git can tell: the pure
 * half of `design-harness sync-check`.
 *
 * What a README was last checked at is the project state (`<main tree>/.design-harness/sync.json`),
 * with the branch of a sync that changed something, which may wait to be merged.
 *
 * Every git call goes through the `git` function given (arguments → output, or null
 * where git fails), so nothing here throws on a repository it cannot read.
 */
import { posix } from 'node:path';

import { DEFAULTS } from '../../lib/defaults.mjs';

export const STATE_FILE = 'sync.json';

const isDate = (s) => typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s);
const isSha = (s) => typeof s === 'string' && /^[0-9a-f]{4,40}$/.test(s);

/**
 * The branch a README is held to, released yet or not: the remote's default, else main, else master, else
 * HEAD. Of the clone's own copy and the remote's as last fetched, its own, unless that one is
 * only behind: a project that merges on its git host may not have pulled for months. A copy
 * with commits of its own stays, since a merge not pushed yet counts. Nothing is fetched.
 */
export function defaultBranch(git) {
  const named = git(['symbolic-ref', '--short', 'refs/remotes/origin/HEAD'])?.trim().replace(/^origin\//, '');
  const exists = (ref) => git(['rev-parse', '--verify', '--quiet', `${ref}^{commit}`]) !== null;
  const holds = (ref, other) => git(['merge-base', '--is-ancestor', other, ref]) !== null;
  for (const b of [named, 'main', 'master'].filter(Boolean)) {
    const [local, remote] = [`refs/heads/${b}`, `refs/remotes/origin/${b}`];
    if (exists(remote) && (!exists(local) || (holds(remote, local) && !holds(local, remote)))) return `origin/${b}`;
    if (exists(local)) return b;
  }
  return 'HEAD';
}

const clean = (p) => posix.normalize(p).replace(/\/+$/, '') || '.';
/** One README's row of the state file, or null where it holds nothing usable. */
function recordOf(state, name) {
  const r = state && typeof state === 'object' ? state[name] : null;
  if (!r || !isDate(r.date)) return null;
  return { date: r.date, sha: isSha(r.sha) ? r.sha : null, branch: typeof r.branch === 'string' && r.branch ? r.branch : null };
}

/** The README's path on `branch`, its own spelling, or null where the surface's root holds none. */
function readmePathOn(git, branch, root) {
  const dir = clean(root);
  const names = git(['ls-tree', '--name-only', branch, ...(dir === '.' ? [] : ['--', `${dir}/`])])?.split('\n') ?? [];
  return names.find((p) => posix.basename(p).toLowerCase() === DEFAULTS.readme.file.toLowerCase()) ?? null;
}

/**
 * Every README of the settings (a surface of kind `readme`), each with its `status`:
 *
 *   no-readme  the default branch holds no README
 *   waiting    a sync's branch holds its update and is not merged yet
 *   never      no sync has checked it yet in this clone
 *   changed    something in the repository changed since the last check, the README itself
 *              included, or the branch or the commit of that check is gone
 *   in-step    nothing changed since the last check
 *
 * `lost` is true where the last check's branch is gone, merged or thrown away: git cannot
 * say which.
 *
 * A README states commands, files and features from anywhere in the repository, so every
 * commit counts, but those of the sync's own branch. An update is merged once the default
 * branch holds the branch's README, now or at a commit since the check (a squash merge
 * keeps the file and none of the commits).
 */
export function checkReadmes({ surfaces, state, git }) {
  const branch = defaultBranch(git);
  const commit = git(['rev-parse', '--short', branch])?.trim() ?? null;
  return Object.entries(surfaces)
    .filter(([, s]) => s.kind === 'readme')
    .map(([readme, s]) => {
      const path = readmePathOn(git, branch, s.root);
      const base = { readme, branch, commit, path };
      if (!path) return { ...base, status: 'no-readme', last: null, commits: null, waiting: null, lost: false };
      const record = recordOf(state, readme);
      if (!record?.sha) return { ...base, status: 'never', last: null, commits: null, waiting: null, lost: false };

      const ref = record.branch ? `refs/heads/${record.branch}` : null;
      const standing = ref !== null && git(['rev-parse', '--verify', '--quiet', ref]) !== null;
      const blob = (at) => git(['rev-parse', '--verify', '--quiet', `${at}:${path}`])?.trim() ?? null;
      const updated = standing ? blob(ref) : null;
      const merged = () => updated === blob(branch) || (git(['log', '--format=', '--raw', '--no-abbrev', `${record.sha}..${branch}`, '--', path]) ?? '').includes(` ${updated} `);
      const waiting = updated !== null && !merged() ? record.branch : null;

      const n = git(['rev-list', '--count', '--no-merges', `${record.sha}..${branch}`, ...(standing ? [`^${ref}`] : [])]);
      const commits = n === null ? null : Number(n.trim());
      const lost = ref !== null && !standing;
      const status = waiting ? 'waiting' : commits === 0 && !lost ? 'in-step' : 'changed';
      return { ...base, status, last: { date: record.date, sha: record.sha }, commits, waiting, lost };
    });
}

/** The state with one surface's row replaced: what a sync records at its end. */
export function withRecord(state, name, { date, sha, branch }) {
  const kept = state && typeof state === 'object' && !Array.isArray(state) ? state : {};
  return { ...kept, [name]: { date, sha, ...(branch ? { branch } : {}) } };
}

/** One line per README, for a person or an agent. */
export function formatReadme(r) {
  const since = r.last ? ` since ${r.last.date} (${r.last.sha})` : '';
  const commits = r.commits === null ? 'changes git cannot count' : `${r.commits} commit${r.commits === 1 ? '' : 's'}`;
  const says = {
    'no-readme': `no README on ${r.branch}`,
    waiting: `an update waits on the branch ${r.waiting}, not merged into ${r.branch}; ${commits}${since}`,
    never: 'never checked against the repository in this clone',
    changed: `${commits}${since}`,
    'in-step': `nothing changed${since}`,
  };
  return `${r.readme}: ${r.status} — ${says[r.status]} [${r.branch} at ${r.commit}]`;
}

/** The arguments of the CLI: `{ surface, json, record, sha, branch }` or `{ error }`. */
export function parseArgs(argv) {
  const opts = { json: false, record: false, sha: null, branch: null };
  for (let i = 0; i < argv.length; i += 1) {
    const a = argv[i];
    if (a === '--json') opts.json = true;
    else if (a === '--record') opts.record = true;
    else if (a === '--sha' || a === '--branch') {
      const v = argv[(i += 1)];
      if (!v || v.startsWith('--')) return { error: `${a} needs a value` };
      opts[a.slice(2)] = v;
    } else return { error: `unknown argument ${a}` };
  }
  if (!opts.record && (opts.sha || opts.branch)) return { error: '--sha and --branch go with --record' };
  if (opts.record && !isSha(opts.sha)) return { error: '--record needs --sha <the commit the sync checked>' };
  return opts;
}
