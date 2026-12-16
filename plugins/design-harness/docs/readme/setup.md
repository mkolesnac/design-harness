# Setup — a README's records

Read by a setup at its step 4 (`docs/engine/setup.md` → „Step 4 — The records") for the
repository's README: R1 to R3, in order. „The brief" below is that doc's.

The README is the file `defaults.readme.file` (its case ignored) at the project root;
its records folder is `docs/readme/` under the project root, and its two records are
written there: `PRODUCT.md` and `DESIGN.md`. The pictures' folder
(`defaults.readme.pictures`) is made by the first run that makes a picture. A file
already at either path is kept, never written over. Its records are drafted from the
project first; the owner is asked only what the project cannot say. A project with no
README yet gets its records all the same: the first run writes the README.

## R1 — Read the project

From the project root, read: the README and the docs it links to first; the package's
own description (`package.json`'s `name`, `description` and `bin`, `pyproject.toml`,
`Cargo.toml`, `go.mod`, or the like); any `CLAUDE.md` or `AGENTS.md`; the license; and
what kind of project it is — a library, a command-line tool, an app with screens, a
service —, from its entry points, its `bin`, its routes. Where the project has a
`site` surface, read its `PRODUCT.md` („Users", „Positioning", „Voice") and its
`DESIGN.md` frontmatter (its colours and faces), each where it is there; where it has product facts, read their
title and „In one paragraph" and note their path; where it has no README, read the brief,
where one was given, and the Markdown files of its docs folder. The surfaces and their record paths are `design-harness config show`'s;
where the project has no settings yet, it has no other surface, and R1 reads the project
alone. Where the
repository holds a logo (an SVG or a PNG named so), note its main colour. Take notes,
each with the file it came from; never run the project's own commands.

## R2 — Ask what the project cannot say

One `AskUserQuestion` call. A question the project has a reading for
(items 1 and 2, and item 2 always has one, but in a repository that holds nothing to read) is not asked: its reading, marked „(from the
code)", goes into a found list, numbered, printed before the call and confirmed by one
question of the call, as `docs/site/setup.md` → S1 → „What was found is listed, not asked" says. Items 1 and 2 without a reading, and item 3 where it is asked, are the call's other questions. The readings:

1. **Who reads it first.** „Who opens this repository's README first?" — the reading
   (from the README, the package and the site's „Users"), then whichever of „People
   deciding whether to use it", „People who already use it, looking something up" and
   „Contributors and new team members" it is not; the question's text ends „Or type your
   own under Other."
2. **What they must do after reading.** „What must they be able to do once they have
   read it? Type your own under Other." — the reading (for a library or a tool: install
   it and run the first useful command; for an app: run it and see its main screen; for
   a service: call it once), the one answer the project gives. Without a reading its options are
   „I'll type it under Other" and „Leave it open", as `docs/site/setup.md` → S1 → „Typing goes under
   Other" says.
3. **The pictures' look**, asked only where no `site` surface's `DESIGN.md` names an
   accent colour (an `accent`, `primary` or `brand` token in its frontmatter). „How
   should the README's pictures look?" — „Quiet: GitHub's own greys, with one accent
   colour" marked „(Recommended)", then „Bold: the project's colour carries the
   pictures, in large shapes", each description naming the colour (the logo's where R1
   found one, else GitHub's blue); the question's text ends „Or type a colour under
   Other, for the quiet look in that colour."

## R3 — Write the records

- **`PRODUCT.md`**, at `docs/readme/PRODUCT.md`, from
  `setup/templates/readme-PRODUCT.template.md`, every `{{…}}` replaced; grep it
  for `{{`: none may remain. `{{projectTitle}}` is „the <name> repository" (the name the
  README gives, else the project root's package, else the product facts' title, else the
  brief or the docs, else the root `CLAUDE.md`'s heading, else the project root folder's
  name; never the package of one folder inside the project); `{{readme}}` the README's path from the project root;
  `{{surface}}` `readme`.
  - `{{reader}}` — R2's first answer as a paragraph: who they are, where they come from
    (a search, a link, the site), what they know already and what they do not.
  - `{{outcomes}}` — a numbered list: first, „Say in a sentence what <name> is"; then R2's
    second answer (left open, an `Open — needs the owner` line); then where to look next, where the project has docs beyond the
    README. Where the owner confirmed the project's reading in R2's found list (its line, marked
„(from the code)", left uncorrected), the paragraph or the outcome it gave is written with
that mark at its line's end, as `docs/ui/setup.md` → U3 writes `{{users}}`; what the owner typed under „Other" is written
    unmarked.
  - `{{oneSentence}}` — what the project is, from the package's description, the README's
    first lines, the site's „Positioning", the product facts' „In one paragraph", or the
    brief or the docs, the first there is, with its source; where there is none, an `Open —
    needs the owner` line.
  - `{{claims}}` — „Only what the code does today", then, where the project has product
    facts (the path R1 noted), „: the product
    facts, `<their path from the project root>`"; anything the brief or the README says must never be printed
    (an account, a key).
  - `{{voice}}` — the site's „Voice" where there is a site; else „Plain and direct,
    second person, short sentences. Commands in code blocks, each one copyable as it
    stands."
  - `{{pictures}}` — by R1's kind of project, one bullet for the top picture: for an app
    with screens, a screenshot of its main screen, captured from the app, never a mock
    (with the account it is captured as only where the brief names one for the README,
    else none: which account's screens may be public is the owner's to say, and a run
    asks); for a command-line tool, a terminal session of
    its first useful command, as the repository holds it or the owner gives it; for a
    library, a title picture with its name and its one sentence, its code examples kept
    as text; for a service, a terminal session of its first call, likewise. Then, where the project has more than one part or a flow a newcomer must
    follow, one bullet: „One diagram: <the parts or the flow, as the code names them>."
  - `{{instructions}}` — the brief's rules for the README, one bullet each, else „None
    yet."
- **`DESIGN.md`**, at `docs/readme/DESIGN.md`, from
  `setup/templates/readme-DESIGN.template.md`, every `{{…}}` replaced:
  `{{projectName}}` the name; `{{labelFace}}` and `{{codeFace}}` each the site's face
  where its `DESIGN.md` frontmatter names one under `typography:` (its body face, its
  code face, each followed by its generic family, `sans-serif` or `monospace`), else
  „Inter, system-ui, sans-serif" and „JetBrains Mono, ui-monospace, monospace"; `{{accent}}` the site's accent colour where its `DESIGN.md`
  names one (its `accent` token, else its `primary` or `brand`), else the colour R2's
  third answer names (the logo's, else `#0969da`; the owner's under Other); `{{accentDark}}` its dark twin: the site's `-dark` token
  where it has one; for GitHub's blue (`#0969da`), `#4493f8`, GitHub's own dark-mode
  blue; else the same hue lightened. Each accent reads at 3 : 1 or more on
  its mode's ground (`design-harness contrast 'accent=<accent>' '#ffffff' --pair
  '<accentDark>' '#0d1117'`); a pair that does not is darkened (light) or lightened
  (dark) until it does. `{{overview}}` one or two sentences: the quiet or the bold look (the quiet one for a
  colour typed under „Other"),
  or the site's, named as such („The site's look, carried into the README: …").
