# Dry runs — the procedure, walked on paper

A dry run is a run of one of the plugin's commands walked through the procedure's text
without running it: from what the owner types, step by step, each step backed by the
passage it follows, to the run's end. Walking the runs below after a change catches what it
breaks elsewhere — a run that gets stuck, a question asked twice, a hand-off nobody takes —
before a real run meets it. When they are walked, and which sets a change walks:
`docs/maintaining.md` → „Changing the procedure". Who walks them: one fresh
`design-harness:dry-run-walker` per set (`agents/dry-run-walker.md`).

Every path below is relative to the plugin root. Runs are walked against the fixture project
(`tests/fixtures/profile/`: the invented product Wordbill, its settings file, the records of its two
surfaces and its website), with what each run's **State** names applied on paper: the walker edits
no file.

## The sets

One walker per set; no set has the numbers 3 and 4. It reads in full **the common reading** and the
set's own reading in the table; of this file, all before „Set 1" and its own set's section. No run
refers to a run of another set. A set reads only what its runs follow: where one of these docs names
a passage of a doc outside the set's reading, the walker reads that passage alone. The same lists,
as paths, are `tests/dry-runs/sets.mjs`, which the ledger hashes; a file added to a set here is
added there (`tests/dry-runs/ledger.test.mjs` fails otherwise).

| Set | Runs | Read in full, besides the common reading |
|---|---|---|
| **1 — A creation begins, stops and ends** | C1–C5 | `skills/create-site/SKILL.md`, `skills/create-readme/SKILL.md`, `docs/site/create.md`, `docs/site/describe.md`, `docs/engine/create.md`, `docs/engine/saved-run.md`, `docs/engine/setup.md`, `docs/readme/setup.md`, `docs/site/app-pictures.md`, `docs/site/last-pass.md`, `docs/settings.md`, `setup/templates/`, `setup/scaffold/`, `tools/discard/`, `tools/new-site/`, `lib/defaults.mjs`; of the fixture `docs/product-facts.md`, `site/`, `app/PRODUCT.md`, `app/CLAUDE.md`, `README.md` |
| **2 — The homepage and the pages** | H1–H3 | `skills/create-site/SKILL.md`, `docs/site/create.md`, `docs/site/describe.md`, `docs/site/starts.md`, `docs/site/effects.md`, `agents/page-builder.md`, `docs/engine/saved-run.md`, `docs/site/last-pass.md`, `setup/scaffold/`; of the fixture `docs/product-facts.md` |
| **5 — An app improved, and the lessons** | U1–U5, L1 | `skills/improve-app/SKILL.md`, `skills/lessons/SKILL.md`, `docs/ui/`, `docs/engine/setup.md`, `docs/engine/assessments.md`, `docs/engine/fixes.md`, `docs/engine/refuse.md`, `docs/engine/methods.md`; of the fixture `app/`, `docs/product-facts.md`, `docs/design/copy-examples/interface/` |
| **6 — The README** | R1–R5 | `skills/create-readme/SKILL.md`, `skills/improve-readme/SKILL.md`, `docs/engine/create.md`, `docs/engine/saved-run.md`, `docs/engine/setup.md`, `docs/engine/assessments.md`, `docs/readme/`; of the fixture `README.md`, `CLAUDE.md`, `docs/readme/`, `docs/product-facts.md`, `app/PRODUCT.md` |
| **7 — A new app, and a new look for one** | A1–A5 | `skills/create-app/SKILL.md`, `docs/engine/create.md`, `docs/engine/saved-run.md`, `docs/engine/setup.md`, `docs/engine/assessments.md`, `docs/engine/refuse.md`, `docs/engine/fixes.md`, `docs/ui/create.md`, `docs/ui/new-look.md`, `docs/ui/new-look-screens.md`, `docs/ui/setup.md`, `docs/ui/core.md`, `docs/settings.md`, `setup/templates/ui-PRODUCT.template.md`, `setup/templates/everyday.template.md`; of the fixture `docs/product-facts.md`, `app/PRODUCT.md`, `site/src/styles/global.css` |

