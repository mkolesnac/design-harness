/**
 * Reading a record's sections: the copy evaluator cuts the reader and the voice
 * out of a surface's PRODUCT.md, the blind readers their persona paragraph out
 * of the surface's audience record `reader.md`.
 */

/**
 * A `## heading` or `### heading` section of a markdown file, without its
 * heading line, up to the next heading of the same or a higher level. Throws
 * when it is missing: a brief without the section it names would be judged by
 * the model's own taste.
 * @param {string} markdown
 * @param {string} heading the heading line exactly, e.g. `## Users`
 */
export function markdownSection(markdown, heading) {
  const level = heading.match(/^#+/)?.[0].length ?? 2;
  const lines = markdown.split('\n');
  const start = lines.findIndex((l) => l.trim() === heading);
  if (start < 0) throw new Error(`the file has no „${heading}" section`);
  let end = lines.length;
  for (let i = start + 1; i < lines.length; i++) {
    const m = lines[i].match(/^(#+)\s/);
    if (m && m[1].length <= level) {
      end = i;
      break;
    }
  }
  return lines
    .slice(start + 1, end)
    .join('\n')
    .trim();
}
