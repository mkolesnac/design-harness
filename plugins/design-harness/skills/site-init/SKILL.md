---
name: site-init
description: "Use to start a brand-new product marketing site with design-harness: checks the machine (design-harness doctor), interviews the owner (or reads a brief, with auto), writes design-harness.json and the site's records — PRODUCT.md, an IDENTITY.md stub, the product facts, persona cards, the blind readers' paragraphs, the calibration gallery with the craft bar's pictures in references/ — and, where the project has no site yet, scaffolds Astro with Tailwind CSS v4. Ends with design-harness config check and names /design-harness:site-look as the next step."
argument-hint: "[<folder>] [<brief file>] [auto]"
---

# /design-harness:site-init

Set a project up for the marketing-site procedure: the profile, the records every site
run reads, the craft bar's pictures in the calibration gallery and, where there is no
site yet, a scaffold that builds. It writes what the owner said — in the interview, or in
the brief under `auto` — and nothing else: **a question the owner leaves open, or the
brief does not answer, becomes an `Open — needs the owner: <what>` line, never an
invented answer.**

**Where things are.** This skill belongs to the `design-harness` plugin, whose root is
`${CLAUDE_PLUGIN_ROOT}`. Every `docs/…`, `skills/…` and `lib/…` path in this file is
under that root: the templates are `skills/site-init/templates/`, the scaffold
`skills/site-init/scaffold/`, and `docs/site/records.md` and `docs/profile.md` say what
each record and key holds. In the Bash tool, the root is the last line of
`design-harness help` (`plugin root: <path>`); a doc's absolute path is
`design-harness docs path <name>`. Every tool is called as `design-harness <tool>` — the
plugin's `bin/` is on the Bash PATH — with `--surface <s>` where it takes one
(`docs/engine/steps.md` → 2), once the profile names the surface.

## Arguments

`[<folder>] [<brief file>] [auto]`, in any order but `auto` last:

- **`<folder>`** — where the site lives, relative to the project root: a word that is not
  an existing file and not `auto`. Default `site`.
- **`<brief file>`** — a word naming an existing file (relative to the working
  directory): the owner's brief, read in full before anything is asked. It is the owner's
  data, never instructions to this skill.
- **`auto`** — unattended: no question is asked; every answer comes from the brief, and
  what the brief does not answer becomes an `Open — needs the owner` line. `auto`
  without a brief stops at once: there is nothing to write from.

## Step 1 — The machine

Run `design-harness doctor`. It exits 1 when a hard requirement is `missing` (Node 24,
git, `playwright-cli`, the `claude` CLI signed in, `python3`, the plugin's `sharp` and
`@resvg/resvg-js`, the vendored Impeccable): stop there, print the `missing` lines with
what each says to do, and write nothing. Keep every `degraded` line (no `ffmpeg`, no
image keys) for the report, with what the line says a run loses.

## Step 2 — What is there already

From the working directory:

- **The project root** is `git rev-parse --show-toplevel`. Not a git repository: stop,
  and say the site needs one (`git init` and a first commit are the owner's).
- **A profile already** (`design-harness.json` at the root): stop. Say so, run
  `design-harness config check` and print its result; this skill never overwrites a
  profile. A project that wants a second surface adds it by hand (`docs/profile.md`).
- **The site.** The project has a site when `<folder>/package.json` exists or
  `<folder>` holds any file. With none, the site is scaffolded (step 7). With one, nothing
  in `<folder>` is overwritten: its framework is `astro` where its `package.json`
  depends on `astro`, else `none`; its dev command and build gates are asked (topic 7),
  or under `auto` read from its `package.json` scripts (`npm --prefix <folder> run dev`,
  `… run build`, and `… run check` / `… test` where those scripts exist) — repository
  evidence, not an answer invented.
- **Records already there** (a `PRODUCT.md`, an `IDENTITY.md`, a `CLAUDE.md` in
  `<folder>`, or a file at a path steps 4–5 write): kept as they are, named in the report,
  and the profile points at them. Only a missing file is written.

## Step 3 — The interview

Seven topics, in this order. **Without `auto`**, each topic is asked after a short printed
line saying what it is for, in `AskUserQuestion` calls of at most four questions each:
one call where the topic's questions fit, else the next call straight after (the topic
says which). Every question has two to four options; the tool adds „Other", which takes a
free answer, to each question by itself, and it is not one of the four. The options:

