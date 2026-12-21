/**
 * Whether each marketing site still says what the app does, and the README what the
 * repository holds, as far as git and the records can tell: the pure half of
 * `design-harness sync-check`.
 *
 * What a site was last checked is read from two places, the newer one counting:
 *
 *   - the product facts on the project's default branch: the line a sync writes for
 *     its site (`DEFAULTS.facts.sitePattern`), which arrives there when the sync's
 *     branch is merged (the sync merges it when it reports, unless under `auto` or the
 *     merge did not go through); where no sync has run yet, the facts' own stamp;
 *   - the project state (`<main tree>/.design-harness/sync.json`), which records a
 *     sync that found nothing to change (so there is no branch to merge) and the
 *     branch of one that changed something, which may wait to be merged.
 *
 * A README has no such line: what it was last checked at is the project state alone.
 *
 * Every git call goes through the `git` function given (arguments → output, or null
 * where git fails), so nothing here throws on a repository it cannot read.
 */
import { join, posix } from 'node:path';

import { DEFAULTS } from '../../lib/defaults.mjs';

export const STATE_FILE = 'sync.json';
export const FACTS_FILE = 'product-facts.md';

const DAY = 24 * 60 * 60 * 1000;
const isDate = (s) => typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s);
const isSha = (s) => typeof s === 'string' && /^[0-9a-f]{4,40}$/.test(s);

/** Whole days from one `YYYY-MM-DD` to another. */
export function daysBetween(from, to) {
  return Math.round((Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) / DAY);
}

/** The facts' stamp, the line of one site, and whether the product is not open to visitors yet. */
export function readFacts(text, site) {
  const stamp = new RegExp(DEFAULTS.facts.stampPattern).exec(text)?.groups;
  let line = null;
  for (const m of text.matchAll(new RegExp(DEFAULTS.facts.sitePattern, 'g'))) if (m.groups.site === site) line = m.groups;
  const pick = (g) => (g ? { date: g.date, sha: g.sha ?? null } : null);
  // „being built" and „an idea" are the lines setup wrote before it asked what a visitor can do today.
  return { stamp: pick(stamp), checked: pick(line), planned: /^\W*Stage:\s*(early access|waitlist|being built|an idea)\b/m.test(text) };
}

/**
 * The branch a site and a README are held to, released yet or not: the remote's default, else main, else master, else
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
const inside = (p, root) => root === '.' || p === root || p.startsWith(`${root}/`);

/**
 * The pathspec of the app's code: every `ui` surface's root, without the sites and the
 * product facts that lie inside one, and without each root's CLAUDE.md, whose everyday
 * section the plugin's runs write (a sync's own merge is no change of the app). Null
 * where the project has no `ui` surface.
 */
export function appPathspec(surfaces, factsPath) {
  const roots = Object.values(surfaces).filter((s) => s.kind === 'ui').map((s) => clean(s.root));
  if (roots.length === 0) return null;
  const sites = Object.values(surfaces).filter((s) => s.kind === 'site').map((s) => clean(s.root));
  const out = [...sites, clean(factsPath), ...roots.map((r) => posix.join(r, 'CLAUDE.md'))].filter((p) => !roots.includes(p) && roots.some((r) => inside(p, r)));
  return [...new Set(roots), ...new Set(out.map((p) => `:(exclude)${p}`))];
}

/** Where a site's product facts are, relative to the project root. */
export function factsPathOf(surface) {
  return clean(surface.recordPaths?.facts ?? join(surface.records, FACTS_FILE));
}

/** One site's row of the state file, or null where it holds nothing usable. */
function recordOf(state, site) {
  const r = state && typeof state === 'object' ? state[site] : null;
  if (!r || !isDate(r.date)) return null;
  return { date: r.date, sha: isSha(r.sha) ? r.sha : null, branch: typeof r.branch === 'string' && r.branch ? r.branch : null };
}

/**
 * Every site of the settings, each with what was last checked and its `status`:
 *
 *   no-facts  its product facts are not on the default branch
 *   waiting   a sync's branch holds its update and is not merged yet
 *   never     no sync has checked this site yet
 *   changed   the app's code changed since the last check, or the commit checked is gone
 *   facts     the product facts were brought up to date after the site was last checked
 *   aged      no app code in this repository, and the last check is past its age
 *   behind    nothing changed since the last check, but the tree this runs in lacks the
 *             product facts the default branch holds: a run there would read older ones
 *   in-step   nothing changed since the last check
 *
 * `commits` counts the commits to the app since `last` (null where git cannot say). Of a
 * `waiting` site, `last` is what its waiting update checked. `from` is what the default
 * branch's own pages were last checked against, where a new sync starts reading: the
 * same as `last`, but for a waiting update, whose changes are not on that branch.
 */
