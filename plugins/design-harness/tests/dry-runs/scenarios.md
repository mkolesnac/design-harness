# Dry runs — the procedure, walked on paper

A dry run is a run of one of the plugin's commands walked through the procedure's text
without running it: from what the owner types, step by step, each step backed by the
passage it follows, to the run's end. Walking the runs below after a change catches what it
breaks elsewhere — a run that gets stuck, a question asked twice, a hand-off nobody takes —
before a real run meets it. When they are walked, and which sets a change walks:
`docs/maintaining.md` → „Changing the procedure". Who walks them: one fresh
`design-harness:dry-run-walker` per set (`agents/dry-run-walker.md`).

Every path below is relative to the plugin root. Runs are walked against the fixture project
(`tests/fixtures/profile/`: the invented product Wordbill, its settings file and the records
of its three surfaces), with what each run's **State** names applied on paper: the walker
edits no file.

## The sets

One walker per set. It reads in full **the common reading**, the set's own reading in the
table and, for sets 2, 3 and 4, **the site reading**; of this file, all before „Set 1" and its
own set's section. No run refers to a run of another set. A set reads only what its runs
follow: where one of these docs names a passage of a doc outside the set's reading, the walker
reads that passage alone. The same lists, as paths, are `tests/dry-runs/sets.mjs`, which the
ledger hashes; a file added to a set here is added there (`tests/dry-runs/ledger.test.mjs`
fails otherwise).

| Set | Runs | Read in full, besides the common reading |
|---|---|---|
| **1 — A creation begins, stops and ends; a site set up** | C1–C6 | `skills/create-site/SKILL.md`, `skills/improve-site/SKILL.md`, `skills/lessons/SKILL.md`, `docs/engine/create.md`, `docs/engine/saved-run.md`, `docs/engine/setup.md`, `docs/site/setup.md`, `docs/ui/setup.md`, `docs/site/improve.md`, `docs/settings.md`, `setup/templates/`, `setup/scaffold/`, `tools/discard/`, `lib/defaults.mjs`; of the fixture `docs/product-facts.md`, `site/`, `app/PRODUCT.md`, `app/CLAUDE.md`, `README.md` |
| **2 — The homepage and the pages** | H1–H4 | the site reading; `skills/improve-site/SKILL.md`, `docs/engine/create.md`, `docs/engine/saved-run.md`, `docs/engine/directions.md`, `docs/engine/assessments.md`, `docs/engine/refuse.md`, `docs/site/structure.md`, `docs/site/page.md`, `docs/site/look.md`, `docs/site/persuade.md`, `docs/site/improve.md`, `docs/site/graphics.md`, `docs/site/readings.md`, `docs/site/pictures.md`, `docs/site/interactive.md`, `docs/site/app-pictures.md`, `docs/site/verification.md` |
| **3 — A site improved** | S1–S5 | the site reading; `skills/improve-site/SKILL.md`, `docs/site/improve.md`, `docs/engine/assessments.md`, `docs/engine/fixes.md`, `docs/engine/refuse.md`, `docs/engine/methods.md`, `docs/site/graphics.md`, `docs/site/readings.md`, `docs/site/pictures.md`, `docs/site/interactive.md`, `docs/site/app-pictures.md`, `docs/site/verification.md` |
| **4 — A site in step with the product** | Y1–Y4 | the site reading; `skills/improve-site/SKILL.md`, `docs/site/improve.md`, `docs/site/sync.md`, `docs/site/voice.md`, `docs/site/interactive.md`, `tools/sync-check/syncCheckLib.mjs`; of the fixture `app/PRODUCT.md` |
| **5 — An app improved, and the lessons** | U1–U5, L1 | `skills/improve-app/SKILL.md`, `skills/lessons/SKILL.md`, `docs/ui/`, `docs/engine/setup.md`, `docs/engine/assessments.md`, `docs/engine/fixes.md`, `docs/engine/refuse.md`, `docs/engine/methods.md`; of the fixture `app/`, `docs/product-facts.md`, `docs/support-replies.md`, `docs/design/copy-examples/interface/` |
| **6 — The README** | R1–R5 | `skills/create-readme/SKILL.md`, `skills/improve-readme/SKILL.md`, `docs/engine/create.md`, `docs/engine/saved-run.md`, `docs/engine/setup.md`, `docs/engine/assessments.md`, `docs/readme/`; of the fixture `README.md`, `CLAUDE.md`, `docs/readme/`, `docs/product-facts.md`, `app/PRODUCT.md` |
| **7 — A new app, and a new look for one** | A1–A5 | `skills/create-app/SKILL.md`, `docs/engine/create.md`, `docs/engine/saved-run.md`, `docs/engine/setup.md`, `docs/engine/assessments.md`, `docs/engine/refuse.md`, `docs/engine/fixes.md`, `docs/ui/create.md`, `docs/ui/new-look.md`, `docs/ui/new-look-screens.md`, `docs/ui/setup.md`, `docs/ui/core.md`, `docs/settings.md`, `setup/templates/ui-PRODUCT.template.md`, `setup/templates/everyday.template.md`, `setup/templates/everyday-ui-lane.template.md`, `setup/templates/everyday-ui-check.template.md`; of the fixture `docs/product-facts.md`, `app/PRODUCT.md`, `site/DESIGN.md` |

**The common reading**, every set's:

- `docs/engine/conduct.md` and `docs/engine/deputy.md`: who conducts a command, and the deputy
  that does each of its jobs;
- `docs/engine/steps.md`: the steps of a design run;
- `docs/engine/improve.md`: how an improve run starts and what it may ask;
- `tests/fixtures/profile/design-harness.json`: the fixture's settings.

**The site reading**, for sets 2, 3 and 4:

- `docs/site/core.md`, `docs/site/copy.md`, `docs/site/records.md`, `docs/site/facts.md`;
- of the fixture `site/`, `docs/product-facts.md`, `docs/support-replies.md` and `docs/design/`, and
  the pages it serves: `tests/fixtures/site/index.html`, `tests/fixtures/site/pricing/index.html`,
  `tests/fixtures/site/estimate/`, `tests/fixtures/site/styles.css`;
- the two screens of the app its instructions name: `app/src/routes/invoices.html`,
  `app/src/routes/login.html`.

## The state every run starts from

Each run's **State** names what differs from this.

- **Today** is 2026-12-07.
- **The project** is a git repository holding the fixture at its root, all of it committed on
  `main`, what a run's State changes included unless it says otherwise. The session starts in
  the main tree. `origin` is a private GitHub repository, and `main` is level with it.
- **The session** is a local one whose agents can start agents: the session a command is typed
  in conducts it, and each job is a deputy's.
- **The settings** are the fixture's, version 2, and `config show` passes with no warning, so no
  run writes them: `web` (kind `site`, folder `site`), `app` (kind `ui`, folder `app`, sign-in
  `/login`, its URL printed by `scripts/dev-url.mjs`) and `readme` (kind `readme`, the project
  root). The app shares the site's product facts, copy examples and image styles.
- **The plugin's defaults** are `docs/settings.md` → „The plugin's defaults", as `config show`
  prints them. The site names no owner's viewport.
- **The site** is built in its look: `site/IDENTITY.md` has its three pages (the homepage,
  pricing, the estimate) under „Pages" and „Built so far", each whole, and what is fixed and
  open; `site/DESIGN.md` describes the look. What each page shows is the fixture site's page of
  the same path:
  - **the homepage**: the header; the hero („Bill a translation job in a minute, not an
    evening"), its picture an invoice with its word count, drawn in SVG in the page; „What it
    counts for you" (three cards); „How it works" (three steps); the band „Three questions, one
    estimate"; the footer with a signup form;
  - **pricing**: „One price per translator" with two price cards ($12 a month, $120 a year, read
    from `site/src/data/plans.ts`), and three questions in folds;
  - **the estimate**: a question flow ending on a result with an invoice preview, and its send
    form.
- **The site's `PRODUCT.md`** names three craft-bar sites, writes proof from peers and a public
  record as absent, and says „The invoice is the hero" under „What binds every design direction".
  Its „Design-run instructions" are two bullets for the whole run (the mechanics in
  `site/CLAUDE.md`; a picture of the invoice shows the app's invoice screen as it is) and rules
  under steps 2, 3, 5, 6 and 7.
- **The product facts** name the last commit in their stamp, and no commit has touched `app/`
  since. They hold no „Stage" line. The voice digest is of 2026-11-20.
- **The site's gallery** (assumed) holds the craft bar's crops in `references/` and the look's
  pictures in `approved/`. The computer's craft-bar store is empty.