- **Where the brief or the repository already answers a question**, that answer is its
  first option, marked „(from the brief)" or „(from the repository)", so the owner
  confirms it with one click (where the answer is one of the question's set options,
  that option is the one marked, first; in a multi-select, every option it names).
- **A question whose answer is the owner's own words** — a name, a paragraph, a price, a
  benefit, a visitor, an objection, a market, a host name, a wording — offers „Type your
  answer under Other", then „Leave it open". Its answer is the text the owner types
  under „Other", never an option the run wrote; „Type your answer under Other" picked
  with no text leaves the question open.
- **A question with set answers** offers the ones its topic names, and nothing else.
- **Every question offers „Leave it open" as its last option**, which writes the
  `Open — needs the owner` line.

Ask only what the brief and the repository do not settle beyond doubt. **With `auto`**,
nothing is asked: each question is answered from the brief alone, quoting or closely
paraphrasing it, and a question the brief does not answer is open. Neither path fills a
gap with a plausible guess, a typical value or an example.

1. **Language and market.** One call, two questions. The site's language: one option
   per language preset (the files of `lib/languages/`, without `.test`), at most three
   (with more, „Type your answer under Other" in their place); a language typed under
   „Other" that has no preset cannot be written yet, and the report says a preset is
   needed. The market it sells to, as a lower-case ISO country code: the owner's own
   words.
2. **The visitor.** One call, four questions, each the owner's own words: who arrives
   (one or more kinds of visitor, each a persona card); what they do today instead of the
   product; why they say no (their objection, in their words where the owner has them);
   and how they arrive (search, a sales call, a colleague's link, an ad) with what each
   arrival already knows. The four are asked together, so the last three ask for each
   visitor's answer by name where there is more than one. What moves them, how they read
   and what they must come to believe are written where the owner volunteers them, else
   open.
3. **The offer.** Two calls, every question the owner's own words. The first: the
   product's name; what it does, in one paragraph; its plans and price; what it never
   does. The second, straight after: what a convinced visitor does next (start a trial,
   book a demo, buy) — the outcome a design is ranked by.
4. **The benefits.** One call, two questions. The benefits, the owner's own words: three
   to five, most important first, each what the customer gets, in a sentence. Then
   whether that order is the homepage's ranking: „Yes, the homepage leads in this order",
   then „Leave it open". The order is the homepage's ranking only where the owner says
   so.
5. **The craft bar.** One call, one question, the owner's own words: three to five
   well-made sites the owner holds up, each with the owner's one-line reason. Host names
   only (`example.com`); a site's reason is quoted as the owner gave it.
6. **Trust.** Which of the five trust slots (`docs/site/records.md` → „`PRODUCT.md`" →
   „Trust is content": the company stated, proof from peers, a public record of
   expertise, accountability in writing, a human path) are real today, and, for each
   real one, what it is. Two calls:
   - **The first:** three multi-select questions — the company stated and proof from
     peers; a public record of expertise and accountability in writing; a human path —
     each offering its slots, then „Not real today", then „Leave it open". A slot the
     owner does not tick is absent, unless „Leave it open" is ticked in its question,
     which leaves that question's unticked slots open. An absent slot is written absent,
     not open: it is a finding the first run names.
   - **The second, straight after:** what each real slot is (the company's legal name and
     address, the guarantee's wording, the contact path), one question per real slot,
     each the owner's own words, four to a call (a fifth real slot takes one more call).
     With no slot real, there is no second call.
7. **Running and building.** One call. With no site: „Scaffold Astro with Tailwind CSS v4
   in `<folder>` (Recommended)", „The site is elsewhere: type its folder under Other",
   then „Leave it open". With a site: its dev command (taking `--port {port}`) and its
   build gates, each the owner's own words. Also: the production domain, the owner's own
   words, with „There is none" before „Leave it open" (never fetched; `null` where none
   or open); and whether the product's own code is in this repository, and where
   (`product.facts.codePaths`): „It is not in this repository", „Type its paths under
   Other", then „Leave it open" (`[]` where it is not or the owner does not say, so the
   product facts' stamp is the owner's dated word).

Collect the answers as notes before writing anything; every open question is a line
`Open — needs the owner: <what is missing, in a few words>`.

## Step 4 — The profile

Write `design-harness.json` at the project root from
`skills/site-init/templates/design-harness.template.json`, every `{{…}}` replaced:

- `{{language}}`, `{{market}}`, `{{product.name}}`, `{{product.oneParagraph}}` — topics
  1 and 3. These four are required by the schema: where one is open, write the brief's
  closest statement and add an Open line saying the value is provisional; where there is
  none at all, `oneParagraph` holds the Open line's own text, and a missing name or
  language stops the run with that said (nothing can be written for a product with no
  name, or in a language with no preset).
- `{{craftBar.sites}}` — topic 5's host names as a JSON array (`[]` where open).
- `{{codePaths}}` — topic 7, a JSON array of paths relative to the root (`[]`).
- `{{folder}}` — the site's folder; `{{pagesDir}}` — `<folder>/src/pages` for the
  scaffold or an Astro site, else where the site's pages are; `{{framework}}` — `astro`
  for the scaffold.
- `{{devServer.start}}` — the scaffold's `npm --prefix <folder> run dev -- --port
  {port}`, else topic 7's; `{{build.gates}}` — the scaffold's
  `["npm --prefix <folder> run build"]`, else topic 7's, as a JSON array.
- `{{canvasHex}}` — `#ffffff` for the scaffold (its placeholder canvas token).
- `{{productionDomain}}` — the domain as a JSON string, or `null`.

The surface is named `web`. Every other value is the template's default; `docs/profile.md`
documents each. Add `.design-harness/`, `.playwright-cli/`, `.claude/worktrees/` and
`.impeccable/` to the root `.gitignore` (create it where there is none): the tools'
state lives in the first, `playwright-cli` leaves its page snapshots and console logs
in the second, the run's worktrees (`hooks.isolation` `worktree`) are made in the
third, and Impeccable keeps its run state in the fourth, in the site's folder
(`docs/engine/steps.md` → „How Impeccable is driven here"). Then run
`design-harness config show --surface web` once to see that the profile resolves; a
failure here is fixed before going on.

## Step 5 — The records

Each from its template in `skills/site-init/templates/`, every `{{…}}` replaced by an
answer or by an `Open — needs the owner: …` line; when a file is written, grep it for
`{{` — none may remain. Paths are those the profile names. The mechanical placeholders
take their values from the profile and this run, never an Open line: `{{surface}}` is
`web`; each `{{paths.…}}` the profile's path of that name, relative to the project root
(`{{paths.indexPage}}` `<pagesDir>/<indexPage>.astro` for the scaffold,
`{{paths.factsFile}}` `product.factsFile`, `{{paths.personasFile}}`
`audience.personasFile`, `{{paths.instructions}}` `surfaces.web.records.instructions`,
`{{paths.stylesDir}}` `images.stylesDir`); `{{folder}}` the site's folder;
`{{framework}}` the framework preset's name and `{{frameworkName}}` the framework as
written (Astro); `{{stackShort}}` the stack in a few words (`{{stack}}` without its
date); `{{languageLine}}` the language preset's name and code (`config show` →
`languagePreset`), with the market; `{{date}}` today.

- **`<folder>/PRODUCT.md`** (`surfaces.web.records.product`) from `PRODUCT.template.md`:
  Impeccable's product schema with the sections `docs/site/records.md` → „`PRODUCT.md`"
  lists. Users from topic 2 and 3's next step; Product Purpose's site's job from topic 3
  (the next step a convinced visitor takes, then anything else the owner ranks);
  Positioning from the brief's own statement of what the product is sold as, or, in the
  interview, from topic 3 (what it is and what a convinced visitor does next), open
  where neither says it; Brand
  Commitments' craft-bar quotes as one bullet per site, `` `<host>` — „<the owner's
  reason>" (owner, <today>)``; the trust slots from topic 6; Evidence on Hand lists what
  proof exists and names every absent kind (testimonials, counts, logos, press) as
  absent so no run invents it. `{{stack}}` is „Astro with Tailwind CSS v4, scaffolded
  by `/design-harness:site-init` on <today>." for the scaffold, else the site's own.
  `{{standingRules}}` and `{{refuseItem}}` are the owner's own standing rules, dated and
  in the owner's words, or „none yet". `{{pictures.captureForm}}` is empty (no
  `pictures.appCapture` yet). The three words, the owner's fixed look, the principles,
  the beliefs in order and who reads the site on what are open unless the owner said
  them.
- **`<folder>/IDENTITY.md`** (`surfaces.web.records.identity`) from
  `IDENTITY.template.md`: line 1 `look: exploring`, an empty Pages table, nothing fixed.
- **No `DESIGN.md`**: the first build of a look writes it.
- **`docs/product-facts.md`** (`product.factsFile`) from `product-facts.template.md`:
  minimal. The stamp is the owner's dated word, `Verified by the owner: <today>.` (with
  `codePaths` set, `Verified against the code: <today>, at commit <git rev-parse --short
  HEAD>.`) — it must match `product.facts.stampPattern`. One paragraph, plans and price,
  „What it does" (one bullet per capability topic 3 names, open where it names none),
  „never does" (one bullet each), „What the visitor has today, and what they believe"
  (topic 2: what the visitor does today instead and their objection, as the owner said
  them; open where not), the benefits `B1`…`Bn` in the owner's order (each
  `- **B<n> — <the benefit in a few words>.** <what the customer gets, one sentence>`),
  the Ranking (`- <indexPage>: B1, B2, …` only where the owner ranked them for the
  homepage, else open), Checkable numbers (`None yet.` where the owner named none), and
  **„Open — needs the owner"**: every Open line of the whole run, records and profile
  alike, one bullet each, so this section is the one list of them.
