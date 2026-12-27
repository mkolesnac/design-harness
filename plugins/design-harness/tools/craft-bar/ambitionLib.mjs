/**
 * The pure half of `craft-bar ambition`: reads the notes on each craft-bar site and puts them
 * together as the craft bar's ambition (`docs/site/readings.md` → „The craft bar's ambition").
 * Tested by `craft-bar.test.mjs`.
 *
 * Notes on a site are one Markdown file. Its head gives numbers, its sections one paragraph each:
 *
 *   ---
 *   taken: 2026-12-27      the day the site was looked at
 *   colour: 4              how strong its colour is, 1 (next to none) to 10 (saturated fields nearly everywhere)
 *   headline: 82           its usual size of each level, in px in a window 1366 px wide
 *   section: 48
 *   card: 32
 *   body: 20
 *   ---
 *   ## What the hero leads with
 *   …                      and so on through `TOPICS`, then `AMOUNTS`
 *
 * They say how much a site carries and how well it is made. They name no site, no colour, no
 * typeface and no move the site is known by: whoever thinks of a new page reads them before it has
 * a look, and is not to know what any site looks like.
 */

/** The file a site's notes stand in, in its capture folder. */
export const NOTES_FILE = 'ambition.md';

export const TOPICS = ['What the hero leads with', 'Colour', 'Grounds', 'Depth', 'Pictures', 'How the pictures stand', 'Motion', 'Type'];
/** The section that says it all again in amounts alone; the ambition takes the quietest site's. */
export const AMOUNTS = 'Amounts';
export const LEVELS = { headline: 'Headline', section: 'Section heading', card: 'Card title', body: 'Body' };

/** `{ taken, colour, sizes, sections }`, or `{ error }` that says what is missing. */
export function parseNotes(text) {
  const m = text.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  if (!m) return { error: 'have no head between two lines of ---' };
  const head = Object.fromEntries(m[1].split('\n').map((l) => l.split(':').map((x) => x.trim())));
  const missing = ['taken', 'colour', ...Object.keys(LEVELS)].filter((k) => !head[k]);
  if (missing.length) return { error: `lack ${missing.join(', ')} in their head` };
  const numbers = Object.fromEntries(['colour', ...Object.keys(LEVELS)].map((k) => [k, Number(head[k])]));
  const wrong = Object.keys(numbers).filter((k) => !(numbers[k] > 0));
  if (wrong.length) return { error: `give no number for ${wrong.join(', ')}` };
  if (numbers.colour > 10) return { error: 'give a colour over 10' };
  const sections = {};
  for (const part of m[2].split(/^## /m).slice(1)) {
    const [name, ...rest] = part.split('\n');
    sections[name.trim()] = rest.join(' ').replace(/\s+/g, ' ').trim();
  }
  const lacks = [...TOPICS, AMOUNTS].filter((t) => !sections[t]);
  if (lacks.length) return { error: `lack „${lacks.join('", „')}"` };
  const { colour, ...sizes } = numbers;
  return { taken: head.taken, colour, sizes, sections };
}

const range = (values, format = String) => {
  const low = format(Math.min(...values));
  const high = format(Math.max(...values));
  return low === high ? low : `${low}–${high}`;
};

/** Each topic starts at another site, so that no site can be put together again from its places. */
const turned = (list, by) => list.map((_, i) => list[(i + by) % list.length]);

/** The ambition's text, from the notes on each site. */
export function composeAmbition(notes) {
  const step = (a, b) => range(notes.map((n) => n.sizes[a] / n.sizes[b]), (v) => v.toFixed(2));
  const quietest = notes.reduce((q, n) => (n.colour < q.colour ? n : q));
  return `${[
    "# The craft bar's ambition",
    `How far the craft bar goes: ${notes.length === 1 ? 'one site' : `${notes.length} sites`}, each looked at whole. A bullet is one site, and the order of the sites changes from topic to topic. Read them together, for how much such sites carry and how well it is made, never for what to take. Sizes are in a window 1366 px wide.`,
    ...TOPICS.map((t, i) => [`## ${t}`, turned(notes, i).map((n) => `- ${n.sections[t]}`).join('\n')].join('\n\n')),
    [
      '## The sizes, across the sites',
      [
        ...Object.entries(LEVELS).map(([k, name]) => `- ${name}: ${range(notes.map((n) => n.sizes[k]))} px`),
        `- Steps: headline to section heading ${step('headline', 'section')}; section heading to card title ${step('section', 'card')}; card title to body ${step('card', 'body')}`,
      ].join('\n'),
    ].join('\n\n'),
    `## The quietest site, in amounts\n\n${quietest.sections[AMOUNTS]}`,
  ].join('\n\n')}\n`;
}
