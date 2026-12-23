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
  Pictures the pages show live under `site/public/images/<kind>/`.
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

<!-- design-harness:everyday begin web: written by design-harness (text 70aeb74e), which rewrites what lies between these two lines -->
## Design work on `site/` outside a design run

`site/` is the design-harness surface `web`, a marketing site. Its records say how
it must look and read: `site/DESIGN.md`, the look as built, and `site/PRODUCT.md`:
who uses it, „What binds every design direction" and „Design-run
instructions". Paths here are relative to the project root. A design run
(`/design-harness:improve-site`) follows its own procedure and passes over this section, and so does
every change the owner asks for in a design run's session after its report, which
`/design-harness:lessons` files as that session's lessons; it is for every other piece of
work here.

- **Before changing anything a user sees**, read `site/DESIGN.md` and `site/PRODUCT.md` and build
  within them: a colour, a size or a spacing is a value the code already defines as a token, never a new literal value;
  a component is one the code already has.
- **A request about how something should look, read or work** goes through
  `/design-harness:improve-site <the page> <the request>`: a design problem
  („this list is heavy"), a page that does not do its job. On this site a new page and any new copy are design runs too: a page's message, its claims and its words follow the procedure. Built here: the site's mechanics, fixes, a feature or a component that adds no copy, and copy the owner dictated word for word. Where the app changed, what the site says of it is brought up to date by `/design-harness:improve-site`, typed with nothing after it or with what changed. A new site in place of this one is `/design-harness:create-site`'s.
- **A change that adds or changes a token** edits the file that defines the code's tokens and, where `site/DESIGN.md`
  exists, its frontmatter, in the same change; a new class goes on its role's line in the role index at the head of the stylesheet's component layer. A change the rules of `site/DESIGN.md` do not
  cover is named at the end of the reply, with the `/design-harness:improve-site` command that
  would make it.
- **Pages are looked at** with `playwright-cli` in a named session or a `design-harness`
  capture tool, never the owner's own browser.
- **When the owner corrects a design** („make it quieter", „the empty state should say
  X"), the reply that makes the correction ends by offering `/design-harness:lessons
  web`, so the correction reaches the records.
<!-- design-harness:everyday end web -->