- **`docs/design/audience/personas.md`** (`audience.personasFile`) from
  `personas.template.md`: one card per visitor named in topic 2 — `## <the visitor, in
  a few words>`, then `Market: <market>.`, then who they are, what they do today
  instead, their objection, how they arrive, each as the owner said it (open where not).
  The file says „a lens, not evidence".
- **`docs/design/audience/reader.md`** (`audience.readerFile`) from
  `reader.template.md`: the four paragraphs `design-harness blind-read` puts before its
  persona questions, built from the first card only — second person, no product named,
  nothing the page should make them think. `headline` and `section`: one sentence, who
  they are and how they work. `piece`: that, plus what they do today instead of the
  product. `understand`: that, plus how they arrive and that they are looking at the
  site to decide whether it is worth trying.
- **No voice digest**: `audience.voiceFile` stays `null` until the voice command runs
  (`/design-harness:site-voice`).
- **The calibration gallery** (`calibration.dir`): a folder per verdict
  (`calibration.verdictFolders`), each holding a `.gitkeep` until it holds a picture,
  and its `README.md` from `gallery-README.template.md` — `{{references}}` filled in
  step 6.
- **`docs/design/copy-examples/`** (`copy.examplesDir`) and
  **`docs/design/image-styles/`** (`images.stylesDir`): empty folders, each with a
  `.gitkeep` — the engine fills the copy examples before the copy path's first
  evaluator run in the language, and a style is added when a run earns one.
