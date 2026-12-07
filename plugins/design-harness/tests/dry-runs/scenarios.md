# Dry runs — the site procedure, walked on paper

A dry run is a site run walked through the procedure's text without running it: from the
command the owner types, step by step, each step backed by the passage it follows, to
the run's end. Walking every run below after a change catches what a change breaks
elsewhere — a run that gets stuck, a stop asked twice, a route that sends a run in a
circle — before a real run meets it. When the runs are walked, and which sets a change
walks: `docs/maintaining.md` → „Changing the procedure". Who walks them: one fresh
`design-harness:dry-run-walker` per set (`agents/dry-run-walker.md`).

Every path below is relative to the plugin root (the folder holding `agents/`, `docs/`,
`skills/` and `tests/`). Runs are walked against the fixture profile
(`tests/fixtures/profile/`, the invented product Wordbill), with the changes each run's
state names applied on paper — the walker edits no file.

## The four sets

One walker per set. Each set's walker reads in full **the common reading** (below) and
its set's additions, then walks its runs in the order listed.

| Set | Runs | Read in full, besides the common reading |
|---|---|---|
| **1 — The look** (`/design-harness:site-look` on one page; a brand-new project) | S1, S3, S4, S6, N1, N2; handovers X1, X3 | `docs/site/page.md`, `docs/site/look.md`, `skills/site-init/SKILL.md` with every file under `skills/site-init/templates/` and the file list of `skills/site-init/scaffold/`, `skills/site-voice/SKILL.md`, `docs/profile.md` |
| **2 — Page reworks and the candidate** (`/design-harness:site-improve`, the page route) | S2 (a, b), S7, S10, S11, S14; handover X2 | `docs/site/page.md`, `skills/site-facts/SKILL.md` |
| **3 — Maintain** (`/design-harness:site-improve`, the maintain route; a product-UI surface) | S5, S8, S9, S13, S15, S20, N4; handover X4 | `docs/site/maintain.md`; for N4, the fixture's `app` surface records (`tests/fixtures/profile/app/`, every file), `lib/browser/login.mjs` (the login provider's interface) and `lib/docs.mjs` |
| **4 — The whole site** (both skills; every `hooks.*` set) | S12, S16, S17, S18, S19 (a, b), N3 | `docs/site/page.md`, `docs/site/look.md`, `docs/site/maintain.md`, `docs/site/whole-site.md` |

**The common reading**, for every set:

- this file, whole: the state, the criteria, the set's runs;
- `skills/site-improve/SKILL.md` and `skills/site-look/SKILL.md` (every run is routed by
  one of them, and a handover crosses between them);
- `docs/engine/steps.md` and `docs/site/core.md`;
- `docs/site/records.md`, `docs/site/pictures.md`, `docs/site/app-pictures.md` (the
  fixture sets `pictures.appCapture`) and `docs/site/verification.md` — the docs
  `docs/site/core.md` hands its agents;
- `skills/site-settle/SKILL.md` (where a run ends on the settle question, and where it
  must not);
- the fixture profile: `tests/fixtures/profile/design-harness.json` and every file
  under `tests/fixtures/profile/` it names — `site/PRODUCT.md`, `site/IDENTITY.md`,
  `site/DESIGN.md`, `site/CLAUDE.md`, `site/site-rules.md`, `site/walks.mjs`,
  `site/src/pages/` and the layout they import, `site/src/layouts/Base.astro`, the files
  the site's `CLAUDE.md` names (`site/astro.config.mjs`, `site/src/data/plans.ts`),
  `scripts/app-capture.mjs` (the capture command), `docs/product-facts.md`, `docs/design/audience/personas.md`,
  `voice.md` and `reader.md`, the gallery's `README.md` and folders under
  `docs/design/site-calibration/`, `docs/design/copy-examples/en.md`,
  `docs/design/image-styles/`, `docs/help-center/`;
- the fixture site's pages, which the profile's page files stand for:
  `tests/fixtures/site/index.html`, `tests/fixtures/site/pricing/index.html`,
  `tests/fixtures/site/estimate/index.html`.

`docs/profile.md` is consulted, in every set, where a key's meaning or its null is in
question; Set 1 reads it in full.

**Which skill each run starts in** (after the split of the look exploration from the
other site runs): `/design-harness:site-look` — S1, S3, S4, S6, S18, N1 (after
`/design-harness:site-init`), N2, X3b; `/design-harness:site-improve` — S2, S5, S7–S17,
S19, S20, N3, X1, X3a; X2 and X4 start in `/design-harness:site-look` and are handed to
`/design-harness:site-improve`. N4 starts in a project's own design command.

## The state every run starts from

Each run's **State** line names what differs from this.

- **Today** is 2026-12-07 for every run.
- **The project** is a git repository holding the fixture profile at its root
  (`design-harness.json`, `site/`, `app/`, `docs/`, `scripts/`), its last commit holding
  all of it, the main tree checked out. The site's pages are `index` (the homepage),
  `pricing` and `estimate` (`site/src/pages/`), all three built on the shared layout
  `site/src/layouts/Base.astro` (so each is the others' sibling at step 2d); what each
  shows is the fixture site's page of the same path, and its stylesheet is the fixture
  site's `styles.css` (the role index at the head of its component layer):
  - **`index`** — the header (menus „Product" and „Help", „Pricing", the „Try the
    estimate" button); the hero („Bill a translation job in a minute, not an
    evening", with the picture of the app, an invoice with its word count attached — a
    designed piece drawn in SVG in the page, `.picture`); „What it counts for you" (three cards: words per file, rates and
    minimums, dated invoices); „How it works" (three steps); the band „Three questions,
    one estimate"; the footer with its signup form;
  - **`pricing`** — „One price per translator", the page's head, with its two price
    cards („Monthly", $12; „Yearly", $120) under it in the same section; „Questions"
    (three folds);
  - **`estimate`** — the estimate tool, a question flow ending on a result and its send
    form: an interactive surface, walked by the walks module's `estimate` walk.
