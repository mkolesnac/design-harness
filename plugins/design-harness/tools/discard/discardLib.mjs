/**
 * The pure half of `discard`: its arguments, which of the tracked files go with a site or a
 * README and which stay, and the text it prints. git and the settings are `discard.mjs`'s.
 */
import { posix } from 'node:path';

const KINDS = ['site', 'readme'];

/** `{ what, folder, dryRun, json }`, or `{ error }`. */
export function parseArgs(argv) {
  const opts = { what: null, folder: null, dryRun: false, json: false };
  for (const a of argv) {
    if (a === '--dry-run') opts.dryRun = true;
    else if (a === '--json') opts.json = true;
    else if (a.startsWith('-')) return { error: `unknown option ${a}` };
    else if (!opts.what) opts.what = a;
    else if (opts.folder === null) opts.folder = posix.normalize(a).replace(/\/+$/, '') || '.';
    else return { error: `unexpected argument ${a}` };
  }
  if (!KINDS.includes(opts.what)) return { error: opts.what ? `"${opts.what}" is neither "site" nor "readme"` : 'say what goes: "site" or "readme"' };
  if (opts.folder?.startsWith('..') || opts.folder?.startsWith('/')) return { error: `${opts.folder} is not a folder of the project` };
  return opts;
}

/** Whether the project-relative `path` is `folder` or lies in it. */
export const inside = (path, folder) => folder === '.' || path === folder || path.startsWith(`${folder}/`);

/**
 * Where the site is published, on which addresses, and what git ignores there: a site made in
 * the discarded one's place is published the same way, and a key file beside it stays ignored.
 */
const HOSTING = [
  /^(netlify|fly|wrangler|railway)\.toml$/,
  /^(vercel|firebase|railway|wrangler|staticwebapp\.config)\.jsonc?$/,
  /^\.firebaserc$/,
  /^(render|app|cloudbuild|docker-compose[\w.-]*|compose)\.ya?ml$/,
  /^(amplify|azure-pipelines|bitbucket-pipelines|\.gitlab-ci)\.ya?ml$/,
  /^(Dockerfile|Caddyfile|Procfile|CNAME|_headers|_redirects)$/,
  /^(Dockerfile\.[\w.-]+|nginx[\w.-]*\.conf|\.dockerignore)$/,
  /^(google[0-9a-f]+\.html|BingSiteAuth\.xml)$/,
  /^\.(gitignore|npmrc|nvmrc|node-version|tool-versions)$/,
  /^\.env(\..+)?$/,
];

const HOSTING_FOLDERS = /(^|\/)(\.well-known|\.github|\.vercel|\.netlify|\.circleci)\//;

/** Whether this file says how or where a site is published. */
export function isHosting(path) {
  return HOSTING_FOLDERS.test(path) || HOSTING.some((re) => re.test(posix.basename(path)));
}

/**
 * What a site at the project's root is made of, by its name there. The root also holds what
 * is not the site's (a licence, the README, scripts, other code), which nothing tells apart by
 * rule: only these go, and the owner is told what stays.
 */
const ROOT_SITE = [
  /^(src|app|pages|public|static|assets|components|layouts|styles|content|partials|templates|images|img|fonts|css|js)$/,
  /^(package|package-lock|npm-shrinkwrap|components|[jt]sconfig[\w.-]*)\.json$/,
  /^(yarn\.lock|pnpm-lock\.yaml|pnpm-workspace\.yaml|bun\.lockb?|deno\.jsonc?|deno\.lock)$/,
  /^(astro|next|nuxt|svelte|vite|remix|react-router|gatsby[\w-]*|tailwind|postcss|webpack|rollup|eleventy|\.eleventy|playwright|vitest)([\w-]*)(\.config)?\.(mjs|cjs|js|ts|mts|cts)$/,
  /^[\w-]*env\.d\.ts$/,
  /\.html?$/,
  /^(robots\.txt|sitemap[\w-]*\.xml|site\.webmanifest|manifest\.json|favicon[\w.-]*|apple-touch-icon[\w.-]*)$/,
];

/**
  * Which tracked files a discarded site takes with it, and which of its own, or of what
 * publishes it from the project's root, stay.
 *
 *   files         every tracked file of the project, relative to its root
 *   root          the site's folder ('.' for the project's root)
 *   records       the site's own records, files and folders
 *   othersRecords the records of the project's other surfaces: never taken
 */
