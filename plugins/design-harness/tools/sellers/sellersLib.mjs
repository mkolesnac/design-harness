/**
 * The pure half of `sellers.mjs`: its command line, what a folder must hold to be saved, and the
 * line a kept seller is listed by. Tested by `sellers.test.mjs`.
 */

/** What a seller's folder says of it: what it sells, then how its homepage is put together. */
export const NOTES = 'notes.md';

const IMAGE_RE = /\.(png|jpe?g|webp)$/i;
/** A folder named for a site: a host, and nothing that leads out of the folder. */
const SITE_RE = /^[a-z0-9-]+(\.[a-z0-9-]+)+$/;

export function parseSellersArgs(argv) {
  const [command, dir, ...rest] = argv;
  if (command !== 'list' && command !== 'save') return { error: 'the first argument is list or save' };
  if (command === 'save' && !dir) return { error: 'save takes the folder that holds one folder per seller' };
  const extra = command === 'list' ? dir : rest[0];
  if (extra) return { error: `unexpected argument ${extra}` };
  return { command, dir: dir ?? null };
}

/** What a seller's folder lacks to be of use to a later run, from its files; null where nothing. */
export function lacks(site, files) {
  if (!SITE_RE.test(site)) return "its folder is not named for a site's host";
  if (!files.some((f) => IMAGE_RE.test(f))) return 'it holds no picture';
  if (!files.includes(NOTES)) return `it holds no ${NOTES}`;
  return null;
}

/** The first line of a seller's notes that says something, its heading marks taken off. */
export function whatItSells(notes) {
  return notes.split('\n').map((l) => l.replace(/^[#\s-]+/, '').trim()).find(Boolean) ?? '';
}