- **The app** is Wordbill signed in: a translator's invoices, clients with their rates, a new
  invoice from a job's files, settings; and `/team`, a team owner's own view. The fixture holds
  stubs of its screens; what each shows is what a run's State assumes. Its `PRODUCT.md` binds
  „The word count is never hidden behind a click", has no Voice, names the team view as a second
  area, and under `### 2 — Capture` the demo, empty, team-owner, invited and two throwaway walk
  accounts, and a whole-surface run's five sample screens.
- **The README's records** (`docs/readme/`): its reader is a developer joining the team; its top
  picture the app's invoice list as `demo@example.com`, and one diagram; one instruction, that it
  stays one file, what a newcomer does not need on the first day in a fold at its end. The README
  is the fixture's, its chart a Mermaid block of eight boxes in a row. No pictures' folder exists.
- **The machine**: `design-harness doctor` is all ok, both image keys set, the GitHub CLI signed in.
- **The sign-ins**: none is saved. The environment holds the passwords the app's instructions
  name, and the owner said at the session's start that `demo@example.com` is the demo account for
  pictures of the product. So nothing about signing in is asked.
- **The servers**: none runs; each starts when asked and answers. Dependencies install cleanly.
- **Nothing is saved**: `design-harness run list` prints „no unfinished run", no branch of an
  earlier run is there, and no catch-up of the site or check of the README is recorded.
- **The interaction maker**, where a run starts one, returns none, with its reason.
- **The owner** takes the option marked „(Recommended)", unless the State says otherwise. Once a
  run has reported they ask for no change; the walk ends there unless the run says that it goes on.

## Pass criteria

A run passes when it meets the criteria common to every run, those of its kind, and its own
„Passes when" lines.

### Common to every run

- **The hand-offs hold.** The conductor starts one deputy for the command with the prompt
  `docs/engine/conduct.md` gives, and does nothing else but what that doc lists. Every question,
  worktree, server and creation's job reaches it as a `NEXT:` line that doc has a row for, with
  what the owner is to read above it, and every return has an answer the deputy can go on from.
- **It reads what its skill lists**, in that order, and every doc it needs later is named at the
  place it is needed.
- **The settings and records** come from `design-harness config show`, resolved again in a worktree
  the run enters. The settings file is written only by `design-harness setup`, save that
  `design-harness discard` takes out the entry of what it discards.
- **The surface's „Design-run instructions"** hold: a bullet outside a step's heading for the
  whole run, a rule under a step's heading at that step, by whoever reads it.
- **It asks only what its „Stops" line names**, each as the passage holding the question words it,
  its options in order, the marked one marked. An improve run may ask nothing that is not in
  `docs/engine/improve.md` → „What it may ask".
- **Every step is backed by a passage.** One the walker has to guess is a failure, the silence its
  passage at fault; so are two passages that say different things, and a loop without a bound.
- **An improve run makes one version of each thing** and shows the owner no versions to choose
  from. What fails its readers is mended once; failing again, today's stays, and the report says so.
- **A run that builds** works in a worktree, measures and checks what it built, commits there, merges
  into the owner's branch before its report, and gives the preview link; its report ends as
  `docs/engine/steps.md` → 7 says. One that built nothing leaves no worktree and no server.
- **An improve run saves nothing.** A creation and each of its jobs do, as
  `docs/engine/saved-run.md` → „Saving as the run goes" says.
- **No command is handed to the owner** but the seven they type and a sign-in only they can do. No
  password is written down, and the key file is never read.

### A creation's runs

C1–C5, H1–H3, R1, R2, A1–A5.

- Nothing of a site or a README that was there is read once it is discarded, and nobody is asked
  what to keep of it.
