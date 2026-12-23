# {{productName}}'s marketing site

The marketing site of {{productName}}, in `{{folder}}/`: {{stackShort}}. It is a
design-harness surface (`{{surface}}` in the settings file `design-harness.json` at the
project root, which `design-harness setup` writes), made or designed with
`/design-harness:create-site` and `/design-harness:improve-site`, whose runs read this
file because `PRODUCT.md` → „Design-run instructions" names it. A plugin doc named here
is read at the path `design-harness docs path <name>` prints.

## How it loads, builds and is served

{{mechanics}}

## Four places, each holding one kind of thing

- **`DESIGN.md`** (none until the first build of a look writes it) describes the look as
  built, by kind, and names no code — no route, path, class, custom property or
  component.
- **The composition is read from the code:** what is on a page, in which order, on which
  measure and with which copy is the page's header comment (or its layout's); how a
  shared component is used is that component's header comment. A refactor edits them in
  the same change.
- **The class vocabulary is the role index** — the comment at the head of the component
  layer of `{{paths.stylesheet}}`, one line per role naming its classes. The same file is
  the token layer; its comments document every value and how it was measured.
- **This file and the docs it names hold the mechanics** — how the site loads, builds,
  tests and is served, where its pictures and their records live, and which writer holds
  each code contract. Every file, route, component and class it names exists, and every
  folder it names exists or is made when its first file is written: a refactor that
  moves a file fixes the sentence naming it.

Adding a class, a token or a contract means updating the role index (and, where a
mechanic changed, the writer's header comment, and this file when a writer is added or
goes), never `DESIGN.md`'s body: its frontmatter tokens change with the token layer. The whole convention: the plugin doc `design-harness docs path site/records`.

## Pictures and their records

- **`{{paths.publicDir}}`** is the served public folder, served verbatim — a `README`
  included. Pictures the pages show live under `{{paths.publicDir}}images/<kind>/`.
- **A picture's record** — its source render, its prompt, its licence, its lettering's
  check, a capture's shot and cut — goes in a sources record, `SOURCES.md`, in
  `{{paths.sourcesDir}}<kind>/`, outside the served folder; never in a file beside the
  picture.
- The generated pictures' styles live in the image styles record
  (`{{paths.stylesDir}}`).

## The product's mark

{{mark}}

## Writers and their contracts

One writer per trust fact: a fact that copy depends on — who runs the site, the
guarantee, the price, the quotes, a dated record — has one module that writes it and one
component that sets it, and no page types it. None exists yet; each is listed here as it is added, with
what reads it, what must change with it and which test holds it.

## Scratch pages

None yet. A scratch page — every piece of the product at its widths, a shared content
kind in every placing, the shared blocks — exists for design work only: kept out of
routing, served by a dev-only route while the dev server runs, emitted by no build, and
linked from nowhere. How, in this framework: „The framework's notes", below.

## The code's rules

- **The glyph subset gates a new typeface.** Before a face is chosen, confirm it carries
  the `{{glyphSubset}}` subset with the letters the language preset lists as
  `requiredGlyphs` (`design-harness config show` → `surfaces.<s>.languagePreset`) — for a face from
  the Fontsource catalogue, `https://api.fontsource.org/v1/fonts/<font-id>`, whose
  `subsets` must include it.
- **A locked palette.** `{{paths.stylesheet}}` clears the CSS framework's built-in
  palette, so only the declared tokens exist; a new colour is a token, documented in its
  comment, and a new class goes on its role's line in the role index.
- **Islands carry no scoped styles;** a component styles its own layout in its scoped
  style block through the stylesheet's custom properties and never redefines a shared
  class.
- **Authoring U+00A0.** A non-breaking space the language's rules call for is the U+00A0
  character itself in a component's string property, never `&nbsp;`. The Write and Edit
  tools turn U+00A0 into a plain space, so it is written as the `\u00a0` escape inside a
  script expression, and after any full-file rewrite `design-harness nbsp-diff` lists
  every changed file that lost one.
- **Testimonials are real or unpublished.** A testimonial is real, named and consented,
  or it is not published. No sample quote stands in for one, not even while the site is
  designed: a page holds the proof the company has, and no place for proof it lacks.
- **Screenshot every visual change before it is committed**, with the plugin's capture
  tools (`design-harness mock-shots`, `site-walks`, `measure`, each with `--surface
  {{surface}}`), or `playwright-cli` in a named session where none takes the shot,
  against this tree's dev server; never a tool that drives the owner's own browser; what to read in the picture, at which widths
  and with which tools: `design-harness docs path site/verification`.

The rules in full: the plugin doc `design-harness docs path site/records`.

### The framework's notes

How the rules apply in {{frameworkName}} (the `{{framework}}` preset's `notes`, as
`design-harness config show --surface {{surface}}` prints them under
`surfaces.{{surface}}.frameworkPreset.notes`):

{{frameworkNotes}}
