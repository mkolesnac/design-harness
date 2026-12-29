/**
 * Astro framework preset: what a capture hides, what the text of a served page
 * leaves out, and the tag that wraps an interactive island.
 *
 * Every value is plain data (strings, arrays), so `design-harness config show`
 * can print it; a tool builds its RegExp from `pattern` and `flags`.
 */
export default {
  name: 'astro',
  /** Added to every captured page so the dev toolbar never shows in a shot. */
  devToolbarCss: 'astro-dev-toolbar{display:none!important}',
  /** Removed, in order, from a dev server's page before its text and links are read. */
  devOnlyStrips: [
    { what: 'the dev toolbar element', pattern: '<astro-dev-toolbar[\\s\\S]*?<\\/astro-dev-toolbar>', flags: 'gi' },
    { what: "Vite's client script", pattern: '<script\\b[^>]*\\bsrc\\s*=\\s*["\'][^"\']*\\/@vite\\/client[^"\']*["\'][^>]*>\\s*<\\/script>', flags: 'gi' },
    { what: 'the inline dev-toolbar script', pattern: '<script\\b[^>]*>[^<]*(?:__astro_dev_toolbar__|dev-toolbar)[\\s\\S]*?<\\/script>', flags: 'gi' },
    { what: 'the dev-toolbar script by src', pattern: '<script\\b[^>]*\\bsrc\\s*=\\s*["\'][^"\']*dev-toolbar[^"\']*["\'][^>]*>\\s*<\\/script>', flags: 'gi' },
    {
      what: "Vite's module scripts that re-inject an already inlined stylesheet",
      // `.css` followed by a quote or a query (looked ahead, not consumed, so the
      // closing quote still ends the attribute and one match never spans two scripts).
      pattern: '<script\\b[^>]*\\bsrc\\s*=\\s*["\'][^"\']*(?:\\.css(?=[?"\'])|type=style)[^"\']*["\'][^>]*>\\s*<\\/script>',
      flags: 'gi',
    },
  ],
  /** The element that wraps a hydrated component in the served HTML. */
  islandTag: 'astro-island',
};
