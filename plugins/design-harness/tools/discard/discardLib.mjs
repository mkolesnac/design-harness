/**
 * The pure half of `discard`: its arguments, the pictures a README shows, the way back and the
 * text it prints. git and the settings are `discard.mjs`'s.
 */
import { posix } from 'node:path';

/** `{ dryRun, json }`, or `{ error }`. */
export function parseArgs(argv) {
  const opts = { dryRun: false, json: false };
  let what = null;
  for (const a of argv) {
    if (a === '--dry-run') opts.dryRun = true;
    else if (a === '--json') opts.json = true;
    else if (a.startsWith('-')) return { error: `unknown option ${a}` };
    else if (what === null) what = a;
    else return { error: `unexpected argument ${a}` };
  }
  if (what !== 'readme') return { error: what ? `"${what}" is not "readme"` : 'say what goes: "readme"' };
  return opts;
}

/** Whether the project-relative `path` is `folder` or lies in it. */
export const inside = (path, folder) => folder === '.' || path === folder || path.startsWith(`${folder}/`);

/** What a `git checkout <commit> --` names to bring the discarded one back: each file, a record's folder once. */
export function wayBack({ goes, records = [] }) {
  return [...new Set(goes.map((f) => records.find((r) => inside(f, r)) ?? f))].sort();
}

const quoted = (path) => (/^[\w./@+-]+$/.test(path) ? path : `'${path.replaceAll("'", "'\\''")}'`);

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
  const lines = [`README: ${r.folder}`];
  if (r.refused) return [...lines, `refused: ${r.refused}`, ...(r.uncommitted ?? []).map((f) => `- ${f}`)].join('\n');
  lines.push(`${r.commit ? 'gone' : 'goes'} (${r.goes.length} files):`, ...byFolder(r.goes).map((f) => `- ${f}`));
  if (r.stays.length) lines.push(`stays (${r.stays.length} files):`, ...byFolder(r.stays).map((f) => `- ${f}`));
  if (r.commit) lines.push(`commit: ${r.commit}`, `to get it back: ${r.back}`);
  return lines.join('\n');
}

/** The command that brings back what was discarded, as it stood at the commit `before`. */
export const backCommand = (before, paths) => `git checkout ${before} -- ${paths.map(quoted).join(' ')}`;