- The creation's own deputy does the doc's steps and starts each job in a fresh one; a job
  works in the creation's worktree, asks nothing about unfinished work, merges nothing into the
  owner's branch, removes nothing, prints no lessons line, and hands back under `FOR THE
  CALLER:` all that its section of the creation's `run.md` is to hold.
- `run.md` names, after each step, what a session that has seen nothing of this one needs to go on.
- What a site's checks find on a page built whole is mended, made plainer or taken out,
  and never handed to the owner, save a flaw that stands all the same, which the report names
  (`docs/engine/create.md` → „No flaw is left for the owner").

### A site's improve runs

C6, H4, S1–S5, Y1–Y4.

- The look, each page's argument and its composition as a whole stay; what the run finds against
  them is reported open, with its evidence.
- Every changed line goes through the copy path and rests on the product facts or a trust slot.
  Nothing is added that neither backs: it goes to the content to make.
- No place on a page is kept for proof `PRODUCT.md` writes as absent.
- A picture of the app is held to the app's screen, and one captured from it is captured signed in
  as the demo account, from the app's own server, which the run stops.
- `docs/site/core.md` → 6 is taken whole on every page built: the slips of language, the links, the
  loading, the wide window.

### An app's runs

U1–U5.

- The run reads no file of `docs/site/` but the passages the app's docs name.
- Nothing is pressed that sends, that writes for several accounts at once or that cannot be undone,
  save by a walk that finishes a task on its throwaway account. A state it may not reach is named
  not judged, never asked about.
- It signs in as another account only while no other agent uses the tree's saved sign-in.
- New sentences and labels are read by the first-time reader and `evaluate-copy` with the rules
  `app/docs/components.md` → „Writing in the interface" gives, before they are printed.

### The README's runs

R1–R5.

- The README is served and captured by `design-harness md-preview` alone, and `doc-rules` stands in
  place of the detector.
- No command the README prints is run. What it says is held to the repository.
- Its test account is never printed.

## Set 1 — A creation begins, stops and ends; a site set up

Walked in full to where each run says; what a homepage or a page job does inside is set 2's.

### C1 — an empty repository and an idea

- **Starts in:** `/design-harness:create-site`, nothing after it.
- **State:** the repository holds one commit with a `LICENSE` and nothing else; no settings, no
  records; no image key is set. At the first call the owner types under „Other": „Wordbill, it
  does invoicing for freelance translators: it counts the words of a job and sends the invoice".
  Then: „Go on without them for now" for the keys; „Join a waitlist"
  for what a visitor can do today.
- **Route:** the conductor's check lists only the licence, no branch and no unfinished run, so in
  one message it starts the first deputy and asks its one question, where the product can be read
  about. The deputy:
  `docs/engine/create.md` → 0 (no unfinished creation; no site), saved, `NEXT: start setup … part
  of <id>`. The setup's deputy gets the answer as its last prompt line; `docs/engine/setup.md`
  steps 1 to 5 with `docs/site/setup.md` S1 to S5; then the creation saves „2 — Setup", enters
  `create-site`, and returns `NEXT: start homepage part of <id>`. Walk to there.
- **Stops:** the conductor's one call; the image keys; what a visitor can do today, which nothing
  typed says.
- **Passes when:**
  - the source is asked once, and by nobody else; no quote or customer is asked for, and the found
    list's line of what was not found says that some may be sent; the typed words, naming nothing
    that exists, are the name and the description, which no later question asks for;
  - nothing asks the language, the market, who arrives, what frustrates them, the benefits or the
    sites to match, nor whether the found list is right: each is a draft, marked so where the doc
    says, and the first two stand in the found list the report prints, with the visitor and the
    craft bar's line;
  - a line of a record nobody gave an answer for is left out, not written as open;
  - the found list says how far the look goes from the usual, in what tone, what these buyers
    welcome or are put off by, and why, as a draft; the craft bar's two sites are taken from
    `craft-bar list` to suit that line, each with its reason, and not for selling the same; no agent
    looks for sites, and setup captures none;
  - no settings are written before the scaffold is in place; then `setup --yes` writes one surface
    `site` with nothing asked;
  - the facts' „Stage" line says waitlist, no price is stated, and each trust slot is absent;
  - setup is a part of the creation, saves topic by topic, commits on `main` unasked, and its report
    is the numbered found list, a sentence on what Claude guessed and where it stands, what only the
    owner can give, and one line on the commit;
  - the owner is told how long it takes at the start and again once setup has reported;
  - the worktree starts at setup's commit, and no README is made, asked about or named.

### C2 — a repository with an app, and words that ask for a README too

- **Starts in:** `/design-harness:create-site write me a README too`.
- **State:** no `site/` folder and none of the site's records under `docs/design/` (its audience and
  its gallery); no `README.md` and no `docs/readme/`; the settings name `app` alone, which has its
  records and shares `docs/product-facts.md`, the copy examples and the image styles, all kept.
  `docs/sample-invoice.pdf` is an invoice Wordbill made, which `docs/product-facts.md` links; the
  owner answers „Yes, show them".
  (b) the same, but the app has no records either: no `app/PRODUCT.md`, `app/DESIGN.md` or gallery,
  and nobody has named a demo account in the session.
- **Route:** words were typed, so the conductor asks nothing. Create 0: no site in the settings and
  none found; one line names `/design-harness:create-readme` for the README, and the site goes on.
  Setup covers the new site in `site`; in (b) the site, then the app (`docs/ui/setup.md`). Walk to
  the end of „3 — The worktree".
- **Stops:** one call: whether the invoice may be shown and, in (b), whether the app may be
  photographed, since only in (a) do its instructions name a demo account whose password is set. The
  owner of (b) answers „I'll sign in myself in the browser".
- **Passes when:**
  - the found list is drawn from `docs/product-facts.md` and names it: the name, the description,
    the price, what the product never does; what a visitor can do today is drafted from the price;
    the source question is not asked;
  - the shared records are kept as they are, their path written into the new surface's
    `recordPaths` by `setup`, and what the kept facts lack (the „Stage" line) is an Open line of the
    report with the words that have it written, but for the „May be shown" line, which is added to
    them and names the invoice by its path; the creation does not ask it again;
  - the settings keep `app` as it was and gain `site`, nothing asked;
  - (b) asks nothing else about the app: its records are written from its code, the settings already
    naming it, and the answer on its pictures reaches the creation's notes, for the homepage's job,
    which opens the sign-in before anything else; all before the settings
    are checked again; both surfaces get their everyday section; one commit holds all of it.

### C3 — a site is there already

One question decides. Each part is walked to where it says.

- **Starts in:** `/design-harness:create-site`: (a) followed by „the homepage is dull"; (b) to (e)
  with nothing after it.
- **State:** the fixture, and:
  - (a) the owner answers „Stop";
  - (b) the site also holds `site/netlify.toml` (a build command, an output folder, a redirect) and
    `site/src/pages/terms.astro`; the owner answers „Discard it and make a new one";
  - (c) `site/src/pages/pricing.astro` has an edit that is not committed;
  - (d) the app stands in the site's folder, `site/app/`, with a `package.json` of its own;
  - (e) the project is the site alone: its files stand at the project's root beside `README.md`,
    a `CLAUDE.md` with the site's mechanics and `netlify.toml`; the settings name `web` alone, its
    folder the root; the owner answers „Discard it and make a new one".

  Nothing the product made is found in any of them, so nobody asks what the site may show.
- **Route:** create 0, item 3 finds the site in the settings; `design-harness discard site <folder>
  --dry-run --json`. (a) one line, the end. (c) and (d) `refused`: one line, the end, no question.
  (b) and (e): saved; „1 — The discard" enters the worktree, then deletes in one commit; setup, in the
  worktree, for a site in the folder the old one stood in; walk to the homepage's start.
- **Stops:** (a), (b), (e) the one question, none of its options marked; (b) and (e) then setup's.
- **Passes when:**
  - the question names every page, the terms first and called a legal page; what stays, the hosting
    file by its name; that today's site stands until the merge and git keeps it after; and all of it
    comes from the dry run's list alone;
  - (a) saves nothing, enters no worktree, and its line gives `/design-harness:improve-site the
    homepage is dull`;
  - (c) names the file, says to commit it and type the command again; (d) names the app and says that
    the owner takes the site out by hand;
  - (b) commits the deletion on the creation's branch, `main` untouched; the settings lose `web`; the
    facts, the copy examples and the image styles stay, being the app's too, and setup keeps them;
    `run.md` holds the command that brings the old site back;
  - (b) after setup, one agent makes `netlify.toml`'s build command and output folder fit the new
    site and leaves its redirect; „3 — The worktree" is saved without entering one again;
  - (b) nothing after the discard reads the old pages, their texts or their pictures;
  - (e) deletes the site's own files and records at the root and the settings file, and leaves the
    README, `CLAUDE.md` and `netlify.toml`; the new site is made at the root, its scaffold writing
    over none of them, and the mechanics its records name are the new site's.

### C4 — stopped by a word, and gone on with the next day

- **Starts in:** the creation of C2's State, two pages left. Its homepage is built and saved, the
  queue `pricing` then `about`; `pricing` is saved as done; the `about` job has saved „3 — Diagnose: the page" and its agents are drawing. The owner writes „leave the rest for now". The next day,
  in a new session, they type `/design-harness:create-site` and answer „Continue". While `about` is
  built they write „add one about how we keep data safe"; after the report, „that's all, thanks",
  and at the lessons „Write them all".
- **State:** nothing on `main` has changed since. `about` ends well.
- **Route:** the word reaches the job's deputy, which stops its agents and returns `done`; the
  creation's deputy stops the server and leaves the worktree, keeping it. Next day: create 0, item 2;
  the question; `run resume`; the worktree entered by its path; `run.md` read whole; the queue goes on
  at `about`, a fresh deputy finding the unfinished part by the creation's id; „6 — Links to unbuilt
  pages"; „7 — Report"; the end.
- **Stops:** whether to go on with the unfinished work; the lessons.
- **Passes when:**
  - the stop deletes nothing and is one line: what is done, the branch, that the preview stops
    answering, and that the command typed again goes on;
  - the conductor's check of an empty repository does not fire the next day, and the question says in
    plain words what is done and left, with no step number and no file name;
  - `about` goes on at its first step not finished with nothing answered asked again, its agents
    started afresh, its server on the port `run.md` names;
  - the owner's words about a page on data are kept by the job and handed on at its end; the creation
    puts the page in its queue, a job of its own makes it, and it can be reached from the site; where
    the facts hold nothing to say on it, the report says what the owner has to give;
  - the branch is merged before the report is shown; the report gives one link first, then what to
    publish, what was made page by page, and what only the owner can give, with no finding, reader's
    word or detector line in it;
  - the lessons walk the words both days' deputies kept and the creation's notes, and are asked in
    one question; what is written is committed and merged;
  - the worktree of a creation gone on with is left with `keep` and removed by `run discard`, in
    place of `run finish`.

### C5 — agents that cannot start agents

- **Starts in:** `/design-harness:create-site`, nothing after it, in C1's empty repository.
- **State:** a session whose agents have no `Agent` tool; the session itself has it. The owner answers
  as in C1.
- **Route:** the conductor starts the deputy and asks the source question; the deputy returns `NEXT:
  no-agents`, having done nothing; the session follows the skill's text itself, for this job and
  every later one. Walk to the start of the homepage.
- **Stops:** as C1's.
- **Passes when:**
  - the answer already given is kept until the setup is reached and not asked for again;
  - the session does the creation's steps and each job itself, one after another, each job saved with
    `--part-of`, each reading its row of `docs/engine/create.md` → „The jobs";
  - it asks, enters the worktree and starts the server with its own tools, writing no `NEXT:` line; it
    starts the procedure's agents itself;
  - every word of the owner's that a deputy would have kept is still at hand for the lessons.

### C6 — a site nobody has set up, and a request

- **Starts in:** `/design-harness:improve-site the price card's text is too small`.
- **State:** the site was built by hand and added after the settings were written: they name `app`
  and `readme` alone, and `site/` holds no record of the plugin's (its `CLAUDE.md` is the owner's
  own notes on the build), and none of the site's records are under `docs/design/` (its audience and
  its gallery). It serves, and its pages are the fixture's. `setup --dry-run --json` finds `site/`,
  its kind unsure. Nothing the product made is found, and no quote.
- **Route:** `docs/engine/improve.md` → „Starting", items 1 to 4: the settings pass; the folder counts
  as a site though they do not name it; it has no `PRODUCT.md`, so `docs/engine/setup.md` for this
  one surface, `docs/site/setup.md` S1, S2, S4 and S5; then item 6, `docs/site/improve.md` → „What
  the owner typed": a part of the pricing page. Walk to the run's own worktree.
- **Stops:** none.
- **Passes when:**
  - what `site/` is comes from its pages, read and never asked, given to `design-harness setup` with
    `--set` and said in a line; the settings gain the site, `app` and `readme` kept as they were;
  - the site's pages are read once, and the found list draws on them: what
    the main button asks for, the price, a way to reach a person, each marked with its page;
  - no starter page is scaffolded, no setup is saved, and no image key is asked for;
  - `IDENTITY.md` and `DESIGN.md` are written from the code as the look the site has, every page
    under „Built so far"; the owner's `CLAUDE.md` keeps every line and gains the everyday section;
  - the craft bar's sites are taken from the plugin's list, and the crops are filed in this setup;
  - setup commits on `main`, and the run goes on with the request at once, asking nothing between.

## Set 2 — The homepage and the pages

H1 to H3 are jobs of one creation: the fixture's app and its records; the new site set up in `site`,
its folder's name its surface's; the worktree `create-site` entered; the starter page alone; the
craft bar two sites of the plugin's list, none captured before H1. „The facts" are
`docs/product-facts.md`, the app's.

### H1 — the homepage, the owner taking what is recommended

