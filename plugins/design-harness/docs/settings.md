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

- **Writing it.** `design-harness setup` detects the project's surfaces and writes the
  file; the owner is asked only about what it could not settle (below, „Writing the
  settings"). Step 0 of `/design-harness:improve` and
  `/design-harness:lessons`, and a setup, write it when the file is missing, is version 1, or
  records a path that is gone; `/design-harness:improve`'s also adds a surface made since it was
  written, and `/design-harness:create-site` adds such a site it is to replace. Nobody
  edits it, reads it or checks it by hand: a correction is an answer to a skill's
  question, and setup rewrites the file.
- **Reading it.** Every step resolves the settings once, with `design-harness config
  show --surface <s> --port auto`, and names values by their dotted path
  (`surfaces.<s>.start`); nothing re-reads `design-harness.json`. The output has the
  records resolved to absolute paths, the defaults and presets merged, and `{port}` and
  `{tree}` filled (below, „What `config show` adds").
- **Checking it.** `design-harness config show` checks the file before it prints
  anything: against `schema/design-harness.schema.json` and the checks the schema cannot
  express (a language preset exists for each surface's language; `signIn` is a `ui`
  surface's), then every path the file records and every record of the layout. A
  missing folder or `recordPaths` entry is an error that says to write the settings
  again. A missing `PRODUCT.md` is a warning naming the surface: a run of
  `/design-harness:improve` on it writes its records first (`docs/engine/setup.md`) — an error only with `--surface`
  naming that very surface, so a run is never stopped by another surface's missing
  records. A missing record with a fallback is a warning, and so is a surface whose
  `<root>/CLAUDE.md` lacks its everyday section or holds another version's (below, „The everyday section of a
  surface's `CLAUDE.md`"); warnings go to standard
  error, the named surface's alone with `--surface`. A record that is normally absent
  until a run fills it is not checked. On an error nothing is printed on standard
  output and the command exits 1. It also has git ignore
  the folders runs write into a tree („How setup detects", item 5). `design-harness
  doctor` reports the file's state on its last line: missing, version 1, invalid, stale
  (a recorded path gone), a surface with no records, or ok.
- **Paths** in the file are relative to the project root, never absolute.
- **What has no setting.** How a run goes is its arguments' — a scope, a note,
  `--spec <file>`, `--verify <spec file>`, `auto` (`skills/improve/SKILL.md` → „Arguments") — and its
  records', never a setting: a spec file lies wherever its argument puts it, and a rule a
  project wants every run to follow is a line of its „Design-run instructions".
- **Adding a key** is done in four places: the schema, its detection in
  `lib/setup.mjs`, this doc and the fixture
  settings file `tests/fixtures/profile/design-harness.json`, which sets every key
  (`tests/config.test.mjs` fails otherwise); `lib/settingsDoc.test.mjs` fails when a key,
  a record or a default has no entry here. A key is added only for what setup can
  detect or must ask and what differs between projects; anything else is a default.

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
„The engine" is `docs/engine/steps.md`; „the site procedure" is `docs/site/*.md`, and
„the product-UI procedure" `docs/ui/*.md`, each started by `/design-harness:improve`.

### `version`

- **Type:** the number `2`. Required.
- **Setup:** writes it.
- **Read by:** the loader. A file without `version` is the hand-written profile of
  design-harness 1.x: the loader refuses it, saying to write the settings again, and
  setup replaces it (below, „A version-1 file").

### `surfaces`

- **Type:** object of at least one surface, keyed by a name (`^[a-z][a-z0-9-]*$`).
- **Setup:** one entry per surface it detects and the owner keeps. The name is the one
  the current file gives the same folder; else the folder's name; else, for the project
  root, `web` for a site and `app` for anything else. A README's surface is named by its
  records folder instead: the name the current file gives it, else `readme`.
- **Read by:** every command that takes `--surface <s>`; a design run of
  `/design-harness:improve` takes the only surface where none is named, else the one the note
  names or is about (`skills/improve/SKILL.md` → „Step 0", item 3), and a sync the site or README named, else every site and README that is made and set up (→ „A sync, or a design run"). Below, `<s>` is a surface's name.

### `surfaces.<s>.kind`

- **Type:** `"site"`, `"ui"` or `"readme"`. Required.
- **Setup:** `readme` where the records are a README's — a `PRODUCT.md` with a heading,
  at level 2 or 3, that opens with `defaults.readme.readerSection` („Who reads the
  README"); `site` where the records describe a marketing site — an `IDENTITY.md` in
  the records folder, or a `PRODUCT.md` that names a visitor and a conversion path (a
  trial, a sign-up, a demo, a purchase, pricing); `ui` otherwise. With no records in
  the surface's folder the kind is a guess, and **unsure** („Writing the settings").
- **Read by:** `/design-harness:improve`'s routing: a `site` surface runs the marketing
  procedure (`docs/site/run.md`: the argument, the look, the compositions); a `ui`
  surface runs the product-UI procedure (`docs/ui/run.md`); a `readme` surface runs the
  README procedure (`docs/readme/run.md`: the repository's README as GitHub shows it,
  its text and its pictures). A site for end users that sells nothing — a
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
- **Setup:** for each record not found in the layout, the place it is found instead:
  first the current file's own `recordPaths` (or, in a version-1 file, its record keys —
  `product.factsFile`, `audience.*File`, `calibration.dir`, `copy.examplesDir`,
  `images.stylesDir`), then where design-harness 1.x put it (`docs/product-facts.md`,
  `docs/design/audience/`, `docs/design/site-calibration/`, `docs/design/copy-examples/`,
  `docs/design/image-styles/`). Only a path that exists is recorded.
- **Read by:** the loader. `config show`'s check: each path must exist; one that is gone
  makes the file stale, and step 0 writes it again.

### `surfaces.<s>.start`

- **Type:** string, a shell command run from the project root, or `null`. Required.
  Placeholders `{port}` (a free port the run picks, `config show --port auto`) and
  `{tree}` (the worktree's name, `main` in the main tree).
- **Setup:** the surface's `dev` script, through the project's package manager (the
  first lockfile from the surface's folder up to the project root: pnpm, yarn, bun,
  else npm), with `--port {port}`: `npm --prefix <root> run dev -- --port {port}`. A
  surface with a `package.json` and no `dev` script is **unsure** of it.
- **Read by:** the engine's step 1 (`docs/engine/steps.md` → 1 → „The surface's dev
  server"): where no server answers at the surface's URL, the run starts this command
  in the background with `{port}` and `{tree}` filled, waits for it with `config show
  --surface <s> --port <that port> --wait 90` (the URL resolved again until a server
  answers there), and stops the server before the report unless the report's preview
  link points at it (under `auto`, in every case).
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
- **Setup:** never detected: kept from the current file (or a version-1 file's
  `devServer.urlCommand`), else set by the owner's answer. For a project whose
  worktrees get their own server address.
- **Its contract.** Run with `{tree}` and `{port}` filled — the port `config show
  --port` was given, the one the run starts `start` on where nothing answers — it prints,
  as its last line, the URL at which the tree's server answers: one already running for
  the tree, wherever the project's tooling put it, or the one `start` serves on `{port}`,
  as the project reaches it (a host name of its own, a path). Where no server answers, it
  exits non-zero with the reason on its error output. The fixture's
  (`tests/fixtures/profile/scripts/dev-url.mjs`, `node scripts/dev-url.mjs {tree}
  {port}`) prints `http://<tree>.app.localhost:<port>`, the per-tree host name its app
  is reached by.
- **Read by:** `config show`, which runs it and prints the last line it prints as
  `surfaces.<s>.url` (with `urlFrom: urlCommand`). A command that needs `{port}` is run
  only when a port is given (`config show --port`): without one, `url` is `null`, with
  no warning and no `urlError`. Where it exits non-zero, `url` is
  `null` and the reason is `urlError`; the engine's step 1 then starts `start` and waits
  with `config show --surface <s> --port <that port> --wait 90`, which runs it again
  until a server answers at the URL it prints, and stops only where the server still does not
  answer (`docs/engine/steps.md` → 1 → „The surface's dev server").
- **When `null`:** `url` with its placeholders filled.

### `surfaces.<s>.language`

- **Type:** a language code (`^[a-z]{2,3}$`) naming a preset in `lib/languages/`
  (`en`, `cs`). Required.
- **Setup:** the `lang` of the `<html>` element of a built page (`dist/index.html` and
  the like), else of a source page or layout; else the records' language, by the
  presets' `commonWords` in `PRODUCT.md` and `DESIGN.md`; else **unsure**, and asked
  (setup `--yes` without it stops and names the key).
- **Read by:** the loader, which merges the preset as `surfaces.<s>.languagePreset`
  („Presets"); the copy, written in it (`docs/site/core.md` → 3; `docs/site/page.md` →
  3 → „Hooks"); `design-harness evaluate-copy` (its `--lang` default and the copy
  examples file `copy-examples/<language>.md`, or `copy-examples/interface/<language>.md`
  for `--labels`); `design-harness blind-read` and
  `design-harness find-path` (the line telling a reader the language); the non-breaking-space hook and `design-harness
  nbsp-diff` (`nbspRules`); a typeface's glyph check (`docs/site/records.md` → „The
  code's rules"); `design-harness site-walks` (the send words it never presses, the
  values it fills a form with). A code with no preset fails `config show`'s check,
  naming the known ones.

### `surfaces.<s>.checks`

- **Type:** array of shell commands run from the project root (placeholders as
  `start`). Required (may be `[]`).
- **Setup:** the surface's `package.json` scripts named `check`, `typecheck`, `lint`,
  `test` and `build` (`defaults.checkScripts`), in that order, through the package
  manager; on a `readme` surface, `[]`: its run checks the README with `design-harness
  doc-rules`, which no setting names.
- **Read by:** the engine after every build phase, or group of phases built side by side (step 5), and before reporting.
- **When `[]`:** nothing is checked; the report says so.

### `surfaces.<s>.signIn`

- **Type:** string, the sign-in page's path (`/login`), or `null`. `ui` surfaces only.
  **Default:** `null`.
- **Setup:** a route named `login` or `signin` in the surface's routes folder — a file
  or folder of that name, route groups and `+page` files aside — or one of the language
  preset's `signInWords`; else a route literal of that name in the source (`path:
  '/login'`); else `null`, and on a `ui` surface **unsure**: the app may sign in
  elsewhere, or sign no one in.
- **Read by:** `design-harness login <surface>`, which opens this page, signs in —
  as the account it is given (`--user`, `--password`: it fills the first visible
  e-mail or text field and the password field, sends the form and waits for a page
  that is not this one), or by the owner in a headed browser — and saves the browser
  state for the tree (below, „What `config show` adds" → `stateDir`). Then the
  browser tools run with `--surface <s>` (`app-shots`, `measure`, `detect-overlay`,
  `site-walks`, `find-path`, `mock-shots` against a running server) load that state before their first page,
  so the product-UI procedure, and a site's composed captures of the product
  (`docs/site/app-pictures.md`), capture signed-in screens; a tool with no saved state
  for its tree stops (exit 3) naming `design-harness login <s>`, and a page that lands
  on this path — the app has expired the state — stops it the same way, its pictures
  removed. `--signed-out` on a tool captures as an anonymous visitor (this page
  itself, a public page).
- **When `null`:** the surface signs no one in, or its sign-in page is unknown; a run
  captures what an anonymous visitor sees. `design-harness login <s> --path <page>`
  still saves a state, which the tools then load — but cannot tell expired.

## How setup detects

`design-harness setup (--dry-run | --yes) [--surface <name>] [--json] [--set
<s>.<key>=<value>]... [--drop <s>]...` — its usage in full is `design-harness setup
--help`. It asks no one: the skills ask („Writing the settings").

1. **It scans the project** to a depth of four folders (skipping hidden folders,
   `node_modules`, build output and `public`): every `package.json` whose dependencies
   name a web framework is a surface's root; the project root is one only when it is
   the only one or has a `dev` script of its own. Every folder holding `PRODUCT.md` or
   `DESIGN.md` is a records folder: the surface it lies in takes it (the one holding
   `PRODUCT.md` first, then the shallowest); one in no surface belongs to the project's
   single surface where there is one, and is a surface of its own otherwise. A records
   folder with a `PRODUCT.md` of its own inside a surface whose records are another
   folder is a second product served without a framework package of its own (a worker,
   a generated site), and a surface of its own. A README's records folder (its
   `PRODUCT.md` has „Who reads the README", `defaults.readme.readerSection`) is set
   aside first: it is always a `readme` surface of its own, never another surface's
   records, named by the name the current file gives the same records folder, else
   `readme`.
2. **Per surface** it detects each key as its entry above says, keeps where each value
   came from, and lists as `unsure` the values it could not settle: the `kind` of a
   surface with no records, a `language` nothing states, a `ui` surface's `signIn` no
   route names, the `start` of a package with no `dev` script. A value the current file
   holds, or one given with `--set`, is never unsure.
3. **A second run** keeps every value of the current file that still holds — the
   owner's corrections survive — and detects again only a folder or a record path that
   is gone, and a surface the file does not have. With `--surface <name>` only that
   surface is detected; the file's other surfaces are kept.
4. **`--dry-run`** prints each surface's values with where each came from, which are
   unsure, and any problem that would stop it being written (`to correct: …`: a value
   missing, an unknown preset, a folder that is not there); `--json` prints the same as
   JSON (`surfaces.<s>.settings`, `.from`, `.unsure`, `.problems`). It writes nothing.
5. **`--yes`** writes `design-harness.json`, each `--set` applied and each `--drop`
   surface left out, and prints it, then any warning of the check `config show` makes.
   A surface with a problem stops it, naming the key, and nothing is written. It also
   has git ignore the folders design runs write into a tree — the state folder
   `.design-harness/`, playwright-cli's `.playwright-cli/` and the runs' worktrees,
   `.claude/worktrees/` — where the project does not already:
   it adds them to the clone's own `.git/info/exclude` (every worktree of the clone
   reads it; no tracked file changes) and says so; `design-harness config show`, which
   every run's step 0 runs, does the same, so a clone that received a current settings
   file and never ran `setup` ignores them too.

## Writing the settings

The one way the settings file is written — by a setup (`docs/engine/setup.md`), and by step 0 of
any skill that finds it missing, version 1 or stale (`config show` fails saying to
write it again), and by step 0 of `/design-harness:improve` where the request is about a surface
added since the file was written (`skills/improve/SKILL.md` → „Step 0", item 2), or by
`/design-harness:create-site` for such a site it is to replace (`docs/engine/create.md` → 0, item 2). From the project root:

1. **Detect.** `design-harness setup --dry-run --json` (with `--surface <s>` where only
   that surface is to be detected, the others kept).
2. **Ask only what is unsure.** A surface with nothing unsure and no problem is written
   as detected, without a question. Each unsure value is one `AskUserQuestion`
   question naming the surface's folder, four questions to a call; the `kind`
   questions go first, in a call of their own, since a surface left out there is asked
   nothing more:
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
   other), so its description says „Picking this answers „<the first option>": to
   answer, type under Other instead."; picked, it is answered as the first option
   (`null`, as the detection of an unsure value stands under `auto`). A question
   whose answer may be typed says so in its own text, and no other option points to
   „Other". These questions mark no option „(Recommended)" (save the `kind` question's detected
   kind): setup found nothing to recommend, so the options are the answers, in the order
   given. A detected value the owner corrects unasked („the app is in `packages/app`") is a
   correction too.
3. **Write.** `design-harness setup --yes`, each answer as `--set <s>.<key>=<value>`
   and each surface left out as `--drop <s>`. A problem it names is fixed by asking
   that one value, never by editing the file.
4. **Say what was written**, one line per surface — its name, kind, folder and how it
   is served — so the owner can correct anything in their next message; a correction is
   one more `setup --yes --set …`.

**Under `auto`** nothing is asked: `design-harness setup --yes` takes the detection,
and an unsure `language` (the one value with no default) stops the run, naming the key.

### A version-1 file

A file without `version` — the hand-written profile of design-harness 1.x — is
replaced. It is kept as `<main tree>/.design-harness/design-harness.v1.json`. From it,
setup takes the surface names (by root), each surface's `devServer.urlCommand`, the
record keys (as `recordPaths` candidates) and the language where none is detected. What
the settings file does not hold is printed, each with where it belongs now: the craft
bar's sites → `PRODUCT.md` → „The craft bar"; `siteRules` → `PRODUCT.md` →
„Design-run instructions"; `product.oneParagraph` → the product facts → „In one
paragraph"; `canvasHex` → `DESIGN.md`'s frontmatter colour `canvas`; and every hook,
walks or login module, capture command, extra copy mode and counts command as dropped,
with the built-in behaviour that replaces it („What 1.0.0's extension points became").
Setup does not edit the records: moving those values in is the owner's (or a migration
run's) work.

## The records

The layout, per surface, under its records folder (`surfaces.<s>.records`); any record
may live elsewhere, named in `surfaces.<s>.recordPaths`:

```
<records>/PRODUCT.md              who it is for, what may be claimed, Voice, the trust list,
                                  „What binds every design direction", „The craft bar",
                                  „Design-run instructions"
<records>/DESIGN.md               the look as built (or the app's design rules), in the DESIGN.md format
<records>/IDENTITY.md             site surfaces only: line 1 `look: …`, „Pages", „Fixed and open"
<records>/product-facts.md        the stamp line, what the product does, may claim, never does
<records>/audience/personas.md    persona cards
<records>/audience/voice.md       optional: the counted voice digest
<records>/audience/reader.md      the blind readers' persona paragraphs, by question kind
<records>/calibration/            the gallery: README.md and the verdict folders
<records>/copy-examples/<lang>.md native headings and leads, filled by the engine on first need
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
record holds, who writes it, which step reads it, and the fallback when it is absent;
what each holds in full is `docs/site/records.md`, and for a `readme` surface
`docs/readme/run.md` → „The records".

### `PRODUCT.md` (`product`)

- **Holds:** the product schema (marker `<!-- design-harness:product-schema 1 -->`):
  Platform, Stack, what the file binds, „What binds every design direction", Users,
  Product Purpose, Positioning, Operating Context, Capabilities and Constraints, Brand
  Commitments (Perception checks, Trust is content, Voice, Pictures), Evidence on Hand,
  Product Principles, Accessibility & Inclusion — and sections of the plugin's:
  - **„Usage figures"**, on a `ui` surface — how much a user enters and how often: what
    a user brings when they start, how often the main job is done and how many each
    time, one bullet per figure with who gave it and when, or the file it is quoted from. A figure names no customer
    and leaves test accounts out. Read by a product-UI run wherever an answer turns on
    how much the users enter or how often (`docs/ui/core.md` → 3 → „Usage figures"),
    and for the amount each path reader's task carries (→ 3 → „The path reader").
    **Absent, open or none recorded:** the run takes a figure from the note or elsewhere in the
    records where one is given; a recommendation made without one says so and names
    the figure, and the report gives the line for this section, for the owner to fill
    in.
  - **„The craft bar"** — the sites this one's craft is held to, one URL per bullet,
    each with who picked it and when, and the owner's reason where the owner gave one
    (`- https://example.com/ (picked by the owner, <date>)`). The one list of them:
    `config show` prints its sites as `surfaces.<s>.craftBar`, a host with its path
    where it has one. Read by `design-harness craft-bar` (what it snapshots and saves),
    the run's look at the craft bar (`docs/site/core.md` → 3), the section lists
    (`docs/site/core.md` → 2b, item 7) and the register of a run's arguments
    (`docs/site/page.md` → 3 → „The register"). **Absent or empty:** the run looks at no craft
    bar; the register is read from the copy examples; the section lists, crops, section crops and type tables are skipped and step 4
    says so, and the craft-bar readings place nothing.
  - **„Design-run instructions"** — the project's own rules every design run of the
    surface follows, beyond the plugin's procedure: a rule that binds the whole run as a
    bullet, a rule that binds one step under a `###` heading naming the step (`### 3 —
    Diagnose`). It is where a project says which other files of its own a run must read
    (its product principles, its component library's rules, its support replies' rules)
    and, on a `ui` surface, what `docs/ui/core.md` → „The project's own files" leaves to
    it: the accounts each state is captured as, the throwaway accounts a walk that
    finishes a task may change and what each is made with (`docs/ui/core.md` → 3 →
    „Finishing a task"), a judging
    viewport of its own, a
    whole-surface run's sample, a second area of the surface
    (`docs/ui/second-area.md`), the implementation skill and the sections each step
    reads, the source of the domain's facts, the token source, where the surface's
    e-mails are built and where the text of those the repository does not hold is kept
    (`docs/ui/core.md` → „The surface's e-mails"). A value it states for a
    rule replaces the plugin's default for the run („The plugin's defaults"). Read by
    the engine at step 0 and held through the run, each rule applied at the step its
    heading names. Written by the owner, and by `/design-harness:lessons`
    (`docs/engine/steps.md` → 8) when a lesson of the session is a project-specific
    procedural rule the owner approves. **Absent:** nothing is added; where the procedure
    leaves a choice to the project's rules, its default applies.
- **Written by:** setup — on a `site` surface from the owner's
  interview (open slots as `Open — needs the owner`), on a `ui` surface drafted from the
  app's code and what the owner answers; then the owner, and `/design-harness:lessons`
  only on the owner's „Write it" to a criterion or a procedural rule it proposes, in
  the owner's words (`docs/engine/steps.md` → 8; `docs/site/records.md` → „Four
  places"); and on a `site` surface a sync, which, where the owner answers that a
  customer's quote comes off the page, takes out the lines that list it („Trust is content", and
  „Evidence on Hand" where it lists it) and writes a slot it was the only proof of absent,
  with testimonials named absent in „Evidence on Hand" where the file has that section, and
  which, where it writes the facts' „Stage" line or finds the facts already hold a changed
  one, words Users' outcome for that stage, and Product Purpose's site's job where it states
  that outcome (`docs/site/sync.md` → „Step 6 — Build"), merged into the owner's branch when the sync
  reports.
- **Read by:** every run of the surface (the user or visitor, the honesty rules, the
  craft bar, the instructions). On a `site` surface: the trust list, Assessment A and the
  writer (`docs/site/core.md` → 3), `design-harness evaluate-copy` („Users" and „Voice",
  `defaults.copy.readerSection` and `defaults.copy.voiceSection`). On a `ui` surface
  (`docs/ui/run.md`, `docs/ui/core.md`): step 0 of the run; Assessment A
  (Users, Product Principles, Brand Commitments, „What binds every design direction");
  the usage figures (`docs/ui/core.md` → 3 → „Usage figures");
  the copy reader's paragraph, written from Users where the instructions give none
  (`docs/ui/core.md` → 3 → „The copy reader"); `evaluate-copy`, which judges a sentence by
  Users and Voice, or — where the surface's `PRODUCT.md` has no Voice section — as
  interface text, with `--context` and the writing rules the instructions name as
  `--rules-file` and `--rules-section`, and a screen's labels as interface text with those
  same rules, whatever the Voice (`--labels`; `docs/ui/core.md` → 4).
- **When absent:** `config show` warns, naming the surface, and
  `config show --surface <s>` on that surface fails: a run on it sets it up first
  (`skills/improve/SKILL.md` → „A surface not set up yet"). A run on another surface goes on.

### `DESIGN.md` (`design`)

- **Holds:** the DESIGN.md format (`docs/engine/setup.md` → „`DESIGN.md`"): YAML frontmatter of tokens, then the
  look as built (a site) or the app's design rules (a `ui` surface), naming no code. The
  frontmatter colour `canvas` (else `background`, `surface`, `paper` or `ground`,
  `defaults.canvasTokens`) is the page's ground, `surfaces.<s>.canvasHex`.
- **Written by:** on a `ui` surface whose app is built, its setup, from
  the app as built; on a site, the first build of a look; then every build that changes it
  (`docs/site/records.md` → „`DESIGN.md`"); `/design-harness:lessons`, a token
  the owner approves (`docs/engine/steps.md` → 8).
- **Read by:** the implementer and every fix within the look; Assessment A, as the
  incumbent design; the engine's `auto` rule check; `design-harness lightest-pixel` (the
  canvas). On a `ui` surface it is also the implementer's skill where „Design-run
  instructions" name no implementation skill (`docs/ui/core.md` → 5), and a surface-wide
  change rewrites its rule with the token source (`docs/ui/core.md` → 5 → „A surface-wide
  change").
- **When absent:** a warning in `config show`; a run on a new surface has no look to
  keep and builds the one the owner picks; the canvas is `defaults.canvasHex`.

### `IDENTITY.md` (`identity`)

- **Holds:** site surfaces only. Line 1 the look's mode (`look: exploring` | `look:
  settled <date>`); „Pages", one row per page with its `composition:` mode; „Fixed and
  open"; „Built so far"; the look by part.
- **Written by:** setup (a stub: `look: exploring`); the builds;
  the settle question (`docs/site/settle.md`); a creation that replaces the site
  (`docs/engine/create.md` → 2b).
- **Read by:** step 0 of every site run — the routing (`docs/site/run.md` →
  „Two modes"); setup (its presence makes a surface a `site`).
- **When absent:** a warning in `config show`; a site run reads the look as
  `exploring` with no page settled, and the first build writes the file.

### The product facts, `product-facts.md` (`facts`)

- **Holds:** the title `# What <product> does — …` (the product's name is read from
  it), the stamp line (matched by `defaults.facts.stampPattern`), the „Stage" line (what a
  visitor can do today: `Stage: launched`, `Stage: early access` or `Stage: waitlist`,
  then its date; `being built` and `an idea`, written earlier, read as early access), the „Read
  from" line (`Read from: <a link, a folder or a file>.`, or `Read from: nowhere else.`: where
  the product's own words are, for a site whose project does not hold the product), „In one paragraph"
  (the product's paragraph for prompts, `defaults.facts.paragraphSection`), „Plans and
  price", „What it does", „What the product never does", „What the visitor has today,
  and what they believe", the benefits `B1`…`Bn`, „Ranking" (per page), „Checkable
  numbers", „Open — needs the owner".
- **Written by:** setup on a site (minimal, an owner-dated stamp); then
  a sync (`/design-harness:improve` with no request), on the branch that brings the pages up to date with them, merged into the owner's
  branch when it reports (`docs/site/sync.md`), which also writes under the stamp the line that says
  what its site was last checked against (`defaults.facts.sitePattern`); or
  `/design-harness:improve <s> refresh the facts`, the facts alone, with the owner's yes. No
  design run starts either. A design run makes two edits besides: settling the homepage
  writes its „Ranking" line where none is set (`docs/site/settle.md` → „The product facts' ranking"),
  and a run that writes several arguments adds, with its build, what the facts lacked: what
  frustrates a visitor, marked as drafted, the selling points it read in the product's own
  docs, each with its file, and the „Read from" line, and puts the owner's words in place of
  a drafted frustration they corrected at the arguments' question, or takes out one they
  struck (`docs/site/page.md` → 5).
- **Read by:** the facts check (`docs/site/core.md` → 1): a run refreshes nothing and
  reports staleness, naming `/design-harness:improve <s>` with nothing after it, a sync — when the stamp's commit is older than commits touching any `ui` surface's root
  (its `CLAUDE.md` aside), or, with no `ui` surface, when the stamp is older than
  `defaults.facts.maxAgeDays`, unless `design-harness sync-check` says the site is `in-step`
  — and goes on; Assessment A and the writer, save of several arguments
  (`docs/site/page.md` → 3 → „The stranger's brief"); the hooks
  agent; the substance test; `design-harness evaluate-copy` (the paragraph). On a `ui`
  surface: the source of a line that states a fact of the product's domain, where „Design-run
  instructions" name no other (`docs/ui/core.md` → 4).
- **When absent:** a warning in `config show`; the run says so at step 4, writes no
  claim it cannot rest on a fact, and names `/design-harness:improve <s> refresh the facts`.

### The persona cards, `audience/personas.md` (`personas`)

- **Holds:** one card per visitor: a `## <visitor>` heading, `Market: <market>.` (a
  lower-case country code, or `worldwide`: a card for every market), who
  they are, what they do today instead, their objection, how they arrive, several
  answers to one of them a bullet each. „A lens, not
  evidence": no hook cites a card as evidence.
- **Written by:** setup; the owner.
- **Read by:** the hooks agent (`docs/site/page.md` → 3 → „Hooks", the cards of the
  market `PRODUCT.md` → „Capabilities and Constraints" → „The site's language" gives); `/design-harness:improve <s> voice <export…>`'s segments. A `ui` surface's runs read
  none of the audience records: their readers' paragraph is the instructions' or
  `PRODUCT.md` → Users'.
- **When absent:** a warning in `config show` on a `site` surface (a `ui` surface does
  not read it); the hooks name no visitor by card and rest on „Users" in `PRODUCT.md`.

### The voice digest, `audience/voice.md` (`voice`)

- **Holds:** the stamp (export day, the days covered, rows per kind of source, the
  source, the mapping it was counted with), why they said no counted per segment, the
  nos before the pitch apart from those after it, what frustrates them about today's way
  by theme, objections by theme, what decided a demo or a purchase, the words they used,
  what the digest does not say; no names, organisations, towns, phone numbers, e-mails or registry numbers.
- **Written by:** `/design-harness:improve <s> voice <export…>` only. A run never starts it.
- **Read by:** the hooks agent, as committed in the run's own tree (`docs/site/page.md`
  → 3 → „Hooks"); step 4's message before the arguments
  question, for whether there is a digest and how old it is (`docs/site/page.md` → 4); `/design-harness:improve <s> voice`'s
  step 2, the mapping in its stamp.
- **When absent, or older than `defaults.voice.maxAgeMonths`:** not checked by `config
  show` (it is optional). The hooks cite the product facts only, the persona cards
  naming whom each is for; the report says so and names `/design-harness:improve <s> voice <export…>`;
  an argument's „real evidence" is owner-stated figures or none.

### The blind readers' paragraphs, `audience/reader.md` (`reader`)

- **Holds:** `## headline`, `## piece`, `## section`, `## understand`: one second-person
  paragraph each, naming no product.
- **Written by:** setup, from the first persona card; the owner.
- **Read by:** `design-harness blind-read`, which puts the paragraph of its question's
  kind in front of a persona question; the copy path's section reader
  (`docs/site/core.md` → 3); that reader's whole read of each argument (there, „The copy
  reader"), the arguments' comparison readers (`docs/site/page.md` → 3) and the two readers of a
  creation's finished page (`docs/engine/create.md` → „No flaw is left for the owner"), all the
  `## understand` paragraph.
- **When absent:** a warning in `config show` on a `site` surface (a `ui` surface's
  readers take their paragraph from its instructions or `PRODUCT.md` → Users); a
  persona question stops naming the file, and the run reads without blind readers and
  says so; the copy reader's whole read of an argument and the arguments' comparison readers
  alone take a paragraph written from `PRODUCT.md` → Users and the product facts' „What the
  visitor has today, and what they believe" (`docs/site/core.md` → 3, `docs/site/page.md` →
  3), and the copy reader's first reading one sentence from Users alone (`docs/site/core.md` →
  3 → „The copy reader").

### The audience folder, `audience/` (`audience`)

Not a record of its own: the folder of `personas.md`, `voice.md` and `reader.md`.
`recordPaths.audience` moves all three at once; a record's own key wins over it.

### The calibration gallery, `calibration/` (`calibration`)

- **Holds:** `README.md` (a line per picture on why it is there, grouped by verdict and,
  for a look's pictures, by the look) and one folder per verdict,
  `defaults.calibration.verdictFolders`, and any folder a run (`docs/site/look.md` → 3 →
  „B. The language") or `/design-harness:lessons` names for a reaction none of them
  names (`docs/engine/steps.md` → 8).
- **Written by:** setup (on a `site` surface the folders, the README
  and the craft bar's crops in `references/`, which in a creation the homepage's run files:
  `docs/site/core.md` → 7; on a `ui` surface the README alone); on a `site` surface, the run at the steps `docs/site/core.md` → „What
  the site adds to the shared steps" → 5 → „The owner's reactions" names,
  `/design-harness:lessons` for the anchors that passage names (a piece into `anchors/`,
  a section into `anchors/sections/`, on the owner's yes), and
  the settle question (`docs/site/settle.md`: `liked/` → `approved/`); on a `ui` surface,
  `/design-harness:lessons` (an owner's reaction the owner approves filing, as
  pictures and a `README.md` line; `docs/engine/steps.md` → 8).
- **Read by:** the gallery reading (`docs/site/core.md` → 3 → „Judged against the
  calibration gallery, not counted"); the anchors of the craft-bar readings
  (`anchors/`) and of the section readings (`anchors/sections/`), drawn by
  `design-harness blind-set`; the picture agent's `liked/` and
  `approved/`; the settle (`liked/` → `approved/`). On a `ui` surface it is where
  `/design-harness:lessons` files the owner's reactions, as pictures
  (`docs/engine/steps.md` → 8).
- **When absent:** a warning in `config show`; with every verdict folder empty or
  absent the gallery reading is skipped and said so; with no anchors the craft-bar
  readings of pieces place nothing, and with none in `anchors/sections/` the section
  readings are not run. A verdict folder is made when its first picture is filed.

### The copy examples, `copy-examples/<language>.md` (`copyExamples`)

- **Holds:** real headings and leads from sites first written in the language, each
  with its URL and the date it was read; and, in `interface/<language>.md`, real labels
  and short interface sentences from products first built in the language, read on what
  any visitor reaches without an account, each with its URL and the date it was read.
- **Written by:** the engine: `<language>.md` before a site run's copy path first runs
  the evaluator in a language (`docs/site/core.md` → 3 → „A language without examples"),
  `interface/<language>.md` beside a product-UI run's Assessment A (`docs/ui/core.md` →
  3 → „A language without interface examples").
- **Read by:** `<language>.md`, the site's writer and `design-harness evaluate-copy`;
  `interface/<language>.md`, whoever writes a `ui` surface's lines (the directions'
  builders, the orchestrator at step 4) and `evaluate-copy --labels`.
- **When absent, or quoting no heading and lead (no label):** not checked by `config
  show`; the run fills it first.

### The image styles, `image-styles/` (`imageStyles`)

- **Holds:** `<style>.json` (description, prompt, rules, palette, default engine,
  aspect) with its references in `<style>/refs/` (`docs/site/pictures.md` → „Styles").
- **Written by:** a run that earns a style.
- **Read by:** `design-harness image` (`styles`, `generate <style>`, `adopt`, `train`,
  `animate`); the picture briefs; on a `ui` surface, a direction that carries a picture
  takes an approved picture of the nearest style as its stand-in (`docs/ui/core.md` → 3
  → „Rework" → „A picture").
- **When absent or empty:** not checked by `config show`; no style yet — a run starts
  one when a candidate round earns it.

### The everyday section of a surface's `CLAUDE.md`

Not a record: a design run passes over it, and so does a sync. It is for the project's ordinary sessions — a
feature, a fix, a component — which read only the `CLAUDE.md` files Claude Code loads
for the files they work on, and so never the surface's records unless a `CLAUDE.md`
names them.

- **Holds:** one section of `<root>/CLAUDE.md` (`<root>` the surface's
  `surfaces.<s>.root`), between the lines `<!-- design-harness:everyday begin <s>: … -->`
  and `<!-- design-harness:everyday end <s> -->`: the surface's `PRODUCT.md` and
  `DESIGN.md` to read before changing what a user sees, and to build within; which
  requests go through `/design-harness:improve` (on a site, a new page and new copy as
  well, save the copy a change in the app calls for, which is a sync's) and which are built directly; a token changed in the token source and in
  `DESIGN.md`'s frontmatter together; pages looked at with `playwright-cli`, never the
  owner's browser; on a `ui` surface, a change looked at before it is called done — what
  it touched at the surface's viewports, every new or changed control pressed where
  that is safe, the empty and the error state —, its faults fixed and the reply saying what was looked at; and
  `/design-harness:lessons` offered in the reply that makes a correction of the owner's to
  a design. A `readme` surface's section says instead: write for the reader its
  `PRODUCT.md` names; a rewrite, a new section or a new picture goes through
  `/design-harness:improve`, a changed fact or a broken link is fixed directly, and the
  whole README is checked by a sync; a
  picture's light and dark versions are made again together from their source;
  `design-harness doc-rules` reports nothing after any change; and
  `/design-harness:lessons` is offered in the reply that makes a correction of the
  owner's. The rest of the file is the project's own. The begin line carries the stamp of the text it was filled from, `(text <8
  hex digits>)`.
- **Written by:** setup (`docs/engine/setup.md` → „The everyday section"), from
  `setup/templates/everyday.template.md`, with `everyday-site-lane.template.md` in a `site`
  surface's, and `everyday-ui-lane.template.md` and `everyday-ui-check.template.md` in a
  `ui` surface's (a `readme` surface's from `readme-everyday.template.md`): appended to a `CLAUDE.md` without it,
  the file made where there is none, and the section rewritten between its lines where
  it is there; then by each run that builds and each sync that changed something, where
  `config show` warns that it is missing or another version's (`docs/engine/steps.md` → 5 → „The
  everyday sections"; `docs/engine/sync.md` → „The order"); one with a single marker line is left
  as it is and named in the report.
- **Read by:** Claude Code, in every session of the project that works on the surface's
  files. A design run and a sync pass over it, and so do the changes the owner asks for in its
  session after its report (`docs/engine/steps.md` → 8): the section says so.
- **When absent:** `config show` warns, naming the file; a
  section with one of its two lines only, or with another version's text, is warned of the same way. Nothing else
  changes: a design run goes on, and an ordinary session works without it.

## The plugin's defaults

Values every project gets, the same for all; `config show` prints them as `defaults`.
Each was a key of the 1.0.0 profile (named in brackets) or is new since 2.0.0. A project
that needs a value to differ says so in `PRODUCT.md` → „Design-run instructions", and
the value it states replaces the default for the run (`docs/engine/steps.md` → 0 →
„The surface's own rules"); a viewport so named is passed to every capture tool with
`--viewports`.

- **`defaults.url`** — `http://localhost:{port}`, the URL setup writes (was
  `surfaces.<s>.devServer.url`).
- **`defaults.viewports.site`** — default `1366x768`, `390x844`; judging `1366x768`;
  wide `1920x1080`; owner none (was `surfaces.<s>.viewports.*`). Read by every capture
  tool's default viewports, the judging captures and readings, the wide checks
  (`docs/site/verification.md`) and the owner's-width checks, which are skipped and said
  so while `owner` is empty.
- **`defaults.viewports.ui`** — default `1440x900`, `390x844`; judging `1440x900`; no
  wide or owner viewports.
- **`defaults.viewports.readme`** — default `1280x800`, `390x844`; judging `1280x800`;
  no wide or owner viewports (new): a repository's page on a laptop and on a phone.
  Read by `design-harness md-preview`, each captured in GitHub's light and dark mode.
- **`defaults.canvasHex`** — `#ffffff`, the page's ground where `DESIGN.md` names no
  canvas colour (was `surfaces.<s>.canvasHex`); **`defaults.canvasTokens`** — the
  frontmatter colours read as the canvas, first found: `canvas`, `background`,
  `surface`, `paper`, `ground`. Read by `design-harness lightest-pixel`.
- **`defaults.indexPage`** — `index`, the homepage's page name (was
  `surfaces.<s>.indexPage`); **`defaults.samplePages`** — `["index"]`, a whole-site
  run's capture sample before its structure pass reads the pages (was
  `surfaces.<s>.samplePages`).
- **`defaults.facts.stampPattern`** — `Verified (?:against the code|by the owner):
  (?<date>\d{4}-\d{2}-\d{2})(?:, at commit (?<sha>[0-9a-f]+))?`, the facts' stamp line
  (was `product.facts.stampPattern`). Read by the facts check, a sync and
  `/design-harness:improve <s> refresh the facts`; a stamp it does not find counts as behind.
- **`defaults.facts.sitePattern`** — `Site (?<site>\S+) checked against these facts:
  (?<date>\d{4}-\d{2}-\d{2})(?:, at commit (?<sha>[0-9a-f]+))?`, the line a sync writes under
  the stamp for its site (new). Read by `design-harness sync-check`.
- **`defaults.facts.paragraphSection`** — `## In one paragraph`, the facts' section the
  product's paragraph is read from (was `product.oneParagraph`, a copy of it).
- **`defaults.facts.maxAgeDays`** — `60`: with no `ui` surface whose commits date the
  facts, a stamp older than this is reported (new; 1.0.0 read `product.facts.codePaths`,
  now the `ui` surfaces' roots).
- **`defaults.voice.maxAgeMonths`** — `2`; a digest older is reported (was
  `audience.voiceMaxAgeMonths`).
- **`defaults.calibration.verdictFolders`** — `approved`, `liked`, `references`,
  `too-quiet`, `too-loud`, `too-analogue`, `wireframe-like`, `anchors` (was
  `calibration.verdictFolders`). Read by the gallery reading and `design-harness
  blind-read --question gallery` (every folder but `anchors/`, its `anchors/sections/`
  included).
- **`defaults.craftBar.section`** — `The craft bar`, the start of `PRODUCT.md`'s heading
  the sites are read from (was `craftBar.sites`, the list itself).
- **`defaults.craftBar.maxAgeDays`** — `30`: a capture this old is taken again (was
  `craftBar.maxAgeDays`); **`defaults.craftBar.minCrops`** — `6`, and
  **`defaults.craftBar.minCropSites`** — `3`: the crops' floor, that many crops from at
  least that many sites, under which the craft-bar readings place nothing — the
  section crops' floor too, over their own count (were
  `craftBar.minCrops`, `craftBar.minCropSites`). Read by `design-harness craft-bar` and
  `design-harness blind-set`.
- **`defaults.copy.model`** — `claude-opus-5-5` (was `copy.model`);
  **`defaults.copy.maxRequests`** — `150`, the cap over which a copy file is refused before
  anything is sent (was `copy.maxRequests`); **`defaults.copy.readerSection`** —
  `## Users` and **`defaults.copy.voiceSection`** — `### Voice`, the sections of
  `PRODUCT.md` the copy is judged by (were `copy.modes.site.*`). Read by `design-harness
  evaluate-copy`.
- **`defaults.images.clipCap`** — `2` clips per brief (was `images.clipCap`). Read by
  `design-harness image animate` and the engine's step 4.
- **`defaults.video.wideKB`** — `3000` and **`defaults.video.tallKB`** — `1500`, the
  largest file, in kilobytes, of a video section's wide and tall cut, each of its WebM and
  its MP4 alone, since a visitor's browser downloads one of them (new). Read by
  `design-harness footage`.
- **`defaults.detector.off`** — `ai-color-palette`: the detector's rules switched off on
  every surface's pages (new), a taste check that calls a page's colours AI-made (purple,
  violet or cyan gradients and accents, neon on a dark ground), where the look the owner
  picked decides them; and **`defaults.detector.offOnUi`** — `overused-font`,
  `monotonous-spacing`: those switched off besides on a `ui` surface's pages (new in 5.0;
  `ai-color-palette` moved to `off`), taste checks for marketing pages that call an app's
  plain, consistent screens defects. Read by `design-harness detect-overlay` (`--rules-off`
  passes a whole list in place of both).
- **`defaults.instructionsSection`** — `Design-run instructions`, the heading of
  `PRODUCT.md` the engine reads at step 0 (was `surfaces.<s>.records.siteRules`, a file).
- **`defaults.checkScripts`** — `check`, `typecheck`, `lint`, `test`, `build`: the
  scripts setup takes as `checks`, in this order (was `surfaces.<s>.build.gates`).
- **`defaults.readme.file`** — `README.md`, the file a `readme` surface's run works
  on, in the surface's root, its case ignored (new). Read by setup (the surface's root)
  and the README procedure (`docs/readme/run.md`).
- **`defaults.readme.readerSection`** — `Who reads the README`, the start of the
  `PRODUCT.md` heading that makes a records folder a README's (new). Read by setup (the
  kind) and the README procedure (the reader every judgement is made for).
- **`defaults.readme.pictures`** — `pictures`, the folder under a `readme` surface's
  records where its run puts each picture's source and its light and dark files, and a
  moving picture's two moving ones (new).
- **`defaults.readme.maxPictureKB`** — `500`, the largest picture file a README run
  commits, in kilobytes (new). Read by `design-harness doc-rules`.
- **`defaults.readme.columnWidth`** — `830`, the width in CSS pixels of the README's
  column on a repository's page at the judging viewport (new). Read by `design-harness
  md-preview`, which lays the README out at that width, and `design-harness
  readme-pictures`, which draws a picture to fill it.

### Every 1.0.0 profile key, and what it became

| 1.0.0 key | 2.0.0 |
|---|---|
| `language` | `surfaces.<s>.language`, per surface |
| `market` | the persona cards' `Market:` lines |
| `product.name` | the product facts' title |
| `product.oneParagraph` | the product facts → „In one paragraph" |
| `product.factsFile` | the record `facts` |
| `product.facts.stampPattern` | `defaults.facts.stampPattern` |
| `product.facts.codePaths` | the `ui` surfaces' roots; `defaults.facts.maxAgeDays` where there is none |
| `product.facts.countsCommand` | dropped: no run starts a project command |
| `audience.personasFile`, `voiceFile`, `readerFile` | the records `personas`, `voice`, `reader` |
| `audience.voiceMaxAgeMonths` | `defaults.voice.maxAgeMonths` |
| `calibration.dir` | the record `calibration` |
| `calibration.verdictFolders` | `defaults.calibration.verdictFolders` |
| `craftBar.sites` | `PRODUCT.md` → „The craft bar" |
| `craftBar.maxAgeDays`, `minCrops`, `minCropSites` | `defaults.craftBar.*` |
| `copy.examplesDir` | the record `copyExamples` |
| `copy.model`, `copy.maxRequests` | `defaults.copy.*` |
| `copy.modes.site.*` | `defaults.copy.readerSection`, `voiceSection`; the facts' paragraph |
| `copy.modes.<mode>` | `design-harness evaluate-copy --context`, `--rules-file`, `--rules-section` |
| `images.stylesDir` | the record `imageStyles` |
| `images.clipCap` | `defaults.images.clipCap` |
| `pictures.appCapture` | captures from a `ui` surface with a saved sign-in |
| `surfaces.<s>.kind` | `surfaces.<s>.kind`: `marketing-site` → `site`, `product-ui` → `ui` |
| `surfaces.<s>.root` | `surfaces.<s>.root` |
| `surfaces.<s>.framework` | derived from the root's `package.json` |
| `surfaces.<s>.pagesDir` | derived: the framework's routes folder |
| `surfaces.<s>.indexPage`, `samplePages` | `defaults.indexPage`, `defaults.samplePages` |
| `surfaces.<s>.records.product`, `design`, `identity` | the records, through `records` and `recordPaths` |
| `surfaces.<s>.records.instructions` | `PRODUCT.md` → „Design-run instructions", and the files of the project it names |
| `surfaces.<s>.records.siteRules` | `PRODUCT.md` → „Design-run instructions" |
| `surfaces.<s>.devServer.start`, `url`, `urlCommand` | `surfaces.<s>.start`, `url`, `urlCommand` |
| `surfaces.<s>.devServer.env` | dropped: variables go in `start` |
| `surfaces.<s>.build.gates` | `surfaces.<s>.checks` |
| `surfaces.<s>.viewports.*` | `defaults.viewports.<kind>` |
| `surfaces.<s>.canvasHex` | `DESIGN.md`'s frontmatter, else `defaults.canvasHex` |
| `surfaces.<s>.srcGlob` | derived: `<root>/src/**` |
| `surfaces.<s>.productionDomain` | dropped: it was never fetched |
| `surfaces.<s>.walks` | the built-in walker |
| `surfaces.<s>.inboundSources` | `PRODUCT.md` → „Design-run instructions" |
| `surfaces.<s>.login` | `surfaces.<s>.signIn` and `design-harness login <surface>` |
| `hooks.*` | built-in behaviour (below) |

### What 1.0.0's extension points became

| 1.0.0 extension point | 2.0.0 built-in behaviour |
|---|---|
| `hooks.isolation` | A run that edits enters a git worktree with `EnterWorktree` unless the session is already in one; reading-only runs do not. |
| `hooks.landing`, `hooks.settle` | The settle question (`docs/site/settle.md`) is asked at the end of a run that built a candidate or reworked an exploring page: the question is asked there (never under `auto`, where it is a decision-stop item). |
| `hooks.learnings` | Step 8 files the run's lessons itself, through `/design-harness:lessons` — which the owner, or a project's own end-of-session command, also starts to file the lessons of a whole session: an owner's reaction → the gallery as pictures (on a `ui` surface; a site files them at `docs/site/core.md` → 5 → „The owner's reactions"); a judging criterion → `PRODUCT.md` only on the owner's words; a token → `DESIGN.md`; a project-specific procedural rule → `PRODUCT.md` → „Design-run instructions"; a gap in the method → named in the report as a proposed plugin change; a description of today's composition → nowhere. |
| `hooks.plan` | A structural change is built inside the run: a phased spec in the run's scratch folder, one implementer per phase in order, the surface's `checks` after each; phases that share no file are built at the same time, and checked together. |
| `hooks.landing` (merging) | A run that built commits its work on its worktree's branch and merges it into the branch the owner's main tree has checked out before it reports, ending with the line that says so (or why not, with the branch's name) and the preview link (`docs/engine/steps.md` → 7 → „The merge"; since 6.0). Under `auto`, `--spec` and `--verify`, in a part of a creation, and in a worktree the owner's session already sat in, it merges nothing. |
| `hooks.factsRefresh`, `hooks.voiceRefresh` | A run refreshes neither the facts nor the voice digest, and reports staleness (above, the records); the owner asks for their refresh (`/design-harness:improve <s>` with nothing after it, a sync, which brings the pages up to date too; `/design-harness:improve <s> voice <export…>`). |
| `surfaces.<s>.login` | `design-harness login <surface>`: signs in once and saves the browser state per tree. |
| `surfaces.<s>.walks` | The built-in walker, `design-harness site-walks`, finds each page's forms, step-by-step flows, header menus and disclosures and walks them, never sending a form; what it could not get through is named not walked. |
| `pictures.appCapture` | Pictures of the product are captured from a `ui` surface with a saved sign-in (a demo account the owner names at that time). |
| `copy.modes` | `evaluate-copy` takes `--context <text>`, `--rules-file <path>` and `--rules-section <heading>`. |
| `records.siteRules` | `PRODUCT.md` → „Design-run instructions". |
| `craftBar.sites` | `PRODUCT.md` → „The craft bar". |

## Presets

`config show` merges two presets per surface, by name; both are plain data.

- **`surfaces.<s>.languagePreset`** (`lib/languages/<language>.mjs`): `code`, `name`,
  `diacritics` and `transcriptionNote` (the transcription question), `nbspRules` (where
  a plain space must be U+00A0), `abbreviations` (the copy evaluator's sentence
  splitting), `glyphSubset` and `requiredGlyphs` (a typeface's check), `signInWords`
  (route names setup reads as the sign-in page), `commonWords` (by which setup tells
  the records' language), and the walker's words (`design-harness site-walks`):
  `sendWords` (a button whose label has a word beginning with one is never pressed —
  it would send), `backWords` (a button that goes back a step, never taken as the way
  forward), `fillValues` (what it types into a form: a name, an e-mail at
  `example.com`, a phone, a number, a company, a short sentence, a word or two) and
  `fieldWords` (label words that say which of those a field takes).
- **`surfaces.<s>.frameworkPreset`** (`lib/frameworks/<preset>.mjs`, `astro` for an
  Astro surface, `none` for any other): `devToolbarCss` (hidden in every capture),
  `devOnlyStrips` (removed from a served page saved as a static file), `islandTag` (the
  element that wraps an interactive island), and `notes` — short rules for how the
  site's code rules apply in the framework (`docs/site/records.md` → „The code's
  rules").

A new preset is one file in that folder, with the keys of the others.

## The saved sign-ins

`design-harness login <surface>` saves the browser's storage state after sign-in — its
cookies and each origin's local storage, Playwright's `storageState` format, nothing
else — to `<main tree>/.design-harness/sign-in/<tree>/<surface>.json`, one file per
tree and surface (`<tree>` is the worktree's name, `main` in the main tree), so two
worktrees signed in as different accounts never share one. The file **holds live
session cookies**: it is readable by its owner only, and `sign-in/` carries its own
`.gitignore` (`*`), so it stays out of git even where the project's `.gitignore` lacks
the `.design-harness/` line. No credential is written anywhere — not to the state
file, a file of the run, a log or the output: `login` hands the account to the
browser through a one-shot server of its own process on 127.0.0.1 and prints no
account name. Signing in again replaces the file; deleting it signs the tree out. A
state saved against one port of a local server is loaded on another (`config show
--port auto` picks a new one per run): its local storage moves to the run's origin,
and cookies belong to the host, not the port.

## The saved runs

`design-harness run` keeps each design run, setup, sync and creation that is not over yet in
`<main tree>/.design-harness/runs/<id>/`, so a later session can go on with it
(`docs/engine/saved-run.md`): the request in the owner's words, the finished steps, the owner's answers, the run's
worktree and branch, and a copy of the run's folder in the session's scratchpad. The
plugin's `keep-run` hook adds each answer the owner gives, and saves the folder after it,
after each agent's return and at the session's end. **An answer that may hold a password
or a key is never saved**, only that it was given: a resumed run asks for it again where a
step still needs it. The record goes when the run is over or the owner throws it away. The setup and the
design runs a creation starts are saved as its parts, gone on with through it and gone with
it. A
run that has reported and that nobody came back to goes after 14 days, or once its branch
is gone, or merged by the owner where the run could not merge it; that expiry never touches the
branch. A run removes its own worktree once the work is done
(`docs/engine/steps.md` → 8).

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
there is none, and says of each key whether it is set and where — never its value;
`design-harness config show` says the same as `imageKeys.OPENAI_API_KEY` and
`imageKeys.FAL_KEY` (`true` or `false`), which is how a run knows. The
dispatcher reads the file every time it runs and gives each key it holds to the tool it
starts, unless the environment already sets that key: the environment wins. **Claude
never reads the file and never asks for a key in the conversation**: the owner pastes
each key into it (`docs/engine/setup.md` → „Step 2 — The image keys"). Without a key, runs fall back as
`docs/site/core.md` → „Build paths" → „Without image generation" says.

## The commands the skills call

The owner starts skills; the skills, their agents
and the hooks call `design-harness <command>`. No command is meant for the owner's own
terminal. The ones every procedure uses:

- `design-harness doctor` — the machine's prerequisites, one line each with what a run
  loses without it; makes the empty key file. A setup runs it.
- `design-harness setup --dry-run --json` / `setup --yes --set … --drop …` — the
  settings file, as „Writing the settings" says.
- `design-harness config show [--surface <s>] [--port auto|<n>] [--wait <seconds>]
  [--json]` — the check, then the resolved settings (above, „Checking it"; below,
  „What `config show` adds").
- `design-harness docs path <name>` — a plugin doc's absolute path, to hand an agent
  (`engine/steps`, `site/core`, `ui/core` …).
- `design-harness docs reads <name>…` — the `Read` calls that load the named docs whole, one a
  line, a long doc in several ranges, to make all in one message; `skills/<name>` names a skill.
- `design-harness login <s>` — a `ui` surface's saved sign-in („The saved sign-ins").
- `design-harness show <file>[::<label>]…` — opens a sheet or a picture in the system's
  picture viewer, where a person is there to see it (a page it never opens), and prints its markdown link line to paste
  before the question; in a cloud session it says instead how to hand the files over (a
  picture attached, a page published as a private page); `--drop` forgets a sheet made for
  the owner that will not be shown.
  Which sheets this session made and showed is noted in
  `~/.cache/design-harness/sessions/<session id>/`, which the `require-sheet-link` hook reads.
- `design-harness help` — every tool, with the plugin root on its last line;
  `design-harness <tool> --help` — one tool's usage.

## What `config show` adds

Besides every key of the file, resolved: `settingsPath`, `projectRoot`, `mainTree` (the
parent of the git common dir), `tree` (the worktree's name, `main` in the main tree),
`stateDir` (`<main tree>/.design-harness/`, the tools' project state — the craft-bar
store, the spend ledger, the pending image generations, a replaced version-1 file, the
record of each site's and README's last sync, the saved sign-ins, and the saved runs; the critiques that
`design-harness critique-storage` keeps go in the `.design-harness/` of the project root
it resolves from where it runs, and the dealt hands that `concept-seed` keeps in the
`.design-harness/` of the folder it runs in; git ignores every `.design-harness/` through the
clone's `.git/info/exclude`, „How setup detects", item 5), `userStateDir` (`~/.cache/design-harness/<project-slug>/`), `port` (with `--port`), `surface` (with `--surface`), `defaults`, and `imageKeys` — whether
each image key is set, `true` or `false`, never its value („The image keys"). Per
surface:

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
- `everydayStamp`, which text its everyday section is filled from in this version of the plugin
  („The everyday section of a surface's `CLAUDE.md`");
- `viewports`, the kind's (`defaults.viewports.<kind>`); `canvasHex`, `DESIGN.md`'s
  canvas colour or `defaults.canvasHex`; `craftBar`, the sites of `PRODUCT.md` → „The
  craft bar".

## What a project may rely on

A project's own files — its commands, skills, agents and hooks, and its `CLAUDE.md`
files outside the everyday section — may name what this section lists, and nothing
else of the plugin. Nothing on the list is renamed, removed or given another meaning
except in a release whose tag's first number moves, with a section of the README,
„Upgrading from <N>.x", that names each old name and its new one; a project pins a tag
(README → „Pin a version"), so such a change reaches it only when it moves the pin. An
addition — a new skill, argument, command or doc — is made in any release and joins the
list in the same commit. Everything else changes in any release: what happens inside a
step, the numbering and headings below a step, the order of a run's work, its agents,
its questions and its stops. `tests/interface.test.mjs` fails when a list here and the
plugin disagree.

- **What a project's text may do with it.** Start a skill with its arguments, call a
  command, hand an agent a doc by its name, and write its records. A project's command
  that starts a run says what it passes and what it gets back, and leaves the run to the
  skill: it does not restate the run's steps, cite a heading inside a doc, or describe
  what the run does on its way. A rule the project wants a run to follow is a line of
  its „Design-run instructions", which the run reads at step 0. The everyday section of
  a surface's `CLAUDE.md` is the plugin's text, rewritten by the
  plugin's runs, and is exempt.
- **The skills, with their arguments** as each skill's `argument-hint` gives them:
  - `/design-harness:create-site` `[note…]`
  - `/design-harness:create-readme` `[note…]`
  - `/design-harness:improve` `[site | app | readme | <surface>][/<page or route>] [note…] [--spec <file> | --verify <spec file>] [auto]`
    — what each argument means, a folder of captures the note names included:
    `skills/improve/SKILL.md` → „Arguments"; what the command does where no request is
    given, a sync or a design run: → „A sync, or a design run"
  - `/design-harness:lessons` `[<surface>] [auto]`

  These four are all the commands there are.
- **What a run gives back.** A run that built ends with its work committed on its
  worktree's branch and a report naming the branch. Under `auto` the branch is never merged,
  and the report gives its commits and no preview link. Without `auto`, `--spec` or `--verify`, the run merges the
  branch into the one the main tree has checked out before it reports (since 6.0; a 5.x run
  never merged), and the report says so, or why it could not, beside the preview link; once
  the owner says the work is done, a run that merged everything removes its worktree. A run
  started in a worktree the session already sat in, and a part of a creation (which merges
  once, at its own report), merge nothing. Under `--spec` it
  writes the spec file, which stands alone: its head (the procedure, the scope in the
  arguments' own words, the surface, the commit and the date), the spec, what
  verification needs, a folder of pictures beside it named as the file without its
  extension plus `-assets`, and „Records the build writes"; a run that ends on „good as
  it is" or „Verdict only" writes none and says so. Under `--verify` it reports a fix
  list and changes none of the project's files. Under `auto` it asks nothing, and
  returns what it could not settle as decision-stop items.
- **The commands**, `design-harness <command>`, each with the options its `--help`
  prints: `setup`, `config`, `docs`, `doctor`, `help`; and the tools `context`,
  `concept-seed`, `critique-storage`, `generate-image`, `static-server`, `md-preview`, `doc-rules`, `readme-pictures`, `mock-shots`, `login`,
  `app-shots`, `app-reel`, `interaction-check`, `measure`, `load-speed`, `crop`, `page-mock`, `page-text`, `link-check`, `page-set`, `option-sheet`, `copy-sheet`, `show`,
  `lightest-pixel`, `contrast`, `glare`, `vision`, `detect-overlay`, `site-walks`, `pw-walk`, `blind-read`,
  `find-path`, `blind-set`, `evaluate-copy`, `craft-bar`, `openai-usage`, `image`, `prepare-web`,
  `footage`, `depth`, `composite-masked`, `composite-edit`, `nbsp-diff`, `sync-check`, `run`,
  `wait-files`.
- **The docs**, by the names `design-harness docs path <name>` takes, to hand an agent
  whole: `engine/assessments`, `engine/conduct`, `engine/create`, `engine/deputy`, `engine/directions`, `engine/fixes`, `engine/methods`, `engine/refuse`, `engine/saved-run`, `engine/setup`, `engine/steps`, `engine/sync`, `how-it-works`, `maintaining`, `readme/core`, `readme/read`, `readme/run`, `readme/setup`, `readme/sync`,
  `settings`, `site/app-pictures`,
  `site/core`, `site/facts`, `site/interactive`, `site/look`, `site/maintain`, `site/page`, `site/persuade`, `site/pictures`,
  `site/records`, `site/run`, `site/settle`, `site/setup`, `site/sync`, `site/verification`, `site/voice`,
  `site/whole-site`, `ui/core`, `ui/new-screen`, `ui/operate`, `ui/run`, `ui/second-area`, `ui/setup`,
  `ui/whole-surface`. The name is stable; a heading or a step number inside the doc is
  not.
- **The settings file**, `design-harness.json`, version 2, written by `setup` alone;
  a project reads it through `design-harness config show`, whose output this doc
  describes („What `config show` adds").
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
  - in `IDENTITY.md`, the first line `look: …` and, in each „Pages" row, its
    `composition: …`;
  - in the product facts, the title `# What <product> does …`, the stamp line
    (`defaults.facts.stampPattern`), the „Stage" line, the „Read from" line and a sync's line for its site
    (`defaults.facts.sitePattern`);
  - in the persona cards, each card's `Market:` line;
  - in a surface's `CLAUDE.md`, the everyday section's two marker lines.
- **The steps a rule of „Design-run instructions" is filed under**, as its `###`
  heading names them: `0 — Scope`, `1 — Worktree`, `2 — Capture`, `3 — Diagnose`,
  `4 — Print the recommendation`, `5 — Build`, `6 — Verify`, `7 — Report`,
  `8 — Learnings` — the number binds the rule to the step, and the words after it open
  the step's heading in `docs/engine/steps.md`. The numbers and these words are stable;
  the sub-steps (`2b`, `2c` …), their items and their headings are not.
