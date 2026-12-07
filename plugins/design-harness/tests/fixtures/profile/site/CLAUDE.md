# The marketing site

An Astro site. Pages live in `src/pages/`, each built on the shared layout
`src/layouts/Base.astro` (the header and the footer every page shares).

## How it loads, builds and is served

- **Installed** with `npm --prefix site ci` from the project root — once in the main
  tree, and once in every new worktree before its dev server starts (a worktree holds
  none of the ignored `node_modules/`).
- **Served** by `npm --prefix site run dev -- --port <port>`; built by
  `npm --prefix site run build`, checked by `npm --prefix site run check` and
  `npm --prefix site test`.
- **Redirects** are Astro's `redirects` map in `site/astro.config.mjs`: a URL that goes
  gets one line there, `'/old/': '/new/'`, served as a 301 by the build.

## Pictures and their records

- **`site/public/`** is the served public folder, served verbatim — a `README` included.
  Pictures the pages show live under `site/public/images/<kind>/` (none yet: today's
  only picture of the app, the hero's invoice, is a designed piece drawn in SVG in the
  page).
- **A picture's record** — its source render, its prompt, its licence, its lettering's
  check, a capture's shot and cut — goes in a sources record, `SOURCES.md`, in
  `site/sources/<kind>/` (`generated/` for the generated pictures and photographs,
  `captures/` for the captures of the app), outside the served folder; never in a file
  beside the picture. None exists yet; the first picture of a kind starts its record.
- **The stylesheet** holds the token layer, then the component layer, whose head comment
  is the role index: the classes of the sections, the pictures, the panels and the
  frame (the fixture site's `styles.css` stands for it).

## Scratch pages

None yet. A scratch page lives in `src/scratch/<name>.astro` and is served while the dev
server runs at `/scratch/<name>/` by a dev-only route, `src/pages/scratch/[name].astro`,
added with the first one, which lists its pages only while `import.meta.env.DEV` is true,
so the build emits none. Never linked.

## The product's mark

The wordmark „Word**bill**", set in text: in a build through the header's logo link in
`src/layouts/Base.astro` (`<a class="logo" href="/">Word<span>bill</span></a>`); in a
scratchpad mock as that same markup, never redrawn or replaced by an image.

## Writers and their contracts

- **The price** — `src/data/plans.ts` is its one writer: the plans, their prices and
  what each includes. Its header comment names what reads it (the pricing page's cards)
  and what must change with it (the product facts' „Plans and price"); the site's test
  (`npm --prefix site test`) holds every page that shows a price to it.
