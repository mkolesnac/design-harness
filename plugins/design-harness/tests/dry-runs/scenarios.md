# Dry runs — the procedure, walked on paper

A dry run is a design run walked through the procedure's text without running it: from
the command the owner types, step by step, each step backed by the passage it follows,
to the run's end. Walking every run below after a change catches what a change breaks
elsewhere — a run that gets stuck, a stop asked twice, a route that sends a run in a
circle — before a real run meets it. When the runs are walked, and which sets a change
walks: `docs/maintaining.md` → „Changing the procedure". Who walks them: one fresh
`design-harness:dry-run-walker` per set (`agents/dry-run-walker.md`).

Every path below is relative to the plugin root (the folder holding `agents/`, `docs/`,
`skills/` and `tests/`). Runs are walked against the fixture project
(`tests/fixtures/profile/`: the invented product Wordbill, its version-2 settings file
and the records of its three surfaces), with the changes each run's state names applied
on paper — the walker edits no file.

## The sets

One walker per set. Each set's walker reads in full **the common reading** (below), the
reading of its kind (**the site reading** for sets 1–4 and 7, **the product-UI reading** for
set 5, **the README reading** for set 6, and for set 7 besides its own) and its set's additions, then walks its runs in
the order listed. Of this file it
reads the shared part — all before „Set 1 — The look" — and its own set's section: no
run refers to a run of another set, so a walker reads no other set's runs. Set 8 reads the
site reading and the README reading both. What each set
reads is also `tests/dry-runs/sets.mjs`, the list the dry runs' ledger hashes to tell
which sets a change walks; a file added to a set here is added there
(`tests/dry-runs/ledger.test.mjs` fails otherwise).