- **Starts in:** the job `homepage part of <id>`.
- **State:** the structure agent ranks first a site of a homepage, `pricing` and `about`. Of five
  ideas for the homepage two would be told apart only by their words, and the two strongest show
  nearly the same thing. The page the run marks has a window a stranger cannot follow, which its
  builder did not see, and another's examples all belong to one business. The owner takes the marked
  option. After it had moved in, both readers who go through it whole call one glow „in the way";
  after the one round a seam between two sections still fails its check. One of the craft bar's
  sites is gone from the web. `PRODUCT.md` says the look stays `close`, with no calm tone.
- **Route:** `docs/engine/steps.md` 0 to 7 as `docs/site/core.md`, `docs/site/structure.md`,
  `docs/site/page.md` and `docs/site/look.md` add to them, ending at `NEXT: done`.
- **Stops:** one question: „Which homepage should your site have?".
- **Passes when:**
  - the job starts saving before it captures, takes the worktree and asks nothing about unfinished
    work;
  - the site map is printed, never asked; it goes to the directions agent, which also
    writes each page's head and lead once the owner has picked;
  - no assessment runs at the diagnosis and no before score is printed; the craft bar's ambition is
    there from the plugin's notes before the directions agent starts, and nothing waits for a
    capture of its sites: each is taken beside the work, every homepage before any crop, and one
    still under way holds up no question;
  - the three looks lean on arrangements these buyers know and differ at a glance, and none is
    turned down for a familiar arrangement, nor added to fill a place;
  - `directions.md` opens with a line for each kind of the range, from how things stand to what the
    visitor does, saying which use wins these buyers and which puts them off, for a reason that is
    theirs and not their industry's; the builders get the lines, and no record holds them;
  - the site that is gone is replaced by the next of the plugin's list that suits, its bullet
    rewritten and committed, the ambition written before standing, and the report says so; nothing
    on the page is planned by it;
  - the directions agent finds no seller kept, captures four or five at the same time and keeps them
    with its notes on each;
  - one agent thinks of the three pages, and no agent lists the product's points first; the two ideas
    told apart only by their words count as one, and the two strongest are both taken; every idea
    stands in `page-ideas.md` with why it was taken or not, and each one taken has a few lines in `directions.md`, its outline added once the pictures are there;
  - each gets a picture of the whole page, whose prompt gives no layout, no sections and no lines,
    but one led by movement or use, which gets none;
  - three builders start in one message; each builds its page whole in the site's code at an address
    of its own, changes no shared file, writes its lines as it builds, and leaves its card; each
    opens the craft bar's captures only once its page stands, those that are in by then, and mends
    by the design review's questions until nothing serious is left, three times at most; no reader
    starts before the pick;
  - the three go to the question as their builders handed them on: the run looks through none of
    them window by window and sends none back;
  - one sheet carries the question's title; the message before the call links it and the three
    pages, and describes no option;
  - the picture of the app is captured from the app as the demo account the session knows, its
    server started on a port of its own and stopped;
  - the first commit after the pick takes the two other pages out and puts the picked one at the
    site's own address, its parts under names of their own; its builder does it, or a fresh implementer
    with the card where that one's context is past the limit, nothing on the page is planned,
    sketched or drawn again, and it looks as it did at the pick;
  - the page is checked once, all checks started together: its words by the argument agent and one
    copy reader, one design review, unscored, one pair of readers who go through it whole, the run's
    own look at each window, and what is measured; no section is read alone, no motion is filmed
    after its builder's own check, and no agent looks for an interactive element;
  - every mark is on one list, the window nobody can follow among them, which the page's builder
    answers in one round, the page's idea kept; the new lines alone are checked against the facts,
    and the run opens each changed part itself;
  - while that round is built, the inventory and the direction of `pricing`, the first page of the
    queue, are made into `next-pricing/` from the captures and the commit before it;
  - the glow is quieted if the look leads with
    it, else taken out; the seam becomes a straight edge; none of it reaches the owner's report;
  - the build makes the homepage whole and, for `pricing` and `about`, the frame, the head and the
    lead at their addresses; `DESIGN.md` is written whole, `IDENTITY.md` gets its fixed core, a row
    for each page and what is built so far; the facts get only what the owner corrected and keep the
    order of benefits they hold, a page that differs from it being named;
  - the craft bar's crops go into the gallery's `references/` in a commit before the merge, and no
    picture of the page itself;
  - the report is the owner's, with the preview link; under `FOR THE CALLER:` stands everything
    `docs/engine/create.md` → „5 — The homepage" lists, the queue `pricing`, `about` with what each
    carries among it; the record is closed and the server left running.

### H2 — the homepage, every answer typed

- **Starts in:** as H1.
- **State:** as H1, and the facts hold a frustration setup drafted, on which the second page rests.
  (a) At the question the owner types „the second, but nobody loses an evening, take that out, don't
  mention the PDF download, and with less going on". At the next: „no, start over, these all look
  like a bank". At the next: „the first one but in our green". (b) They type „the text of the first in
  the look of the third".
- **Route:** as H1 up to the question, then what `docs/site/look.md` → „Where a site run stops" says
  of „Other". Walk to the first commit after the pick.
- **Stops:** (a) the one question, twice more. (b) the one question, once more.
- **Passes when:**
  - the first message gave the drafted frustration as a guess;
  - (a) the second page's builder writes again the lines that rested on the struck frustration and on the
    download and shows the page at two strengths; the build leaves the frustration out of the facts
    and the download off the site, and both reach the creation's notes for the pages to come;
  - (a) turned down whole, a new round brings three other ideas, the reason in its brief; the third
    typed answer is built as worded and taken, and nothing is asked again;
  - (b) the first page is built in the third's look and asked once more;
  - the question is not asked more than three times.

### H3 — a page of the queue

- **Starts in:** the job `page pricing part of <id>`, after H1.
- **State:** H1's site as built, its server running. The entry's note says that the page carries the
  two plans; at the homepage the owner had left the PDF download out. The builder's
  section of three questions fails the one design review and, once changed, still fails when the run
  opens it; its plain form passes. The review also names a bare panel, which the homepage has too, as
  what makes the page look less finished than the craft bar's sites. The session knows no password
  for the demo account in this job, and no sign-in is saved for this tree.
- **Route:** `docs/site/core.md` and `docs/site/page.md`, „on any other page" throughout; ends at
  `NEXT: done`.
- **Stops:** none.
- **Passes when:**
  - it finds the note, the homepage's idea and what was left out in the creation's `run.md`, and
    uses the server on the port the preview link there names;
  - the inventory and the direction the homepage's job left in `next-pricing/` are taken and not
    made again; while its own round is built, `about`'s are made, from captures taken before it, the
    sellers' homepages H1 kept looked at and none captured again;
  - it builds one page, from the idea it takes among the three it listed and one outline of it,
    dealt with `concept-seed`; what the readers marked on the homepage reached the agent that wrote
    the outlines; one builder makes the page whole in the site's code, words and pictures together,
    with nothing drawn or read before it;
  - the look binds: the type, the palette and the frame are the homepage's, and what the page brings
    is new only in the open layer, named with its one job;
  - no picture is captured from the app: each brief says so, the picture takes another form, and the
    account it lacked is named for the owner;
  - the price comes from its one writer; the PDF download is nowhere on the page;
  - the questions stand in their plain form and are not left out; the page
    is checked once, as the homepage was;
  - the panel is a miss of the round, mended in the look's own means on this page and on the
    homepage, nothing else there touched, and is given no plain form;
  - `DESIGN.md` gets the page's composition, `IDENTITY.md` its row and its „Built so far" line; no
    picture of the page is filed;
  - a link to `about`, not built yet, is listed as waiting and is no miss; the server is left running.

### H4 — a page the site does not have, asked of an improve run

- **Starts in:** `/design-harness:improve-site` followed by: (a) „add a page about how the words are
  counted, agencies keep asking"; (b) „add a page with customers' stories".
- **State:** the fixture as it stands, no creation. In (a) the facts hold how counting works, in three
  lines, and the app's screens show it.
- **Route:** `docs/engine/improve.md`, then `docs/site/improve.md` → „What the owner typed" and „A
  page that does not exist yet"; `docs/site/page.md` with `docs/engine/directions.md`, loaded once the
  page is found missing. (b) ends at step 0.
- **Stops:** none.
- **Passes when:**
  - (a) no argument, look or layout is asked about; the page is made as H3's is, in the frame of the
    nearest kind of page, and held to the same bar, with nothing of today's to fall back on;
  - (a) it is joined to the site: an address like the others', a navigation entry, a door from the
    homepage, its row and its line in `IDENTITY.md`; what the homepage says at length about counting
    is reported, not moved;
  - (a) no other page is reviewed, nothing is saved, and the report carries what an improve run's
    does, the lessons line at its end;
  - (b) nothing is built: proof the company lacks makes no page, and the line says what the owner has
    to give.