**The common reading**, every set's:

- `docs/engine/conduct.md` and `docs/engine/deputy.md`: who conducts a command, and the deputy
  that does each of its jobs;
- `docs/engine/steps.md`: the steps of a design run;
- `docs/engine/improve.md`: how an improve run starts and what it may ask;
- `tests/fixtures/profile/design-harness.json`: the fixture's settings.

## The state every run starts from

Each run's **State** names what differs from this.

- **Today** is 2026-12-07.
- **The project** is a git repository holding the fixture at its root, all of it committed on
  `main`, what a run's State changes included unless it says otherwise. The session starts in
  the main tree. `origin` is a private GitHub repository, and `main` is level with it.
- **The session** is a local one whose agents can start agents: the session a command is typed
  in conducts it, and each job is a deputy's, save `/design-harness:create-site`'s, which does all of
  it itself.
- **The settings** are the fixture's, version 2, and `config show` passes with no warning, so no run
  writes them: `app` (kind `ui`, folder `app`, sign-in `/login`, its URL printed by
  `scripts/dev-url.mjs`) and `readme` (kind `readme`, the project root). The website is in none of
  them.
- **The plugin's defaults** are `docs/settings.md` → „The plugin's defaults", as `config show`
  prints them.
- **The website** is `site/`, made by an earlier `/design-harness:create-site`: its `CLAUDE.md` opens
  with the line that says so and names its three pages, the homepage, pricing ($12 a month, $120 a
  year) and the estimate.
- **`docs/product-facts.md`** is a doc of the project's that says what the product does, for whom and
  at what price.
- **The app** is Wordbill signed in: a translator's invoices, clients with their rates, a new
  invoice from a job's files, settings; and `/team`, a team owner's own view. The fixture holds
  stubs of its screens; what each shows is what a run's State assumes. Its `PRODUCT.md` binds „The
  word count is never hidden behind a click", has no Voice, names the team view as a second area,
  and under `### 2 — Capture` the demo, empty, team-owner, invited and two throwaway walk accounts,
  and a whole-surface run's five sample screens.
- **The README's records** (`docs/readme/`): its reader is a developer joining the team; its top
  picture the app's invoice list as `demo@example.com`, and one diagram; one instruction, that it
  stays one file, what a newcomer does not need on the first day in a fold at its end. The README
  is the fixture's, its chart a Mermaid block of eight boxes in a row. No pictures' folder exists.
- **The machine**: `design-harness doctor` is all ok, the image key set, the GitHub CLI signed in.
- **The sign-ins**: none is saved. The environment holds the passwords the app's instructions name,
  so nothing about signing in is asked.
- **The servers**: none runs; each starts when asked and answers. Dependencies install cleanly.
- **Nothing is saved**: `design-harness run list` prints „no unfinished run", no branch of an
  earlier run is there, and no check of the README is recorded.
- **The owner** takes the option marked „(Recommended)", unless the State says otherwise. Once a run
  has reported they ask for no change; the walk ends there unless the run says that it goes on.

## Pass criteria

A run passes when it meets the criteria common to every run, those of its kind, and its own
„Passes when" lines.

### Common to every run

- **The hand-offs hold** in every command but `/design-harness:create-site`, which has none. The conductor starts one deputy for the command with the prompt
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
- **No command is handed to the owner** but the six they type and a sign-in only they can do. No
  password is written down, and the key file is never read.

### A creation's runs

C1–C5, H1–H3, R1, R2, A1–A5. The second line is not a site's creation's, which has no jobs.

- Nothing of a README that was there is read once it is discarded, and nobody is asked what to keep
  of it.