export function checkSites({ surfaces, state, git, today }) {
  const branch = defaultBranch(git);
  const commit = git(['rev-parse', '--short', branch])?.trim() ?? null;
  return Object.entries(surfaces)
    .filter(([, s]) => s.kind === 'site')
    .map(([site, s]) => {
      const factsPath = factsPathOf(s);
      const base = { site, branch, commit, factsPath };
      const text = git(['show', `${branch}:${factsPath}`]);
      if (text === null) return { ...base, status: 'no-facts' };

      const { stamp, checked, planned } = readFacts(text, site);
      const record = recordOf(state, site);
      const merged = record?.branch && checked && checked.date >= record.date;
      const waiting = record?.branch && !merged && git(['rev-parse', '--verify', '--quiet', `refs/heads/${record.branch}`]) !== null ? record.branch : null;
      const unchanged = record && !record.branch ? record : null;
      const done = [checked, unchanged].filter(Boolean).sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
      // Of two checks made on one day, the one that found nothing to change came after the merge.
      const synced = done.length === 2 && done[0].date === done[1].date ? unchanged : (done[0] ?? null);
      const from = synced ?? stamp;
      const last = waiting ? record : from;

      const spec = appPathspec(surfaces, factsPath);
      let commits = null;
      if (spec && last?.sha) {
        const n = git(['rev-list', '--count', '--no-merges', `${last.sha}..${branch}`, '--', ...spec]);
        commits = n === null ? null : Number(n.trim());
      }
      const lacksFacts = () => Number(git(['rev-list', '--count', `HEAD..${branch}`, '--', factsPath]) ?? 0) > 0 && git(['show', `HEAD:${factsPath}`]) !== text;
      const ageDays = last ? daysBetween(last.date, today) : null;
      const newerFacts = synced && stamp && (stamp.date > synced.date || (stamp.date === synced.date && stamp.sha && synced.sha && stamp.sha !== synced.sha));

      let status = 'in-step';
      if (waiting) status = 'waiting';
      else if (!synced) status = 'never';
      else if (spec && commits !== 0) status = 'changed';
      else if (newerFacts) status = 'facts';
      else if (!spec && ageDays > DEFAULTS.facts.maxAgeDays) status = 'aged';
      else if (lacksFacts()) status = 'behind';
      return { ...base, status, app: spec !== null, appRoots: spec, last: last && { date: last.date, sha: last.sha }, from: from && { date: from.date, sha: from.sha }, commits, ageDays, planned, waiting };
    });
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
export function withRecord(state, site, { date, sha, branch }) {
  const kept = state && typeof state === 'object' && !Array.isArray(state) ? state : {};
  return { ...kept, [site]: { date, sha, ...(branch ? { branch } : {}) } };
}

const commitsText = (n) => (n === null ? 'changes git cannot count' : `${n} commit${n === 1 ? '' : 's'} to the app`);

/** One line per site, for a person or an agent. */
export function formatSite(r) {
  const since = r.last ? ` since ${r.last.date}${r.last.sha ? ` (${r.last.sha})` : ''}` : '';
  const says = {
    'no-facts': `no product facts at ${r.factsPath} on ${r.branch}`,
    waiting: `an update waits on the branch ${r.waiting}, not merged into ${r.branch}; ${r.app ? `${commitsText(r.commits)}${since}` : 'no app code in this repository'}`,
    never: `never synced; ${r.app ? `${commitsText(r.commits)}${since}` : 'no app code in this repository'}`,
    changed: `${commitsText(r.commits)}${since}`,
    facts: `the product facts changed after the site was last checked${since}`,
    aged: `no app code in this repository; last checked ${r.ageDays} days ago`,
    behind: `nothing changed${since}, but the tree here lacks the product facts of ${r.branch}: bring ${r.branch} into it`,
    'in-step': `nothing changed${since}`,
  };
  return `${r.site}: ${r.status} — ${says[r.status]} [${r.branch} at ${r.commit}]${r.planned ? ' (the product is not open yet)' : ''}`;
}

/** One line per README, as `formatSite`. */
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