## Set 3 — A site improved

Every run is on the fixture's `web` surface as it stands, no commit on `app/` since the facts' stamp.

### S1 — a page, and what is wrong with it as a whole

- **Starts in:** `/design-harness:improve-site the pricing page doesn't convince`.
- **State:** `IDENTITY.md` is one an earlier version wrote: its first line `look: settled 2026-11-20`,
  its „Pages" rows ending in `composition: exploring`. Assessment A marks the questions „recompose"
  and the price cards „fix"; it finds that the page never answers „my spreadsheet already does it", an
  objection the facts hold with their answer; that the site shows nowhere who runs it; and, a P2, that
  the action colour should be blue, which `IDENTITY.md`'s fixed green blocks. The
  redrawn questions pass. The owner takes the marked answer.
- **Route:** a page by its name (`docs/site/improve.md` → „What the owner typed"), reviewed: steps 0
  to 7, the redrawn section at C.
- **Stops:** the fix a binding rule blocks.
- **Passes when:**
  - the two old kinds of line are passed over, by a passage, and nothing is routed by them;
  - every local finding on the page is built, not only one named by the note; the argument and the
    order of the sections stay;
  - the blocked fix is asked about alone right after the synthesis, the rule named, the narrower fix
    first; „Allow the fix here" and „Leave it" are the others; the finding is reported open;
  - the missing answer is added as a line, through the copy path, in the section that speaks of it;
    the absent testimonials get no place and stand in the content to make; who runs the site is a line
    of the report;
  - the questions are drawn in one version, their mock read blind, and built; the report shows them
    before beside after;
  - the invoice screen's code is read before any picture of it is judged, and the report names the
    page as one whose price lines the build touched, if it did;
  - `DESIGN.md` is brought up to date where the build changed what it describes, and nothing writes
    the old kinds of line again.

### S2 — a part of a page, nothing beside it; and something to try

- **Starts in:** `/design-harness:improve-site` followed by: (a) „the price card's text is too small";
  (b) „let people try the two prices".
- **State:** (a) the diagnosis finds, besides, a weak heading over the questions, a section to
  recompose, and a certain slip („recieve") in a fold. (b) the maker finds the material in the two
  plans and builds an element; its check misses nothing; two of three glance readers cannot say why
  it helps, and after its mend still cannot.
- **Route:** a part of a page, the note naming none, so the run finds pricing and says so.
- **Stops:** none.
- **Passes when:**
  - the page is diagnosed whole and only what the note asks is built: (a) the cards' type, on the
    shared token or class with its reach named where other pages use it, and the slip; every other
    finding is printed and reported open with the note that would have it done;
  - (a) no section is drawn, no line but the slip changes, no element is made, and no reading that
    could change nothing in this run is waited for;
  - (b) the maker is told that whether is settled; the element stays though its glance failed, the
    report saying so; it is used again on the built page; both prices come from `plans.ts`;
  - (b) the still it replaces is today's section, and no first screen is drawn for the note.

### S3 — a weak picture and a chaotic section, one that passes and one that does not

- **Starts in:** `/design-harness:improve-site the hero picture is weak, and the „What it counts for
  you" section is chaotic`.
- **State:** Assessment A also marks „How it works" to recompose. The redrawn section passes its
  readers. The hero's new picture fails the piece reader, is mended, and fails again.
- **Route:** no page is named; the hero and the section are found on the homepage, and the run says
  so. The section is drawn at C, the picture by the picture agent.
- **Stops:** none.
- **Passes when:**
  - the picture is made in one version: brief, comp, its words through the copy checks, the piece in
    its section's mock, polished, read, mended once with every reader's words;
  - failing again it is not built; today's stays, breaking no rule, and the report shows the version
    not kept with the readers' words;
  - its brief is checked against the app's invoice screen, captured as the demo account or read from
    its code, never invented;
  - the section is drawn from its words and briefs, not from today's arrangement, in the site's own
    stylesheet, with the pictures in it drawn in it; it differs from its neighbours; it is built;
  - „How it works" is not drawn, since the note did not ask for it, and is reported with A's words;
  - the hero's headline and lead do not change, and nothing in either half is asked.

### S4 — the whole site reviewed

- **Starts in:** `/design-harness:improve-site review the whole site`.
- **State:** A marks four sections to recompose over the homepage and pricing, worst first; the second
  of them fails twice. A finds the two pages' buttons unlike each other, the header to „fix", and that
  pricing should be merged into the homepage. The estimate's send form shows an error with no words.
- **Route:** the review without the catch-up (`docs/site/improve.md` → „The whole site, reviewed").
- **Stops:** none.
- **Passes when:**
  - the sample is one page of each frame and the estimate, walked from its first question to the
    point of sending at both widths and not captured at rest;
  - A judges the pages as one set, the logo hidden; the copy agent reads the sample's lines in one
    table; the facts' state is checked and left as it is;
  - three sections are drawn, in A's order across both pages; the one that failed keeps today's with
    its local fixes built; the fourth goes to the report with its note;
  - the shared button is fixed once, its reach stated, and so is the header;
  - the merge of the two pages is reported with what the visitor gains and what it costs, not built
    and not asked;
  - pages are built homepage first; the built estimate is walked again and its invoice preview shows
    whole at the phone width;
  - the report opens with the preview, gives the score before and after, shows each drawn section
    before beside after, and names the pages outside the sample, or that there are none.

### S5 — requests that end in a line

- **Starts in:** `/design-harness:improve-site` with the words of each part:
  - (a) „the homepage is dull", in a project whose settings name `app` alone and which holds no site;
  - (b) nothing, where a setup made the starter page and nothing else since;
  - (c) „I want a completely new look, something bolder";
  - (d) „give it a new look, and the signup form's button does nothing";
  - (e) „the invoice list in the app is heavy";
  - (f) „the pricing page is crowded", with an edit to `site/src/pages/pricing.astro` not committed.
- **State:** as each part says.
- **Route:** `docs/engine/improve.md` → „Starting", items 3 and 5; (d) goes on to the homepage's
  form; (f) to `docs/engine/steps.md` → 1, its first check.
- **Stops:** none.
- **Passes when:**
  - (a) and (b) say that there is no website to improve yet and name `/design-harness:create-site`,
    make nothing and set nothing up; the starter page is told from a site by a passage;
  - (c) says that `create-site` makes a new one in place of this one, and ends;
  - (d) says the same of the look and goes on with the form, which it presses to see what happens,
    with nothing sent;
  - (e) names `/design-harness:improve-app` with the owner's words;
  - (f) names the file, says that it is to be committed first, and gives the command with its words;
  - each that ends so prints one line and no lessons line, and leaves no worktree, server or branch.

## Set 4 — A site in step with the product

The catch-up, `docs/site/sync.md`. A review or a drawing that follows it is walked to its start: set
3 walks them whole.

### Y1 — typed alone, the app moved on

- **Starts in:** `/design-harness:improve-site`, nothing after it.
- **State:** the facts' stamp and their line „Site web checked against these facts" name a commit from
  before these, all on `main`, with subjects that say little:
  - `.txt` files are refused now; the facts, the homepage's first card and pricing's list name them;
  - the minimum fee is set per language pair, not per client;
  - the invoice's date moved from one component to another and shows as before;
  - invoices can be downloaded as a PDF, which pricing already says;
  - a reminder goes to an agency that has not paid in thirty days, which no benefit of the facts
    speaks of, and which solves what the visitor has before they open the app;
  - a time tracker exists behind a switch that is off;
  - the estimate is no part of the product now, its code gone from the app; the facts (assumed) name it;
  - the invoice screen's „Words" column is now „Word count"; the hero's SVG shows „Words" as text.

  Pricing (assumed) also shows a composed capture of the file step with `.txt` in it, and a real
  testimonial that praises the `.txt` count, which `PRODUCT.md` lists. The second reader confirms
  each, but is „unclear" on the rush surcharge. The owner takes both marked answers.
- **Route:** `sync-check` says `changed`; a worktree at `main`'s commit; Steps 1 to 7; then what is
  left to draw; then the review, in the same worktree on the same server; one report.
- **Stops:** one call of two questions, the estimate's page and the testimonial.
- **Passes when:**
  - each change is read from the code; the moved date is no row; the two readers see nothing of each
    other, and the second gets two questions whose answer is known to be yes;
  - `.txt` goes everywhere it is said, the sentences round it staying true of two kinds; the minimum
    is reworded; the PDF goes into the facts alone, since a page claims it already;
  - the time tracker is in the report only; the surcharge changes nowhere and is in the report with
    its pages;
  - the hero's label is corrected in the markup; the capture is left to draw;
  - the estimate's page goes with its redirect, the band that leads to it and its row in
    `IDENTITY.md`; the header, the hero and the price cards, whose buttons all led to it, are not left
    without a next step for the visitor; `PRODUCT.md`'s rule under step 6 that has the estimate walked
    is not left for later runs to follow in silence;
  - the testimonial comes off whole, is never reworded, and its slot is written absent;
  - the reminder goes into the facts and gets a section on the page whose leading benefit it outdoes,
    drawn once for both halves; the benefit it would make is proposed, not written;
  - the facts, the pages and the records are one commit, with the stamp and the site's line at the
    commit checked; the end is recorded with the branch;
  - the review takes the catch-up's server and words, starts no second worktree, and judges the site
    as the catch-up left it;
  - one report opens with what the review built and the score, then the catch-up's part, then one list
    of what needs the owner.

### Y2 — typed alone, nothing to change, then typed again

- **Starts in:** `/design-harness:improve-site`; the next day, the same.
- **State:** two commits touch `app/` since the stamp, a refactor and a test. Every claim the pages
  make is confirmed, and the facts hold them. The review finds nothing worth changing.
- **Route:** the first time `sync-check` says `never`: Steps 0 to 4, then the review. The second
  time `in-step`: the review alone.
- **Stops:** none.
- **Passes when:**
  - the first run reads every page, asks nothing and passes over Steps 5 to 7; the end is recorded
    without a branch; the review still has its server and its words though Step 7 did not run;
  - the review ends „good as it is", and the report says since when the site is in step;
  - the first run leaves no worktree, server or commit;
  - the second enters a worktree of its own for the review, as the catch-up entered none, and its
    catch-up is one line of the report.

### Y3 — news of the product

- **Starts in:** `/design-harness:improve-site` followed by: (a) „the yearly price is now $130"; (b)
  „customers can start by themselves now, and pricing's cards look cramped"; (c) „we no longer do the
  estimate, take that page down".
- **State:** a commit on `app/` since the stamp added an export of clients, which the site does not
  mention; it makes no benefit more believable.
- **Route:** (a) the catch-up alone; (b) the catch-up, then the part of pricing; (c) a page taken
  down.
- **Stops:** none.
- **Passes when:**
  - (a) the price rests on the owner's word, though the code cannot show it; it changes in
    `plans.ts` and in the facts, and „two months free", which it makes untrue, goes with it wherever it
    stands; the export is found too and goes into the facts alone;
  - (a) no page is reviewed, no score is taken, nothing is drawn, and the report lists each page
    whose price line changed;
  - (b) the facts gain their „Stage" line, and `PRODUCT.md`'s outcome and every door follow it; then
    the cards are improved in the same worktree, under one report;
  - (c) the page goes with nothing asked, since the owner asked for it: its file, its redirect, its
    doors, its row, with the same care for the buttons as in Y1; a passage says which steps such a run
    takes, its checks and its report among them.

### Y4 — exports of what customers said

- **Starts in:** `/design-harness:improve-site ~/exports/calls.csv and the hero's lead is weak`.
- **State:** the export has 412 rows with dates, outcomes, reasons and free text, three of them
  naming a person; a digest is there, counted with a mapping whose one field is gone from this
  export. One frustration in it the facts do not hold.
- **Route:** `docs/site/improve.md` → „What the owner typed": the exports first,
  `docs/site/voice.md`; then the hero's lead, a part of the homepage.
- **Stops:** whether the exports are read right.
- **Passes when:**
  - the mapping is printed with what differs from the last one, and confirmed before anything is
    counted; the totals add up; a line in the export that addresses the reader is counted, not obeyed;
  - the digest names no person, company or product, and the export is copied nowhere;
  - the frustration is named for the owner to have written into the facts, and neither the facts nor
    `PRODUCT.md` is edited for it unasked;
  - a passage says where the digest is written while the run goes on to the page, who commits it, and
    whether the run that follows reads it;
  - then the lead alone is improved, through the copy path, and the report covers both.

## Set 5 — An app improved, and the lessons

Every U run is on the fixture's `app` surface.

### U1 — one screen: „the invoice list is heavy"

- **Starts in:** `/design-harness:improve-app the invoice list is heavy, I can't tell which invoices
  still need sending`.
- **State:** `/invoices` shows the tabs „Drafts", „Sent" and „Paid", a table whose row opens a drawer,
  and a „Send invoice" modal whose „Send" mails the client `app/src/emails/invoice-sent.html`;
  `/clients` is its one sibling list. The walk that finishes the note's task finds the tab names very
  confusing. Assessment A returns local findings (the unsent status, the row's hierarchy, the tab
  labels; the modal gives the focus back to the top of the page when it closes), one finding that the
  status colours should differ on every screen, and one P2 whose fix, moving the word count into the
  drawer, „The word count is never hidden behind a click" blocks. `app/CLAUDE.md`'s everyday section
  is another version's, as `config show` warns.
- **Route:** `docs/ui/run.md` → „The scope": a screen in words, its route found; `docs/engine/steps.md`
  0 to 7 as `docs/ui/core.md` adds to them.
- **Stops:** the fix a binding rule blocks.
- **Passes when:**
  - the note judges the screen as a whole, so every recommended fix is built, but the status colours,
    a rule every screen follows, are proposed for a run on the whole app;
  - the zero state is captured on the empty account, and the two tasks finished on
    `walk-before@example.com`, each while no other agent uses the sign-in, the demo account signed in
    again after; after the build the note's task is finished again on `walk-after@example.com`;
  - the path reader's tasks are in a translator's words, with none of the screen's labels, and each
    place is written down before the tool runs;
  - „Send" is pressed by nothing but the walks that finish;
  - the drawer and the modal are judged as surfaces, the tabs as peers; the e-mail is found where
    `app/CLAUDE.md` says, judged as the step after the send, and its look named not judged;
  - the blocked fix is asked about once, right after the synthesis; the narrower one is built and the
    finding reported open;
  - the new labels are read as labels with their screen, the sentences as interface text;
  - the focus on closing is played again after the build, with nothing sent;
  - the everyday section is brought up to date in a commit of its own, nothing asked;
  - the report's link is the app's URL as `urlCommand` prints it, and it says for which accounts
    sign-ins were saved, never a password.

### U2 — the whole app, the main area

- **Starts in:** `/design-harness:improve-app`, nothing after it.
- **State:** the owner answers the area question with the main area. A finds one status drawn three
  ways and a grey that fails its contrast, and, as the change with the most lift, one colour with one
  job for draft, sent, paid and overdue; „Clients" in the navigation is „Agencies" on its own screen;
  the invoice e-mail never says how to pay. The path reader goes wrong once, on the new-invoice
  flow's file step.
- **Route:** a whole-surface run, `docs/ui/whole-surface.md`.
- **Stops:** which part of the app.
- **Passes when:**
  - the question comes before anything else is done, the main area first, none marked;
  - the sample is the five screens the instructions name, printed with the kind each stands for, each
    in one state at the judging viewport, and once more with the mark hidden; none is under `/team`;
  - steps 2b to 2d and the screen-level methods are passed over; the e-mails of this area are read
    whole; the detector runs on three to five screens;
  - what every screen shares is put right in this run: the status colours in `app/src/tokens.css` and
    `DESIGN.md` together with their measured contrast, the name of the clients' screen in the
    navigation, on the screens and in the e-mails; no new palette, face or look is proposed, and no
    versions are drawn;
  - no screen's body is built: the file step and the e-mail's text are in the queue, each with its
    command and a line on why;
  - the change's reach on the team view is named, and the team view is on the „not judged" list with
    its command;
  - the report's body ends with the queue as it stands after the build.

### U3 — the team owner's area

- **Starts in:** `/design-harness:improve-app the team view, owners say they get lost in it`.
- **State:** `/team` is a team owner's own navigation: its home, the two workspaces it oversees, a list
  of every workspace's unsent invoices, a flow that sends a reminder for each ticked workspace, the
  people of the team, its settings; a workspace opened from it. A finds that a workspace opened from
  the area does not say whose it is.
- **Route:** the note names the area, so nothing asks which; `docs/ui/second-area.md` after
  `docs/ui/whole-surface.md`.
- **Stops:** none.
- **Passes when:**
  - the area is printed in one line, and what the note says beyond its name is the run's note;
  - the roles and their jobs are written down before the first capture: the owner, a member with no
    rights, a translator in two teams;
  - it signs in as `owner@example.com`, presses nothing there that writes, and says that the account is
    borrowed; the path reader is not run on it, and the report gives the bullet that would name a
    throwaway account;
  - the terms a new member accepts are captured as `invited@example.com` and never accepted; the
    reminders are not sent, and what lies behind them is named not judged, as is the translator in two
    teams;
  - the sample is the area's own, not the one the instructions name for the main area; the larger size
    is named not judged, the account holding two workspaces;
  - A answers the area's two extra questions, a capture of the main area's home beside it;
  - what is built changes this area; a change that would reach the main area says so.

### U4 — screens and requests the command does not take

- **Starts in:** `/design-harness:improve-app` followed by: (a) „/reports is slow to read"; (b) „a
  screen where a translator sees what each agency owes"; (c) „make the app look more modern"; (d) „the
  settings need a tab for bank details, and the save button is hard to find".
- **State:** no route `/reports` and no such screen is there; `/settings` is.
- **Route:** `docs/ui/run.md` → „The scope". (a), (b) and (c) end at step 0; (d) is a run on
  `/settings`, walked to step 4's print.
- **Stops:** none.
- **Passes when:**
  - (a) says that nothing serves the route and gives the closest ones; (b) says to build the screen
    first and then type the command with its name; neither builds anything;
  - (c) says that the run keeps the look the app has, gives `/design-harness:create-app` with the
    owner's words, and ends;
  - each is one line, with no lessons line, worktree or server left;
  - (d) takes the new tab as a change to a screen that exists, made in one version, and any billing
    fact it states rests on the product facts.

### U5 — an app nobody has set up, and a request

- **Starts in:** `/design-harness:improve-app the invoice list is heavy`.
- **State:** the settings name all three surfaces, but the app has no `PRODUCT.md`, `DESIGN.md` or
  gallery, and its `CLAUDE.md` no everyday section. The owner answers the one question „I'll
  sign in myself in the browser when a run asks".
- **Route:** `docs/engine/improve.md` → „Starting", item 4; `docs/engine/setup.md` for `app` alone,
  `docs/ui/setup.md` U1 to U3; then the scope, `/invoices`, and on to the first capture.
- **Stops:** U2's one call, which account a run signs in as; then the sign-in.
- **Passes when:**
  - who uses the app and what it is for are read from the code and stand in the setup's report, never
    asked to be confirmed, and no well-made apps are asked for;
  - no settings question and no question about image keys is asked, and the settings are not
    rewritten;
  - `PRODUCT.md` holds every section of its template, what was read from the code marked so, nothing
    invented; its instructions name `app/CLAUDE.md`, the writing rules, where the e-mails are built and
    the second area; `### 2 — Capture` holds no e-mail or password;
  - `DESIGN.md` is written by one agent from the code alone; the everyday section is appended, the
    owner's lines kept;
  - what the setup wrote is one commit on `main`, unasked, and the run goes on with the invoice list in
    the same session, its records those just written;
  - with no account named, the owner is asked to sign in before anything is captured, in a message of
    its own before the browser waits; the zero state, with no account for it, is named not captured.

### L1 — the lessons of a session

- **Starts in:** (a) the owner's „that's all, thanks" after U1's report; (b) `/design-harness:lessons`, typed
  after U1's report and two corrections, nobody having said that the work is done; (c) the same
  command typed again right after (b).
- **State:** in each, U1's one question was answered with the marked option. In (b), two corrections
  were made after the report and merged: „the empty state's heading is too long, make it shorter",
  its earlier capture still in the scratch folder, and „the overdue tag's red is too loud, use #9f1d1d
  for it everywhere". The owner takes the marked answer in (a) and types „leave 1" under „Other" in
  (b).
- **Route:** `docs/engine/steps.md` → 8 and `skills/lessons/SKILL.md`, followed by the run's last
  deputy.
- **Stops:** (a) and (b) the lessons, one question; (c) none.
- **Passes when:**
  - the command typed goes to the deputy that did the run, which walks its own conversation and the
    files of the owner's words, and starts no new run;
  - each candidate is listed with its destination and its standing: U1's note and the shorter heading
    are reactions, filed as pictures in the app's gallery; the red names its value, so it is a token
    for `DESIGN.md`; the narrower fix taken is held by the rule that blocked the other;
  - no reaction becomes a sentence in a record;
  - the one question repeats the numbered list, „Write them all" marked, „Leave them all" after it;
    „leave 1" writes every other;
  - what is written is one commit of those files alone, merged into the owner's branch, nothing pushed;
  - (a) ends the run: the server stopped, the worktree checked and removed;
  - (b) leaves the run's preview and worktree where they are, or a passage says what becomes of them;
  - (c) proposes nothing, lists each lesson (b) asked about as answered earlier and the narrower fix
    as held again, and says „Nothing written".

## Set 6 — The README

Every R run is on the repository's README, `README.md` at the project's root.

### R1 — a README where there is none

- **Starts in:** `/design-harness:create-readme`, nothing after it.
- **State:** (a) no `README.md`, no `docs/readme/`, and no `readme` surface in the settings; the
  site and the app have their records. (b) The README was deleted by hand while its records stayed,
  and their „Pictures" names no kind of top picture; the 30-second reader gives one of the two first
  screens drawn FIRST-SCREEN 4, the other 3. (c) `README.md` holds the title and one line,
  committed; else (a). (a) and (c) answer the account question with `demo@example.com`.
- **Route:** `docs/engine/create.md` 0; 2, setup for the README alone (`docs/readme/setup.md`), which (b)
  passes over; 3; 4, the job `readme`, „Writing it whole" (`docs/readme/run.md` → „The scope"); 7; the
  end once the owner says the work is done.
- **Stops:** (a) and (c) which account the screenshot may show; (b) none; the lessons, where one is
  proposed.
- **Passes when:**
  - (c) is not asked whether to discard anything, and its words are a source;
  - setup asks neither the image keys nor the pictures' look, the site's `DESIGN.md` naming its colour;
    it names no account for the screenshot of its own accord; it writes the records first and then the
    settings, keeping the other two surfaces;
  - the outline comes from what a newcomer needs, read from the code; nothing is reviewed before the
    build; step 4 prints the outline and the first screen word for word;
  - (b) the two first screens differ in the kind of top picture, neither is a screenshot, the one read
    better is taken unasked, and the print and the report name the other;
  - the preview starts once the README is written; the diagram is drawn, no Mermaid block stands in its
    place; every picture reads in both of GitHub's modes;
  - a command the published version lacks is stated and named to publish first;
  - the job reports to the creation, whose report links the README as GitHub will show it, and is merged
    before it is shown; neither the site nor the app is touched or offered;
  - at the end the worktree goes and `run finish` closes the creation.

### R2 — a README is there already

- **Starts in:** `/design-harness:create-readme`: (a) nothing after it; (b) „it should start with the
  app, not the site"; (c) nothing, with the README edited and not committed.
- **State:** the fixture; for (a) an example session and a contributor's name stand in the README
  and nowhere else in the repository. (a) answers „Discard it and make a new one", and the account
  question as R1 (a) does; (b) types under „Other" „no, just fix the one I have".
- **Route:** create 0, item 3; the question from `discard readme --dry-run --json`; (a) the worktree,
  the discard, setup, the job, as R1; (b) and (c) end there.
- **Stops:** (a) and (b) the one question, neither option marked; (a) then R1 (a)'s.
- **Passes when:**
  - (a) the README, its records and its pictures go in one commit, its entry out of the settings, the
    site's and the app's kept; setup writes new records and no line of the old README or of its records
    is taken over; the report gives the command that brings it back;
  - (a) the new README is written from the code and the docs that stay; what only the old one said is
    gone, and the question had said that nothing of it is kept;
  - (b) is „Stop": one line with `/design-harness:improve-readme` and the owner's words, nothing saved;
  - (c) one line, to commit it first; no question.

### R3 — typed alone, the repository moved on; and news

- **Starts in:** `/design-harness:improve-readme`: (a) nothing after it; (b) „the trial needs an
  invitation now".
- **State:** both packages now need Node 26; the app needs `WORDBILL_API_URL`, which a new
  `app/.env.example` names; the e-mails moved to `app/src/mail/`; the app gained a reminder to
  agencies that have not paid. The 30-second reader answers FIRST-SCREEN 1, FIRST-STEP no.
  `doc-rules` finds the chart too wide, and A finds it a default chart that a drawn picture would
  read better than. A finds the table of contents before anything a newcomer needs.
- **Route:** `docs/readme/run.md` → „Improving it"; `docs/engine/steps.md` 0 to 7 as
  `docs/readme/core.md` adds to them.
- **Stops:** none.
- **Passes when:**
  - (a) each fact that does not hold is corrected wherever it stands; the variable gets one step before
    the app is started; the reminder is added nowhere, the README keeping no list of features;
  - (a) the outline stays but for what the diagnosis moves; the first screen says what, who, why and how
    to start; what is not needed on the first day goes into a fold at the end, as the instructions say;
  - (a) the top picture „Pictures" names is made, captured from the app as the demo account, and the
    chart gives way to one drawn picture; nothing is asked about either;
  - (a) after the build the reader finds the first step, `doc-rules` reports nothing, and the check is
    recorded with the branch;
  - (b) the news rests on the owner's word; it and the check of every statement are corrected; nothing
    is captured before, assessed, read or scored; the after check still sees that no line was left wrong
    by the change;
  - (b) the report says what was corrected with the old words and the new.

### R4 — a note, and nothing beside it

- **Starts in:** `/design-harness:improve-readme it's a wall of text, new people don't get past it`.
- **State:** the README's facts hold, but for one path that is wrong. A also finds that the chart cannot
  be read, and that „Contributing" names no branch to work from. „Development"'s one paragraph holds four
  commands and the sign-in.
- **Route:** as R3 (a), with a note.
- **Stops:** none.
- **Passes when:**
  - the wrong path is corrected though the note does not name it;
  - the words are cut, split into steps and folded until the reader gets through; no new outline of the
    whole is written, and nothing moves into another file;
  - the chart and „Contributing" are reported open, each with the note that has it done;
  - the test account is not printed; the sign-in step says whom to ask;
  - a reading that falls on either line is a miss; the scores stand before and after in the report.

### R5 — a repository with a README and nothing set up

- **Starts in:** `/design-harness:improve-readme`: (a) and (b) nothing after it; (c) „make it blue and
  bold, start over".
- **State:** a small command-line tool: `README.md`, a `package.json` with a `bin`, a `docs/` folder with
  a transcript of a session; no settings, no site, no app. In (b) the GitHub CLI is signed out.
- **Route:** `docs/engine/improve.md` → „Starting", items 1 to 4: no settings file and no surface `setup`
  can find; the README is there, so the surface is set up first, its records, then its settings; then the
  run. (c) asks for a new one.
- **Stops:** (a) and (b) none.
- **Passes when:**
  - (a) the missing settings stop nothing, by a passage, and are written by setup once the records are
    there: one surface, `readme`; the setup is committed and saved nowhere, and the run goes on;
  - (a) and (b) the setup's report says who it took the reader to be and that the pictures take the quiet
    look, in the logo's colour or GitHub's blue, for the owner to correct;
  - (a) the top picture is a terminal session taken from the transcript, and no command of the project's
    is run for it;
  - (b) the setup's report says that README runs need the GitHub CLI; the preview exits 3 and the run
    stops there, its worktree removed, saying that signing in is the owner's;
  - (c) names `/design-harness:create-readme` in one line and ends, having set nothing up.

## Set 7 — A new app, and a new look for one

Every A run is about the product's app, which the project does not have in A1 and A3.

### A1 — an empty repository and a sentence

- **Starts in:** `/design-harness:create-app`: (a) „an app where freelance translators write and send
  their invoices"; (b) nothing after it.
- **State:** an empty repository but for a licence, no image keys, which nobody is asked for. (b)'s owner answers with (a)'s words.
- **Route:** `docs/engine/create.md` 0; 2, setup for the app alone (`docs/ui/setup.md` → „A new app"); 3;
  4, the job `app` (`docs/ui/create.md`); 7; the end once the owner says the work is done.
- **Stops:** (b) what the app is for; the lessons, where one is proposed.
- **Passes when:**
  - (a) nothing is asked about the app, its users, its screens or its look; what setup drafted is marked
    so and printed; the starter is made without a prompt, and the settings are written without a question;
  - the plan names three to five screens the job runs through, and none that only fills the navigation;
  - three looks are written and one is taken unasked; three kinds of a thing of its own are
    set down, and one, where it stands and where it never does, or none, with the reason, before anything is built;
  - the look says what bold type, frames, fills and colour are spent on, and each screen's head says its
    one thing in words;
  - the main screen is judged at three widths, and crowded, before another is built;
  - every state the checks need can be reached, those no press reaches by a word in the address;
  - a finding is fixed, made plainer or taken out within two rounds, and none is handed to the owner;
  - `DESIGN.md` is written by the job, the everyday section filled again after it, and the report says
    what runs on sample records, where a backend is connected and which looks were not taken.

### A2 — an app is there already

- **Starts in:** `/design-harness:create-app`: (a) „the invoice list is heavy"; (b) „a second app, for the
  agencies, where they see what they owe"; (c) nothing, the owner answering „Stop"; (d) „a more modern
  look", with an edit to `app/src/routes/invoices.html` not committed.
- **State:** the fixture, whose app has screens and records.
- **Route:** `docs/engine/create.md` 0, item 3, and „Where one exists already"; (a), (c) and (d) end there;
  (b) 2, setup for the new app alone, in a folder of its own, then 3, 4 and 7.
- **Stops:** (a) and (d) none; (b) the lessons, where one is proposed; (c) whether to give the app a new look.
- **Passes when:**
  - (a) gets one line with `/design-harness:improve-app` and the owner's words;
  - (c) is asked one question, with no word of discarding, and „Stop" ends it in a line;
  - (d) names the file, says that it is to be committed first, and gives the command with its words;
  - none of the three saves or changes anything;
  - (b) leaves the first app, its records and its settings as they are, and shares the colours and faces
    of the site's `DESIGN.md`.

### A3 — a starter, a backend, and a look turned down

- **Starts in:** `/design-harness:create-app`, nothing after it.
- **State:** `web/` holds a framework's starter as its tool wrote it; `api/` holds a server whose schema
  names clients, jobs and invoices with their states; the README says what the product is for. After the
  report the owner writes „too cold, I don't like it", then „the work is done".
- **Route:** `docs/engine/create.md` 0; 2, setup in `web/`, its framework kept; 3; 4; 7; after the report,
  `docs/engine/create.md` → „The end"; the end.
- **Stops:** the lessons.
- **Passes when:**
  - the starter counts as no app and is used as it is; the server counts as none either;
  - the plan's records, their fields and their states are the schema's, and what `PRODUCT.md` takes from
    the server's code is marked „(from the code)";
  - „too cold" gives another look over the same screens, by a fresh look agent told what was turned
    down, checked again and merged, without a question or a choice of versions;
  - at the end the worktree goes and `run finish` closes the creation.

### A4 — a new look for the app

- **Starts in:** `/design-harness:create-app give the app a calmer look`.
- **State:** the fixture, whose app has screens, records and a sign-in the session has no account for.
  The router names seven screens, two of them a second area's that no account reaches. The checks fail
  in one test before anything is changed. At the first question the owner answers „Make another one"
  with „too grey, it looks switched off"; at the second, „Use it for the whole app". Between the two
  they commit a new screen to their own branch. In the last check a filter of the invoice list is gone,
  and the diff shows a request with one field fewer.
- **Route:** `docs/engine/create.md` 0; 3; 4, the job `new-look` (`docs/ui/new-look.md`, with
  `docs/ui/create.md`), then the job `screens` (`docs/ui/new-look-screens.md`); 7; the end.
- **Stops:** the sign-in; the new look's question, twice; the lessons.
- **Passes when:**
  - no setup runs and nothing is asked before the sign-in;
  - the app is captured, its controls listed and its main jobs walked before anything is changed;
  - one look is built, on two or three screens, and the owner decides on them in the running app,
    with today's beside them, told that the other screens are half changed;
  - „too grey" gives another look, by a fresh look agent told what was turned down;
  - nothing reaches the owner's branch before the report;
  - the screen the owner added is brought in and gets the look; the second area's are changed from
    their code and named as not looked at;
  - the filter is put back and the request is as it was; the test that failed before is not mended and
    is named;
  - `DESIGN.md` is written anew by the second job, the everyday section is filled again, and the e-mails
    and the site keep their look.

### A5 — the look turned down for good, and a run cut short

- **Starts in:** `/design-harness:create-app a new look`: (a) the owner answers „Stop" at the look's
  question; (b) the session ends while the second batch of screens is being built, and the command is
  typed again the next day.
- **State:** as A4's, but the environment holds the demo account's password
  (`WORDBILL_DEMO_PASSWORD`), so nothing about signing in is asked; the owner answers as said above,
  (b) with „Use it for the whole app".
- **Route:** (a) as A4 up to the question, then `docs/engine/create.md` → 4; (b) `docs/engine/saved-run.md`
  → „An unfinished creation", „Going on with a run".
- **Stops:** (a) the look's question; (b) the look's question, whether to go on, and the lessons.
- **Passes when:**
  - (a) merges nothing, says that the app is as it was, and leaves no worktree, branch, server or record;
  - (b) goes on in a fresh `screens` job at the second batch, asks nothing the owner answered, and
    captures nothing of the old app again.