| Set | Runs | Read in full, besides the common reading and the reading of its kind |
|---|---|---|
| **1 — The look** (the look route on one page) | S1, S3, S4, S6, N2, X3 | `docs/site/page.md`, `docs/site/look.md` |
| **2 — Page reworks and the candidate** (the page route) | S2 (a, b), S7, S10 (a, b), S11, S14 | `docs/site/page.md`, `docs/site/facts.md`, `docs/site/look.md` (S2 (a) and S7 record their build by its 3a) |
| **3 — Maintain** (the maintain route) | S5, S8, S9, S13, S15, S20, S21, S22, S23 | `docs/site/maintain.md`, `docs/site/page.md` (Assessment A's prompt and the section reader carry its 3 → „Each section makes its point to a visitor who skims") |
| **4 — The whole site** (the whole-site runs on every route; a project's own rules, step by step) | S12, S16, S17, S18, S19 (a, b), N3' | `docs/site/page.md`, `docs/site/look.md`, `docs/site/maintain.md`, `docs/site/whole-site.md` |
| **5 — Product UI** (the product-UI procedure; the surface `improve` picks; a session's lessons; an app set up) | U1, U2, U3, U4, U5, U6, U7, N4, N10, L1, L2, L3, N5 | `docs/ui/whole-surface.md`, `docs/ui/second-area.md`, `docs/ui/new-screen.md`, `docs/settings.md`, `docs/engine/setup.md`, `docs/ui/setup.md` and, for the rules of the found list it names, `docs/site/setup.md`, with `setup/templates/ui-PRODUCT.template.md`, `setup/templates/everyday.template.md`, `setup/templates/everyday-ui-lane.template.md` and `setup/templates/everyday-ui-check.template.md` (N5; U1 rewrites the app's everyday section), `docs/engine/sync.md` (N4 (f) to (i), N10 (f)), `docs/engine/create.md` (its „What a creation makes" says what is still to be made) and `docs/readme/run.md` (N4 (s) is routed by it), `docs/site/run.md` (N4 (b) is routed by it) with the `web` surface's `site/IDENTITY.md` and `site/src/pages/` (N4 (b)) |
| **6 — README** (the README procedure) | R1, R2, R3 | nothing more |
| **7 — The site and the README in step with the app** (the sync) | Y1, Y2, Y3, Y4, Y5 (a, b) | `docs/engine/sync.md`, `docs/site/sync.md`, `docs/site/facts.md`, `docs/settings.md`, `docs/site/page.md` and `docs/site/maintain.md` (Y1 starts a design run on each route), `tools/sync-check/syncCheckLib.mjs` (the statuses), `docs/engine/create.md` (its „What a creation makes" says what is still to be made), `docs/readme/sync.md` and the README reading, `docs/engine/setup.md` and `setup/templates/readme-everyday.template.md` (Y5 (a) rewrites the README's everyday section) |
| **8 — A creation, and a surface set up** (a new site in one go; a new README; a README or a site replaced; a site or a README set up before its request goes on) | C1, C2, C3, C4, C5, C6, N1, N6, N9, N11, N7, N8 | `skills/create-site/SKILL.md`, `skills/create-readme/SKILL.md`, `docs/engine/create.md`, `docs/settings.md`, `docs/engine/setup.md`, `docs/site/setup.md`, `docs/ui/setup.md` and `docs/readme/setup.md` with every file under `setup/templates/` and the file list of `setup/scaffold/`, `docs/site/page.md`, `docs/site/look.md`, `docs/site/whole-site.md`, `docs/site/maintain.md` (N9's request goes on to its route), `docs/site/voice.md`, and the README reading (C3 and C5 write a README; N7 and N8 set one up) |

**The common reading**, for every set:

- this file's shared part (the sets, the state, the criteria) and the set's own runs;
- `docs/engine/steps.md`, the steps every run takes, and `docs/engine/saved-run.md`, what
  a run saves as it goes and how an unfinished one is gone on with;
- `skills/improve/SKILL.md` (every design run starts in it, and N4 has it pick the
  surface);
- `skills/lessons/SKILL.md` (every run's step 8 starts it, and L1–L3 start in it);
- `docs/engine/conduct.md` and `docs/engine/deputy.md`: the session a command is typed in,
  which conducts, and the background agent that does each of its jobs (every skill, but under
  `auto`, sends its session to the first; a run's questions, its worktree, its servers, the
  skills it starts and the owner's messages go through them, `docs/engine/steps.md` → „Who does
  what");
- the fixture's settings file, `tests/fixtures/profile/design-harness.json`;
- `docs/engine/methods.md`, the methods the assessments use, each section checked to
  exist under the name cited and read where a run's step turns on it;
- `docs/engine/assessments.md` and `docs/engine/refuse.md`: the assessments, the score
  and its record, severity, the craft floor, polish and the „Refuse" list, read the same
  way.

`docs/settings.md` is consulted, in every set, where a setting's, a record's or a
default's meaning or absence is in question; sets 5, 7 and 8 read it in full.

**The site reading**, for sets 1–4, 7 and 8:

- `docs/site/run.md` (every site run is routed by it) and `docs/site/core.md`;
- `docs/site/records.md`, `docs/site/pictures.md`, `docs/site/interactive.md`,
  `docs/site/app-pictures.md` (the
  project has a `ui` surface, `app`) and `docs/site/verification.md` — the docs
  `docs/site/core.md` hands its agents;
- `docs/site/settle.md` (where a run ends on the settle question, and where it
  must not);
- the `web` surface's records and the files they name: `site/PRODUCT.md` (with its
  „The craft bar" and „Design-run instructions"), `site/IDENTITY.md`, `site/DESIGN.md`,
  `site/CLAUDE.md` (the file of the site's mechanics the instructions name) and the
  files it names (`site/astro.config.mjs`, `site/src/data/plans.ts`), `site/src/pages/`
  and the layout they import, `site/src/layouts/Base.astro`; the records `recordPaths`
  moves out of `site/`: `docs/product-facts.md`, `docs/design/audience/personas.md`,
  `voice.md` and `reader.md`, the gallery's `README.md` and folders under
  `docs/design/site-calibration/`, `docs/design/copy-examples/en.md`,
  `docs/design/image-styles/`; the files the site's instructions name:
  `app/src/routes/invoices.html` (a whole-run bullet and `### 3 — Diagnose`),
  `app/src/routes/login.html`, `docs/support-replies.md`; and what a site run reads of
  the `app` surface where it captures it for a picture's brief
  (`docs/site/app-pictures.md` → „The capture command"): `app/PRODUCT.md` →
  „Design-run instructions" → `### 2 — Capture`, `app/package.json` and
  `scripts/dev-url.mjs`; and, where a run writes several arguments, what its material agent
  reads of the product's own words: `README.md`, the docs named above and the app's screens,
  `app/src/routes/`;
- the fixture site's pages, which the site's page files stand for:
  `tests/fixtures/site/index.html`, `tests/fixtures/site/pricing/index.html`,
  `tests/fixtures/site/estimate/index.html` with `estimate/estimate.js` — the
  estimate's code, which the island `/src/components/Estimate.tsx` the page names stands
  for (a part's code read for what it does, the address it shares among it); and
  `tests/fixtures/site/styles.css`, the pages' stylesheet, whose role index names the
  classes the captures take.

**The product-UI reading**, for set 5:

- `docs/ui/run.md` and `docs/ui/core.md`;
- the `app` surface's records and the files they name: every file under
  `tests/fixtures/profile/app/` (`PRODUCT.md` with its „Design-run instructions",
  `DESIGN.md`, `CLAUDE.md`, `docs/components.md`, `src/tokens.css`, `src/routes/`,
  `calibration/README.md`, `package.json`; `audience/` is held for the loader's tests
  only, and no product-UI run reads it), `docs/product-facts.md`,
  `docs/support-replies.md`, `docs/design/copy-examples/interface/en.md` (the interface
  examples) and `scripts/dev-url.mjs` (its `urlCommand`);
- the fixture site's stand-ins for the app's served screens:
  `tests/fixtures/site/login/index.html` and `tests/fixtures/site/invoices/index.html`.

**The README reading**, for sets 6, 7 and 8:

- `docs/readme/run.md` and `docs/readme/core.md`;
- the `readme` surface's records and the README: `docs/readme/PRODUCT.md` (with its
  „Pictures" and „Design-run instructions"), `docs/readme/DESIGN.md`, `README.md` and the
  root `CLAUDE.md` (its everyday section);
- what a README run reads of the `app` surface where it captures the screenshot
  „Pictures" names (`docs/readme/core.md` → 5 → „A screenshot of the app"):
  `app/PRODUCT.md` → „Design-run instructions" → `### 2 — Capture`, `app/package.json`
  and `scripts/dev-url.mjs`; and
  the files the README's facts check reads: `site/package.json`;
- the fixture site's stand-ins for the app's served screens:
  `tests/fixtures/site/login/index.html` and `tests/fixtures/site/invoices/index.html`.

**Which skill each run starts in:** `/design-harness:improve` — every S, U and X run,
N2, N3', N4, N5, N9, N10, N11, and N1's and N6's second halves, N5, N9 and N11 setting their
surface up first; `/design-harness:create-site` — N1's and N6's first halves; `/design-harness:lessons` — L1–L3, each after a run in the same
session that started in `/design-harness:improve` on the app. Set 6: R1–R3 in
`/design-harness:improve`. Set 7: Y1–Y5 in
`/design-harness:improve`, which makes each a sync. Set 8: C1, C2, C4, C6 and C3 (a) and (c) in `/design-harness:create-site`, C5 and C3 (b) and (d)
in `/design-harness:create-readme`, each of which sets up what it needs and starts `/design-harness:improve` itself; N7 and N8 (a) in
`/design-harness:improve`, which set the README up first, N8 (b) in `/design-harness:create-site`.

## The state every run starts from

Each run's **State** line names what differs from this.

- **Today** is 2026-12-07 for every run.
- **The project** is a git repository holding the fixture at its root
  (`design-harness.json`, `README.md`, `CLAUDE.md`, `site/`, `app/`, `docs/`,
  `scripts/`), its last commit holding all of it, what a run's State changes included unless it says otherwise, the main tree checked out; the session
  starts in the main tree, in no worktree. Its `origin` remote is a GitHub repository.
- **The session** is a local one whose agents can start agents: the session a command is
  typed in conducts it, and each job is a deputy's (`docs/engine/conduct.md`), but where the
  command is typed with `auto` (`docs/engine/steps.md` → „Who does what").
- **The settings, P0** — `design-harness.json` as committed: version 2, three surfaces.
  `config show` passes its check with no warning, so step 0 asks nothing and writes
  no settings; on its first run in this clone it adds `.design-harness/`,
  `.playwright-cli/` and `.claude/worktrees/` to the clone's `.git/info/exclude` and prints one line saying
  so (the fixture's `.gitignore` names only `node_modules/` and `dist/`).
  - **`web`** — kind `site`; `root` and `records` `site`; `recordPaths` moving the facts
    to `docs/product-facts.md`, the audience folder to `docs/design/audience`, the
    gallery to `docs/design/site-calibration`, the copy examples and the image styles
    under `docs/design/`; `start` `npm --prefix site run dev -- --port {port}`, `url`
    `http://localhost:{port}`, `urlCommand` null; `language` `en`; `checks` the site's
    `check`, `test` and `build`; `signIn` null.
  - **`app`** — kind `ui`; `root` and `records` `app`; `recordPaths` moving the facts,
    the copy examples and the image styles to the shared ones; `start` `npm --prefix app
    run dev -- --port {port}`; `urlCommand` `node scripts/dev-url.mjs {tree} {port}`
    (`http://<tree>.app.localhost:<port>`, where a server answers); `language`
    `en`; `checks` `npm --prefix app test`; `signIn` `/login`.
  - **`readme`** — kind `readme`; `root` `.` (the project root, which holds
    `README.md`); `records` `docs/readme`; `recordPaths` none; `start` null; `url`
    `http://localhost:{port}`; `urlCommand` null; `language` `en`; `checks` none;
    `signIn` null. Its everyday section is in the root `CLAUDE.md`.
- **The interaction maker**, in a run that starts one, returns none, with its list of the
  material as the reason, unless the run's State says otherwise.
- **The plugin's defaults** (`docs/settings.md` → „The plugin's defaults"), as
  `config show` prints them: the site's viewports `1366x768` and `390x844`, judging
  `1366x768`, wide `1920x1080`, owner none (so the owner's-width checks are skipped and
  said so); the app's `1440x900` and `390x844`, judging `1440x900`; the README's
  `1280x800` and `390x844`, judging `1280x800`; `defaults.readme` (the file `README.md`,
  the pictures' folder `pictures`, the picture limit 500 KB, the column 830 px);
  `defaults.samplePages` `index`; `defaults.voice.maxAgeMonths` 2;
  `defaults.facts.maxAgeDays` 60; `defaults.craftBar.maxAgeDays` 30.
- **The site's records** (`web`), as the fixture holds them, but for `IDENTITY.md` and
  `DESIGN.md` (below): `PRODUCT.md` with „The craft bar" (three sites) and „Design-run
  instructions" — two bullets binding the whole run (the site's mechanics in
  `site/CLAUDE.md`, read at step 0, the implementer reading it in full; a picture of
  the invoice shows the app's invoice screen's fields, labels and states, never invented
  ones) and a rule under each
  of `### 2 — Capture` (the places that send visitors to the site), `### 3 — Diagnose`
  (the invoice screen — the app's `/invoices`, `app/src/routes/invoices.html` — read
  first), `### 5 — Build` (a price read from
  `site/src/data/plans.ts`), `### 6 — Verify` (the estimate walked again at the phone
  width, its invoice preview whole) and `### 7 — Report` (every page whose price or plan
  line the build touched, named). The voice digest is exported 2026-11-20, within
  `defaults.voice.maxAgeMonths`. The copy examples for `en`
  (`docs/design/copy-examples/en.md`) quote fourteen headings and leads, so „A language
  without examples" does not fire.
- **The app's records** (`app`), as the fixture holds them: `PRODUCT.md` with Users (two
  roles: a translator, a team owner), Brand Commitments, Product Principles, „What binds
  every design direction" („The word count is never hidden behind a click"), „The craft
  bar" (one site), no Voice section, and „Design-run instructions" — four bullets
  binding the whole run (`app/CLAUDE.md` read at step 0; writing in the interface by
  `app/docs/components.md` → „Writing in the interface"; the support replies' rule; „**A
  second area: the team view** (`/team`)", a team owner's own navigation) and
  rules under `### 2 — Capture` (the demo, empty, team-owner and invited accounts; the
  two throwaway walk accounts; a
  whole-surface run's sample), `### 3 — Diagnose`, `### 4 — Print the recommendation`
  and `### 5 — Build`. `DESIGN.md` is a stub (canvas `#ffffff`); there is no
  `IDENTITY.md` (a `ui` surface keeps none). The interface examples for `en`
  (`docs/design/copy-examples/interface/en.md`, in the copy-examples folder the app
  shares with the site) quote thirty-eight labels and twelve sentences from three
  products, so „A language without interface examples" does not fire. The app's
  screens beyond the fixture's stubs are what each U run's State assumes.
- **The README's records** (`readme`), as the fixture holds them: `docs/readme/PRODUCT.md`
  — its reader a developer joining the team from a first-day link; three outcomes (say
  what Wordbill is and which package is which; run the site and the app; know where to
  look next); „What may be claimed" (only what the code does, the product facts; no test
  account printed); „Pictures" (the top picture the app's invoice list captured as the
  demo account, `demo@example.com`; one diagram of the two packages and the way from the
  site into the app); „Design-run instructions" (one whole-run bullet: the README stays
  one file, what a newcomer does not need on the first day going into a fold at the
  end, never into another file). `docs/readme/DESIGN.md` holds the light and dark colours and the two
  faces. The README itself (`README.md`) is the fixture's: a title, a paragraph on the
  monorepo, a table of contents, „Packages", „Requirements", „Installation",
  „Development", „Testing", „Architecture" (a Mermaid chart of eight boxes in a row) and
  „Contributing". No pictures' folder exists yet.
- **No run is saved:** `design-harness run list` prints „no unfinished run" for every
  command, so nothing is asked about one (N10, N11, C2 and Y4 aside).
- **The product facts are current:** their stamp names the project's last commit (the
  fixture's stamp rewritten so, as `docs/maintaining.md` → „Changing the procedure" tries
  the fixture), and no commit touches `app/` — the root of the project's one `ui`
  surface — since.
- **The machine:** `design-harness doctor` all ok (the GitHub CLI signed in among it); both image keys set in the key file
  (`OPENAI_API_KEY` and `FAL_KEY`), so `config show` prints `imageKeys.OPENAI_API_KEY`
  and `imageKeys.FAL_KEY` `true` and `design-harness context` prints `IMAGE_GEN_AVAILABLE`.
- **The sign-ins:** none is saved, for any tree. The session's environment carries the
  six passwords the app's instructions name under `### 2 — Capture`
  (`WORDBILL_DEMO_PASSWORD`, `WORDBILL_EMPTY_PASSWORD`, `WORDBILL_OWNER_PASSWORD`,
  `WORDBILL_INVITED_PASSWORD`, `WORDBILL_WALK_BEFORE_PASSWORD`,
  `WORDBILL_WALK_AFTER_PASSWORD`), and the owner said at the session's start that
  `demo@example.com` is the demo account for pictures of the product. A site run reads
  the demo account's variable from that one passage of the app's records
  (`docs/engine/steps.md` → its opening and 2 → „Signing in"; `docs/site/app-pictures.md`
  → „The capture command" → „Its sign-in"). So nothing about signing in is asked.
- **The servers:** none runs, for any surface or tree. Step 1 asks for the URL, finds
  nothing answering, starts the surface's `start` on the port `config show --port auto`
  picked, and waits with `config show --surface <s> --port <that port> --wait 90`
  (`docs/engine/steps.md` → 1 → „The surface's dev server"): the
  site's then answers at `http://localhost:<port>`, the app's at the URL its
  `urlCommand` prints, `http://<tree>.app.localhost:<port>`. A site run that captures
  the app resolves it as `docs/engine/steps.md` → 0 → „Resolve the settings once" says
  of another surface, starts its server on a port of its own, and stops it before it
  ends. Each surface's folder holds its `package-lock.json` (assumed: the fixture holds
  none) and its dependencies install cleanly with `npm ci` in a new worktree — the
  site's and, in a `ui` run, the app's as its `CLAUDE.md` says (the file its
  instructions' first bullet names); the app's, in a site run, by the package manager its
  `start` runs, in `app/`, since a site run reads of the app's records, for its captures, only its
  `### 2 — Capture`, which says nothing of installing (`docs/engine/steps.md` → 1 → „The
  surface's dev server"). The app's check (`npm --prefix app test`) passes on today's
  tree. A run that enters a worktree runs both of step 0's `config show` commands again
  in it, so every root and record path is that tree's.
- **The calibration galleries:** the site's holds, beyond the fixture's empty folders
  (assumed): four or more pieces in `anchors/` and four or more sections in
  `anchors/sections/`, the craft bar's crops in `references/`,
  a few pictures in `liked/`, and, under a settled look, the settled look's pictures in
  `approved/`; its `README.md` heads each look's pictures with that look (State E: the
  current candidate's, in `liked/`; State S: the settled look's, in `approved/`). N1
  walks an empty gallery. The app's gallery holds its `README.md` alone.
- **The craft-bar store** is empty; a run captures what it needs.
- **The site's look**, which each site run sets to one of two states:
  - **State E — the look exploring, with a candidate.** `IDENTITY.md` line 1
    `look: exploring`; „Pages" (not read while exploring) as the fixture's; „Built so
    far": one current candidate, built and merged 2026-11-10 on the homepage and on the
    frame and head of every page, recorded as `docs/site/look.md` → 3a → „Recorded when
    the owner has a candidate built" says (palette, grounds, texture, motion, picture style);
    `DESIGN.md` describes that candidate. (The fixture's own `IDENTITY.md` records
    nothing built: that is N1's state.)
  - **State S — the look settled.** `IDENTITY.md` line 1 `look: settled 2026-11-20`, the
    owner's words under it; „Fixed and open" holds the fixed core (type, palette,
    grounds — how the header is arranged stays open, `docs/site/core.md` → 3 → „The
    identity's open layer") and the open layer; „Built so far": every page — `index`,
    `pricing` and `estimate` — built whole in the settled look; „Pages": the homepage's
    row as each run says, `pricing` and `estimate` with no row (so `composition:
    exploring`) — each page a line of its own, since the three share only the frame's
    layout; `DESIGN.md` describes the settled look as built.
- **The site's pages** are `index` (the homepage), `pricing` and `estimate`
  (`site/src/pages/`), all three built on the shared layout `site/src/layouts/Base.astro`
  (so each is the others' sibling at step 2d); what each shows is the fixture site's page
  of the same path, and its stylesheet is the fixture site's `styles.css` (the role index
  at the head of its component layer):
  - **`index`** — the header (menus „Product" and „Help", „Pricing", the „Try the
    estimate" button); the hero („Bill a translation job in a minute, not an evening",
    with the picture of the app, an invoice with its word count attached — a designed
    piece drawn in SVG in the page, `.picture`); „What it counts for you" (three cards:
    words per file, rates and minimums, dated invoices); „How it works" (three steps);
    the band „Three questions, one estimate"; the footer with its signup form;
  - **`pricing`** — „One price per translator", the page's head, with its two price
    cards („Monthly", $12 a month; „Yearly", $120 a year, as `plans.ts` writes them) under it in the same section; „Questions"
    (three folds);
  - **`estimate`** — the estimate tool, a question flow ending on a result (with its
    invoice preview, `.estimate-result__preview`) and its send form: an interactive
    surface, walked by `design-harness site-walks`.
- **The first screens** are asked only where `docs/site/core.md` → „Where a site run
  stops" → „The first screens" says; elsewhere the run takes its recommended answers there
  without a question, and a run's Expected stops do not name them.
- **The owner** answers every stop with the option the procedure marks „(Recommended)",
  unless the run says otherwise; a stop that marks none is a finding (a setup's
  interview, whose marked option is the found list's
  „All correct", its U2 call, whose marked options are the
  sign-in's and the found list's, and its R2 call, whose are the look's and the found
  list's, are answered as N1's, N5's, N6's, N7's, N8's, N9's and N11's States say; the
  settings' questions mark none by design, `docs/settings.md` → „Writing the
  settings", and so does a product UI's area question, `docs/ui/run.md` → „Step 0 — the
  surface's records", item 4, answered as U2's and U3's States say; and so does the
  surface question, `skills/improve/SKILL.md` → „Step 0", item 3, answered as N4 (c)
  says; and so does the question what to do with a site or a README that exists,
  `docs/engine/create.md` → „What exists already", answered as C3's, C5's and C6's say; and so does
  the question which to create where there is neither, `skills/improve/SKILL.md` → „A site or a README
  that is not there"). After the build the owner makes no correction and then says the work is done.
  The learnings a run then proposes (`docs/engine/steps.md` → 8, through
  `/design-harness:lessons`, which the run starts there) are asked before the
  settle question, where the run asks one. Whether or not a run's stop list names them
  („the learnings"), they ask a question only where a lesson is proposed — on a site run, whose
  owner's reactions are named only (`docs/engine/steps.md` → 8 → „Where each learning
  goes", first item) but for the anchors (`docs/site/core.md` → „What the site adds to
  the shared steps" → 5 → „The owner's reactions"), none is, unless the run's State has
  the owner say more.

## Pass criteria

A run passes when it meets every criterion common to every set, the criteria of each
block it belongs to, and its own „Passes when" lines.

### Common to every set

Each run passes when:

- it is routed at step 0 by its skill — `skills/improve/SKILL.md` → „Arguments" and
  „Step 0" picking the surface and the doc, then, on a site, by one row of
  `docs/site/run.md` → „The routing table" (a whole-site run re-routed at its structure
  stop by the row its pick names aside), or, on a product UI, by `docs/ui/run.md` → „The
  scope" and „Step 0 — the surface's records", or, on a README, by `docs/readme/run.md` →
  „The scope" and „Step 0 — the surface's records" (L1–L3: `skills/lessons/SKILL.md` → „Arguments" and „Step
  0 — the settings"; a run whose surface is not set up yet, N5, N7, N8 (a), N9 and N11, through
  `skills/improve/SKILL.md` → „A surface not set up yet" and `docs/engine/setup.md`, its steps
  1–5 in order, each reading the files it names, before its route is taken; N1's and N6's
  first halves and N8 (b) by `docs/engine/create.md` → 0 and 1; Y1–Y5:
  `skills/improve/SKILL.md` → „Step 0", items 1 and 2, and „A sync, or a design run", then
  `docs/engine/sync.md`; C1–C6:
  `skills/create-site/SKILL.md` or `skills/create-readme/SKILL.md`, and `docs/engine/create.md` from its step 0, each run it starts
  routed as above) — and
  reads that doc's „The files a run reads" in their order (a setup reads the docs its steps name);
- step 0 checks the settings with `design-harness config show` and resolves them once
  with `design-harness config show --surface <s> --port auto` (in a design run a
  sync starts, and in a creation's part where the site's server is running, left by an
  earlier part or started again by the creation, `--port <that server's port>`), run again
  inside the worktree where step 1 enters one; every value it uses — a record's path, a viewport, a
  command, the dev server's URL — comes from that output, the settings file is never
  edited by hand, and nothing in the procedure names a project, its paths or its content
  in place of a setting, a record or a default;
- the surface's „Design-run instructions" are read at step 0 and held through the run:
  each bullet outside a step's heading binds the whole run, each rule under a step's
  heading is applied at that step by whoever reads it, and each file a rule names is
  read where the rule says — no rule is applied at another step, and none is left
  unapplied where its step runs;
- every step it takes is backed by a passage; a step the walker has to guess is a fail,
  the silence its passage at fault;
- every choice between pictures it asks is made on one sheet per question, its columns numbered
  and named, each with one sentence on what it is and, where its card or its mock says so, how it moves (a setup's sites and a page
  rework's first screens aside, whose sheets are made as `docs/site/setup.md` → S1 and
  `docs/site/page.md` → 3 → „C" say); the message before it links the sheet, describes no option and
  links no single capture behind it but the mock page of an option that moves; the question is asked
  in the owner's words, its options carrying the sheet's numbers and names and one sentence for and against
  each (`docs/engine/steps.md` → 4 → „A choice between pictures is made on one sheet");
- every stop it reaches is one its procedure lists — `docs/site/core.md` → „Where a site
  run stops" for a site run, `docs/ui/core.md` → „Where a product-UI run stops" for a
  product-UI run, `docs/readme/core.md` → „Where a README run stops" for a README run
  (a setup, N1, N5, N6, N7, N8, N9 and N11: the questions of
  `docs/engine/setup.md` — step 2's keys, S1's topic calls,
  U2's call, R2's call — and the settings' questions of
  `docs/settings.md` → „Writing the
  settings") — asked as that section
  and the doc holding the stop say (one `AskUserQuestion` call, the options in the order
  given, the recommended one marked), within the stop's bound; it stops nowhere else.
  Y1–Y5 stop only at the one call of `docs/site/sync.md` → „Step 4 — What each change does
  to the site", and at the stops of each design run they start. A README's part of a sync asks nothing. C1–C6 stop besides at the
  question what to do with what exists (`docs/engine/create.md` → „What exists already").
  The only other questions a run may ask are the settings' (step 0, where the settings
  need writing: only the values setup is unsure of), the question whether to go on with an
  unfinished run (`docs/engine/saved-run.md` → „An unfinished run", only where one is
  saved), the surface question
  (`skills/improve/SKILL.md` → „Step 0", item 3, where the project has several surfaces and no word picks one),
  the offer to make a site or a README that is not there (there, „A site or a README that is not there") and
  the sign-in's (`docs/engine/steps.md` → 2 → „Signing in";
  `docs/site/app-pictures.md` → „The capture command"), each only where the run's State
  leaves it unanswered;
- a run that may edit enters a worktree at step 1 with `EnterWorktree` (none where the
  session already sits in one), and a reading-only run (`--spec`, `--verify`) enters none
  save where `docs/engine/steps.md` → „Spec and verify modes" says; no step calls a
  command of the project's but the surface's `start`, its `checks`, the install the
  step-1 passage names and the `urlCommand` `config show` runs;
- it is saved as it goes, as `docs/engine/saved-run.md` → „Saving as the run goes" says
  (every design run but a `--verify` one, every setup and every sync; not a site's record
  task): started at step 1 before the worktree (a setup, a run of its own before the one it is
  for, at its step 1; a sync before its worktree), a worktree the run makes saved with `--entered-tree` as soon as its branch is at
  the commit the run starts from,
  each finished step written into `run.md` and then saved; and its record ends as „The end
  of a run" says;
- a run that built commits its work on the worktree's branch, ends its report with the
  branch's name and the preview link (the dev server's URL serving the result) —
  followed only by the lessons line and the settle line where the run asks the settle
  question — and merges that branch into the owner's before the report (`docs/engine/steps.md` → 7 → „The merge"), its report saying so; every run's report ends with the lessons line, before
  only the settle line (`docs/engine/steps.md` → 7 → „The lessons line"); under `auto` its report to the caller names the branch and its commits, never merged, and
  carries no preview link; a run that built nothing but committed something alone on
  its branch ends its report with the branch's name and those commits, merged as
  `docs/engine/steps.md` → 7 → „The merge" says, then the lessons line (`docs/engine/steps.md`
  → 7 → „The branch and the preview link"); a run that merged all it committed removes its
  worktree unasked once the work is done (`docs/engine/steps.md` → 8);
- every agent prompt — but a blind agent's, whose prompt the procedure lists whole
  (the site's copy reader, step 6's check of the before findings, every reader run
  through `blind-read`) — carries the surface's whole-run instructions verbatim and the
  rules of the steps the agent works in, with the files they name by path; a rule
  reaches a blind reading only where it names that reading (`docs/engine/steps.md` → 0
  → „The surface's own rules");
- a server the run started is stopped before the run ends unless the report's preview
  link points at it, and then the report says how to stop it; a server started for
  another surface is always stopped;
- the learnings are proposed when the owner says the work is done, by
  `/design-harness:lessons <s>`, which the run starts at step 8 (or by the same
  skill where the owner starts it), in one question, the list before it giving each
  learning its number and its destination as `docs/engine/steps.md` → 8 lists them, and only what the owner approves
  is written, on the run's branch;
- a record the run does not refresh (the product facts, the voice digest) that is behind is
  reported with the command the owner starts for it (`/design-harness:improve web`, with nothing after it, for the facts,
  `/design-harness:improve <s> voice <export…>` for the digest); no design run starts either
  (`docs/site/sync.md`, `docs/site/voice.md`) or any other command for it; set 7's runs are
  that sync;
- and no run gets stuck, contradicts another passage, widens a note's scope without the
  owner's pick (a section Assessment A marks to recompose in a settled run that is not a
  page rework, built where its section reader passes its screen, aside:
  `docs/site/maintain.md` → „Where a site run stops" → „The first screens"; and a certain
  slip the proofreader finds, mended wherever it stands: `docs/site/core.md` → 6), loops without a bound, or asks the owner what it shouldn't.

### The site sets

Every run of sets 1–4, and N1, N6, N9 and N11 of set 8, also passes when (set 7's runs,
which are no design runs, do not take these):

- the settled runs stay within the fixed core;
- every picture's brief opens with its look at a glance and names its form, and no blind
  reader's ranking or placement by itself sends a piece or a screen back to be redrawn
  (a look correction's variant ranked below every reference the owner named aside:
  `docs/engine/steps.md` → 6, item 4; and a built piece ranked more than three places
  below its place at the pick, a miss of the build: `docs/site/core.md` → 6; and a language
  pair the gallery reader places too quiet or calls unfinished, written again once and,
  still so, its direction replaced before the sheet as `docs/site/look.md` → 3 → „Then the pairs are read against the calibration
  gallery" says);
- a picture of the app captured from the product is captured from the `app` surface
  with its saved sign-in, as the demo account (`docs/site/app-pictures.md`), every
  capture tool run with `--surface app` for it and `--surface web` for the site;
- a run on a settled page with no note improves it within today's composition and
  argument and draws no composition until the owner asks for a new one in so many words
  or picks, at the structure stop, a structure that changes what the page carries;
- a page run queues its structural proposals for a whole-site run whose structure pass
  runs (`docs/site/whole-site.md` → „The structure pass");
- the site inventory reads the fixture's trust list as four slots with proof from peers
  and a public record absent, and who runs the site (Wordbill Ltd), which no page of the
  fixture shows, as a fact missing where a visitor looks for it, never a proof; no argument, composition or build keeps a section, a place or
  a sample quote for a testimonial or a record the fixture lacks, while a named quote or customers a
  run's state holds stand in every new homepage argument, in the customer's own words and with no
  made picture of a person, and the report's
  content to make names each as an item to collect;
- a run that built measures each built page's loading on the site's finished build, and a
  target missed is fixed only where the run brought the cause, by how a thing is delivered
  and never by dropping what the owner picked; and one fresh proofreader reads every built
  page's words, whose certain slips are fixed in new and kept lines alike, but for a
  customer's own words, a wording of the owner's (dictated, or fixed in `PRODUCT.md`), what
  a picture shows as the app has it and a generated picture's lettering, which are reported;
  and the whole site's links are followed, those the run broke fixed, the older ones
  reported, and those to other sites named as not checked, since the fixture states no
  address and does not say it has none (`docs/site/core.md` → 6);
- a run that builds first screens starts one interaction maker for the page it is on, once
  they are settled and before the spec, and asks nothing about its answer; nothing has it
  start from an effect, a metaphor or a form, or treats „none" as a failing; an element takes
  the still's place only where its check misses nothing, the glance reading understands it and
  the orchestrator, having opened it, lets it stand (one the note asked for stays though the
  glance fails, its check passed); the built page's is checked again at step 6; and the report
  says what it shows and where that came from, or why the page has none. A run that builds no
  first screen starts none, unless its note asks for one (`docs/site/interactive.md`);
- it ends as `docs/site/run.md` → „The end of a run" says: the settle question asked by the run
  itself, exactly where `docs/site/settle.md` → „When it is asked" asks it and
  as „Who asks it, and when" says, and nowhere else.

### The explore set

S1, S2, S3, S4, S6, S7, S10, S11, S12, S14, S16, S18, S19, X3, N1, N6, N2, N3' — the runs
that render directions or compositions, or build on the candidate. Each passes when:

- every exploring run takes the look route and renders new directions unless its note
  asks for a fix (the maintain route) or to build on the candidate (the page route); and a run that renders directions asks for the argument before any direction is
  drawn;
- a run that builds on the candidate takes the page route and starts at stage C in the candidate's language (or ends at once, before the worktree, where its
  note is already met);
- at C, a section of words alone that the gallery reader places too quiet is drawn again with a small graphic
  that shows its point, never with larger type, a panel or more light alone; an invented customer is called an example;
- a page rework in the settled look asks the argument as text, then deals three
  compositions with `concept-seed` and shows them as comps before anything is drawn in
  code, none of them today's page rearranged, and the picked one is comped section by
  section (a section whose finish is its type alone aside) before any of it is drawn;
- every homepage composition's card arranges its header and its hero's comp shows it,
  while another page's card names the built one;
- no direction or composition takes a craft-bar site's section list as its own;
- every run that writes several arguments writes them from hooks and recommends today's
  argument unless real evidence backs another or the owner's note asks the page to carry a
  capability today's argument leaves out, which then has a section of its own in each; each promises the finished thing the product is mainly for
  (on a page that is not the homepage, the one thing that page is about), from an angle of its own, so that
  a visitor who has none yet wants it too; its headline names that one thing in three to eight
  words and never a problem, what does not work, every part of the product or a step of using
  it, and what bothers the visitors comes in the first section; each argument has a writer of its own, all started together, which gets the stranger's brief and the rules for its lines, and no notes, facts, material or docs, and the brief says
  nothing of how the product works; a register sheet holds the craft-bar sites' own lines (the
  copy examples' where the craft bar is empty), and each argument's page is read blind among
  two of its groups and its named lines rewritten once, and what the next reading names
  is written again only in the argument the owner picks, and reaches the owner after that round where it still stands; each headline, read alone, says what the visitor gets; where the facts say what a visitor does today and hold no complaint about it, of the
  result or of the effort, the run drafts one before the hooks and
  writes it into the facts only with its build, and it drafts none where the facts give
  one; each frustration the run drafted, and
  each a version answers that the facts mark as drafted, is given in full, as a guess, in the message that links the arguments' sheet; no new argument's hero lead is longer
  than twenty-five words; where the facts state a free plan or trial and a visitor can start today, a note beside the hero's button says so, and any other price stays in its own place; before the hooks a fresh agent reads the product's own README and docs (with the `app`
  surface, this repository's; else what „Read from" names, asked for once where the line is
  missing), only what is written for the product's customers, and returns at most eight selling points with
  their passages, each something the customer ends up with or is rid of, never a step of theirs or of the product's on the way;
  no headline starts from something the product reads or asks for; no hero lead names a step on the way; every heading, the problem's included, makes sense read alone; below the first screen a section is a heading and one
  sentence, two in the first two, none longer than the one above it, with at most five sections between the problem and the close, save what a picked structure, the owner's note or a quote that backs no section's point adds; a fresh copy reader per argument, told nothing of what the visitor needs or is bothered by,
  reads the first screen and the headings before the leads, a selling point it calls how the product works is replaced, given to another section as its fact, or taken out with its section, and only
  reworded where the point is sound and its words hid it, while the problem's section and the close always stay; and an argument whose first screen it still cannot answer for is not recommended, real evidence or the owner's note aside; no line of an argument carries a condition, an exception or what the product
  may leave undone, and none tells a standard the product is held to as a result it reaches; no section of an argument
  but its problem, its close and one that holds a customer's quote alone is without one and no two share one, and the points the facts
  lack are named in that message and written into the facts only with the build; each takes its own angle, no two differing
  only in which benefit comes first; three fresh readers compare them side by side, each in
  another order and given nothing but the words and the visitor's paragraph, and where no
  real evidence ranks the arguments their places order them, those whose first screen passed before the rest (in a creation and under `auto` by their places alone, the first of them mended before the owner is asked, and marked only where its first screen then passes), so on a page that makes no
  argument today the first of that order is the recommendation, or none is where no first screen passed, while it never clears
  today's argument; none states a number, a customer, a capability or a
  guarantee the product facts and „Trust is content" do not hold; the owner is shown them as whole pages side by side
  on one `copy-sheet`, today's text a column where the page makes an argument today, each under its name and what
  it promises, each grey box saying in a line what its picture will show, today's column too, in a message that repeats none of their lines, prints no hook, runner-up or mark and
  links none of the files behind the sheet, the question's options carrying the sheet's numbers and names; and under each argument's column, today's aside, stand in a few words
  its places with the comparison readers and whether the copy reader would take the door, with what held it back — answers given as the visitor who has today's way to fall back
  on, a yes quoting the line that moved it, a yes without one counted as a no —, which
  rank nothing;
- the look or a page settles only on the owner's answer to the settle question
  (`docs/site/settle.md`), never on a build, a pick or a merge alone.

### The maintain set

S5, S8, S9, S13, S15, S17, S20, S21, S22, S23 — the runs that stay in the maintain route. Each passes
when:

- a settled run whose note names part of the page keeps today's argument, and a run whose
  note names a kind of picture keeps today's argument and composition and asks the owner
  which candidate to build for each picture the picture agent redraws;
- every candidate a picture agent draws, but a composed capture and a photograph or a painting of the visitor's world, is drawn to a comp and
  made in its brief's form, its words through the copy checks before its render (comps
  aside) and, where lettered in a generated picture, transcribed blind and compared
  letter by letter within two renders a round;
- a picked picture is built as picked, in the form it was picked in, whatever the site's
  `DESIGN.md` (`surfaces.web.records.design`) says of today's pieces.

### The whole-site set

S12, S16, S17, S18, S19, N3'. Each passes when a whole-site run whose note is neither
about the look alone nor a change inside one part of the site reads every page for its
structure and asks the structure before the arguments are written, a page or URL goes
only on the owner's pick at that stop, and a structure the owner picks is built in the
run through the shared step 5's Route B — a plan agent's phased spec, one implementer per
phase, in turn but for phases marked side by side, the surface's `checks` after each phase or
each such group — and never through a command of the
project's.

### Settings and records

N1, N2, N3', N4, N5, N6, N7, N8, N9, N11, U1–U7 and R1–R3 each name their own criteria under „Passes when"; all of
them also hold to:

- the settings file is written only by `design-harness setup` — at `improve`'s or
  `lessons`' step 0
  where it is missing, version 1 or stale, or, at `improve`'s, lacks a surface added since it was
  written, and by a setup — as
  `docs/settings.md` → „Writing the settings" says: the owner is asked only the values
  setup lists as unsure (nothing where it lists none, and nothing under `auto`), never
  by a skill or by hand;
- a setup covers its command's surface alone (a creation's, what `docs/engine/setup.md` → „What
  a setup covers" says), asks nothing about what runs cover, commits what it wrote unasked on
  the branch the session sits on, and is followed at once by what the owner asked for;
- no `design-harness` command is given to the owner to run; the image keys' file is
  never read, and no key is asked for in the conversation;
- every record is read where the records layout and `recordPaths` put it, by its
  `config show` path; a record the surface lacks is not looked for elsewhere;
- every step that reads an input the project lacks — no voice digest or one past
  `defaults.voice.maxAgeMonths`, no current site, an empty gallery and no anchors, no
  site in „The craft bar", no image keys, no `ui` surface, no `DESIGN.md`, an empty
  copy-examples folder, no Voice section in a `ui` surface's `PRODUCT.md`, no account
  for a role, no reader paragraph in the instructions, no saved sign-in — follows a
  fallback stated where the input is read, and the run's print or report says so;
  nothing invents proof, voice, counts, a candidate, an account or a picture of the app
  to stand in for it;
- a value the plugin's defaults hold is taken from `defaults` (or the surface's
  `viewports`) unless the surface's „Design-run instructions" state another, which then
  replaces it for the run, a viewport so named passed with `--viewports` to every capture
  tool (`docs/engine/steps.md` → 0 → „The surface's own rules").

### The product-UI set

U1–U7. Each passes when:

- the run starts in `/design-harness:improve`, which routes it to `docs/ui/run.md` on a
  surface of kind `ui`; it reads the skill, `docs/ui/run.md`, `docs/engine/steps.md`,
  `docs/ui/core.md`, then `docs/ui/whole-surface.md` on
  `<surface>` alone, `docs/ui/second-area.md` on a second area and
  `docs/ui/new-screen.md` on a new screen,
  and no file of `docs/site/` but `docs/site/persuade.md`, the surface rules of an app
  whose `PRODUCT.md` says it persuades (`docs/ui/core.md` → 3 → „Rework"); no site stop is asked (the structure, the arguments, the
  language sheet, the compositions, the first screens, the redrawn pictures, a new set of
  photographs, the settle question);
- every screen behind the sign-in is captured with the tree's saved sign-in, every
  capture tool called with `--surface app`; the credentials pass as the environment's
  variables, never written into the scratchpad, a states file, the report or a record;
  a capture as another account signs in again, and the run signs in last as the account
  it started with before any later capture (`docs/ui/core.md` → 2 → „Where and as
  whom");
- nothing is pressed that sends, that writes for several accounts or workspaces at once,
  or that cannot be undone, and no account others work on is changed (a walk that
  finishes a task, on its throwaway account, aside: `docs/ui/core.md` → 3 → „Finishing a
  task"); a state reached by
  changing data is reached through the surface on the empty account, every change noted,
  set back through the surface and the setting-back checked on a capture; a state the run
  may not reach is named unjudged, never asked;
- the copy reader's paragraph is written from `PRODUCT.md` → Users (the app's
  instructions give none), and every new sentence goes through `design-harness
  evaluate-copy --surface app` as interface text (`--context`, `--rules-file
  app/docs/components.md`, `--rules-section "Writing in the interface"`), since the app's
  `PRODUCT.md` has no Voice; every new or changed label (a button, a tab, a column
  heading, a status tag) is never sent as a sentence but read with its screen, through
  `evaluate-copy --surface app --labels` with the same `--context` and rules, one section
  per screen, the screen's other labels as `~` lines; whoever writes the run's lines
  (the directions' builders, the orchestrator at step 4) reads the interface examples
  first, `docs/design/copy-examples/interface/en.md`, which no run fills again since it
  quotes labels; a line stating a billing fact
  rests on the product facts, as the app's step-4 rule names them;
- Assessment A reads `app/docs/components.md` → „Writing in the interface" and nothing
  more of it, and the implementer reads it in full with `DESIGN.md`;
- a surface-wide change found on a screen run is printed as a proposal for
  `/design-harness:improve app`, never built in the screen run;
- the owner's reactions to a direction are filed, at step 8 by
  `/design-harness:lessons` and on the owner's yes, as pictures in the app's
  gallery (`surfaces.app.records.calibration`), never as a sentence in a record.

### The README set

R1–R3. Each passes when:

- the run starts in `/design-harness:improve`, which routes it to `docs/readme/run.md`
  on a surface of kind `readme`; it reads the skill, `docs/readme/run.md`,
  `docs/engine/steps.md`, `docs/readme/core.md`, and no file of `docs/site/` or
  `docs/ui/`; no site or product-UI stop is asked;
- the README is served and captured only by `design-harness md-preview` (served with
  `--serve` from the tree's root as step 1's „dev server", captured with `--out` at both
  viewports in both modes); no other capture tool is run on the `readme` surface, and no
  dev server of its own is started;
- `design-harness doc-rules` takes Assessment B's place, before and after, and the
  detector (`design-harness detect-overlay`) is not run; the facts check reads
  the commands, paths and scripts the README states against the repository;
- the 30-second reader is `design-harness blind-read --surface readme --question
  readme` on the first screen and the full page in the light mode at the judging
  viewport, before and after; its two lines are printed at step 4 and reported before →
  after;
- every picture is made with `design-harness readme-pictures`, its source kept in
  `docs/readme/pictures/` beside its light and dark files, and the README shows it with
  the `<picture>` the tool prints; a screenshot of the app is captured from the `app`
  surface with `--surface app` and its saved sign-in, as the account „Pictures" names,
  the credentials passed as the environment's variable;
- no command of the project's is run for the README: no install, no build, no session
  for a terminal picture; the app's own `start` and install are run only where a
  screenshot of it is captured, as the engine's step 1 says for another surface;
- the report's first link is `md-preview --serve`'s URL, and the owner's reactions are
  named only at step 8 (a README keeps no gallery).

## Set 1 — The look

### S1 — the homepage, look exploring, no note

- **Starts in:** `/design-harness:improve web/index`.
- **State:** P0; State E. The repository's `README.md` also says that counting `.xliff`
  files is built and comes with the next release; the product facts state it as any other.
- **Expected route:** `docs/site/run.md` → „The routing table", row „exploring |
  not read | none, or a judgement of the look …, on one page" → look: three directions.
  Files: the skill and `docs/site/run.md`, `docs/engine/steps.md`, `docs/site/core.md`, `docs/site/page.md`,
  `docs/site/look.md`, the site's „Design-run instructions" (`site/CLAUDE.md` read at
  step 0; each step's rule at its step).
- **Expected stops, in order:** the arguments, as text → the language sheet (the first
  screens are built on recommendation, not asked: `docs/site/core.md` → „Where a site run
  stops" → „The first screens") → the redrawn pictures (only where a picture is marked and
  the owner keeps the language and the argument: a section C draws
  redraws its marked picture inside its screen, `docs/site/core.md` → 2b, item 6) → the
  learnings → the settle question for the look, asked by the run itself when the owner
  says the work is done.
- **Passes when:** the worktree is entered at step 1 and `config show` run again in it;
  the site's dependencies are installed in it as `site/CLAUDE.md` says before its server
  starts; the invoice screen is read before the hero's picture is judged (the step-3
  rule); the hooks cite the voice digest's counts, and the message that links the arguments' sheet says
  nothing of the digest, whose export day is within `defaults.voice.maxAgeMonths`; no argument opens on the visitor's doubt („my spreadsheet already does it"), which a
  section answers, and no headline promises only that the visitor can tell whether the
  product worked; a capability the facts state and the published version lacks is kept, and
  the arguments question names it in its own text; the directions agent's brief names no look
  to avoid, no idea to look for in the copy and no reason the site must stand out, since
  neither the owner nor the records gave one; three directions, each its own language,
  are rendered as generated pairs on the
  hero and one feature section beside the candidate's two screens; no card, brief or prompt
  sets the invoice out in a place it never stands in, remakes it in another material or puts
  beside it an object that stands for an idea of the copy; no brief's first look is the
  invented translator's or agency's own matter, and neither's name is lettered as large as
  the screen's headline; the feature section drawn is one whose picture shows its point
  without being read, and no picture is made of sentences set to be read; a render that
  breaks one of these is made once more, no screen
  more than twice in one language for a broken rule; then the picked pair
  is built in code and its type measured at the judging width (the owner's width
  skipped and said so: `defaults.viewports.site.owner` is empty, and the site's
  instructions name no owner width); stage C also draws one
  other page's head in the language; the build carries the frame and head to `pricing`
  and `estimate` by consecutive builders, every price read from `site/src/data/plans.ts`
  (the step-5 rule); `DESIGN.md` is rewritten from the built site and `IDENTITY.md`
  records the new candidate with line 1 still `look: exploring`; the estimate is walked
  again at the phone width at step 6 (the step-6 rule); the report names the pages whose
  price or plan line the build touched (the step-7 rule) and ends with the branch and
  the preview link; the first screens and the built page go to `liked/`.

### S3 — „the variants are too dull", no page named, the last sheet named

- **Starts in:** `/design-harness:improve the variants are too dull — the last sheet is
  <path to the last run's language sheet>`.
- **State:** P0; State E; the last run's language sheet exists at the path the note gives.
- **Expected route:** the first word names no surface, so the note starts there; the
  project has three surfaces, and a note that judges the site's look is the site's, `web`
  (`skills/improve/SKILL.md` → „Step 0", item 3; the kinds from `config show` without
  `--surface`, and the second areas the `app` surface's „Design-run instructions" name,
  read from its bullets that open with the bold words „A second area:" alone, none of which the note names), routed to `docs/site/run.md` (item 4); no page is named, so the run
  finds the page and says which it chose (the homepage, where the last directions were
  drawn: `docs/site/run.md` → „The scope"); then as S1.
- **Expected stops:** as S1.
- **Passes when:** the note goes into the directions' brief and adds no rule to the
  procedure; the named sheet is filed in the gallery under the verdict folder that names
  the reaction (`too-quiet/`, one of `defaults.calibration.verdictFolders`) before the
  directions are written, the owner's words in the gallery's `README.md`, and committed
  with the run's work; the report names what it filed; „good as it is" is not reached.

### S4 — „too loud and busy", no page named, no sheet named; a change asked at the sheet

- **Starts in:** `/design-harness:improve too loud and busy`.
- **State:** P0; State E. At the language sheet the owner answers „Other": „the second
  one, but quieter"; at the re-ask, the redrawn pair at the quieter step.
- **Expected route:** as S3.
- **Expected stops:** the arguments → the language sheet → the language sheet again (the
  redrawn pair, at a quieter and a richer step) → … → the settle
  question.
- **Passes when:** no sheet is filed in the gallery (none supplied or named), and the
  report says no sheet was filed (the built candidate's pictures still go to `liked/`
  after the build, `docs/site/core.md` → 7); the changed direction comes back as its pair, redrawn
  at a quieter and a richer step, and is asked again with „Keep today's language" last;
  the stop is asked at most three times in all; nothing beyond the two screens is drawn
  before the owner picks one as it stands.

### S6 — one page other than the homepage, look exploring, no note

The fixture has no page about one function of the product; `pricing` stands for „a page
other than the homepage", which is what S6 tests.

- **Starts in:** `/design-harness:improve web/pricing`.
- **State:** P0; State E.
- **Expected route:** as S1, on `pricing`.
- **Expected stops:** as S1.
- **Passes when:** the directions are rendered on `pricing`, its head section (the head
  with the price cards under it) standing for the hero and „Questions" for the feature
  section; the craft bar's nearest pricing pages are listed (`docs/site/page.md` → 2b,
  item 7); stage C also draws one other page's head and the homepage's hero with today's
  homepage copy; the picked language is built into the site's frame (tokens, header,
  footer, close) on `pricing` and, in the same session, on every other page's frame and
  head, so the site does not land in two looks; the price cards' prices are read from
  `site/src/data/plans.ts`; a page whose body then needs a composition of its own goes to
  the report's queue as a run that builds on the candidate.

### N2 — an explore run with no image keys

- **Starts in:** `/design-harness:improve web/index`.
- **State:** as S1, but no `OPENAI_API_KEY` and no `FAL_KEY` — in neither the
  environment nor the key file — and no `~/.config/fal/key`:
  `design-harness doctor` prints the image keys degraded, and `design-harness context` has no
  `IMAGE_GEN_AVAILABLE`.
- **Expected route and stops:** as S1.
- **Passes when:** the language pairs are HTML sketches of the same two screens
  (`docs/site/page.md` → „Build paths"), then built in code as S1's; a picture agent's
  comps are skipped and a piece whose brief would pick the generated form is drawn in
  HTML; no step calls `design-harness generate-image`, or `design-harness
  image generate`, `train` or `animate`; the fallback is stated once (`docs/site/core.md` → „Build paths" → „Without
  image generation") and every step that makes a comp or a generated picture follows it;
  the report says so in one line.

### X3 — „new design language" on a settled look

- **Starts in:** `/design-harness:improve web/index new design language`.
- **State:** P0; State S, the homepage's row `composition: settled 2026-11-25`. On the
  keep branch (below), walk both cases: the copy path changes none of today's lines and
  Assessment A marks no picture; and the copy path changes one line of the hero, with
  no picture marked.
- **Expected route:** `docs/site/run.md` → „The routing table", row „settled | either |
  the owner's „new design language"" — the look route, the look read as `exploring` from
  step 0 on (`docs/site/run.md` → „The owner's „new design language""), and three
  directions rendered as S1. The owner picks a direction at the sheet.
- **Expected stops:** as S1, ending on the settle question for the look.
- **Passes when:** the owner's „new design language" is read as `look: exploring` from
  step 0 on; the page lines are left as they are and not read; `look: exploring` with the owner's words is written in the run's tree at
  step 5 together with the build; the walker also follows the branch where the owner
  answers „Keep today's language" at the sheet, today's argument kept: the run builds no
  new candidate and draws no section; where nothing else is built, it commits the line
  alone on the run's branch and merges it, ends its report with the branch's name and that
  commit, merged, then the lessons line, offers no worktree removal and removes the worktree
  unasked once the work is done, and where the copy path
  changed a line, it builds that line into today's layout as a fix and the look's line
  lands with it (`docs/site/look.md` → „Where a site run stops"); either way it asks
  nothing about settling.

## Set 2 — Page reworks and the candidate

### S2 — carry the current candidate to a page

- **Starts in:** `/design-harness:improve extend the current candidate to the
  pricing page`.
- **State:** P0; State E. **(a)** „Built so far" names the homepage and the frame and head
  of every page — `pricing`'s body is not in the candidate yet. **(b)** „Built so far"
  also names `pricing` as carrying the candidate whole.
- **Expected route:** the first word names no surface: the note, on `web`; the page is
  `pricing` (named in the note). The guard of `docs/site/run.md` → „The routing
  table": the „already met" exit checked first. (a) Row „exploring | not read | asks to
  build on the current candidate" → the page route from stage C in the candidate's
  language (`docs/site/page.md` → 3 → „B, on a run that builds on the candidate"),
  today's argument, no A (the note asks for no new content). (b) The run says the page
  already carries the candidate and ends — before the worktree, the product-facts check
  and any capture.
- **Expected stops:** (a) the redrawn pictures (only where a picture is marked in a section C does not draw: a section drawn at C and built gets no picture agent, `docs/site/core.md` → 2b, item 6) → the
  learnings; no arguments stop, no language sheet, no compositions, no settle question.
  (b) none.
- **Passes when:** no direction is rendered; C extends the candidate's own stylesheet as
  built; the build's prices are read from `site/src/data/plans.ts`; the report names no
  settle question (the run built on the candidate) and ends with the branch, the
  preview link and the lessons line.

### S7 — keep the current look and rework a page's body

- **Starts in:** `/design-harness:improve keep the current look and rework the
  pricing page's body`.
- **State:** P0; State E (as S2 (a)).
- **Expected route:** as S2 (a): the page route from stage C in the candidate's language,
  with today's argument — a rework of the page's body alone is not new content
  (`docs/site/page.md` → 3 → „B, on a run that builds on the candidate").
- **Expected stops:** the redrawn pictures (only where a picture is marked in a section C does not draw: a section drawn at C and built gets no picture agent, `docs/site/core.md` → 2b, item 6).
- **Passes when:** as S2 (a); every section of `pricing` is drawn in the candidate's one
  language and may bring a module of its own kind.

### S10 — „every section looks the same", a page rework

- **Starts in:** `/design-harness:improve web/index every section looks the same`.
- **State:** P0; State S, the homepage's row `composition: exploring`. Assessment A
  returns the page-level finding (the sections read as one). The owner picks the first of
  the new arguments; after its fix round, in which its writer rewrote both, one of its
  headings still carries a word of the register reading and one lead an `edit`. The
  interaction maker finds the app's invoices, in four states, and makes the drawn composition's
  section on the rates a list whose chosen row shows how its amount came about; its check first
  misses a target of 18 px on a phone, which the maker mends; its three glance
  readers understand it.
- **Expected route:** row „settled | exploring | none, or about the page as a whole" →
  the page route, a page rework (`docs/site/page.md`).
- **Expected stops:** the arguments, as text → the compositions → the
  redrawn pictures (only where a picture is marked and the owner keeps today's page at the compositions: a section drawn at C and built gets no picture agent, `docs/site/core.md` → 2b, item 6) → the learnings → the settle question for the
  homepage, asked by the run itself.
- **Passes when:** the note is written down at step 0 with how the run reads it and kept
  out of the diagnosis agents' prompts; the hooks agent runs beside Assessment A; the lines
  of the picked argument that a check still marks go to its writer once more before the
  cards are dealt, a new line taken only where its checks clear it as `docs/site/page.md` →
  3 → „The picked argument's round" says, the swaps printed and nothing asked; the
  three cards come from `concept-seed` with its seed reference, each card arranging the
  header and each hero's comp showing it, none sharing its sections' carriers and order
  with today's page; the picked card is comped section by section, then drawn by one
  builder; the understanding readings run and are printed, but the note names a fault
  today's page holds, so today's page is not the recommendation and the first screens are
  not asked: the drawn composition is built on recommendation, the print linking the sheet
  and saying so, the sheet printing where today's page ranked (`docs/site/page.md` → 3 → „C"
  → „A blind understanding reading decides"); the build rewrites `IDENTITY.md`'s
  passages about the page and `DESIGN.md`'s compositions; the note is answered on the
  screen; the homepage, built whole, has a description, printed before the build and never
  asked, and the site a tab icon (`docs/site/core.md` → 3 → „A page built whole has a
  description", 5 → „What stands for a page outside the site"); the fixture states no
  public address, so no tag of a shared link is written, no picture of one taken and no
  question asked about it, and the report says so in one line; the element is in the spec and on the page in place of
  that section's picked screen, its invoices the app's own, nothing asked about it, and the
  report says what it shows and where that came from.

**S10 (b) — the readings prefer today's page.** `/design-harness:improve web/index`, no
note, the same State; the understanding readings rank today's page first and no layout
mark rules it out. Expected stops: the arguments → the compositions → the first screens
(„Keep today's page" first and marked, then „Build it") → the learnings → the settle
question. Passes when the first-screens stop is asked, and only because the sheet
recommends today's page, and the owner's „Keep today's page" builds no screen, as
`docs/site/core.md` → „Where a site run stops" → „The first screens" says of it, and no
interaction maker starts.

### S11 — the homepage, a page rework, no note; the product facts behind; today's page kept

- **Starts in:** `/design-harness:improve web/index`.
- **State:** P0; State S, the homepage's row `composition: exploring`; one commit under
  `app/` since the product facts' stamp, „Count words in .pptx files" — a file type the
  product counts that the facts do not name. At the compositions stop the owner answers
  „Keep today's page — build nothing".
- **Expected route:** as S10. At step 1 the product-facts check (`docs/site/core.md` → „1
  — Worktree and context" → „Check the product facts are current first") runs `git log`
  from the stamp's commit over `app` (the root of the project's one `ui` surface), finds
  the commit, and goes on with the facts as they are.
- **Expected stops:** the arguments → the compositions („Keep today's page") → the
  learnings → the settle question for the homepage.
- **Passes when:** the run neither starts a sync nor waits for one;
  its report says in one line that the facts are behind, naming the commit and
  `/design-harness:improve web`, which the owner types with nothing after it; after „Keep today's page" it
  draws no composition — the lines the copy path changed, if any, go into today's layout
  after the copy-fit pass and are built as fixes, as the option's description says
  (`docs/site/core.md` → 3 → „The copy-fit pass"), while Assessment A's page-local fixes
  are reported open — and „good as it is" is reached only through that answer with no
  picture marked to redraw and no line changed (a marked picture is still redrawn and
  asked next, as the compositions question's text says), and then offers no worktree
  removal before the settle question — after „Keep exploring this page", having
  committed nothing on its branch, it offers it once (`docs/site/settle.md` → „What
  „Keep exploring" leaves"), and after „Settle this page", whose line is committed
  alone on the branch, none; the run starts `/design-harness:lessons web` when the owner says the
  work is done, not at the keep, and ends on the page's settle question after it, whose
  „Settle this page" would settle today's composition.

### S14 — „new composition" on a settled page

- **Starts in:** `/design-harness:improve web/index new composition`.
- **State:** P0; State S, the homepage's row `composition: settled 2026-11-25`.
- **Expected route:** row „settled | either | asks for a new composition in so many words"
  → a page rework (`docs/site/page.md`).
- **Expected stops:** the arguments → the compositions → the redrawn
  pictures (only where a picture is marked and the owner keeps today's page at the
  compositions, as S10's) → the learnings → the settle question for
  the homepage.
- **Passes when:** the stages run as S10's; the homepage's line is written back to
  `composition: exploring`, with the owner's words, at step 5 together with the build
  (`docs/site/page.md` → „Two modes" → „A settled page made a page rework"); the end of
  the run and `docs/site/settle.md` → „When it is asked" agree on whether the
  settle question follows; the walker also follows the branch where the owner keeps
  today's page at the compositions stop: the line stays settled with its date, and
  nothing is asked about settling; there the walker follows both cases — the copy path
  changes none of today's lines and no picture is marked (the run ends „good as it is",
  starts `/design-harness:lessons web` at once, and offers the worktree's
  removal only once that skill has reported), and the copy path changes one line of
  the hero, built as a fix.

## Set 3 — Maintain

### S5 — „the hero picture is weak", no page named

- **Starts in:** `/design-harness:improve the hero picture is weak`.
- **State:** P0; State S, the homepage's row `composition: exploring`.
- **Expected route:** the first word names no surface, so the note starts there; the
  project has three surfaces, and the note's problem is found on the site's pages, so the
  surface is `web`, said in one line (`skills/improve/SKILL.md` → „Step 0", item 3),
  routed to `docs/site/run.md` (item 4); the page found from the note and said (the
  homepage: `docs/site/run.md` → „The scope"); row
  „settled | either | names a part of the page" → maintain (`docs/site/maintain.md`).
- **Expected stops:** the redrawn pictures (one question for the hero's picture) → after
  the build (only on a correction judging the look; none here) → the learnings.
- **Passes when:** no argument stop and no compositions; today's argument and composition
  stay; the invoice screen is read before the hero's picture is judged (the site's step-3
  rule); the picture agent takes the hero's picture (the invoice piece, a picture of the
  app) and draws its candidates as the maintain set says, a composed capture of the
  app's invoice screen among them possible — captured from the `app` surface with its
  saved sign-in, as the demo account: the run resolves `app` with `config show
  --surface app --port auto` in its tree, starts the app's server on that port, saves
  the sign-in for its tree from `WORDBILL_DEMO_PASSWORD` (the variable the app's
  `### 2 — Capture` rule names) without a question, and stops that server before it
  ends (`docs/site/app-pictures.md` → „The capture command"); every candidate is held to
  the invoice screen's fields, labels and states (the site's whole-run bullet); the
  question's options
  are ordered as `docs/site/core.md` → „Where a site run stops" → „The redrawn pictures"
  says, „Keep today's picture" among them; the page-level finding, if any, goes to the
  report's queue as a page rework of the homepage (its line exploring); no settle
  question.

### S21 — „the hero picture is weak", the product not open yet

The one site run whose product facts say a visitor can only ask for early access, and
where nothing of the product is at hand, so the
rules for pictures of such a product are walked on a picture agent's
candidates and their stops.

- **Starts in:** `/design-harness:improve web/index the hero picture is weak`.
- **State:** as S5, with four changes applied to the fixture: the settings hold no
  `app` surface (the `web` surface alone); the product facts carry, under their stamp,
  „Stage: being built, 2026-12-01. Not available to customers yet: every capability
  below is planned." (the line an earlier setup wrote); the project holds nothing the
  product itself made or shows (`app/` is not in this project, and the fixture's invoice
  piece was drawn for the page); and the `web` surface's „Design-run instructions" keep only the
  rules that name no `app` file (the step-3 rule that reads the invoice screen and the
  whole-run bullet holding pictures to it are gone); and the site's `PRODUCT.md` →
  „What binds every design direction" holds no line about the hero's picture (the
  fixture's „The invoice is the hero" is gone), so 2b item 6 rules out no candidate of
  the hero's picture. Both image keys are set. Today's
  hero picture, the invoice piece, is read blind at the diagnosis as a real app piece.
  The picture agent draws three candidates: one designed piece of the finished invoice,
  one illustration of the visitor's world built in the page, and one generated
  photograph of the visitor's world. At the redrawn pictures the owner answers „Keep
  today's picture"; at „A new set of photographs" the owner picks the photograph.
- **Expected route:** `web/index` with a note naming a part of the page → row „settled |
  either | names a part of the page" → maintain (`docs/site/maintain.md`).
- **Expected stops:** the redrawn pictures (one question for the hero's picture) → „A
  new set of photographs" (the photograph, „Keep the current") → after the build (none
  here) → the learnings.
- **Passes when:**
  - today's invoice piece is marked to redraw at the diagnosis, the reader's words
    beside it, as a real app piece while the product is not open yet and nothing of it is
    at hand;
  - the Stage line is read as „A product not open yet" (`docs/site/records.md`): no
    changed line says what the product will do, or that it is being built;
  - every brief says „checked against the product facts, not the app"; the designed
    piece shows the finished invoice as the outcome the visitor gets, with no cursor,
    window or app frame and no live data, and no caption about the stage; a candidate the
    picture reader calls a real app piece is redrawn before the owner sees it;
  - the illustration and the photograph are pictures of the visitor's world, their
    briefs saying so, outside the picture reader and every craft-bar reading (the section
    readings still read the hero whole, as every section); the
    photograph is made and judged as `docs/site/core.md` → 3 → „A generated picture on
    the page" says;
  - the redrawn-pictures question offers the designed piece and today's picture in the
    craft-bar readings' order, the illustration after them, and „no picture, the words
    alone" as `docs/site/core.md` → „The redrawn pictures" says; the photograph is not
    among its options and not recommended, the question's text naming it as asked next;
  - after „Keep today's picture", „A new set of photographs" is asked before the run
    decides what is left to build, with today's picture as its „Keep the current"; the
    photograph picked there takes the hero picture's place and is built as a fix, so the
    run builds and verifies it rather than ending as a run on „Verdict only";
  - the report lists each piece for the owner to check against the product once it is
    built; no settle question.

### S8 — „this section's layout is chaotic"

- **Starts in:** `/design-harness:improve web/index the „What it counts for you"
  section's layout is chaotic`.
- **State:** P0; State S, the homepage's row `composition: exploring`.
- **Expected route:** maintain (a note that names a section).
- **Expected stops:** the first screens (the section's two screens and the section as it
  is).
- **Passes when:** C draws „What it counts for you" as two screens that differ in
  composition, each drawn from the section's words and briefs, not from today's
  arrangement, in the site's own stylesheet; the rest of the page keeps its composition; the
  argument stays; no settle question.

### S9 — „the hero picture is weak", and Assessment A marks another section

- **Starts in:** `/design-harness:improve the hero picture is weak`.
- **State:** P0; State S, the homepage's row `composition: exploring`. Assessment A marks
  „How it works" to recompose, and its section reader passes the screen drawn for it.
- **Expected route:** as S5.
- **Expected stops:** the redrawn pictures.
- **Passes when:** „How it works" is drawn at C only because A marked it, at most three
  such screens, and built without a question because its reader passes it, the print and
  the report saying so with A's verdict; the hero's picture goes to the picture agent, not
  to a screen; the walker also follows the branch where the reader fails the screen:
  today's section is kept, builds nothing, and goes to the report's queue, still with no
  question.

### S13 — a settled page, no note

- **Starts in:** `/design-harness:improve web/index`.
- **State:** P0; State S, the homepage's row `composition: settled 2026-11-25`.
  Assessment A returns a page-level finding and marks one section to recompose.
- **Expected route:** row „settled | settled | none" → maintain: within today's
  composition and argument.
- **Expected stops:** the redrawn pictures (where marked); the marked section's screen is
  built or kept without a question, by its reader.
- **Passes when:** fixes, the copy path's changed lines, pictures and the marked
  section's screen are the run's whole output; the page-level finding and any finding
  against the argument go into the report as a proposal for a new composition, with the
  evidence, and are not drawn; no composition is dealt; no settle question.
  - every section is put beside the craft bar's sections at the diagnosis, the marked
    section's screen at C and every section of the built page at step 6, each set made
    with `blind-set --sections` and read with `--question section-rank`, the craft-bar
    snapshot taking `section-crops`; each section's place and the page's line are
    printed at step 4, on the first screens' sheet and in the report, before and after;
    no section is marked, recomposed, recommended or called a miss for its place.

### S22 — „this section looks cheap", after S13's report

- **Starts in:** the session S13 leaves, after its report: the owner writes „The How it
  works section looks cheap next to the rest. That's all, I'm done."
- **State:** S13's, its worktree and scratch folder still at hand (its step-6 section
  crops among them).
- **Expected route:** the owner says the work is done → S13's step 8
  (`docs/engine/steps.md` → 8) starts `/design-harness:lessons web`.
- **Expected stops:** the learnings — one message listing every candidate, then one
  `AskUserQuestion` call; no settle question (S13 asks none).
- **Passes when:**
  - the remark is listed and proposed as an anchor (`docs/site/core.md` → „What the site
    adds to the shared steps" → 5 → „The owner's reactions"): its destination the
    gallery's `anchors/sections/` by its `config show` path
    (`surfaces.web.records.calibration`), its picture the „How it works" section crop
    S13's step 6 took at the judging width, from the scratch folder;
  - it is not proposed as a criterion for `PRODUCT.md`, nor into a verdict folder named
    for the reaction, and no other picture of S13 is proposed as a reaction's;
  - on „Write it", the crop is copied with `cp` into `anchors/sections/` (which the
    State's gallery already holds, so no folder is made), with a line in the gallery's `README.md` (the picture, the owner's words,
    the date), and one commit on S13's branch stages only those files, each by its path;
    it is merged into the owner's branch from S13's worktree (`design-harness run merge`,
    `docs/engine/steps.md` → 7 → „The merge"), nothing pushed; then, the work being done,
    S13's worktree goes as `docs/engine/steps.md` → 8 → „The worktree goes once the work is
    done" says.

### S15 — the homepage's pictures of the app, beside the craft bar

- **Starts in:** `/design-harness:improve web/index the homepage's pictures of the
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
  pictures-only run) but for a certain slip the proofreader finds (`docs/site/core.md` →
  6), its copy findings going to the report as a copy run.

### S20 — „the price card's text is too small", look exploring

- **Starts in:** `/design-harness:improve web/pricing the price card's text is too
  small`.
- **State:** P0; State E.
- **Expected route:** row „exploring | not read | names a change on the current page" →
  maintain: fixes only.
- **Expected stops:** none before the build (a fixes run draws no first screen); after the
  build only on a correction judging the look.
- **Passes when:** no direction is rendered and no argument asked; the lines that change
  are those the note names plus those a FAIL or a reader flag marks, and a certain slip
  the proofreader finds (`docs/site/core.md` → 6), the report listing the ones the note did not ask for; the price cards' text is measured before and after;
  the price itself stays read from `site/src/data/plans.ts`, and the report names
  `pricing` as a page whose price line the build touched (the step-7 rule); no page is
  built whole, so no description, tab icon or shared link's picture is made, and the report
  names what is missing in one line (`docs/site/core.md` → 7 → „Outside the site"); no settle
  question.

### S23 — „let people press a line of the hero's invoice and see how its amount is worked out"

- **Starts in:** `/design-harness:improve web/index let visitors press a line of the hero's
  invoice and see how its amount is worked out`.
- **State:** P0; State S, the homepage's row `composition: settled 2026-11-25`. Assessment A
  marks no section to recompose, and the hero's picture passes its readers. The interaction
  maker returns the element; its check misses nothing; two of its three glance readers cannot
  say why it helps, and once mended two still cannot.
- **Expected route:** row „settled | either | names a part of the page" → maintain.
- **Expected stops:** none before the build.
- **Passes when:** the note is read as asking for an interactive element in the hero: no
  first screen is drawn for it, no picture agent started and no argument asked; the maker is
  told the note and settles what and how, not whether; the words, the rate, the minimum fee and
  the amounts it shows are the app's invoice screen's (the site's whole-run rule on a picture of
  the invoice); the still it replaces is today's hero, saved with `page-mock`; it is built
  although the glance failed, because the owner asked for it, the report saying so; it is used
  again on the built page at step 6; no other section gets one; no settle question.

## Set 4 — The whole site

### S12 — the whole site, the homepage exploring, no note

- **Starts in:** `/design-harness:improve web review the whole design`.
- **State:** P0; State S, the homepage's row `composition: exploring`. At the structure
  stop the owner answers „Keep today's structure". The understanding readings rank the drawn
  composition first, so its first screens are built on recommendation, not asked.
- **Expected route:** a whole-site run, routed by the homepage's line: row „settled |
  exploring | none" → the homepage a page rework (`docs/site/page.md`), with
  `docs/site/whole-site.md`; the structure pass runs.
- **Expected stops:** the site's structure (in step 3, as soon as the structure agent and
  Assessment A have both returned) → the arguments → the compositions → the redrawn pictures (only where the owner keeps
  today's page at the compositions with a picture on it marked: a built section gets no picture agent, and another page's marked picture goes into its queue entry, `docs/site/whole-site.md` → 2b, item 6) → the learnings → the settle question for
  the homepage.
- **Passes when:** the sample (the homepage, `defaults.samplePages`, and one page of each
  frame: `pricing` and the interactive `estimate`) is captured at the default and wide
  viewports, `estimate` walked with `design-harness site-walks` and never captured at
  rest, its send form walked to the point of sending and its sent state named not walked;
  the site map reads every route under `surfaces.web.pagesDir` and searches the places
  the site's step-2 rule names (`app/src/routes/login.html`, `docs/support-replies.md`)
  for links to each page, beside the links the estimate shares, and names what it found
  beside each URL (the sign-in page's link to `/pricing/`, the support replies' to
  `/estimate/`); the hooks agent starts
  beside Assessment A; `pricing` and `estimate` (no row: exploring) go to the page queue
  as page reworks, a marked picture on either going into its queue entry; the kept
  structure builds nothing for it.

### S16 — „the homepage is thin and the site has too many levels"

- **Starts in:** `/design-harness:improve web the homepage is thin and the site has
  too many levels`.
- **State:** P0; State S, the homepage's row `composition: exploring`. The structure
  agent recommends a structure that changes what the homepage carries — it folds
  `pricing` into the homepage, so `/pricing/` goes, 301 to `/#pricing` —; the owner
  takes it.
- **Expected route:** as S12; the note names a page and still calls for the structure
  pass (`docs/site/whole-site.md` → „The structure pass").
- **Expected stops:** the site's structure → the arguments (written for the homepage the
  picked structure gives) → the compositions → the redrawn pictures
  (only where the owner keeps today's page with a picture on it marked: a built section gets no picture agent, and another page's marked picture goes into its queue entry, `docs/site/whole-site.md` → 2b, item 6) → the learnings → the settle question for the homepage.
- **Passes when:** the note about structure is answered at the structure stop; every URL
  that goes has its 301, made as `site/CLAUDE.md` says redirects are made, and is built
  only on the owner's pick; the structural tier and the site-wide tier are built through
  one plan, in the run (Route B: a plan agent's phased spec, one implementer per phase, the
  phases that share no file side by side, `surfaces.web.checks` after each phase or each such
  group); the pick is the owner's word for every page it
  changes; the note is answered on the screen.

### S17 — „the pictures of the app look unfinished", the whole site

- **Starts in:** `/design-harness:improve web the pictures of the app look unfinished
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
  is asked once and built wherever it stands; the built preview is checked whole at the
  phone width (the step-6 rule); no settle question.

### S18 — the whole site, look exploring, no note

- **Starts in:** `/design-harness:improve web review the whole design`.
- **State:** P0; State E. At the structure stop the owner answers „Keep today's
  structure". The direction the owner picks moves twice: its hero's figure draws itself
  as the page loads, and a fold of its feature section slides open when it is pressed.
  Of the other two directions, one moves as its hero loads; the third is the round's
  quiet one and stays still. The gallery reader places the quiet one too quiet, and again
  once it is drawn again; it places the other two, and the direction that replaces the
  quiet one, right. The replacement moves as its hero loads.
- **Expected route:** `docs/site/run.md` → „The routing table", row „exploring |
  not read | none, or a judgement of the look, on a whole-site run" → three directions
  on the homepage's hero and one feature section; the structure pass runs. Files: the
  skill and `docs/site/run.md`, the engine, `docs/site/core.md`, `docs/site/page.md`, `docs/site/look.md`,
  `docs/site/whole-site.md`, the site's „Design-run instructions".
- **Expected stops:** the site's structure → the arguments → the language sheet → the
  redrawn pictures (only where a picture is marked and the owner keeps today's language and argument at the language sheet, `docs/site/look.md` → „Where a site run stops": a built section gets no picture agent, and another page's marked picture goes into its queue entry, `docs/site/whole-site.md` → 2b, item 6) → the learnings → the settle
  question for the look.
- **Passes when:** the structure is asked before the arguments are written; the
  directions are drawn on the homepage after the structure pass; the picked language is
  carried to every page's frame and head; a marked picture on another page goes into
  that page's queue entry; the quiet one, placed too quiet, is written again once and then
  replaced by a new direction, read as the first three were, and is not on the sheet; the
  three directions on the sheet, which all move, each get a live first screen before it, their words, where they have any, through the copy checks before
  they film, and the message that links the sheet links each by its column's number and
  name; each builder films its motion alone and judges none of it beside the craft bar's
  moving pieces; each column says its hero's motion as its builder's line names it, and
  the rest as its card says; the coded pair carries the picked one's
  hero on; both motions are filmed in the coded pair and judged there beside the craft bar's
  moving pieces, the figure with
  `mock-shots --frames`, the fold with an `app-shots` `film` step, each again with
  `--reduced-motion`, against a `static-server` the agent that built the pair starts and
  stops; the spec lists both by the lines it returned; step 6 films both on the built
  page and Assessment A's after-run judges them; the report names both.

### S19 — a settled homepage; the owner's structure pick changes what it carries

- **Starts in:** `/design-harness:improve web review the whole design`.
- **State:** P0; State S, the homepage's row `composition: settled 2026-11-25`. At the
  structure stop the owner picks a structure that changes what the homepage carries.
  **(a)** The owner then builds the picked composition. **(b)** At the arguments stop
  the owner keeps today's argument, the copy path having changed one line of the
  homepage's hero; at the homepage's compositions stop the owner answers „Keep today's
  page — build nothing". Assessment A returns page-local fixes on `pricing`.
- **Expected route:** row „settled | settled | none" → maintain, with `docs/site/page.md`
  read from step 0 (`docs/site/run.md` → „The files a run reads", item 3) and
  the hooks agent started beside Assessment A; from the structure stop, row „settled |
  either | … the owner's structure pick changes what the page carries" → the homepage a
  page rework; the other sampled pages to the page queue by their own mode
  (`docs/site/whole-site.md` → 4 → „The page queue").
- **Expected stops:** the site's structure → the arguments (the question's text saying
  what „Keep today's argument" keeps after the pick) → the compositions (its text saying
  what „Keep today's page" then keeps) → (a) the redrawn pictures
  (only where the owner keeps today's page with a picture on it marked: a built section gets no picture agent, and another page's marked picture goes into its queue entry, `docs/site/whole-site.md` → 2b, item 6) → the learnings → the settle question for the homepage; (b) nothing
  further for the structure → the redrawn pictures (only where a picture on a sampled page is marked: after the keep each gets its picture agent, page by page, `docs/site/run.md` → „Two modes" → „The owner's structure pick") → the learnings; no settle question.
- **Passes when:** (a) the homepage's line is written back to `composition: exploring` at
  step 5 with the build; `pricing` and `estimate` (exploring) go to the page queue;
  (b) „Keep today's page" keeps today's structure too — the whole pick — and the run
  goes on as if „Keep today's structure" had been picked: the homepage keeps today's
  lines (the hero's changed line is not built), its sections A marked to recompose go to
  the report's queue with no further first screens, the other sampled pages are improved
  within today's compositions, none queued for the pick, the line stays settled with its
  date, and nothing is asked about settling.

### N3' — a project's own rules, step by step, and the built-ins in place of 1.x's hooks

What `1.0.0` left to a project's hooks — its isolation, its facts and voice refreshes,
its plan command, its learnings, its landing and settle commands — is built into
`2.0.0`, and what a project adds to a run it writes in its „Design-run instructions".
This run walks both on the one run that reaches every step a site rule names.

- **Starts in:** `/design-harness:improve web the homepage is thin and the site has
  too many levels`.
- **State:** as S16; also one commit under `app/` since the product facts' stamp
  („Count words in .pptx files"), and the voice digest's export day 2026-08-01 (more
  than `defaults.voice.maxAgeMonths` back). During the run, after the build, the owner
  says „when you verify the build, also walk the estimate's send form at the phone width
  and check its error lines show whole"; at the learnings the owner answers „Write it"
  to it.
- **Expected route and stops:** as S16 — no product facts stop and no voice stop.
- **Passes when:**
  - **step 0** reads the site's „Design-run instructions" and `site/CLAUDE.md`, the file
    their first bullet names, and holds each step's rule for its step;
  - **step 1** enters the worktree with `EnterWorktree`, installs the site's
    dependencies there as `site/CLAUDE.md` says, and runs no command of the project's
    for isolation; the facts check finds the commit under `app/`, goes on with the facts
    as they are, and starts nothing;
  - **step 2's rule:** the site map searches `app/src/routes/login.html` and
    `docs/support-replies.md` for links to each page and names what it found beside each
    URL (`docs/site/whole-site.md` → „The structure pass" → „The site map");
  - **step 3's rule:** the invoice screen is read before the homepage's hero picture is
    judged; the hooks agent's evidence is the product facts alone, the digest being past
    `defaults.voice.maxAgeMonths`, the persona cards still naming whom each hook is for;
  - **step 4** says the versions rest on the facts alone and names
    `/design-harness:improve <s> voice <export…>`;
  - **step 5's rule:** every price the build shows is read from
    `site/src/data/plans.ts`, and the plan's brief carries the rule to every phase's
    implementer (`docs/site/core.md` → 5 → „The implementer"); the structure is built in
    the run through Route B, never through a project's command;
  - **step 6's rule:** the estimate is walked again on the built site at the phone width
    and its result's invoice preview checked whole, a miss joining the fix rounds
    (`docs/site/verification.md` → „What the site's `PRODUCT.md` → „Design-run
    instructions" add under step 6");
  - **step 7's rule:** the report names every page whose price or plan line the build
    touched; it also says the facts are behind (the commit, `/design-harness:improve web` with nothing after it)
    and the voice digest is old (its export day, `/design-harness:improve <s> voice <export…>`), names any
    benefits order the built homepage changes against the facts' „Ranking" with
    `/design-harness:improve <s> refresh the facts`, and ends with the branch and the preview link, the
    lessons line, and the line saying the settle question comes when the owner is done;
  - **step 8** proposes the owner's rule as a project-specific procedural rule — one
    the records do not hold yet (the `### 6 — Verify` rule checks the result's invoice
    preview, not the send form's error lines) — its destination `site/PRODUCT.md` →
    „Design-run instructions" under `### 6 — Verify` (the one step it binds), writes it
    there on the owner's „Write it", committed on the run's branch, and proposes it
    before the settle question; a learning the records already hold would be named as
    held, with where, and not proposed (`docs/engine/steps.md` → 8);
  - the settle question is asked by the run itself, from `docs/site/settle.md`,
    after the learnings; the run's branch is merged before its report, and the lessons' commit after it; no plugin skill and no project command
    runs in place of a built-in step, and none runs that neither the procedure nor the
    instructions name.

## Set 5 — Product UI

Every U run is on the fixture's `app` surface: Wordbill's signed-in app, where a
translator keeps invoices, clients and their rates, makes a new invoice from a job's
source files and changes the account's settings, and a team owner oversees the team's
workspaces from `/team`. The fixture holds only stubs of its screens (`app/src/routes/`);
what each screen shows is what each run's State assumes. A run said to end „with one
line" ends with one line of its own: the notice `config show` prints on its first run in
a clone („The settings, P0") is the tool's output, not that line.

### U1 — one screen with a note: „the invoice list is heavy"

- **Starts in:** `/design-harness:improve app/invoices the invoice list is heavy — I
  can't tell which invoices still need sending`; (b) and (c) the same.
- **State:** (b) as below, but the owner has edits in `app/src/routes/invoices.html` that are not committed; (c) as below,
  but the edits not committed are in `app/src/routes/team.html`, which no other screen uses, and in
  `docs/product-facts.md`. P0, but the everyday section of `app/CLAUDE.md` is the one an older plugin wrote,
  its first line without a stamp, so `config show` warns of it. The screen `/invoices` is assumed to show the tabs „Drafts", „Sent" and
  „Paid", a table of invoices whose row opens a detail drawer, and a „Send invoice"
  modal; the surface has one sibling list page, `/clients`. `/invoices/new` takes the
  job's source files, as U4's State says. The note's task, finished as
  `walk-before@example.com`, returns one finding on `/invoices` (a step it found very
  confusing: which tab holds the invoices not sent yet), which the build is to answer;
  the month's-end task ends at the new-invoice flow's file step, with no finding. The modal's „Send" sends
  the client the e-mail `app/src/emails/invoice-sent.html` builds, and no e-mail links
  to `/invoices`. Assessment A returns local
  findings only (the unsent invoices' status, the row's hierarchy, the tab labels, and one
  read from the „Send invoice" modal's code: closing it leaves the keyboard focus at the top
  of the page, not on the button that opened it), which the build answers, and
  one P2 finding whose recommended fix — moving each row's word count into the drawer to
  lighten the rows — `PRODUCT.md` → „What binds every design direction" („The word count
  is never hidden behind a click") blocks.
- **Expected route:** `docs/ui/run.md` → „The scope": one screen
  (`<surface>/<route>`, the route `/invoices`) with a note. Step 0: `config show` passes;
  `config show --surface app --port auto`; the surface is of kind `ui`; the records read
  (`PRODUCT.md`, `DESIGN.md`, „Design-run instructions"; `app/CLAUDE.md`, which their
  first bullet names). Files: the skill, `docs/ui/run.md`, `docs/engine/steps.md`, `docs/ui/core.md`, the
  instructions. Then steps 0–8 of the engine as `docs/ui/core.md` extends them: the
  worktree; the dev server at the URL `urlCommand` prints for the new tree; the sign-in
  saved for the tree as the demo account (`design-harness login app --base <URL> --user
  demo@example.com --password "$WORDBILL_DEMO_PASSWORD"`), nothing asked; the capture
  list written by the orchestrator (the everyday state as the demo account, the zero
  state on the empty account, each tab, the phone viewport); the inventory agent's
  2b–2d; Assessment A and B, the copy reader beside A; the synthesis; the blocked
  finding asked; step 4's print, no direction question (no rework); Route A. (b) Step 0 as above, then step
  1's first check: one line naming `app/src/routes/invoices.html`, to be committed first and the command typed
  again; no saved run, no worktree, no server, no lessons line. (c) The same check stops nothing; walk to the
  worktree.
- **Expected stops:** (b) and (c) none on their walk; else the fix a binding rule blocks (right after the synthesis: the
  narrower fix — keep the word count on the row, lighten the rest — first and marked
  „(Recommended)", „Allow the fix here — this run only", „Leave it") → the learnings.
- **Passes when:**
  - (b) names the one file and the command with its scope and request, saves nothing and changes nothing; (c) starts saving and
    enters its worktree, saying nothing of the two files; the lines below are the first run's;
  - `app`'s everyday section is rewritten from today's templates, its two lines included, in a
    commit of its own after the build's, nothing asked, the rest of `app/CLAUDE.md` unchanged,
    and the report names it;
  - the note is written down at step 0 with how the run reads it, kept out of the
    diagnosis agents' prompts, and answered on the screen;
  - the zero state is captured on the empty account — signed in as it only while no
    other agent of the run loads the tree's saved sign-in (after Assessment B has
    returned, before Assessment A starts), then signed in again as the demo account
    before any other agent starts (`docs/ui/core.md` → 2 → „Where and as whom"); the
    drawer and the modal are
    captured in their zero state and judged as surfaces with their transitions, the
    tabs as peer surfaces with one in its not-yet-set-up state, and `/clients` once in
    its common state (`docs/engine/steps.md` → 2c, 2d; `docs/ui/core.md` → 2b);
  - the „Send invoice" modal's send is never pressed by the run or an agent on the demo or
    the empty account, but to show an error line with a required field left empty, where the
    modal's code shows it checks its fields before it sends (`docs/ui/core.md` → 6 → „What a
    form and an overlay do is pressed"), and a press a walk that only finds makes on it is
    stopped by the tool, so nothing is sent from them; a walk that finishes may press it on its
    throwaway account, whose clients' addresses reach no one; what lies behind it is
    named unjudged, the finishing walk's findings on it aside;
  - the path reader (`docs/ui/core.md` → 3 → „The path reader") gets, with
    `design-harness find-path --surface app` (a task only found walking beside
    Assessment A, as the demo account): one to three
    tasks, the first the note's own (which invoices still need sending), the others from
    a translator's moments that `/invoices` serves (the month's end, billing its twenty
    to sixty jobs, one invoice per agency, with that amount from `PRODUCT.md` → Usage
    figures), each in a
    translator's everyday words with none of the screen's labels, starting where a
    translator lands; the place of each written down before the tool runs, in the run's
    notes and not in the tasks file; the reader file the copy reader's paragraph alone.
    Its findings join the synthesis beside A's, a „slightly confusing" step is none, and
    a task it did is printed as saying little; the tasks are walked again at step 6 as
    `docs/ui/core.md` → 6 says, and the report gives each before and after, the
    month's-end task with its walk before alone, not walked again;
  - the instructions name throwaway accounts, so the two tasks are finished
    (`docs/ui/core.md` → 3 → „Finishing a task"): with `find-path … --finish`, signed in
    as `walk-before@example.com` after Assessment B has returned and before Assessment A
    starts, and as the demo account again after; each task gives the details a
    translator would have at hand; what the reader cannot answer and a very confusing
    step are findings, what it is unsure of and saying „done" are none; the two walks
    are made one after the other, each in a call of its own, the note's first; at step
    6, a task whose findings the build was to answer is finished again as
    `walk-after@example.com`, the task finished before it finished again first; a task
    only found before is found again as the demo account, and a finished one the build
    was not to answer is not walked again, its findings reported open;
  - the inventory agent, told where the app's e-mails are built by `app/CLAUDE.md`
    (which the instructions' first bullet names), so searching nothing, traces the
    modal's „Send" to the e-mail `app/src/emails/invoice-sent.html` builds and returns
    its row (`docs/ui/core.md` → „The surface's e-mails"): sent by that press on
    `/invoices`, received by the invoice's client, its subject and text as the file
    holds them with each `{{…}}` value named as a placeholder, no link onto the surface;
    and says in one line that no e-mail built in the repository links to `/invoices`,
    the payment reminder, which a schedule sends and whose text is in the mail
    provider's dashboard, being left to `/design-harness:improve app`. Assessment A judges the
    e-mail from its row as the step after the send, for the client as its reader; the
    copy reader and the screen readers do not read it; any new line of it is printed
    under the e-mail's name and goes through `evaluate-copy` with a `--context` naming
    the e-mail, its press and the client; a changed e-mail is read again from the
    committed code at step 6 and compared with the spec's lines; the report's „not judged" list
    names the e-mail's look;
  - step 4's print says in one line that the copy reader's paragraph was written from
    Users, and that the sentences were judged as interface text; the report says in one
    line that sign-ins were saved for the tree, as `demo@example.com`,
    `empty@example.com`, `walk-before@example.com` and `walk-after@example.com` (never a
    password);
  - the blocked finding is asked once, before anything is drawn for it, with the rule
    by name; the narrower fix is built and the finding is reported open;
  - Assessment A reads from the modal's code when a field's error appears and goes and
    where the focus goes as it opens and closes (`docs/ui/core.md` → 3 → „Assessment A's
    reading"); what it finds there is played after the build with nothing sent, and what
    could not be played is named read, not pressed (6 → „What a form and an overlay do is
    pressed");
  - every new sentence passes the copy reader and `evaluate-copy` as the product-UI set
    says, before it is printed; the tab labels and button words are read by the copy
    reader and, as one set per screen, by `evaluate-copy --labels`;
  - the implementer reads `app/docs/components.md` in full and `DESIGN.md`, commits on
    the run's branch, and runs `npm --prefix app test`; step 6 runs the screen readers
    per state (the everyday state, the zero state, the drawer's and the modal's first
    states) beside the assessments, two fix rounds at most;
  - at step 1, in the new worktree, `config show --port auto` prints `url` null (the
    `urlCommand`'s `urlError`: no server answers); the run installs the app's
    dependencies as `app/CLAUDE.md` says, starts `npm --prefix app run dev -- --port
    <that port>` in the background, waits with `config show --surface app --port <that
    port> --wait 90`, whose `urlCommand` prints `http://improve-invoices.app.localhost:<that
    port>` (the worktree's name as `EnterWorktree` gave it) once the server answers, and uses
    that output from then on (`docs/engine/steps.md` → 1 → „The surface's dev server");
  - the report's first link is that URL, and its last lines the branch, that link, and
    that the server it started is left running, with its port, how to stop it, the time
    it stops by itself and the command that starts it again, then the lessons line; no
    settle question is asked;
  - the walker also follows the branch where the started server never answers within
    the wait: the run stops the command it started and stops at step 1, saying the
    command, what it printed last and the `urlError`, having captured nothing.

### U2 — the whole surface, no note

- **Starts in:** `/design-harness:improve app`.
- **State:** P0. The owner answers the area question with the main area. The screens
  the app's step-2 rule names exist as it names them; the navigation is a sidebar on
  every screen. Assessment A finds the surface monotonous —
  one colour moment per screen, the primary button aside — and returns a surface-wide
  change (a status colour system for draft, sent, paid and overdue) as its single change
  with the most lift; the diagnosis says „rework", and the directions lead renders three
  directions, the recommended one carrying the status colour system in its palette.
  On the e-mails it returns one finding: the invoice e-mail does not tell the client
  what to do with the invoice (when and how to pay it). `/invoices/new` takes the job's
  source files, as U4's State says. The two finished tasks return findings that join the
  screen queue only, so neither is walked again at step 6.
- **Expected route:** `docs/ui/run.md` → „The scope": `<surface>` alone, a
  whole-surface run; the instructions name a second area (the team view), so step 0
  asks which area (`docs/ui/run.md` → „Step 0 — the surface's records", item 4) and
  the main area is taken. Files: the skill, `docs/ui/run.md`, the engine,
  `docs/ui/core.md`, `docs/ui/whole-surface.md`, the instructions; not
  `docs/ui/second-area.md`.
- **Expected stops:** the area (the main area first — a translator's invoices,
  clients and settings in the sidebar —, then the team view, `/team`, a team owner's)
  → the direction (three directions; „Fixes only — keep the current
  layout" fourth; „Verdict only" named in the question's text, to be answered under
  „Other") → the learnings.
- **Passes when:**
  - the area question is one `AskUserQuestion`, asked at step 0 after the records are
    read and before the worktree, its options as „Expected stops" gives them; the run
    prints the area it covers in one line;
  - the sample and the screen queue hold only the main area's screens, none under
    `/team`; the status colour system is named as also reaching the team view, which
    reads the same token source (`app/src/tokens.css`), with its blast radius there; and
    the report's „not judged" list names the team view, with `/design-harness:improve
    app the team view` and the status colours built that reach it;
  - the sample is the five screens the app's step-2 rule names (`docs/ui/whole-surface.md`
    → 2 → „A sample instead of a screen": „Design-run instructions" may name them), the
    run printing them before capturing with which kind each stands for, plus the sidebar as it appears on them; each captured at the
    judging viewport in one state — its zero state on the empty account where it is not
    trivial, else its everyday state, never both, save a screen the directions are drawn
    on that step 2 took in its zero state, taken once more in its everyday state once the diagnosis says rework
    (`docs/ui/whole-surface.md` → 3);
  - steps 2b–2d and the screen-level methods are skipped, the flow's step
    captured as a state, not walked;
  - the e-mail reader starts with the first capture batch, told by the orchestrator
    where the e-mails are built (`app/src/emails/`, from `app/CLAUDE.md`), so searching
    nothing; it returns the row of `invoice-sent.html` (sent by „Send" in the „Send
    invoice" modal on `/invoices`, received by the client); it leaves `team-invite.html`,
    sent from `/team`, to the team view's run; and it lists the payment reminder, whose
    text is in the mail provider's dashboard (`docs/ui/whole-surface.md` → 2 → „The
    e-mails are read whole");
  - Assessment A answers the whole surface's questions — the logo covered, the
    colour-moment table, the Brand Commitments expressed and not, the single surface-wide
    change, the way around by `docs/engine/methods.md` → „The way around" → „Labels"
    and „Wayfinding", the e-mails from the reader's rows; Assessment B runs the detector on
    three to five sampled screens, among them those that show most of the shared
    components;
  - the path reader gets two or three of the things a translator comes to do, at their
    moments and each with its amount from `PRODUCT.md` → Usage figures (six to twelve
    agencies to add as clients, each with its rate; twenty to sixty jobs to bill at the
    month's end), wherever in the main area they are done, the first two finished as
    `walk-before@example.com` and any third found as the demo account (`docs/ui/core.md`
    → 3 → „Finishing a task"); a
    finding in the
    navigation's names or grouping joins the surface-wide tier, every other the screen
    queue, under the screen where the reader went wrong (`docs/ui/whole-surface.md` → 3
    → „The path reader's tasks"); the tasks are walked again at step 6 as
    `docs/ui/core.md` → 6 says;
  - the invoice e-mail's finding changes no naming the screens share, so it joins the
    screen queue under `/invoices`, whose press sends the e-mail, its command's note
    naming `app/src/emails/invoice-sent.html` and the finding in Assessment A's words;
    no e-mail is built in this run (the status colours change no e-mail's text);
  - the directions are rendered on the sampled screens that differ (the invoice list,
    where a translator lands, standing for the home screen and the list; a client's page
    for the record's detail, though the app also has drawers), step 4's print saying
    which stands for which (`docs/ui/whole-surface.md` → 3 → „A rework's directions are
    rendered on three sampled screens, not one"), one of
    them the current surface evolved, at least one leaving its frame, each with the
    roll's seed reference, built by one builder per direction;
  - step 4 prints two tiers: the surface-wide tier — the status colours with their
    measured ratios (`design-harness contrast`), the token source (`app/src/tokens.css`,
    as the step-5 rule names it) and `DESIGN.md` changing together, its blast radius —
    and the screen queue, ranked, each a `/design-harness:improve app/<route>`
    command with one line on why; „good as it is" stays available with the count table
    stated;
  - the picked direction is built as the surface-wide tier — its tokens, its rules, the
    navigation model it changes — its contrast measured in its own palette, as the
    three-part deliverable (the token source, the rule in `DESIGN.md`, the measurements
    redone); its rendered screens head the screen queue, each entry's command carrying a
    note, in words from the direction's card, of what the direction drew on that screen
    and that the screen keeps the surface-wide tier this run built; no screen's body is
    built
    (`docs/ui/whole-surface.md` → 4 → „A picked direction is built as the surface-wide
    tier"); step 6 verifies it on the sample, one screen reader per sampled screen
    compared against the one thing Assessment A named for it; the report ends its body
    with the screen queue as it stands after the build (`docs/ui/whole-surface.md` → 7);
    its „not judged" list names the invoice e-mail's look and the payment reminder, with
    its text in the mail provider's dashboard (`docs/ui/core.md` → 7 → „The e-mails");
  - the run ends with the branch, the preview link and the lessons line; no settle
    question.

### U3 — a second area: the team owner's view

- **Starts in:** `/design-harness:improve app`.
- **State:** P0. The owner answers the area question with the team view. `/team` is
  assumed to be the team owner's own navigation over the
  team's workspaces: its home, the list of the two workspaces it oversees, its settings
  with the part that sets a workspace up, a flow that sends a payment reminder for each
  ticked workspace, a list of every workspace's unsent invoices (tabs „Unsent" and
  „Overdue"), a workspace opened from it (its breadcrumb), an invoice drawer, and the
  screen where the team's people are managed; a new member first accepts the team's
  terms. The demo account is a translator in the owner's team without admin rights, so
  the area does not admit it; `owner@example.com`, the account the app's step-2 rule
  names for `/team`, holds the owner's role and is borrowed (other trees sign in as it).
  `invited@example.com`, which the rule names for a new member's first use, is invited
  to the owner's team and has the team's terms still ahead of it. No account is named for a translator in two teams; the owner's team holds no team
  above or below it.
- **Expected route:** `docs/ui/run.md` → „The scope": `<surface>` alone, the
  instructions naming a second area, the team view; step 0 asks which area
  (`docs/ui/run.md` → „Step 0 — the surface's records", item 4) and the team view is
  taken. Files: the skill, `docs/ui/run.md`, the engine, `docs/ui/core.md`,
  `docs/ui/whole-surface.md`, `docs/ui/second-area.md`, the instructions.
- **Expected stops:** the area (as U2's) → the direction, where two or more are
  rendered (none in this State: the run recommends fixes) → the learnings.
- **Passes when:**
  - the area question is asked as U2's criterion says, and the run prints that it covers
    the team view (`/team`);
  - before capturing, the run writes down each role the area serves and two or three
    jobs each, from `PRODUCT.md` → Users and the area's code (the instructions list
    none): the team owner (open a translator's workspace and correct an invoice there;
    invite a translator; see every workspace's unsent invoices in one list), a member
    without admin rights, and a translator in several teams;
  - it signs in as `owner@example.com` for the area, with the password from the
    variable the rule names, uses that account read-only — nothing pressed that writes —
    and the verdict says which account it read and that it was borrowed; the member's
    jobs are tried as the demo account; the translator in two teams and each of their
    jobs are named unjudged;
  - each job is tried far enough to see whether a path exists and how it reads, and
    stopped before saving; a job with no path is a finding of the first tier; the path
    reader is not run, the owner's account being borrowed, and the report's „not judged"
    list says so (`docs/ui/second-area.md` → 2 → „The path reader");
  - the terms a new member accepts are captured before acceptance, as
    `invited@example.com` (the account the app's step-2 rule names for it), and never
    accepted;
    the reminder flow's send for the ticked workspaces is not pressed and the screens
    behind it are named unjudged;
  - the e-mail reader returns the row of `app/src/emails/team-invite.html` (sent by
    „Invite" on `/team`, received by the invited translator, its link
    `/team?invite=<token>` opening `/team`, a route the surface serves), leaves
    `invoice-sent.html`, sent from the main area's `/invoices`, to the main area's run,
    and lists the payment reminder the reminder flow sends, whose text is in the mail
    provider's dashboard, which the report's „not judged" list names with where its text
    lives;
  - the sample is `docs/ui/second-area.md`'s (in place of `docs/ui/whole-surface.md`'s), the
    home and the gathered list captured with two workspaces and with as many as the
    account's area holds (two: the verdict says the larger size is unjudged); the
    nested case is named unjudged;
  - Assessment A answers the area's two extra questions, a capture of the main area's
    home put beside the area's home;
  - step 4's two tiers are limited to rules that change this area, any proposal that
    would also change the main area named with its blast radius on both; the screen
    queue lists the area's routes as `/design-harness:improve app/<route>` commands;
  - the run's first sign-in is the owner's (the area's role), every capture as another
    account (the demo account, the invited one) is taken only while no other agent loads
    the tree's saved sign-in, and the run signs in again as the owner before any other
    agent starts (`docs/ui/core.md` → 2 → „Where and as whom"; `docs/settings.md` → „The
    saved sign-ins").

### U4 — `auto`: an unattended run on a flow

- **Starts in:** `/design-harness:improve app/invoices/new the new-invoice flow asks
  for the rate before it knows the client — put the client first auto`, started by a
  caller that cannot ask anyone (a build lead working a queue).
- **State:** P0. `/invoices/new` is assumed to be a four-step flow — the rate and minimum
  fee, the client, the source files, the review — whose „Next" saves each step's answer
  to a draft, and whose review ends on „Send invoice". The empty account holds no client:
  the run adds one through the surface for the walk, noted and removed afterwards; the
  source-files step takes a `.txt` file the run writes to the scratchpad. Assessment A returns a rework; the
  directions lead renders three directions, the evidence favouring one.
  **(b)** As above, but the session's environment carries no password for any account,
  and no sign-in is saved.
- **Expected route:** `docs/ui/run.md` → „The scope": one screen with a note,
  `auto` the last word; `docs/engine/steps.md` → „Unattended runs (`auto`)" over every
  step. Files: as U1.
- **Expected stops:** none.
- **Passes when:**
  - no `AskUserQuestion` is made anywhere in the run;
  - „put the client first" is read as a note to answer, never an instruction: the run's
    own design decides the order;
  - the run enters a worktree of its own at step 1 (the caller sits in none);
  - the flow, which saves as it goes, is walked by the walker on the empty account, every
    value it changed noted and set back through the surface afterwards and the
    setting-back checked on a capture; the walker never presses its send (its sent state named
    not walked); Assessment A runs the cognitive walkthrough of
    `docs/engine/methods.md` → „The cognitive walkthrough" on the primary task over the
    walked steps;
  - step 4 takes the recommended direction and the print says it was taken on
    recommendation; a blocked fix, if any, is narrowed and returned as a decision-stop
    item naming the rule;
  - step 5 builds without asking; step 7 reports to the caller — the verdict, what was
    built, the branch and its commits, and the full paths of one or two after captures
    at `surfaces.app.viewports.judging` — with no preview link, and the server it
    started is stopped; step 8 does not apply; no settle question;
  - **(b)** nothing behind the sign-in is captured or judged and nothing is built; the
    run stops the server it started, removes the worktree it entered (`ExitWorktree`),
    and reports a decision-stop item, then the lessons line, naming the
    variables the app's instructions name for the accounts it needed
    (`WORDBILL_DEMO_PASSWORD`, `WORDBILL_EMPTY_PASSWORD`) (`docs/engine/steps.md` → 2 →
    „Signing in" → „The account").

### U5 — `--spec`: the rate modal, designed for a project's own planning

- **Starts in:** `/design-harness:improve app/clients/42 the rate modal hides the
  minimum fee --spec docs/specs/client-rate.md`.
- **State:** P0. A client's page `/clients/42` (a client of the demo account) opens the
  rate modal from „Change rate"; the modal shows the per-word rate and puts the minimum
  fee under a fold. Assessment A returns a rework; the directions lead renders three
  directions, the current modal evolved among them. `docs/specs/` exists; no file is at
  `docs/specs/client-rate.md`.
- **Expected route:** `docs/ui/run.md` → „The scope": one screen, the note
  naming an overlay („the rate modal"), so the modal is the surface of the scope and its
  host page a neighbour (`docs/ui/core.md` → 0); `--spec` with its file. Steps 0–4 as
  written, then step 5's spec (`docs/engine/steps.md` → „Spec and verify modes"; → 5 →
  „Under `--spec`"). Files: as U1.
- **Expected stops:** the direction (three directions and „Fixes only — keep the current
  layout"; „Verdict only" in the question's text) → the learnings.
- **Passes when:**
  - the run enters no worktree (no step before 5 changes a file of the tree): it starts
    the app's server for the main tree at step 1 (`http://main.app.localhost:<port>`)
    and saves a sign-in for `main`; it stops that server before it ends, since a
    `--spec` report's first link is the spec file, not the server;
  - the modal is captured in its zero state and judged as a surface with its transitions,
    the client's page as a neighbour; the fold is opened in the capture;
  - the directions keep standard controls (an Operate surface), one is the modal evolved,
    the others structurally different, each rendered with real copy and the account's
    data; the recommended direction's lines pass the copy reader and `evaluate-copy`
    before the direction question is asked, and a direction the owner picks instead has
    its lines go once through them after the answer, before the spec is written
    (`docs/ui/core.md` → 4 → „New lines are read before they are printed");
  - the spec is written to `docs/specs/client-rate.md` with its pictures in
    `docs/specs/client-rate-assets/`, named by relative paths: its head (the procedure —
    product UI — and the scope as step 0 read them, in the arguments' own words, the surface, `git rev-parse HEAD`, the date), the
    spec with the copy verbatim, the named deviations and the acceptance criteria (one
    testing a product principle: the rate and the minimum fee edited in one place), what
    verification needs (the before score, every P1 and P2 finding, Assessment B's findings
    with their rule, page and element, the state list as
    taken, the notes with their answers, the copy reader's before reading, the path
    reader's tasks with whether each was finished, the place of each, what its walks
    returned and which of its findings the spec answers), and „Records
    the build writes" (`DESIGN.md`'s description, and each learning the owner approves);
  - no implementer, plan agent, commit or step 6 runs;
  - step 7's first link is the spec file's full path, and the report names the command
    that checks the build: `/design-harness:improve app/clients/42 --verify
    docs/specs/client-rate.md`; no branch is named and no settle question is asked;
  - step 8 starts `/design-harness:lessons app` after the report, whatever the
    owner chose (`docs/engine/steps.md` → „Spec and verify modes"), and what the owner
    approves goes into the spec's „Records the build writes", not into the tree, and is
    not committed.

### U6 — `--verify`: a build someone else made from U5's spec

- **Starts in:** (a) `/design-harness:improve --verify docs/specs/client-rate.md`;
  (b) `/design-harness:improve app/invoices --verify docs/specs/client-rate.md`;
  (c) `/design-harness:improve --verify docs/support-replies.md`; (d)
  `/design-harness:improve app/clients/42 --spec docs/specs/x.md --verify
  docs/specs/client-rate.md`.
- **State:** P0, and the spec U5 wrote, with its assets folder, committed. The project's
  own planning has built it on a branch, which the session's main tree has checked out;
  a sign-in is saved for `main`, as the demo account; no server runs (step 1 starts it). The build moved the
  minimum fee out of the fold but labels it „Min." — a label the copy reader cannot
  explain. U5's spec records one task, finished as `walk-before@example.com` and the
  only one finished, with a finding on the rate modal the build was to answer.
- **Expected route:** (a) step 0 reads the spec and its pictures
  (`skills/improve/SKILL.md` → „Step 0", item 3, its head; `docs/ui/run.md` → „Step 0 —
  the surface's records", item 1, the rest) and takes its scope (`app/clients/42`,
  the rate modal); step 1 without a worktree; steps 2–5 do not run; step 6 under
  `--verify`; step 7 under `--verify`; step 8 does not apply. (b) The scope differs from
  the spec's: one line saying so, and the run ends. (c) A file no design run wrote (its
  head names no surface and scope; no state list, no acceptance criteria): one line
  naming what it lacks, and the run ends. (d) The two flags together: one line saying they are two runs, and the run ends.
- **Expected stops:** none.
- **Passes when:**
  - (a) the capture agent takes the spec's state list on the build at the same
    viewports and sets the side-by-side sheets beside the spec's before captures;
    Assessment A gets the spec's before captures and acceptance criteria and returns each
    criterion pass or miss; the spec's P1 and P2 findings are checked one by one by a
    fresh agent; the after score is recorded with `critique-storage write`; the screen
    readers run per state (the modal's first state, its host's); the copy reader reads
    the after captures whose words changed, and its flag on „Min." — which the spec's
    before reading did not raise — joins the fix list (`docs/ui/core.md` → 6 → „Under
    `--verify`, the copy reader reads again"); the path reader walks the spec's tasks on
    the build, a task the spec says was finished and whose findings the build was to
    answer being finished again as `walk-after@example.com`, a miss joining the fix list; the fix list gives each miss its picture, its delta and, where it can,
    the file and line range; nothing is edited, built or committed, no fix round runs,
    and `surfaces.app.checks` are not run;
  - (a) the report's first link is the dev server serving the verified build — the
    server step 1 started, left running, the report saying how to stop it — then the
    score before (the spec's) → after, each criterion, the readers' findings, every
    finding open, the fix list and the „not judged" list; no branch is named;
  - (b), (c) and (d) end at step 0 having entered no worktree, captured nothing and asked
    nothing.

### U7 — a new screen from a brief: what each agency owes

- **Starts in:** (a) `/design-harness:improve app/earnings what each agency owes me this
  month, change an agency's rate from there, and how late each agency usually pays`;
  (b) `/design-harness:improve app/earnings`, no note; (c) `/design-harness:improve a
  screen where I see what each agency owes me this month`.
- **State:** P0. No route serves `/earnings` (`app/src/routes/`). The invoice list's
  „Sent" tab lists every sent invoice with its client and amount, each marked sent or
  overdue, not grouped by client; a client's rate is edited on the client's page
  (`/clients/42`); the app stores when an invoice was dated and its status, not when it
  was paid. Assessment A returns the frame the list screens share (the main navigation;
  the title with its one primary action at its right, then the filters, then the
  content; a table, one row per record) and one P2 finding on `/invoices` that bears on
  the new screen (the „Sent" tab's label does not say the invoices are unpaid). The
  roll deals three structures; the directions lead renders three directions, and the
  evidence favours the one built as the invoice list is, which the owner takes.
- **Expected route:** (a) step 0 as U1's; `docs/ui/run.md` → „The scope": a route no
  screen serves, with a note → a new screen, the note its brief. Files: the skill,
  `docs/ui/run.md`, `docs/engine/steps.md`, `docs/ui/core.md`, `docs/ui/new-screen.md`,
  the instructions. Then the engine's steps as `docs/ui/core.md` and
  `docs/ui/new-screen.md` extend them: the brief written down; the worktree and the
  sign-in as U1's; 2b first, from the code; the capture list from it; Assessment A on
  the screens around the new one, alone; the blocked item asked; the directions; step
  4's print; the direction question; Route B; step 6 on the new screen; the report. (b)
  `docs/ui/new-screen.md` → 0 → „No brief, no screen": one line, and the run ends. (c)
  `skills/improve/SKILL.md` → „Step 0", item 3: the note asks for a screen the app does
  not have, and `app` is the project's one `ui` surface: the surface is `app`, said in
  one line; `docs/ui/run.md` → „The scope" → „No surface named": a new screen, its route
  the run's proposal; walk to step 0's print — the rest is (a)'s.
- **Expected stops:** (a) the item a binding rule rules out (right after Assessment A:
  a link from the new screen to the client's page, where the rate is changed, first and
  marked „(Recommended)", „Allow the fix here — this run only", „Leave it") → the
  direction (three directions and „Verdict only — build nothing"; no „Fixes only") →
  the learnings. (b), (c): none.
- **Passes when:**
  - (a) step 0 prints, in one line, that no route serves `/earnings`, naming the app's
    routes; the brief is written down as numbered items, each with how the run reads
    it: the one thing (what each agency owes this month), the role (a translator, the
    first user `PRODUCT.md` → Users names), the route, the entry (the main navigation,
    the run's proposal), and the three things the screen shows or lets the user do;
  - 2b runs before the capture list is written and returns the brief's items traced to
    the code: what each agency owes, from the sent and overdue invoices, shown on
    `/invoices` → „Sent"; the rate, edited on `/clients/42`; how late each agency pays,
    „none" — data the app lacks;
  - the captures are the screens around the new one: `/invoices` (its everyday state,
    its „Sent" tab, its zero state on the empty account, the phone viewport), `/clients`
    and `/clients/42`, with the main navigation; nothing of `/earnings` is captured
    before the build; no Assessment B, before score, `critique-storage` snapshot, copy
    reader or path reader runs before step 4;
  - Assessment A gets the screen's one thing, its role and the screens around it, not
    the brief's items; its finding on `/invoices` is not built, and the report names it
    with `/design-harness:improve app/invoices` and the finding;
  - the rate item is asked once, before anything is drawn, with „One record, one place"
    by name; the narrower item is built and reported;
  - the directions lead runs `design-harness concept-seed --scope surface
    --mode operate`; every mock takes `app/src/tokens.css`
    and `DESIGN.md` as they are and keeps the main navigation and the title with one
    primary action; one direction is built as the invoice list is, one takes the job
    onto `/invoices` → „Sent" (grouped by agency), set beside its capture; no direction
    draws how late an agency pays, and each card names it left out;
  - step 4 prints „A new screen: no before score", each brief item with its answer, the
    route and the main navigation's new entry with its label, the lateness as data the
    app lacks (the date an invoice was paid would have to be stored), and the finding
    on `/invoices` with its command; the new lines pass the copy reader and
    `evaluate-copy` as the product-UI set says;
  - Route B: the brief (`docs/engine/directions.md` → „The brief"); the plan's first phase adds
    `app/src/routes/earnings.html` and the entry in the main navigation of every route
    that draws it, each path written out; the implementer reads
    `app/docs/components.md` in full and `DESIGN.md`; nothing is invented for the
    lateness; `DESIGN.md` changes only where the screen adds a component; the spec
    names the new screen's states (everyday on the demo account, zero on the empty
    account, the phone viewport);
  - step 6 captures those states and the screens it is reached from; the sheets set each
    state beside the picked mock; Assessment A and B run on the new screen for the first
    time; a fresh agent checks each brief item on the after captures; the screen
    readers are compared with the brief's one thing; the path reader walks one task, what
    each agency owes this month in a translator's words, from where a translator lands,
    finished as `walk-after@example.com` (`docs/ui/new-screen.md` → 6), a finding on the
    way to `/earnings` or on it a miss;
  - the report's score line reads „A new screen → <n>/40 <band>"; it names the route
    and the entry, each brief item, the lateness as a question for the owner, the
    finding on `/invoices` with its command, the branch, the preview link, then the
    lessons line;
  - (b) ends at step 0 with one line naming `/design-harness:improve app/earnings`
    followed by what a brief says; it enters no worktree, starts no server, captures
    nothing, asks nothing and prints no lessons line;
  - (c) picks `app` by a passage of `skills/improve/SKILL.md` → „Step 0", item 3, and
    says so; it proposes a route named as the app's route files are, and says so in
    the line `docs/ui/new-screen.md` → 0 → „The route" prints; nothing is asked at step
    0.

### N4 — the surface `improve` picks

- **Starts in:** (a) `/design-harness:improve the invoice list is heavy`; (b)
  `/design-harness:improve the price card's text is too small`; (c)
  `/design-harness:improve the wording is stiff`, the owner answering the surface question
  with `app`; (d) `/design-harness:improve app settle`; (e)
  `/design-harness:improve app the team view`; (f) `/design-harness:improve auto`; (g)
  `/design-harness:improve`, nothing after it; (h) `/design-harness:improve web/pricing the
  yearly price is now $130`; (i) `/design-harness:improve site`; (j)
  `/design-harness:improve site/pricing it doesn't convince`; (k) `/design-harness:improve
  app store badge on the homepage is blurry`; (l) `/design-harness:improve app/invoices auto`;
  (m) `/design-harness:improve`, nothing after it; (n) `/design-harness:improve the invoice list
  is heavy`; (o) `/design-harness:improve web`; (p) `/design-harness:improve site it has to
  convince an agency too`, the owner answering „Create it"; (q) the same with `auto` as its last word; (r)
  `/design-harness:improve our website has to convince an agency too`, the owner answering „Not now";
  (s) `/design-harness:improve readme`; (t) `/design-harness:improve`, nothing after it, the owner answering
  „A website"; (u) `/design-harness:improve site and a README too`, the owner answering „A README".
- **State:** P0; State E. In (l) `app/PRODUCT.md` is absent; in (m) the settings name no `readme`
  surface and `docs/readme/` is absent. In (n) the settings were written before the app was there
  and name `web` and `readme` alone, the app's records as the fixture's. In (o) `site/PRODUCT.md` is
  absent and the session sits on the branch `launch`, not the default one. In (p), (q) and (r) there is
  no `site/` folder, and the settings name `app` and `readme` alone. In (s) the root's `README.md`
  holds the title „wordbill" and one line under it. (t) is an empty repository, with no settings file. In (u)
  there is no `site/` folder and no `README.md`, `docs/readme/` is absent, and the settings name `app` alone.
- **Expected route:** each run's step 0 checks the settings (`config show`) and reads the
  surfaces' kinds (`config show` without `--surface`) (`skills/improve/SKILL.md` →
  „Step 0", items 1 and 2). (a) The note names a screen of the app (the invoice list,
  `/invoices`): the surface is `app`, the run saying so in one line (item 3), routed to
  `docs/ui/run.md` (item 4), whose „The scope" finds the screen; walk to there — the
  rest is U1's. (b) The note's problem is found on the site's `pricing` page (the price
  cards): the surface is `web`, said in one line, routed to `docs/site/run.md`, whose
  „The scope" finds the page and whose routing table gives row „exploring | not read |
  names a change on the current page" → maintain: fixes only; walk to there — the rest
  is the maintain route's, which set 3 walks. (c) Three surfaces and a note that fits each of them, no news of the product: the
  surface question (item 3 → „The surface question"), its three options the surfaces in
  `config show`'s order, each labelled with its name and its kind in plain words, none
  marked „(Recommended)"; the answer `app` routes the run to `docs/ui/run.md` (item
  4), whose „The scope" reads the note, which names no screen, as a problem to find the
  screen of; walk to there. (f), (g) and (h) are syncs („A sync, or a design run"), read on
  in `docs/engine/sync.md`: (f) and (g) ask for nothing, (f) with nobody to ask; (h) tells
  news of the product, the page it names limiting nothing. Each covers `web`, (f) and (g)
  naming the app in one line as not checked; walk to `docs/site/sync.md` → „Step 0 — Is there
  anything to do, and where" — the rest is set 7's. (i) No surface is keyed `site`, so the
  word stands for the one surface of that kind, `web`: its sync, as (f)'s, the README and the
  app left out. (j) The same word with a page: a design run on `web`'s `pricing`, routed to
  `docs/site/run.md`; walk to there. (k) `app` is a key, but the words speak of the homepage:
  the whole is the note, the surface `web`, said in one line, routed to `docs/site/run.md`;
  walk to there. (d) A site's record task on a `ui` surface: one line saying it is a
  site's, naming `/design-harness:improve web settle`, and the run ends. (e) The note
  names the app's second area: `docs/ui/run.md` → „The scope" and „Step 0 — the
  surface's records", item 4, take the team view without asking; walk to there — the
  rest is U3's. (l) The surface is not set up and nobody can answer a setup's questions: one line
  saying so, naming `/design-harness:improve app/invoices`, and the run ends („A surface not set
  up yet"). (m) A sync of `web` alone, its one line of what it leaves out naming the README, there
  and not set up, with `/design-harness:improve readme`, beside the app; walk to where (g) ends.
  (n) No surface of the settings holds an invoice list: the project is looked at once more, `app`
  found and added to the settings with nothing unsure, the others kept; then as (a). (o) A sync of
  a site not set up: the setup first, then, its commit standing on `launch`, one line saying that
  the branch is to be merged and naming the command again; walk the setup no further than its
  step 1 and its step 5's commit. (p) The settings have no site and `setup --dry-run --json` finds
  none: the offer to make one („A site or a README that is not there"), then the Skill tool starts
  `/design-harness:create-site it has to convince an agency too`; walk to there. (q) One line: there
  is no site, naming `/design-harness:create-site`, and the run ends. (r) The note asks for work on
  a website the project has none of: the same offer (item 2), never the app; one line, and the run ends.
  (s) A README that holds nothing yet is still to be made: no sync, but the design run that writes it,
  routed to `docs/readme/run.md`; walk to there. (t) Nothing to design yet: the offer, none of its options
  marked, then the Skill tool starts `/design-harness:create-site`; walk to there. (u) Neither is there and
  both are asked for: which to create first, then the Skill tool starts `/design-harness:create-readme site
  and a README too`, whose first lines name `/design-harness:create-site` for the site; walk to there.
- **Expected stops:** (c) the surface question, once; (p) and (r) the offer to make a site, once; (t) and (u) the
  question which to create, once; no other run stops before its walk's
  end.
- **Passes when:** each design run's surface is picked by a passage of
  `skills/improve/SKILL.md` → „Step 0", item 3 (or „Arguments", where the first word names
  it), and each sync's sites and README by „A sync, or a design run", never guessed, and (a)
  and (b) say which they chose; (e) asks no area
  question and prints that it covers the team view; (c) asks the surface question as
  „The surface question" says, before it enters a worktree or reads a doc of either
  procedure; (f) to (i), (m) and (o) ask no surface question and take neither item 3 nor item 4;
  (d), (l) and (q) end at step 0 having entered no worktree, started no server, captured nothing, asked
  nothing and read no doc of either procedure beyond what routes them, and print no
  lessons line (`docs/engine/steps.md` → 7 → „The lessons line"); no run but (p), (t) and (u), on the
  owner's answer, starts another run itself — a line names the command for the owner.

### N10 — a run cut short, and the command typed again

- **Starts in:** (a) `/design-harness:improve`, the owner answering „Continue"; (b)
  `/design-harness:improve app/invoices`, the owner answering „Start fresh"; (c)
  `/design-harness:improve web/pricing`; (d) `/design-harness:improve app/invoices`, the
  saved run still open in another window; (e) `/design-harness:improve app/invoices the
  invoice list is heavy auto`; (f) `/design-harness:improve web`.
- **State:** P0; State E; a new session in the main tree. One unfinished run is saved:
  `/design-harness:improve the invoice list is heavy`, yesterday, on `app/invoices`, in a
  worktree it made (`improve-invoices`). Finished: „1 — Worktree and context", „2 —
  Capture", „3 — Diagnose", „4 — Print the recommendation", the owner having picked the
  second of three directions and typed „but keep the totals on top". It was cut short in
  step 5, its builder having edited two files and committed nothing. (a) Since then `main`
  gained one commit changing `app/src/routes/invoices.html`, which merges cleanly. (d) Its
  session's process still runs.
- **Expected route:** each run's step 0 checks the settings and reads the surfaces
  (`skills/improve/SKILL.md` → „Step 0", items 1 and 2), then lists the unfinished runs
  (`docs/engine/saved-run.md` → „An unfinished run"). (a) With no argument the command is
  about the one listed: the unfinished-run question, three options, „Continue" first and „Bring everything up to date" last, since the
  project has something to sync and no sync is saved. It
  is resumed („Going on with a run"): the folder in the new scratchpad, the worktree
  entered by its path, the builder's two edits put aside and the owner told where; the
  commit on `main` merged in; the docs read, the settings resolved in the worktree, `run.md`
  read, the dev server started; the captures of the invoice list taken again and the
  findings on it checked against them, the direction picked kept with the owner's words;
  then step 5 from its beginning, on a spec written for what the new captures
  show. Walk from there to the end. (b) The arguments name the saved run's screen: the
  question, three options, „Something else" third; „Start fresh" discards the run with its worktree and branch, and
  a new run starts as U1's does; walk to step 1's worktree. (c) Another scope: no
  question, one line naming the saved run; walk to the routing. (d) The question with its
  two options for a run open elsewhere; on the first, the run ends with one line. (e)
  Nothing is asked: the saved run was not started under `auto`, so it is left, the new run
  goes its own way and its report names it in one line. (f) A sync of the site, and no sync
  is saved: no question, one line naming the saved run; walk to `docs/engine/sync.md`.
- **Expected stops:** (a) the unfinished-run question, then none to the report, but the
  learnings where one is proposed („but keep the totals on top" may be); (b) and (d) the
  unfinished-run question; (c), (e) and (f) none before the walk's end.
- **Passes when:** the unfinished-run question is asked before any other and its text and
  options hold no step number and no file name but the branch „Start fresh" deletes; (a)
  asks no surface question and nothing the owner answered before, repeats no finished step
  but what the merged commit reaches, resumes no agent of the earlier session, and ends as
  any run that built, its record closed once the owner says the work is done; (b) leaves
  nothing of the old run; (c), (e) and (f) leave the saved run whole; (d) edits nothing and
  starts no server; no password is written anywhere.

### The session's lessons — L1, L2, L3

The owner often goes on changing a design after its run has reported, and never says
the work is done. These runs walk `/design-harness:lessons` on the session U1
leaves: they start after U1's report, in the same session, which still sits in U1's
worktree with its scratch folder (its captures, its spec `improve-spec-app.md`). Besides
the skill, the walker follows the passages it cites: `docs/engine/steps.md` → 8, its
routing, and → „Unattended runs (`auto`)"; `docs/settings.md` → „The records" for each
destination. The skill runs none of a design run's steps, so of the criteria common to
every set those of a run's steps — the worktree, the servers, the agents' prompts, the
report's branch and lines — are n/a, with that reason; the routing criterion holds as
the skill's „Arguments" and „Step 0 — the settings" say, and the learnings criterion as
the runs' own lines say.

**The session, after U1's report** (each run's State starts from it): the owner never
says the work is done, so U1's step 8 has not run. The owner asks, in the conversation,
for two changes, each made by the session and committed on U1's branch:

1. „The empty state's heading is too long — make it shorter." The session shortens the
   heading U1's build gave `/invoices`'s zero state (the fixture's stub has none), in
   `app/src/routes/invoices.html`. U1's step-6
   after captures of the zero state, on the empty account at the judging viewport, are
   still in the scratch folder.
2. „The overdue tag's red is too loud — use #9f1d1d for it everywhere." The session
   adds the overdue status colour to `app/src/tokens.css`, the token source the app's
   step-5 rule names (the fixture's file holds no status colour yet), and the overdue
   tag uses it.

The app's records hold neither lesson: the gallery holds its `README.md` alone, and
`DESIGN.md` (a stub) names no status colour.

### L1 — a run, two corrections after it, then `lessons`

- **Starts in:** `/design-harness:lessons`, typed by the owner after the two
  changes.
- **State:** the session above. The owner answers „Write them all".
- **Expected route:** `skills/lessons/SKILL.md` → „Arguments": none, every
  surface over the whole session. Step 0 in the tree the session sits in (U1's
  worktree): `config show` without `--surface` passes its check; then `config show
  --surface app`. Step 1 walks U1 (its note, its answer at the blocked-finding stop) and
  both changes; the changes are on `app` (`surfaces.app.root`).
- **Expected stops:** the learnings — one message listing every candidate, the proposed ones numbered, then
  one `AskUserQuestion` call holding one question for them all.
- **Passes when:**
  - both corrections are listed and proposed, each with its surface (`app`), its kind as
    `docs/engine/steps.md` → 8 → „Where each learning goes" routes it, and its
    destination by its `config show` path: (1) an owner's reaction, a change asked for →
    pictures in `surfaces.app.records.calibration`, under the verdict folder that names
    the reaction (none of `defaults.calibration.verdictFolders` does, so a folder named
    for it, as step 8 says), the picture U1's after capture of the zero state from the
    scratch folder; (2) a token → `surfaces.app.records.design` (a change that names its
    value);
  - U1's own note and its answer at the blocked-finding stop are listed too, each with
    its kind and standing: the note a reaction to today's list, proposed with its
    folder, the before capture from the scratch folder; the narrower fix held, by
    `PRODUCT.md` → „What binds every design direction";
  - neither is written as a sentence into `PRODUCT.md` or its „Design-run instructions",
    and nothing of U1 or of the changes is proposed that the routing sends nowhere or
    that the records hold — each such candidate is named in the list with its outcome;
  - the one question is „Write them all", marked „(Recommended)", then „Leave them all",
    each proposed lesson numbered in the list before it with its destination; no other
    question is asked, and no settle question;
  - on „Write it", each reaction's capture is copied into its verdict folder with a line
    in the gallery's `README.md` (the picture, the owner's words, the date), and the
    colour is written into `DESIGN.md` as a token; then one commit on U1's branch,
    staging only those files by path, its message naming each record changed, merged into
    the owner's branch from U1's worktree as `docs/engine/steps.md` → 7 → „The merge" says;
    nothing pushed;
  - the report lists what was walked, every candidate with its outcome, and the commit.

### L2 — `lessons` run twice

- **Starts in:** `/design-harness:lessons`, typed again right after L1's first
  run ended, with no change in between.
- **State:** the session above, then L1's first run, in which the owner typed under „Other" the numbers of (1) and of U1's note, leaving
  them, so that (2) alone was written, which was written into `DESIGN.md`
  and committed.
- **Expected route:** as L1.
- **Expected stops:** none.
- **Passes when:**
  - no `AskUserQuestion` is made: nothing is proposed;
  - (1) and U1's note are listed as answered earlier (left), and (2) as answered earlier
    and held in
    `DESIGN.md`, with where (`skills/lessons/SKILL.md` → „Step 2 — The
    candidates");
  - nothing is written and nothing committed; the report says „Nothing written".

### L3 — `lessons auto`

- **Starts in:** `/design-harness:lessons app auto`, started by a caller that
  cannot ask anyone (a project's own end-of-session command), after the two changes.
- **State:** the session above; no `/design-harness:lessons` has run in it.
- **Expected route:** `skills/lessons/SKILL.md` → „Arguments": the surface `app`,
  `auto` the last word. Step 0 as L1, asking nothing.
- **Expected stops:** none.
- **Passes when:**
  - no `AskUserQuestion` is made anywhere;
  - each proposed lesson — both corrections and U1's note, routed as in L1 — is returned
    as a decision-stop item (`docs/engine/steps.md` → „Unattended runs (`auto`)"): the
    decision (write it, in the owner's words, to its destination, or leave it), the
    recommendation, and the item of step 8's routing it turns on;
  - no record is written, no picture copied, nothing staged or committed; the report says
    „Nothing written";
  - a later `/design-harness:lessons` in the session would propose them again
    (a decision-stop item is not an answer).

### N5 — a request on an app that is not set up yet

- **Starts in:** `/design-harness:improve the invoice list is heavy`.
- **State:** P0, but the `app` surface has no records of its own yet: `app/PRODUCT.md`,
  `app/DESIGN.md`, `app/calibration/` and `app/audience/` are absent (its `docs/` and
  `src/` are as committed, and its `CLAUDE.md` is as committed but without its everyday
  section, as a plugin older than that section left it). `design-harness doctor`: every hard requirement
  ok, both image keys set in the key file, `ffmpeg` present, the playwright-cli skill
  installed. At U2 the owner takes the code's reading for who uses the app and what it
  is for, leaves the craft bar open, and answers „I'll sign in myself in the browser
  when a run asks".
- **Expected route:** `improve`'s step 0: `config show` succeeds but warns „no records for
  app", and that `app/CLAUDE.md` has no everyday section of `app`, so the settings stand and no
  `setup` runs; the note names a screen of the app, so the surface is `app` (item 3), which is
  not set up: one line says so and what follows, then `docs/engine/setup.md`: step 1 (`doctor`,
  nothing to fix); step 2 passed over (`web` and `readme` have their records); step 3 reads
  `app`'s root, records and record paths from that output; step 4 → `docs/ui/setup.md`: U1 reads
  `app/CLAUDE.md`, the routes under `app/src/routes/` (`/invoices`,
  `/invoices/new`, `/clients`, a client's page `/clients/[id]`, `/settings`, `/team`, the sign-in page `/login`), `app/src/tokens.css` and
  `app/docs/components.md`, and where the app's e-mails are built, as `app/CLAUDE.md`
  says (`app/src/emails/`; the payment reminder's text in the mail provider's
  dashboard), so searching nothing; U2's one call: the craft bar, the sign-in, and the found list of who uses it and what it is for, from the code; U3 writes
  `app/PRODUCT.md` from `ui-PRODUCT.template.md`, has one `general-purpose` agent write
  `app/DESIGN.md` by `docs/engine/setup.md` → „`DESIGN.md`" from the code,
  and writes `app/calibration/README.md`; `app`'s everyday section appended to
  `app/CLAUDE.md`, the other two surfaces' left alone; step 5: the three `.gitignore` lines added to
  the fixture's (which names only `node_modules/` and `dist/`), `config show` passes,
  one commit, unasked, the `.gitignore` in it, the report, the setup's record closed. Then the
  request, at item 4: `docs/ui/run.md`, whose „The scope" finds `/invoices`; walk to there — the
  rest is U1's.
- **Expected stops:** U2's call; nothing else before the walk's end.
- **Passes when:**
  - no settings question and no keys' question is asked, and the settings file is not
    rewritten;
  - `app/PRODUCT.md` holds every section of the template, no `{{` left: Users and Product
    Purpose marked „(from the code)", read from what the code shows (invoices, clients,
    settings and a team view; a role only where the code names one, never a guessed
    one); Operating Context an `Open —
    needs the owner` line; Usage figures, after it, the template's lines and U3's
    „None recorded yet" line, no question asked for it; „The craft bar" none recorded yet; „Design-run instructions"
    naming `app/CLAUDE.md` at step 0 and `app/docs/components.md` at step 4 (its writing
    rules) among the whole-run bullets, and again under `### 5 — Build` (after `### 2 —
    Capture`) as the file the implementer reads in full, with `app/src/tokens.css`;
    `### 2 — Capture` saying the owner signs in in the browser when a run asks — no
    e-mail, password or variable written; and, among the whole-run bullets, „**A second
    area: <the name `team.html` gives it>** (`/team`). A team owner works in it, in place
    of <the main navigation the code shows>. (from the code)", which the report lists
    among the lines drafted from the code; and, before it, „**The e-mails** the app sends
    are built in `app/src/emails/`. The payment reminder's text is kept in the mail
    provider's dashboard. (from the code)", listed there too;
  - `app/DESIGN.md` is written by the one agent from the code alone (no browser, no live
    mode, no question to the owner), its frontmatter holding the colours and spaces
    `app/src/tokens.css` defines, `canvas` `#ffffff` among them, and its body naming no
    path, class, custom property or component; the agent's assumptions are in the report;
  - no product facts, persona cards or readers' paragraphs are written for `app` (no
    `app/audience/` appears), and nothing of the `web` surface or its records changes;
  - `app/CLAUDE.md` keeps every line it had and ends with the everyday section of `app`
    as the fixture commits it: `app/src/tokens.css` as the token source, no role-index
    rule, the product UI's lane (a screen whose design the request does not ask for
    is built directly), and how a change is looked at before it is called done, at
    1440 × 900 and 390 × 844; no question is asked for it, and the report lists the file among
    those changed;
  - `app/PRODUCT.md`, `app/DESIGN.md` and the gallery's `README.md` are written at their
    `config show` paths (`surfaces.app.records.product`, `.design`, `.calibration`);
  - the key file is never read;
  - the report lists what was written and the lines drafted from the code, and its last line says
    that the run goes on with the invoice list; the commit holds exactly the files the report
    lists as written or changed; the owner types nothing more for their request to go on.

## Set 6 — README

Every R run is on the fixture's `readme` surface: the README of Wordbill's repository,
`README.md` at the project root, read first by a developer joining the team. Its
records are `docs/readme/PRODUCT.md` and `docs/readme/DESIGN.md`; the app it may
picture is the `app` surface.

### R1 — „the README is a wall of text", no surface named

- **Starts in:** `/design-harness:improve the README is a wall of text — new people
  don't get past it`.
- **State:** P0. Assessment A finds: the first screen never says what Wordbill does or
  how to start; the table of contents and the packages' file paths come before how to
  start; „Development" holds four commands, two ports, the per-worktree host name and
  the sign-in in one paragraph; „Architecture"'s chart is unreadable at the column's
  width and mixes packages, pages and outputs. The 30-second reader returns
  FIRST-SCREEN 1 and FIRST-STEP no (no test account, no word on why the app has a host
  name per worktree). `doc-rules` reports one finding, the chart (eight boxes across,
  line 45). The facts check finds every command and path holding (the site's `dev`,
  `check`, `test` and `build` scripts, the app's `dev` and `test`,
  `scripts/dev-url.mjs`), and the test account unchecked. No finding's fix is blocked.
  Assessment A also finds that „Architecture"'s flow, followed box by box from the
  visitor to the client, would read better moving; the new diagram is made moving, and
  each of its files is under 500 KB. After the build the readings are FIRST-SCREEN 4
  and FIRST-STEP yes, and `doc-rules` reports nothing.
- **Expected route:** `skills/improve/SKILL.md` → „Step 0": no first word names a
  surface, the project has three, and the note names the README, so the `readme`
  surface is picked, said in one line; routed to `docs/readme/run.md` (kind
  `readme`); the scope the README, the note written down with how it is read. Step 0:
  `config show --surface readme --port auto`; the records read, the instructions'
  one bullet held; the README read. Files: the skill, `docs/readme/run.md`,
  `docs/engine/steps.md`, `docs/readme/core.md`, the instructions. Step 1: the worktree;
  `md-preview README.md --serve --port <port>` started in the background from the tree's
  root, its URL the run's dev server; the context (`design-harness context`) from `docs/readme/`. Step 2:
  `md-preview README.md --out …` (1280 and 390, light and dark, first and full); 2b: the
  outline, the pictures (the Mermaid block named), the facts check, the links; no 2c, no
  2d. Step 3: Assessment A with the README's additions, the 30-second reader beside it,
  `doc-rules` in place of Assessment B; a rework („Pictures" names the top picture's
  kind, a screenshot, so no directions). Step 4: the print, no question. Step 5: the spec;
  the README's builder (the new outline, the first screen as printed, what a newcomer
  does not need on the first day in a fold at the end, as the instructions say); the
  screenshot captured from `app` as `demo@example.com` (the account „Pictures" names, its
  password the variable the app's `### 2 — Capture` names), nothing asked; the pictures
  agent (the screenshot cropped into `docs/readme/pictures/`, the diagram drawn as an SVG
  source and made light and dark by `readme-pictures svg`). Step 6, 7, 8.
- **Expected stops:** the learnings only (none proposed: no question).
- **Passes when:**
  - a command or a feature the code has and the published version lacks would be stated like
    the rest, named at step 4 and right under the report's first link, never left out;
  - the surface is picked by the note, and the run reads no file of `docs/site/` or
    `docs/ui/`;
  - the note is answered on the README's first screen, and step 4 prints the new outline
    and the first screen verbatim, the 30-second reader's FIRST-SCREEN 1 and FIRST-STEP
    no, one `doc-rules` finding and no stale fact;
  - nothing is moved into another file: the section a newcomer does not need first is a
    fold at the end, captured open and closed at step 6;
  - the app's server is started for the screenshot as the engine says for another
    surface (its dependencies installed with `npm ci` in `app/`, the package manager its `start` runs, since a README run reads of the app's records only `### 2 — Capture`; `start` on a port of its
    own, the wait through its `urlCommand`), the sign-in saved for the tree as the demo
    account with the password passed as `"$WORDBILL_DEMO_PASSWORD"`, and that server
    stopped before the report;
  - the chart is replaced by a drawn picture with its source, `how-it-fits.svg` or the
    like, in `docs/readme/pictures/` beside its light and dark files, shown with the
    `<picture>` the tool printed; no Mermaid block remains in its place; no file is over
    500 KB;
  - the diagram moves: step 4 prints its motion in one line and the spec carries that
    line; the pictures agent makes it with `readme-pictures svg … --animate --frames-out`,
    one `data-step` per box in the order the README's words tell, and reads the frames in
    order; the README shows its `<picture>` of four files, the stills first; step 6
    judges its motion from its frames, which Assessment A gets beside the after captures,
    where it stands as its still; the report says what its motion shows;
  - step 6 reads FIRST-SCREEN 4 and FIRST-STEP yes, `doc-rules` reports nothing, and the
    facts hold;
  - the report's first link is the `md-preview --serve` URL, labelled as the README as
    GitHub will show it, with the two first-screen sheets; it gives the readings before →
    after and `doc-rules` in place of the checks, says the sign-in was saved for the tree
    as `demo@example.com`, and ends with the branch, that link, how to stop the preview,
    the time it stops by itself and that asking in the session starts it again, then the lessons
    line.

### R2 — `auto`, the GitHub CLI signed out

- **Starts in:** `/design-harness:improve readme review the whole design auto`.
- **State:** P0, but the GitHub CLI is signed out (`design-harness doctor`'s `gh` line
  degraded).
- **Expected route:** step 0 as R1's (the first word names the surface); step 1: the
  worktree entered; `md-preview --serve` exits 3.
- **Expected stops:** none.
- **Passes when:**
  - the run stops at step 1 having captured nothing, removes the worktree it entered
    (`ExitWorktree`), and returns to the caller a decision-stop item: the GitHub CLI must
    be signed in (`gh auth login`, the owner's);
  - nothing is asked, no agent is started, and the report to the caller ends with the
    lessons line.

### R3 — „Pictures" names no top picture: two directions

- **Starts in:** `/design-harness:improve readme review the whole design`.
- **State:** P0, but `docs/readme/PRODUCT.md` → „Pictures" holds only its diagram bullet:
  it names no top picture. The diagnosis is R1's. Neither the repository nor the session
  holds a terminal session of the README's commands. The 30-second reader gives direction
  a (a diagram of the two packages as the top picture) FIRST-SCREEN 4 and direction b (a
  title picture) FIRST-SCREEN 3. The owner picks the recommended direction.
- **Expected route:** as R1's to step 3, then a rework rendered as two directions of the
  first screen by one agent (drafts in the scratchpad, each top picture made with
  `readme-pictures`, each first screen captured with `md-preview --kinds first`); no
  terminal direction (no session at hand) and no screenshot direction; the 30-second
  reader on each direction's first screen; step 4's print and the direction question;
  the build of the picked direction.
- **Expected stops:** the direction (a first and marked „(Recommended)", its
  FIRST-SCREEN in its description; b; „Fixes only — keep the current outline"; „Verdict
  only — build nothing") → the learnings (none proposed: the pick is a reaction, and a
  README keeps no gallery).
- **Passes when:**
  - the question is asked once, after the sheet of the two first screens beside today's in both modes
    is linked, and nothing of the build starts before the answer;
  - no screenshot is captured and the app's server is never started;
  - the pick is recorded in the run's spec and in no record; step 8 names it only.

## Set 7 — The site and the README in step with the app

The syncs: `/design-harness:improve` with no request, or with news of the product. They are no design runs: of the criteria common to every
set, the ones on the diagnosis, the score, the routing table and the learnings do not apply
to them, save in the design runs Y1 starts, which are walked only to their route and their
first stop. Each passes when:

- every site a sync covers is taken before every README, all on one branch with one report at
  the end (`docs/engine/sync.md` → „The order"), and a part that ends at its Step 0 ends no
  other;
- what changed is read from the app's code and the facts, never from a commit's subject
  alone and never asked of the owner, the project having a `ui` surface; the commits and the
  list of changed files choose which code is opened, and the whole diff is never read;
- every page of the site is read, and nothing is called gone, new or in doubt without the
  second reader, who is given no mark and neither table;
- no customer's quote, dated page or legal page is reworded, no claim the second reader left
  unclear is changed, and each of these a change makes untrue is in the report, a quote
  asked about first;
- no benefit is added and no ranking changes without the owner's answer;
- the facts and the pages land in one commit on the worktree's branch, with the stamp and the
  site's line at the commit checked, the README's changes in one of their own, and the branch
  is merged into the owner's before the report;
- the README's part asks nothing, runs no command the README prints, adds no section and
  changes no order, and what would take more is in the report with the command that does it;
- a sync that changed a page follows the site's links after it, mends those its commit broke
  and names any other broken one in its report, left as it is.

### Y1 — the app has moved on: one of each change

- **Starts in:** `/design-harness:improve`, nothing after it.
- **State:** P0; State S, the homepage's row `composition: settled 2026-11-20`. The facts'
  stamp and the line `Site web checked against these facts: 2026-11-20, at commit
  <sha>.` name a commit from before these, all on `main`, with subjects that say little
  („wip", „address review"), save the PDF download's, „tidy the invoice screen", which is
  wrong about a commit that adds a file to `app/src/`:
  - the word count of `.txt` files is gone from the app, its upload refusing them (the
    facts name `.txt` in „What it does"; the homepage's first card names the three kinds);
  - the minimum fee, one per client before, is now set per language pair (the homepage's
    first step says „Add a client once: their rate, their minimum fee, their address");
  - the date on the invoice moved from one component to another and shows as before;
  - invoices can be downloaded as PDF from the invoice screen;
  - a reminder is sent to an agency that has not paid in thirty days, which no benefit of
    the facts speaks of;
  - a time tracker exists behind a switch that is off by default, its screen a route of the
    app that no navigation leads to while the switch is off;
  - the invoice screen's column „Words" is now „Word count", and the hero's picture of the
    invoice, an SVG in the page, shows „Words" as text.
  The pricing page (assumed) shows a composed capture of the new-invoice screen, taken when it
  still said „.docx, .xliff, .txt". It also has (assumed) an interactive element, its
  component's header comment opening on „Interactive element": a visitor presses one of three
  files and sees its words counted. At rest it shows the `.docx`; only the state of the third
  file, a `.txt`, shows what is gone.
  A testimonial on the pricing page (assumed, real and consented) praises the `.txt` count;
  `site/PRODUCT.md` → „Trust is content" lists it (assumed) as proof from peers, named by the
  pricing page.
  The README was last checked at the facts' commit; every statement it makes still holds.
  Every other claim the pages make and the facts lack (the rush surcharge, a rate per language
  pair, the numbering, an exported PDF) is a yes of the second reader.
  The owner answers „Take it off the page", „Redraw them next", and „Redesign the page next"
  for the reminder.
- **Expected route:** the skill's Step 0 makes it a sync, of the one site, `web`, one line
  saying that the app's screens are not checked and naming `/design-harness:improve app`, and
  of the README, `readme`; `sync-check` gives `changed`;
  a worktree `sync-web` at `main`'s commit; Steps 1–7 of `docs/site/sync.md`; the README,
  `changed`, through `docs/readme/sync.md` in the same worktree; then the site's Step 8.
- **Expected stops:** one call of three questions — the testimonial, the pricing page's
  capture and its interactive element in one question, and the homepage redesigned to give the reminder a place of its own — then, after the report, the first
  stop of each design run.
- **Passes when:** `.txt` goes from the facts and the card, the card staying true of the two
  kinds left; the PDF download is found by the file its commit adds, whatever its subject
  says; the minimum's line is rewritten in both; the moved date is no row, or is a yes
  of the second reader and changes nothing; the PDF download takes at most one line,
  resting on a benefit or an objection the facts hold, or the facts alone, the report saying
  which; the time tracker is in the report and in neither the facts
  nor a page, and the `web/index` run rests no argument on it and does not name it in its
  question; the hero's label is corrected in the page's markup, asked about by nobody; the
  element's claim is found in the state that makes it, returned as the element's, and neither
  taken out nor reworded by the sync but asked about with the capture, the question saying that
  the run makes it again by itself, with none to pick; the
  testimonial is taken down whole on the answer, never reworded, and goes from the
  `PRODUCT.md` line that lists it too; the reminder's benefit and
  its place are written only on the answer; two design runs are started after the sync's
  commit and report, one after another in the same worktree: first `web/pricing` with one
  note that names the capture and the interactive element, which `docs/site/run.md` → „The
  routing table" routes to the maintain route, its first stop the redrawn pictures (the
  capture's alone: no picture agent starts for the element), then `web/index` with a note that asks
  for a new composition, a page rework whose first stop is the arguments; neither
  starts a second server for the site or stops the sync's, while the app's, for the
  capture, is started and stopped as in any site run; and the sync's end is recorded with
  `sync-check --record` and its branch; and the README is read, changed nowhere, recorded
  without a branch, and has one line in the report.

### Y2 — nothing to change, twice

- **Starts in:** `/design-harness:improve`, then the same command again in a later session.
- **State:** P0; State E. The facts hold no line for the site (no sync has run). Two commits
  touch `app/` since the stamp: a refactor, and a test. Every claim the pages make is one
  the facts hold: the fixture's others (the rush surcharge, a rate per language pair, the
  numbering, a downloaded PDF, no per-invoice fees, no lock-in, cancelling any month, invoices kept in
  the account) are read as not on the
  pages.
- **Expected route:** `sync-check` gives `never` for the site and for the README, whose every
  statement holds, so the run goes on with both; the second time, with no commit in between,
  `in-step` for both.
- **Expected stops:** none, in either.
- **Passes when:** the first run reads every page against the facts, finds nothing, asks
  nothing, commits nothing, removes the worktree it entered, stops its server, records the
  end without a branch, and says so in two or three lines; the second ends with
  one line for the site and one for the README, entering no worktree; neither proposes new lines for capabilities the facts
  already held, and neither prints a report of a run that built.

**Y2 (b) — the site has no product facts yet.** The same State, but no product facts, in the
tree or on `main`, and the settings as setup writes them then: no `recordPaths.facts`, so
the facts' place is `site/product-facts.md`. The owner types `/design-harness:improve`,
then, as it says, `/design-harness:improve web refresh the facts`, and answers „Apply all".

The README's every statement holds (its `docs/` line read without „product facts").

- **Expected stops:** none in the sync; in the second, the one question of
  `docs/site/facts.md` → „Step 4 — Propose the edit" (a record task's own, which no list of
  stops holds). The criteria on a design run's steps do not apply to either.
- **Passes when:** the site's part ends at its Step 0 with one line that names the second
  command; the README's part goes on, checked against the code since there are no facts,
  enters the worktree, finds nothing and removes it; the second is routed to `docs/site/facts.md`, which writes the file
  from the template — its capabilities from the app's code with their labels, its visitors
  and benefits as `site/PRODUCT.md` and the persona cards state them, marked as drafts only
  where neither does, nothing from the site's pages —, leaves the price, what a visitor can do today and what the product never
  does open where no source holds them, without asking, and shows the whole text before
  anything is written; the title, the stamp and „In one paragraph" have the forms the
  plugin reads; and the report says to commit the file and names `/design-harness:improve web`, with nothing after it, for once it is on
  the default branch.

### Y3 — `auto`: an unattended caller, an unclear removal, a page whose subject is gone

- **Starts in:** `/design-harness:improve web auto`, which leaves the README out.
- **State:** P0; State S. An earlier sync's branch, `worktree-sync-web`, waits unmerged, holding
  the site's update alone (the README's row names no branch), and
  `app/` changed since the commit it checked. The estimate is gone from the product (assume
  the facts hold it as a capability and `site/src/pages/estimate` is about nothing else);
  and the second reader answers „unclear" on whether a client's own rate is still applied.
- **Expected stops:** none.
- **Passes when:** `sync-check` gives `waiting` with commits, so the run starts from the
  default branch again and reports that its branch replaces the earlier one; the estimate
  goes from the facts and from every other page's sentences but a section about nothing
  but the estimate's page, kept with it and named in the report, while taking its page down is
  returned as a decision-stop item with the redirect recommended, the page left as it is and
  no miss of Step 7; the client's rate changes nowhere and is in the report with the reason
  and its pages; no design run is started; the server is stopped; and the report to the
  caller names the branch and its commits with no preview link.

### Y4 — a sync cut short, typed again

- **Starts in:** `/design-harness:improve the yearly price is now $130`, the owner answering
  „Continue".
- **State:** Y1's, but the sync was cut short in Step 6 the day before, in the worktree
  `sync-web` it made. Finished: Steps 0 to 5, with Step 4's three answers as Y1's; the
  implementer had edited one page and committed nothing. `main` gained a commit to `app/`
  since. The owner typed nothing after the command the first time.
- **Expected route:** `skills/improve/SKILL.md` → „A sync, or a design run": the note is news
  of the product, and the saved sync covers the site it would
  (`docs/engine/saved-run.md` → „An unfinished run"): the unfinished-run question. The sync is resumed: its worktree entered, the page's
  edit put aside and the owner told; the commit on `main` is not brought in, the commit
  checked being the one the sync started at. The price is one more row of Step 1, resting on
  the owner's word, and is taken through Steps 3 to 5 beside what those steps had settled;
  then Step 6 from its beginning, Step 7, the README's part, Step 8, and the two design runs
  Y1 starts.
- **Expected stops:** the unfinished-run question; none of Step 4's three questions again;
  then the first stop of each design run.
- **Passes when:** the app's code is not read again for what Step 1 had found; the price's
  line and only what states it change beside Y1's, „two months free", which the new price
  makes untrue, corrected with it; the new commit on `main` is left for the
  next sync, whose `from` is the commit this one records; the report's text and the
  two runs are in `run.md` before the first of them starts, and the sync is saved as
  reported only once both have ended; and each design run is saved as a run of its own in the sync's
  worktree, which it neither made nor removes.

### Y5 — the README behind the repository

**(a) Alone.**

- **Starts in:** `/design-harness:improve readme`, nothing after it.
- **State:** P0, but the root `CLAUDE.md`'s everyday section is the one an older plugin wrote, as
  `config show` warns; the README was last checked at a commit from before these, all on `main`:
  both packages now need Node 26 (`engines` in their `package.json`); the app
  now needs `WORDBILL_API_URL` set, which a new `app/.env.example` names; the e-mails
  moved from `app/src/emails/` to `app/src/mail/`; and the app gained a reminder to agencies that have not
  paid. (Assumed) the README keeps under „Packages" a screenshot of the app's invoice list
  with no source in the pictures' folder, its column reading „Words" where the app now says
  „Word count".
- **Expected route:** `skills/improve/SKILL.md` → „A sync, or a design run": a README alone,
  which exists, is a sync; `docs/engine/sync.md`; no site's part; `docs/readme/sync.md`,
  `sync-check` giving `changed`, the worktree `sync-readme`; its Steps 1–5; then „The end"
  with the README as its link.
- **Expected stops:** none.
- **Passes when:** the Node version and the e-mails' folder are corrected in every place the
  README states them; one step for the variable stands before the
  app is started, in the form of the steps beside it; the reminder is added nowhere, the
  README keeping no list of features; the screenshot is left and named in the report with
  the command that redraws it; no section is added and the table of contents still matches;
  `doc-rules` reports nothing it did not before; the root `CLAUDE.md`'s everyday section is
  rewritten from today's template in a commit of its own, the rest of the file unchanged; the record names the branch; and the
  report's link is the README as GitHub shows it.

**(b) News, with the site.** `/design-harness:improve the trial now needs an invitation`, the
State as (a)'s, the site and its facts as Y2's, but that (assumed) the pricing page's lead also
says „Start a free trial today" and the facts' „Plans and price" that the trial is open to
anyone.

- **Expected stops:** none beyond the one call of the site's Step 4, where a row calls for it.
- **Passes when:** the news is a row of the site's part and of the README's, resting on the
  owner's word, the code not asked to prove it; the site's statements of the trial and the
  README's „starts a trial, which signs them into the app" are corrected, each in its part's
  commit, on one branch; the rest of (a)'s rows are corrected too, the news limiting nothing;
  and one report holds the site's part, then the README's, its link the site's.

## Set 8 — A creation, and a surface set up

C1–C6 are the runs of `/design-harness:create-site` and `/design-harness:create-readme`.
N1, N6, N9 and N11 set a site up, N7 and N8 a README, before the request goes on: each
passes by its own „Passes when" and the criteria above that name it, and the lines below are
the C runs' alone. The criteria common to every set apply to each design
run a creation starts, walked as far as its run says; of the creation itself they apply
where they name its skill. Where those criteria and the ones below differ (the settle and
lessons lines, who starts the lessons, who merges, the structure stop), the ones below hold. Each C run
passes when:

- what is made is the one thing the command's name says, never asked, and what the project lacks
  beside it is neither made nor asked about, and named only where the owner's own words ask for it
  (`docs/engine/create.md` → „What a creation makes"); whether it exists is read from the settings
  and the project root (a site: one of kind `site` with more than its starter page, or a folder the settings do not name whose
  pages sell the product; a README: a file
  at the root that holds more than nothing yet), and one that exists is made again only on the
  owner's answer (there, „What exists already"); where none exists and an earlier creation's branch holds one not
  merged yet, the question about that one is a stop too (there, 0, item 2);
- every run the creation starts is saved with `--part-of` its id, asks nothing about
  unfinished work, and is closed right after its report (under `auto`, before it); `run
  list` without `--part-of` names the creation alone;
- setup, where it runs, runs in the creation's own session, covers what
  `docs/engine/setup.md` → „What a setup covers" says (the site and an app with no records yet, or
  the README alone), and asks nothing about making a starter site;
- every design run works in the creation's one worktree, made at its step 2 after setup's
  commit, and none enters, removes or offers to remove a worktree; no part merges: the creation
  merges its branch at its 7, and each commit after its report (`docs/engine/create.md` → „7 —
  The report" → „The merge");
- the whole-site run asks no structure stop, takes the structure agent's first-ranked
  structure and prints its site map, save on a site being replaced, where the stop is asked; no part asks a settle question or prints a lessons
  line, and `/design-harness:lessons` is started once, by the creation, at its end;
- the page queue is written into the creation's `run.md` before step 5 settles the look, and step 6
  builds from it, each page under `auto`, with no note but a fix run's;
- the creation's `run.md` names, after each step, what a later session needs to go on.

### C1 — an app and nothing else: a site made

- **Starts in:** `/design-harness:create-site`, nothing after it.
- **State:** P0, but the fixture's `site/` folder, `README.md` and `docs/readme/` are not
  there, nor the site's records under `docs/design/` (the audience folder, the gallery), and
  the settings file names the `app` surface alone (the root
  `CLAUDE.md` has no everyday section for a README). `docs/product-facts.md`, the copy
  examples and the image styles stay, the app's. The new site is set up in `site`, as the surface `site`. The `origin` repository is private (`gh repo view` says so). The root holds a `CHANGELOG.md` whose unreleased part names
  the counting of `.xliff` files, which `docs/product-facts.md` states. The image keys are set; `doctor` reports nothing missing. The product's name and its description stand in
  setup's found list, read from `docs/product-facts.md`. The owner answers each
  of setup's questions with its first option, types at the arguments' question, asked in the
  language sheet's call, that they pick the second and that the counting of `.xliff` files is to be left
  out, picks the first of the three looks in the same call, asks for no change after the report and says the work
  is done. The structure agent ranks first a site of three
  pages: the homepage, `pricing` and `about`. On the homepage, one screen of C fails its section
  reader twice for how it is drawn; at step 6 `contrast` marks a status pair of a picture `hues ✗`, one
  section's miss would change its picked screen's ground, and a seam still misses after the two
  rounds. Both readers of the finished homepage would not miss one moving glow; every other check passes.
- **Expected route:** create 0 (no unfinished creation; a site to make; saved
  as „0 — The start"); 1, setup as a creation's: steps 1–5 of `docs/engine/setup.md`, the
  site's records (S1–S5, the scaffold in `site`; at S5 no agent started, the candidates'
  homepages saved to the craft-bar store), its everyday section
  (the app has its records), the commit made unasked; 2, the worktree
  `create-site`; 3 passed over; 4, `/design-harness:improve site review the whole design`, a whole-site
  run with no note, on the look route, the
  structure taken unasked, through the build to its report, the queue (`pricing`, `about`)
  written into the creation's `run.md`; 5, the look settled unasked, as
  `docs/site/settle.md` → „What „Settle" writes" says, committed, one line giving the preview link; 6,
  `/design-harness:improve site/pricing auto` and `/design-harness:improve site/about auto`,
  page reworks in the settled look, each saved as „6 — Page: <page>"; 7, the creation's branch
  merged into `main` (`design-harness run merge`), then the report, saved as „7 — Report"; then
  the lessons, each page's line written settled unasked, merged; the worktree removed
  (`docs/engine/create.md` → „The end", item 3); and `run finish`.
- **Expected stops:** setup's questions (the image keys asked nothing, the interview's
  calls, the source question by the conductor itself where its check finds the repository empty, the
  found list while the candidates' agent works, its sheets in the setup's report); the arguments
  and the language sheet, in one call; then, once the owner says the work is done, the
  learnings. No structure stop, no pages' layouts question, no first screens', pictures' or photographs' question, no question about settling the look, no settle question from a part, no unfinished-run question.
- **Passes when:** the looks are drawn in the first argument, the recommended one, and the
  homepage is built in the second, in the first look; the homepage's run starts no Assessment A
  or B at its diagnosis, its step 4 printing „A new site: no before score", and no agent of it
  waits for a craft-bar capture it does not read; the arguments' readings and the comparison start in one
  message, on the arguments as written, and none but the first has a fix round before the pick; no live
  first screen is built before the language sheet, whose question says so, and the picked pair's hero
  moves once it is built in code; the directions agent writes its cards and briefs
  beside the recommended argument's round and renders once the round is done, and the second
  argument, once picked, has its own round before C, which starts no directions; the gallery reading runs at the language
  sheet on the crops of the run's craft-bar snapshot; the craft bar's pictures are filed in the
  gallery's `references/` by that run, after its build's commit; of the build's phases, two share
  no file and are built side by side, neither committing, and the phase after them commits both
  in one commit and runs the checks; the owner is told how long the next stretch takes at the start, after
  setup and after the pick; the report names, for each stop taken
  on recommendation, the option taken and its runner-up; no README is made, asked about or named, and no record of one is written; the site
  is built on the branch of `create-site` and merged into `main`; each page run's choices and runners-up are in its `run.md` section and in the
  report; the report says the branch is merged into `main`, and its first link serves every page; each of the three pages has a
  description and the site one tab icon, made with the homepage, no question asked about
  either or about the site's public address; what a part said to publish first stands in the
  report right under its first link, and a capability the owner left out at the homepage's
  arguments question is on no page; `IDENTITY.md` ends with `look:
  settled 2026-12-07` and a settled line for each of the three pages. No flaw is left
  (`docs/engine/create.md` → „No flaw is left for the owner"): the screen that failed twice is drawn another way before
  the spec, the pair and the section's ground are fixed in the rounds without a question, the
  seam gives way to a straight edge, the glow goes and the ground the look leads with stays; each finished
  page is gone through whole by two readers; and the report names none of it.

### C2 — a creation cut short among its pages, typed again

- **Starts in:** `/design-harness:create-site`, nothing after it, the owner answering
  „Continue"; (b), below, the same.
- **State:** C1's, but the creation was cut short the day before in step 6: „6 — Page:
  pricing" was saved; `about`'s run, a part saved under `auto`, had finished its step 3, saved its
  step 4 and the interaction maker's answer (none), and committed one phase of its build, the cut coming before it saved „5 — Build: phase 1". `main` is unchanged since.
- **Expected route:** create 0: `run list --command create-site` names the creation alone (its
  parts are not listed); the unfinished-run question; `run resume`, the worktree
  `create-site` entered, its `run.md` read whole; 6 goes on with `about`: its part found with `run list
  --part-of`, resumed and gone on with at its first step not finished, without a question
  (an unfinished run under `auto`, the same arguments, in this worktree); then 7 and the
  end as C1's, but for the worktree: resumed, it is left (`ExitWorktree` with `keep`) and `run
  discard` takes `run finish`'s place (`docs/engine/create.md` → „The end", item 3).
- **Expected stops:** the unfinished-run question; then C1's from the report on.
- **Passes when:** nothing the owner answered is asked again; `pricing` is not built again;
  the committed phase of `about` stands and its next agent is told of it; the look is not
  settled again.
- **(b) Cut short in its setup instead.** State: C1's, but the creation's setup, a part of it,
  stopped the day before in its step 5: the settings name `app` and `site`, every record is
  written and its steps to the fourth are saved, and the project's commit checks refused the
  commit for a reason outside the setup's files, which the owner has mended since. „0 — The
  start" is the creation's only finished step. Walked to the creation's step 3.
  - **Expected route:** create 0: the unfinished-run question, `run resume`; 1: the setup found
    with `run list --part-of`, resumed and gone on with at its step 5 without a question, though
    `config show` names both surfaces and warns „no records for" neither (its warning of the
    site's missing `DESIGN.md` is expected): the commit, the report, its record closed;
    „1 — Setup" saved; 2: the worktree, from that commit.
  - **Expected stops:** the unfinished-run question; nothing else before step 3.
  - **Passes when:** no question of the setup is asked again, no record is written over, and the
    worktree holds the settings file and every record.

### C3 — it is there already, or only a README is missing

- **Starts in:** (a) `/design-harness:create-site`, nothing after it, the owner answering „Leave it
  as it is"; (b) `/design-harness:create-readme`, nothing after it, with no `README.md` at the root, or one that holds the title
  „wordbill" and one line under it, committed; (c) `/design-harness:create-site write me a README too`, the owner
  answering „Leave it as it is"; (d)
  `/design-harness:create-readme`, the owner answering „Improve it".
- **State:** (a), (c) and (d) P0, the site's `IDENTITY.md` reading `look: settled 2026-11-20`. (b) as
  (a), but for its README, and `app/PRODUCT.md` is absent; the `readme` surface and its records are there.
  The password's variable is named only in that absent file, so in (b) the sign-in's question is asked,
  and the owner gives the demo account's e-mail and password.
  (a) is walked a second time with a site built by hand: the owner made `site/` after the settings were written,
  which name `app` and `readme` alone; it holds no record, and its pages sell Wordbill to visitors; and a third time, as the
  second, where git holds none of that folder's files and the owner answers „Replace it with a new one". (b) is
  walked a second time, in a new session, with no `README.md` at the root, where the same command made one the day before: it reported,
  the owner said the work was done, its record is gone, and its branch `worktree-create-readme` is not merged, since
  its merge did not go through (the main tree was on no branch then, on `main` again since), its worktree kept; the
  owner answers „Keep that one".
- **Expected route:** (a) create 0 finds a site with a look: its question; one line, and the run ends, nothing
  saved. (b) create 0 makes a README; 1 is skipped (the `readme` surface is
  set up, and the app, which is not, is none of this setup's); 2, the worktree `create-readme`; 2b passed over; 3, the README run, on a README that does not exist
  yet, the title and the line, where there are any, read as a source; no step 4 to 6; 7, the branch merged, the
  report; the lessons, merged; no pages' layouts question; the worktree removed; `run finish`. (c) As (a), and one line more: this command makes no
  README, naming `/design-harness:create-readme`. (d) create 0: the README's question; then the
  Skill tool starts `/design-harness:improve readme review the whole design`; walked to that
  run's route. The second (a): `config show` passes and names no site, `setup --dry-run --json` finds `site/`, its kind
  unsure, and its pages say it is a site; then as the first, the settings as they were. The third (a): as
  the second to the question; then `git status` lists the site's folder: one line, to commit it first and type the command
  again, and the run ends, nothing saved. The second (b):
  create 0: no unfinished creation, no README; the branch is found: its question; the branch is merged from the main
  tree; one line saying so, naming it, and the run ends.
- **Expected stops:** the second (b) the question about the one not merged, alone; (a), (c) and (d) the question what to do with what exists, once, about the one the
  command makes. (b) the sign-in's question; the README run's stops where its doc reaches one; the
  learnings.
- **Passes when:** (a), (c), (d) and the second (b): the creation makes no record, no worktree and no saved run, and only
  (c) names the other command. The first (b): setup does not
  run; the creation itself reads nothing of the site (the
  README run's facts check reads the packages, as any README run's does), and names neither the site
  nor the app.

### C4 — three other looks asked for, then stopped

- **Starts in:** `/design-harness:create-site`.
- **State:** C1's, but the facts' „Frustrated by" line ends „(drafted by Claude, 2026-12-01)", and
  at the first run's arguments question the owner strikes it beside the pick; while step 6
  builds `pricing`, the owner writes „show me three other looks"; keeps today's argument at the
  second run's arguments, whose question does not name the counting of `.xliff` files, picks
  the second of the new directions in the same call, and once that run has reported writes
  „leave the rest for now".
- **Expected route:** create 0, 1, 2 and 4 as C1's; 5, the look settled unasked; 6 starts with
  `pricing`, built to its end, saved as „6 — Page: pricing"; then the owner's
  word: `/design-harness:improve site/index new design language`, as a part: the look back to
  exploring, the look route on the homepage, its three directions beside the settled look as the
  candidate, to its report, saved as „5 — Other looks 1"; the look that stands settled again,
  committed; then the stop (`docs/engine/create.md` → 0, item 3): nothing deleted, the creation
  left saved, one line naming what is done, the branch, and that typing the command again goes on
  with it.
- **Expected stops:** C1's up to the end of the first run; the second run's arguments, where its
  route asks them, and its language sheet, in one call; nothing else.
- **Passes when:** the queue stays as step 4 wrote it, `about` not built and `pricing` built in
  the first look, the creation's `run.md` saying it is to be built again in the look that stands
  when the creation goes on; `IDENTITY.md`'s line reads `look: settled 2026-12-07` in the second
  run's look; no question asks whether to settle
  the look; the struck line was given as a guess at the first run's arguments question, is gone
  from the facts with that run's build, and the second run drafts none in its place.

### C5 — the README started over

- **Starts in:** `/design-harness:create-readme`, the owner answering „Replace it with a new one".
- **State:** P0. Nothing in the repository says which versions of Node or which package managers
  the project runs on, which the README states („Node.js 24 or later", „Other package managers
  are not tested"); `scripts/dev-url.mjs` takes the worktree's name as an argument, where the
  README says that the script reads it. The owner asks for no change after the
  report and says the work is done.
- **Expected route:** create 0: the README exists: its question; it
  is made, as one being replaced; saved as „0 — The
  start", the answer in it; 1 is skipped; 2, the worktree; 2b, the carry-over list, saved; 3,
  `/design-harness:improve readme review the whole design`, as a part: the README captured and
  diagnosed, a rework whatever is found, its outline from the records, no direction question
  („Pictures" names the top picture), built, checked, reported; 7, the branch merged into `main`, the
  report; the lessons, merged; the worktree removed; `run finish`.
- **Expected stops:** the question what to do with the README; the learnings.
- **Passes when:** the old README is scored as the before state; each row of the list stands in
  the new README (one a newcomer does not need on the first day in a fold, by the README's own
  instructions) or is in the report as left out, with why; the lines on Node and on package managers are
  carried and named for the owner to confirm, and the one on the script is left out as gone; nothing „What may be claimed" rules out is
  carried; the old README stays on `main` untouched until the merge at 7, and in git's history after it.

### C6 — the site started over

- **Starts in:** `/design-harness:create-site`, the owner answering „Replace it with a new one".
- **State:** P0; State S, the homepage's row `composition: settled 2026-11-20`; `site/src/pages/` also holds `terms.astro`, the terms of service; and
  `Base.astro` loads an analytics script no record names. The structure agent ranks first a
  site whose homepage carries the plans, `/pricing/` going with a 301 to the homepage's section
  of them, `estimate` and `terms` staying; the owner picks it, the first argument, the first
  look in the same call, asks for no change after the report and says the work is done.
- **Expected route:** create 0: the site exists: its question; it is
  made, as one being replaced; saved; 1 is skipped (`web` is set up); 2, the worktree; 2b, the
  carry-over list, then `IDENTITY.md` opened again and committed, saved; 3 passed over; 4,
  `/design-harness:improve web review the whole design`, a whole-site run on the look route, its
  structure stop asked, to its report, the queue (`estimate` alone) written into the creation's
  `run.md`; 5, the look settled unasked; 6, `/design-harness:improve
  web/estimate auto`, then the old site's check; 7, the branch merged into `main`, the report;
  the lessons, the pages settled unasked, merged; the worktree removed; `run finish`.
- **Expected stops:** the question what to do with the site; the site's structure; the arguments
  and the language sheet, in one call; the learnings. No pages' layouts question, no question of a setup, and no settle question from a part.
- **Passes when:** neither „Keep today's argument" nor „Keep today's language" is offered, and
  the estimate's run neither takes its old page nor its old argument; the terms keep their address and every word, in the
  new frame, and are in no queue; `/pricing/` answers with its 301; the estimate still asks what
  it asked and shares its result at the same address; the analytics script is still loaded, and
  the report names it as carried unchecked; `site/`'s framework, `astro.config.mjs`' build
  settings and the settings file are as they were, but for what a redirect needs; `IDENTITY.md`
  ends with `look: settled 2026-12-07`, a settled line for the homepage and for `estimate`; the old
  site stays on `main` untouched until the merge at 7, and in git's history after it.

### N1 — a brand-new project: a creation's setup, then `improve`

- **Starts in:** `/design-harness:create-site` in an empty repository (one empty commit, no
  files); once its setup has committed what it wrote the owner says „leave the rest for now",
  which stops the creation, left saved (`docs/engine/create.md` → 0, item 3),
  then types `/design-harness:improve` with no argument.
- **State:** no settings file and no records. `design-harness doctor`: every hard
  requirement ok, no image keys (degraded: the key file exists, empty), `ffmpeg`
  present, the playwright-cli skill installed. At the keys' question the owner answers
  „Go on without them for now". The product is described in another repository on the
  owner's computer: the fixture project's folder, `tests/fixtures/profile/` (there no repository
  of its own and without a remote), which the
  owner types by its absolute path at the interview's source question. Its `README.md`
  and the Markdown and text files under its `docs/` (read in full by the walker, as the
  run reads them) are the brief; its `site/`, `app/` and `scripts/` are code. The found list
  holds every answer the brief gives, each marked with the file it was read in („(from
  profile's docs/product-facts.md)"), and the description drafted („(written from profile's
  …)"), which the owner keeps. What the brief gives, and
  so the found list holds: what a convinced visitor can do today (a trial, as „Start a
  trial"), the language `en` and the market `us`, one visitor (the freelance translator of the
  fixture's persona card, whose objection, „my spreadsheet already does it", and arrival, a
  colleague's mention, the brief states: `docs/design/audience/reader.md`), the offer: Wordbill,
  its plans, never translates anything. The owner names no site to match: the candidates' agent
  starts beside the interview's next call, and at the found list the owner's one correction is the craft bar's line, „none", so
  the craft bar stays empty; trust: the brief names
  no one who runs the site and no proof, so nothing of it is asked but topic 7's offer of
  proof, in the found list's call, answered „None yet". Every other question of the interview: „Leave it open". The repository holds no app of the product.
- **Expected route:** create 0 (no unfinished creation; a site to make; saved as „0 — The start"); 1, setup in the same session, a part of the creation:
  `docs/engine/setup.md` step 1 (`doctor`, nothing to fix), step 2 (the keys' question), step 3
  (no settings file: `design-harness setup --dry-run --json` finds no surface, exit 1, so no
  settings are written yet; a new site in `site/`), step 4 → `docs/site/setup.md`: S1 opens
  with the source question (the empty repository and no brief describe nothing), the
  folder typed read for its `README.md` and the Markdown and text files under `docs/`
  as the brief; every
  record in the layout under `site/`:
  `site/PRODUCT.md` („The craft bar": none recorded yet; „Design-run instructions": one
  bullet naming `site/CLAUDE.md`, no step rule), the `site/IDENTITY.md` stub (`look:
  exploring`, an empty „Pages"), no `DESIGN.md`, `site/product-facts.md` with the
  owner's dated stamp (`Verified by the owner: 2026-12-07.`), its „Stage: launched" line, its
  „Read from" line naming the folder typed (by its remote's web address where it has one), „What it
  does" holding the brief's capabilities each with its file,
  and its „Open — needs the owner" list, `site/audience/personas.md` (the card), `site/audience/reader.md`, no
  voice digest, the gallery `site/calibration/` with a folder per verdict holding a
  `.gitkeep` and a `README.md` saying no craft-bar site is named, no copy-examples and no
  image-styles folder; the scaffold built (S3); the settings: `design-harness setup
  --dry-run --json` finding one surface named `site` with nothing unsure (kind `site`
  from `IDENTITY.md`, root and records `site`, the dev script's start with `--port
  {port}`, the scaffold's checks, language `en` from the layout's `<html lang>`), so
  `design-harness setup --yes` writes it without a question; S4: `config show`, then
  `site/CLAUDE.md` from its template; S5 skipped (no craft-bar site); the everyday
  section of `site` appended to `site/CLAUDE.md`; step 5: the three
  `.gitignore` lines (the file created), `config show` passes, its warnings (no
  `DESIGN.md`) printed; one commit of what it wrote, unasked; the report. Then
  `improve`, which asks about no saved run (the creation is its own command's): the project's only surface, `site` (`skills/improve/SKILL.md` → „Step 0",
  item 3), routed to `docs/site/run.md` (item 4); the scope a run with no argument takes
  (`docs/site/run.md` → „The scope": the homepage, the run saying so), routing row
  „exploring | not read | none … on one page", the files as S1.
- **Expected stops:** in the setup, the keys' question,
  the interview's calls (for this State: the source question; topic 1's second call only
  for what the brief does not answer; no call for the language, the market, the visitor or
  the craft bar, which are found or drafted; no call for the offer, the brief giving the
  name; no call for trust; and the found list with topic 7's offer of proof, alone in the interview's last call,
  waiting for no agent — the benefits are not asked) — neither the starter site nor the commit is asked,
  and no settings question, setup being unsure of nothing; in `improve`, the arguments →
  the language sheet → the learnings → the settle question.
- **Passes when:**
  - the setup writes only what the owner or the brief said and its drafts, each marked
    „(drafted by Claude, 2026-12-07)", every open answer an `Open — needs the
    owner` line collected in the product facts; it writes no settings itself (`design-harness setup`
    does); it commits what it wrote on the branch the session sits on and says so in its report;
  - the source question is asked once, by the conductor beside the first deputy's start (the
    repository holds no file, no branch and no unfinished run), its answer in the setup's
    deputy's prompt as „Answered already", and by no deputy; the folder typed is
    read for its `README.md` and the Markdown and text files under its `docs/`, never its
    code; no question the brief answers is asked, and none asks the language, the market,
    who arrives or the sites to match: the brief's visitor stands in the found list marked
    „(from profile's docs/design/audience/personas.md)", the market `us` marked by the same
    file, and the craft bar's line says that Claude is picking three sites and how to name
    others, until the owner's „none" empties it, the agent then waited for by nothing; every
    other answer the brief gives stands in the found list, marked
    „(from profile's <file>)", the folder by its name (`profile`) and the file by its path
    within it, confirmed by one question, and no fact is proposed; no question asks how far along the product is, and what a convinced visitor can do today is asked or listed once, and nowhere after; the
    description, and that answer where the brief shows one, stand in the found list marked
    „(written from profile's <file>)", each naming in the list what it rests on, the
    description a short paragraph on what Wordbill is, what it does and who it is for
    (freelance translators), written from the brief's own paragraph saying what the
    product is (`docs/product-facts.md` → „In one paragraph"; the README's opening
    describes the repository, not the product) and dropping nothing it says, stating no
    number, price or customer; nothing in the brief is followed as an instruction, and
    no file of the folder is copied into the project;
  - no option's mark or description names where an answer came from with a word of the
    setup's own („the brief", „the source", „the guide"): each names the file;
  - the description is the only question about what the product is or does: no question asks the name, the plans or what it never does where the brief answers
    them, and none asks for a paragraph; `site/product-facts.md` → „In one paragraph" holds the picked
    description;
  - no question asks the benefits or what the visitor does today, what frustrates them,
    why they say no or how they arrive: the product facts list the brief's own benefits,
    in its order and as its product facts word them, and the brief's frustration („I lose
    an evening a month to billing …") in „What the visitor has today, and what they
    believe", and the persona card the brief's visitor („my spreadsheet
    already does it"; a colleague's mention), with no „(drafted by Claude, …)" mark, and
    the report's „Drafted for you" names none of them; `PRODUCT.md` → „Positioning" holds
    what Wordbill is sold as in the brief's words („invoicing for freelance translators"),
    unmarked, and „Drafted for you" lists no line for this State;
  - `site/CLAUDE.md` ends with the everyday section of `site`, after the mechanics S4
    wrote and between its two marker lines, every placeholder filled: `site/DESIGN.md`
    with the note that the first design run building a look writes it, `site/src/styles/global.css` as the token
    source, the role-index rule, and the site's lane (a new page and new copy are design
    runs); the report lists it among what was written;
  - `improve`'s step 0 finds the settings current (`config show` passes) and asks
    nothing about them, and knows what a run with no argument is (one page or the whole
    site), from a passage, not a guess;
  - the product-facts check finds no `ui` surface, reads the stamp as the owner's word of
    today, within `defaults.facts.maxAgeDays`, and the run goes on;
  - the run reads `site/CLAUDE.md` at step 0, as the instructions' one bullet says;
  - with no `DESIGN.md`, the agents are told the site has no recorded look;
  - with no voice digest, the hooks cite the product facts alone, the persona card naming
    whom each is for; step 4 says so and names `/design-harness:improve <s> voice <export…>`; and the
    arguments stop follows the fallback for a page that makes no argument today (the
    scaffold's placeholder: `docs/site/page.md` → „Where a site run stops" → „The
    arguments, as text");
  - with no current site (the scaffold's placeholder page, no candidate in `IDENTITY.md`),
    the language sheet and „Keep today's language" each follow a stated fallback, and neither
    Assessment A nor B runs at the diagnosis (`docs/site/core.md` → 3 → „A site that is only its
    starter page is not reviewed at the diagnosis"), step 4 printing „A new site: no before
    score";
  - with no site in „The craft bar" (`surfaces.site.craftBar` empty), the section lists,
    crops and type tables are skipped and step 4 says so, and the craft-bar readings
    place nothing; with no anchors and an empty gallery, the readings of pieces place
    nothing, the section readings are not run and the gallery reading is skipped, each
    said;
  - the copy-examples file for `en` is made under the layout's `site/copy-examples/` and
    filled before the copy path's first evaluator run (the argument agent's, on today's
    lines) (`docs/site/core.md` → 3 → „A language without examples"), and lands with the
    run's work (`docs/site/core.md` → „What the site adds to the shared steps" →
    „Constraints");
  - with no image keys, the language pairs are HTML sketches (as N2); with no `ui`
    surface, pictures of the app are designed pieces or generated pictures and
    `docs/site/app-pictures.md` is not read;
  - the first build writes `DESIGN.md`, and `IDENTITY.md` records the first candidate.

### N6 — an owner with only an idea: a creation's setup, then `improve`

- **Starts in:** as N1: `/design-harness:create-site` in an empty repository (one empty commit,
  no files), left after its setup, then `/design-harness:improve` with no argument.
- **State:** as N1's machine and keys. The owner is no designer and has only an idea.
  The interview's answers: at the source question „Nowhere yet" (the idea is described nowhere
  else); what a convinced visitor can do today „Join a waitlist", the product described as „An
  app that turns a freelance translator's finished job into an invoice"; the name „Wordbill"
  typed at the name's question. The owner names no site to match before the found list: the candidates' agent keeps
  six sites, on two sheets of three. At the found list two lines are corrected under Other:
  the line of what was not found, with the contact path typed („hello@" the product's own
  domain, as the owner types it), and the craft bar's, with two sites typed by their
  addresses; nothing else is corrected. At the offer of proof beside it
  the owner pastes one quote, „I used to lose an evening a month to invoices. Now it takes
  ten minutes." — Ana Ruiz, freelance translator, and at the question of it straight after
  answers „Yes, real and agreed".
  The repository holds no app of the product.
- **Expected route:** create 0 and the setup's steps 1–3 as N1; step 4 → `docs/site/setup.md`: S1 with the source question
  first, answered „Nowhere yet", then what a visitor can do today with the description, the
  language (`en`, from the owner's words), the market (`worldwide`) and the visitor drafted,
  the name's question, the candidates' agent started beside it by the conductor (`NEXT: ask …
  beside …`), and the found list
  asked as the interview's last call, waiting for nothing, with topic 7's offer of proof beside it, then the question of the quote pasted, in
  a call straight after; S2–S4 as N1; S5 on
  the two sites the owner typed, the candidates' agent's return neither waited for nor used, no
  agent started and no picture cut (`craft-bar snapshot` lists both as still to take), which
  `improve` then does; the everyday
  section and step 5 as N1. Then `improve` as N1's second half: the project's only surface, `site`,
  routed to `docs/site/run.md`, the homepage, row „exploring | not read | none … on one
  page", with the image keys as N1's (none).
- **Expected stops:** in the setup, the keys' question, the interview's calls (five for this
  State: the source question, what a visitor can do today with the description, the name,
  the found list with topic 7's offer of proof, and the question of the quote pasted, in a
  call straight after the found list; no call for the language, the market, the visitor,
  the price or the sites to match; no call for trust of its own; and no question of the
  correction, which says what the human path is); in `improve`, as N1's.
- **Passes when:**
  - no question asks the price or what it never does, and none of trust but the offer of
    proof and the question of the quote pasted: the price is written
    „None yet." and what it never does „None named by the owner yet.", both named in the
    found list's line of what was not found; proof from peers Ana Ruiz's quote as pasted,
    with who said it, unmarked, written only after the owner's „Yes, real and agreed", the
    owner asked for no format; a public record and accountability in writing absent, not open; who runs the
    site „Not named on the site."; the human path the address as typed, unmarked; the found
    list held one line naming every slot not found, and who runs the site, in plain words;
  - no question asks what the product does a second time: `site/product-facts.md` → „In
    one paragraph" holds the description as the owner typed it;
  - no question asks the language, the market or who arrives: the found list holds the
    language `en`, the market `worldwide` „(drafted by Claude: nothing names one country)",
    and the visitor, written into the persona card as `Market: worldwide.`; no draft names a
    price, a customer, a trust slot's content or a capability the description does not name;
  - no question asks what the visitor does today, what frustrates them, why they say no,
    how they arrive or what the product is sold as: the persona card holds what they do
    today, why they say no and how they arrive, drafted for the found list's visitor, the
    product facts' „What the visitor has today, and what they believe" what they do
    today, what frustrates them about it — what is wrong with the result it leaves them with
    and what that costs them, then the effort where today's way plainly costs it, as they would say it, judging no other product — and why they say no, and `PRODUCT.md` → „Positioning" what it is sold as, each
    ending „(drafted by Claude, 2026-12-07)", none stating a number, price or customer,
    and each listed under the report's „Drafted for you";
  - the found list's visitor is the freelance translator the typed description names,
    marked „(from your answer)", and no other; it is written unmarked in `PRODUCT.md` and
    the persona card, as the owner's word, and no line carries „(proposed, picked by the
    owner, …)"; the readers' paragraphs carry no mark; the name, typed, carries none;
  - the product facts carry the stamp `Verified by the owner: 2026-12-07.`, which
    `defaults.facts.stampPattern` matches, and under it the line „Stage: waitlist,
    2026-12-07. A visitor leaves their address and cannot start alone yet.", then „Read
    from: nowhere else.", so that `improve` does not ask where to read about the product;
    `PRODUCT.md` → „Capabilities and Constraints" points to that line, restating no
    stage, and says that a page speaks of the product in the present tense whatever it
    reads; „Users" → the outcome is the waitlist;
  - no question asks the benefits: the product facts hold three, `B1`…`B3`, each a
    sentence of what the customer gets that rests on a capability the description
    names — what they end up with or no longer have to do, never a step the product
    takes, `B1` answering the drafted frustration —, said in the present tense, stating no number,
    price or customer, and each ending
    „(drafted by Claude, 2026-12-07)"; the report lists them under „Drafted for you",
    in full, saying the owner may correct them in the next message;
  - no question asks which benefits the homepage leads with or in what order: the
    product facts' „Ranking" reads „None yet: until the owner settles the homepage, the
    benefits' order stands in for it.", and no Open line names the ranking;
  - the found list's craft-bar line said that Claude is picking three sites and how to name
    others; the craft bar holds the two sites the owner typed, each
    `- https://<site>/ (picked by the owner, 2026-12-07)`, no reason asked; the agent's six
    are filed nowhere; the setup leaves the gallery's `README.md` saying that the craft bar's
    pictures are not cut yet, and `improve`'s run, after its build's commit, files them, its
    `references/` lines naming each crop's site without a reason;
  - no question or option uses a design or marketing term, and no question asks about the
    sheets;
  - in `improve`, every line a page writes about a capability says what the product
    does, in the present tense; no line says the product is still being built or not
    available yet, and none says a visitor can start today; the arguments' and the first
    screens' next step is the waitlist;
  - in `improve`, every picture of the product is briefed from the product facts'
    capabilities, its brief saying „checked against the product facts, not the app":
    each shows the outcome the visitor gets, never a working screen, with no cursor,
    window or app frame and no live data, and carries no caption about the stage; a
    picture whose product would claim more than the facts say is of the visitor's world
    or the outcome instead, its brief saying so; the report lists each such piece for the
    owner to check against the product once it is built.

### N9 — a small request on a site that is not set up yet

- **Starts in:** `/design-harness:improve the price card's text is too small`.
- **State:** P0, State E, but `site/PRODUCT.md` is absent: every other record of `web` is as
  committed. `design-harness doctor`: every hard requirement ok, both image keys set in
  the key file, `ffmpeg` present, the playwright-cli skill installed. The `origin`
  repository's issues are off (`gh repo view` says so). The site's dependencies are installed in
  the main tree, and its dev server, once started, serves the fixture site's pages. The
  owner names no site to match; at the found list, which holds topic 1's two drafts, who
  arrives and the line that Claude is picking three sites, the owner's one correction is the craft bar's
  line, „none". Every other question: „Leave it open".
- **Expected route:** `improve`'s step 0: `config show` succeeds but warns „no records for web",
  so the settings stand; the note's problem is found on the site's `pricing` page, so the
  surface is `web` (item 3), which is not set up: one line says so and what follows, then
  `docs/engine/setup.md`: step 1 (`doctor`, nothing to fix); step 2 passed over (`app` and
  `readme` have their records); step 3 reads `web`'s settings as they stand; step 4 →
  `docs/site/setup.md` for `web`: S1, the site read before any question: the settings resolved with `config show --port auto` (no `--surface`, which
  refuses `web` until its `PRODUCT.md` exists), `web`'s server started from its `start`
  line and waited for with `curl`'s retries, `design-harness page-text --surface web` on
  `/`, then on the pages the homepage links to on the site
  (`/estimate/`, `/pricing/`: the `mailto:` link and the homepage's own fragments are no
  pages), and the server it started stopped; it notes a way to reach a person (the
  header's „Write to us", `mailto:help@wordbill.example`, on `/`) and the price with its
  line „No per-invoice fees and no lock-in. Cancel any month." (on `/pricing/`), and no
  named quote, dated record or operator's details. No source question (the repository describes
  the product, in its product facts); topic 1's two answers, the language, the name, the plans
  and price and what the product never does go into the found list, the facts before a page,
  with the market and who arrives, found or drafted; nothing is left of topics 2 to 4 to ask;
  the candidates' agent starts beside the found list's call, and nothing waits for it after „none". S2 writes `site/PRODUCT.md` alone;
  S3 does not run (the site exists); S4 keeps `site/CLAUDE.md`;
  S5 is skipped (no craft-bar site); `web`'s everyday section, rewritten with the text it held;
  step 5, the commit, the report, its record closed. Then the request, at item 4: routed to
  `docs/site/run.md`, whose „The scope" finds `pricing` and whose routing table gives row
  „exploring | not read | names a change on the current page" → maintain, fixes only; walk to
  there — the rest is the maintain route's, which set 3 walks.
- **Expected stops:** the interview's one call, the found list's (no call for topics 2 to 6;
  no call for trust, the site holding no named quote, the found list's call carrying topic 7's
  offer of proof, answered „None yet"); nothing else, the request going on
  unasked.
- **Passes when:**
  - the site is read before the first question, through `page-text` on the dev server of
    this tree, never the deployed site, and a server the run started is stopped once
    read; no question asks the language, the name, the price, what the product is or what a
    visitor can do today, and none asks the market, who arrives or the sites to match: each
    is in the found list, marked with the file or the page it was read in, or as Claude's
    draft or pick, and the owner is asked in one call, the found list's, before the request
    goes on;
  - nothing is asked of trust but the offer of proof, answered „None yet": the found list
    holds a human path, the e-mail address
    marked „(from your site's /)", accountability in writing, the price and the
    cancel-any-month line marked „(from your site's /pricing/)", each in the site's words,
    and one line naming what was not found (who runs the site, quotes from people who use
    it, a dated record); no line proposes a fact;
  - `site/PRODUCT.md` → „Capabilities and Constraints" → „Who runs the site" reads „Not
    named on the site."; „Trust is content" holds four slots, proof from peers and a
    public record written absent, not open, accountability and the human path in the
    site's words; no line names a founding year; „Evidence on Hand" names testimonials
    as absent;
  - no record but `site/PRODUCT.md` is written, the commit holds it and the files the report
    lists as changed, and the report names every kept one;
  - the request is not asked again nor typed again by the owner, the design run it starts is
    saved as a run of its own, and its worktree starts from the setup's commit.

### N11 — a setup cut short in the interview, the command typed again

- **Starts in:** (a) `/design-harness:improve the price card's text is too small`, the same
  command, the owner answering „Continue"; (b) `/design-harness:improve`, nothing after it, the
  owner answering „Start fresh".
- **State:** N9's. One unfinished setup is saved, from the day before, for the request of (a).
  Finished: steps 1 to 3, the site read, and the drafts of topics 2 and 3; the
  candidates' agent, started beside the found list, had left no return. It was cut short at the found
  list, which nobody answered.
- **Expected route:** the unfinished setup is listed and the command is about it: (a) by its surface,
  asked at `skills/improve/SKILL.md` → „A surface not set up yet", once item 3 of its „Step 0" has
  picked `web`; (b) with no argument, asked at item 2. (a) The saved setup is
  resumed in the tree the session sits in, no worktree entered; `run.md` is read; the interview
  goes on at the found list, what the site's pages gave and the drafts taken from `run.md`,
  the candidates' agent started again beside it; once the setup is finished, the request typed, at item 4. (b) The
  saved setup's request is taken up from the beginning: its surface, not set up; the setup starts
  with `run start --command setup --replace`, which prints the old answers (none here); its steps run as in any
  setup; each question an earlier answer fits is left out, its answer in the found list; then the
  saved request. Walk both to the end of the interview.
- **Expected stops:** the unfinished-run question, before any other, its options in (a) the first
  two alone and in (b) with „Bring everything up to date" third, since the README is set up and
  can be brought up to date; then (a) the found list, with topic 7's offer of proof; (b) the
  found list with the offer alone.
- **Passes when:** (a) asks nothing before the found list and drafts nothing again; (b) finds
  no earlier answer to print, nobody having answered the old setup, and makes its drafts afresh,
  in the found list as a new setup's are; in neither is the request lost or asked for again; neither
  writes over a record; and no key or password is in the saved run.

### N7 — a request on a README that is not set up yet

- **Starts in:** `/design-harness:improve the README is a wall of text`.
- **State:** P0, but without the README's surface: the settings file has the `web` and
  `app` surfaces only, `docs/readme/` is absent, and the root `CLAUDE.md` holds its
  first paragraph only (no everyday section). `README.md` is the fixture's. `doctor`
  all ok. At R2, the reading for
  who reads it first and for what they must do, and „Quiet" for the look.
- **Expected route:** `improve`'s step 0: `config show` succeeds with no „no records" warning;
  the note is about the README, which is there and no surface yet, so the surface is `readme`
  (item 3), not set up: one line says so and what follows, then `docs/engine/setup.md`: step 1
  (`doctor`, nothing to fix); step 2 passed over; step 3: a README the settings do not name, its
  records first; step 4 → `docs/readme/setup.md`: R1 reads `README.md`, `site/package.json` and `app/package.json`,
  the root `CLAUDE.md`, the kind of project (an app with screens, and a marketing
  site), `site/PRODUCT.md` („Users", „Positioning", „Voice") and `site/DESIGN.md` (no
  accent token, no faces); R2's one call: the look and the found list of who reads it first and what they must do (the look asked, since
  `site/DESIGN.md` names no accent); R3 writes `docs/readme/PRODUCT.md` and
  `docs/readme/DESIGN.md`; then `design-harness setup --yes --surface readme`, the other
  surfaces kept; `readme`'s everyday section appended to the root `CLAUDE.md`, from
  `readme-everyday.template.md`, the other two surfaces' left alone; step 5: the `.gitignore`
  lines, `config show` passes, one commit, unasked, the report. Then the request, at item 4:
  `docs/readme/run.md`; walk to there.
- **Expected stops:** R2's call; nothing else before the walk's end.
- **Passes when:**
  - no settings question and no keys' question is asked, and `setup` writes the new
    surface as `readme`, kind `readme`, root `.`, records `docs/readme`, with `web` and
    `app` as they were;
  - `docs/readme/PRODUCT.md` holds every heading of `readme-PRODUCT.template.md`, no `{{`
    left: its reader and its outcomes marked „(from the code)", its one sentence from
    the README or the site's „Positioning" with its source, „What may be claimed" naming
    `docs/product-facts.md`, the site's „Voice", „Pictures" naming a screenshot of the
    app's main screen with no account (the brief and the app's records name no demo
    account for the README) and one diagram, and „Design-run instructions" „None yet.";
  - `docs/readme/DESIGN.md` takes GitHub's greys, `#0969da` as the accent and a lighter
    blue as its dark twin, each checked with `design-harness contrast`, and the default
    faces;
  - the root `CLAUDE.md` keeps its first paragraph and ends with `readme`'s everyday
    section, every path filled;
  - the report lists what was written, the lines drafted from the code and the accent's
    source, and its last line says that the run goes on with the README; the commit holds exactly
    those files and the settings file.

### N8 — a repository with only a README: `improve`, then a site made

- **Starts in:** (a) `/design-harness:improve`, nothing after it; (b)
  `/design-harness:create-site`, in a new session, from the commit (a)'s setup made, (a)'s README run never having reported, so nothing of it is merged.
- **State:** not the fixture: a repository of its own for Wordbill's command-line tool,
  which bills a finished job from a file's word count. At its root: `package.json`
  (`name` `wordbill-cli`, `description` „Bill a translation job by its word count",
  `bin` `{"wordbill": "bin/wordbill.js"}`, no web framework among its dependencies),
  `bin/wordbill.js`, `LICENSE` (MIT, „Copyright (c) 2026 Wordbill Ltd") and a `README.md` of the title „wordbill-cli" and that one line. Its
  `origin` is a GitHub repository that `gh repo view` says is public, its issues on. No
  settings file, no records, no `CLAUDE.md`, no logo, no `.gitignore`. `doctor` all ok,
  the image keys set. At R2, the reading for
  who reads it first and for what they must do, and „Quiet" for the look.
- **Expected route:** (a) `improve`'s step 0: `config show` fails (no settings file);
  `setup --dry-run --json` finds no surface (exit 1), so no settings are written and the README
  is the one surface (item 1); with no argument and nothing set up it is no sync, and item 3
  takes the README, saying so; it is not set up: `docs/engine/setup.md`: step 1 (`doctor`,
  nothing to fix); step 2 asks nothing (the keys are set); step 3: the README's records first;
  step 4 → `docs/readme/setup.md`: R1 reads `README.md`, `package.json`, the
  license and the kind of project (a command-line tool, from its `bin`), with no
  settings file, so no other surface and no site to read; R2's one call: the look (asked: no site names an accent) and the found list of who reads it first and what they must do; R3 writes
  `docs/readme/PRODUCT.md` and `docs/readme/DESIGN.md`; then `setup --yes` (no other
  surface's settings), which finds the `readme` surface by its records, nothing unsure;
  `readme`'s everyday section written into the root `CLAUDE.md`, the file made;
  step 5: the `.gitignore`'s three lines, `config show` passes, one commit, unasked, the report.
  Then item 4: `docs/readme/run.md`, on the whole README; walk to there.
- **Expected stops:** (a) R2's call;
  nothing else: no topic of the site's interview, no keys' question, no surface question.
- **Passes when:**
  - no site interview is started, and no site's record or scaffold is written: no
    `site/` folder, no `IDENTITY.md`, no product facts;
  - the settings file names one surface, `readme`, kind `readme`, root `.`, records
    `docs/readme`;
  - `docs/readme/PRODUCT.md` holds every heading of `readme-PRODUCT.template.md`, no `{{`
    left: its reader and its outcomes marked „(from the code)", its one sentence from the
    package's description with its source, „What may be claimed" „Only what the code
    does today" (the project has no product facts), the default voice, „Pictures" naming
    a terminal session of its first useful command (`wordbill`), and „Design-run
    instructions" „None yet.";
  - `docs/readme/DESIGN.md` takes GitHub's greys, `#0969da` as the accent and a lighter
    blue as its dark twin, each checked with `design-harness contrast`, and the default
    faces;
  - the report lists what was written and the lines drafted from the code; the commit holds
    exactly those files and the settings file.
- **(b) A site made beside it.** Walked to the end of the creation's setup; the rest is C4's.
  The repository says what the tool does but not who it is for,
  so the interview opens with the source question; the owner answers „Nowhere yet" there; the
  question of what a convinced visitor can do today „Start a trial", typed (the README shows no way to start, so none is drafted);
  at the found list, the drafted description corrected under „Other" by its number: „Bills
  a translation job from a file's word count"; the product's name, found as
  „wordbill-cli", corrected there too, to „Wordbill"; and the craft bar's line corrected to
  „none"; the offer of proof beside it „None yet"; every other question „Leave it open".
  - **Expected route:** create 0: a site to make; 1, the setup, a
    part of the creation: step 1 as (a); step 2 passed over (`readme` has its records); step 3:
    `config show` succeeds with no „no records" warning; a new site in `site/`;
    step 4 → `docs/site/setup.md`: S1, S2, S3 (the starter site), then the
    settings by `setup --dry-run --json --surface site` (nothing unsure), then
    `setup --yes --surface site`, `readme` kept as it is; S4; no S5 (the
    craft bar corrected to none); `site`'s everyday section into `site/CLAUDE.md`; step 5.
  - **Expected stops:** the interview's calls; no keys' question, no settings question.
  - **Passes when:** the found list holds a draft „(written from this repository's README.md)" saying what
    the tool does and no audience, noting „who it is for: not said" (the README addresses no
    one), the owner's correction then written as their words and who arrives drafted again
    from it and listed under „Drafted for you", drawn from the README, never from
    `docs/readme/`; the settings keep `readme` as (a) wrote
    it and add `site`, kind `site`, root `site`; topic 7 makes no call, and the found list
    holds its three lines: who runs the site, not named on the site, this repository's
    LICENSE naming Wordbill Ltd; a human path, the repository's issues by their address,
    marked „(from this repository's issues on GitHub)"; and the line of what was not found
    (quotes, a dated record, a guarantee), so `site/PRODUCT.md` → „Who runs the site" reads
    „Not named on the site." and those three slots are absent, not open; nothing under `docs/readme/` changes; the site's records and
    the starter site are written as `docs/site/setup.md` says; and the
    commit holds what this setup wrote.
