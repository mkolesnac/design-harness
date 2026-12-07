/**
 * The one place a browser tool gets framework-specific dev chrome from: the CSS
 * that hides a dev server's toolbar in a capture, the strips that turn a served
 * page into a static copy, and the tag that wraps an interactive island. The
 * values live in the framework preset (lib/frameworks/<name>.mjs) named by
 * `surfaces.<s>.framework`; this module turns a preset into what the tools use.
 *
 * A tool run outside a project (no settings file) gets the `none` preset: nothing
 * hidden, nothing stripped, no island tag.
 */
import nonePreset from '../frameworks/none.mjs';

/**
 * What a tool needs from a framework preset:
 *   name       the preset's name
 *   hideCss    CSS added to every captured page ('' when the framework adds no chrome)
 *   strips     [{ what, re }] removed in order from a served page saved as a static file
 *   strip(html) the page with every strip applied
 *   islandTag  the element that wraps a hydrated component, or null
 */
export function devStripOf(preset = nonePreset) {
  const p = preset || nonePreset;
  const strips = (p.devOnlyStrips || []).map((s) => ({ what: s.what, re: new RegExp(s.pattern, s.flags) }));
  return {
    name: p.name,
    hideCss: p.devToolbarCss || '',
    strips,
    strip(html) {
      return strips.reduce((text, s) => text.replace(new RegExp(s.re.source, s.re.flags), ''), String(html));
    },
    islandTag: p.islandTag || null,
  };
}

/** The dev strip of a resolved surface (`config.surfaces.<s>`), or of `none` without one. */
export function devStripForSurface(surface) {
  return devStripOf(surface?.frameworkPreset ?? nonePreset);
}

/**
 * The Playwright line that adds the dev strip's CSS to a freshly loaded page,
 * or nothing when the framework hides nothing.
 */
export function hideCssLines(hideCss, indent, pageVar = 'page') {
  return hideCss ? [`${indent}await ${pageVar}.addStyleTag({ content: ${JSON.stringify(hideCss)} });`] : [];
}
