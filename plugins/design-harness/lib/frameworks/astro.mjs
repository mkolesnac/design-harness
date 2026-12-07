/**
 * Astro framework preset: what a capture hides, what a static copy of a served
 * page strips, the tag that wraps an interactive island, and the notes the
 * site's code rules take for this framework (`docs/site/records.md` → „The
 * code's rules"; the site's `CLAUDE.md` that `/design-harness:site-init` writes,
 * and that `PRODUCT.md` → „Design-run instructions" names, copies them).
 *
 * Every value is plain data (strings, arrays), so `design-harness config show`
 * can print it; a tool builds its RegExp from `pattern` and `flags`.
 */
export default {
  name: 'astro',
  /** Added to every captured page so the dev toolbar never shows in a shot. */
  devToolbarCss: 'astro-dev-toolbar{display:none!important}',
  /** Removed, in order, from a served page saved as a static file (dev server only). */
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
  /**
   * How the site's code rules apply in this framework, one short rule each,
   * for the implementer and the site's `CLAUDE.md` of mechanics. The palette note
   * assumes the stylesheet `/design-harness:site-init` scaffolds (Tailwind v4).
   */
  notes: [
    'A locked palette: the stylesheet\'s @theme block clears Tailwind\'s built-in palette (--color-*: initial), so only the declared colour tokens exist; an off-system colour class (bg-blue-500) emits no CSS and shows as a missing background. Colour-free layout utilities stay fine; a new colour is a token in @theme, documented in its comment.',
    'Islands carry no scoped styles: a hydrated component (served inside <astro-island>) is styled through the stylesheet\'s component classes plus colour-free layout utilities, never a <style> block of its own.',
    'A component styles its own layout in its scoped <style> block, every value read through the stylesheet\'s custom properties, and never redefines a shared class; a parent restyles a child component\'s element from its own scoped block with :global().',
    'A scratch page lives outside src/pages and is served by the dev server alone: a small integration in astro.config.mjs injects its route (injectRoute in astro:config:setup) only when command is "dev", so no build emits it; nothing links to it.',
    'The dev server of Astro 7 and later runs as a daemon: `astro dev` prints its URL and pid and returns, and the server keeps running until `astro dev stop` is run from the same site folder (`astro dev status` says whether one runs); a run that started it stops it before its tree is removed.',
  ],
};
