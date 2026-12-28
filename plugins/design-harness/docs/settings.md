# The settings file, the records and the plugin's defaults

A project gives the plugin two things: its **records** — the files that say what the
product is, who it is for, what it looks like and how a design run on it must go — and
one small **settings file**, `design-harness.json` at the project root
(`git rev-parse --show-toplevel`), which the plugin writes itself. Everything else a run
needs — the viewports, the craft-bar limits, the copy evaluator's model and cap, the
gallery's verdict folders — is one of the plugin's **defaults**, listed below. No
setting names a command, a hook or a module of the project's own: what a project wants
a run to do beyond the procedure, it writes in its records (`PRODUCT.md` →
„Design-run instructions").

- **Writing it.** `design-harness setup` detects the project's surfaces and writes the file; the
  owner is asked only about what it could not settle (below, „Writing the settings"). Every improve
  command, `/design-harness:lessons` and a setup write it at their start when the file is missing,
  is version 1, or records a path that is gone; an improve command also adds a surface made since it
  was written. Nobody edits it by hand: a correction is an answer to a skill's question, and setup
  rewrites the file.
- **Reading it.** Every step resolves the settings once, with `design-harness config
  show --surface <s> --port auto`, and names values by their dotted path
  (`surfaces.<s>.start`). The output has the
  records resolved to absolute paths, the defaults and presets merged, and `{port}` and
  `{tree}` filled (below, „What `config show` adds").
- **Checking it.** `design-harness config show` checks the file before it prints
  anything: against `schema/design-harness.schema.json`, each surface's language preset,
  every path the file records and every record of the layout. A missing folder or
  `recordPaths` entry is an error that says to write the settings again. A missing
  `PRODUCT.md` is a warning naming the surface, which is set up before a run works on it —
  an error only with `--surface` naming that very surface. A missing record with a fallback
  is a warning, and so is a surface whose `<root>/CLAUDE.md` lacks its everyday section or
  holds another version's; warnings go to standard error, the named surface's alone with
  `--surface`. A record that is normally absent until a run fills it is not checked. On an
  error nothing is printed on standard output and the command exits 1. `design-harness
  doctor` reports the file's state on its last line: missing, version 1, invalid, stale (a
  recorded path gone), a surface with no records, or ok.
- **Paths** in the file are relative to the project root.
- **What has no setting.** What a run does is its command's and its note's, and how it goes
  is the records': a rule a project wants every run to follow is a line of its „Design-run
  instructions".

## The settings file

```json
{
  "version": 2,
  "surfaces": {
    "web": {
      "kind": "site",
      "root": "site",
      "records": "site",
      "recordPaths": { "facts": "docs/product-facts.md" },
      "start": "npm --prefix site run dev -- --port {port}",
      "url": "http://localhost:{port}",
      "urlCommand": null,
      "language": "en",
      "checks": ["npm --prefix site run check", "npm --prefix site test", "npm --prefix site run build"],
      "signIn": null
    }
  }
}
```

Each entry gives: **Type** (and **Default** where the key may be left out); **Setup**
(how `design-harness setup` finds it); **Read by**; **When absent or null**.
„The engine" is `docs/engine/steps.md`.

### `version`

- **Type:** the number `2`. Required.
- **Setup:** writes it.
- **Read by:** the loader. A file without `version` is design-harness 1.x's: the loader
  refuses it, and setup, run again, replaces it, keeps it as `<main
  tree>/.design-harness/design-harness.v1.json` and prints what to move from it into which
  record.

### `surfaces`

- **Type:** object of at least one surface, keyed by a name (`^[a-z][a-z0-9-]*$`).
- **Setup:** one entry per surface it detects and the owner keeps. The name is the one
  the current file gives the same folder; else the folder's name; else, for the project
  root, `web` for a site and `app` for anything else. A README's surface is named by its
  records folder instead: the name the current file gives it, else `readme`.
- **Read by:** every command that takes `--surface <s>`; an improve command takes the only
  surface of its kind, else the one its note names or is about, else asks which. Below,
  `<s>` is a surface's name.

### `surfaces.<s>.kind`

- **Type:** `"site"`, `"ui"` or `"readme"`. Required.
- **Setup:** `readme` where the records are a README's — a `PRODUCT.md` with a heading,
  at level 2 or 3, that opens with `defaults.readme.readerSection` („Who reads the
  README"); `site` where the records describe a marketing site — an `IDENTITY.md` in
  the records folder, or a `PRODUCT.md` that names a visitor and a conversion path (a
  trial, a sign-up, a demo, a purchase, pricing); `ui` otherwise. With no records in
  the surface's folder the kind is a guess, and **unsure** („Writing the settings").
- **Read by:** the commands, each working on one kind: `/design-harness:create-site` and
  `/design-harness:improve-site` on a `site`, `/design-harness:create-app` and
  `/design-harness:improve-app` on a `ui` surface, `/design-harness:create-readme` and
  `/design-harness:improve-readme` on a `readme` (the repository's README as GitHub
  shows it, its text and its pictures). A site for end users that sells nothing — a
  documentation site, a help centre — is `ui`. The kind also picks the viewports
  (`defaults.viewports.site`, `defaults.viewports.ui`, `defaults.viewports.readme`) and
  which records the surface has (`IDENTITY.md` a site's alone; below, „The records").

### `surfaces.<s>.root`

- **Type:** path to a folder: the surface's own folder. Required.
- **Setup:** a folder whose `package.json` depends on a web framework (Astro, Next,
  Nuxt, SvelteKit, Remix, Vite); a folder holding `PRODUCT.md` or `DESIGN.md` that
  belongs to no such folder is a surface of its own (records with no framework: no
  server, no checks). A `readme` surface's root is the folder of the README file
  (`defaults.readme.file`, its case ignored) nearest its records folder, from that
  folder up to the project root; the project root where none holds one.
- **Read by:** the loader, which derives from it the framework and its preset, the
  folder of routes and the source glob („What `config show` adds"); the engine's steps
  1 and 5; `config show`'s check (it must exist).

### `surfaces.<s>.records`

- **Type:** path to a folder: where the surface's records follow the layout (below,
  „The records"). Required.
- **Setup:** the folder in the surface's root holding `PRODUCT.md` (else `DESIGN.md`),
  the shallowest one; in a one-site project, records at the project root belong to the
  site; with none found, the surface's root.
- **Read by:** the loader, which resolves every record under it.
  `config show`'s check: it must exist.

### `surfaces.<s>.recordPaths`

- **Type:** object, record name → path, for records that live outside the records
  folder. **Default:** `{}`. Its keys are the records' names (below, „The records"):
  `product`, `design`, `identity`, `facts`, `personas`, `voice`, `reader`,
  `calibration`, `copyExamples`, `imageStyles`, and `audience`, the folder of the three
  audience records. A record's own key wins over `audience`.
- **Setup:** for each record not found in the layout, the place it is found instead: the
  current file's own `recordPaths`, then `docs/product-facts.md`, `docs/design/audience/`,
  `docs/design/site-calibration/`, `docs/design/copy-examples/` and
  `docs/design/image-styles/`. Only a path that exists is recorded.
- **Read by:** the loader. `config show`'s check: each path must exist; one that is gone
  makes the file stale, and it is written again.

### `surfaces.<s>.start`

- **Type:** string, a shell command run from the project root, or `null`. Required.
  Placeholders `{port}` (a free port the run picks, `config show --port auto`) and
  `{tree}` (the worktree's name, `main` in the main tree).
- **Setup:** the surface's `dev` script, through the project's package manager (by the first
  lockfile from the surface's folder up: pnpm, yarn, bun, else npm), with `--port {port}`: `npm
  --prefix <root> run dev -- --port {port}`. A surface with a `package.json` and no `dev` script is
  **unsure** of it.
- **Read by:** the engine's step 1 (`docs/engine/steps.md` → 1 → „The surface's dev
  server"): where no server answers at the surface's URL, the run starts this command in
  the background, waits for it with `config show --surface <s> --port <that port> --wait
  90`, and stops the server before the report unless the report's preview link points at it.
- **When `null`:** the surface has no server of its own (records with no framework);
  a run takes the URL it is given, and stops at step 1 where nothing answers there. A
  `readme` surface's is always `null`: its run serves the README itself, as GitHub shows
  it (`design-harness md-preview`).

### `surfaces.<s>.url`

- **Type:** string, the URL the started server answers at; placeholders as `start`.
  Required.
- **Setup:** the default `defaults.url`, `http://localhost:{port}`.
- **Read by:** every capture, walk and check of the run (the engine's step 1).

### `surfaces.<s>.urlCommand`

- **Type:** string (a shell command run from the project root; placeholders as
  `start`) or `null`. **Default:** `null`.
- **Setup:** never detected: kept from the current file, else set by the owner's answer.
  For a project whose worktrees get their own server address.
- **Its contract.** Run with `{tree}` and `{port}` filled, it prints, as its last line, the
  URL at which the tree's server answers: one already running for the tree, wherever the
  project's tooling put it, or the one `start` serves on `{port}`, as the project reaches it
  (a host name of its own, a path). Where no server answers, it exits non-zero with the
  reason on its error output. The fixture's is `tests/fixtures/profile/scripts/dev-url.mjs`.
- **Read by:** `config show`, which prints that line as `surfaces.<s>.url` (with `urlFrom:
  urlCommand`). A command that needs `{port}` is run only when a port is given (`config show
  --port`): without one, `url` is `null`, with no `urlError`. Where it exits non-zero, `url`
  is `null` and the reason is `urlError`; the engine's step 1 then starts `start` and waits,
  the command run again until a server answers at the URL it prints.
- **When `null`:** `url` with its placeholders filled.

### `surfaces.<s>.language`

- **Type:** a language code (`^[a-z]{2,3}$`) naming a preset in `lib/languages/`
  (`en`, `cs`). Required.
- **Setup:** the `lang` of the `<html>` element of a built page (`dist/index.html` and
  the like), else of a source page or layout; else the records' language, by the
  presets' `commonWords` in `PRODUCT.md` and `DESIGN.md`; else **unsure**
  (setup `--yes` without it stops and names the key).
- **Read by:** the loader, which merges the preset as `surfaces.<s>.languagePreset`
  („Presets"); the copy, written in it; `design-harness evaluate-copy` (its `--lang` default
  and the copy examples file); `blind-read` and `find-path` (the line telling a reader the
  language); the non-breaking-space hook and `nbsp-diff`; a typeface's glyph check;
  `site-walks` (the send words it never presses, the values it fills a form with). A code
  with no preset fails `config show`'s check, naming the known ones.

### `surfaces.<s>.checks`

- **Type:** array of shell commands run from the project root (placeholders as
  `start`). Required (may be `[]`).
- **Setup:** the surface's `package.json` scripts named `check`, `typecheck`, `lint`,
  `test` and `build` (`defaults.checkScripts`), in that order, through the package
  manager; on a `readme` surface, `[]`: its run checks the README with `design-harness
  doc-rules`, which no setting names.
- **Read by:** the engine after every build phase, or group of phases built side by side (step 5),
  and before reporting.
- **When `[]`:** nothing is checked; the report says so.

### `surfaces.<s>.signIn`

- **Type:** string, the sign-in page's path (`/login`), or `null`. `ui` surfaces only.
  **Default:** `null`.
- **Setup:** a route named `login` or `signin` in the surface's routes folder — a file
  or folder of that name, route groups and `+page` files aside — or one of the language
  preset's `signInWords`; else a route literal of that name in the source (`path:
  '/login'`); else `null`, and on a `ui` surface **unsure**: the app may sign in
  elsewhere, or sign no one in.
- **Read by:** `design-harness login <surface>`, which opens this page, signs in — as the
  account it is given (`--user`, `--password`), or by the owner in a headed browser — and
  saves the browser state for the tree („The saved sign-ins"). The browser tools run with
  `--surface <s>` load that state before their first page, so a run captures signed-in
  screens; a tool with no saved state for its tree stops (exit 3) naming `design-harness
  login <s>`, and a page that lands on this path — the app has expired the state — stops it
  the same way, its pictures removed. `--signed-out` on a tool captures as an anonymous
  visitor.
- **When `null`:** the surface signs no one in, or its sign-in page is unknown; a run
  captures what an anonymous visitor sees. `design-harness login <s> --path <page>`
  still saves a state, which the tools then load — but cannot tell expired.

## How setup detects

`design-harness setup` (`--help` prints its usage) asks no one: the skills read the code, and ask
only what it leaves open („Writing the settings").

1. **It scans the project** to a depth of four folders (skipping hidden folders,
   `node_modules`, build output and `public`): every `package.json` whose dependencies
   name a web framework is a surface's root; the project root is one only when it is
   the only one or has a `dev` script of its own. Every folder holding `PRODUCT.md` or
   `DESIGN.md` is a records folder: the surface it lies in takes it (the one holding
   `PRODUCT.md` first, then the shallowest); one in no surface belongs to the project's
   single surface where there is one, and is a surface of its own otherwise, as is one with a
   `PRODUCT.md` of its own inside a surface whose records are another folder (a second
   product served without a framework package: a worker, a generated site). A README's
   records folder is set aside first: it is always a `readme` surface of its own.
2. **Per surface** it detects each key as its entry above says, keeps where each value
   came from, and lists as `unsure` the values it could not settle: the `kind` of a
   surface with no records, a `language` nothing states, a `ui` surface's `signIn` no
   route names, the `start` of a package with no `dev` script. A value the current file
   holds, or one given with `--set`, is never unsure.
3. **A second run** keeps every value of the current file that still holds, the owner's
   corrections among them, and detects again only what is gone and a surface the file does
   not have. With `--surface <name>` only that surface is detected; the others are kept.
4. **`--dry-run`** prints each surface's values with where each came from, which are
   unsure, and any problem that would stop it being written (`to correct: …`: a value
   missing, an unknown preset, a folder that is not there); `--json` prints the same as
   JSON (`surfaces.<s>.settings`, `.from`, `.unsure`, `.problems`). It writes nothing.
5. **`--yes`** writes `design-harness.json`, each `--set` applied and each `--drop`
   surface left out, and prints it, then any warning of the check `config show` makes.
   A surface with a problem stops it, naming the key, and nothing is written. It also
   has git ignore the folders design runs write into a tree — the state folder
   `.design-harness/`, playwright-cli's `.playwright-cli/` and the runs' worktrees,
   `.claude/worktrees/` — where the project does not already, through the clone's own
   `.git/info/exclude` (no tracked file changes); `design-harness config show` does the
   same, so a clone that never ran `setup` ignores them too.

## Writing the settings

The one way the settings file is written: by a setup (`docs/engine/setup.md`), and at the start of
any command that finds it missing, version 1 or stale (`config show` fails saying to write
it again), or that is about a surface added since the file was written. From the project
root:

1. **Detect.** `design-harness setup --dry-run --json` (with `--surface <s>` where only
   that surface is to be detected, the others kept).
2. **Settle what is unsure by reading, and ask only what is left.** A surface with nothing unsure
   and no problem is written as detected. An unsure value is one the scan could not tell, and the
   code mostly can: before anything is asked, the folder's README, its `package.json`, its routes
   and a few of its pages or screens are read, and what they show plainly is the answer, given with
   `--set` — the `kind` (pages that sell the product to visitors are `site`, screens in which its
   users work are `ui`, documentation, a component gallery, an example or an e-mail preview is no
   design surface and is left out with `--drop`), the language its words are in, where one signs in
   or that nobody does, the command that serves it. A value the reading leaves in doubt, as where
   one folder holds the site and the app, is one `AskUserQuestion` question naming the surface's
   folder, four questions to a call; the `kind` questions go first, in a call of their own, since a
   surface left out there is asked nothing more:
   - **`kind`:** „What is `<root>/`?" — the detected kind first, marked
     „(Recommended)", as „The product's app" (`ui`) or „A marketing site" (`site`), then
     the other, then „Not a design surface" (`--drop <s>`).
   - **`signIn`:** „How does one sign in to `<root>/`? Type the sign-in page's path
     under Other." — „Nobody signs in: every screen is public" (`signIn=null`), then
     „I'll type it under Other".
   - **`language`:** „What language is `<root>/` written in?" — one option per language
     preset (`lib/languages/`), at most three; with more, the question's text names the
     rest, to type under „Other".
   - **`start`:** „How is `<root>/` served while it is worked on? Type the command under
     Other." (with `{port}` where it takes a port) — „It is not served on its own"
     (`start=null`), then „I'll type it under Other".
   „I'll type it under Other" is there only because the tool takes no question with one
   option. It carries no text (picking an option and typing under „Other" exclude each
   other), so its description says „Picking this answers „`<the first option>`": to
   answer, type under Other instead."; picked, it is answered as the first option
   (`null`). A question whose answer may be typed says so in its own text, and no other
   option points to „Other". These questions mark no option „(Recommended)" (save the
   `kind` question's detected kind): setup found nothing to recommend, so the options are
   the answers, in the order given. A detected value the owner corrects unasked („the app
   is in `packages/app`") is a correction too.
3. **Write.** `design-harness setup --yes`, each answer as `--set <s>.<key>=<value>`
   and each surface left out as `--drop <s>`. A problem it names is fixed by asking
   that one value, never by editing the file.
4. **Say what was written**, one line per surface — its name, kind, folder and how it is served, and
   any folder left out — so the owner can correct anything in their next message; a correction is
   one more `setup --yes --set …`.

## The records

The layout, per surface, under its records folder (`surfaces.<s>.records`); any record
may live elsewhere, named in `surfaces.<s>.recordPaths`:

```
<records>/PRODUCT.md              who it is for, what may be claimed, Voice, the trust list,
                                  „What binds every design direction", „The craft bar",
                                  „Design-run instructions"
<records>/DESIGN.md               the look as built (or the app's design rules), in the DESIGN.md format
<records>/IDENTITY.md             site surfaces only: „Pages", „Fixed and open", „Built so far"
<records>/product-facts.md        the stamp line, what the product does, may claim, never does
<records>/audience/personas.md    persona cards
<records>/audience/voice.md       optional: the counted voice digest
<records>/audience/reader.md      the blind readers' persona paragraphs, by question kind
<records>/calibration/            the gallery: README.md and the verdict folders
<records>/copy-examples/<lang>.md native headings and leads, filled by a run on first need
<records>/copy-examples/interface/<lang>.md
                                  native labels and interface sentences, filled likewise
<records>/image-styles/           <style>.json and <style>/refs/
```

A `readme` surface has two records, `PRODUCT.md` and `DESIGN.md`, and its pictures'
folder beside them (`defaults.readme.pictures`), which is no record:

```
<records>/PRODUCT.md              who reads the README, what they must be able to do after reading,
                                  what may be claimed, Voice, Pictures, „Design-run instructions"
<records>/DESIGN.md               the look of the README's pictures: light and dark colours, faces
<records>/pictures/               each picture's source and its light and dark files (a moving
                                  picture's also its two moving ones), which the README shows
```

The product facts, the audience records, the calibration gallery, the copy examples and
the image styles are records of `site` and `ui` surfaces alone: a `readme` surface
neither checks for them nor detects them elsewhere.

`config show` prints each record's absolute path as `surfaces.<s>.records.<name>`
(and the folder as `surfaces.<s>.records.folder`). Each entry below gives what the
record holds, who writes it, who reads it, and what happens without it; what each holds in
full is `docs/site/records.md`, and for a `readme` surface `docs/readme/run.md` → „The
records".

### `PRODUCT.md` (`product`)

- **Holds:** the product schema (marker `<!-- design-harness:product-schema 1 -->`):
  Platform, Stack, what the file binds, „What binds every design direction", Users,
  Product Purpose, Positioning, Operating Context, Capabilities and Constraints, Brand
  Commitments (Perception checks, Trust is content, Voice, Pictures), Evidence on Hand,
  Product Principles, Accessibility & Inclusion — and sections of the plugin's:
  - **„Usage figures"**, on a `ui` surface — how much a user enters and how often: what
    a user brings when they start, how often the main job is done and how many each
    time, one bullet per figure with who gave it and when, or the file it is quoted from.
    A figure names no customer and leaves test accounts out. Read by a product-UI run
    wherever an answer turns on how much the users enter or how often. **Absent, open or
    none recorded:** the run takes a figure from the note or elsewhere in the records
    where one is given; a recommendation made without one says so and names the figure,
    and the report gives the line for this section, for the owner to fill in.
  - **„The craft bar"** — the sites this one's craft is held to, one URL per bullet,
    each with who picked it and when, or that it is from the plugin's list and why it suits, and the
    owner's reason where the owner gave one (`- https://example.com/ (picked by the owner,
    <date>)`). The one list of them:
    `config show` prints its sites as `surfaces.<s>.craftBar`, a host with its path where it has
    one. Read by `design-harness craft-bar` (what it snapshots and saves, and the ambition it
    writes) and by every step that looks at the craft bar. **Absent or empty:** the run looks at no
    craft bar, its captures, crops and type tables are skipped, which step 4 says.
  - **„Design-run instructions"** — the project's own rules every design run of the
    surface follows, beyond the plugin's procedure: a rule that binds the whole run as a
    bullet, a rule that binds one step under a `###` heading naming the step (`### 3 —
    Diagnose`). It names the files of the project's own a run must read (its product
    principles, its component library's rules) and, on a `ui` surface, what `docs/ui/core.md`
    → „The project's own files" leaves to it: the accounts states are captured as, the token
    source, a second area. A value it states for a rule replaces the plugin's default for
    the run. Read by the engine at step 0, each rule applied at the step its heading names.
    Written by the owner, and by `/design-harness:lessons` when a lesson of the session is
    a project-specific procedural rule the owner approves. **Absent:** where the procedure
    leaves a choice to the project's rules, its default applies.
- **Written by:** setup — on a `site` surface from what it found, drafted and asked the owner (a
  line with no answer left out, a question left open as `Open — needs the owner`), on a `ui` surface
  drafted from the app's code and what the owner answers (a new app's from the owner's words); then
  the owner; `/design-harness:lessons`, only on the owner's „Write it", in the owner's words; and on
  a site the catch-up, where a customer's quote goes or the product's stage changed
  (`docs/site/sync.md` → „Step 6 — Build"), and any run that captures, where a craft-bar site taken
  from the plugin's list is gone (`docs/site/readings.md`).
- **Read by:** every run of the surface (the user or visitor, the honesty rules, the
  craft bar, the instructions); `design-harness evaluate-copy`, which judges copy by „Users"
  and „Voice" (`defaults.copy.readerSection`, `defaults.copy.voiceSection`), or as interface
  text where a `ui` surface's file has no Voice section.
- **When absent:** `config show` warns, naming the surface, and `config show --surface <s>`
  on that surface fails: a run on it sets it up first. A run on another surface goes on.

### `DESIGN.md` (`design`)

- **Holds:** the DESIGN.md format (`docs/engine/setup.md` → „`DESIGN.md`"): YAML frontmatter of
  tokens, then the look as built (a site) or the app's design rules (a `ui` surface),
  naming no code. The frontmatter colour `canvas` (else `background`, `surface`, `paper`
  or `ground`, `defaults.canvasTokens`) is the page's ground, `surfaces.<s>.canvasHex`.
- **Written by:** on a `ui` surface, and on a site that exists before the plugin comes
  to it, its setup, from what is built; on a site the plugin makes, the homepage's
  build, and of an app it makes, that app's; then every build that changes it
  (`docs/site/records.md` → „`DESIGN.md`"); `/design-harness:lessons`, a token the owner
  approves.
- **Read by:** the implementer and every fix within the look; Assessment A, as the design
  to keep; `design-harness lightest-pixel` (the canvas). On a `ui` surface it is also the
  implementer's skill where „Design-run instructions" name no implementation skill, and a
  surface-wide change rewrites its rule with the token source.
- **When absent:** a warning in `config show`; the look is read from the code and the
  captures; the canvas is `defaults.canvasHex`.

### `IDENTITY.md` (`identity`)

- **Holds:** site surfaces only: „Pages", one row per page with its path and what it
  argues; „Fixed and open", what every page of the site keeps and what one may vary; „Built
  so far"; the look by part (`docs/site/records.md` → „`IDENTITY.md`").
- **Written by:** setup — of an existing site, the look it has; of a new one, a stub —,
  the homepage's build in a creation, then every build that adds or takes down a page.
- **Read by:** every site run; setup (its presence makes a surface a `site`).
- **When absent:** a warning in `config show`; the look is read from the pages as they are built.

### The product facts, `product-facts.md` (`facts`)

- **Holds:** the title `# What <product> does — …` (the product's name is read from
  it), the stamp line (matched by `defaults.facts.stampPattern`), the „Stage" line (what a
  visitor can do today: `Stage: launched`, `Stage: early access` or `Stage: waitlist`,
  then its date; `being built` and `an idea`, written earlier, read as early access), the
  „Read from" line (`Read from: <a link, a folder or a file>.`, or `Read from: nowhere
  else.`: where the product's own words are, for a site whose project does not hold the
  product), the „May be shown" line (the real things the product made that a picture may
  show, on the owner's word), „In one paragraph" (the product's paragraph for prompts,
  `defaults.facts.paragraphSection`), „Plans and price", „What it does", „What the product
  never does", „What the visitor has today, and what they believe", the benefits `B1`…`Bn`,
  „Ranking" (per page), „Checkable numbers", „Open — needs the owner".
- **Written by:** setup on a site (minimal, an owner-dated stamp); then the catch-up of
  `/design-harness:improve-site` (`docs/site/sync.md`), together with the pages that state them,
  which also writes under the stamp the line that says what its site was last checked against
  (`defaults.facts.sitePattern`). A creation adds two things with its builds: the homepage's
  „Ranking" line where none is set (`docs/site/facts.md` → „The ranking of the homepage"), and what
  the owner corrected at the homepage's question (`docs/site/page.md` → 5).
- **Read by:** the facts check (`docs/site/core.md` → 1), by which a run that is not the
  catch-up reports the facts' staleness and goes on: their stamp's commit is older than
  commits touching a `ui` surface's root, or, with no `ui` surface, the stamp is older than
  `defaults.facts.maxAgeDays`; Assessment A, the writer and the directions agent; `design-harness
  evaluate-copy` (the paragraph); on a `ui` surface, a line that states a fact of the
  product's domain, where „Design-run instructions" name no other source.
- **When absent:** a warning in `config show` on a `site` surface (setup writes no facts for a
  `ui` surface); the catch-up writes the file; any other run on a site says so at step 4 and
  writes no claim it cannot rest on a fact.

### The persona cards, `audience/personas.md` (`personas`)

- **Holds:** one card per visitor: a `## <visitor>` heading, `Market: <market>.` (a
  lower-case country code, or `worldwide`: a card for every market), who
  they are, what they do today instead, their objection, how they arrive, several
  answers to one of them a bullet each. „A lens, not evidence": no page cites a card as
  evidence.
- **Written by:** setup; the owner.
- **Read by:** the directions agent of a new page but the homepage (`docs/site/page.md` → 3: the
  cards of the market the site is for) and the voice digest, for its segments. A `ui` surface's runs
  read none of the audience records: their readers' paragraph is the instructions' or `PRODUCT.md` →
  Users'.
- **When absent:** a warning in `config show` on a `site` surface; a new page
  rests on „Users" in `PRODUCT.md`.

### The voice digest, `audience/voice.md` (`voice`)

- **Holds:** the stamp (export day, the days covered, rows per kind of source, the
  source, the mapping it was counted with), why they said no counted per segment, the
  nos before the pitch apart from those after it, what frustrates them about today's way
  by theme, objections by theme, what decided a demo or a purchase, the words they used,
  what the digest does not say; no names, organisations, towns, phone numbers, e-mails or
  registry numbers.
- **Written by:** `/design-harness:improve-site` where its note names exports of what
  customers said (`docs/site/voice.md`), and nothing else.
- **Read by:** the directions agent of a new page but the homepage, as committed in the run's own
  tree (`docs/site/page.md` → 3).
- **When absent, or older than `defaults.voice.maxAgeMonths`:** not checked by `config
  show` (it is optional). A new page rests on the product facts and the persona cards
  only, and the report says so.

### The blind readers' paragraphs, `audience/reader.md` (`reader`)

- **Holds:** `## headline`, `## piece`, `## section`, `## understand`: one second-person
  paragraph each, naming no product.
- **Written by:** setup, from the first persona card; the owner.
- **Read by:** `design-harness blind-read`, which puts the paragraph of its question's
  kind in front of a persona question, and every reader the site procedure starts as a
  visitor, by the paragraph its passage names.
- **When absent:** a warning in `config show` on a `site` surface (a `ui` surface's
  readers take their paragraph from its instructions or `PRODUCT.md` → Users); a persona
  question stops naming the file, and the run goes on without those readers and says so.

### The audience folder, `audience/` (`audience`)

Not a record of its own: the folder of `personas.md`, `voice.md` and `reader.md`.
`recordPaths.audience` moves all three at once; a record's own key wins over it.

### The calibration gallery, `calibration/` (`calibration`)

- **Holds:** `README.md` (a line per picture on why it is there, grouped by verdict) and one folder
  per verdict, `defaults.calibration.verdictFolders`: `approved/`, a look the owner kept, which no
  run files by itself; `references/`, crops of the craft bar's sites; one folder per reaction that
  turned a page, a section or a picture down; `anchors/`, which an earlier version filed and no run
  reads; and any folder a run or `/design-harness:lessons` names for a reaction none of them names
  (`docs/engine/steps.md` → 8). A `liked/` folder an earlier version made is read as `approved/`.
- **Written by:** setup (on a `site` surface the folders, the README and the craft bar's
  crops, which in a creation the homepage's build files; on a `ui` surface the README
  alone); a site run, as `docs/site/core.md` → 5 → „The owner's reactions" says, and where it
  replaces a craft-bar site taken from the plugin's list (`docs/site/readings.md`);
  `/design-harness:lessons`, on the owner's yes.
- **Read by:** the gallery reading (`docs/site/readings.md`); the picture agent (`approved/`).
- **When absent:** a warning in `config show`; with every verdict folder empty or
  absent the gallery reading is skipped and said so. A verdict folder is made when its first
  picture is filed.

### The copy examples, `copy-examples/<language>.md` (`copyExamples`)

- **Holds:** real headings and leads from sites first written in the language, each
  with its URL and the date it was read; and, in `interface/<language>.md`, real labels
  and short interface sentences from products first built in the language, read on what
  any visitor reaches without an account, each with its URL and the date it was read.
- **Written by:** the run that first needs them: `<language>.md` a site's, before the copy
  evaluator first runs in a language (`docs/site/copy.md` → „A language without examples"),
  `interface/<language>.md` a product UI's (`docs/ui/core.md` → 3 → „A language without
  interface examples").
- **Read by:** `<language>.md`, the site's writer and `design-harness evaluate-copy`;
  `interface/<language>.md`, whoever writes a `ui` surface's lines and `evaluate-copy
  --labels`.
- **When absent, or quoting no heading and lead (no label):** not checked by `config
  show`; the run fills it first.

### The image styles, `image-styles/` (`imageStyles`)

- **Holds:** `<style>.json` (description, prompt, rules, palette, default engine,
  aspect) with its references in `<style>/refs/` (`docs/site/pictures.md` → „Styles").
- **Written by:** a run that earns a style.
- **Read by:** `design-harness image` (`styles`, `generate <style>`, `adopt`, `train`,
  `animate`); the picture briefs.
- **When absent or empty:** not checked by `config show`; no style yet.

### The everyday section of a surface's `CLAUDE.md`

Not a record, and every run passes over it. It is for the project's ordinary sessions — a
feature, a fix, a component — which read only the `CLAUDE.md` files Claude Code loads
for the files they work on, and so never the surface's records unless a `CLAUDE.md`
names them.

- **Holds:** one section of `<root>/CLAUDE.md`, between the lines
  `<!-- design-harness:everyday begin <s>: … -->` and `<!-- design-harness:everyday end <s>
  -->`: the records to read before changing what a user sees, which requests go through the
  surface's improve command and which are built directly, what is looked at before a change is
  called done, and `/design-harness:lessons`, offered in the reply that makes a correction of
  the owner's to a design. The begin line carries the stamp of the text it was filled from,
  `(text <8 hex digits>)`. The rest of the file is the project's own.
- **Written by:** setup (`docs/engine/setup.md` → „The everyday section"): appended to a
  `CLAUDE.md` without it, the file made where there is none, and the section rewritten
  between its lines where it is there; then by each run that builds, where `config show`
  warns that it is missing or another version's (`docs/engine/steps.md` → 5 → „The everyday
  sections"); one with a single marker line is left as it is and named in the report.
- **Read by:** Claude Code, in every session of the project that works on the surface's
  files, but for the changes the owner asks a run for after its report: the section says so.
- **When absent:** `config show` warns, naming the file, as it does of a section with one of
  its two lines only or with another version's text. Nothing else changes.

## The plugin's defaults

Values every project gets, the same for all; `config show` prints them as `defaults`. A
project that needs a value to differ says so in `PRODUCT.md` → „Design-run instructions", and
the value it states replaces the default for the run (`docs/engine/steps.md` → 0 →
„The surface's own rules"); a viewport so named is passed to every capture tool with
`--viewports`.

- **`defaults.url`** — `http://localhost:{port}`, the URL setup writes.
- **`defaults.viewports.site`** — default `1366x768`, `390x844`; judging `1366x768`; wide
  `1920x1080`, `3840x2160`; owner none. Read by every capture tool's default viewports, the judging
  captures and readings, the wide checks (`docs/site/verification.md`) and the owner's-width checks,
  which are skipped and said so while `owner` is empty.
- **`defaults.viewports.ui`** — default `1440x900`, `390x844`; judging `1440x900`; no
  wide or owner viewports.
- **`defaults.viewports.readme`** — default `1280x800`, `390x844`; judging `1280x800`;
  no wide or owner viewports: a repository's page on a laptop and on a phone. Read by
  `design-harness md-preview`, each captured in GitHub's light and dark mode.
- **`defaults.canvasHex`** — `#ffffff`, the page's ground where `DESIGN.md` names no
  canvas colour; **`defaults.canvasTokens`** — the frontmatter colours read as the canvas,
  first found: `canvas`, `background`, `surface`, `paper`, `ground`.
- **`defaults.indexPage`** — `index`, the homepage's page name; **`defaults.samplePages`**
  — `["index"]`, the capture sample of a review of the whole site before the pages are read.
- **`defaults.facts.stampPattern`** — `Verified (?:against the code|by the owner):
  (?<date>\d{4}-\d{2}-\d{2})(?:, at commit (?<sha>[0-9a-f]+))?`, the facts' stamp line.
  A stamp it does not find counts as behind.
- **`defaults.facts.sitePattern`** — `Site (?<site>\S+) checked against these facts:
  (?<date>\d{4}-\d{2}-\d{2})(?:, at commit (?<sha>[0-9a-f]+))?`, the line a catch-up writes
  under the stamp for its site.
- **`defaults.facts.paragraphSection`** — `## In one paragraph`, the facts' section the
  product's paragraph is read from.
- **`defaults.facts.maxAgeDays`** — `60`: with no `ui` surface whose commits date the
  facts, a stamp older than this is reported.
- **`defaults.voice.maxAgeMonths`** — `2`; a digest older is reported.
- **`defaults.calibration.verdictFolders`** — `approved`, `references`, `too-quiet`,
  `too-loud`, `too-analogue`, `wireframe-like`, `anchors`. Read by the gallery reading and
  `design-harness blind-read --question gallery` (every folder but `anchors/`, its
  `anchors/sections/` included).
- **`defaults.craftBar.section`** — `The craft bar`, the start of `PRODUCT.md`'s heading
  the sites are read from.
- **`defaults.craftBar.collection`** — the plugin's list of very well-made sites, each with what it
  `sells`, its `tone` (`quiet` or `bold`, how strong its colour is), its `reach` (`close` to what
  visitors know, or its `own`) and, where its capture needs it, the `css` that hides a dialog.
  `design-harness craft-bar list` prints them; a setup takes two that suit, where the owner names
  none. They measure how finished the pages after the homepage and an improved page are, and are no
  source of a style. The plugin ships none of their pictures.
- **`defaults.craftBar.maxAgeDays`** — `30`: a capture this old is taken again, a seller's homepage
  kept in the project too; **`defaults.craftBar.minCrops`** — `6`, and
  **`defaults.craftBar.minCropSites`** — `2`: the crops' floor, that many crops from at least that
  many sites, under which `design-harness craft-bar` has a site's pictures cut again.
- **`defaults.copy.model`** — `claude-opus-5-5`; **`defaults.copy.maxRequests`** — `150`,
  the cap over which a copy file is refused before anything is sent;
  **`defaults.copy.readerSection`** — `## Users` and **`defaults.copy.voiceSection`** —
  `### Voice`, the sections of `PRODUCT.md` the copy is judged by.
- **`defaults.images.clipCap`** — `2` clips per brief.
- **`defaults.video.wideKB`** — `3000` and **`defaults.video.tallKB`** — `1500`, the
  largest file, in kilobytes, of a video section's wide and tall cut, each of its WebM and
  its MP4 alone, since a visitor's browser downloads one of them.
- **`defaults.detector.off`** — `ai-color-palette`: the detector's rules switched off on
  every surface's pages, a taste check that calls a page's colours AI-made (purple,
  violet or cyan gradients and accents, neon on a dark ground), where the look the owner
  picked decides them; and **`defaults.detector.offOnUi`** — `overused-font`,
  `monotonous-spacing`: those switched off besides on a `ui` surface's pages, taste checks
  for marketing pages that call an app's plain, consistent screens defects. Read by
  `design-harness detect-overlay` (`--rules-off` passes a whole list in place of both).
- **`defaults.instructionsSection`** — `Design-run instructions`, the heading of
  `PRODUCT.md` the engine reads at step 0.
- **`defaults.checkScripts`** — `check`, `typecheck`, `lint`, `test`, `build`: the
  scripts setup takes as `checks`, in this order.
- **`defaults.readme.file`** — `README.md`, the file a `readme` surface's run works
  on, in the surface's root, its case ignored.
- **`defaults.readme.readerSection`** — `Who reads the README`, the start of the
  `PRODUCT.md` heading that makes a records folder a README's, and the reader every
  judgement of a README is made for.
- **`defaults.readme.pictures`** — `pictures`, the folder under a `readme` surface's
  records where its run puts each picture's source and its light and dark files, and a
  moving picture's two moving ones.
- **`defaults.readme.maxPictureKB`** — `500`, the largest picture file a README run
  commits, in kilobytes.
- **`defaults.readme.columnWidth`** — `830`, the width in CSS pixels of the README's
  column on a repository's page at the judging viewport.

## Presets

`config show` merges two presets per surface, by name; both are plain data.

- **`surfaces.<s>.languagePreset`** (`lib/languages/<language>.mjs`): `code`, `name`,
  `diacritics` and `transcriptionNote` (the transcription question), `nbspRules` (where
  a plain space must be U+00A0), `abbreviations` (the copy evaluator's sentence
  splitting), `glyphSubset` and `requiredGlyphs` (a typeface's check), `signInWords` and
  `commonWords` (setup's detection), and the walker's words (`design-harness site-walks`):
  `sendWords` (a button whose label has a word beginning with one is never pressed),
  `backWords` (a button that goes back a step), `fillValues` (what it types into a form)
  and `fieldWords` (label words that say which of those a field takes).
- **`surfaces.<s>.frameworkPreset`** (`lib/frameworks/<preset>.mjs`, `astro` for an
  Astro surface, `none` for any other): `devToolbarCss` (hidden in every capture),
  `devOnlyStrips` (removed from a served page saved as a static file), `islandTag` (the
  element that wraps an interactive island), and `notes` — short rules for how the
  site's code rules apply in the framework (`docs/site/records.md` → „The code's
  rules").

A new preset is one file in that folder, with the keys of the others.

## The saved sign-ins

`design-harness login <surface>` saves the browser's storage state after sign-in (its cookies
and each origin's local storage) to `<main tree>/.design-harness/sign-in/<tree>/<surface>.json`,
one file per tree and surface, so two worktrees signed in as different accounts never share
one; a state saved on one port of a local server is loaded on another. The file **holds live
session cookies**: it is readable by its owner only, and `sign-in/` carries its own
`.gitignore` (`*`). No credential is written anywhere — not to the state file, a file of the
run, a log or the output — and `login` prints no account name. Signing in again replaces the
file; deleting it signs the tree out.

## The saved runs

`design-harness run` keeps each creation that is not over yet, and each of its jobs, in
`<main tree>/.design-harness/runs/<id>/`, so a later session can go on with it
(`docs/engine/saved-run.md`): the request in the owner's words, the finished steps, the owner's
answers, the worktree and branch, and a copy of the run's folder in the session's
scratchpad. The plugin's `keep-run` hook adds each answer the owner gives, and saves the
folder after it, after each agent's return and at the session's end. **An answer that may
hold a password or a key is never saved**, only that it was given: a resumed creation asks
for it again where a step still needs it. The record goes when the creation is over or the
owner throws it away; one that has reported and that nobody came back to goes after 14 days,
or once its branch is gone or merged, and that expiry never touches the branch. An improve
run is not saved: cut short, it is typed again and starts over.

**The computer stays awake while a creation works.** On a Mac `run` keeps it from going to sleep by
itself (`caffeinate`), from the creation's start until its report is saved (for a new site, until
the last pass that follows is: `docs/site/last-pass.md`), the owner stops it, or the Claude session
that works on it ends, and never for more than 12 hours after it last saved anything. A closed lid
still puts it to sleep. On any other machine nothing is held.
`DESIGN_HARNESS_KEEP_AWAKE=0` in the environment switches it off.

## The image keys

The two image generators' keys are the user's, not a project's: one file serves every
project, tree and worktree on the machine, outside every repository —
`~/.config/design-harness/keys.env` (`$XDG_CONFIG_HOME/design-harness/keys.env` where
that is set), `NAME=value` lines:

- `OPENAI_API_KEY` — the picture maker (`design-harness generate-image`; `design-harness
  context` then says `IMAGE_GEN_AVAILABLE`).
- `FAL_KEY` — `design-harness image` (generate, adopt, train, animate). fal's own key
  file, `~/.config/fal/key`, still counts after it.

`design-harness doctor` makes the file, empty and readable by its owner alone, where
there is none, and says of each key whether it is set and where, never its value;
`design-harness config show` gives the same as `imageKeys.OPENAI_API_KEY` and
`imageKeys.FAL_KEY` (`true` or `false`). The dispatcher gives each key the file holds to the
tool it starts, unless the environment already sets that key. **Claude never reads the file
and never asks for a key in the conversation**: the owner pastes each key into it. Without a
key, runs fall back as `docs/site/graphics.md` → „Without image generation" says.

## The commands the skills call

The owner starts skills; the skills, their agents and the hooks call `design-harness
<command>`. No command is meant for the owner's own terminal. The ones every procedure uses:

- `design-harness doctor` — the machine's prerequisites, one line each with what a run
  loses without it; makes the empty key file. A setup runs it.
- `design-harness setup`, `config show`, `login` — above.
- `design-harness docs path <name>` — a plugin doc's absolute path, to hand an agent
  (`engine/steps`, `site/core`, `ui/core` …).
- `design-harness docs reads <name>…` — the `Read` calls that load the named docs whole, one a
  line, a long doc in several ranges, to make all in one message; `skills/<name>` names a skill.
- `design-harness show <file>[::<label>]…` — opens a sheet or a picture in the system's
  picture viewer and prints its markdown link line to paste before the question; in a cloud
  session it says instead how to hand the files over; `--drop` forgets a sheet made for the
  owner that will not be shown.
- `design-harness help` — every tool, with the plugin root on its last line;
  `design-harness <tool> --help` — one tool's usage.

## What `config show` adds

Besides every key of the file, resolved: `settingsPath`, `projectRoot`, `mainTree` (the
parent of the git common dir), `tree` (the worktree's name, `main` in the main tree), `stateDir`
(`<main tree>/.design-harness/`, the tools' project state: the homepages of sellers like the
project's, the spend ledger, the pending image generations, what each site and README was last
checked against, the saved sign-ins and creations; `critique-storage` and `concept-seed` keep theirs
in the `.design-harness/` of the folder they run for, which git ignores too), `userStateDir`
(`~/.cache/design-harness/<project-slug>/`; the captures of the craft bar's sites are in
`~/.cache/design-harness/craft-bar/`, one store for every project), `port` (with `--port`),
`surface` (with `--surface`), `defaults`, and `imageKeys` („The image keys"). Per surface:

- `records` — the records folder as `records.folder` and every record's absolute path
  by its name;
- `urlFrom` (`url` or `urlCommand`) and, where `urlCommand` failed, `urlError`;
- `languagePreset` and `frameworkPreset` („Presets"); `framework`, the framework found
  in the root's `package.json` (`none` without one);
- `pagesDir`, the folder of routes (the framework's: `src/pages` for Astro, `src/routes`
  for SvelteKit, …; else the first of `src/pages`, `src/routes`, `src/app`,
  `app/routes`, `app`, `pages`, `routes`; else the root);
- `srcGlob`, the surface's source relative to the project root (`<root>/src/**`, or
  `<root>/**` without a `src` folder), which the non-breaking-space hook and
  `design-harness nbsp-diff` scope by;
- `everydayStamp`, which text its everyday section is filled from in this version;
- `viewports`, the kind's (`defaults.viewports.<kind>`); `canvasHex`, `DESIGN.md`'s
  canvas colour or `defaults.canvasHex`; `craftBar`, the sites of `PRODUCT.md` → „The
  craft bar".

## What a project may rely on

A project's own files — its commands, skills, agents and hooks, and its `CLAUDE.md`
files outside the everyday section — may name what this section lists, and nothing
else of the plugin. Nothing on the list is renamed, removed or given another meaning
except in a release whose tag's first number moves, with a section of the README,
„Upgrading from `<N>`.x", that names each old name and its new one; a project that pins a tag
(README → „Pin a version") meets such a change only when it moves the pin. An addition is
made in any release and joins the list in the same commit. Everything else changes in any
release: what happens inside a step, the numbering and headings below a step, the order of a
run's work, its agents, its questions and its stops. `tests/interface.test.mjs` fails when a
list here and the plugin disagree.

- **What a project's text may do with it.** Start a skill with its arguments, call a command, hand
  an agent a doc by its name, and write its records. A project's command that starts a run leaves
  the run to the skill: it does not restate the run's steps, cite a heading inside a doc, or
  describe what the run does on its way. A rule the project wants a run to follow is a line of its
  „Design-run instructions", which the run reads at step 0. The everyday section of a surface's
  `CLAUDE.md` is the plugin's text, rewritten by the plugin's runs, and is exempt.
- **The skills, with their arguments** as each skill's `argument-hint` gives them:
  - `/design-harness:create-site` `[note…]` and `/design-harness:create-readme` `[note…]`:
    a new one from nothing; where one exists, it is discarded first, on the owner's yes
  - `/design-harness:create-app` `[note…]`: a new app's main screens and look; where an app
    exists, a new look for its screens, on the owner's yes, what it does kept
  - `/design-harness:improve-site` `[note…]`, `/design-harness:improve-app` `[note…]` and
    `/design-harness:improve-readme` `[note…]`: with a note, what it asks; without one, the
    whole of it reviewed, a site and a README also brought back in step with the product
  - `/design-harness:lessons` `[surface]`: files the session's design lessons

  These seven are all the commands there are. A note is in the owner's words; it may
  name a page or a screen, and, where the project has several surfaces of the command's
  kind, the surface by its name in the settings.
- **What a run gives back.** A run that built ends with its work committed on its
  worktree's branch, merges that branch into the one the main tree has checked out, and
  reports: what it built, the branch, that it merged or why it could not, a preview link,
  and „what needs the owner". Once the owner says the work is done, a run that merged
  everything removes its worktree. A run started in a worktree the session already sat in
  merges nothing. A creation merges once, at its own report: each of its jobs commits on
  the creation's branch and returns to it, under `FOR THE CALLER:`, what the creation needs
  to go on.
- **The commands**, `design-harness <command>`, each with the options its `--help`
  prints: `setup`, `config`, `docs`, `doctor`, `help`; and the tools `context`,
  `concept-seed`, `critique-storage`, `generate-image`, `static-server`, `md-preview`,
  `doc-rules`, `readme-pictures`, `mock-shots`, `login`, `app-shots`, `app-reel`,
  `interaction-check`, `measure`, `load-speed`, `crop`, `page-mock`, `page-text`,
  `link-check`, `page-set`, `option-sheet`, `show`, `lightest-pixel`,
  `contrast`, `glare`, `vision`, `detect-overlay`, `site-walks`, `blind-read`, `find-path`,
  `blind-set`, `evaluate-copy`, `craft-bar`, `sellers`, `openai-usage`, `image`, `prepare-web`,
  `footage`, `depth`, `composite-masked`, `nbsp-diff`, `sync-check`, `run`, `discard`,
  `wait-files`.
- **Kept, and used by no run of the plugin any more**, for a project that calls them, until a later
  major release: the command `blind-set`, the questions `rank`, `section-rank`, `likeness` and
  `headline` of `blind-read` with the paragraph `## headline` of `reader.md`, the parts `sections`,
  `section-crops` and `page:<kind>` of `craft-bar`, its `ambition` with the notes it reads, and the
  gallery's `anchors/`.
- **The docs**, by the names `design-harness docs path <name>` takes, to hand an agent whole:
  `engine/assessments`, `engine/conduct`, `engine/create`, `engine/deputy`, `engine/directions`,
  `engine/fixes`, `engine/improve`, `engine/methods`, `engine/refuse`, `engine/saved-run`,
  `engine/setup`, `engine/steps`, `how-it-works`, `maintaining`, `readme/core`, `readme/run`,
  `readme/setup`, `settings`, `site/app-pictures`, `site/copy`, `site/core`, `site/facts`,
  `site/graphics`, `site/improve`, `site/interactive`, `site/last-pass`, `site/look`, `site/page`,
  `site/pictures`, `site/readings`, `site/records`, `site/setup`, `site/structure`, `site/sync`,
  `site/verification`, `site/voice`, `ui/core`, `ui/create`, `ui/new-look`,
  `ui/new-look-screens`, `ui/run`, `ui/second-area`, `ui/setup`, `ui/whole-surface`. The name is
  stable; a heading or a step number inside the doc is not.
- **The settings file**, `design-harness.json`, version 2, written by `setup` alone,
  save that `discard` takes out the entry of what it discards; a project reads it
  through `design-harness config show`, whose output this doc describes („What
  `config show` adds").
- **The records**: each record's name and default path in the layout (above, „The
  records"), and what the plugin reads in them by name —
  - every `##` and `###` heading a record's template writes (`setup/templates/`:
    `PRODUCT.template.md`, `ui-PRODUCT.template.md`, `IDENTITY.template.md`,
    `product-facts.template.md`, `reader.template.md`, `readme-PRODUCT.template.md`),
    „The craft bar", „Design-run instructions" and „Who reads the README" among them;
  - in a `readme` surface's `DESIGN.md`, the frontmatter's `colors:` and `typography:`
    tokens by name, each colour's dark-mode twin by its name and `-dark`;
  - in `PRODUCT.md`, the marker `<!-- design-harness:product-schema 1 -->` (an earlier
    version wrote `<!-- impeccable:product-schema 1 -->`, read the same) and, in
    „Design-run instructions", the bullets that open `**A second area: <name>**`;
  - in `IDENTITY.md`, the „Pages" table, whose head is `| Page | Path | What it argues |`;
  - in the product facts, the title `# What <product> does …`, the stamp line
    (`defaults.facts.stampPattern`), the „Stage" line, the „Read from" line and a
    catch-up's line for its site (`defaults.facts.sitePattern`);
  - in the persona cards, each card's `Market:` line;
  - in a surface's `CLAUDE.md`, the everyday section's two marker lines.
- **The steps a rule of „Design-run instructions" is filed under**, as its `###`
  heading names them: `0 — Scope`, `1 — Worktree`, `2 — Capture`, `3 — Diagnose`,
  `4 — Print the recommendation`, `5 — Build`, `6 — Verify`, `7 — Report`,
  `8 — Learnings` — the number binds the rule to the step, and the words after it open
  the step's heading in `docs/engine/steps.md`. The numbers and these words are stable;
  the sub-steps (`2b`, `2c` …), their items and their headings are not.
