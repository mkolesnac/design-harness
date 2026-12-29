# Setup — a README's records

Read by a setup at its step 4 (`docs/engine/setup.md` → „Step 4 — The records") for the
repository's README: R1 to R3, in order. „The brief" below is that doc's.

The README is the file `defaults.readme.file` (its case ignored) at the project root;
its records folder is `docs/readme/` under the project root, and its two records are
written there: `PRODUCT.md` and `DESIGN.md`. The pictures' folder
(`defaults.readme.pictures`) is made by the first run that makes a picture. A file
already at either path is kept, never written over. Its records are drafted from the
project first; the owner is asked only what the project cannot say. A project with no
README yet gets its records all the same: the creation then writes the README from them.

## R1 — Read the project

From the project root, read: the README and the docs it links to first; the package's own
description (`package.json`'s `name`, `description` and `bin`, `pyproject.toml`, `Cargo.toml`,
`go.mod`, or the like); any `CLAUDE.md` or `AGENTS.md`; the license; and what kind of project it is
— a library, a command-line tool, an app with screens, a service —, from its entry points, its
`bin`, its routes. Where the project has a website (`docs/engine/setup.md` → „What a setup covers"),
read its homepage, for whom it speaks to and what it says the product is, and its stylesheet, for
its colours and its faces; where it has no README, read the brief, where one was given, and the
Markdown files of its docs folder. Where the repository holds a logo (an SVG or a PNG named so),
note its main colour. Take notes, each with the file it came from; never run the project's own
commands.

## R2 — Ask what the project cannot say

A question the project has a reading for is not asked: its reading, marked „(from the code)", stands
in the setup's report, where a word of the owner's corrects it. Item 2 always has one, but in a
repository that holds nothing to read. What is left without a reading is one `AskUserQuestion` call;
with nothing left there is none. The readings:

1. **Who reads it first.** „Who opens this repository's README first?" — the reading (from the
   README, the package and the website), then whichever of „People deciding whether to use it",
   „People who already use it, looking something up" and „Contributors and new team members" it is
   not; the question's text ends „Or type your own under Other."
2. **What they must do after reading.** „What must they be able to do once they have read it? Type
   your own under Other." — the reading (for a library or a tool: install it and run the first
   useful command; for an app: run it and see its main screen; for a service: call it once), the one
   answer the project gives. Without a reading its options are „I'll type it under Other" and „Leave
   it open", as `docs/ui/setup.md` → U2 → „Typing goes under Other" says.

**The pictures' look is never asked.** It is the quiet one, GitHub's own greys with one accent
colour (R3), unless the owner's words ask for a bold one, where the project's colour carries the
pictures in large shapes, or name a colour. The report says which it is.

## R3 — Write the records

- **`PRODUCT.md`**, at `docs/readme/PRODUCT.md`, from `setup/templates/readme-PRODUCT.template.md`,
  every `{{…}}` replaced; grep it for `{{`: none may remain. `{{projectTitle}}` is „the `<name>`
  repository" (the name the README gives, else the project root's package, else the brief or the
  docs, else the root `CLAUDE.md`'s heading, else the project root folder's name; never the package
  of one folder inside the project); `{{readme}}` the README's path from the project root;
  `{{surface}}` `readme`.
  - `{{reader}}` — R2's first answer as a paragraph: who they are, where they come from (a search, a
    link, the website), what they know already and what they do not.
  - `{{outcomes}}` — a numbered list: first, „Say in a sentence what `<name>` is"; then R2's
    second answer (left open, an `Open — needs the owner` line); then where to look next, where
    the project has docs beyond the README. A paragraph or an outcome that is the project's
    reading is written with its mark, „(from the code)", at its line's end; what the owner typed is
    written unmarked.
  - `{{oneSentence}}` — what the project is, from the package's description, the README's first
    lines, the website's homepage, or the brief or the docs, the first there is, with its source;
    where there is none, an `Open — needs the owner` line.
  - `{{claims}}` — „Only what the code does today", then anything the brief or the README says must
    never be printed (an account, a key).
  - `{{voice}}` — „Plain and direct, second person, short sentences. Commands in code blocks, each
    one copyable as it stands."
  - `{{pictures}}` — by R1's kind of project, one bullet for the top picture: for an app with
    screens, a screenshot of its main screen, captured from the app, never a mock (with the account
    it is captured as only where the brief names one for the README, else none: which account's
    screens may be public is the owner's to say); for a command-line tool, a terminal session of its
    first useful command, as the repository holds it or the owner gives it; for a library, a title
    picture with its name and its one sentence, its code examples kept as text; for a service, a
    terminal session of its first call, likewise. Then, where the project has more than one part or
    a flow a newcomer must follow, one bullet: „One diagram: <the parts or the flow, as the code
    names them>."
  - `{{instructions}}` — the brief's rules for the README, one bullet each, else „None
    yet."
- **`DESIGN.md`**, at `docs/readme/DESIGN.md`, from `setup/templates/readme-DESIGN.template.md`,
  every `{{…}}` replaced: `{{projectName}}` the name; `{{labelFace}}` and `{{codeFace}}` each the
  website's face where its stylesheet names one (its body face, its code face, each followed by its
  generic family, `sans-serif` or `monospace`), else „Inter, system-ui, sans-serif" and „JetBrains
  Mono, ui-monospace, monospace"; `{{accent}}` the website's accent colour where its stylesheet has
  one, else the colour the owner's words name, else the logo's, else `#0969da`; `{{accentDark}}` its
  dark twin: for GitHub's blue (`#0969da`), `#4493f8`, GitHub's own dark-mode blue; else the same
  hue lightened. Each accent reads at 3 : 1 or more on its mode's ground (`design-harness contrast
  'accent=<accent>' '#ffffff' --pair '<accentDark>' '#0d1117'`); a pair that does not is darkened
  (light) or lightened (dark) until it does. `{{overview}}` one or two sentences: the quiet or the
  bold look, or the website's, named as such („The website's look, carried into the README: …").