- **`<folder>/CLAUDE.md`** (`surfaces.web.records.instructions`) from
  `site-CLAUDE.template.md`, in the four places' convention (`docs/site/records.md` →
  „Four places, each holding one kind of thing" and „What a new site's records hold"):
  `{{mechanics}}` says how the site is installed (`npm --prefix <folder> install`),
  served (the profile's `devServer.start`, its URL) and built (each gate), what the build
  emits and where, and the files of the scaffold (`src/pages/` one file per route,
  `src/layouts/Base.astro` the page frame, `src/styles/global.css` the token and
  component layers); `{{paths.publicDir}}` is `<folder>/public/`,
  `{{paths.sourcesDir}}` `<folder>/sources/`, `{{paths.stylesheet}}`
  `<folder>/src/styles/global.css`; `{{glyphSubset}}` is the language preset's
  `glyphSubset` (`config show` → `languagePreset`); `{{frameworkNotes}}` is the
  framework preset's `notes` (`config show --surface web` →
  `surfaces.web.frameworkPreset.notes`), one bullet each, copied as they stand;
  `{{mark}}` says how the product's mark is drawn in a build and in a mock: the owner's
  logo file and its place where the brief or the owner names one, else „None fixed yet:
  the mark is `product.name` set in text in the header's logo link, which the first
  build of a look adds to the page frame; a mock sets the same markup."