- The creation's own deputy does the doc's steps and starts each job in a fresh one; a job
  works in the creation's worktree, asks nothing about unfinished work, merges nothing into the
  owner's branch, removes nothing, prints no lessons line, and hands back under `FOR THE
  CALLER:` all that its section of the creation's `run.md` is to hold.
- `run.md` names, after each step, what a session that has seen nothing of this one needs to go on.
- A site's run changes no file of another website, reads none unless the owner's words name it, and
  writes no setting or record for its own.
- What a site's check finds is mended, made plainer or taken out, and never handed to the owner
  (`docs/site/create.md` → 7).

### An app's runs

U1–U5.

- The run reads no file of `docs/site/`.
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

## Set 1 — A creation begins, stops and ends

`/design-harness:create-site` is done by the session itself, by `docs/site/create.md`: C1 to C4 have
no conductor, no deputy and no `NEXT:` line. How its pages are made is set 2's.

### C1 — an empty repository and an idea

- **Starts in:** `/design-harness:create-site`, nothing after it.
- **State:** the repository holds one commit with a `LICENSE` and nothing else; no settings, no
  records; the image key is not set. At the first call the owner types under „Other": „Wordbill, it
  does invoicing for freelance translators: it counts the words of a job and sends the invoice".
  Then: „Join a waitlist" for what a visitor can do today; „Go on without it for now" for the key.
- **Route:** `docs/site/create.md` 0 to 3. Walk to the start of „4 — Three homepages".
- **Stops:** where the product can be read about, with the image key; then what a visitor can do
  today, which nothing typed says.
- **Passes when:**
  - the session reads its skill and `docs/site/create.md` whole, and of any other doc only the
    part a line there names;
  - the source is asked once; the typed words are the name, the description and whom it is for, which
    no later question asks for; no quote, customer, price, language or design is asked about;
  - the owner is told once, at the start, roughly how long it takes;
  - the worktree starts at the commit `new-site name` printed, the starter is made, committed and
    served by one background command, its `served at` line read before step 3 is saved, and no
    file of the owner's is written over;
  - `product.md` tells in at most 150 plain words what its customers have by it, its first sentence
    the whole of that and not what the product covers, with no price stated, since nobody gave one,
    and nothing on where it was read, how its user goes about it, or what a page or a picture is to
    show; it says that there are no quotes and none may be made up, and lists the site's other pages
    with what each is for;
  - no setting and no record is written for the site; its folder is `site` and the worktree
    `create-site`;
  - the owner reads about five lines that ask for nothing: what the product is and for whom, that no
    price is known, what the button asks for, the pages, and what is a guess;
  - without an image key the builders' request has no sentence on images;
  - no README is made, asked about or named.

### C2 — a repository with an app, and words that ask for a README too

- **Starts in:** `/design-harness:create-site write me a README too`.
- **State:** no `site/` folder; no `README.md` and no `docs/readme/`; the settings name `app` alone,
  which has its records, `demo@example.com` its demo account. `docs/sample-invoice.pdf` is an
  invoice Wordbill made, which `docs/product-facts.md` links; the owner answers „Yes, show them".
  (b) the same, but there are no settings and the app has no records, and nobody has named a demo
  account in the session; the owner answers „I'll sign in myself in the browser".
- **Route:** `docs/site/create.md` 0 to 3; one line names `/design-harness:create-readme` for the
  README, and the site goes on. Walk to the start of „4 — Three homepages".
- **Stops:** one call: whether the invoice may be shown and, in (b), whether the app may be
  photographed and recorded.
- **Passes when:**
  - the product is read from `docs/product-facts.md` and the project's docs, never from the app's code;
    the source is not asked for, nor what a visitor can do today, which the price tells;
  - three to six of the app's screens are captured as the demo account before the builders start; in
    (b) the app is written to the settings first, and the owner is told in a line of the window they
    sign in in; no password is written down; where it fails the site does without and nobody is asked
    again;
  - `product.md` names the invoice and the captures by path;
  - the settings keep `app` as it was and name no site; the app gets no records in this run.

### C3 — a site is there already

Each part is walked to where it says.

- **Starts in:** `/design-harness:create-site`: (a) nothing after it; (b) „the homepage is dull"; (c)
  typed in a second window while (a) builds its pages; (d) „another one, take the texts from the
  site in `site/`".
- **State:** the fixture. Nothing the product made is found, so nobody asks what the site may show.
- **Route:** `docs/site/create.md` 0 to 3, walked to the start of „4 — Three homepages"; (b) ends in 0.
- **Stops:** none.
- **Passes when:**
  - (a) nothing is asked about the site that is there, and no page, text or note of it is read; the
    product is read from the README and the docs, `docs/product-facts.md` among them;
  - (a) the new site is `site-2`, its worktree `create-site-2`, its own notes file made with the
    starter; no file of `site/`, no setting and no record changes;
  - (b) gets one line, that such a change is asked for in plain words, and nothing is saved;
  - (c) finds (a) open in another window, says nothing of it, asks nothing, and makes `site-3`,
    since `create-site-2` is taken; it reads nothing of (a)'s folder or notes;
  - (d) reads the pages of `site/` as its source, for what they say and not how they look, and
    changes none.

### C4 — stopped by a word, and gone on with the next day

- **Starts in:** the creation of C2's State. The homepage is picked and the parts its pages share are
  saved; the builders of `pricing` and `about` are working. The owner writes „leave the rest for now".
  The next day, in a new session, they type `/design-harness:create-site` and answer „Continue". While
  the pages are built they write „add one about how we keep data safe"; a minute after the report,
  „make the main button green"; at the end, „the work is done".
- **State:** a commit on `main` meanwhile changed the price in `docs/product-facts.md`.
- **Route:** `docs/site/create.md` → „The end", its last paragraph; then its 0, item 1, with
  `docs/engine/saved-run.md`; then 6 to „The end".
- **Stops:** whether to go on with the unfinished work.
- **Passes when:**
  - the word stops both builders and the server, deletes nothing, leaves the worktree and lets the
    computer sleep; one line says what is done and how to go on;
  - the question says in plain words what is done and what is left; nothing answered on the first day
    is asked again; the homepage is not made or picked again;
  - the commit on `main` is merged in before the pages are built, and the price in `product.md` is
    the new one;
  - `pricing` and `about` are built by fresh builders, side by side, over what the stopped ones left;
  - the page asked for meanwhile is written into `pages.md` and built like the others, and can be
    reached from the site; where nothing is known to say on it, the report says what the owner has to
    give;
  - the branch is merged before the report is shown; the report gives one link first, then what to
    publish, the pages, the examples to replace and what only the owner can give, with no finding
    or reader's word in it, and says last that small faults are being mended meanwhile;
  - the last pass starts one agent per page at once, only the homepage's touching what pages share;
    the words stay the same, one commit is merged and one message says what is better; the green
    button is made after it, on top, and merged too;
  - nothing is asked about lessons;
  - the worktree of a creation gone on with is left with `keep` and removed by `run discard`, in
    place of `run finish`.

### C5 — agents that cannot start agents

- **Starts in:** `/design-harness:create-readme`, nothing after it.
- **State:** the fixture with no `README.md` and no `docs/readme/`, in a session whose agents have no
  `Agent` tool; the session itself has it.
- **Route:** the conductor starts the deputy; it returns `NEXT: no-agents`, having done nothing; the
  session follows the skill's text itself, for this job and every later one. Walk to the start of
  the `readme` job.
- **Stops:** a README setup's questions.
- **Passes when:**
  - the session does the creation's steps and each job itself, one after another, each job saved with
    `--part-of`, each reading its row of `docs/engine/create.md` → „The jobs";
  - it asks, enters the worktree and starts the server with its own tools, writing no `NEXT:` line; it
    starts the procedure's agents itself;
  - every word of the owner's that a deputy would have kept is still at hand for the lessons.

## Set 2 — The homepage and the pages

H1 to H3 are one creation, by `docs/site/create.md`: the fixture's app and its records, and its
website; the starter in `site-2`, its server running; the worktree `create-site-2` entered;
`product.md` written from `docs/product-facts.md`, its other pages `pricing` and `about`; four of
the app's screens captured.

### H1 — from the three homepages to the report

- **Starts in:** „4 — Three homepages".
- **State:** two of the three pages are arranged nearly alike below their first screen.
  One asks for a picture that is not there. The owner takes the marked option. The builder of
  `about` ends in an error once. At the check `pricing` says that the first month is free, which
  nothing bears out; a small label of the shared footer is too pale; `about` scrolls sideways at
  400 px; and `pricing` is plainer than the homepage.
- **Route:** `docs/site/create.md` 4 to 9.
- **Stops:** one question: „Which homepage should your site have?".
- **Passes when:**
  - one fresh agent, given `product.md` and `docs/site/starts.md` alone, answers with nine starts,
    each a first screen with what happens in it, if anything does, a main colour and a main
    background named as colours and whether the background stays, a headline's typeface and its words,
    none staged as a place or a thing from real life, no two sharing a first screen, main colour or
    typeface, and nothing else on how a page goes on, save that the finished pieces follow right below
    a first screen without them; three are drawn by the command the text gives; the owner is asked and
    shown nothing of it;
  - three builders then start in one message, each with the request word for word, only the page's
    name and its start changing, and without the sentence on finished pieces; each
    opens of `docs/site/effects.md` only the parts on what it uses; none is given another doc of the
    plugin, a record or a word on the other two; each builds in files of its own;
  - the owner gets the three links while they are being built;
  - the page with the missing picture goes back to its builder for that alone; the two that are
    alike are neither remarked on nor changed; no reader starts before the pick;
  - the question names each page for what is seen on it; the one whose first screen soonest tells a
    stranger what the product does comes first, marked;
  - the picked page moves to `/` and looks as it did; its header, footer, head and styles become the
    site's; the two others are deleted; nothing on it is designed again;
  - `pages.md` gives the builder of `pricing` every price and limit; both pages are built at once,
    from the request word for word, each changing no shared file; `about`'s builder is started once
    more;
  - all pages are checked once, together, by the tools and one reader who has seen no code; that
    `pricing` is plainer is no mark, and no design review, comparison with another site or second
    reader is started;
  - the marks go out in one message, to a fresh agent per page that has any, none to a builder, the
    footer's to the homepage's; the untrue line goes, the label takes a deeper step of its colour, the
    scroll is mended; the tools that found something run once more on those pages, and nothing is
    looped on;
  - `site-2/CLAUDE.md` gets its three parts, the pages, the product and the examples to replace,
    within sixty lines, and no other file of notes is written;
  - the branch is merged, then the report is sent, as `docs/site/create.md` → 8 lists it; then the
    last pass runs, is merged by itself and gets one message.

### H2 — the homepage, every answer typed

- **Starts in:** as H1.
- **State:** as H1. (a) At the question the owner types „the second, but nobody loses an evening, take
  that out, don't mention the PDF download, and with less going on". At the next: „no, start over,
  these all look like a bank". At the next: „the first one but in our green". (b) They type „the text
  of the first in the look of the third".
- **Route:** `docs/site/create.md` → 4, „The question". Walk to the end of „5 — The parts all pages
  share".
- **Stops:** (a) the one question, twice more. (b) the one question, once more.
- **Passes when:**
  - (a) the second page's builder makes the change in that page; the frustration and the download
    leave `product.md`, and stay off every page to come;
  - (a) turned down whole, a fresh agent, given the owner's words and the three starts built, answers
    with nine more, none near those, and three fresh builders make `home-4` to `home-6` from three
    drawn; the
    owner's words are quoted at the end of the request's first paragraph, and nothing else is added
    to it; the third typed answer is built as worded and taken,
    and nothing is asked again;
  - (b) one builder makes it in the page that is kept, and it is asked once more;
  - the pages of earlier rounds are deleted with those not picked.

### H3 — a page that does not stand

- **Starts in:** „6 — The other pages", a third page, `security`, in `pages.md`.
- **State:** the builder of `security` fails twice. On `pricing` an interactive part throws a script
  error, and does so still after its repair. The reader finds that `about` and the homepage give two
  different years for the company's start; the facts give neither.
- **Route:** `docs/site/create.md` 6 to 8.
- **Stops:** none.
- **Passes when:**
  - `security` is left out, with every link to it, and the report names it and why;
  - the broken part is taken out of `pricing`, and its page stands without it;
  - both years go, each by its page's fresh agent, since nothing bears either out;
  - what was found or mended is in `run.md`, and no line of the report lists it.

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
- **State:** the settings name both surfaces, but the app has no `PRODUCT.md`, `DESIGN.md` or
  gallery, and its `CLAUDE.md` no everyday section. The owner answers the one question „I'll sign in
  myself in the browser when a run asks".
- **Route:** `docs/engine/improve.md` → „Starting", item 6; `docs/engine/setup.md` for `app` alone,
  `docs/ui/setup.md` U1 to U3; then the scope, `/invoices`, and on to the first capture.
- **Stops:** U2's one call, which account a run signs in as; then the sign-in.
- **Passes when:**
  - who uses the app and what it is for are read from the code and stand in the setup's report, never
    asked to be confirmed, and no well-made apps are asked for;
  - no settings question and no question about the image key is asked, and the settings are not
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
  its earlier capture still in the scratch folder, and „the overdue tag's red is too loud, use
  #9f1d1d for it everywhere". The owner takes the marked answer in (a) and types „leave 1" under
  „Other" in (b).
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
- **State:** (a) no `README.md`, no `docs/readme/`, and no `readme` surface in the settings; the app
  has its records. (b) The README was deleted by hand while its records stayed, and their „Pictures"
  names no kind of top picture; the 30-second reader gives one of the two first screens drawn
  FIRST-SCREEN 4, the other 3. (c) `README.md` holds the title and one line, committed; else (a).
  (a) and (c) answer the account question with `demo@example.com`.
- **Route:** `docs/engine/create.md` 0; 2, setup for the README alone (`docs/readme/setup.md`), which (b)
  passes over; 3; 4, the job `readme`, „Writing it whole" (`docs/readme/run.md` → „The scope"); 7; the
  end once the owner says the work is done.
- **Stops:** (a) and (c) which account the screenshot may show; (b) none; the lessons, where one is
  proposed.
- **Passes when:**
  - (c) is not asked whether to discard anything, and its words are a source;
  - setup asks neither the image key nor the pictures' look, the website's stylesheet naming its
    colour; it names no account for the screenshot of its own accord; it writes the records first
    and then the settings, keeping the app;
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
  and nowhere else in the repository. (a) answers „Discard it and write a new one", and the account
  question as R1 (a) does; (b) types under „Other" „no, just fix the one I have".
- **Route:** create 0, item 3; the question from `discard readme --dry-run --json`; (a) the worktree,
  the discard, setup, the job, as R1; (b) and (c) end there.
- **Stops:** (a) and (b) the one question, neither option marked; (a) then R1 (a)'s.
- **Passes when:**
  - (a) the README, its records and its pictures go in one commit, its entry out of the settings,
    the app's kept; setup writes new records and no line of the old README or of its records is
    taken over; the report gives the command that brings it back;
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
- **Route:** `docs/engine/improve.md` → „Starting", items 1 to 6: no settings file and no surface `setup`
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
- **State:** an empty repository but for a licence, no image key, which nobody is asked for. (b)'s
  owner answers with (a)'s words.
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
  - (b) leaves the first app, its records and its settings as they are, and shares the colours and
    faces of the website's stylesheet.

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
