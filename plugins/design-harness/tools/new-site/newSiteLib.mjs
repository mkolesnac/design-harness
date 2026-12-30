/**
 * The pure half of `design-harness new-site`: its arguments, the names a new site may take,
 * and the starter's files filled in.
 */
import { posix } from 'node:path';

/** A folder under the project's root, in characters every command that names it takes unquoted. */
const FOLDER = /^[A-Za-z0-9_][A-Za-z0-9._-]*(\/[A-Za-z0-9_][A-Za-z0-9._-]*)*$/;
const LANGUAGE = /^[a-z]{2,3}(-[A-Za-z0-9]{2,8})*$/;

/** What each command takes beside the folder. */
const OPTIONS = { name: [], start: ['--product', '--language', '--message'], serve: ['--port'] };

/** What an install or a build leaves in a site's folder, which git ignores there. */
const LEFTOVERS = ['node_modules', '.astro', 'dist'];

/** Whether a folder's entries are only what an interrupted start leaves once its files are taken back. */
export const isLeftover = (entries) => entries.every((e) => LEFTOVERS.includes(e));

/** The arguments as { command, folder, product, language, message, port }, or { error }. */
export function parseArgs(argv) {
  const [command, ...rest] = argv;
  if (!Object.hasOwn(OPTIONS, command ?? '')) return { error: command ? `unknown command "${command}"` : 'say what to do: name, start or serve' };
  const out = { command };
  for (let i = 0; i < rest.length; i += 1) {
    const arg = rest[i];
    if (OPTIONS[command].includes(arg)) {
      const value = (rest[(i += 1)] ?? '').replace(/\s+/g, ' ').trim();
      if (!value || value.startsWith('--')) return { error: `${arg} needs a value` };
      out[arg.slice(2)] = value;
    } else if (arg.startsWith('-')) return { error: `unknown option ${arg}` };
    else if (out.folder) return { error: `unexpected argument "${arg}"` };
    else out.folder = arg.replace(/^\.\//, '').replace(/\/+$/, '');
  }
  if (out.folder !== undefined && !FOLDER.test(out.folder)) return { error: `"${out.folder}" is no folder for a site: a path under the project's root, of letters, digits, ".", "_" and "-"` };
  if (command !== 'name' && !out.folder) return { error: 'name the folder of the site' };
  if (command === 'start') {
    for (const o of ['--product', '--language']) if (!out[o.slice(2)]) return { error: `${o} is missing` };
    if (!LANGUAGE.test(out.language)) return { error: `"${out.language}" is no language code, as "en" is` };
  }
  if (out.port !== undefined) {
    if (!/^\d{1,5}$/.test(out.port) || Number(out.port) < 1 || Number(out.port) > 65535) return { error: `--port must be 1 to 65535, got "${out.port}"` };
    out.port = Number(out.port);
  }
  return out;
}

/** The worktree a site is made in. */
export const worktreeName = (folder) => `create-${folder.replaceAll('/', '-')}`;

/** The first free folder: the one wanted, then site, site-2 … site-99, or null. `taken(folder)` says which are not. */
export function freeFolder(wanted, taken) {
  if (wanted && !taken(wanted)) return wanted;
  for (let n = 1; n < 100; n += 1) {
    const folder = n === 1 ? 'site' : `site-${n}`;
    if (!taken(folder)) return folder;
  }
  return null;
}

const kebab = (text) =>
  text
    .normalize('NFKD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

/** What the starter's placeholders stand for. */
export function starterValues({ folder, product, language }) {
  return {
    folder,
    language,
    productName: product,
    productNameString: JSON.stringify(product),
    packageName: [kebab(product), kebab(folder)].filter(Boolean).join('-'),
  };
}

/** A starter file's text with every {{placeholder}} filled; one nothing stands for is an error. */
export function fill(text, values) {
  return text.replace(/\{\{(\w+)\}\}/g, (whole, name) => {
    if (!Object.hasOwn(values, name)) throw new Error(`the starter names ${whole}, which nothing fills`);
    return values[name];
  });
}

/** Where a starter's file goes in the site: npm would not ship a `.gitignore`, so it is kept as `gitignore`. */
export const targetPath = (path) => (path === 'gitignore' ? '.gitignore' : posix.normalize(path));
