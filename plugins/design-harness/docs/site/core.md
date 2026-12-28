# The site procedure — the core

Read by every design run on a marketing site (a surface of kind `site`), after
`docs/engine/steps.md` — the steps every design run takes. Two kinds of run read it: **a
creation's jobs**, the homepage and each other page (`docs/engine/create.md`), which build a
page whole, with `docs/site/page.md` and, for the homepage, `docs/site/structure.md` and
`docs/site/look.md`; and **an improve run** (`docs/engine/improve.md`, `docs/site/improve.md`),
which works on what the site has. A page the owner asks an improve run to add is built whole
too, by `docs/site/page.md`.

It holds what the orchestrator does, under the shared steps' numbers and in their order: each
step here adds to `docs/engine/steps.md`'s of the same number. What only an agent follows stands
elsewhere, and its prompt names the doc and the sections: `docs/site/copy.md` (the words),
`docs/site/graphics.md` (pictures and motion), `docs/site/readings.md` (the blind readings and
the craft bar). The orchestrator opens those only where a line here says so. What an improve run
may change, and what it builds of what these steps find, is `docs/site/improve.md`'s.

Paths written `docs/…` are under the plugin root (`design-harness docs path <name>`). `<s>` is
the run's surface, and every value below — a record's path, a viewport, the dev server's URL —
is taken from the output of `design-harness config show` (`docs/settings.md`), read once at step
0; every `design-harness` tool that takes `--surface` is called with it. The site's records are
its `PRODUCT.md`, `DESIGN.md`, `IDENTITY.md` and the product facts
(`surfaces.<s>.records.product`, `.design`, `.identity`, `.facts`); the context root is
`surfaces.<s>.root`. The site's own rules for a run are `PRODUCT.md` → „Design-run
instructions": a rule under a heading naming a step (`### 3 — Diagnose`) is read with that step,
by whoever reads the step. Where `PRODUCT.md` or the product facts carry a rule an earlier setup
wrote and that has since been replaced, it is read as `docs/site/records.md` → „A `PRODUCT.md`
or product facts written earlier" says, and the prompt of every agent given the file says so.
The site reads no implementation skill of another surface; where its „Design-run instructions"
name a section of one, only that section is read, at the step they name.