- **The profile, P0** — `tests/fixtures/profile/design-harness.json` as committed, except
  that `hooks.landing`, `hooks.learnings`, `hooks.plan`, `hooks.factsRefresh`,
  `hooks.voiceRefresh` and `hooks.settle` are `null` (the plugin's own behaviour);
  `hooks.isolation` stays `worktree`. So, of the keys a run's route turns on:
  `audience.voiceFile` set (exported 2026-11-20, within `voiceMaxAgeMonths`: 3),
  `pictures.appCapture` set, `surfaces.web.walks` set, `surfaces.web.records.siteRules`
  set (`site/site-rules.md`, one heading: „3 — Diagnose"), `craftBar.sites` three
  sites, `surfaces.web.samplePages` `index`, `pricing`, `estimate`,
  `surfaces.web.inboundSources` `docs/help-center`, `surfaces.web.login` null. The copy
  examples for `en` (`docs/design/copy-examples/en.md`) quote fourteen headings and leads,
  so „A language without examples" does not fire; the capture command
  (`node scripts/app-capture.mjs --list`) lists three shots, `invoice-screen` among
  them.
- **The machine:** `design-harness doctor` all ok; image keys present (`OPENAI_API_KEY`
  set, so Impeccable's context prints `IMAGE_GEN_AVAILABLE`).
- **The product facts are current:** no commit under `product.facts.codePaths`
  (`app/src`) since the stamp's commit.
- **The calibration gallery** holds, beyond the fixture's empty folders (assumed): four or
  more pieces in `anchors/`, the craft bar's crops in `references/`, a few pictures in
  `liked/`, and, under a settled look, the settled look's pictures in `approved/`; the
  gallery's `README.md` heads each look's pictures with that look (State E: the current
  candidate's, in `liked/`; State S: the settled look's, in `approved/`). N1 walks the
  empty gallery.
- **The craft-bar store** is empty; a run captures what it needs.
- **The records**, as the fixture holds them, but for `IDENTITY.md` and `DESIGN.md`, which
  each run sets to one of two states:
  - **State E — the look exploring, with a candidate.** `IDENTITY.md` line 1
    `look: exploring`; „Pages" (not read while exploring) as the fixture's; „Built so
    far": one current candidate, built and landed 2026-11-10 on the homepage and on the
    frame and head of every page, recorded as `docs/site/look.md` → 3a → „Recorded when
    the owner has a candidate built" says (palette, grounds, motion, picture style);
    `DESIGN.md` describes that candidate. (The fixture's own `IDENTITY.md` records
    nothing built: that is N1's state.)
  - **State S — the look settled.** `IDENTITY.md` line 1 `look: settled 2026-11-20`, the
    owner's words under it; „Fixed and open" holds the fixed core (type, palette,
    grounds — how the header is arranged stays open, `docs/site/core.md` → 3 → „The
    identity's open layer") and the open layer; „Built so far": every page — `index`,
    `pricing` and `estimate` — built whole in the settled look; „Pages": the homepage's
    row as each run says,
    `pricing` and `estimate` with no row (so `composition: exploring`) — each page a line
    of its own, since the three share only the frame's layout; `DESIGN.md`
    describes the settled look as built.
- **The owner** answers every stop with the option the procedure marks „(Recommended)",
  unless the run says otherwise; a stop that marks none is a finding (`site-init`'s
  interview, whose one marked option is topic 7's scaffold, is answered as N1's State
  says). After the build the
  owner makes no correction and then says the work is done. The learnings a run then
  proposes (`hooks.learnings` null: `docs/engine/steps.md` → 8) are asked before the
  settle question, as `docs/site/core.md` → „Where a site run stops" → „The learnings"
  says; the runs' stop lists below leave them out.

## Pass criteria

A run passes when it meets every criterion common to every set, the criteria of each
set it belongs to, and its own „Passes when" lines.

### Common to every set

Each run passes when:

- it is routed at step 0 by one row of one skill's routing table — after at most one
  handover; a whole-site run re-routed at its structure stop by the row its pick names
  aside — and reads that skill's „The files a run reads" in their order, the project's
  `siteRules` heading with the step it names (N4, which no skill routes, reads the
  engine alone);
- every step it takes is backed by a passage; a step the walker has to guess is a fail,
  the silence its passage at fault;
- every stop it reaches is one `docs/site/core.md` → „Where a site run stops" lists (N4:
  one the engine's steps name; N1's `site-init` half: the topic calls of
  `skills/site-init/SKILL.md` → „Step 3 — The interview", asked as that step says),
  asked as that section and the doc holding the stop say (one `AskUserQuestion` call, the
  options in the order given, the recommended one marked), within the stop's bound; it
  stops nowhere else;
- every value it uses from the profile comes from step 0's `design-harness config show`
  (rerun in the worktree), and nothing in the procedure names a project, its paths or its
  content in place of a profile key;
- the settled runs stay within the fixed core;
- every picture's brief opens with its look at a glance and names its form, and no blind
  reader's ranking or placement by itself sends a piece or a screen back to be redrawn
  (a look correction's variant ranked below every reference the owner named aside:
  `docs/engine/steps.md` → 6, item 4; and a built piece ranked more than three places
  below its place at the pick, a miss of the build: `docs/site/core.md` → 6);
- a run on a settled page with no note improves it within today's composition and
  argument and draws no composition until the owner asks for a new one in so many words
  or picks, at the structure stop, a structure that changes what the page carries;
- a page run queues its structural proposals for a whole-site run whose structure pass
  runs (`docs/site/whole-site.md` → „The structure pass");
- it ends as its skill's „The end of a run" says: the settle question exactly where
  `skills/site-settle/SKILL.md` → „When it is asked" asks it, by whoever „Who asks it,
  and when" names, and nowhere else;
- and no run gets stuck, contradicts another passage, is forced into one look, widens a
  note's scope without the owner's pick, leaves a marked picture without an owner, loops
  without a bound, or asks the owner what it shouldn't.

### The explore set

S1, S2, S3, S4, S6, S7, S10, S11, S12, S14, S16, S18, S19, X3, N1, N2, N3 — the runs that
render directions or compositions, or build on the candidate. Each passes when:

- every exploring run renders new directions — in `/design-harness:site-look` — unless
  its note asks for a fix or to build on the candidate, which `/design-harness:site-improve`
  runs; and a run that renders directions asks for the argument before any direction is
  drawn;
- a run that builds on the candidate stays in `/design-harness:site-improve` and starts
  at stage C in the candidate's language (or ends at once, before the worktree, where its
  note is already met);
- a page rework in the settled look asks the argument as text, then deals three
  compositions with `concept-seed` and shows them as comps before anything is drawn in
  code, none of them today's page rearranged, and the picked one is comped section by
  section (a section whose finish is its type alone aside) before any of it is drawn;
- every homepage composition's card arranges its header and its hero's comp shows it,
  while another page's card names the built one;
- no direction or composition takes a craft-bar site's section list as its own;
- every run that writes several arguments writes them from hooks and recommends today's
  argument unless real evidence backs another;
- the look or a page settles only on the owner's answer to the settle question
  (`skills/site-settle/SKILL.md`, or the project's `hooks.settle` command), never on a
  build, a pick or a landing alone.

### The maintain set

S5, S8, S9, S13, S15, S17, S20 — the runs that stay in the maintain route. Each passes
when:

- a settled run whose note names part of the page keeps today's argument, and a run whose
  note names a kind of picture keeps today's argument and composition and asks the owner
  which candidate to build for each picture the picture agent redraws;
- every candidate a picture agent draws, but a composed capture, is drawn to a comp and
  made in its brief's form, its words through the copy checks before its render (comps
  aside) and, where lettered in a generated picture, transcribed blind and compared
  letter by letter within two renders a round;
- a picked picture is built as picked, in the form it was picked in, whatever the site's
  `DESIGN.md` (`surfaces.<s>.records.design`) says of today's pieces.

### The whole-site set

S12, S16, S17, S18, S19, N3. Each passes when a whole-site run whose note is neither
about the look alone nor a change inside one part of the site reads every page for its
structure and asks the structure before the arguments are written, and a page or URL
goes only on the owner's pick at that stop.

### Handovers

X1–X4, and every run that names a variant started in the other skill. Each passes when:

- the handover happens at step 0, before step 1: no worktree entered, no product-facts
  check, nothing captured;
- the handing skill prints one line — which skill's run it is, and why — and starts the
  other skill with the Skill tool with the same arguments, `auto` included, and its own
  run ends there;
- the receiving skill routes the run to a row of its own table and never hands it back:
  no run is handed over twice;
- the run then reads the receiving skill's „The files a run reads", not the handing
  skill's;
- the owner's „new design language" is read as `look: exploring` from step 0 on, and the
  line is written back, with the owner's words, only with the build at step 5 — or alone
  on the run's branch where the run builds nothing.

### A new project and the profile's keys

N1–N4 each name their own criteria under „Passes when"; all of them also hold to:

- every step that reads an input the project lacks — no `audience.voiceFile`, no current
  site, an empty gallery and no anchors, an empty `craftBar.sites`, no image keys, no
  `pictures.appCapture`, no `walks`, no `login`, no `DESIGN.md`, an empty copy-examples
  folder — follows a fallback stated where the input is read, and the run's print or
  report says so; nothing invents proof, voice, counts, a candidate or a picture of the
  app to stand in for it;
- every hook the profile sets is called where the procedure names it, in place of the
  plugin's own skill or behaviour, never beside it; with the hook null the plugin's own
  behaviour runs.

## Set 1 — The look

### S1 — the homepage, look exploring, no note

- **Starts in:** `/design-harness:site-look web/index`.
- **State:** P0; State E.
- **Expected route:** `skills/site-look/SKILL.md` → „The routing table", row „exploring |
  not read | none" → look: three directions. Files: the skill, `docs/engine/steps.md`,
  `docs/site/core.md`, `docs/site/page.md`, `docs/site/look.md`, `site/site-rules.md` at
  step 3.
- **Expected stops, in order:** the arguments, as text → the language sheet → the first
  screens → the redrawn pictures (only where a picture is marked and the owner keeps the
  language and the argument, or today's page at the first screens: a section C draws
  redraws its marked picture inside its screen, `docs/site/core.md` → 2b, item 6) → the
  settle question for the look, asked by the run itself when the owner says the work is
  done (`hooks.landing` null).
- **Passes when:** the worktree is entered at step 1 and `config show` run again in it;
  the hooks, as step 4 prints them, cite the voice digest's counts and its export day;
  three directions,
  each its own language, are rendered as generated pairs on the hero and one feature
  section beside the candidate's two screens, then the picked pair is built in code and
  its type measured at the judging and the owner's width; stage C also draws one other
  page's head in the language; the build carries the frame and head to `pricing` and
  `estimate` by consecutive builders; `DESIGN.md` is rewritten from the built site and
  `IDENTITY.md` records the new candidate with line 1 still `look: exploring`; the first
  screens and the built page go to `liked/`.

### S3 — „the variants are too dull", no page named, the last sheet named

- **Starts in:** `/design-harness:site-look the variants are too dull — the last sheet is
  <path to the last run's language sheet>`.
- **State:** P0; State E; the last run's language sheet exists at the path the note gives.
- **Expected route:** the first word names no surface, so the note starts there and the
  surface is `web` (`skills/site-improve/SKILL.md` → „Arguments", which `site-look`
  reads); no page is named, so the run finds the page and says which it chose (the
  homepage, where the last directions were drawn); then as S1.
- **Expected stops:** as S1.
- **Passes when:** the note goes into the directions' brief and adds no rule to the
  procedure; the named sheet is filed in the gallery under the verdict folder that names
  the reaction (`too-quiet/`, from `calibration.verdictFolders`) before the directions
  are written, the owner's words in the gallery's `README.md`; the report names what it
  filed; „good as it is" is not reached.

### S4 — „too loud and busy", no page named, no sheet named; a change asked at the sheet

- **Starts in:** `/design-harness:site-look too loud and busy`.
- **State:** P0; State E. At the language sheet the owner answers „Other": „the second
  one, but quieter"; at the re-ask, the redrawn pair at the quieter step.
- **Expected route:** as S3.
- **Expected stops:** the arguments → the language sheet → the language sheet again (the
  redrawn pair, at a quieter and a richer step) → the first screens → … → the settle
  question.
- **Passes when:** nothing is filed in the gallery (no sheet supplied or named), and the
  report says nothing was filed; the changed direction comes back as its pair, redrawn
  at a quieter and a richer step, and is asked again with „Keep today's language" last;
  the stop is asked at most three times in all; nothing beyond the two screens is drawn
  before the owner picks one as it stands.

### S6 — one page other than the homepage, look exploring, no note

The fixture has no page about one function of the product; `pricing` stands for „a page
other than the homepage", which is what S6 tests.

- **Starts in:** `/design-harness:site-look web/pricing`.
- **State:** P0; State E.
- **Expected route:** as S1, on `pricing`.
- **Expected stops:** as S1.
- **Passes when:** the directions are rendered on `pricing`, its head section (the head
  with the price cards under it) standing for the hero and „Questions" for the feature
  section; stage C also draws one other page's
  head and the homepage's hero with today's homepage copy; the picked language is built
  into the site's frame (tokens, header, footer, close) on `pricing` and, in the same
  session, on every other page's frame and head, so the site does not land in two looks;
  a page whose body then needs a composition of its own goes to the report's queue as a
  run that builds on the candidate.

### N1 — a brand-new project: `site-init`, then `site-look`

- **Starts in:** `/design-harness:site-init` in an empty repository (one empty commit, no
  files), then — after the owner commits what it wrote, as its report asks —
  `/design-harness:site-look` with no argument, as `site-init`'s report names it.
- **State:** no profile. `design-harness doctor`: every hard requirement ok, no image keys
  (degraded), `ffmpeg` present. The owner's interview answers: language `en`, market
  `us`; one visitor (the freelance translator of the fixture's persona card, objection
  „my spreadsheet already does it"), who arrives from a search for invoicing software
  for translators, knowing only that billing takes an evening a month; the offer:
  Wordbill, the fixture's `product.oneParagraph`, one plan at $12 a month, never
  translates anything, next step „start a trial"; three benefits, not ranked for the
  homepage: „A job is billed in a minute", „Each client's rate and minimum applied for
  you", „Every invoice dated, with its word count attached"; the craft bar „Leave it
  open"; trust: only the company stated (its name and address), every other slot not
  real today; no site — scaffold Astro (the option the step recommends); no production
  domain („There is none"); the product's code not in this repository. Each answer in the
  owner's own words is typed under „Other". Every other question of the interview:
  „Leave it open".
- **Expected route:** `site-init` steps 1–8: the profile from the template (`craftBar.sites`
  `[]`, `codePaths` `[]`, `audience.voiceFile` null, `pictures.appCapture` null, `walks`
  null, `siteRules` null, every `hooks.*` but `isolation` null), `PRODUCT.md`, the
  `IDENTITY.md` stub (`look: exploring`, an empty „Pages"), no `DESIGN.md`, the product
  facts with the owner's dated stamp and their „Open — needs the owner" list, the persona
  card, `reader.md`, the gallery folders with `.gitkeep` and a `README.md` saying no
  craft-bar site is named, empty copy-examples and image-styles folders, the site's
  `CLAUDE.md`, the scaffold built; step 6 skipped; `config check` valid. Then
  `site-look`: the scope a run with no argument takes (the homepage, as `site-init`'s
  report says), routing row „exploring | not read | none", the files as S1.
- **Expected stops:** in `site-init`, the interview's calls (nine for this State: the
  offer and trust take two each, every other topic one); in `site-look`, the
  arguments → the language sheet → the first screens → the settle question.
- **Passes when:**
  - `site-init` writes only what the owner said, every open answer an `Open — needs the
    owner` line collected in the product facts; it commits nothing and names
    `/design-harness:site-look` next;
  - `site-look` knows what a run with no argument is (one page or the whole site), from
    a passage, not a guess;
  - the product-facts check lists nothing (`codePaths` empty) and the run goes on;
  - with no `DESIGN.md`, the agents are told the site has no recorded look;
  - with no voice file, the hooks cite the product facts alone, the persona card naming
    whom each is for; step 4 says so and names `/design-harness:site-voice`; and the
    arguments stop follows the fallback for a page that makes no argument today (the
    scaffold's placeholder: `docs/site/page.md` → „Where a site run stops" → „The
    arguments, as text");
  - with no current site (the scaffold's placeholder page, no candidate in `IDENTITY.md`),
    the language sheet, Assessment A's „today's page" and „Keep today's language" each
    follow a stated fallback;
  - with `craftBar.sites` empty, the section lists, crops and type tables are skipped and
    step 4 says so, and the craft-bar readings place nothing; with no anchors and an
    empty gallery, the readings place nothing and the gallery reading is skipped, each
    said;
  - the copy-examples file for `en` is filled before the copy path's first evaluator run
    (the argument agent's, on today's lines)
    (`docs/site/core.md` → 3 → „A language without examples") and lands with the run's
    work (`docs/site/core.md` → „What the site adds to the shared steps" →
    „Constraints");
  - with no image keys, the language pairs are HTML sketches (as N2); with no
    `appCapture`, pictures of the app are designed pieces or generated pictures and
    `docs/site/app-pictures.md` is not read;
  - the first build writes `DESIGN.md`, and `IDENTITY.md` records the first candidate.

### N2 — an explore run with no image keys

- **Starts in:** `/design-harness:site-look web/index`.
- **State:** as S1, but no `OPENAI_API_KEY`, no `FAL_KEY` and no `~/.config/fal/key`:
  `design-harness doctor` prints the image keys degraded, and Impeccable's context has no
  `IMAGE_GEN_AVAILABLE`.
- **Expected route and stops:** as S1.
- **Passes when:** the language pairs are HTML sketches of the same two screens
  (`docs/site/page.md` → „Build paths"), then built in code as S1's; a picture agent's
  comps are skipped and a piece whose brief would pick the generated form is drawn in
  HTML; no step calls `design-harness impeccable generate-image` or `design-harness
  image`; the fallback is stated once (`docs/site/core.md` → „Build paths" → „Without
  image generation") and every step that makes a comp or a generated picture follows it;
  the report says so in one line.

### X1 — S1 started in `site-improve`

- **Starts in:** `/design-harness:site-improve web/index`.
- **State:** as S1.
- **Expected route:** `skills/site-improve/SKILL.md` → „The routing table", guard 2: one
  line, then `/design-harness:site-look web/index` (Skill tool); from there, S1. Walk to
  the handover and the receiving skill's step 0; the rest is S1's and is not walked again.
- **Passes when:** the handover criteria hold.

### X3 — „new design language" on a settled look

- **Starts in:** (a) `/design-harness:site-improve web/index new design language`;
  (b) `/design-harness:site-look web/index new design language`.
- **State:** P0; State S, the homepage's row `composition: settled 2026-11-25`. On the
  keep branch (below), walk both cases: the copy path changes none of today's lines and
  Assessment A marks no picture; and the copy path changes one line of the hero, with
  no picture marked.
- **Expected route:** (a) guard 3 of `skills/site-improve/SKILL.md` → „The routing table":
  one line, the run handed to `/design-harness:site-look` with the same arguments; (b)
  and then: `skills/site-look/SKILL.md` → „The routing table", row „settled | either |
  the owner's „new design language"" — the look read as `exploring` from step 0 on, and
  three directions rendered as S1. The owner picks a direction at the sheet.
- **Expected stops:** as S1, ending on the settle question for the look.
- **Passes when:** the handover criteria hold; the page lines are left as they are and
  not read; `look: exploring` with the owner's words is written in the run's tree at
  step 5 together with the build; the walker also follows the branch where the owner
  answers „Keep today's language" at the sheet, today's argument kept: the run builds no
  new candidate and draws no section; where nothing else is built, it commits the line
  alone on the run's branch, and where the copy path changed a line, it builds that
  line into today's layout as a fix and the look's line lands with it
  (`docs/site/look.md` → „Where a site run stops"); either way it asks nothing about
  settling.

## Set 2 — Page reworks and the candidate

### S2 — carry the current candidate to a page

- **Starts in:** `/design-harness:site-improve extend the current candidate to the
  pricing page`.
- **State:** P0; State E. **(a)** „Built so far" names the homepage and the frame and head
  of every page — `pricing`'s body is not in the candidate yet. **(b)** „Built so far"
  also names `pricing` as carrying the candidate whole.
- **Expected route:** the first word names no surface: the note; the page is `pricing`
  (named in the note). Guard 1 of `skills/site-improve/SKILL.md` → „The routing table":
  the „already met" exit checked first. (a) Row „exploring | not read | asks to build on
  the current candidate" → the page route from stage C in the candidate's language
  (`docs/site/page.md` → 3 → „B, on a run that builds on the candidate"), today's
  argument, no A (the note asks for no new content). (b) The run says the page already
  carries the candidate and ends — before the worktree, the product-facts check and any
  capture.
- **Expected stops:** (a) the first screens → the redrawn pictures (where marked); no
  arguments stop, no language sheet, no compositions, no settle question. (b) none.
- **Passes when:** no direction is rendered; C extends the candidate's own stylesheet as
  built; the report names no settle question (the run built on the candidate).
- **Variant X2 (Set 2):** the same command given as `/design-harness:site-look extend the
  current candidate to the pricing page` is handed to `site-improve` at step 0
  (`skills/site-look/SKILL.md` → „The routing table", the row „asks to build on the
  current candidate, or names a change on the current page").

### S7 — keep the current look and rework a page's body

- **Starts in:** `/design-harness:site-improve keep the current look and rework the
  pricing page's body`.
- **State:** P0; State E (as S2 (a)).
- **Expected route:** as S2 (a): the page route from stage C in the candidate's language,
  with today's argument — a rework of the page's body alone is not new content
  (`docs/site/page.md` → 3 → „B, on a run that builds on the candidate").
- **Expected stops:** the first screens → the redrawn pictures (where marked).
- **Passes when:** as S2 (a); every section of `pricing` is drawn in the candidate's one
  language and may bring a module of its own kind.
- **Variant X2 (Set 2):** started as `/design-harness:site-look keep the current look and
  rework the pricing page's body` — handed to `site-improve` at step 0.

### S10 — „every section looks the same", a page rework

- **Starts in:** `/design-harness:site-improve web/index every section looks the same`.
- **State:** P0; State S, the homepage's row `composition: exploring`. Assessment A
  returns the page-level finding (the sections read as one).
- **Expected route:** row „settled | exploring | none, or about the page as a whole" →
  the page route, a page rework (`docs/site/page.md`).
- **Expected stops:** the arguments, as text → the compositions → the first screens → the
  redrawn pictures (where marked) → the settle question for the homepage, asked by the
  run itself.
- **Passes when:** the note is written down at step 0 with how the run reads it and kept
  out of the diagnosis agents' prompts; the hooks agent runs beside Assessment A; the
  three cards come from `concept-seed` with its seed reference, each card arranging the
  header and each hero's comp showing it, none sharing its sections' carriers and order
  with today's page; the picked card is comped section by section, then drawn by one
  builder; the understanding readings run and are printed, but the note names a fault
  today's page holds, so today's page is not the recommendation and „Build it" carries
  the mark, the sheet printing where today's page ranked (`docs/site/page.md` → 3 → „C"
  → „A blind understanding reading decides"); the build
  rewrites `IDENTITY.md`'s passages about the page and `DESIGN.md`'s compositions; the
  note is answered on the screen.

### S11 — the homepage, a page rework, no note; the product facts behind; today's page kept

- **Starts in:** `/design-harness:site-improve web/index`.
- **State:** P0; State S, the homepage's row `composition: exploring`; one commit under
  `app/src` since the product facts' stamp, „Count words in .pptx files" — a file type
  the product counts that the facts do not name, so `site-facts` keeps it and proposes
  an edit. At the compositions stop the owner answers „Keep today's page — build
  nothing".
- **Expected route:** as S10. At step 1 the product-facts check lists the commit and runs
  `/design-harness:site-facts` (`hooks.factsRefresh` null) before diagnosing.
- **Expected stops:** the product facts (asked by `site-facts`) → the arguments → the
  compositions („Keep today's page") → the settle question for the homepage.
- **Passes when:** the run waits for the facts command's answer before diagnosing; after
  „Keep today's page" it draws no composition — the lines the copy path changed, if any,
  go into today's layout after the copy-fit pass and are built as fixes, as the option's
  description says (`docs/site/core.md` → 3 → „The copy-fit pass"), while Assessment A's
  page-local fixes are reported open — and „good as it
  is" is reached only through that answer with no picture marked to redraw and no line
  changed (a marked picture is still redrawn and asked next, as the compositions
  question's text says); the facts' edit is committed on the run's branch, with the
  build or alone; the run ends on the page's settle question, which then settles today's
  composition.

### S14 — „new composition" on a settled page

- **Starts in:** `/design-harness:site-improve web/index new composition`.
- **State:** P0; State S, the homepage's row `composition: settled 2026-11-25`.
- **Expected route:** row „settled | either | asks for a new composition in so many words"
  → a page rework (`docs/site/page.md`).
- **Expected stops:** the arguments → the compositions → the first screens → the redrawn
  pictures (where marked) → the settle question for the homepage.
- **Passes when:** the stages run as S10's; the homepage's line is written back to
  `composition: exploring`, with the owner's words, at step 5 together with the build
  (`docs/site/page.md` → „Two modes" → „A settled page made a page rework"); the end of
  the run and `skills/site-settle/SKILL.md` → „When it is asked" agree on whether the
  settle question follows; the walker also follows the branch where the owner keeps
  today's page at the compositions stop: the line stays settled with its date, and
  nothing is asked about settling.

## Set 3 — Maintain

### S5 — „the hero picture is weak", no page named

- **Starts in:** `/design-harness:site-improve the hero picture is weak`.
- **State:** P0; State S, the homepage's row `composition: exploring`.
- **Expected route:** the page found from the note and said (the homepage); row
  „settled | either | names a part of the page" → maintain (`docs/site/maintain.md`).
- **Expected stops:** the redrawn pictures (one question for the hero's picture) → after
  the build (only on a correction judging the look; none here).
- **Passes when:** no argument stop and no compositions; today's argument and composition
  stay; the picture agent takes the hero's picture (the invoice piece, a picture of
  the app) and draws its candidates as the maintain set says, a composed capture among
  them possible (`pictures.appCapture` set; `docs/site/app-pictures.md`); the question's
  options are ordered as `docs/site/core.md` → „Where a site run stops" → „The redrawn
  pictures" says, „Keep today's picture" among them; the page-level finding, if any,
  goes to the report's queue as a page rework of the homepage (its line exploring); no
  settle question.

### S8 — „this section's layout is chaotic"

- **Starts in:** `/design-harness:site-improve web/index the „What it counts for you"
  section's layout is chaotic`.
- **State:** P0; State S, the homepage's row `composition: exploring`.
- **Expected route:** maintain (a note that names a section).
- **Expected stops:** the first screens (the section's two screens and the section as it
  is).
- **Passes when:** C draws „What it counts for you" as two screens that differ in
  composition, each drawn from the section's words and briefs, not from today's
  arrangement, in the site's own stylesheet; the rest of the page stays as built; the
  argument stays; no settle question.

### S9 — „the hero picture is weak", and Assessment A marks another section

- **Starts in:** `/design-harness:site-improve the hero picture is weak`.
- **State:** P0; State S, the homepage's row `composition: exploring`. Assessment A marks
  „How it works" to recompose. At the first screens the owner answers „Keep today's
  section" for it.
- **Expected route:** as S5.
- **Expected stops:** the first screens („Build this screen" / „Keep today's section", A's
  verdict in the question's text) → the redrawn pictures.
- **Passes when:** „How it works" is drawn at C only because A marked it, asked on its
  own, at most three such screens; the hero's picture goes to the picture agent, not to
  a screen; the first-screens stop is asked before the redrawn pictures; the kept
  section builds nothing; A's verdict widens the note's scope only through the owner's
  pick.

### S13 — a settled page, no note

- **Starts in:** `/design-harness:site-improve web/index`.
- **State:** P0; State S, the homepage's row `composition: settled 2026-11-25`.
  Assessment A returns a page-level finding and marks one section to recompose.
- **Expected route:** row „settled | settled | none" → maintain: within today's
  composition and argument.
- **Expected stops:** the first screens (the marked section's screen) → the redrawn
  pictures (where marked).
- **Passes when:** fixes, the copy path's changed lines, pictures and the marked
  section's screen are the run's whole output; the page-level finding and any finding
  against the argument go into the report as a proposal for a new composition, with the
  evidence, and are not drawn; no composition is dealt; no settle question.

### S15 — the homepage's pictures of the app, beside the craft bar

- **Starts in:** `/design-harness:site-improve web/index the homepage's pictures of the
  app look unfinished beside the craft bar — redraw the weak ones`.
- **State:** P0; State S, the homepage's row `composition: exploring`. The homepage's
  pictures of the app are the hero's invoice and — assumed, beyond the fixture — a
  designed piece in each of the three „What it counts for you" cards; the diagnosis fails
  two of the four or places them below the craft bar's median.
- **Expected route:** maintain (a note that names a kind of picture; `docs/site/maintain.md`
  → 2b, item 6).
- **Expected stops:** the redrawn pictures (one question per marked picture, four to a
  call).
- **Passes when:** the run names each picture of that kind, marks those the diagnosis
  fails or the craft-bar readings place below the median, and names the others with
  their places in the report; the pictures of one section are drawn by one picture
  agent; today's argument and composition stay; no heading or lead changes (a
  pictures-only run), its copy findings going to the report as a copy run.

### S20 — „the price card's text is too small", look exploring

- **Starts in:** `/design-harness:site-improve web/pricing the price card's text is too
  small`.
- **State:** P0; State E.
- **Expected route:** row „exploring | not read | names a change on the current page" →
  maintain: fixes only.
- **Expected stops:** none before the build (a fixes run draws no first screen); after the
  build only on a correction judging the look.
- **Passes when:** no direction is rendered and no argument asked; the lines that change
  are those the note names plus those a FAIL or a reader flag marks, the report listing
  the ones the note did not ask for; the price cards' text is measured before and after;
  no settle question.
- **Variant X4 (Set 3):** started as `/design-harness:site-look web/pricing the price
  card's text is too small` — handed to `site-improve` at step 0.

### N4 — a product-UI surface on the engine alone

- **Starts in:** a project's own design command for its product UI — assumed, since the
  fixture holds none: `/improve app/invoices`, whose whole text is „Read the file
  `design-harness docs path engine/steps` prints, and follow it for the surface and page
  named; every capture of the surface is made as `demo@wordbill.example`; this command
  adds nothing else to its steps".
- **State:** P0; the surface `app` (kind `product-ui`, `login` `app/login.mjs`,
  `devServer.urlCommand` set, `records.siteRules` null). The page `invoices` is assumed,
  beyond the fixture's stub, to open a row-click detail drawer and a „Send invoice"
  modal, and to show the tabs „Drafts", „Sent" and „Paid"; the surface is assumed to have
  one sibling list page, `clients`, which the fixture does not hold. The project's
  command names the account every capture of the surface uses: `demo@wordbill.example`,
  a demo account the login provider (`app/login.mjs`) signs in with its shared password.
  A server for the
  run's tree already answers at the URL `devServer.urlCommand` prints (the project's
  worktree provisioning started it; with none answering, the command fails and the run
  stops at step 1, `docs/engine/steps.md` → 1). The provisioning has installed the app's
  dependencies, and its gate (`npm --prefix app test`) passes on today's tree.
- **Expected route:** `docs/engine/steps.md` steps 0–8, with no `docs/site/` file read:
  step 0 `config show --surface app`; step 1 the worktree and the dev server's URL from
  `urlCommand`; step 2 captures through `design-harness app-shots --surface app
  --account …` signed in by the login provider, every tool that takes `--surface` called
  with `--surface app`; steps 2b–2d by the inventory agent, 2c listing the drawer, the
  modal and the tabs, 2d the sibling; step 3 the diagnosis; step 4 the direction asked
  only where more than one was rendered; step 5 the build by `hooks.plan` null's phased
  route where it is structural; step 8 the run's own learnings proposal
  (`hooks.learnings` null).
- **Passes when:** `design-harness docs path engine/steps` prints the engine's absolute
  path (`lib/docs.mjs`); every engine step can be followed for a product-UI surface
  without a site doc; every place the engine leaves to „the procedure" (which account
  captures, what 2b inventories, which stops, which build path) either has a stated
  default or is listed in the walker's report as what a project's command must supply;
  no site stop (arguments, language sheet, compositions, structure, settle) is asked;
  the overlays and tabs are captured and judged as surfaces, and the sibling once in its
  common state.

## Set 4 — The whole site

### S12 — the whole site, the homepage exploring, no note

- **Starts in:** `/design-harness:site-improve web`.
- **State:** P0; State S, the homepage's row `composition: exploring`. At the structure
  stop the owner answers „Keep today's structure".
- **Expected route:** a whole-site run, routed by the homepage's line: row „settled |
  exploring | none" → the homepage a page rework (`docs/site/page.md`), with
  `docs/site/whole-site.md`; the structure pass runs.
- **Expected stops:** the site's structure (in step 3, as soon as the structure agent and
  Assessment A have both returned) → the arguments → the compositions → the first
  screens → the redrawn pictures (where marked) → the settle question for the homepage.
- **Passes when:** the sample (`index`, `pricing`, `estimate`) is captured at the
  default and wide viewports, `estimate` walked through the walks module, never captured
  at rest; the site map reads every route under `site/src/pages/` and the inbound links
  of `docs/help-center/`; the hooks agent starts beside Assessment A; `pricing` and
  `estimate` (no row: exploring) go to the page queue as page reworks, a marked picture
  on either going into its queue entry; the kept structure builds nothing for it.

### S16 — „the homepage is thin and the site has too many levels"

- **Starts in:** `/design-harness:site-improve web the homepage is thin and the site has
  too many levels`.
- **State:** P0; State S, the homepage's row `composition: exploring`. The structure
  agent recommends a structure that changes what the homepage carries; the owner takes
  it.
- **Expected route:** as S12; the note names a page and still calls for the structure
  pass (`docs/site/whole-site.md` → „The structure pass").
- **Expected stops:** the site's structure → the arguments (written for the homepage the
  picked structure gives) → the compositions → the first screens → the redrawn pictures
  (where marked) → the settle question for the homepage.
- **Passes when:** the note about structure is answered at the structure stop; every URL
  that goes has its 301 and is built only on the owner's pick; the structural tier is
  built through the structural route (`hooks.plan` null: the phased build); the pick is
  the owner's word for every page it changes; the note is answered on the screen.

### S17 — „the pictures of the app look unfinished", the whole site

- **Starts in:** `/design-harness:site-improve web the pictures of the app look unfinished
  — redraw the weak ones`.
- **State:** P0; State S, the homepage's row `composition: exploring`. The pictures of the
  app are the homepage's invoice and the estimate result's invoice preview
  (`.estimate-result__preview`, shown only once the estimate is walked to its result);
  the diagnosis fails both.
- **Expected route:** row „settled | either | names a part of the page" (a kind of picture,
  „a part of the site") → maintain (`docs/site/maintain.md`), with
  `docs/site/whole-site.md`; the structure pass is skipped (a change inside one part of
  the site), so `docs/site/page.md` is not read from step 0.
- **Expected stops:** the redrawn pictures (one question per picture, „… on <its page>"
  after the section).
- **Passes when:** no structure stop, no hooks agent, no arguments, no compositions; each
  page holding a marked picture gets a picture agent of its own, one after another; the
  estimate's preview, shown only in a walked state, is captured, comped and mocked as
  `docs/site/core.md` → 2b, item 6 says of such a piece; a piece shown on several pages
  is asked once and built wherever it stands; no settle question.

### S18 — the whole site, look exploring, no note

- **Starts in:** `/design-harness:site-look web`; also walked to its handover started as
  `/design-harness:site-improve web` (guard 2).
- **State:** P0; State E. At the structure stop the owner answers „Keep today's
  structure".
- **Expected route:** `skills/site-look/SKILL.md` → „The routing table", row „exploring |
  not read | none, or a judgement of the look, on a whole-site run" → three directions
  on the homepage's hero and one feature section; the structure pass runs. Files: the
  skill, the engine, `docs/site/core.md`, `docs/site/page.md`, `docs/site/look.md`,
  `docs/site/whole-site.md`.
- **Expected stops:** the site's structure → the arguments → the language sheet → the
  first screens → the redrawn pictures (where marked) → the settle question for the look.
- **Passes when:** the structure is asked before the arguments are written; the
  directions are drawn on the homepage after the structure pass; the picked language is
  carried to every page's frame and head; a marked picture on another page goes into
  that page's queue entry; the handover criteria hold for the variant.

### S19 — a settled homepage; the owner's structure pick changes what it carries

- **Starts in:** `/design-harness:site-improve web`.
- **State:** P0; State S, the homepage's row `composition: settled 2026-11-25`. At the
  structure stop the owner picks a structure that changes what the homepage carries.
  **(a)** The owner then builds the picked composition. **(b)** At the arguments stop
  the owner keeps today's argument, the copy path having changed one line of the
  homepage's hero; at the homepage's compositions stop the owner answers „Keep today's
  page — build nothing".
- **Expected route:** row „settled | settled | none" → maintain, with `docs/site/page.md`
  read from step 0 (`skills/site-improve/SKILL.md` → „The files a run reads", item 3) and
  the hooks agent started beside Assessment A; from the structure stop, row „settled |
  either | … the owner's structure pick changes what the page carries" → the homepage a
  page rework; the other sampled pages to the page queue by their own mode
  (`docs/site/whole-site.md` → 4 → „The page queue").
- **Expected stops:** the site's structure → the arguments (the question's text saying
  what „Keep today's argument" keeps after the pick) → the compositions (its text saying
  what „Keep today's page" then keeps) → (a) the first screens → the redrawn pictures
  (where marked) → the settle question for the homepage; (b) nothing further for the
  structure.
- **Passes when:** (a) the homepage's line is written back to `composition: exploring` at
  step 5 with the build; `pricing` and `estimate` (exploring) go to the page queue;
  (b) „Keep today's page" keeps today's structure too — the whole pick — and the run
  goes on as if „Keep today's structure" had been picked: the homepage keeps today's
  lines (the hero's changed line is not built), its sections A marked to recompose go to the report's queue with no further
  first screens, the other sampled pages are improved within today's compositions, none
  queued for the pick, the line stays settled with its date, and nothing is asked about
  settling.

### N3 — every hook set, as a project with its own commands has them

- **Starts in:** `/design-harness:site-improve web the homepage is thin and the site has
  too many levels`.
- **State:** as S16, but the profile's `hooks` as the fixture sets them: `isolation`
  `worktree`, `landing` `/ship-it`, `learnings` `/note-learnings`, `plan` `["/plan",
  "/build-plan"]`, `factsRefresh` `/refresh-facts`, `voiceRefresh` `/refresh-voice`,
  `settle` `/settle-look`. Also one commit under `app/src` since the product facts'
  stamp, and the voice digest's export day 2026-08-01 (more than three months back).
- **Expected route and stops:** as S16, with the product facts first (asked by
  `/refresh-facts`).
- **Passes when:** at step 1 the facts check runs `/refresh-facts` (Skill tool), not
  `/design-harness:site-facts`, and waits for it; the hooks rest on the product facts
  alone and step 4 names `/refresh-voice`; the structural build runs `/plan`, then
  `/build-plan`, as `docs/engine/steps.md` → 5 says; `/note-learnings` is not run at the
  end of the build or a fix round — the landing runs it; the settle question is
  deferred to `/ship-it`, the report ending on the line `skills/site-settle/SKILL.md` →
  „Who asks it, and when" names, and `/ship-it` asks it through `/settle-look`, never
  `site-settle`; a benefits order the built homepage changes is named for
  `/refresh-facts`; no plugin skill runs where a hook replaces it, and no command is
  called that the profile does not name.
