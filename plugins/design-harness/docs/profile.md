# The profile — every key and every record

A project tells the plugin about itself in one file, `design-harness.json` at the
project root (`git rev-parse --show-toplevel`), and in the records that file names. This
doc lists every key of the profile and every record, each with its type, its default,
who writes it, which step reads it, and what happens when it is absent. The schema that
validates the file is `schema/design-harness.schema.json`; the invented product of
`tests/fixtures/profile/` sets every key, and is the worked example.

- **Paths** in the profile are relative to the project root, never absolute.
  `design-harness config show` prints them absolute.
- **Reading it.** Every step resolves the profile once, with `design-harness config show
  --surface <s> --port auto` (`docs/engine/steps.md` → 0 → „Resolve the profile once"),
  and names keys by their dotted path (`surfaces.<s>.devServer.start`); nothing re-reads
  `design-harness.json`. The output has defaults filled, presets merged, record paths
  absolute and `{port}` and `{tree}` substituted. A profile that does not resolve stops
  the run with the key it names.
- **Checking it.** `design-harness config check` validates the file against the schema
  and the checks the schema cannot express (the presets exist, the judging viewport is
  one of the defaults, the stamp pattern compiles and has a `date` group,
  `copy.modes.site.contextFrom` names a text key), then checks every file the profile
  references: a missing required record is an error, a missing optional one (no
  `DESIGN.md` yet, an empty gallery folder, the copy examples) a warning.
- **Writing it.** `/design-harness:site-init` writes a new project's profile and records
  from the owner's interview or brief (`skills/site-init/SKILL.md`); after that the
  owner edits it, except where a key below names another writer.
- **Adding a key** is done in three places: the schema, this doc and the fixture profile
  (`tests/config.test.mjs` fails when the fixture misses a key). `lib/profileDoc.test.mjs`
  fails when a key of the schema has no entry here.

Each entry below gives: **Type** (and **Default**, or „required"); **Written by**;
**Read by**; **When absent**. „site-init" is `/design-harness:site-init`; „the site
procedure" is `docs/site/*.md` with the skills `site-look`, `site-improve` and
`site-settle`; „the engine" is `docs/engine/steps.md`.

## Top level

### `$schema`

- **Type:** string, optional. A path or URL to the schema, for an editor's completion.
- **Written by:** the owner, if they like. **Read by:** nothing; `config show` drops it.
- **When absent:** nothing changes.

### `language`

- **Type:** string, a language code (`^[a-z]{2,3}$`) naming a preset in
  `lib/languages/` (`en`, `cs`). Required.
- **Written by:** site-init (topic 1, the site's language).
- **Read by:** `config show`, which merges the preset as `languagePreset` (below,
  „Presets"); the site's copy, written in this language (`docs/site/core.md` → 3, the
  copy path; `docs/site/page.md` → 3 → „Hooks"); `design-harness evaluate-copy` (its
  `--lang` default, and the copy examples file `<copy.examplesDir>/<language>.md`);
  `design-harness blind-read` (the line telling a persona reader the site's language);
  the non-breaking-space hook and `design-harness nbsp-diff` (the preset's `nbspRules`);
  a new typeface's glyph check (`docs/site/records.md` → „The code's rules").
- **When absent:** the profile does not resolve. A code with no preset is named with the
  known ones.

### `market`

- **Type:** string, the market the site sells to (a lower-case ISO country code). Required.
- **Written by:** site-init (topic 1).
- **Read by:** the hooks agent, which reads the persona cards of the page's market
  (`docs/site/page.md` → 3 → „Hooks"); each persona card's `Market:` line, which
  site-init writes from it.
- **When absent:** the profile does not resolve.

## `product`

### `product.name`

- **Type:** string. Required.
- **Written by:** site-init (topic 3).
- **Read by:** the site procedure wherever it says „the app", the product the site sells
  (`docs/site/core.md`, opening); the argument agent's one test (`docs/site/page.md` → 3
  → „Several arguments on a rework"); `design-harness evaluate-copy` (the product's name
  in its brief).
- **When absent:** the profile does not resolve.

### `product.oneParagraph`

- **Type:** string: what the product is, in one paragraph, for prompts that need one.
  Required.
- **Written by:** site-init (topic 3); the owner keeps it in step with the product facts'
  „In one paragraph".
- **Read by:** `design-harness evaluate-copy` in the `site` mode (through
  `copy.modes.site.contextFrom`); the directions' and compositions' prompts
  (`docs/site/look.md` → 3, `docs/site/page.md` → 3 → „C"); the scaffold's placeholder
  homepage.
- **When absent:** the profile does not resolve.

### `product.factsFile`

- **Type:** path to a file. Required. site-init writes `docs/product-facts.md`.
- **Written by:** site-init (the record, minimal); then only the facts command
  (`hooks.factsRefresh`, or `/design-harness:site-facts`), with the owner's yes.
- **Read by:** the site procedure's facts check (`docs/site/core.md` → 1); Assessment A
  and the writer (`docs/site/core.md` → 3); the hooks agent (`docs/site/page.md` → 3);
  the substance test of every line (`PRODUCT.md` → Voice); the settle's ranking check
  (`skills/site-settle/SKILL.md`). The record: „Records" → „The product facts", below.
- **When absent:** the profile does not resolve; a path to a missing file fails
  `config check`.

### `product.facts.stampPattern`

- **Type:** string, a regular expression (Unicode) matching the facts file's stamp line,
  with a named group `date` and, where the stamp names a commit, `sha`. Required.
  site-init writes one that matches both stamp forms:
  `Verified (?:against the code|by the owner): (?<date>\d{4}-\d{2}-\d{2})(?:, at commit (?<sha>[0-9a-f]+))?`.
- **Written by:** site-init; the owner, when the facts file's stamp takes another form.
- **Read by:** the facts check (`docs/site/core.md` → 1) and the facts command
  (`/design-harness:site-facts` → steps 1 and 5).
- **When absent:** the profile does not resolve. A stamp the pattern does not find
  counts as behind.

### `product.facts.codePaths`

- **Type:** array of paths. **Default:** `[]`.
- **Written by:** site-init (topic 7: where the product's own code is in this
  repository); the owner.
- **Read by:** the facts check: `git log --no-merges --oneline <sha>..HEAD -- <each
  path>` (`docs/site/core.md` → 1); `/design-harness:site-facts` → steps 1 and 3.
  `config check` warns about a path that does not exist.
- **When absent or `[]`:** the stamp is the owner's dated word (`Verified by the owner:
  <date>`); the facts check lists nothing and the run goes on, and the facts command asks
  the owner whether the file still holds instead of reading a log.

### `product.facts.countsCommand`

- **Type:** string (a shell command, run from the project root) or `null`.
  **Default:** `null`.
- **Written by:** the owner.
- **Read by:** `/design-harness:site-facts` → step 3, which holds every number it prints
  against the facts file's „Checkable numbers". Contract: „Interfaces", below.
- **When absent or `null`:** the facts command counts by hand from the code, and names a
  number it cannot count as unverified.

## `audience`

### `audience.personasFile`

- **Type:** path to a file. Required. site-init writes `docs/design/audience/personas.md`.
- **Written by:** site-init (one card per visitor of topic 2); the owner.
- **Read by:** the hooks agent (`docs/site/page.md` → 3 → „Hooks", the cards of the
  page's market, each hook naming the cards it is for); the voice command's segments
  (`/design-harness:site-voice` → step 2). The record: „Records" → „The persona cards".
- **When absent:** the profile does not resolve; a missing file fails `config check`.

### `audience.voiceFile`

- **Type:** path to a file, or `null`. **Default:** `null`.
- **Written by:** the voice command (`hooks.voiceRefresh`, or
  `/design-harness:site-voice`, which sets this key when it writes the first digest).
- **Read by:** the hooks agent, as committed in the run's own tree (`docs/site/page.md`
  → 3 → „Hooks"); step 4's print of the hooks (`docs/site/page.md` → 4).
- **When absent, `null`, or older than `audience.voiceMaxAgeMonths`:** the hooks cite
  the product facts only, the persona cards naming whom each is for; step 4 says so and
  names the voice command, and an argument's „real evidence" is owner-stated figures or none — today's
  argument wins a tie. A path to a missing file fails `config check`.

### `audience.voiceMaxAgeMonths`

- **Type:** integer ≥ 1. **Default:** `2`.
- **Written by:** site-init (the default); the owner.
- **Read by:** the hooks agent and step 4 (`docs/site/page.md` → 3 → „Hooks", 4),
  against the export day in the digest's stamp; `/design-harness:site-voice`'s report.
- **When absent:** 2.

### `audience.readerFile`

- **Type:** path to a file. Required. site-init writes `docs/design/audience/reader.md`.
- **Written by:** site-init (built from the first persona card); the owner.
- **Read by:** `design-harness blind-read`, which puts its `## <kind>` paragraph
  (`headline`, `piece`, `section`, `understand`) in front of a persona question; the
  copy path's section reader (`docs/site/core.md` → 3). The record: „Records" → „The
  blind readers' paragraphs".
- **When absent:** the profile does not resolve. A paragraph missing from the file
  stops that question with its kind named.

## `calibration`

### `calibration.dir`

- **Type:** path to a folder. Required. site-init writes
  `docs/design/site-calibration`.
- **Written by:** site-init (the folder, its `README.md`, the verdict folders and the
  craft bar's crops in `references/`); then the site runs and `/design-harness:site-settle`
  file pictures the owner supplies, keeps or rejects (`docs/site/core.md` → „What the
  site adds to the shared steps" → 5 → „The owner's reactions").
- **Read by:** the gallery reading (`docs/site/core.md` → 3 → „Judged against the
  calibration gallery, not counted"); the anchors of the craft-bar readings (`anchors/`,
  `docs/site/core.md` → 3 → „Beside the craft bar"; `design-harness blind-set`); the
  picture agent's `liked/` and `approved/` (`docs/site/core.md` → 2b, item 6); the
  settle (`liked/` → `approved/`).
- **When absent:** the profile does not resolve; a missing folder fails `config check`.
  With every verdict folder empty, the gallery reading is skipped and said so; with no
  anchors, the craft-bar readings place nothing.

### `calibration.verdictFolders`

- **Type:** array of folder names (`^[a-z0-9][a-z0-9-]*$`). **Default:** `["approved",
  "liked", "references", "too-quiet", "too-loud", "too-analogue", "wireframe-like",
  "anchors"]`.
- **Written by:** site-init (the default); the owner.
- **Read by:** the gallery reading and `design-harness blind-read --question gallery`
  (every folder but `anchors/`, each folder's name telling the reader what it is);
  `config check` (each folder; missing is a warning).
- **When absent:** the default.

## `craftBar`

### `craftBar.sites`

- **Type:** array of host names (`example.com`, optionally with a path). Required (may
  be `[]`). The one list of the craft-bar sites; `PRODUCT.md` keeps only the owner's
  reasons.
- **Written by:** site-init (topic 5); the owner.
- **Read by:** `design-harness craft-bar` (what it snapshots and saves); the run's look at
  the craft bar (`docs/site/core.md` → 3 → „Before the directions or the compositions —
  and in any run that redraws a picture — the run looks at the craft bar"); the section
  lists (`docs/site/core.md` → 2b, item 7).
- **When `[]`:** the run looks at no craft bar: the section lists, crops and type tables
  are skipped and step 4 says so, and the craft-bar readings place nothing.

### `craftBar.maxAgeDays`

- **Type:** integer ≥ 1. **Default:** `30`.
- **Written by:** site-init (the default); the owner.
- **Read by:** `design-harness craft-bar` (a capture this old is taken again; older
  captures but a site's newest are pruned on `save`).
- **When absent:** 30.

### `craftBar.minCrops`

- **Type:** integer ≥ 0. **Default:** `6`.
- **Written by:** site-init (the default); the owner.
- **Read by:** `design-harness craft-bar` (the crops' floor it prints and the re-cuts it
  lists) and `design-harness blind-set`; the craft-bar readings (`docs/site/core.md` → 3
  → „The craft-bar store").
- **When absent:** 6. Under the floor, the readings place nothing in that set.

### `craftBar.minCropSites`

- **Type:** integer ≥ 0. **Default:** `3`.
- **Written by:** site-init (the default); the owner.
- **Read by:** as `craftBar.minCrops`: the floor is that many crops from at least this
  many sites.
- **When absent:** 3.

## `copy`

### `copy.examplesDir`

- **Type:** path to a folder. Required. site-init writes `docs/design/copy-examples` (empty).
- **Written by:** site-init (the folder); the engine fills `<language>.md` — real
  headings and leads from sites first written in the language — before the copy path's
  first evaluator run in a language (`docs/site/core.md` → 3 → „A language without
  examples").
- **Read by:** the writer and `design-harness evaluate-copy`.
- **When absent:** the profile does not resolve. A folder or file not there yet is a
  warning; the run fills it, and also a file that quotes no heading and lead.

### `copy.model`

- **Type:** string, a model name the `claude` CLI takes. Required. site-init writes
  `claude-opus-5-5`.
- **Written by:** site-init; the owner.
- **Read by:** `design-harness evaluate-copy` (`claude -p --model`, unless `--model` is
  passed).
- **When absent:** the profile does not resolve.

### `copy.maxRequests`

- **Type:** integer ≥ 1. **Default:** `150`.
- **Written by:** site-init (the default); the owner.
- **Read by:** `design-harness evaluate-copy`: a batch over the cap is refused before
  anything is sent, and the run splits it (`docs/site/core.md` → 3, the copy path).
- **When absent:** 150.

### `copy.modes`

- **Type:** object: `site` (required) and any number of extra modes, each an object or
  `null`.
- **Written by:** site-init (`site` only); the owner (extra modes).
- **Read by:** `design-harness evaluate-copy --for <mode>` (default `site`).
- **When absent:** the profile does not resolve.

### `copy.modes.site.contextFrom`

- **Type:** string, a dotted profile key whose value is text. Required. site-init
  writes `product.oneParagraph`.
- **Written by:** site-init; the owner.
- **Read by:** `design-harness evaluate-copy` (the product context of every sentence it
  judges in the `site` mode).
- **When absent:** the profile does not resolve; a key that is not text is named.

### `copy.modes.site.readerSection`

- **Type:** string, a heading line of the surface's `PRODUCT.md` (`## Users`). Required.
- **Written by:** site-init; the owner.
- **Read by:** `design-harness evaluate-copy` (the reader the copy is judged for: that
  section of `surfaces.<s>.records.product`, up to the next heading of its level).
- **When absent:** the profile does not resolve; a `PRODUCT.md` without the heading
  stops the evaluation with the heading named.

### `copy.modes.site.voiceSection`

- **Type:** string, a heading line of `PRODUCT.md` (`### Voice`). Required.
- **Written by:** site-init; the owner.
- **Read by:** `design-harness evaluate-copy` (the voice rules the copy is judged by).
- **When absent:** as `readerSection`.

### `copy.modes.<mode>` (an extra mode)

- **Type:** `null`, or an object with `rulesFile` (path), `rulesSection` (a heading line
  of that file) and `context` (one sentence: what the text is). Optional.
- **Written by:** the owner — a project that judges another kind of text with the same
  evaluator (support replies, say).
- **Read by:** `design-harness evaluate-copy --for <mode>`, which takes the rules from
  that section of `rulesFile`; `config check` (the file must exist).
- **When absent or `null`:** only the `site` mode exists.

#### `copy.modes.<mode>.rulesFile`

- **Type:** path to a file. Required in a mode that is not `null`. **Read by:**
  `design-harness evaluate-copy --for <mode>`; `config check` (the file must exist).

#### `copy.modes.<mode>.rulesSection`

- **Type:** string, a heading line of `rulesFile`. Required in a mode that is not `null`.
  **Read by:** `design-harness evaluate-copy --for <mode>` (the rules the text is judged
  by: that section, up to the next heading of its level).

#### `copy.modes.<mode>.context`

- **Type:** string, one sentence saying what the text is. Required in a mode that is not
  `null`. **Read by:** `design-harness evaluate-copy --for <mode>` (the context of every
  sentence it judges).

## `images`

### `images.stylesDir`

- **Type:** path to a folder. Required. site-init writes `docs/design/image-styles`
  (empty).
- **Written by:** site-init (the folder); a run that earns a new style, copying a scratch
  style in (`docs/site/pictures.md` → „Styles").
- **Read by:** `design-harness image` (`styles`, `generate <style>`, `adopt`, `train`,
  `animate`); the picture briefs (`docs/site/core.md` → 3, `docs/site/look.md`).
- **When absent:** the profile does not resolve. An empty folder means no style yet: a
  run starts one when a candidate round earns it.

### `images.clipCap`

- **Type:** integer ≥ 0. **Default:** `2`.
- **Written by:** site-init (the default); the owner.
- **Read by:** `design-harness image animate` (clips per brief) and the engine's step 4
  (`docs/engine/steps.md` → 4, a miss at the cap goes back to the owner).
- **When absent:** 2.

## `pictures`

### `pictures.appCapture`

- **Type:** `null`, or an object with `command` and `demoAccount`. **Default:** `null`.
- **Written by:** the owner, once the project has a capture command.
- **Read by:** the site procedure: with it set, composed captures of the product's own
  screens are among a picture's forms and `docs/site/app-pictures.md` is read
  (`docs/site/core.md` → 2b, item 6; `docs/site/pictures.md`; `docs/site/look.md`).
- **When absent or `null`:** pictures of the product are designed pieces and generated
  pictures only, and `docs/site/app-pictures.md` is not read.

### `pictures.appCapture.command`

- **Type:** string, a shell command run from the project root. Required in an
  `appCapture` object. Contract: „Interfaces" → „The capture command", below.
- **Written by:** the owner. **Read by:** `docs/site/app-pictures.md` (every capture).

### `pictures.appCapture.demoAccount`

- **Type:** string, the account the command signs in as. Required in an `appCapture`
  object.
- **Written by:** the owner.
- **Read by:** `docs/site/app-pictures.md` and `docs/site/pictures.md` → „Captures of the
  app" (whose records a capture may show: the demo account's, entered for the picture).

## `surfaces`

`surfaces` is an object of at least one surface, keyed by a name (`^[a-z][a-z0-9-]*$`,
site-init writes `web`). Every run names one (`--surface <s>`); the site skills take the
profile's one surface of kind `marketing-site` where none is named. Below, `<s>` is that
name.

### `surfaces.<s>.kind`

- **Type:** `"marketing-site"` or `"product-ui"`. Required.
- **Written by:** site-init (`marketing-site`); the owner.
- **Read by:** the site skills (a `product-ui` surface is answered with one line: the
  project's own design command runs on the engine for it); the capture tools.
- **When absent:** the profile does not resolve.

### `surfaces.<s>.root`

- **Type:** path to a folder: the surface's own folder. Required.
- **Written by:** site-init (the site's folder, default `site`).
- **Read by:** the engine's dev-server and build steps (`docs/engine/steps.md` → 1, 5);
  `config check`.
- **When absent:** the profile does not resolve.

### `surfaces.<s>.framework`

- **Type:** string naming a preset in `lib/frameworks/` (`astro`, `none`). Required.
- **Written by:** site-init (`astro` for its scaffold).
- **Read by:** `config show`, which merges the preset as `surfaces.<s>.frameworkPreset`
  (below, „Presets"); `design-harness mock-shots`, `page-mock` and the other capture
  tools (the dev chrome hidden, the dev-only strips); the implementer (the preset's
  notes, `docs/site/records.md` → „The code's rules").
- **When absent:** the profile does not resolve; an unknown preset is named.

### `surfaces.<s>.pagesDir`

- **Type:** path to a folder: one file per page. Required.
- **Written by:** site-init (`<folder>/src/pages` for its scaffold).
- **Read by:** the site skills (a page argument is a file name here without its
  extension); the whole-site run's page list (`docs/site/whole-site.md`).
- **When absent:** the profile does not resolve; a missing folder fails `config check`.

### `surfaces.<s>.indexPage`

- **Type:** string, the homepage's file name under `pagesDir` without its extension.
  Required.
- **Written by:** site-init (`index`).
- **Read by:** the site skills (a whole-site run reads the homepage's line in
  `IDENTITY.md` → „Pages"); `/design-harness:site-settle`.
- **When absent:** the profile does not resolve.

### `surfaces.<s>.records`

- **Type:** object of record paths. Required. Each record: „Records", below.

#### `surfaces.<s>.records.product`

- **Type:** path to a file (`PRODUCT.md`). Required.
- **Written by:** site-init; then the owner, and a run only where the owner asks for a
  standing rule in so many words (`docs/site/records.md` → „Four places").
- **Read by:** every site run (the visitor, the honesty rules, the trust list, the
  craft-bar quotes); `design-harness evaluate-copy` (`readerSection`, `voiceSection`).
- **When absent:** the profile does not resolve; a missing file fails `config check`.

#### `surfaces.<s>.records.design`

- **Type:** path to a file (`DESIGN.md`). Required as a key; the file is optional on a
  new site.
- **Written by:** the first build of a look, then every build that changes the look
  (`docs/site/records.md` → „`DESIGN.md`").
- **Read by:** the implementer and every fix within the look; the engine's `auto` rule
  check.
- **When the file is absent:** a warning in `config check`; a run on a new site has no
  look to keep and builds the one the owner picks.

#### `surfaces.<s>.records.identity`

- **Type:** path to a file (`IDENTITY.md`). Required.
- **Written by:** site-init (the stub: `look: exploring`); the builds; the settle.
- **Read by:** step 0 of every site run (line 1, the look's mode; „Pages", a page's own
  mode; „Built so far", for the „already met" exit) — the routing
  (`skills/site-improve/SKILL.md` → „Two modes").
- **When absent:** the profile does not resolve; a missing file fails `config check`.

#### `surfaces.<s>.records.instructions`

- **Type:** path to a file: the surface's instructions file (`CLAUDE.md`). Required.
- **Written by:** site-init (the four places' convention); every build that adds a
  writer, a scratch page or a mechanic.
- **Read by:** the implementer and the site's own sessions; the engine's `auto` rule
  check (a recorded owner decision); the settle's grep for „explor".
- **When absent:** the profile does not resolve; a missing file fails `config check`.

#### `surfaces.<s>.records.siteRules`

- **Type:** path to a file, or `null`. **Default:** `null`.
- **Written by:** the owner: the project's additions to the procedure, one `## <step>`
  heading per engine step it extends (`## 3 — Diagnose` …) — the project's own taste
  rules, gallery rules and exceptions.
- **Read by:** step 0 of every run (`docs/engine/steps.md` → 0 → „The surface's own
  rules"): each heading is read with its step, by whoever reads the step.
- **When absent or `null`:** nothing is added; where the procedure leaves a choice to
  the project's rules (how a gallery reader's answer is printed), its default applies.

### `surfaces.<s>.devServer`

Placeholders in `start`, `url`, `urlCommand` and each `env` value: `{port}` (a free port
the run picks, `config show --port auto`) and `{tree}` (the worktree's name, `main` in
the main tree).

#### `surfaces.<s>.devServer.start`

- **Type:** string, a shell command run from the project root. Required.
- **Written by:** site-init (`npm --prefix <folder> run dev -- --port {port}` for its
  scaffold).
- **Read by:** the engine's step 1 (started in the background where no server answers at
  the URL).
- **When absent:** the profile does not resolve.

#### `surfaces.<s>.devServer.url`

- **Type:** string, the URL the started server answers at. Required.
- **Written by:** site-init (`http://localhost:{port}`).
- **Read by:** every capture, walk and check of the run (`docs/engine/steps.md` → 1).
- **When absent:** the profile does not resolve.

#### `surfaces.<s>.devServer.urlCommand`

- **Type:** string (a shell command) or `null`. **Default:** `null`.
- **Written by:** the owner — a project whose worktree provisioning starts its own
  server. Contract: „Interfaces", below.
- **Read by:** `config show`, which runs it and prints its URL as `devServer.url`.
- **When absent or `null`:** `url` with its placeholders filled. When it fails, `url` is
  printed as `null` with the reason, and the run stops at step 1.

#### `surfaces.<s>.devServer.env`

- **Type:** object of strings. **Default:** `{}`.
- **Written by:** the owner (a development flag that puts sample content in place, such
  as sample quotes where the site has no testimonials yet).
- **Read by:** the engine's step 1 (the server's environment) and the site's step 1:
  the state it serves is the one captured and judged (`docs/site/core.md` → 1).
- **When absent:** `{}`.

### `surfaces.<s>.build.gates`

- **Type:** array of shell commands, run from the project root (`{port}` and `{tree}`
  filled). Required (may be `[]`).
- **Written by:** site-init (`npm --prefix <folder> run build` for its scaffold); the
  owner, as the site gains checks and tests.
- **Read by:** the engine's step 5, once, immediately before reporting.
- **When `[]`:** nothing is gated; the report says so.

### `surfaces.<s>.viewports`

#### `surfaces.<s>.viewports.default`

- **Type:** array of `WIDTHxHEIGHT`, at least one. Required. site-init writes
  `["1366x768", "390x844"]`.
- **Read by:** every capture tool's default viewports (`mock-shots`, `measure`,
  `site-walks`, `detect-overlay`); the engine's step 2.
- **Written by:** site-init; the owner. **When absent:** the profile does not resolve.

#### `surfaces.<s>.viewports.judging`

- **Type:** `WIDTHxHEIGHT`, one of `default`. Required. site-init writes `1366x768`.
- **Read by:** the judging captures and readings (the first screens, the craft bar's
  slices, `page-set`, `app-shots`); the type measurements.
- **Written by:** site-init; the owner. **When absent:** the profile does not resolve.

#### `surfaces.<s>.viewports.wide`

- **Type:** array of `WIDTHxHEIGHT`. **Default:** `[]`. site-init writes `["1920x1080"]`.
- **Read by:** the wide checks of `docs/site/verification.md` and a whole-site run.
- **Written by:** site-init; the owner. **When `[]`:** the wide checks are skipped and
  said so.

#### `surfaces.<s>.viewports.owner`

- **Type:** array of `WIDTHxHEIGHT`: the owner's own screens. **Default:** `[]`.
- **Read by:** the owner's-width checks (`docs/site/verification.md`, `docs/site/core.md`
  → 3, the type tables).
- **Written by:** the owner (site-init leaves it `[]`). **When `[]`:** the owner's-width
  captures are skipped and the capture list says so (`docs/engine/steps.md` → 2 →
  „Viewports"); a step that reads a size at the owner's width reads it at the judging
  width alone, and says so.

### `surfaces.<s>.canvasHex`

- **Type:** `#rrggbb`, the page's ground. Required. site-init writes the scaffold's
  canvas token, `#ffffff`.
- **Written by:** site-init; the build that changes the canvas token
  (`docs/site/core.md` → 5 → „The spec").
- **Read by:** `design-harness lightest-pixel` (the parent a ground is measured against,
  `docs/site/verification.md` → „Grounds and text, measured").
- **When absent:** the profile does not resolve.

### `surfaces.<s>.srcGlob`

- **Type:** string, a glob relative to the project root. Required. site-init writes
  `<folder>/src/**`.
- **Written by:** site-init; the owner.
- **Read by:** the non-breaking-space hook (which edits are the surface's),
  `design-harness nbsp-diff`, and the settle step's sweep for sentences that still call
  the look exploring (`skills/site-settle/SKILL.md` → „What „Settle" writes").
- **When absent:** the profile does not resolve.

### `surfaces.<s>.productionDomain`

- **Type:** string or `null`. **Default:** `null`.
- **Written by:** site-init (topic 7); the owner.
- **Read by:** the site's step 2 only to say it is never fetched: it lags the tree the
  run is changing (`docs/site/core.md` → 2).
- **When `null`:** nothing changes.

### `surfaces.<s>.samplePages`

- **Type:** array of page names, at least one. Required. site-init writes `["index"]`.
- **Written by:** site-init; the owner, as pages of new frames are added.
- **Read by:** a whole-site run's capture sample (`docs/site/whole-site.md`).
- **When absent:** the profile does not resolve.

### `surfaces.<s>.walks`

- **Type:** path to a module, or `null`. **Default:** `null`. Contract: „Interfaces" →
  „The walks module", below.
- **Written by:** the owner, once the site has an interactive part (a question flow, a
  form, the header's menus).
- **Read by:** `design-harness site-walks` (`docs/site/core.md` → 2; a whole-site run).
- **When absent or `null`:** the interactive parts are captured at rest and named
  unwalked.

### `surfaces.<s>.inboundSources`

- **Type:** array of paths. **Default:** `[]`.
- **Written by:** the owner (the product's code, its e-mails, the project's other sites).
- **Read by:** the structure pass, which searches them for links into the site
  (`docs/site/whole-site.md`).
- **When `[]`:** the outside arrivals are the shared links and search alone.

### `surfaces.<s>.login`

- **Type:** path to a module, or `null`. **Default:** `null`. Contract: „Interfaces" →
  „The login provider", below.
- **Written by:** the owner of a `product-ui` surface that signs in (a marketing site
  signs no one in).
- **Read by:** `design-harness app-shots`, `measure` and `detect-overlay` with
  `--account`.
- **When absent or `null`:** no account flags; a tool passed `--account` fails naming
  this key.

## `hooks`

Each hook names a project's own command in place of the plugin's default. A command is
started with the Skill tool, by its name as written (`/land`).

### `hooks.isolation`

- **Type:** `"worktree"` or `"none"`. **Default:** `"worktree"`.
- **Written by:** site-init (the default); the owner.
- **Read by:** the engine's step 1: with `worktree` a run enters a worktree
  (`EnterWorktree`) and offers to remove it on „Verdict only"; with `none` it works in
  the tree it was started in.
- **When absent:** `worktree`.

### `hooks.landing`

- **Type:** string (a command) or `null`. **Default:** `null`.
- **Written by:** the owner.
- **Read by:** the engine's steps 4 and 8 (who lands the work, when learnings are
  taken); `/design-harness:site-settle` (with it set, the landing command asks the settle
  question).
- **When `null`:** the run asks the settle question itself when the owner says the work
  is done, and landing is the owner's merge of the run's branch.

### `hooks.learnings`

- **Type:** string (a command) or `null`. **Default:** `null`.
- **Written by:** the owner.
- **Read by:** the engine's step 8.
- **When `null`:** the run proposes its own learnings at the landing moment.

### `hooks.plan`

- **Type:** `null`, or an array of two commands: the project's plan command and its build
  command, for structural changes. **Default:** `null`.
- **Written by:** the owner.
- **Read by:** the engine's steps 3 and 5 (a structural build is planned and built by
  them, `auto` passed on).
- **When `null`:** the engine's own phased build.

### `hooks.factsRefresh`

- **Type:** string (a command) or `null`. **Default:** `null`.
- **Written by:** the owner.
- **Read by:** the site's facts check (`docs/site/core.md` → 1), the settle's ranking
  check and the report's ranking line.
- **When `null`:** `/design-harness:site-facts`.

### `hooks.voiceRefresh`

- **Type:** string (a command) or `null`. **Default:** `null`.
- **Written by:** the owner.
- **Read by:** the hooks agent's and step 4's line naming the voice command
  (`docs/site/page.md` → 3, 4).
- **When `null`:** `/design-harness:site-voice`.

### `hooks.settle`

- **Type:** string (a command) or `null`. **Default:** `null`.
- **Written by:** the owner.
- **Read by:** every place the site procedure asks the settle question.
- **When `null`:** `/design-harness:site-settle`.

## Records

The files the profile names. Who writes each, who reads it, and what a new site starts
with; what each holds in full is `docs/site/records.md`.

### `PRODUCT.md` (`surfaces.<s>.records.product`)

Impeccable's product schema (marker `<!-- impeccable:product-schema 1 -->`): Platform,
Stack, what the file binds, „What binds every design direction", Users, Product Purpose,
Positioning, Operating Context, Capabilities and Constraints, Brand Commitments (with
Perception checks, Trust is content, Voice, Pictures), Evidence on Hand, Product
Principles, Accessibility & Inclusion (`docs/site/records.md` → „`PRODUCT.md`").
**Written by** site-init from the interview, open slots as `Open — needs the owner`
lines; then the owner. **Read by** every site run, Assessment A, the writer, the copy
evaluator, the directions' and pictures' briefs. **Absent:** `config check` fails.

### `DESIGN.md` (`surfaces.<s>.records.design`)

Impeccable's design schema: the look as built, by kind, naming no code. **Written by**
the first build of a look, then every build that changes it. **Read by** the implementer
and every fix within the look. **Absent** on a new site: a warning; nothing binds yet.

### `IDENTITY.md` (`surfaces.<s>.records.identity`)

Line 1 the look's mode (`look: exploring` | `look: settled <date>`); „Pages", one row per
page with its `composition:` mode; „Fixed and open"; „Built so far"; the look by part.
**Written by** site-init (a stub: `look: exploring`, an empty Pages table, nothing
fixed); the builds; `/design-harness:site-settle`. **Read by** step 0 of every site run
(the routing). **Absent:** `config check` fails.

### The instructions file (`surfaces.<s>.records.instructions`)

The mechanics: how the site loads, builds, tests and is served; where its pictures and
their sources records live; its writers and their contracts; its scratch pages; the
code's rules, with the framework preset's notes. **Written by** site-init in the four
places' convention; then every build that changes a mechanic. **Read by** the
implementer and the site's own sessions. **Absent:** `config check` fails.

### The product facts (`product.factsFile`)

The stamp line (matched by `product.facts.stampPattern`), „In one paragraph", „Plans and
price", „What it does", „What the product never does", „What the visitor has today, and
what they believe", the benefits `B1`…`Bn`, „Ranking" (per page),
„Checkable numbers", „Open — needs the owner". **Written by** site-init (minimal, an
owner-dated stamp), then only the facts command with the owner's yes. **Read by** the
facts check, Assessment A, the writer, the hooks agent, the substance test. **Absent:**
`config check` fails.

### The persona cards (`audience.personasFile`)

One card per visitor: a `## <visitor>` heading, `Market: <market>.`, who they are, what
they do today instead, their objection, how they arrive. Marked „a lens, not evidence":
no hook cites a card as evidence. **Written by** site-init; the owner. **Read by** the
hooks agent; the voice command's segments. **Absent:** `config check` fails.

### The voice digest (`audience.voiceFile`)

The stamp (export day, the days covered, rows per kind of source, the source), why they
said no counted per segment, objections by theme, what decided a demo or a purchase, the
words they used, what the digest does not say; no names, organisations, towns, phone
numbers, e-mails or registry numbers. **Written by** the voice command only. **Read by**
the hooks agent. **Absent:** the fallback of `audience.voiceFile`, above.

### The blind readers' paragraphs (`audience.readerFile`)

`## headline`, `## piece`, `## section`, `## understand`: one second-person paragraph
each, naming no product. **Written by** site-init, from the first persona card. **Read
by** `design-harness blind-read`. **Absent:** `config check` fails.

### The calibration gallery (`calibration.dir`)

`README.md` (a line per picture on why it is there, grouped by verdict and, for a look's
pictures, by the look) and one folder per `calibration.verdictFolders`. **Written by**
site-init (the folders, the README, the craft bar's crops in `references/`); the site
runs and the settle file what the owner supplies, keeps or rejects. **Read by** the
gallery reading, the craft-bar readings' anchors, the picture agent. **Absent:** the
folder fails `config check`; empty folders are warnings and their fallbacks are
`calibration.dir`'s.

### The copy examples (`copy.examplesDir`/`<language>.md`)

Real headings and leads from sites first written in the language, each with its URL and
the date it was read. **Written by** the engine before the copy path's first evaluator
run in a language. **Read by** the writer and the copy evaluator. **Absent, or quoting no heading
and lead:** the run fills it first (`docs/site/core.md` → 3 → „A language without
examples").

### The image styles (`images.stylesDir`)

`<style>.json` (description, prompt, rules, palette, default engine, aspect) with its
references in `<style>/refs/` (`docs/site/pictures.md` → „Styles"). **Written by** a run
that earns a style. **Read by** `design-harness image`. **Absent** (empty): no style yet.

### `siteRules` (`surfaces.<s>.records.siteRules`)

Markdown, one `## <step>` heading per engine step it extends. **Written by** the owner.
**Read by** step 0, then each step with its heading. **Absent:** nothing added.

## Interfaces

Commands and modules the profile names are the project's own; each meets a contract.

### The capture command (`pictures.appCapture.command`)

Specified in `docs/site/app-pictures.md` → „The capture command". In short, run from the
project root, it signs in as `pictures.appCapture.demoAccount` and answers:

- `<command> --list` — the shots it holds, each a screen of the product in one state at
  one window size of its own;
- `<command> <shot> --out <dir>` — that shot's still (a 2× PNG) into `<dir>`;
- `<command> --record <shot> --out <dir>` — its clip, where the shot has one;
- `--base <url>` on any of them, where the product's server is not the command's
  default (a `product-ui` surface's `devServer`, where the project has one).

It exits non-zero on failure. A new or changed shot is a change to the command, made in
the project.

### The login provider (`surfaces.<s>.login`)

A module documented in `lib/browser/login.mjs` (its header comment). It exports
`loginCode({ base, account, password, workspace })` (required: Playwright lines, run at
the top of an `async page => { … }` body, that open `base`, sign `account` in and land
on the app; `password` and `workspace` are `null` when not passed; it throws to refuse
an argument), and optionally `checkEnv({ cwd, projectRoot })` (nothing, or what is
missing) and `afterGotoCode()` (lines run after each route is opened, throwing when the
app sent the account elsewhere). `design-harness app-shots`, `measure` and
`detect-overlay` load it only with `--account`.

### The walks module (`surfaces.<s>.walks`)

A module documented in `tools/site-walks/siteWalksLib.mjs` (its header comment), whose
default export (or named exports of the same names) is data:
`{ walks: [{ name, perProfile?, steps: [step…] }], profiles?, defaultProfiles?,
fullSuffix? }`. A step is `goto`, `click`, `fill`, `shot`, `wizard` and the other kinds
listed there; a target names an element by selector or accessible name. `design-harness
site-walks --list` prints what a module declares; the fixture's
`tests/fixtures/profile/site/walks.mjs` is a small example.

### The counts command (`product.facts.countsCommand`)

Run from the project root; prints one count per line, as `<what is counted>: <number>`,
in the words the facts file's „Checkable numbers" uses; exits non-zero on failure.

### The URL command (`surfaces.<s>.devServer.urlCommand`)

Run from the project root with `devServer.env` set; prints the running server's URL as
its last line; exits non-zero when there is none.

### Hook commands (`hooks.*`)

A command named in a hook is a slash command or skill of the project's, started by the
procedure with the Skill tool where the plugin's own skill would run (`auto` passed on,
last, from an unattended run), and answering for the same duty: `factsRefresh` changes
the facts only with the owner's yes, `voiceRefresh` writes the digest
`audience.voiceFile` names, `settle` asks only the owner and writes what the answer
settles (`skills/site-settle/SKILL.md`), `landing` runs `hooks.learnings` where that is
set, then asks the settle question, before it commits (`docs/engine/steps.md` → 8).

## Presets

`config show` merges two presets, by name; both are plain data.

- **`languagePreset`** (`lib/languages/<language>.mjs`): `code`, `name`, `diacritics`
  and `transcriptionNote` (the transcription question), `nbspRules` (where a plain space
  must be U+00A0), `abbreviations` (the copy evaluator's sentence splitting),
  `glyphSubset` and `requiredGlyphs` (a typeface's check).
- **`surfaces.<s>.frameworkPreset`** (`lib/frameworks/<framework>.mjs`):
  `devToolbarCss` (hidden in every capture), `devOnlyStrips` (removed from a served page
  saved as a static file), `islandTag` (the element that wraps an interactive island),
  and `notes` — short rules for how the site's code rules apply in the framework
  (`docs/site/records.md` → „The code's rules"), copied by site-init into the
  instructions file.

A new preset is one file in that folder, with the keys of the others.

## What `config show` adds

Besides every key above, resolved: `profilePath`, `projectRoot`, `mainTree` (the parent
of the git common dir), `tree` (the worktree's name, `main` in the main tree),
`stateDir` (`<main tree>/.design-harness/`, the tools' project state — the craft-bar
store, the spend ledger, the pending image generations; one `.gitignore` line),
`userStateDir` (`~/.cache/design-harness/<project-slug>/`), `port` (with `--port`) and
`surface` (with `--surface`); and per surface `devServer.urlFrom` (`url` or
`urlCommand`) and, where `urlCommand` failed, `devServer.urlError`.