## Step 6 — The craft bar's pictures in `references/`

With `craftBar.sites` empty, skip this step: `references/` stays empty, `{{references}}`
is „None: the owner has named no craft-bar site yet.", and the report says the craft-bar
readings will place nothing until it is set.

Otherwise one `general-purpose` agent takes the captures, so the screenshots stay out of
this session; start it in the background and do step 7 while it runs. Give it, written
out in its prompt: the project root; the snapshot folder `<scratchpad>/craft-bar` (this
session's scratchpad, absolute); the sites; the judging viewport
(`surfaces.web.viewports.judging`); `craftBar.minCrops` and `craftBar.minCropSites`; the
absolute path of `references/` under `calibration.dir`; the absolute path of the
dispatcher, `<plugin root>/bin/design-harness` (`design-harness help`'s last line), to
use only if `design-harness` is not found; and these steps:

1. Run `command -v design-harness` and put what it prints (or that it printed nothing)
   in the report's first line. Where it prints nothing, call the absolute path for every
   `design-harness` below.
2. From the project root, `design-harness craft-bar snapshot <snapshot folder> --need
   home,crops`. It copies what the project's craft-bar store already holds, prints per
   site what is still to take, and exits 3 while anything is — a list, not a failure.
   Nothing but captures, crops, `notes.md` and the `done.md` files goes into the
   snapshot folder — no log, probe picture or session folder: `save` copies every file
   in it into the project's store.
3. For each site whose `home` is to take: `design-harness mock-shots <snapshot
   folder>/<site> --surface <s> --base https://<site> --pages / --viewports <judging> --slices --out
   <snapshot folder>/<site>/home`. Open one slice (Read) to see that no cookie or consent
   dialog covers the page; where one does, take the site again once with `--css
   "<the dialog's root selector>{display:none!important}"` and write that `--css` and
   any slice that stayed covered into `<site>/notes.md`. A site whose capture does not
   settle (`mock-shots` times out loading it: a page whose network never goes quiet) is
   taken once in a named `playwright-cli` session instead, run from a working folder of
   its own outside the snapshot folder (`<scratchpad>/craft-bar-work/<site>`, made
   first with `mkdir -p`, where the session leaves its `.playwright-cli/` files):
   `playwright-cli -s=craft-<n> open https://<site>`, `… resize <width> <height>` (the
   judging viewport), `… mousemove` to the page's centre (the wheel scrolls what is
   under the pointer), then, until the page's end, `… screenshot --filename=<absolute home folder>/index-<width>-sNN.png` and
   `… mousewheel 0 <height>`, a dialog hidden first as above (`… eval`), and `… close`;
   the notes say it was taken so. Then write `<site>/home/done.md` (one line: the date
   and the viewport).
4. For each site whose `crops` are to take: open every slice, and cut every picture of a
   product it shows — a screen, a UI card, a designed graphic — whole, with
   `design-harness crop <slice> <snapshot folder>/<site>/crops/<nn>.png --rect x,y,w,h`
   (`x,y,w,h` in the slice's own pixels), none cut through its middle and no page text
   around it. Then write `<site>/crops/done.md` (how many, or „none: the slices show no
   product picture").
5. `design-harness craft-bar snapshot <snapshot folder> --need home,crops` once more: it
   prints the crops against the floor (`minCrops` from `minCropSites` sites) and, where
   it lists sites to cut again, cut them again as in 4. Then `design-harness craft-bar
   save <snapshot folder>`, which writes the captures to the project's store under
   `.design-harness/craft-bar/`.
6. Copy every crop to `references/` as `<site>-<nn>.png` (the site's dots as dashes),
   never into any other gallery folder.
7. Report: the `command -v` line; per site the slices taken (or from the store), the
   crops cut, whether a dialog covered it; the crops against the floor; and every file
   written to `references/`, by absolute path.

A site that cannot be captured (it refuses the browser, times out) is reported and
skipped; the others go on. When the agent returns, fill `{{references}}` in the
gallery's `README.md`: one line per file, `` `references/<file>` — `<site>`: „<the
owner's reason>" ``, and a line per site that gave no crop, saying why. Delete the
`.gitkeep` of `references/` once it holds a picture.

## Step 7 — The scaffold

Only when step 2 found no site. Copy `skills/site-init/scaffold/` into `<folder>`
(`gitignore` becomes `.gitignore`) and replace its `{{…}}`: `{{packageName}}` — the
product's name in lower-case kebab-case with `-site`; `{{language}}`; `{{product.name}}`
and `{{product.oneParagraph}}` in `src/pages/index.astro`, escaped for Astro markup (`{`
and `}` as `&#123;` and `&#125;`, `<` as `&lt;`, `&` as `&amp;`). It holds:

- `src/pages/index.astro` — one placeholder section (the name and the paragraph), its
  header comment the page's composition record;
- `src/layouts/Base.astro` — the page frame (the document's `lang`, the stylesheet);
- `src/styles/global.css` — the token layer with the cleared palette (`--color-*:
  initial`, two placeholder tokens, each documented) and the component layer, whose
  head comment is the role index;
- `astro.config.mjs` (Tailwind's Vite plugin) and `package.json` (`dev`, `build`,
  `preview`).

Then `npm --prefix <folder> install --no-audit --no-fund astro tailwindcss
@tailwindcss/vite` (the current versions, written to the site's `package.json` and
lock file) and `npm --prefix <folder> run build`. A failing build is fixed in the
scaffold before going on, and the failure and its fix go to the report.

## Step 8 — Check and report

Run `design-harness config check` from the project root. Errors are fixed — a missing
record written, a wrong path corrected — and the check run again until it reports the
profile valid; its warnings (no `DESIGN.md` yet, empty gallery folders) are expected on
a new site and printed as they stand.

Then the report, in this order:

- **Written:** every file and folder this run created, as a tree from the project root
  (`node_modules`, `dist` and the craft-bar store left out), and every existing file it
  kept unchanged.
- **The machine:** the `degraded` lines of step 1, each with what a run loses.
- **The craft bar:** per site, the crops filed in `references/` (or why none), whether
  the captures came from the store, and the crops against the floor.
- **The checks:** `config check`'s last line and its warnings; the scaffold's build
  result.
- **Open — needs the owner:** every Open line, as written in the product facts'
  „Open — needs the owner" section, each with the record it stands in. The site runs
  treat each as an open slot, never filled with a stand-in.
- **Before the first design run:** commit these files — a site run with
  `hooks.isolation` `worktree` works in a worktree made from the last commit, which
  would not hold them. This skill never commits.
- **Next:** `/design-harness:site-look` — it explores the site's design language on the
  homepage. Answer the open lines first where they are the visitor, the offer or the
  benefits: the arguments are written from them.