export function siteFiles({ files, root, records = [], othersRecords = [] }) {
  const goes = [];
  const stays = [];
  for (const f of files) {
    const record = records.some((r) => inside(f, r));
        if (!record && !inside(f, root)) {
      if (isPublishing(f)) stays.push(f);
      continue;
    }
    const kept =
      othersRecords.some((r) => inside(f, r)) ||
      (!record && isHosting(f)) ||
      (!record && root === '.' && !ROOT_SITE.some((re) => re.test(f.split('/')[0])));
    (kept ? stays : goes).push(f);
  }
  return { goes, stays };
}

/** Whether the file, outside the site's folder, may publish it from the project's root. */
const isPublishing = (path) => path.startsWith('.github/workflows/') || (!path.includes('/') && isHosting(path) && !/^\.(gitignore|npmrc|env)/.test(path));

/**
 * The shortest paths that hold every file of `goes` and no file that stays outside the site's
 * folder: what a `git checkout <commit> --` names to bring the discarded one back.
 */
export function wayBack({ goes, folder, records = [] }) {
  const roots = goes.map((f) => {
    if (folder !== '.' && inside(f, folder)) return folder;
    return records.find((r) => inside(f, r)) ?? (folder === '.' ? f.split('/')[0] : f);
  });
  return [...new Set(roots)].sort();
}

const quoted = (path) => (/^[\w./@+-]+$/.test(path) ? path : `'${path.replaceAll("'", "'\\''")}'`);

/** Why the site cannot be told apart from what shares its folder, or null. */
export function sharedWith({ files, root, name, surfaces }) {
  const at = root === '.' ? "the project's root" : root;
  const other = Object.entries(surfaces).find(([n, s]) => n !== name && s.kind !== 'readme' && inside(s.root, root));
  if (other) return `the website and ${other[0]} share a folder: ${other[1].root === root ? `both are in ${at}` : `${other[1].root} is in ${at}, the website's`}`;
  const pkg = files.find((f) => inside(f, root) && posix.basename(f) === 'package.json' && posix.dirname(f) !== root);
  return pkg ? `the website's folder (${at}) holds another package, ${posix.dirname(pkg)}` : null;
}

/** The repository's own pictures a Markdown text shows, relative to the project's root. */
export function shownPictures(markdown, folder = '.') {
  const targets = [
    ...[...markdown.matchAll(/!\[[^\]]*\]\(\s*<?([^)\s>]+)/g)].map((m) => m[1]),
    ...[...markdown.matchAll(/<(?:img|source|video)\b[^>]*?\b(?:src|srcset)\s*=\s*["']([^"'\s,]+)/gi)].map((m) => m[1]),
    ...[...markdown.matchAll(/^\s*\[[^\]]+\]:\s*<?(\S+\.(?:png|jpe?g|gif|svg|webp|avif|mp4|webm))/gim)].map((m) => m[1]),
  ];
  const out = new Set();
  for (const t of targets) {
    if (/^([a-z][a-z0-9+.-]*:|\/\/|#)/i.test(t)) continue;
    const clean = decodeURI(t.replace(/[?#].*$/, ''));
    const path = clean.startsWith('/') ? clean.slice(1) : posix.normalize(posix.join(folder, clean));
    if (!path.startsWith('..')) out.add(path);
  }
  return [...out];
}

/** The files counted by the folder they are in, two levels deep, for a person to read. */
export function byFolder(files) {
  const counts = new Map();
  for (const f of files) {
    const parts = f.split('/');
    const key = parts.length === 1 ? f : `${parts.slice(0, Math.min(2, parts.length - 1)).join('/')}/`;
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  return [...counts].map(([k, n]) => (k.endsWith('/') ? `${k} (${n} file${n === 1 ? '' : 's'})` : k));
}

/** The report as text: what goes, page by page and folder by folder, what stays, and the way back. */
export function formatDiscard(r) {
  const lines = [`${r.what === 'site' ? 'website' : 'README'}: ${r.folder}`];
  if (r.refused) return [...lines, `refused: ${r.refused}`, ...(r.uncommitted ?? []).map((f) => `- ${f}`)].join('\n');
  if (r.pages.length) lines.push(`pages (${r.pages.length}):`, ...r.pages.map((p) => `- ${p}`));
  lines.push(`${r.commit ? 'gone' : 'goes'} (${r.goes.length} files):`, ...byFolder(r.goes).map((f) => `- ${f}`));
  if (r.stays.length) lines.push(`stays (${r.stays.length} files):`, ...byFolder(r.stays).map((f) => `- ${f}`));
    if (r.commit) lines.push(`commit: ${r.commit}`, `to get it back: ${r.back}`);
  return lines.join('\n');
}

/** The command that brings back what was discarded, as it stood at the commit `before`. */
export const backCommand = (before, paths) => `git checkout ${before} -- ${paths.map(quoted).join(' ')}`;