„The app" is the product the site sells (the product facts' title names it), and „a picture of
the app" any picture of it on the site: a designed piece built in the page, a generated picture,
a real thing the product made that may be shown or an example (`docs/site/graphics.md` → „What is real in
it"), or — only where the project has a `ui` surface — a composed capture of its screen
(`docs/site/app-pictures.md`, which a run reads only then). „The judging viewport" is
`surfaces.<s>.viewports.judging`, „the phone viewport" the phone-wide one of
`surfaces.<s>.viewports.default` and „the wide viewport" the first of
`surfaces.<s>.viewports.wide` (where that list is empty, every check at it is skipped and the
report says so); „the judging width", „the phone width" and „the wide width" are their widths.

## Where a site run stops

A run asks the owner only this, each where the session lacks the answer, and stops nowhere else:

- **The homepage**, its page and its look together, in the homepage job alone
  (`docs/site/look.md` → „Where a site run stops").
- **A fix a binding rule blocks**, in an improve run (`docs/engine/steps.md` → 3 → „A P1 or P2
  finding whose recommended fix a binding rule blocks"): asked alone right after the synthesis,
  before anything is drawn for that finding. „Allow the fix here" sends the finding to the
  picture agent or to its section's screen at C as a named deviation for this run, and no record
  changes. In a creation the narrower fix is built, unasked.
- **The sign-in**, where an improve run captures the app (`docs/site/app-pictures.md` → „The capture
  command"). A creation's `homepage` job, unasked, signs in before anything else, as said there.
- **What `docs/engine/improve.md` lists** for an improve run beside these: which site, a setup's
  questions, what a catch-up cannot decide, whether an export of customers' words is read right, and
  the lessons at the end.

Everything else the run decides, and its report says. No argument, look, layout, screen, picture
or photograph is put before the owner to choose from outside the homepage job's one question.

**In a creation no flaw is left for the owner** (`docs/engine/create.md` → „No flaw is left for the
owner"): on each page but the homepage the run builds whole, and in what it changes on another, a
flaw a passage of the site's docs lets go on marked, stand or be only reported is fixed or replaced
instead, at step 6. The orchestrator reads that section before the build and gives it to the page's
builder.

**In an improve run one version is made of each thing.** Where its checks fail it is mended once
with their words; failing again, today's stays and the report says so (`docs/site/improve.md`).

## Who does what

The shared table's rows, extended for the site:

- **Capture** — takes the built page, the craft bar's pictures (`docs/site/readings.md` → „The craft
  bar, looked at", „The craft-bar store") and, in an improve run, today's pages before anything on
  them changes, and makes each set a reading reads. In a creation it also files the bar's crops
  after the homepage's commit (7).
- **Design review (Assessment A)** — in an improve run, resumed for the copy-fit pass; a page built
  whole it reviews once, as built (6).
- **Directions** — on a page built whole but the homepage, finds its idea and lays it out, as
  `docs/site/page.md` says; in an improve run, draws the sections' first screens (3 → „C"), once the
  synthesis has set which and the copy path is done.

| Agent | Step | Starts when | Its prompt names | Returns |
|---|---|---|---|---|
| Argument and copy | 3 | in an improve run, beside Assessment A; on a page built whole, in its one round (6), for its check alone | `docs/site/copy.md` → „The argument agent", „The copy evaluator" | the argument and what is wrong with how the page makes it, a note per section, the lines that change; later its check of the writer's page |
| Writer | 3 | the argument agent's notes name a line to change; never on a page built whole | `docs/site/copy.md` → „The writer", „The copy evaluator" | the lines with their runners-up; then one fix round, and the evaluator's reading of the final text |
| Copy reader | 3 | the writer's page is back, or, when no writer ran, the argument agent's return; on a page built whole, its one round (6) | no doc: only its files and questions | what the first screen and each heading say alone; per section, what it understood and what it flags |
| Picture | 3 | an improve run's synthesis marks a picture in a section no first screen is drawn for | `docs/site/graphics.md` → „A picture redrawn in an improve run", with the sections it names; `docs/site/pictures.md` | one version of each picture, in its section's mock |
| Interaction maker | 5 | in an improve run, the first screens are done | `docs/site/interactive.md` | an element, or none |

The agent only a new site has, structure, starts and returns as `docs/site/structure.md` says. An agent is handed
only what its section says it gets; the copy reader, which reads no doc, gets its files and
questions from the orchestrator, which reads `docs/site/copy.md` → „The copy reader" for them.

**What runs together.** In an improve run the argument agent starts beside Assessment A, and the
copy path follows it and may overlap A; after the synthesis the directions agent starts first,
then the picture agents one at a time, in the order of their sections on the page. In a creation
each job's order is its docs' own: nothing waits for a review of a page that does not exist yet
(3 → „A page built whole is not reviewed at the diagnosis").

**What the orchestrator reads itself,** beside the shared list: an interactive element at rest, in
two of its states and without script, beside the still (`docs/site/interactive.md` → „The check");
and each window of the homepage the owner picked (`docs/site/page.md` → 6), at most four pictures a
response.

It runs one git restore, the copy-fit pass's: it puts back the files that pass inserted lines into,
and no other.

## 0 — Scope and the user's notes

In an improve run, what the owner typed asks for, and how far it reaches: `docs/site/improve.md` →
„What the owner typed". A creation's job makes the page its name says, with its queue entry's note.
„A page made whole", below, is one a creation's job or an improve run makes that was not there.
Whatever the scope, two things are mended wherever they stand: a certain slip of language, and a
link the run broke (6).

A structural change — a page merged, removed, moved or added, a navigation item added or taken
out — is built only where the run is a creation, whose structure is taken unasked
(`docs/site/structure.md`), where the owner's note asks for it, or where a catch-up says
(`docs/site/sync.md`). Any other is a line of the report.

## 1 — Worktree and context

- **The dev server** is `surfaces.<s>.start` at `surfaces.<s>.url`, found or started as the
  shared step 1 says. The state the site is designed for is the one a production build serves:
  only the proof the company holds (`docs/site/records.md` → „Trust is content"). Where the site
  shows sample proof only under a development flag, the run starts its server with that flag
  off, as the site's „Design-run instructions" or the file they name for the mechanics say it is
  turned off; where they do not say, the samples are captured as served but judged as absent: no
  section, argument or composition rests on them, and the report names the flag and its samples
  to remove (`docs/site/records.md` → „Testimonials are real or unpublished").
- **Whether the product facts are current** is checked in an improve run with a note that is not
  itself a catch-up. Read the stamp at the top of the product facts by
  `defaults.facts.stampPattern`. Where the project has a `ui` surface, run `git log --no-merges
  --oneline <sha>..HEAD -- <the root of each ui surface>`, each root's `CLAUDE.md` left out
  (`':(exclude)<root>/CLAUDE.md'`: the plugin's runs write its everyday section; `<sha>` the
  stamp's `sha` group); where it has none, the stamp is the owner's dated word, and it is behind
  when its date is more than `defaults.facts.maxAgeDays` days old. A stamp the pattern does not
  find, or one with no commit while there is a `ui` surface, counts as behind — but where
  `design-harness sync-check --surface <s>` says `in-step`, the facts are current. The run
  refreshes nothing: when they are behind it goes on with them as they are, and its report says
  so in one line, naming the commits or the stamp's age and `/design-harness:improve-site`,
  which typed alone brings the facts and the pages up to date together (`docs/site/sync.md`).

## 2 — Capture

- **Only the site, served from this tree.** Every capture, walk and check — a page, a path, a
  redirect — is made on this tree's dev server or a local build of it. The deployed site is
  never fetched: it lags the tree the run is changing.
- **No account** (a marketing site signs no one in), the state its start command serves in place
  (step 1).
- **The phone viewport always**, beside the judging one.
- **The interactive parts are sequences** (a question flow, a form, a newsletter signup, the
  header's menus, a fold): each is walked by the plugin's walker, `design-harness site-walks
  --surface <s> --base <url> --pages <the run's pages>`, never a hand-written loop. It finds the
  parts on each page itself and walks every form and flow twice — the first option at every
  choice, then the last — from its first screen past the last answer, filling its fields with
  plausible values and shooting each screen at the viewports; it opens the header's menus and
  the disclosures; it prints one line per file and a manifest. It never sends: a form is walked
  to the point of sending, and its sent state is named not walked. What it could not get through
  — a flow whose primary button changes nothing, a press that leaves the page, a part hidden at
  a width, a branch neither the first nor the last option opens — is named not walked with the
  walker's reason, in the capture list and the report, and is not judged.
- **Scroll through a page before a full-page capture** — a picture that animates into view shows
  its rewound start until it has been in view. A page with a part the scroll drives (a seam between
  two sections, a hero that opens into the next section, a part whose state it changes) is captured
  whole with `--reduced-motion` beside the capture's other options, where each such part is drawn
  once and holds nothing; how it moves is judged from its film (`docs/site/graphics.md` → „Graphics
  built in the page, and their motion").

## 2b — The site inventory

The shared step 2b for a site, written down before the diagnosis. Step 2c is skipped; in a run on
one page, 2d still runs, the siblings being the other pages built on the same layout. Of a page the
run builds whole, items 2 and 6 are left out: there is nothing on it yet. A creation's `page` job
looks first in the creation's folder, in `next-<page>/`: an inventory or a direction that stands
whole there is taken, and its agent is not started, save where a word of the owner's that it does
not reflect changes it (`docs/site/page.md` → 6).

1. **Visitor sources** for this page (search terms, the sales call, a link) and what each
   arrival already knows. The page's words, links and landmarks in rendered order come from
   `design-harness page-text --surface <s> --base <url> --pages …` — never a hand-written HTML
   stripper.
2. **Claims and their proof.** Every sentence asserting something about the product or the
   company, beside what on the page or in the repo proves it. A claim without proof is a
   finding; a proof the company holds but the page omits (a real testimonial, a public
   changelog) is a finding of the other kind.
3. **The trust list** (`PRODUCT.md`'s „Trust is content" list), item by item, present or absent,
   and who runs the site (`PRODUCT.md` → „Capabilities and Constraints"), present or missing
   where the visitor looks for it. Present or absent is read in `PRODUCT.md`, not on the page: a
   trust item `PRODUCT.md` writes absent (proof the company does not hold) goes to the report as
   an item for the owner to collect, never to the page as a section to fill
   (`docs/site/records.md` → „Trust is content"); one `PRODUCT.md` holds that the page does not
   show is a finding of item 2's other kind; who runs the site, missing where a visitor looks
   for it, goes to the report (7 → „Facts the site does not show"), never to a section or the
   first screen; an operator's line used as a proof (a founding year, „years in business", a
   company section on the homepage) is a finding.
4. **The conversion path**: every door on the page (sign-up, contact, a free tool), in order of
   commitment, and whether the page ends on one.
5. **The product, from the product facts** — never from the site's own copy, which is what
   earlier runs wrote: what this page should carry, area by area.
6. **Every section captured alone** at the judging viewport, whole (`docs/site/readings.md` →
   „Every section is read blind, whole" says how; not cut from the full-page capture), **every
   picture of the app cropped alone** from the judging capture and beside the picture nearest to
   it on the page, and **the header alone**. The sections, the pictures and the page's slices
   are taken in one call per page, each a named group: `design-harness mock-shots <dir>
   --surface <s> --base <url> --pages … --viewports <the judging viewport> --slices --element
   "sections=…" --element "pictures=…"`, the classes read from the role index at the head of the
   stylesheet's component layer. The header is taken at the judging and the phone viewport, at
   the top and after the first scroll: `design-harness app-shots` without an account, a `scroll`
   step past the first screen and a `shot` per state, cut with `design-harness crop` from the
   header's box, read at the top and once stuck with `design-harness measure --select` on its
   root element; the craft bar's headers are read from the first slice of each site's homepage.
   **A picture of the app shown only in a walked state** of an interactive part (a tool's
   result) is not on the page at rest: it is captured in that state with `design-harness
   app-shots` without an account — a states file whose steps answer the part's questions as its
   walk did, then a `measure` step on the piece and a `shot` — and cut from the measured box;
   step 6 captures the built one the same way. Where the walker did not reach the state, the
   piece is named not walked, is not redrawn, and the report says so. The inventory lists the
   pictures of the app.
7. **The craft bar, captured.** In every run that reviews or draws a page the capture agent takes
   each craft-bar site's homepage into the run's craft-bar snapshot, and the parts the run's
   readings need (`docs/site/readings.md` → „The craft bar, looked at", „The craft-bar store"). They
   say how well made a page must be, never which pages or sections it has. **In the homepage's job**
   they are taken for the pages after it, and nothing waits for them. The capture agent works beside
   the rest of the job (`docs/engine/deputy.md` → „The rest"), every site's `home` first and then
   the crops with their films. Where it is still at work once the three homepages are ready to be
   shown, it is stopped; after the pick it is resumed, or a fresh one given the same snapshot, and
   takes the picked page before its move (`docs/site/page.md` → 5), then what the snapshot still
   lacks.

## 3 — Diagnose

- **A page built whole is not reviewed at the diagnosis.** Neither Assessment A nor Assessment B
  starts at step 3, no section or piece is read, and no before score is recorded: there is no design
  to judge, the site's starter page and a page that carries only its frame included. The page's
  agents start as their docs say, and none waits for the craft bar's captures. Step 4 prints that it
  is a new page. Step 6 runs Assessment A on the built page once (what of it on the homepage: 6),
  with no before captures and no before findings, by its card, the page's idea and what each section
  shows and does: it scores nothing, no score is recorded, and step 7 prints none.
- **Assessment A** (an improve run's diagnosis) also gets the product facts (what the visitor
  has today, the benefits and their ranking, what the product never does, the checkable
  numbers), `IDENTITY.md`, whose fixed core binds its proposals, the section and header crops
  beside the full-page captures, `docs/site/page.md` → 3 → „Each section makes its point to a
  visitor who skims", and `docs/site/readings.md` → „Every section is read blind, whole", whose
  tests it judges each section by. It loads no implementation skill beyond a section the site's
  „Design-run instructions" name under step 3. Its improvements are ranked by the outcome
  `PRODUCT.md` names — for a site, a sceptical visitor taking the next step — and a change that
  would make the page more convincing is a finding even when nothing on it is broken. It judges
  how the copy sits in the design — its length beside a picture, its hierarchy, a section that
  reads text-heavy — and writes no replacement line: the lines are the writer's. Beside its
  return (`docs/engine/assessments.md`) it gives:
  - **one line per section** — keep, fix or recompose, with why — judged from its crop, at the
    size a visitor reads it: a full-page capture shrinks a section to a strip in which a block
    standing apart looks tidy. A „fix" is a page-local finding; the „recompose" marks come
    ordered worst first, and are built as „C" (below) says. A section marked only for its words
    — what it tells — whose heading or lead the copy path changed is a copy finding instead, which the copy-fit pass re-judges.
  - **one line for the header**, the frame every page shares, judged the same way beside the
    craft bar's: keep, fix or rework. What is built of it: `docs/site/improve.md` → „What the
    diagnosis has built".
  - **A structural proposal** names what the visitor gains (pages they no longer open before
    they meet the argument's leading proofs, a page that only lists other pages gone) beside
    what it costs: each URL that goes, with what reaches it from outside the site (search, links
    from the product and its e-mails, shared links) and the 301 it needs as the site's
    „Design-run instructions" say redirects are made (else as the site's framework makes them),
    the code tied to the page, and the length it adds to the page that takes its content. A
    navigation label reworded is a copy change, the writer's. Whether it is built: „0 — Scope
    and the user's notes".
- **The page's sections, read as a sequence.** A section judged from its crop passes alone where
  a page repeats one heading, lead, link and picture in section after section. So A also returns
  the shared step's list (3 → „On a page read top to bottom as sections"): what carries each
  section, its parts in order, what each claims beside its heading, and the page-level finding
  where more than half of the body — the sections between the hero and the close — is one
  pattern, the same parts with only their placement changed. Step 4 prints that list.
- **Assessment B:** a picture of the app shows the app's screen, so a „card inside a card" on
  one is expected; that finding, and a detector finding that is the look as picked (below, „The
  „Refuse" list on this site"), is not counted as a defect: it is left unfixed and named in the
  report (`docs/engine/steps.md` → 7).
- **The readings of today's page**, beside Assessment A, in an improve run: the picture reader on
  every picture of the app (below, „The readings, and who acts on them"). No section reader runs: A
  judges each section by its tests.
- **The copy path — from notes to lines.** It runs in every run but one whose note names only
  pictures, where only the words inside the pictures are checked. Its order in an improve run
  (the words of a page built whole are read and mended as `docs/site/page.md` → 6 says):
  1. **The argument agent** returns its notes and the lines that change. Where no line changes, no
     writer starts, save for what 3 or 5 marks.
  2. **The writer** writes them as one piece.
  3. **The page is checked once**: in one message, the argument agent resumed for its check, and the
     copy reader on the whole page.
  4. **It is fixed once**: every mark goes back to the writer in one fix round, and the argument
     agent checks the lines it changed against the facts.
  5. **The final text goes through the evaluator once** (`docs/site/copy.md` → „The copy
     evaluator"), run by the writer, or by the argument agent where none started: on a page
     the run reviews, every heading and lead as it would ship, kept or changed; else the
     changed ones alone.

  A line still marked after it is printed at step 4 with that check's words and built — save a
  line the argument agent still finds untrue to the product facts or to the trust slot it
  states, which is left out, today's line standing where the page has one and, where it has
  none, the line listed as an open question at the report's end. Where the evaluator could not
  run the lines are „not evaluated", and the report says so in one line. A wording the owner
  dictates is used as given (`docs/site/copy.md` → „The writer" → „What the owner's words
  change"). The orchestrator passes on what one agent returned to the next, by its file, and
  never rewords it. The copy examples a language lacks are filled first (`docs/site/copy.md` →
  „A language without examples").
- **A page built whole has a description**, never asked: its builder writes it with the page, and
  again where the one round changed what it rests on (`docs/site/copy.md` → „A page's description").
  A run that builds no page whole writes none.
- **The copy-fit pass — Assessment A on the new lines, before the synthesis**, in an improve run
  whose copy path changed or cut a line. A judged how today's lines sit in the design; the
  synthesis decides on the lines the writer returned. It runs once, when the copy path is done
  and both assessments have returned, page by page; a section the note already sends to C is
  skipped, since its screen carries the lines.
  1. **The capture agent**, given the list of the sections whose heading, lead or caption
     changed, puts each changed line with Edit into the file in the run's tree that holds it —
     the page, a component it renders, or a content file — as the copy path left it, a cut line
     taken out. It screenshots those sections at the judging and the phone viewport (an
     interactive part's with `design-harness site-walks`) and returns the files it edited. It
     edits only a file `git status --porcelain` shows unchanged before it starts, so no
     uncommitted work is lost; a section whose file was already changed, or a line Edit cannot
     place, is named unjudged, in step 4 beside its line and in the report's „not judged" list.
  2. **The orchestrator puts each of those files back** with `git checkout -- <file>` (its
     literal path), never a file the agent did not name, and checks that `git status --porcelain
     <surfaces.<s>.root>` lists none of them, so step 2's captures stay the before state and the
     build sets the lines from the spec. It runs the restore itself, as the session that holds
     the tree, since an Edit back would turn non-breaking spaces into plain ones. Where the
     restore is refused, the run ends there, an error and not a question: it reports the files
     still changed.
  3. **Assessment A is resumed** with those screenshots beside the before captures of the same
     sections (past ~250k `subagent_tokens`, a fresh agent with its first prompt, its findings
     and the new screenshots). It re-judges only how the copy sits in them and returns each of
     its findings there, its section verdicts included, as covered, still open or newly caused
     by the new lines. It writes no line.
  4. A section the new lines make too heavy goes back to the writer once, as a note for that
     section; the evaluator and the argument agent's check read the rewrite once, and where it
     fails one, the build uses the line that passed. A line the owner dictated keeps the
     finding, printed beside it. The pass changes the findings the synthesis works from, not the
     score.
- **Synthesis**, once the copy-fit pass is done where it runs. It sets, by
  `docs/site/improve.md` → „What the diagnosis has built", which fixes are built, which sections
  are drawn at C and which pictures are redrawn. The page keeps its argument.
- **A picture marked to redraw.** Marked are the pictures a note asks to have redrawn and
  those the picture reader or a finding of A fails; an interactive element is remade as
  `docs/site/interactive.md` → „When it runs" says. In a section drawn at C it is redrawn in
  that screen, from its own brief; any other is the picture agent's, one agent a section, in
  this order:
  1. It returns the words of its pictures; the argument agent, resumed, answers on them
     (`docs/site/copy.md` → „The words inside a designed piece are copy"); it is resumed and
     returns each piece in its section's mock, polished, captured and copied for the readers.
  2. The orchestrator runs the picture reader on each. A photograph or a painting, which is no
     picture of the app, has the section reader on its section's screenshot instead.
  3. What fails goes back to the agent once, with every reader's words, and is read again. A
     piece that fails again, or whose words are still untrue, is not built
     (`docs/site/improve.md` → „A picture, redrawn once").

  A version that passes is built, and printed at step 4 with its reader's words.
- **Before an improve run draws a screen or redraws a picture it looks at the craft bar**, from its
  snapshot (the builder of a page made whole: `docs/site/page.md` → 5): what the drawing agents take
  from it is ambition and finish (`docs/site/readings.md` → „The craft bar, looked at").
- **C. The page's first screens**, in an improve run alone: a page built whole is drawn once, in the
  site's code (`docs/site/page.md` → 5). Each is one screen at the judging
  viewport per section, in an HTML mock in the scratchpad, with its real copy in the page's language
  and its pictures from their briefs (`docs/site/graphics.md` → „Every picture of the app starts as
  a brief", „A picture of the app on a first screen"), and C draws only the sections
  `docs/site/improve.md` → „A section, redrawn once" names. The directions agent draws each once, in
  the site's own stylesheet, from the section's words and briefs rather than from today's
  arrangement, with no comp round before it; the rest of the page keeps its composition. A note that
  asks for an interactive element, or for one picture, draws no screen.

  The agent checks its own screens first: how much each asks the visitor to read, no two
  pictures showing the same thing (`docs/site/graphics.md`), every ground and
  text at its floor, no horizontal scroll at the phone width. Then the readers read them
  (below), the words inside their pieces having gone through the copy checks.
  A screen that fails, by a reader or by the gallery's floor, is drawn again once with all their
  words together and read again; one that passes is built, its captures linked in step 4's
  print; one that fails again is not.
- **The readings, and who acts on them.** The agent that captured the pictures prepares each
  reading as its section of `docs/site/readings.md` says; the orchestrator runs it, having read
  that file's „Every picture of the app is read blind", „Every section is read blind, whole" and
  „Judged against the calibration gallery, not counted", which say what fails, and prints the
  reader's words beside the picture they are about.

  | Reading | Read when | What follows |
  |---|---|---|
  | Pictures of the app, one by one (`--question piece`) | the diagnosis; in an improve run alone: each piece at C or from the picture agent, and the built page | a failing piece is marked to redraw, is redrawn once by the agent that drew it, or is a miss (6) |
  | Sections (`--question section`) | in an improve run alone: every screen at C, after its pictures' reading; every section of the built page; the section of a photograph the picture agent made | at C the agent that drew it recomposes it once, keeping its copy, with another picture or none (one of the app or another business's first drawn again from its brief) where its picture has a stock idea, reads as another business's or misses the heading (`docs/site/readings.md` → „A section fails"); where it fails only for what its heading does not say, for a heading that says something else than a picture with an idea of its own shows, or for the length of its heading and lead, the cure is the copy path's, a changed line or a heading of its own. A lead the reader's three seconds show only repeating the heading and the picture is cut before the spec, and the cut printed. A photograph its section fails for is made once more, of another thing where its idea is stock or it misses the heading |
  | The gallery (`--question gallery`) | the screens at C | a screen below the floor is drawn again once; everything else is printed |

  A reading of a picture nobody can prepare, or whose call fails twice, is named as not taken.
  A page built whole gets none of the three: its readers are `docs/site/page.md` → 6's.
- **The identity's open layer** (`IDENTITY.md` → „Fixed and open"): the fixed core binds every page
  of the site and every improve run, with what `PRODUCT.md` → „What binds every design direction"
  fixes. Above it everything is open: the rest of the palette, the type's weights and scale, shape
  and depth, which sections exist and in which order, what carries each, the page's length, how the
  header, the heads and the close are arranged, the stagings and the pictures, what moves and how
  sections meet, whatever `DESIGN.md` says today's pages never do, the owner's own decisions aside;
  the atmosphere, stagings, graphics and picture style it records are examples. A page built whole
  may use them or bring new ones, named on its card as new; an
  improve run changes what its findings name. A new colour, ground or depth a page brings for its
  own sections is a new treatment with one job, and a new colour keeps its one job on every page
  that carries it; a value every page shares — a type step, the pieces' shadow, a corner — changes
  on its shared token, so every page takes it and the site keeps one identity; what decorates a
  designed piece takes `IDENTITY.md`'s palette. The homepage job, which opens the look, writes the
  core with its build (`docs/site/look.md`).
- **Passages a project overrides.** A project's „Design-run instructions" may override named
  passages of the plugin's direction and principle docs (`docs/engine/directions.md`,
  `docs/site/persuade.md`) and items of the „Refuse" list (`docs/engine/refuse.md`) its brief
  earns, each named with the file it stands in and what replaces it; read them at this step. An
  override holds wherever the run reads the passage, the roll's own output and the SURFACE RULES
  it prints included, and the agents that read the passage get the override with it.

  **The „Refuse" list on this site.** Every treatment `IDENTITY.md` records is earned as recorded,
  and in an improve run what the site's stylesheet as built does is the incumbent's, though the list
  names some of them (soft rounded cards, icon-heading-text cards) among its defaults
  (`docs/engine/refuse.md` → „Earning an item"). Every other item the project's „Design-run
  instructions" do not name as earned stays open to a page that names it on its card, with why it
  uses it, or a first screen that shows it. An item the project bans is earned by nothing: one the
  instructions ban, or the one `PRODUCT.md` → „What binds every design direction" holds. **A
  detector finding is the look as picked** where it is on an earned item, or on a treatment of the
  look being built or kept (a colour, a gradient, a glow, a blur, a face, a ground) where what it
  faults is that treatment being there and not a reading it fails (contrast, in every state the
  element can stand in and not only at rest; size; overflow). That look's treatments are those of
  the build's design record: the card of a page built whole, a first screen, a redrawn piece's
  brief, comp and mock, and what `IDENTITY.md` records. Such a finding is left unfixed and named in
  the report, and is never a miss. A finding on an item the project bans is a defect, but on the
  homepage a creation's owner picked and in the frame taken from it, where it stays.

## 4 — The recommendation

The print is a message, never a question, but for a stop of „Where a site run stops". After the
before score it holds, beside the shared list:

- **The page's argument:** the belief it leaves and its proofs in order, with what is wrong with
  how the page makes it, or one line saying it holds. On a page the run built whole:
  `docs/site/page.md` → 4.
- **The lines with their runners-up.** Every changed heading and lead as the writer ranked it —
  the line the run builds, then its runners-up under it, with any mark the copy path left on it
  („not evaluated" included) and any copy-fit finding still open on its section — so the owner
  can name a runner-up afterwards and have it swapped without another run.
- **Copy.** Every line passes the substance test (`PRODUCT.md` → Voice) and rests on a fact in
  the product facts, or, where it states proof the company holds, on its slot of `PRODUCT.md` →
  „Trust is content", in that slot's words; a line that needs one marked there „Open — needs the
  owner" is left out, never filled with a stand-in, and listed as a question at the end of the
  report. Evidence the argument needs and nobody has yet — a customer's own words, a
  real case walked through, a number worth stating
  — is never stood in for either (what a picture lacks is made as an example: `docs/site/graphics.md` → „What is real in it"): it goes to the report's **content to make**; the page ships
  without it, keeping no section or place for it (`docs/site/records.md` → „Trust is content").
- **The list of the page's sections**, after A's section verdicts.
- **What was drawn:** each first screen and each redrawn picture, linked, with its readers'
  words, and each that failed twice and is not built.

**„Good as it is"** ends a run whose review found nothing worth changing within what it was
asked. What such a run left in its tree — the copy examples — is committed alone on its branch
and merged.

**Moving pictures.** The site's pictures may move, so the shared step 4 → „A generated moving
picture is built as its still" applies, its clip paid for only on the owner's word, save the loop
of a depth picture and a video section's generated loop, made in the run (`docs/site/pictures.md` →
„Depth pictures", „Video sections"). How the app itself may be shown is `PRODUCT.md`'s pictures'
rules. A video section of the owner's footage, an app reel, a stock clip or a generated loop is
built with the screen that carries it, with no question of its own.

## 5 — Build

- **Interactive elements**, in an improve run, before the spec is written, once the first screens
  are done: `docs/site/interactive.md`, read whole here; a step before this one that names its „When
  it runs" reads its opening and that section, and nothing more of it. A fresh agent looks for
  something the product has or makes that a buyer would lean in to read, and, only where there is
  such a thing, makes a section of the page something to use. „None" is an ordinary answer. A run
  that draws no first screen skips it, save for a note that asks for one or a catch-up that marks
  the one there to redraw. **A page built whole has no such step**: what moves on it or answers the
  visitor is what its card names, built with its section.
- **The spec.** On a page built whole it is the page's card (`docs/site/page.md` → 5): its builder
  makes the pictures, cuts and motions below and writes the records at the list's end, each as its
  item says, and nobody writes a spec first. In an improve run the target of each section is the
  first screen that passed, named with its mock file; of a redrawn picture, its section's mock; of
  an interactive element that stays, the element in place of either (`docs/site/interactive.md` →
  „On the page"). Every other section of an improve run is today's, with its fixes. The spec holds:
  - **the lines** as they last stood at step 4;
  - **each seam** between two sections, with its form, colours and depth, as one part of the page's own;
  - **each motion** those screens carry, by the line the agent that built it returned, standing
    at its final frame under reduced motion;
  - **each picture of the app** in the form its screen or mock shows, with its brief, from which
    its provenance comment starts (`docs/site/pictures.md` → „Provenance"; for a generated
    picture, on the component that places it, beside its sources record; for a composed capture,
    `docs/site/app-pictures.md` → „In the build");
  - **each generated picture**: its render is the asset, prepared and not rendered again —
    `design-harness prepare-web` (`--width`, `--alpha-quality` and `--alpha-floor` for a cutout)
    into the site's served public folder under 120 KB, recorded with its lettering's check in
    its kind's sources record, its `aria-label` saying its lettered words, and its style written
    into the image styles (`surfaces.<s>.records.imageStyles`): a style file from the pictures'
    prompts with the approved pictures as its reference images, one style serving every
    generated picture of a kind, so a later picture and any motion match them
    (`docs/site/pictures.md` → „Styles", „Photographs", „Records beside, never in, the served
    folder"). Where a photograph takes the place of a picture of the app, that piece's markup
    and its provenance comment go with it;
  - **each real thing the product made**: its crop, prepared with `design-harness prepare-web` into
    the served public folder, its `aria-label` saying what it is, and its source, its cut and the
    facts' „May be shown" line in its kind's sources record; an example likewise, a file for each,
    its prompt or its HTML in the record in place of that line, marked „example, made by the run";
  - **each video section** with the cuts its mock carries, copied as the footage tool made them
    and recorded in the footage's sources record, never prepared again or given a style
    (`docs/site/pictures.md` → „Video sections"); a field drawn in code has no asset and no
    style;
  - **one more acceptance criterion:** the page makes its argument, its proofs in their order;
  - **the records the build rewrites** besides `DESIGN.md`: a component's header comment, the
    copy examples the run filled, and every record the site's „Design-run instructions" name as
    describing what is built, as descriptions of what now ships; on a page built whole, those
    `docs/site/page.md` → 5 names. A build that changes the canvas token also writes its value
    as the colour `canvas` in `DESIGN.md`'s frontmatter, in the same commit (`docs/settings.md`
    → „`DESIGN.md` (`design`)"), so later runs measure grounds against the canvas the page has.
- **What stands for a page outside the site** — in a search result, a browser tab, a shared
  link. The spec gives each page built whole three things in its head, the last two read first
  with `design-harness page-text` (its `TAB ICON` and `SHARE PICTURE` lines):
  - **its description**, as its builder wrote it;
  - **a tab icon**, where the site has none: one SVG in the site's served public folder, linked
    by the frame every page shares. It is the product's mark, drawn as the site's „Design-run
    instructions" (or a file they name) say a build draws it, else as the site's layout sets it;
    where the site has no mark, or it cannot be made out at 16 px, the first letter of the
    product's name in the look's colours, drawn as a path after its display face (a `<text>`
    takes whatever face the visitor's computer has) and recorded in a sources record of its own
    kind as drawn by a design run in place of a mark. An icon the site has stays;
  - **the tags of a shared link**, where the site's configuration or its records state its
    public address: the page's title, its description, its address and its picture (`og:` tags,
    and the large card), each address absolute. The picture is `share/<the page's stem>.jpg` in
    the served public folder, 1200 × 630, which step 6 takes of the built page. A site that
    makes its share pictures in a way of its own keeps it. Where no address is stated, the tags
    are left out, nothing is asked, and the report says so (7).
- **A frame change siblings share** is also an edit to the shared layout component and its
  header comment. **A site-wide change** is the shared step 5's three-part deliverable with the
  site's parts: the stylesheet with its role index (the token source), the rule in `DESIGN.md`,
  and the redone checks that attach to it, as the site's „Design-run instructions" name them
  (else the checks of `docs/site/records.md` and `docs/site/verification.md`).
- **Consecutive builders:** the first also takes the hero. Of phases built side by side
  (`docs/engine/steps.md` → 5), the parts are the page's sections, each a component of its own
  whose layout stands in its scoped style block (`docs/site/records.md` → „The code's rules");
  the shared classes, their lines in the role index and the page that places the sections are
  the first phase's, `DESIGN.md` and the other records the closing phase's.
- **The implementer** reads the site's „Design-run instructions" and the files they name for the
  mechanics and `docs/site/records.md`, on every build; `docs/site/pictures.md` on a build that
  makes or places a picture (with `docs/site/app-pictures.md` where it places a composed
  capture); `docs/site/graphics.md` → „Graphics built in the page, and their motion" where the spec lists a motion or a seam; and `docs/site/interactive.md` → „On the page" where it places an
  element, which has it return that element's `states.json`. In an improve run it also reads
  `DESIGN.md` and `IDENTITY.md` as the surface's implementation skill; on a page built whole,
  `docs/site/page.md` → 5 → „The implementer".
  - **What was drawn is its own design record:** a redrawn picture and a first screen are built
    as their mock, comp and brief have them, in the form they were made in, and what `DESIGN.md`
    says of the pieces and sections they replace binds them nothing. The closing polish pass
    (`docs/engine/assessments.md` → „Polish") preserves that record and reads it for agreement
    in place of `DESIGN.md` there, and so does the detector run (`docs/engine/steps.md` → 5): a
    „card inside a card" on a picture of the app, or a finding that is the look as picked, is
    left unfixed and named in the report; any other is fixed, save one whose fix would change
    the ground, picture or staging that was drawn: that one is left unfixed and named, for step 6.
    The prompt names the treatments and items that are earned (3 → „The „Refuse" list on this
    site") and gives the card, screens, briefs and mocks the look is read by.
  - It runs the surface's checks, `surfaces.<s>.checks`, in order, before it reports, save one
    building a phase side by side with others, whose checks the next phase's implementer runs.
    It measures a ground's or a gradient's strength with `design-harness lightest-pixel …
    --stats --grid N`, never a hand-written pixel probe.
- **The owner's reactions.** A section, a picture of the app or a graphic built in the page
  that the owner turns down for how finished it looks (cheap, unfinished, amateurish or the
  like), at a stop or after the build, is proposed by `/design-harness:lessons`
  (`docs/engine/steps.md` → 8) for the calibration gallery's `wireframe-like/`, cropped whole
  at the judging width, with its `README.md` line (the picture, the owner's words, the date).
  What the owner merely did not pick, and a section turned down for what it says rather than
  how it looks, is not filed. A sheet the owner supplies or names as liked or disliked is
  filed as `docs/site/look.md` → 3 → „A round turned down" says, or after the build as
  `docs/engine/steps.md` → 8 → „Where each learning goes" does; nothing else is filed as a
  reaction's picture.

## 6 — Verify

The capture agent takes the after captures first, and with them each measurement below, returning
what the tools printed. Everything a line here calls **a miss** is a miss of the fix rounds
(`docs/engine/steps.md` → 6, item 4). Everything else is reported under its page, and nothing is
changed for it — but on a page made whole, where every flaw is a miss (`docs/engine/create.md` → „No
flaw is left for the owner"; on the homepage, `docs/site/page.md` → 6).

**A page made whole is checked once, by these and nothing else**: its words and, on the homepage,
each window by the run itself (`docs/site/page.md` → 6), their slips of language, what stands for it
outside the site, and the links (below); but for the homepage, its one design review, the count of
its sections from the thumbnail in it, and the two visitors who go through it whole; a video section
or a clip; and, of what is measured, its colour pairs, its loud colour, its wide windows, its
loading, any composed capture's scale and the phone width's sideways scroll
(`docs/site/verification.md`). Its builder has looked at it window by window and checks each motion
and each picture's lettering as it makes it, so no reader reads its sections or its pictures one by
one, no motion is filmed, nothing is scored, and the passages below marked „(improve runs)" are
passed over. On the homepage, which the owner picked by its look, Assessment A reads for slips of
language, what stands outside the site and what the measurements print, alone, and what a
measurement finds is mended as `docs/site/page.md` → 6 says.

**What the page says and where it leads:**

- **Every built page is read for slips of language.** The capture agent writes each captured
  page's words with `design-harness page-text --surface <s> --base <url> --pages <the pages>
  --out <folder>`, and Assessment A gets those files with the after captures (the later screens
  of the pages' interactive parts among them), the page's language and the product's name (the
  product facts' title). It returns only what is certainly wrong: a misspelt word, a word
  missing or doubled, grammar or punctuation the language leaves no choice about, one name
  written in two ways; each with its page, the line as it stands and the line put right. A
  wording it would merely put differently is no mistake, and a word the file splits or joins
  where the capture shows it whole is the file's slip and none of the page's. Each slip is a
  miss, in a line the run wrote and in one it kept alike, whatever the note's scope. The fix
  mends the slip and no other word of the line, where the line is written once, and takes no
  copy path; the report lists each slip mended in a line the run did not write. Reported and
  not fixed: a slip in a customer's own words; in a wording that is the owner's, dictated in
  the run or fixed in `PRODUCT.md`; in a label or a document's text a picture shows as the app
  has it; and in a generated picture's lettering, which its own check handles. The pages a fix
  changed are read once more by the Assessment A that judges the round (on a page made whole, the
  run reads the changed lines itself).
- **What stands for each page outside the site is checked**, in the files `page-text` wrote:
  their `DESCRIPTION`, `TAB ICON` and `SHARE PICTURE` lines. On a page built whole a `(none)` is
  a miss, `SHARE PICTURE`'s only where the site's public address is stated, and so is a
  description that says what the page does not. On any other page it is reported (7 → „Outside the
  site"). **The shared link's picture is taken last**, once the fix rounds are over, of each
  page whose tags name `share/<stem>.jpg` and which the run built whole or whose first screen it
  changed, the frame included: the capture agent runs `design-harness mock-shots
  <scratchpad>/share --surface <s> --base <url> --pages <those pages> --viewports 1200x630`,
  writes each first screen into the site with `design-harness crop <its -first.png> <the served
  public folder>/share/<stem>.jpg --rect 0,0,1200,630`, and commits the pictures on the run's
  branch by their paths. A correction made after that which changes a page's first screen takes
  its picture again.
- **The site's every link is followed**, on every page and not only the built ones, since a page
  renamed or a section gone breaks the links of pages the run never opened: `design-harness
  link-check --surface <s> --base <url> --start /,<the after captures' pages> --external` on the
  dev server. The live site is never asked: the tool follows a link to the site's own address on
  the dev server, and knows that address from the pages' canonical links. Where they state none
  it says so and asks no other site, and the agent runs it again with `--own-host <the site's
  domain>`, read from the site's configuration or its records, or `--own-host none` where these
  say it has no address yet; where neither says, it is not run again, and the report says that
  the links to other sites were not followed, and why. A link broken inside the site is a miss
  where the run broke it: the build's diff adds or changes the link, or takes away or renames
  the page, the file or the place it leads to. The fix leads it to where the thing now is, or
  takes the link out where the thing went, an item of the navigation too, named in the report;
  an id a script adds is opened in the browser before it is called broken. After a fix round
  that changed the site's markup, or a file or an address a link leads to, the command is run
  once more. In a creation's job, a link to a page not built yet stands as it is and is listed
  as waiting for its page; one to the page this job builds waits no longer. Any other link that
  was broken before the run, and every address on another site, broken or unclear, is reported
  with the pages that hold it.

**What the page looks like,** by blind readers (3 → „The readings, and who acts on them") and by
Assessment A:

- **The built page is checked as a whole page, too** — the first viewport hides what goes wrong
  below it. Its full-page screenshot, shrunk to a thumbnail, must show every section as one
  (`PRODUCT.md`'s perception checks): count the sections from the picture alone and compare the
  count with the page's; two that merge are a miss.
- **Every picture of the app is read again** (improve runs)**.** A failing piece the build made,
  moved or resized is redrawn or set right as a miss, but for a generated picture, which is resized
  or prepared again from its render and, still failing, is taken back where an improve run redrew
  it, else an open finding; a failing piece the run left as it was is reported.
- **Every section is read whole** (improve runs), a fresh reader per section, as part of the shared
  step 6 (1–2). A failing section the build departs from its drawn screen in is a miss; so is one
  with no drawn screen that now fails for a block the build changed. One the run drew that matches
  its screen and still fails is taken back (`docs/site/improve.md` → „A section, redrawn once"); any
  other failure is reported with the reader's words. A's section verdicts here are information
  beside these readings.
- **A page built whole, but the homepage, gets its one design review here.** Assessment A also reads
  the fixed core (`IDENTITY.md` → „Fixed and open"), the craft bar's slices and the page's first
  screen with the logo hidden (`design-harness mock-shots --css "<the logo's
  selector>{visibility:hidden!important}"`), and says, with the logo covered, whether the page reads
  as an established company's, and whether, held beside the craft bar, it looks as finished as those
  sites, naming exactly what makes it less so (the ground, the object, the type, the spacing, the
  amount of text, how the pieces are staged), where on the page, and what in the page's own look
  would mend it: each is a miss, gravest first, but for what is only unlike theirs and no worse made
  (a layout, a lead, a kind of picture, an amount of colour or depth, how closely things stand). It
  says too, those sites set aside, which of its screens looks unfinished or ready-made, wears a
  costume the homepage does not (`docs/site/look.md` → 3a), is hard to use, or shows the app as a
  working screen while the product is not open and nothing of it is at hand (`docs/site/graphics.md`
  → „The screen"): a miss, however well the page holds beside them. An arrangement visitors know
  from other sites is none, nor is a finished part alike on every site (a form, a price table, the
  footer). The argument is settled: what it would change in it, it lists apart, marking nothing.
  Whether the page is about this product is the copy reader's to say (`docs/site/copy.md` → „The
  copy reader"): on that ground neither its specificity verdict nor an issue it lists marks anything
  here.
- **Where the run drew first screens, Assessment A also says, of each, what it dared that the
  build did not** (`docs/engine/directions.md` → „The comp check"), section by section: each
  difference is a miss. It lists the built page's sections again as at the diagnosis, printed
  beside the before list; a drawn body that comes back as one pattern in more than half its sections
  is a miss where it departs from its screens.
- **Each motion the spec lists is filmed on the built page** (improve runs), as
  `docs/site/graphics.md` → „How a motion is filmed" says; A gets the frames beside each motion's
  line, and returns whether they show what the line says it does, and whether under reduced motion
  the piece stands still and whole. One that fails either is a miss, as is one its own section there
  names (a seam, an opening hero, a motion of any other kind).
- **An interactive element is used on the built page** (improve runs) as its mock was, by the mouse,
  by touch, by the keyboard and with less motion asked for; what does not answer, or the check calls
  a `MISS`, is a miss (`docs/site/interactive.md` → „On the page").
- **A video section, or a clip, is checked on the built page** (`docs/site/pictures.md` → „Video
  sections", „Clips") with `design-harness app-shots --surface <s> --signed-out --base <url>
  --states <file> --viewports <the judging viewport>,<the phone viewport>`: two `shot` steps on the
  section a `{ "wait": 1500 }` apart (the loop plays where they differ), the same states run again
  with `--reduced-motion`, and steps that reach the pause button by the keyboard and press it twice,
  a `report` step after each for its label; whether the loop loaded under less motion is read in a
  named `playwright-cli` session of its own. At both viewports the loop plays (a video section its
  own cut) and the poster shows before it; with less motion asked for the still stands and the loop
  neither plays nor loads; the pause button is reached by the keyboard, stops the loop, and what is
  joined to it, and starts them again, and its label changes; the words over a video section, the
  header's links and buttons where it stands on one, and what is drawn over it to be read, hold
  their floor on each of the eight frames the footage tool wrote per cut, in the windows and
  captures `docs/site/verification.md` → „Grounds and text, measured" names. Any of these that fails
  is a miss.
- **Each generated picture the build placed or prepared again has its lettering read again**
  (improve runs; one it left as it was is read too, against the list in its sources record, a
  mismatch reported as an open finding) from a crop of the piece in a 2× after-capture at the
  judging viewport and in the phone capture, transcribed blind and compared as
  `docs/site/graphics.md` → „A generated picture of the app" says, a combined piece's HTML words
  left out of the comparison. That HTML sits inside its blank surface, or clear of every lettered
  word where it lies across as a staging; one covering a lettered word is a miss, fixed in the HTML.
  A mismatch is a miss: the asset is prepared once more from the render at a larger width or a
  higher quality within 120 KB, nothing rendered again. One still mismatched after that is taken
  back where an improve run redrew it, else stands and is an open finding. Where the blind call
  cannot run, the piece is reported as not re-read.

**What is measured:**

- **The type and density** (improve runs), as the craft bar's were (`docs/site/readings.md` → „The
  craft bar, looked at" → „Its type and density"), at the judging width and the owner's width
  (`surfaces.<s>.viewports.owner`; skipped and said so where that list is empty): the report prints
  the page's table beside theirs — a step that flattened between the first screens and the build is
  named, and so is a size that grows between the judging width and the owner's width where the craft
  bar's sizes hold and the look has none grow, with its factor.
- **Every composed capture's scale**, where the project has a `ui` surface:
  `docs/site/app-pictures.md` → „The scale, measured".
- **Every built page is seen in lightness and colour vision, its loud colour measured, and its
  colour pairs measured** (`docs/site/verification.md` → „What to read in the picture" → „Lightness
  and colour vision", „Strong colours", „Loud colour"). The capture agent runs, in an improve run
  alone, `design-harness vision <png>...` on each after capture at the judging viewport and sets
  each beside its views on one sheet (`design-harness option-sheet`, one per capture); on every
  page, `design-harness glare` on the same captures, a full-page one read screen by screen
  (`--screen`, the judging viewport's height in the capture's pixels); and `design-harness contrast`
  on every colour pair the build added or set on a new ground, read from the build's diff of the
  stylesheet — each custom property resolved to its value — and of the changed markup, (on a page
  made whole every pair the page shows, each ground against its parent among them), a colour there
  that is no one solid hex (a translucent value, a gradient, a photograph under words or under the
  header) read where the text contrasts least with it, in the windows and captures
  `docs/site/verification.md` → „Grounds and text, measured" names, each pair labelled
  (`label=#hex`) with what it is and where — text, a thin line, or a field that meets another, with
  its section, a text of more than two lines labelled as running text. Assessment A gets the sheets
  and the lines beside its prompt and returns each miss those bullets name, with the view or the
  line that shows it.
- **Every built page is held on a wide window** (`docs/site/verification.md` → „Wide windows");
  Assessment A judges the marks and the captures.
- **Every built page's loading is measured**, on the pages the site's build wrote and never on the
  dev server, whose files are not what a visitor downloads: `design-harness load-speed --surface <s>
  --pages <the after captures' pages>` prints when the main content is there and how far the page
  jumps, each beside its target, and the heaviest files. The pages are those the surface's checks
  left. Its exit 4 (no built pages, or a build older than the source) is no miss: the report says
  that loading was not measured, with the reason. A target marked ✗ is a miss where the build's diff
  adds or changes what the tool names as the main content, what it names as moved, or one of the
  heaviest files. The fix changes how a thing is delivered, never what was drawn — no picture,
  typeface or section goes or is swapped for it: a picture prepared at twice the width it is drawn
  at in the wide viewport, whatever a CSS crop hides counted in, and no wider — but a picture with
  lettering stays as its check left it, and a composed capture keeps its width and only its quality
  is lowered —, its size written in the markup, one below the first screen loaded late and the first
  screen's own loaded first, a video section's files cut again under their budget with
  `design-harness footage` (an app reel's with its `--tall-source` again) and its poster loaded
  first where the section is the first screen, a typeface cut to the glyphs the page's language
  needs (`docs/site/records.md` → „The glyph subset gates a new typeface"), a script deferred. The
  round ends with the surface's checks run again, so the new build is what is measured again. A file
  the tool names as not found that the build's diff did not bring is reported.

**A page made whole, but the homepage, is also gone through whole, once finished,** by two blind
readers (`--question visit`), and what they find is a miss (`docs/engine/create.md` → „No flaw is
left for the owner" → „3 — The whole page, gone through as a visitor").

**A miss whose fix would change what was drawn** — a screen's ground, picture or staging — is built
on a page made whole, but the homepage. In an improve run, what the run itself drew and still fails
is taken back (`docs/site/improve.md` → „A section, redrawn once"), and a miss on what stood before
is reported.

**A correction after the report** that judges without naming the fix („cold", „too busy") is
answered with one changed version, built and shown at the preview (`docs/engine/steps.md` → 6 →
„A correction the owner makes"); the owner says so if it is still not right. It keeps the look's
fixed core.

## 7 — Report

Beside the shared report:

- **Content to make:** each item, what it would prove, where it would go once it exists — a list
  the owner works through, since the page ships without it; every trust item `PRODUCT.md` writes
  absent among them, a sample-proof flag to remove (1 → „The dev server"), and the footage a
  video section is waiting for where none of its sources was at hand (`docs/site/pictures.md` →
  „Video sections" → „Where the footage comes from").
- **Examples to replace,** where a page shows any (`docs/site/graphics.md` → „What is real in it"):
  each by what it shows, its page and section and its file, and one line recommending real ones in
  their place before the site goes live, the owner's to take or leave.
- **Facts the site does not show:** who runs the site, where the site inventory found it missing
  (2b, item 3), as `PRODUCT.md` → „Capabilities and Constraints" gives it, with where it would
  stand (the footer, or a page of its own): a line for the owner to have added through its one
  writer (`docs/site/records.md` → „One writer per trust fact"). Where `PRODUCT.md` says it is
  not named on the site, nothing is listed.
- **Outside the site:** for each page built whole, its description, and the tab icon and the
  shared link's picture the run made, each linked by its full absolute path; on any other, a
  shared link's picture it took again. Where the run built a page whole and no public address is
  stated, one line says that a shared link shows no picture until the site's configuration
  states it. What is missing on pages it did not build whole (a description, an icon or, where
  the address is stated, a shared link's picture) is one line for them all, naming the pages.
- **In an improve run, the interactive element:** what it is, the material it shows and where that
  came from, or why the page has none (`docs/site/interactive.md` → „On the page").
- **New stagings and missing shots:** each staging a built picture brought that the site did not
  show before, so the owner can keep it as an example (`IDENTITY.md` → „Fixed and open"); each
  picture drawn from the product facts alone, to check against the app; and, where the project
  has a `ui` surface, each shot a brief found missing („no capture taken"), with the screen it
  would cover.
- **In an improve run,** what `docs/site/improve.md` → 7 adds: what was drawn and not kept, and
  what was found and not built.
- **What the homepage's job files after the build's commit**, where the gallery's `README.md` says
  that the craft bar's pictures are not cut yet (`docs/site/setup.md` → S5) and the run's craft-bar
  snapshot holds crops: the capture agent, resumed, copies every `crops/<nn>.png` of the snapshot,
  never its frames, with `cp` into the gallery's `references/` as `<site>-<nn>.png` (the site's dots
  as dashes), replaces that README line by one line per file, `` `references/<file>` — `<site>` ``,
  with the owner's reason where „The craft bar" in `PRODUCT.md` quotes one, and one line per site
  that gave none, saying why, removes the folder's `.gitkeep`, and commits those files by their
  paths before the merge. The site's own pages are neither photographed for the project nor filed.

## Constraints

- **Before step 5** the run makes no edit of the project but four: a new site's three homepages
  (`docs/site/look.md` → 3 → „B. Three homepages, built"), committed together before the pick; the
  copy examples a language without them is given (`docs/site/copy.md` → „A language without
  examples"), a sheet the owner turned down put into the calibration gallery (`docs/site/look.md` →
  3 → „A round turned down"), these two written in the run's tree and committed with its work, and a
  craft-bar site of the plugin's list replaced (`docs/site/readings.md` → „The craft bar, looked
  at"), committed at once. The copy-fit pass's lines are put in and taken out again. Everything else
  — mocks, comps, renders, scratch styles, the craft-bar snapshot — lives in the scratchpad, the
  craft-bar store outside the project, and the sellers' homepages (`docs/site/page.md` → 3) under
  `<main tree>/.design-harness/`, which git ignores.
- **Every picture `design-harness generate-image` makes**, but those of a new site's three
  homepages, has its `out` in the scratchpad; no comp folder is kept in the project. Two pictures or
  more are made in one `--batch`, never as separate calls in one message, which run one after
  another.
- **The owner is asked** only at the stops of „Where a site run stops".
