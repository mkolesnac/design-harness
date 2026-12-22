# The site procedure — the core

Read by every run of the marketing-site procedure (a surface of kind `site`),
after `docs/engine/steps.md` — the steps every design run takes — and
`docs/site/run.md`, which reads the run's inputs at step 0, sets its route and names the
files the run reads, in order (`/design-harness:improve` routes a run on a site there). This file holds what every site run does, whichever route it takes,
under the steps' numbers and in their order; the route doc or docs read after it
(`docs/site/page.md`, `docs/site/look.md`, `docs/site/maintain.md`, as `docs/site/run.md` says)
and, on a whole-site run, `docs/site/whole-site.md` add to these steps under the same
numbers and replace no sentence of this file. Where a step goes on differently per
route, a line here names the route doc's section.

In the site docs, „the shared step N" is `docs/engine/steps.md` step N as this
procedure extends it, and „the agent table" is that file's table („Who does what") with
this file's rows (below, „What the site adds to the shared steps" → „Who does what").
Paths written `docs/…`, `skills/…` and `agents/…` are under the plugin root, which
`design-harness help` prints on its last line. Settings are named by their path in
the output of `design-harness config show` (`docs/settings.md`), `<s>` being the run's
surface; step 0 resolves them once (`docs/engine/steps.md` → 0), and every value below
— a record's path, a viewport, the dev server's URL — is taken from that output, and
every `design-harness` tool that takes `--surface` is called with `--surface <s>`
(`docs/engine/steps.md` → 2). The site's records are its `PRODUCT.md`
(`surfaces.<s>.records.product`), `DESIGN.md` (`surfaces.<s>.records.design`) and
`IDENTITY.md` (`surfaces.<s>.records.identity`), and the product facts
(`surfaces.<s>.records.facts`). The site's own rules for a run are `PRODUCT.md` →
„Design-run instructions", read at step 0 and held through the run: a rule under a
heading naming a step (`### 3 — Diagnose`) is read with that step, by whoever reads the
step, and a file the section names is read where the section says. Where `PRODUCT.md` or
the product facts carry a rule an earlier setup wrote and that has since been replaced,
it is read as `docs/site/records.md` → „A `PRODUCT.md` or product facts written earlier"
says, and the prompt of every agent given the file says so.

„The app" is the product the site sells (the product facts' title names it), and „a
picture of the app" any picture of it on the site: a designed piece built in the page, a
generated picture, or — only where the project has a `ui` surface — a composed capture
of its screen, captured from that surface with its saved sign-in
(`docs/site/app-pictures.md`, which a run reads only then; without one the pictures of
the app are designed pieces and generated pictures alone). „The judging viewport" is
`surfaces.<s>.viewports.judging`, „the phone viewport" the phone-wide viewport of
`surfaces.<s>.viewports.default` and „the wide viewport" the first of
`surfaces.<s>.viewports.wide` (1366 × 768, 390 × 844 and 1920 × 1080 in the plugin's
examples; where that list is empty, every check at the wide viewport is skipped and the
report says so); „the judging width", „the phone width" and „the wide width" are their
widths.

## Where a site run stops

The shared „The user is asked only which direction to take" (`docs/engine/steps.md` →
Constraints) is, on the site, the stops listed here, and a run stops nowhere else. The
stops, each with the doc whose „Where a site run stops" holds it:

- **The site's structure** — `docs/site/whole-site.md`; not asked in a creation's
  whole-site run on a new site, which takes the recommended structure (`docs/engine/create.md` → 4).
- **The arguments, as text** — `docs/site/page.md`.
- **The language sheet** — `docs/site/look.md`.
- **The compositions** — `docs/site/page.md`.
- **The first screens** — this file; a page rework's recommendation and its question
  after a structure pick, `docs/site/page.md`; the screens Assessment A's recompose
  marks draw in a settled run that is not a page rework, `docs/site/maintain.md`.
- **A fix a binding rule blocks** — this file.
- **The redrawn pictures** — this file.
- **A new set of photographs** — this file.
- **After the build** — this file.
- **The learnings** — `docs/engine/steps.md` → 8, asked by
  `/design-harness:lessons`, which the run starts there.
- **At the end of the run, settle or keep exploring** — `docs/site/settle.md`,
  whose question the run asks itself at its end.

A run that is a part of a creation (`docs/engine/create.md` → „A part's start and end")
asks neither of the last two: the creation asks the learnings once, for the whole, and
settles the look and the pages itself (`docs/engine/create.md` → 5 and „The end"). Not under `auto`,
it asks the arguments in the language sheet's call, not on their own, and takes its
recommendation at the first screens, the redrawn pictures, a new set of photographs and a
fix a binding rule blocks, unasked (there, „Its stops").

**In a run `/design-harness:create-site` starts, under `auto` or not, no flaw is left for the owner**
(`docs/engine/create.md` → „No flaw is left for the owner"). On each page the run builds
whole, and in what it changes on another, a flaw a passage of the site's docs lets go on marked, stand as picked, be asked or be only reported is
fixed or replaced instead, before the build at C and after it at step 6, and two readers go
through each finished page whole. The orchestrator reads that section before C and gives it
to the agents that draw the screens and build the page.

Beside these, only the settings' questions at step 0 (the values setup is unsure of,
`docs/settings.md` → „Writing the settings"; none under `auto`), the questions of a setup, where the surface is not set up yet (`docs/engine/setup.md`), the question whether to go on with an unfinished run (`docs/engine/saved-run.md` → „An unfinished run"), the surface question `/design-harness:improve` asks before routing where the project has several surfaces and no word picks one (`skills/improve/SKILL.md` → „Step 0", item 3), and the sign-in's
(`docs/engine/steps.md` → 2 → „Signing in"; `docs/site/app-pictures.md` → „The capture
command") are asked, each only where the session lacks the answer; and, on a run that writes
several arguments for a product whose own words are in no file the run can find, where to read
about it (`docs/site/page.md` → 3 → „The material"), and not again once a build has written
the answer into the product facts.

**Every stop is asked with one `AskUserQuestion` call** (a stop of more than four
questions asks the rest in further calls, each straight after the one before), made
after its message: the arguments' as `docs/site/page.md` → 4 says; one whose options are
pictures as the shared step 4 → „A choice between pictures is made on one sheet" says, which
also says what the question holds; any other's as its own stop says; a run does not end its
turn on a written request for an answer. „Other" takes what the options cannot hold:
two combined, a change named, all rejected for a new round.

- **The first screens** (3 → C). **Asked only where the owner has a choice to make or
  the run advises against building:** a section drawn as two screens (below), or a
  page rework whose sheet recommends today's page (`docs/site/page.md` → „Where a site
  run stops" → „The first screens"). Anywhere else the stop is not asked: the run takes
  its recommended answers, as under `auto` (a screen Assessment A's recompose marks
  drew: `docs/site/maintain.md` → „Where a site run stops" → „The first screens"), and the message that prints them links the sheet and says the page is being built (under
  `--spec`, specified) from these screens and that a change is asked for in the conversation. A word of the owner's that
  comes before the build has started is taken as the answer it would have been at the
  stop (a screen to redo, today's page kept); after it, as a correction after the build
  (below, „After the build"; the shared step 6, item 4). Where it is asked: one call. In a
  page rework whose sheet recommends today's page, one question, „Build the page from these
  screens?": „Build it" and „Keep today's page — build nothing", in the order and with the
  mark `docs/site/page.md` gives; the owner names
  the screens to redo under „Other", as the question's text says. In a page rework, and in a run that builds on the candidate, „Keep today's page"
  builds no screen and none of Assessment A's page-local fixes on that page, which are
  reported open, and puts into today's layout only the lines 3 → „The copy-fit pass"
  names for a keep — none after a structure pick that changed what the homepage carries
  — as the option's description says; a run that builds on the
  candidate and is then left with nothing to build ends as „The redrawn pictures"
  (below) says a run with nothing left to build ends (a settled page rework's ending:
  4 → „Good as it is"). In a direction run it keeps today's language and lines too
  (`docs/site/look.md` → „Where a site run stops").
  Where a picture on the page is marked to redraw, the text also says that a kept page
  still has it redrawn and asked next (3 → „Assessment A"). Redone screens come back a
  question per screen — its two alternatives, the one the run recommends first and
  marked „(Recommended)", and the screen as it was — four questions to a call, the
  tool's limit. A section drawn as two screens (`docs/site/maintain.md` → 3 → „C" → „In
  a settled run that is not a page rework") is a question of its own in the same call,
  „Which screen for <its section>?": the screen the run recommends first and marked
  „(Recommended)" — the one its readers mark least, the gallery reader's place nearer
  „right" breaking a tie, the run saying why — then the other screen, then „Keep
  today's section"; the call holds „Build the page from these screens?" only in such a page rework;
  elsewhere it holds only the sections' questions, and a screen drawn once beside them is
  built on recommendation. A kept section builds nothing. The stop is asked at most three times in all, its redone
  screens included: a third „Other" answer is drawn and built as the owner words it,
  and nothing further is asked about it. A page rework's recommendation at this stop,
  and its question after a structure pick: `docs/site/page.md` → „Where a site run
  stops" → „The first screens". The screens Assessment A's recompose marks draw in a
  settled run that is not a page rework: `docs/site/maintain.md` → „Where a site run
  stops" → „The first screens".
- **A fix a binding rule blocks** (the shared step 3 → „A P1 or P2 finding whose
  recommended fix a binding rule blocks"), asked alone right after the synthesis, with
  a short print of the before score and the blocked findings, before the picture agent
  or any first screen draws for that finding: a question per finding, at most three,
  the finding, its picture and the rule in the question's text, the options in the
  order that paragraph gives. „Allow the fix here" sends the finding to the picture
  agent or to its section's screen at C as a named deviation for this run, and no
  record changes.
- **The redrawn pictures** (2b item 6 → (7)), once every picture of the app the picture
  agents redraw has its finished candidates, after the message that links their sheets:
  one question per such picture — a piece shown on several pages is one picture, asked
  once and built wherever it stands — „Which picture for <its section> — <what it
  shows>?" („… on <its page>" after the section where the run reads more than one
  page). Its options are the picture's candidates: the one the run recommends first and
  marked „(Recommended)", then the drawn candidates and „Keep today's picture" (the
  candidate „keep the current piece") in the craft-bar readings' order, a candidate of
  the visitor's world built in the page (an illustration or an abstract shape), which
  those readings do not place (3 → „Every picture of the app starts as a brief" → „The
  screen"), after them — a photograph or a painting of the visitor's world is asked at
  „A new set of photographs" instead, as every photograph is, the question's text
  naming it as asked next —, then „no
  picture, the words alone" where it is not the recommendation — „Keep today's picture"
  and „no picture, the words alone" each only where 2b, item 6 does not rule it out for
  that picture; each
  candidate's readers' marks and its place stand in its picture's caption on the sheet, in plain
  words, and not in the option's description. Where that makes more than four options, the
  lowest-ranked drawn candidates are named in the question's text, to be asked for
  under „Other", where the owner also names a change; „Keep today's picture" stays an
  option. Four questions to a call. A change the owner names comes back as the same
  question once it is drawn (2b item 6 → (7)); the stop is asked at most three times
  in all, its redrawn pictures included: a third „Other" answer is drawn and built as
  the owner words it, and nothing further is asked about it. Where the run also stops
  at first screens, that stop is asked first and this one after it. A kept picture
  builds nothing; where a photograph or a painting of the visitor's world is still to
  be asked at „A new set of photographs" (2b item 6 → (6)), that stop is asked before
  the run decides what is left to build, and a picture picked there is built as a fix;
  where nothing is then left to build, the run builds and verifies
  nothing and ends as a run on „Verdict only" does: its report prints the before score
  (no after score), each kept picture with its readers' marks, the queue, and what 7
  adds to every report (the content to make, the facts the site does not show, any
  record behind: `docs/engine/steps.md` → 7), it proposes its
  learnings where the shared step 8 says, and then offers to remove the worktree, once
  `/design-harness:lessons` has reported (none where that skill committed a
  lesson, none where it committed something alone on its branch, „What the site
  adds to the shared steps" → „Constraints": that commit is merged, and the worktree goes
  unasked once the work is done, `docs/engine/steps.md` → 8 — its report then ends with that commit, merged
  (`docs/engine/steps.md` → 7 → „The merge"), then the lessons line, `docs/engine/steps.md`
  → 7 → „The branch and the preview link" and „The lessons line" — and, on a page
  rework of a page whose line reads exploring, none before its settle question, its
  report ending as 4 → „Good as it is" says, on the settle line).
  Under `auto` nothing is asked: the recommended option is taken — keeping today's
  picture builds nothing for it — and the print says it was taken on recommendation.
- **A new set of photographs**, when the run brings one (step 5): the new set — two options,
  its first and its second renders, where a photograph was rendered twice —, and
  „Keep the current", the one the run recommends first and marked „(Recommended)".
- **After the build**, only where a correction judges the look without naming the fix,
  or where a miss's fix would change the look the owner picked — a picked screen's or
  picture's ground, picture or staging (the shared step 6, item 4): its two or three
  variants as the options. A miss of 6 → „Every built page is seen in lightness and
  colour vision" is never asked here: it is reported (6). In a run of a creation of a site no
  miss is asked: it is built (`docs/engine/create.md` → „No flaw is left for the owner").
- **The learnings**, where the run proposes any, as `docs/engine/steps.md` → 8 asks
  them, through `/design-harness:lessons`, at the time that step names: when the
  owner says the work is done, before the settle question where the run asks one; or,
  on a run that ends building nothing and asks nothing at its end, at once, before the
  worktree's removal is offered („The redrawn pictures", above).

## What the site adds to the shared steps

What every site run adds to `docs/engine/steps.md`, under the shared step and section
names, before the rest of this file and the route docs add theirs. Steps 1, 2 and 2b add
the sections of the same names below („1 — Worktree and context", „2 — Capture", „2b —
The site inventory").

### Unattended runs (`auto`)

- Pictures, arguments and compositions rendered stand where the shared step says
  directions: the recommended one is taken. On a whole-site run the structure is the
  other choice returned as a decision-stop item: today's structure is kept and the
  recommended one returned, which also answers a note about structure
  (`docs/site/whole-site.md` → „Where a site run stops" → „The site's structure").
- A miss whose fix would change the look the owner picked, which step 6 draws and asks
  („Where a site run stops" → „After the build"; 5 → „The implementer"), is neither drawn
  nor asked: it is returned as a decision-stop item with its delta and the picture that
  shows it (`docs/engine/steps.md` → „Unattended runs (`auto`)") — save in a creation of a site,
  which has it built (`docs/engine/create.md` → „No flaw is left for the owner").

### The records and the context

- **The design record** is the site's `DESIGN.md`, rewritten by a look-changing rework
  under its rule that it names no code. The site reads no implementation skill of
  another surface (a product UI's design-system skill): where the site's `PRODUCT.md`
  adopts a section of one, its „Design-run instructions" name that section under the
  step that reads it, and only that section is read.
- **Context root:** `surfaces.<s>.root`. A record too long to inline is named in the
  context output and read from its path, as the shared „The records and the context"
  says.
- **Builds.** Plates are made only for the site's generated pictures of the app (below,
  „Build paths"). The site builds from its picked first screens („Build paths"), which
  a comp round of its own precedes — none on a run that builds on the candidate
  (`docs/site/page.md` → „Build paths") or in a settled run that is not a page rework
  (`docs/site/maintain.md` → 3 → „C. The page's first screens").

### Who does what

The orchestrator also runs one git restore, the copy-fit pass's: it puts back the files
that pass inserted lines into, and no other (3 → „The copy-fit pass"); the reset that
starts a new worktree at the session's commit (`docs/engine/steps.md` → 1 →
„Isolation") is no restore.

The shared rows extend so:

- **Capture** — again with the sections the copy changed, the craft bar's product
  pictures where the page holds a picture of the app or the run renders directions, and the craft bar's homepages for
  their section lists and, where section anchors are filed, their section crops (2b, item
  7), all in the run's craft-bar snapshot, captured only
  where the store lacks them or holds them from `defaults.craftBar.maxAgeDays` days ago or more
  (3 → „The craft-bar store"); on a page rework, the drawn composition's captures and
  stripped words for its design review, then its whole page and today's and the
  understanding readings' folders (`design-harness page-set`; `docs/site/page.md` → 3 →
  „C" → „The sheet, and the recommendation"). It also returns the craft bar's section
  lists, and makes each set of sections the section readings read, at the diagnosis, at
  C and at step 6 (3 → „Each section beside the craft bar"). On a run that renders
  directions it writes the craft bar's ambition and copies the likeness reading's
  references at the diagnosis, with the section lists (3 → „Before the directions or the
  compositions"). On a run that files pictures in the calibration gallery it files them too:
  the sheet the owner supplies or names, before the directions are written
  (`docs/site/look.md` → 3 → „B. The language"), and, resumed once more after the
  build's commit, the run's own (7 → „What the run files after the build's commit").
- **Design review (Assessment A)** — on a page rework also once on the drawn composition
  at C, after its one round (`docs/site/page.md` → 3 → „C"); it is resumed for the
  copy-fit pass, returning each copy finding as covered, open or new; on the drawn
  composition it returns its review, and once more after a P0 it sent back.
- **Directions** — start (on a run that renders directions, once the craft bar's ambition is written where the craft bar has sites) once the owner has picked the argument (in a creation, once the run goes on in the recommended one: `docs/engine/create.md` → „Its stops"), beside its round, and resumed when the round is done, before any screen is rendered
  (`docs/site/page.md` → 3 → „The picked argument's round" → „The looks are thought out
  meanwhile"; for a combined or changed argument, once its lines have passed the copy path); on a run that builds on the
  candidate, when the synthesis has set which screens it draws, or, where the note asked
  for new content, once the owner has picked the argument and its round is done; once the
  site's look is settled, on a page rework once the owner has picked the argument and its round is done, and on any other settled run when the synthesis has set which
  first screens the run draws and the copy path is done. They return comps beside the
  mocks (none on a run that builds on the candidate, `docs/site/page.md` → „Build
  paths", or in a settled run that is not a page rework, `docs/site/maintain.md` → 3 →
  „C. The page's first screens"), and the renders and blind transcriptions of any generated picture of the app
  their screens carry (below, „Build paths"), and, on a run that renders directions, what
  the likeness readings and the gallery reading found (`docs/site/look.md` → 3 → „B. The
  language" → „Then the renders are read for likeness to the craft bar", „Then the pairs
  are read against the calibration gallery"), and, where the pairs are HTML sketches,
  the colours each sketch's defect check deepened and what it left wrong (`docs/site/look.md` → 3 → „B. The language"
  → „Each live first screen is checked for defects before it is filmed"); on a settled page rework, the roll's seed
  reference and three cards with their comps, then the picked composition's other
  sections comped and the composition drawn by one builder. On the look route the
  directions agent is resumed to build the picked pair in code from the picked
  direction's live first screen where it has one (`docs/site/look.md` → 3 → „B. The
  language"), and then to draw C's first screens and their redraws while its
  last completion notification reports under ~250k `subagent_tokens`; past that, a fresh
  directions agent takes over with its first prompt, the picked card, the pair's folder, the
  picked direction's live first screen's folder where it has one, the owner's words at the pick and the passages it was given for the pair, and is the one
  resumed from then on.

The site's own agents:

| Agent | Step | Starts when | Returns |
|---|---|---|---|
| Structure (whole-site run only) | 3 | the site map is back (`docs/site/whole-site.md` → „The structure pass"), beside Assessment A; resumed with a change the owner names at the structure stop | today's structure as a site map, its findings, and two or three structures ranked, each with its URLs that go, their 301s, the code tied to them, its gain and its cost |
| Material | 3 | on a run that starts a hooks agent, once the site inventory is back | the selling points, eight at most, each something the customer ends up with or is rid of, with the facts that make it believable, the passage it rests on and the objection it answers, in the order of how much a visitor wants the result, and, beside the list, each capability the source says is built and not released yet (`docs/site/page.md` → 3 → „The material") |
| Hooks | 3 | on a run that writes several arguments, once the material is back, beside Assessment A | ten to fifteen hooks, each with the pain it opens on, its promise, its benefit, its evidence from the voice digest (`surfaces.<s>.records.voice`) or the product facts, and the persona cards (`surfaces.<s>.records.personas`) it is for (`docs/site/page.md` → 3 → „Hooks"); with no voice digest, or one older than `defaults.voice.maxAgeMonths`, its evidence is the product facts alone, the persona cards still naming whom each hook is for |
| Argument and copy | 3 | captures and inventories are back and, on a run that starts a hooks agent, the material too; on a run that writes several arguments, resumed with the hooks for them | where the page's language has no copy examples, first the file it filled (3 → „A language without examples"); the page's argument as it stands and as it should be, a message note per section, the lines that change and why, the cold read, the content to make; the several arguments, each taking a named hook and ranked by real evidence against today's; later its one check of the writer's page (back-translation, substance, facts), its one answer in an argument's notes to a no of the copy reader or a point it had replaced, and its check of the lines a fix round changed |
| Writer (of several arguments, one per argument) | 3 | the argument agent's notes are back, and of several arguments its stranger's brief, all of them together | each page's changed lines — on a rework an argument's whole page — written as one piece in the page's language (`surfaces.<s>.language`) from the notes, the product facts and the trust slots the notes name (of several arguments, from the stranger's brief alone), with runners-up for the headline and headings; the first-ranked line through `design-harness evaluate-copy`, a runner-up only when the line above it FAILs; then one fix round answering every mark (3 → „The writer", „The copy evaluator"), and one more on the argument the owner picks (`docs/site/page.md` → 3 → „The picked argument's round"); for a page the run builds whole, its description (3 → „A page built whole has a description") |
| Copy reader (of several arguments, one per argument) | 3 | beside the argument agent's check of the writer's page, or, when no writer ran, once the argument agent has returned; of several arguments, each once its own argument's writer has returned, waiting for no other, and a fresh one per argument after the fix round for its first screen and headings | what the first screen and each heading say on their own; per section, what it understood in one sentence, why a visitor would want it or that it tells how the product works, and every phrase it flags; on a run that writes several arguments, its argument's whole read too — what it would remember, and whether it would take the door or stay with what it does today, a yes with the line that moved it — read once more after the fix round (3 → „The copy reader"); the sections the picked argument's round changed |
| Register readers (one per argument) | 3 | on a run that writes several arguments, with that argument's copy reader; a fresh one after the fix round, and one after the picked argument's round | every line an established company would be embarrassed to publish, with its word, the page read blind among two of the register sheet's (`docs/site/page.md` → 3 → „The register") |
| Comparison readers (three) | 3 | on a run that writes several arguments, once every argument's lines are final, all three together | each: which first screens it would read on from, every argument ranked by how much it makes the visitor want the product, what decided and what doubt is left (`docs/site/page.md` → 3 → „The arguments, compared") |
| Picture (pictures of the app, photographs) | 3 | after the synthesis, as 3 → Assessment A times it, in a section whose first screen the run does not draw, or draws and the owner keeps, or whose section reader keeps today's section (`docs/site/maintain.md` → „Where a site run stops" → „The first screens"), where the diagnosis or a note marks a picture to redraw: a picture of the app (2b item 6) or a photograph (3 → „A generated picture on the page") | each candidate's brief (opening with its look at a glance), each candidate's comp, its piece made to that comp in its brief's form (HTML, a generated picture with its words read letter by letter, or HTML on a generated render) or, where the project has a `ui` surface, its capture crop, and its screenshot in the section, all made by this agent, with its words through `design-harness evaluate-copy` and the copies for the two craft-bar readings; once the candidates are read, each redrawn section mocked whole with its recommended candidates in place and captured for the gallery reader; resumed for rewording, redraws for what a reader fails, the polish pass and a change the owner names at the pictures stop, in the order 2b item 6 gives, while the orchestrator resumes the argument agent and starts the readers |
| Live first screen (one per direction that moves) | 3 | on the look route, but in a creation (`docs/site/look.md` → 3 → „In a creation no live first screen is built before the pick"), once the directions agent's renders and readings are back, all together, before the language sheet; again for each pair redrawn or new round before it is asked about | where it has words to check, first, before it films or renders a generated picture, the copy file of a designed piece's words in it through `evaluate-copy` and a generated picture's words; resumed with the check's answer (what failed, to reword once, or that all passed), the hero built in code in `<scratchpad>/live/<n>/`, its films, the one line naming what moves, what starts it and what it tells, what the render dared that the page did not, the colours its defect check deepened, and what it left wrong (`docs/site/look.md` → 3 → „B. The language") |
| Interaction maker (one a page) | 5 | once the first screens are settled and the run builds any of them, before the spec, or where the note asks for an interactive element; resumed with what the check or the glance missed | none with its reason, or the element in a copy of the mock with its `states.json`, the material it shows, the form it chose and why, and what is weak (`docs/site/interactive.md` → „The maker") |
| Proofreader | 6 | the capture agent has written the built pages' words; a fresh one for the pages a fix changed | every certain slip of spelling, grammar or a name, with the line put right (6 → „Every built page is proofread") |

**What runs together.** The argument agent starts beside the design review; on a run that
starts a hooks agent, both it and the hooks agent wait for the material agent. In a creation and
under `auto` every reading of several arguments, the comparison included, starts in one message
(`docs/site/page.md` → 3 → „Taken before it is picked, an argument is mended alone"). The copy
path (writer, then the evaluator, the argument agent's check and the copy reader
together, then one fix round; of several arguments, each page's readers once its own writer
has returned — 3 → „The copy path") follows the argument agent and may
overlap Assessment A; where it changed or cut lines and no first screens are set to be
drawn, the copy-fit pass (3 → „The copy-fit pass") resumes the capture agent and then
Assessment A on them before the synthesis. On a run that writes several arguments the
hooks agent starts with the argument agent, once the material agent has returned, while
Assessment A runs (`docs/site/page.md` → 3 → „Hooks"). Where the directions agent and picture agents all start after the synthesis
(the agent table), the directions agent starts first, then the picture agents one at a
time, in the order of their sections on the page (on a whole-site run, page by page:
`docs/site/whole-site.md` → 2b, item 6). On a whole-site run whose structure pass runs, the structure agent starts
beside Assessment A, and its stop is asked as soon as it and Assessment A have both
returned, before the argument agent is resumed with the hooks
(`docs/site/whole-site.md` → „The structure pass"). On a site that is only its starter page
no Assessment A runs at the diagnosis, and none of these waits for one, or for a capture
it does not read (3 → „A site that is only its starter page is not reviewed at the
diagnosis"). A page rework's three cards' comps
are made together, the picked one's section comps together after the pick, and the
picked one is drawn by one builder (`docs/site/page.md` → 3 → „C").

**What the orchestrator reads itself:** before it recommends at a page rework's
first-screens stop, it also opens every first screen of the drawn composition and of
today's page at the judging width, four to a response (`docs/site/page.md` → 3 → „C" →
„The sheet, and the recommendation"); and before the spec, an interactive element at rest, in
two of its states and without script, beside the still (`docs/site/interactive.md` → „The check").

### 0 — Scope and the user's notes

- **The route is the entry point**, but a structural output (merging, removing or
  moving pages) is built only when the owner picks it at a whole-site run's structure
  stop (`docs/site/whole-site.md` → „Where a site run stops" → „The site's structure"), or,
  in a creation's whole-site run on a new site, where the structure agent ranks it first
  (`docs/engine/create.md` → 4).
- Under `auto`, a decision-stop item naming the recommended change answers a note whose
  answer is the owner's to pick, as a site's structure is.

### 3 — Diagnose

- **Assessment A** loads no implementation skill beyond a section the site's
  „Design-run instructions" name under step 3 (above, „The records and the context"). What follows
  from a page-level finding is 3 → „The page's sections, read as a sequence"; each
  structural proposal names what the visitor gains and what it costs, as 3 → Assessment
  A, „A structural proposal" says.
- **The copy reader** is the site's own (3 → „The copy reader").
- **The synthesis** waits for the copy-fit pass where it runs (3 → „The copy-fit
  pass").
- **Rework.** Whether „fixes only" is an option is decided by the run's mode (
  `docs/site/run.md` → „Two modes"). `docs/site/page.md` → 3 → „A rework" is how the site renders the
  shared step 3's rework: hooks written from the audience's voice (the voice digest,
  `surfaces.<s>.records.voice`; without one, from the product facts, the persona cards naming whom each is for), then
  three or four
  arguments built from them, compared side by side by three blind readers, given to the
  owner as text, side by side on one sheet, and picked first, today's
  argument the recommendation unless real evidence backs another or the owner's note asks the
  page to carry a capability it leaves out; then, while the look
  is exploring, three design directions, each a complete language (type, palette,
  grounds, composition, how the product is shown, components, motion), rendered in the
  picked argument on the hero and one feature section at full size, written without a
  roll, and the picked one built in code (`docs/site/look.md`); then the page's first
  screens in the picked argument and language, judged against the calibration gallery
  (`surfaces.<s>.records.calibration`), and the page built from the picked screens; once the site's look
  is settled, no directions: on a page still being explored, the arguments, then three
  compositions of the whole page dealt by `concept-seed` (`docs/engine/directions.md` →
  „The deal") and shown as comps
  in the settled look, the picked one drawn and its first screens picked. The
  directions agent has its renders read for likeness to the craft bar before the sheet, and the
  compositions compared with the craft bar's captures (`docs/site/look.md` → 3 → „B. The
  language"; `docs/site/page.md` → 3 → „C").

### 4 — Print the recommendation

- **The print is a message, not a question**, apart from the stops below; a whole-site
  run's structure stop is asked in step 3 (`docs/site/whole-site.md` → „Where a site run
  stops" → „The site's structure").
- The page's argument follows the before score, or the line in its place on a site that is
  only its starter page (4 → „Print the page's argument"; 3 → „A site that is only its
  starter page is not reviewed at the diagnosis").
- **„Good as it is"**, while the look is exploring, is reached only when the note's
  request is found already met past step 0 (one met at step 0 ends the run there with one
  line, `docs/site/run.md` → „Two modes", and starts no lessons, `docs/site/run.md` → „The end of a run"); once settled, a run that is a page rework reaches it only
  through the owner's „Keep today's page" at the compositions stop or the first-screens
  stop, with no picture marked to redraw and no changed line the keep builds into
  today's layout (3 → „The copy-fit pass" names them) (`docs/site/run.md` → „Two modes").
  What a run that reaches it left in its tree — a sheet filed in the gallery, the copy
  examples — is committed alone on the run's branch and merged, its report ending with the branch's
  name and that commit, then the lessons line (`docs/engine/steps.md` → 7 → „The branch
  and the preview link", „The lessons line"), and no worktree removal is then offered
  (below, „Constraints"). A page rework that reaches it on a page whose line reads
  exploring offers none at its report: its report ends, after the branch and the lessons
  line, on the line `docs/site/settle.md` → „Who asks it, and when" names, the settle
  question follows when the owner says the work is done, and only after „Keep exploring
  this page", with nothing committed on the run's branch, is the worktree's removal
  offered (`docs/site/settle.md` → „What „Keep exploring" leaves").
- **No rework rendered.** A whole-site run whose structure pass ran has stopped for its
  structure in step 3 already, unless it runs under `auto`; a site run still stops,
  where it reaches them, for its arguments — only on a run whose route doc asks them
  (`docs/site/page.md` → „Where a site run stops" → „The arguments, as text"), asked
  here before any direction or composition is drawn; a run that carries today's
  argument (`docs/site/maintain.md` → 3 → „Synthesis") asks none — at first screens drawn without directions where „Where a site run stops" →
  „The first screens" asks them, at the redrawn pictures, at a new set of photographs and at
  a fix a binding rule blocks (above, „Where a site run stops").
- **A rework rendered.** The run stops at the stops of „Where a site run stops" (above)
  that it reaches — its arguments; its language sheet, where it renders directions
  (`docs/site/look.md`); its compositions, in a page rework once the look is settled;
  its first screens; and a whole-site run's structure, the redrawn pictures, a new set
  of photographs, a fix a binding rule blocks — each asked as that section says, with
  the questions and options the doc holding that stop names in place of the shared
  step's options.
- **Copy.** The site's lines answer to its substance test and its product facts (4 →
  „Copy").
- **Structure.** The owner picks the structure at a whole-site run's structure stop (in
  a creation's whole-site run on a new site the structure agent's first-ranked one is taken:
  `docs/engine/create.md` → 4), and a page run queues its structural proposals for one (3 → Assessment A, „A
  structural proposal").
- **Moving pictures.** The site's pictures may move (so the shared step 4 → „What the
  run decides itself" → „A generated moving picture is built as its still" applies,
  its clip paid for only on the owner's word, save the loop of a hero's depth picture and
  a video section's generated loop, made in the run: `docs/site/pictures.md` → „Depth
  pictures", „Video sections"); how the app itself may be shown on the
  site — by its pictures or by a recording — is its `PRODUCT.md`'s pictures' rules. A
  video section of the owner's footage, an app reel, a stock clip or a generated loop is
  built like any section, with no question of its own (an app reel, a stock clip or a
  generated loop is seen and picked with the screen that carries it,
  `docs/site/pictures.md` → „Video sections", „App reels").

### 5 — Build

- **Before the spec:** the interactive element (5 → „Interactive elements"), which no stop
  asks about.
- **A stop:** a new set of photographs (5 → „A new set of photographs").
- **The spec's target picture** is the picked first screens and the pictures picked at
  the redrawn-pictures stop, and a photograph or a painting picked at „A new set of
  photographs" for a section whose first screen the run does not draw (5 → „The spec"); an
  interactive element that stays is its section's in place of any of these.
- **Named deviations:** a build that replaces the look names none: the picked language
  is its design record (`docs/site/page.md` → 5 → „The implementer").
- **Records a build rewrites** besides `DESIGN.md`: a component's header comment, and
  the product facts, for what the run found them to lack before its arguments (a visitor's
  frustration, the material's selling points, the „Read from" line), a drafted frustration
  the owner corrected or struck at the arguments' question, and nothing else
  (`docs/site/page.md` → 5), and
  every record the site's „Design-run instructions" name as describing what is built (a
  pictures README, its own screenshot checks), as descriptions of what now ships.
- **The owner's reactions** are also recorded as pictures in the calibration gallery
  (`surfaces.<s>.records.calibration`): only a sheet the owner supplies or names (`docs/site/look.md` → 3
  → „B. The language"), and what the owner keeps to see (`docs/site/look.md` → 3a →
  „Recorded when the owner has a candidate built"; `docs/site/page.md` → 7 → „A built
  composition is recorded" and „A build on the current candidate is recorded"). One more
  reaction is filed, at the learnings rather than at a step: **the anchors**. A section,
  a picture of the app or a graphic built in the page that the owner turns down for how
  finished it looks — calls it cheap, unfinished, amateurish or the like, at a stop or
  after the build — is proposed by `/design-harness:lessons` (`docs/engine/steps.md` →
  8) as an anchor: of the section readings for a section (3 → „Each section beside the
  craft bar"), of the craft-bar readings for a piece (3 → „Beside the craft bar" → „The
  anchors"). A section goes as the crop the section readings take,
  whole at the judging width, into the gallery's `anchors/sections/`; a piece as the crop
  the craft-bar readings take, into `anchors/`; each with its `README.md` line (the
  picture, the owner's words, the date). A candidate the owner merely did not pick, and a
  section turned down for what it says rather than how it looks, is no anchor. Nothing
  else is filed as a reaction's picture, at the learnings neither; a criterion, a token
  or a procedural rule is still proposed there (`docs/engine/steps.md` → 8).
- **Consecutive builders:** the first also takes the hero. Of phases built side by side
  (`docs/engine/steps.md` → 5), the parts are the page's sections, each a component of its own
  whose layout stands in its scoped style block (`docs/site/records.md` → „The code's rules");
  the shared classes, their lines in the role index and the page that places the sections are
  the first phase's, `DESIGN.md` and the other records the closing phase's.
- **The implementer's skill and checks:** 5 → „The implementer".

### 6 — Verify

- Assessment A's after-run also does what 6 (below) says, and the blind readers the
  shared step 6 runs beside the assessments are the ones 6 (below) names.
- **Variants answering a look correction**, where the owner named no reference, are
  put beside the craft bar's sections as 3 → „Each section beside the craft bar" puts a
  page's sections — its section crops, its anchors and its two readings — the variants'
  section crops standing for ours. A variant's place is printed and sends it back for
  nothing (3 → „Each section beside the craft bar" → „What it does not do").

### 7 — Report

The content to make (7 → „Content to make").

### Constraints

- **Before step 5** the artifacts also include comps and paintings, and the craft-bar
  store `design-harness craft-bar save` writes (under `<main tree>/.design-harness/`,
  which git ignores; 3 → „The craft-bar store"). Three exceptions to „no repo edits": a
  rejected sheet put into the calibration gallery as `docs/site/look.md` → 3 → „B. The
  language" says; the copy examples a language without them is given (3 → „A language
  without examples"); and the copy-fit pass puts the changed lines into the page in the
  run's tree for its screenshots, and the orchestrator takes them out again before the
  synthesis, or before the build where the pass runs after a keep (3 → „The copy-fit
  pass"). The first two are written in the run's tree and are committed with the run's work: the spec names them and the build's commit
  takes them (step 5), or, where the run builds nothing, they are committed alone on the
  run's branch before the run ends. A run that builds nothing but has committed something alone on its branch — these, a
  correction of a line the setup drafted (`docs/site/page.md` → 5), or the look's line
  (`docs/site/run.md` → „The owner's „new design language"") — offers no
  worktree removal where it would otherwise offer one: that work is merged
  (`docs/engine/steps.md` → 7 → „The merge"), and the worktree goes unasked once the work
  is done (`docs/engine/steps.md` → 8).
- **The user is asked** at the stops of „Where a site run stops" (above), as it says. A
  further `AskUserQuestion` is also allowed for revised pictures at the redrawn-pictures
  stop, a revised structure at the structure stop and a new round of arguments at the
  arguments stop, each asked at most twice more.

## Build paths

A site rework is built **from its picked first screens** (3 → „C. The page's first
screens"): each screen is the reference for its section and the build is code-led.
Every `design-harness generate-image` call names its `--out` in the scratchpad; no comp
folder or build-phase state is kept in the project. A plate is, for a picture
of the app in the generated form or on a generated render (`PRODUCT.md`'s pictures'
rules): the comp's region regenerated as a picture with
`design-harness generate-image --ref <crop>` (where no comp covers the
section, the mock of the screen it stands in, with the piece hidden, is the reference),
always as a cutout with `--background transparent` — the object with what it hangs or
lies on, where that is part of it (a sign with the wall it hangs on) — so it stands on
its section's ground; its short in-scene words lettered in it — each given verbatim in
the prompt, which names them as the picture's only words — rendered at least twice its
width on the page, or at the largest size the generator takes and no less than one and a
half times it, its prompt kept beside it for its record, and the HTML of a combined
piece laid over it: either on a surface the render leaves blank and facing the viewer,
placed by that surface's box measured on the render (in % of it), so the HTML lies flat
with no fitting; or across it as a staging, turned with it and clear of every lettered
word (handwritten notes laid across a sheet). Each render — one that letters no words
too, against an empty list — is laid first on the colour behind the piece (its mean
where that ground is a gradient or a photograph; `design-harness crop` with
`--flatten #rrggbb`), and the agent that made it has its lettering transcribed by a
blind call that has not seen the list (`design-harness blind-read --question
transcribe`), and the agent compares the transcript with the list character by
character, diacritics included (the language preset's); a word it marks unreadable
counts as a mismatch. A doubt the reader raises about one letter's form (an accent or a
mark drawn apart from its letter, as some serif faces draw it) is put to a second blind
call on a crop of that word alone, enlarged, and its reading decides; a doubt it raises
again counts as a mismatch. A call that errors or returns no transcript is taken once
more and then treated, for that picture, as the blind call not running. The agent also
opens each render for a stamp, a signature, a seal, a logo or a person's name. A misspelt,
unreadable or extra word (the small lines of a thing made of text aside: 3 → „Every first
screen is checked for how much it asks the visitor to read"), or one of those marks, means a new render, at most
two renders per candidate in a round (at B or C, per picture); a candidate still failing
after them is dropped from its candidates or replaced by an HTML candidate of the same
brief, the reason printed beside them, and at B or C its piece is drawn in HTML instead,
the reason printed on the sheet. Where a picture agent's redraw after a reader fails its
lettering, the earlier render stays among the candidates, marked with the reader's
words. A round is a picture agent's (1), a reader's redraw in its (4), the owner's
change at its stop, a live first screen's or a coded pair's draw at B, a first screen's draw at C, a redraw at C
after its readers, or a page rework's redraw round; each opens at most two renders of
its own, and in each the picture's words pass the copy checks before it is rendered — at
B and C the agent drawing the screens returns a generated picture's words to the
orchestrator for those checks and renders on their answer. Where the blind call cannot
run, no lettering is verified, so a piece that would carry it is drawn in HTML and the
report says so. Step 6 reads the built page's lettering once more. A comp's logo is a
placeholder: its prompt leaves the product's mark to the image model, the readers and
the checks pass over it, and every mock, drawn screen and build sets the product's mark
in its place, as the site's „Design-run instructions" (or a file they name) say it is
drawn — a build through the site's logo component, a scratchpad mock as they say a mock
draws it; where they say nothing, as the site's layout sets it today, its markup copied. Fixes are
code-led as on any surface.

**Without image generation.** A sketch stands for a render wherever a comp check names
one. Two generators make the site's pictures: the picture maker
(`design-harness generate-image`), which needs `IMAGE_GEN_AVAILABLE` in
the context output (`design-harness context`; an `OPENAI_API_KEY`), and the image tool (`design-harness
image`), which needs its own key (`FAL_KEY`) — each from the environment or the user's
key file (`docs/settings.md` → „The image keys"). Step 0's `config show` says which is
set (`imageKeys.OPENAI_API_KEY`, `imageKeys.FAL_KEY`): a run reads it there, before any
step that would make a picture, and never calls `design-harness image generate`,
`train` or `animate` where `imageKeys.FAL_KEY` is `false` (`styles` and `adopt`, which
send nothing to fal, still run). Without the picture maker, a
picture agent's comps are skipped (2b, item 6), the language pairs and the roll's comps
are HTML sketches (`docs/site/page.md` → „Build paths"), a piece whose brief would pick
the generated form or a generated render is drawn in HTML, and a painting, a photograph
or an atmosphere (3 → „A generated picture on the page") is made with
`design-harness image generate` in a scratch style (`docs/site/pictures.md` → „Styles").
Without the image tool's key, nothing is made with `design-harness image`: an
illustration inside a piece is built in the page from the tokens (3 → „Every picture of
the app starts as a brief" → „The staging"); a painting, a photograph or an atmosphere
it would have made is not made — on a screen the run draws (a language pair, a first
screen) the ground its direction's card or its brief names stands in its place, drawn in
CSS, flat where the card names a texture (`docs/site/look.md` → 3a → „its texture"), and
a section the run does not draw keeps today's picture; and no clip and no depth map is
made, so a hero's painting, illustration or photograph the picture maker made stands as a
still (`docs/site/pictures.md` → „Depth pictures"). A
field drawn in code needs no key, and is built all the same, its texture with it. A
video section of the owner's footage, an app reel or a stock clip needs no key and is made
all the same; one whose loop would be generated stands still on the ground above, and the report's
„Content to make" names the footage to film.
The report says in one line which of these the run met. This is the one statement of
that fallback; every step that makes a comp or a generated picture follows it.

A rework's comp round, and what its comps become without image generation:
`docs/site/page.md` → „Build paths".

## 1 — Worktree and context

- **The dev server** is `surfaces.<s>.start` at `surfaces.<s>.url`, found or started as
  the shared step 1 says. The state the site is designed for is the one a production
  build serves: only the proof the company holds (`docs/site/records.md` → „Trust is
  content"). Where the site shows sample proof only under a development flag (sample
  quotes in place of testimonials it does not hold), the run starts its server with
  that flag off, as the site's „Design-run instructions" or the file they name for the
  mechanics say it is turned off; where they do not say, the samples are captured as
  served but judged as absent: no section, argument or composition rests on them, and
  the report names the flag and its samples to remove (`docs/site/records.md` →
  „Testimonials are real or unpublished").
- **Check the product facts are current first.** Read the stamp at the top of the
  product facts (`surfaces.<s>.records.facts`) by `defaults.facts.stampPattern`. Whether
  the project has a `ui` surface, and its root, is read from the other surfaces' kinds
  and roots step 0 read (`docs/engine/steps.md` → 0 → „Resolve the settings once").
  Where the project has a `ui` surface, run `git log --no-merges --oneline <sha>..HEAD --
  <the root of each ui surface>`, each root's `CLAUDE.md` left out (`':(exclude)<root>/CLAUDE.md'`:
  the plugin's runs write its everyday section; `<sha>` the stamp's `sha` group); where it has none,
  the stamp is the owner's dated word, and it is behind when its date is more than
  `defaults.facts.maxAgeDays` days old. A stamp the pattern does not find, or one with no
  commit while there is a `ui` surface, counts as behind — but facts whose commits a sync has
  judged are not: where `design-harness sync-check --surface <s>` says `in-step`, they are
  current. The run refreshes nothing:
  when they are behind, it goes on with them as they are, and its report says so in one
  line, naming the commits or the stamp's age and `/design-harness:improve <s>`, which the
  owner types with nothing after it: a sync, which brings the facts and the pages that state
  them up to date together (`docs/site/sync.md`). No design run starts it.

## 2 — Capture

- **Only the site, served from this tree.** Every capture, walk and check — a page, a
  path, a redirect — is made on this tree's dev server or a local build of it. The
  deployed site is never fetched: it lags the tree the run is changing.
- **No account** (a marketing site signs no one in), the state its start command serves
  in place (step 1).
- **The phone viewport always**, beside the judging one.
- **The interactive parts are sequences** (the site's islands: a question flow, a
  form, a newsletter signup, the header's menus, a fold): each is walked by the
  plugin's walker, `design-harness site-walks --surface <s> --base <url> --pages <the
  run's pages>`, never a hand-written loop. It finds the parts on each page itself and
  walks every form and flow twice — the first option at every choice, then the last —
  from its first screen past the last answer, filling its fields with plausible values
  and shooting each screen at the viewports; it opens the header's menus and the
  disclosures; it prints one line per file and a manifest. It never sends: a form is
  walked to the point of sending, and its sent state is named not walked („sent state
  not walked"). What it could not get through — a flow whose primary button changes
  nothing, a press that leaves the page, a part hidden at a width, a branch neither the
  first nor the last option opens — is named not walked with the walker's reason, in
  the capture list and the report, and is not judged.
- **Scroll through a page before a full-page capture** — a picture that animates into
  view shows its rewound start until it has been in view. A page with a part the scroll
  drives (3 → „Graphics built in the page, and their motion" → „A seam between two
  grounds", „A hero that opens into the next section") is captured whole with `--reduced-motion` beside the capture's other options,
  where each such part is drawn once and holds nothing; how it moves is judged from its
  `--scroll-frames` film.

## 2b — The site inventory

The site inventory is the shared step 2b, written down before diagnosis. Step 2c is
skipped; on a run on one page, 2d still runs, the siblings being the other pages built on the same layout (found
from the layout component the page imports). A whole-site run's inventory:
`docs/site/whole-site.md` → „The page inventory runs at site scale".

1. **Visitor sources** for this page (search terms, the sales call, a link) and what
   each arrival already knows. The page's words, links and landmarks in rendered order
   come from `design-harness page-text --surface <s> --base <url> --pages …` — never a
   hand-written HTML stripper.
2. **Claims and their proof.** Every sentence asserting something about the product or
   the company, beside what on the page or in the repo proves it. A claim without proof
   is a finding; a proof the company holds but the page omits (a real testimonial, a
   public changelog) is a finding of the other kind.
3. **The trust list** (`PRODUCT.md`'s „Trust is content" list), item by item, present or
   absent, and who runs the site (`PRODUCT.md` → „Capabilities and Constraints"), present
   or missing where the visitor looks for it. Present or absent is read in `PRODUCT.md`,
   not on the page: a trust item `PRODUCT.md` writes absent (proof the company does not
   hold) goes to the report as an item for the owner to collect, never to the page as a
   section to fill (`docs/site/records.md` → „Trust is content"); one `PRODUCT.md` holds
   that the page does not show is a finding of item 2's other kind; who runs the site, missing where a
   visitor looks for it, goes to the report (7 → „Facts the site does not show"), never
   to a section or the first screen; an operator's line used as a proof
   (a founding year, „years in business", a company section on the homepage) is a
   finding.
4. **The conversion path**: every door on the page (sign-up, contact, a free tool), in
   order of commitment, and whether the page ends on one.
5. **The product, from the product facts** (`surfaces.<s>.records.facts`) — never from the site's own copy, which is
   what earlier runs wrote: what this page should carry, area by area.
6. **Every section captured alone** at the judging viewport, whole, for Assessment A's
   section verdicts (3 → „Every section is read blind, whole" says how; not cut from the
   full-page capture), **and every picture of the app cropped alone** from the judging
   capture, for the standalone test (`PRODUCT.md`'s pictures' rules), and beside the
   picture nearest to it on the page — captured with `design-harness mock-shots <dir>
   --surface <s> --base <url> --pages … --viewports <the judging viewport> --element
   "<the classes of the page's pictures, read from the role index at the head of the
   stylesheet's component layer>"`, never a hand-written script — the page's slices, its sections and
   its pictures in one call per page, each a named group (`--slices --element
   "sections=…" --element "pictures=…"`). **On a placeholder page** (3 → „Assessment
   A"), and on a site that is only its starter page (the bullet after it), no section and no
   picture is captured alone or read — Assessment A returns no section verdict there, or does not run, and a new site's scaffold, the usual placeholder, names no section or
   picture class in its role index yet — and the capture list says so in one line; the
   page's slices are taken all the same. **A picture of the app shown only in a walked
   state** of an interactive part (a tool's result) is not on the page at rest, and no
   capture tool sets a fragment into a state a walk reaches. Today's piece is captured
   in that state with `design-harness app-shots` without an account — a states file
   whose steps answer the part's questions as the walk of that part answered them
   (step 2), then a `measure` step on the piece and a `shot` — and cut
   with `design-harness crop` from the measured box. A picture agent's candidates for
   it, its comps' `--ref` and its section mock ((1), (3) and (7) below) are made on a
   static stand-in of that state: the page as served, the part's root replaced by a
   fragment the picture agent writes from the walked screenshot — the state's heading,
   lead and words as the walk shows them, the piece's slot holding the candidate, or
   empty for a comp's reference — with `design-harness page-mock --surface <s> --replace
   "<the part's root>=<fragment>" --strip-scripts`, the stand-in named so beside the
   candidates and on the sheet. Step 6 reads the built piece in its walked state, captured the same
   way. Where the walker did not reach the state the piece is not reached: it is named
   not walked and not redrawn, and the report says so. **The header is captured alone too** (a page with
   no header, as a new site's scaffold, names it so in the capture list), at the
   judging and the phone viewport, at the top and after the first scroll, for its
   verdict: `design-harness app-shots` without an account, a `scroll` step past the
   first screen and a `shot` per state, cut with `design-harness crop` from the header's
   box, read at the top and once stuck with `design-harness measure --select` on its root
   element; the craft bar's headers are read at the top at the judging width from the
   first slice of each site's homepage in the run's craft-bar snapshot.

   **Every existing piece is read blind at the diagnosis.** Where the page holds a
   picture of the app, the capture agent also takes the craft bar's product-picture crops
   into the run's craft-bar snapshot (3 → „The craft-bar store") and copies them, our
   pieces and the anchors under neutral names for the craft-bar readings
   (`design-harness blind-set`). Beside Assessment A, the orchestrator starts a blind
   reader on each piece alone and the two craft-bar readings, the same readers and
   questions as on the built page (3 → „The built page is checked as a whole page, too"
   and „Beside the craft bar"). A piece a reader fails — it cannot say what the piece
   shows or why it helps the visitor, it names lettering in it it cannot read (the small
   lines of a thing made of text aside: 3 → „Every first screen is checked for how much it
   asks the visitor to read"), it calls it a card of text, or, while the product is not open yet and nothing of it is at hand
   (3 → „The screen"), it calls it a real app piece — is marked (an interactive element aside:
   `docs/site/interactive.md` → „When it runs") to redraw in the synthesis with the reader's
   words, whatever Assessment A found. A piece's place beside the craft bar (3 → „Beside
   the craft bar") marks nothing by itself: it goes to the report beside the piece, for
   the owner. What a note that names a kind of picture marks: `docs/site/maintain.md` →
   2b, item 6.

   **Every existing section is put beside the craft bar at the diagnosis, too.** Beside
   Assessment A, the capture agent makes the page's set of sections from the section
   crops above and the craft bar's section crops (2b, item 7), and the orchestrator runs
   its two readings (3 → „Each section beside the craft bar"). Their places mark nothing:
   they are printed at step 4 and are the before places step 6 prints beside its own.

   The section crops go to Assessment A, which returns a composition verdict for each
   section (3 → Assessment A). The inventory lists the pictures of the app; one the
   diagnosis or the owner's note marks to redraw gets, after the synthesis (in an
   exploring run that keeps its argument and language, after the language stop; 3 →
   Assessment A), a picture agent (the agent table: it redraws pictures of the app and
   photographs, a piece as HTML, a generated picture or both, as its brief's form picks),
   which writes every brief and draws every candidate itself: two or three rendered
   candidates in the section layout it would ship in, „keep the current piece" and „no
   picture, the words alone" always weighed among them — save a candidate `PRODUCT.md` →
   „What binds every design direction" rules out for that picture, which is neither drawn
   nor offered, the rule named beside the picture's candidates —, each candidate written first as a
   picture brief (3 → „Every picture of the app starts as a brief"), every state checked
   against the app's code (or, where nothing of the app is at hand, as that brief's „The
   screen" says); the candidates differ in their look at a glance — each brief
   opens with its own (3 → „Every picture of the app starts as a brief") — and in the
   example they draw (which records, which documents), not only in its arrangement, and
   each is read blind (step 3) before one is recommended, by readers the orchestrator
   starts on the picture agent's crops — three arrangements of one example fail the
   reading together. Where the project has a `ui` surface, a composed capture of the
   screen is one of them where a screen of the app holds the claim in words a visitor
   understands (`docs/site/app-pictures.md`). Their staging is open as well (3 →
   „Every picture of the app starts as a brief" → „The staging"; `PRODUCT.md`'s
   pictures' rules: true to the app in what a picture claims, free in how it looks),
   while the ground each stands on stays its section's: what a section's pictures stand
   on counts as layout, which a picture note leaves to C (`docs/site/maintain.md` → 3 →
   „C" → „In a settled run that is not a page rework"). A picture's example usually has
   a shape of its own (a month as a grid of marks, a deadline as a date, an input
   wired to the document it produces, the one overdue item in a ledger): the candidates
   set their words in such shapes, and at most one of them as rows of names and states —
   a composed capture of a list screen counting as that one — only where the claim is a
   list. The pictures of the app in one section are drawn by one picture agent.

   Where the diagnosis's readers or Assessment A name a section's ground among what makes
   its pieces look cheap or unfinished, their words go with that section to C where
   Assessment A marked it to recompose, and otherwise to the report's queue as a run that
   draws that section's first screen, where its pictures and what they stand on are
   staged together. Before the briefs, the picture agent reads the calibration gallery's
   (`surfaces.<s>.records.calibration`) `liked/` and `approved/` for the finish the owner kept — not their
   surface or arrangement — its `too-loud/` for the noise the owner turned down and its
   `too-quiet/` for the flatness the owner turned down; a folder that holds nothing yet
   is skipped, and the agent says so. Today's piece's grammar binds no redraw; every
   candidate is put beside the craft bar's pictures (3 → „Beside the craft bar"); every
   candidate's words also go through the copy checks (3 → „The words inside a designed
   piece are copy"), in the order below; the run
   builds the one the owner picks („Where a site run stops" → „The redrawn pictures") and
   links the others in the report; once the look is settled, every candidate holds to
   `IDENTITY.md`'s fixed core. A section whose first screen the run draws (3 → „C"), and
   that the owner does not keep at the compositions or first-screens stop and its section
   reader does not keep (`docs/site/maintain.md` → „Where a site run stops" → „The first
   screens"; 3 → „Assessment A"), gets no picture agent: a marked picture in it is redrawn in that
   screen from its own brief, and the checks there and on the built page judge it.

   **The order.** (1) The picture agent writes the briefs, makes each comp, runs
   `design-harness evaluate-copy` on the words of every candidate but a composed
   capture, and makes the candidates — a generated or combined candidate's render
   waiting until its words come back from (2), so a reworded string costs no render.
   **Every candidate the agent draws, but a composed capture and a photograph or a
   painting of the visitor's world, is drawn to a comp, and
   made in its brief's form:** a generated image of the piece standing in its section at
   the judging viewport, made from its brief's look at a glance and its records with
   `design-harness generate-image --size 1536x864 --quality high --background
   opaque --out <scratchpad>/<the comp's name>.png` under `docs/engine/directions.md` → „Drawing a direction", a capture
   of the section with today's piece hidden (`design-harness mock-shots --css`) as
   `--ref` — where the section runs taller than one screen, a judging-viewport slice of
   it that holds the piece whole, named in the brief — the prompt saying the reference
   gives the section's ground, its words and the page's faces and colours, not the
   piece, and that the comp's lettering is the reference's rather than the mock's; at
   most two renders per comp and twelve per picture agent in a run, a comp that shrinks
   the piece to a small card of text rendered again within them, its lettering not read
   as copy. The candidate is then made in its brief's form to match its comp: an HTML
   candidate built in the page; a generated one made from its comp's region as „Build
   paths" makes a plate, its renders counted per round as „Build paths" says and apart
   from the comps' twelve, its words read as it says; a combined one both, its render
   first and its HTML laid on it. A composed capture takes no comp, since it shows its
   screen as captured. A photograph or a painting of the visitor's world (3 → „Every
   picture of the app starts as a brief" → „The screen") takes none either: it is made
   and judged as 3 → „A generated picture on the page" says. Without image generation the comps are skipped („Build paths" →
   „Without image generation").

   (2) The orchestrator resumes the argument agent on those words — their plain words
   and the product facts, a stand-in for an app label judged a fair one or not — and a
   string it or the evaluator fails goes back to the picture agent, resumed, reworded
   once; it then renders its generated and combined candidates from the words as they
   stand, each render transcribed and compared as „Build paths" says.

   (3) The picture agent puts every candidate into a scratchpad mock of its section —
   the page's own markup and stylesheet, the section's heading and lead as the copy path
   returned them (today's, where the owner's keep after a structure pick keeps today's
   lines), built with `design-harness page-mock` (a fragment per candidate) — and
   captures it at the judging and the phone viewport with `design-harness mock-shots`, so
   nothing enters the repo before step 5; sets each candidate that has a comp beside it,
   names what the comp dared that the drawn piece did not and closes it once
   (`docs/engine/directions.md` → „The build path" → „The comp check"), any new render within the round's two; measures each
   composed capture's scale and recuts one outside the band once, dropping one still
   outside it with its reason printed beside the picture's candidates
   (`docs/site/app-pictures.md`, where the project has a `ui` surface); crops them; copies
   them for the craft-bar readings beside the craft bar's product-picture crops in the
   run's craft-bar snapshot, taken first where it lacks them (3 → „The craft-bar store"),
   the anchors (3 → „Beside the craft bar") and today's piece, cropped from the diagnosis
   captures, as the candidate „keep the current piece"; and returns.

   (4) The orchestrator starts the blind readers, the two craft-bar readings (one pair
   per marked picture, holding that picture's candidates and today's piece) and, for the
   hero's picture, the headline reader on its section's screenshot, alone; a candidate
   the picture reader or the headline reader fails goes back to the picture agent and
   through (1)–(3) once more — its comp standing unless the reader's words change the
   brief's look at a glance, and then taking at most two new renders, the round's two —
   and one that fails again stays among the candidates marked failing with the reader's
   words. The craft-bar readings place every candidate and send none back.

   (5) The picture agent, resumed, finishes every drawn candidate with the polish pass
   (`docs/engine/assessments.md` → „Polish") once, on each piece and its
   scratchpad mock only, on the HTML of a piece alone (a generated render is finished
   as rendered), changing no word of a designed piece and nothing of the look the page
   is built in (the settled look, or while exploring today's candidate's), its brief and
   comp being the design record the pass keeps, in place of what `DESIGN.md` says of
   today's pieces, and running no detector (the build's one detector run, `docs/engine/steps.md` → 5,
   takes the page that holds the piece among the changed pages, and names a piece shown
   only in a walked state not overlaid), and naming
   what it changed in one line per candidate in the report, and captures, crops and
   copies the finished candidates as in (3); they then go once more to a fresh picture
   reader each, through a new pair of craft-bar readings per picture and, for the hero's
   picture, to a fresh headline reader, as in (4); a candidate a reader fails is marked
   with its words, and the craft-bar readings place each.

   (6) The orchestrator recommends one by these last readings: among the candidates no
   reader marks — or among all, where every one ends marked — the one the craft-bar
   readings rank highest, or, where they could not be trusted, the one it reads as most
   finished, saying so; „no picture, the words alone" and a candidate of the visitor's
   world built in the page (3 → „Every picture of the app starts as a brief" → „The
   screen"), which take no place in the craft-bar readings, are weighed by the other
   readers. A photograph or a painting of the visitor's world is not among the
   candidates recommended here: it is asked at „A new set of photographs" (5), after
   this picture's stop, with the candidate picked here as its „Keep the current", and
   one the owner picks there takes the picture's place. The marks and the places are
   printed beside the candidates.

   (7) Once the candidates of every picture of the app the picture agents redraw have
   reached (6) — on a whole-site run, those of every page it redraws on
   (`docs/site/whole-site.md` → 2b, item 6) — each section where the recommendation
   changes at least one picture (a drawn candidate, or „no picture, the words alone") is
   seen whole with every picture's recommended candidate in place: its picture agent,
   resumed, mocks it with one `design-harness page-mock` call whose one `--replace` swaps
   the section (`--strip-scripts` added where the section holds a piece shown only in a
   walked state, as its stand-in was made), by a selector only it matches, for its markup — its own element and
   classes kept, so the selector still finds it — with every recommended candidate in
   place (the tool swaps a selector's first match, and a section's pictures can share a
   class), captures the section alone at the judging viewport with `design-harness
   mock-shots`, `--element` on that selector and `--out` at the folder named candidates
   inside the reading's folder, the file it writes for that one match (its name ending in
   el01) being the candidate, and returns, and the orchestrator starts the gallery reader
   on that file as 3 → „Judged against the calibration gallery, not counted" says. The
   reader's place — too quiet, right, too loud — and its reason reach the owner beside
   the section, and nothing is restaged for them: the owner names a change at the stop.
   The orchestrator then makes the sheets with `design-harness option-sheet` from the picture
   agents' captures (the shared step 4 → „A choice between pictures is made on one sheet"):
   one of the recommendations together, unnumbered, its two columns „As recommended" and
   „Today", a row per such section whole at the judging width, the reader's place — too quiet,
   right, too loud — and reason in its caption; then one per picture, its title that picture's
   question's first sentence, a column per candidate in the question's order, one named only in the question's text
   after the options: the piece in its section at the judging width with its marks and place in the
   caption, and its comp under it; „no picture, the words alone" its section mocked without the
   picture; today's piece in its section the column of „Keep today's picture". The message
   links them all, a line each; the owner picks one
   per picture („Where a site run stops" → „The redrawn pictures"); a change the owner
   names goes back through (1)–(6) for that picture and comes back as the same question.
   A photograph is picked at its own stop („A new set of photographs") and is not asked
   here. Past ~250k `subagent_tokens`, a fresh picture agent takes over with the briefs,
   the crops and, for a generated or combined candidate, its renders, their prompts and
   its lettering list.
7. **The craft bar's sections, listed.** On every run on a page, whatever its note, the
   capture agent takes each craft-bar site's homepage, top to bottom, and its list into
   the run's craft-bar snapshot (3 → „The craft-bar store"; „the run looks at the craft
   bar" gives the capture command), a list it makes written into the site's snapshot
   folder as sections.md: per section, what carries it (a picture, a number, a table, a
   list, a grid of cards, tabs, a timeline, a comparison, a quote, type alone), its parts
   in order and where its colour comes from (a material, an image, a gradient, a field
   drawn in code, a flat fill), with how much of the page is the calm canvas and the page's height at the
   judging width. Where the gallery's `anchors/sections/` holds a section (3 → „Each
   section beside the craft bar"), the agent also cuts every section that list names
   whole, from its heading to its last element, into the snapshot folder's
   section-crops/: its box read with `design-harness measure --surface <s> --base <site>
   --pages / --select <the section's selector, read from the site's markup>` at the
   judging width, cut with `design-harness crop` from the homepage's full-page capture in
   home/, opened as „Beside the craft bar" opens a crop (no edge cutting through a
   heading, a picture or a card; a cut one taken again once, or left out), then
   section-crops/done.md once every listed section is cut or left out. What a rework of a
   page other than the homepage adds:
   `docs/site/page.md` → 2b, item 7. Step 4 prints them beside Assessment A's list of our
   page (3 → „The page's sections, read as a sequence"); the compositions read them as a
   vocabulary of what can carry a section — not an order, a grouping or a sequence — and
   take no one site's list as its own, and the directions get what carries the sites'
   sections only as counts, in the craft bar's ambition (3 → „the run
   looks at the craft bar"; `docs/site/look.md` → 3a and `docs/site/page.md` → 3 →
   „C").

## 3 — Diagnose

- **Assessment A** also gets the product facts (`surfaces.<s>.records.facts`: what the visitor
  has today, the benefits and their ranking, what the product never does, the checkable
  numbers), and once the look is settled — the look as `docs/site/run.md` → „Step 0 —
  the three inputs" reads it — `IDENTITY.md`, whose fixed core binds its proposals. Its improvements are ranked by the outcome `PRODUCT.md` names — for a site,
  a sceptical visitor taking the next step — and a change that would make the page more
  convincing is a finding even when nothing on it is broken. **A structural proposal** —
  a page merged, removed, added or moved to a new URL, or a navigation item added or
  removed (a navigation label reworded is a copy change, the writer's; a proof a page
  rework's argument moves between the homepage and a page that stays is that
  argument's, `docs/site/page.md` → 3 → „Pages may cut"; a composition arranges the
  navigation's items and leaves which items there are to the structure) — names what the
  visitor gains (pages they no longer open before they meet the argument's leading
  proofs, a page that only lists other pages gone, the homepage carrying what a sceptic
  needs to decide) beside what it costs: each URL that goes, with what reaches it from
  outside the site (search, links from the product and its e-mails, shared links) and
  the 301 it needs as the site's „Design-run instructions" say redirects are made (else
  as the site's framework makes them), the code
  tied to the page, and the length it adds to the page that takes its content. The
  site's own links are rewritten in the same build and cost nothing. On a page run, or a
  whole-site run whose structure pass is skipped, A's structural proposals are not built
  in that run: each goes to the report's queue as a whole-site run
  (`/design-harness:improve <surface>`) with a note naming it, where the structure
  pass weighs it with the rest of the site. On the site it judges how the copy sits in
  the design — its length beside a picture, its hierarchy, a section that reads
  text-heavy — and writes no replacement line: the lines are the writer's, so two agents
  never propose two versions of one line. It gets the section crops (2b, item 6) beside
  the full-page captures and judges each section's composition from its crop, at the
  size a visitor reads it: a full-page capture shrinks a section to a strip in which a
  block standing apart looks tidy. Beside its return (`docs/engine/assessments.md`) it returns one
  line per section — keep, fix or recompose, with why — so a section's verdict stands
  outside the page's priority issues and their slots, and one line for the header, the
  frame every page shares, judged the same way from its own crop at the judging and the
  phone viewport, at the top and after the first scroll, beside the craft bar's headers
  at the top at the judging width: keep, fix or rework, with why. A header marked to fix
  or rework is a frame finding printed in step 4 with A's words. It is answered by a run
  that arranges the header — a design-language round whose owner picks a direction, its
  language built into the header (`docs/site/look.md` → „Two modes"), or a page rework
  of the homepage, whose compositions each arrange one (`docs/site/page.md` → 3 → „C") —
  or by a run whose note names the header. Any other run, a design-language round whose
  owner keeps today's language or today's page, and a homepage rework whose owner keeps
  today's page, builds nothing for it and queues it in the report as a
  run whose note names the header, with A's words; a rework mark where the homepage's
  page line is settled goes into the report as a proposal for a new homepage composition
  instead (`docs/site/run.md` → „Two modes" → „A page's own mode"). So a header verdict widens no
  note's scope. Its prompt carries `docs/site/page.md` → 3 → „Each section makes its point to
  a visitor who skims" (a section of type alone, the page's alignment and measure) and the section reader's tests word for word (3 → „Every
  section is read blind, whole"); A has read the product facts, so its reading of what a
  section tells is weaker than a blind reader's, which is why the readers still judge
  the first screens and the built page. A „fix" is a page-local finding; the
  „recompose" marks come ordered worst first. A section marked to recompose is a
  composition finding printed in step 4 with A's words; one marked only for its words —
  what it tells, or a caption describing another picture — on a section whose heading,
  lead or caption the copy path changed is a copy finding instead, which the copy-fit
  pass re-judges. Wherever nothing is built for a marked section — an exploring fixes
  run, a run that ends with argument and language kept, a section past the cap of three,
  a page or a section the owner keeps at the compositions stop or the first-screens stop,
  or that its section reader keeps (`docs/site/maintain.md` → „Where a site run stops" →
  „The first screens") — the mark goes to the report's queue as a run that draws its first screen. A picture
  marked inside such a section is still redrawn: the picture agent takes it, after the
  compositions or first-screens stop where the owner kept the page or the section, once
  the sheet is read where its reader kept it, after
  the language stop in a run that ends with argument and language kept, and after the
  synthesis otherwise. What a recompose mark draws in a settled run that is not a page
  rework: `docs/site/maintain.md` → 3 → Assessment A. The verdicts in a rework, and
  today's page judged for a page rework's composition sheet: `docs/site/page.md` → 3 →
  Assessment A. **On a placeholder page** — one `IDENTITY.md` → „Built so far" names
  nothing built on, as the old homepage of a site being replaced (`docs/engine/create.md` →
  2b); a site that is only its starter page is the next bullet's — there is no design to judge: A says so
  in one line and returns no section verdicts, no header verdict and no page-level
  finding; its before score is printed marked as the placeholder's, and step 7 prints
  the after score beside it as not like-for-like.
- **A site that is only its starter page is not reviewed at the diagnosis.** Where the
  one page the site serves is the placeholder its setup wrote (never on a site being
  replaced, `docs/engine/create.md` → 2b, whose old pages are read), neither
  Assessment A nor Assessment B starts at step 3, and no before score is recorded: what the run
  does follows from its route (`docs/site/run.md`) alone, and nothing waits for a review of a page with nothing on it.
  - **What starts beside Assessment A, or once it has returned, starts without it**: the
    material agent once the site inventory is back; the structure agent once the site map
    is back; the hooks agent once the material is; the argument agent once the inventories
    and the material are. So the capture agent returns first with the site map, the craft-bar
    sites' homepages and their page sets among it, and is resumed for the rest: the craft bar's
    pictures, section lists and type tables are taken meanwhile, and only what reads them
    (the directions, through the craft bar's ambition) waits for them. The structure is
    settled once the structure agent has returned.
  - **Step 4** prints „A new site: no before score" in the before score's place, and nothing of
    a design review, since none ran. **Step 6**
    runs both assessments on the built page as ever, with no before captures, no before
    findings to check one by one, no side-by-side sheet against the starter page, and no
    before list of its sections or line of their places to print the after's beside; A
    judges the page by the spec's acceptance criteria, and any finding of B's on what the
    build changed is a miss, as on a new screen (`docs/engine/steps.md` → 6, item 2).
    **Step 7** prints the after score alone.
- **The page's sections, read as a sequence.** A section's verdict is given from its
  crop, where each section of a page that repeats one heading, lead, link and picture in
  section after section passes alone. So on every run on a page, whatever its note,
  Assessment A also returns the shared step's list (step 3 → „On a page read top to
  bottom as sections"): what carries each section, its parts in order, what each claims
  beside its heading, and the page-level finding where more than half of the body — the
  sections between the hero and the close — is one pattern, the same parts with only
  their placement changed. Step 4 prints that list beside the same list for each
  craft-bar site (2b, item 7), with the page's height beside theirs. What follows from
  the page-level finding:
  - **Once the look is settled**: in a page rework, `docs/site/page.md` → 3 → „The
    page's sections, read as a sequence"; in a settled run that is not a page rework,
    `docs/site/maintain.md` → 3 → „The page's sections, read as a sequence".
  - **While exploring**, a run that goes on to C draws every section anyway, and A's
    list goes into the screens' brief; in a run that draws none, the finding goes to the
    report's queue as a run on that page with no note.
  - **At C, in either mode**, the agent that drew the screens writes the same list for
    its own screens before the gallery, headline and section readers read them. Where
    more than half of the body's screens are one pattern, it recomposes the ones whose
    content asks for another carrier, once — on the look route never the hero's or the
    feature section's screen, which the picked pair's renders set (`docs/site/page.md` → 3 →
    „C"); where only they could be, the sheet prints the list as it stands — so the readers read the screens the owner
    sees; the sheet prints the list either way. In a page rework's drawn composition
    this recompose is part of the draw, before its readers (`docs/site/page.md` → 3 →
    „C").
- **Assessment B:** a picture of the app shows the app's screen, so a „card inside a
  card" on one is expected; that finding, and a detector finding that is the look as picked
  (below, „The „Refuse" list on this site": on an item of the „Refuse" list,
  `docs/engine/refuse.md`, that is earned, named or shown, or on a treatment of the look
  being built or kept),
  is not counted as a defect: it is left unfixed and named in the report
  (`docs/engine/steps.md` → 7).
- **Hooks**, on a run that writes several arguments: `docs/site/page.md` → 3 →
  „Hooks".
- **Argument and copy — the page's case and its words.** A third isolated agent,
  started with Assessment A (on a run that starts a hooks agent, once the material agent has
  returned: `docs/site/page.md` → 3 → „The material") and seeing neither assessment's output, because no layout
  makes a weak argument convincing and an agent that writes the argument and then judges
  the design against it anchors one judgement on the other. Prompt: `PRODUCT.md`, the
  product facts (`surfaces.<s>.records.facts`), the site inventory (2b), the captures with what
  each shows, and the page's strings in rendered order (`design-harness page-text`). It
  judges no layout, type or colour, and does three things:
  - **The argument.** It starts from the argument the page makes today: the question
    each visitor source arrives with, the one belief the page leaves, the proofs that
    create it in the order the page gives them — each resting on the product facts or on
    proof the company holds; a proof that needs material nobody has made yet is no
    proof of the argument but an item of the content to make (step 4) — and the door it
    ends on. It changes that argument only
    where a proof is missing, rests on no fact, stands in an order that loses the
    visitor, or shares its carrier with another proof (below, „One proof per thing
    shown"), naming which; a different wording of the same belief is not a change.
    **Each proof names the carrier that proves it best** — a confident line, a number,
    a quote, a document, a picture of the app or another picture — chosen for that
    proof, never a picture by default: a benefit the visitor believes from one sentence
    needs no screen of the app, and the app is shown where seeing it is the proof. A
    picture is named by what a visitor sees in it, in one sentence („today's spreadsheet row
    beside the invoice written from the same job"), which its section's note carries, so the
    owner who picks the words sees what picture each section gets.
    A customer's quote and the customers named are placed as `docs/site/page.md` → 3 → „Proof from
    peers always has a place" says.
    **One proof per thing shown.** Two proofs whose best carrier is the same thing of the
    app — the same screen, record or object, such as the report one click sends, a
    report for each client and what a report holds — are one proof with one section,
    kept where the higher-ranked of them stands (the hero, where it is one of them), the
    other's point becoming that section's one fact, or left out: split, they leave every
    composition to show that thing in two sections.
  - **A message note per section.** For each section the argument keeps or adds, the
    agent writes what the visitor should take away from its heading and lead: one or two
    plain English sentences naming the claim and the fact behind it in the product
    facts — or, for a proof the company holds, its slot of `PRODUCT.md` → „Trust is
    content", by its number; for a section that opens on the visitor's pain, the pain and
    the line of the facts it rests on, too; of several arguments, the claim and its source
    alone, with no list of what the line must not say (`docs/site/page.md` → 3 → „True, and
    not hedged" is the one test) — and no wording — no phrase in the page's language and no candidate line;
    and, where the proof's carrier is a picture, its sentence on what a visitor sees in it
    (above), a description for the owner and never a line of the page.
    Every later step checks a line against its note.
  - **Which lines change.** The headline, the hero's lead and each section's heading
    and lead are kept by default. A line changes only when it fails a named test — the
    substance test (vague, unbacked, nothing new, swappable, a repeat, inside), a Voice
    rule of `PRODUCT.md` for its kind, the cold read below, a FAIL of the copy evaluator
    (below; today's lines are run through it first), a flag of the copy reader, or a
    proof of the argument it should carry and does not, or a lead that only repeats what its
    heading and its section's picture or element already show (`docs/site/page.md` → 3 →
    „Each section makes its point to a visitor who skims"), read from the captures here and
    by the section reader at C, which is cut and not rewritten — and its note names the failure. „Flat" or „could be stronger" is not a failure, and nor is the form of
    today's headline (a problem named, what does not work, more than eight words): that rule of
    Voice is for a headline the run writes, a new argument's or the one in place of today's
    where it fails another test. A kept line needs no
    reason.
  - **The cold read.** It reads each section as each visitor source would, with only
    what that arrival already knows (2b, item 1), and names every term, step or
    reference that visitor would not follow, and every section that says how before it
    says what it is. Each one goes into its section's note, for the writer to fix, not
    listed alone.

  The lines themselves are the writer's, written from the notes (the copy path, below).
  Several arguments on a rework: `docs/site/page.md` → 3 → „Several arguments on a
  rework".

  Return, once the copy path (below) is done: the argument as the page makes it today
  and each change to it with its reason, the sections that carry each proof (with each
  proof's carrier) or the gap where one is missing; per section its note; the lines in
  rendered order — kept, or changed with the failure it fixes, its runners-up and any
  line still marked by the evaluator or the reader; the cold read's findings with the
  line that fixes each; the content to make (step 4), each item with what it would prove
  and where it would go once it exists; and, on a run that will render directions or
  compositions — in a later return, once resumed with the hooks and once their own copy
  path is done — the three or four arguments, ranked by real evidence where there is any
  (what it does not rank, the comparison readers order: `docs/site/page.md` → 3 → „The
  arguments, compared"), each with its name and its sentence on
  what it promises
  (`docs/site/page.md` → 3 → „Several arguments on a rework"), its
  lines and whether that evidence clears today's argument.
- **The copy path — from notes to lines.** It runs in every site run: a run whose
  argument agent changes no line starts no writer (save for the description of a page
  built whole, below), and its evaluator pass on today's
  lines is reported only. The orchestrator moves the work between agents, resuming the
  argument agent (SendMessage) for its check; every evaluator run writes
  `--out <scratchpad>/copy-<page>-<argument>-<round>.json`, which is the handoff; each
  of several arguments has a writer of its own, all started together, and one more writes
  every other line of the run (today's, `copy/today.md`, an added page's), so what that one
  has read never reaches them. Each of them runs the evaluator on its own page as soon as it is
  written, and the page's copy reader and register reader start when that writer returns, waiting for
  no other argument; the argument agent checks the arguments' pages in one go, once the last
  is back, and the fix rounds then run side by side; today's page's changed lines wait for
  none of them. **A page's lines are written once, as one piece, checked once, and fixed once:** the
  writer's page is read by the evaluator, the argument agent and the copy reader before
  anything on it is written again (of several arguments, by the register reading too, `docs/site/page.md` → 3 → „The
  register"), and every mark they leave goes back to the writer in one fix round; of several
  arguments, the one the owner picks then gets one more (`docs/site/page.md` → 3 → „The picked
  argument's round"). **In a creation and under `auto`, several arguments have no such round:** each
  is read once, by all its readers together, and only the one the run takes is mended (`docs/site/page.md` →
  3 → „Taken before it is picked, an argument is mended alone"), which holds wherever this
  passage, those below or the agent table („Who does what") say when a reader of several arguments
  starts, or speak of their fix round, of a reading after it or of a reader's second message. A line still marked after the first round reaches the owner with that
  check's words, printed with the lines (step 4) — of several arguments, only the picked
  one's, after its round —, and the build uses it, or the line taken in its place once the
  owner has picked — save a line the argument agent still finds untrue to the product facts or
  to the trust slot it states, which is left out, today's line standing where the page has one
  and, where it has none, the line listed as an open question at the report's end (step 4 →
  „Copy"). When the `claude` CLI cannot run, or the evaluator exits 1 (but for a file over the
  cap, which is split: below) or 2, the lines (at 2, those its report marks ERROR) are marked
  „not evaluated", a heading's line is its best-ranked candidate without a FAIL, and the
  report says so in one line.
  - **The writer — the page's lines, in one voice.** A fourth agent (of several arguments,
    one for each, all started in one message), started when the notes are back. **Of several arguments it is told nothing of how the product works:** it
    gets the stranger's brief (`docs/site/page.md` → 3 → „The stranger's brief"), the passage
    there on „The promise first, said plainly" whole, the native examples below and the
    owner's own voice where `PRODUCT.md` → Voice holds it, and nothing else: no notes, product
    facts, material, register sheet or docs, and of the surface's own rules only those about
    wording, with no file they name. It is told which of the brief's arguments is
    its own, and that the others are being written by others from the same brief: its page
    stays on its own angle and the reason it leads with, so that a visitor who read them all
    would call them different reasons to want the product. Once the pages are back, the
    orchestrator sets their headlines and first headings side by side: where two say the same
    thing, the one the argument agent ranked lower, or listed later where it ranked neither,
    is told in its fix round which words are taken; its line keeps the finished thing it
    names and says its own reason for it. What
    reaches it in a later round comes through the brief too (there). For any other page it
    gets the notes, the product facts, `PRODUCT.md` (its Users and Voice sections, and „Trust
    is content" where a note names one of its slots), the page's kept lines in rendered order,
    and the native examples for the language
    (`<surfaces.<s>.records.copyExamples>/<language>.md`: real headings and leads from sites
    written in that language, each one the evaluator passed) — not the app, the pictures or
    the argument agent's reasoning; the whole-run bullets and step rules it carries
    (`docs/engine/steps.md` → 0 → „The surface's own rules") are read for what they ask of the
    writer, and a file of the app they name is not opened by it. It writes the page's changed
    lines — on a rework, an argument's whole page, headline to close — as one piece in one
    voice, as a native copywriter would say the notes to the site's visitor (`PRODUCT.md`'s
    Users) who has not opened the app, the facts and the trust slots the notes name telling it
    what is true and the notes what each section must leave. It writes in the page's language
    (`surfaces.<s>.language`) from the first draft, with no version in another language in
    between. Of several arguments each writer writes its argument's page into a file of its own,
    `<scratchpad>/copy/<argument>.md` (the argument's name in lower case, hyphens for spaces),
    in the form `design-harness copy-sheet --help` gives, which the owner's sheet is drawn
    from (`docs/site/page.md` → 4): every line a visitor would read, its runners-up under it,
    and nothing of the pictures, which it is not told of. The orchestrator then adds a
    `Picture` line to each section whose proof the argument agent gave a picture as its
    carrier, holding the note's sentence on what a visitor sees in it, copied as given, in the
    language the run speaks with the owner, which the owner's sheet sets in the picture's
    place. The first fix round changes the lines there; every later change, before the owner's
    pick or after it, is put there by the orchestrator (there, 3 → „The picked argument's
    round"; 4 → „The sheet"). It is not the evaluator's copy file (below), which has a form of
    its own. Where the question will offer „Keep today's argument", the writer of today's lines adds
    `copy/today.md` once today's changed lines are final, from the page's strings in rendered
    order (`design-harness page-text`) and one sentence per section that holds a picture on
    what a visitor sees in it, which the orchestrator writes from the captures, both given to
    it for this (that sentence becomes the section's `Picture` line): every line as „Keep today's argument" would leave it, the changed ones in place or,
    after a structure pick that changed what the homepage carries, today's served lines. For the hero headline and
    every changed heading it writes three candidates, each passing Voice, ranks them and
    returns the best first with one line on why it beats the others; leads, captions and
    buttons once. It reads the page through once more in place, every line beside the
    lines rendered next to it (a heading with its lead); a repeat or a contradiction it
    makes there is its own failure.
  - **The copy evaluator — a blind ear.** The writer and the agents that judge it read
    each line beside the page, the notes and the run, and a reader in that position
    passes a sentence carried over from another language word for word, and one whose
    turns a language model reaches for (a contrast nobody asked for, a run of three for
    its rhythm, a stock word of generated copy) as readily as it wrote them. So the writer
    runs `design-harness evaluate-copy --surface <s>` (the language is
    `surfaces.<s>.language`; `--lang` names
    another) on the lines that would ship — for each heading the candidate it ranks
    first, and each lead and caption — and on a runner-up only when the candidate ranked
    above it FAILs; the argument agent runs it on today's lines before it decides which
    change, one copy file per page. The copy files of several pages go in
    one command, with an `--out` for each in their order, and are judged together; each
    argument's writer sends its own argument's alone. It
    sends each sentence on its own to a blind Claude
    call that sees only the brief and the sentence's section — no tools, no settings, no
    CLAUDE.md, nothing of the run: one run, and two more only for a sentence that first
    run flags, so a majority decides every flag. A file whose worst case would pass the
    request cap (`defaults.copy.maxRequests`, counted per file) stops the command before
    anything is sent; the run splits that file rather than raising the cap (its parts'
    `--out` names ending `-a`, `-b`), and sends the command again. Each candidate goes in a section of its own in the
    copy file, with the lines rendered beside it and its note (of several arguments, the
    brief's reason or trouble it says) as the section's `>` line, so no sentence is judged
    beside its rivals.
    - **A FAIL** — most runs read the sentence as carried over from another language,
      or most read it as written by a language model, and name the words that give it
      away. Of a heading's three candidates, the
      best-ranked one that does not FAIL is the line; when all three fail, or a single
      line fails, the writer writes it again from the evaluator's words in the fix
      round, and the rewritten line is run through the evaluator once for a FAIL. The
      patterns are the evaluator's: the writer is never handed them or asked to sound
      human, which writes the opposite caricature, and rewords for them only a line a
      FAIL names.
    - **An `edit`** — a native editor would change these words, though neither question
      fails the sentence — goes to the fix round with the words it names; a line
      the writer keeps reaches the owner with one line on why it stands. It fails
      nothing. The evaluator is calibrated for a language by its native examples (below,
      „A language without examples"): a native line there should not fail.
  - **The argument agent's check — once, at the end.** Resumed with the writer's page
    and the evaluator's JSON, it reads each line three ways: its literal English
    back-translation beside its section's note (a line that claims what the note does
    not, or leaves the note's claim out), the substance test (`PRODUCT.md` → Voice), and
    the product facts — with, for a line stating proof the company holds, its slot of
    `PRODUCT.md` → „Trust is content" — (a line not quite true gets a smaller claim named, and the sentence
    is not bent to fit the fact; of several arguments a line is marked only where an
    ordinary customer would feel misled by it, or where it rests on no line of the facts or
    the material, and the mark names another true claim as strong, never a condition to add:
    `docs/site/page.md` → 3 → „True, and not hedged"; a precise but awkward line is what the evaluator is
    there to catch). Its marks go to the fix round with the others; after it, it checks
    only the lines that round changed, against the product facts alone — with, for a
    line stating proof the company holds, its slot of `PRODUCT.md` → „Trust is content",
    in that slot's words, a pain or a result read as just said — save a line written from a note it changed to answer a no of
    the copy reader, to replace a point or to mend a first screen (below, „The copy reader"),
    which it reads three ways, as above.
  - **The copy reader — what each section tells a visitor.** A fifth agent (of several
    arguments, one for each and one for today's page, whose sections alone it reads, since a
    reader of one version knows the product when it opens the next), started with
    the argument agent's check on the writer's page (of several arguments, when its own page's
    writer returns; when no writer ran, when the argument agent has returned), that has seen neither the product facts, the
    argument, the notes, the app nor the pictures. It gets only the page's words in rendered
    order, and it is told only what the site's visitor does and which tools they know, taken
    from the section reader's paragraph of `surfaces.<s>.records.reader` (its `## section`;
    with no such record, one sentence written from `PRODUCT.md` → Users) with what they need,
    lack or are bothered by left out: a reader told the trouble understands a line that names
    it badly, and a visitor is told nothing. It gets them in two messages. **First the first
    screen and the headings alone**, no lead below the hero: from the first screen, what this
    is, what the visitor would have with it and why they would want that; from each heading,
    read by itself, what they would get or which trouble of theirs it names, or „I cannot
    tell". **Then every section whole**, its heading with its lead, for each: in one sentence,
    what the visitor gets; why they would want it, or „it tells me how it works"; every phrase
    it had to read twice, cannot explain or could take in another sense; and the first section
    where it would have stopped reading, with why. Whether a sentence is natural in the
    language is the evaluator's call, since this reader shares the writer's ear. Its flags go
    to the fix round with the rest, and any still standing reaches the owner as every mark
    does (above). In a fixes run it reads every heading and lead of the page, kept and changed
    alike. On a rework every argument is read before the owner is asked to pick one.
    - **A point nobody wants is replaced, not reworded.** Of several arguments, a section that
      carries a selling point and that the reader cannot tell the gain of, sees no reason to
      want, stops reading at, or calls how the product works goes to the argument agent before
      the fix round, as a no does (below): it gives the section another point of the material,
      gives what the section says to the section whose point it makes believable, as its fact,
      or takes the section out; only where the point is sound and its words hid it does the
      note stand and the writer word it afresh. A customer's quote whose section goes is placed
      again (`docs/site/page.md` → 3 → „Proof from peers always has a place"). The problem's section, the close, the one the
      material's „expected" share, one that answers an objection, one that holds a customer's quote alone, what a picked structure
      brings to the page and a capability the owner's note asks for are never replaced or
      taken out: a mark on one goes to the writer, and of the problem's section only that the
      reader cannot tell what goes wrong is a mark. A first screen that leaves one of its
      three answers out goes to the argument agent too, which changes the hero's note within
      the argument's angle, and the writer writes its headline and lead again. On a page that
      keeps its argument, today's on a rework included, the line goes to the writer, and a
      section that still says only how the product works is reported.
    - **What a first screen must pass.** From the headline, the lead and the button alone, the
      reader says what the product is, what the visitor would have with it and why they would
      want it, and none of it is a guess, a step on the way or a phrase it could not explain.
      After the fix round a fresh reader reads each argument's first screen and headings, the
      first message above; one that does not pass goes to the argument agent and the writer
      once more, its first screen alone, with the reader's words; its new lines go through the
      evaluator for a FAIL and the argument agent's check, and it is read again by another
      fresh reader. Lines that FAIL or are untrue are not taken, and the earlier ones stand.
      All this comes before the arguments are compared, and what the reader says last stands
      (`docs/site/page.md` → 3 → „The arguments, compared" says what a fail means). The
      orchestrator passes a first screen only where all three answers are there in the
      reader's words and are true of the product.
    - **Each argument read whole, for whether it persuades.** On a run that writes
      several arguments, each reader, once its answers on its argument's sections are in, is
      resumed with two things its first prompts leave out: the site's visitor's paragraph
      (`surfaces.<s>.records.reader`, its `## understand`; with no such record, one written
      from `PRODUCT.md` → Users and, for what they do today, the product facts' „What the
      visitor has today, and what they believe", naming no product), since a visitor who has
      no way of doing the job today has nothing to weigh the page against and says yes to any
      clear one; and the page's door, in the words of `PRODUCT.md` → Users → „The outcome a
      design is ranked by". As that visitor it reads the argument's lines again in order,
      headline to close, and answers two questions of the whole: the one thing it would
      remember, and whether it would take the door or carry on with what it does today — yes,
      quoting the line that moved it, or no, saying what holds it back, in a sentence. A yes
      that quotes no line of the argument is a no, its reason that no line moved it. A no goes
      to the argument agent before the fix round: it answers the reason once, in that
      argument's notes (a proof added or moved, a section that answers it in the place of the
      weakest, a claim the facts back more plainly), keeping the argument's angle, the hook it
      takes and the belief it leaves (`docs/site/page.md` → 3 → „Several arguments on a
      rework"), and what it changes in the notes goes to the writer, through the brief, in the
      same fix round as every other mark. A heading or a lead the writer writes in that round
      from a changed note goes through the evaluator once for a FAIL, as a rewritten line does
      („The copy evaluator"), and the argument agent's check after the round reads it three
      ways („The argument agent's check"). After that round the reader reads the argument
      whole once more, for these two questions, and reads per section only a section whose
      heading or lead that round wrote from a changed note. Whether it would take the door,
      and what held it back, reach the owner in a few words under each argument on the sheet
      of the arguments stop, whatever the answer (`docs/site/page.md` → 4), and rank nothing:
      how a model reading as a visitor answers is not evidence (`docs/site/page.md` → 3 →
      „Several arguments on a rework"). Today's argument is not read whole: its lines go
      through the copy path as on any run, and „Keep today's argument" reaches the owner
      without these answers.
  - **What the owner's words change.** A wording the owner dictates is used as given:
    it goes through the evaluator and the checks for marks in the report only, and no
    check rewrites it. The orchestrator puts a dictated line in place after the argument
    agent returns, drops any writer round spent on that line, and resumes the argument
    agent once to run the evaluator and its check on it; the reader reads it with the
    rest. The lines a fixes run or a pictures-only run changes: `docs/site/maintain.md`
    → 3 → „What the owner's words change". An argument the owner combines or changes:
    `docs/site/page.md` → 3 → „What the owner's words change".
  - **A language without examples.** Before the copy path's first evaluator run in a
    language whose `<surfaces.<s>.records.copyExamples>/<language>.md` is missing or quotes no heading
    and lead — the argument agent's run on today's lines (above, „The copy evaluator"),
    which comes before the writer's — the argument agent fills it first, finding the
    sites by a web search and reading each in a named `playwright-cli` session of its own
    (`docs/engine/steps.md` → 2 → „The browser"), quoting its headings and leads as
    rendered, never from a summarised fetch: a dozen or more headings
    and leads quoted from three or more sites first written in that language (a company
    founded where it is spoken, not a site localised from another language), each kept
    only where the evaluator passes it, with its URL and the date it was read. The file
    is written in the run's tree and is committed with the run's work („What the site adds to
    the shared steps" → „Constraints"); the report names the file and the sites it
    quotes, in one line.
- **A page built whole has a description** — the page's `description`, the sentence or two
  a search engine prints under its link; without one the engine picks some text of the
  page. A page is **built whole** when the run builds its body, not its frame alone, in a
  language picked or kept at the language sheet, on the current candidate, or in a page
  rework's picked composition. Once such a page's argument is settled, its lines are final
  and no stop is left that can keep today's page, the writer (of several arguments, the
  picked one's; started for this alone where no line changed) writes the description in the page's language: at most 155 characters
  that say what the product is and what the visitor gets. It says only what
  the page's own lines say, so nobody checks it against the facts again; it answers to
  Voice, and goes through `design-harness evaluate-copy` once; on a FAIL it is written
  again once and used as it then stands. One the page has already is kept where it is still
  true of the settled page. The description is printed, never asked, in the first message the run prints once it is
  written, step 4's or a later one, and before the build. A run that builds no page whole
  writes none.
- **The copy-fit pass — Assessment A on the new lines, before the synthesis.**
  Assessment A judged how today's lines sit in the design; the synthesis decides on the
  lines the writer returned, so where they differ A has judged words that will not ship.
  The pass runs once, when the copy path is done and both assessments have returned,
  and only if the copy path changed or cut a line. It is skipped where the mode and the
  owner's note already set the run to draw first screens — one that renders directions
  while the look is exploring, one that builds on the candidate, or a page rework in the
  settled look (`docs/site/run.md` → „Two modes") — since those screens redraw the layout and
  carry the lines (3 → „C"); in a settled run that is not a page rework, whose note sets
  it to draw some sections (`docs/site/maintain.md` → 3 → „C"), the skip holds for those
  sections only, and the page's other sections with a changed line get the pass. A
  settled run that decides at the synthesis to draw first screens keeps the pass it ran.
  On a whole-site run the skip and the pass go page by page: a page whose first screens
  the run draws is skipped, and so is a page sent to the page queue that builds nothing
  in this run but the frame (`docs/site/whole-site.md` → 4 → „The page queue"); every
  other sampled page with a changed line gets the pass; on a whole-site run whose
  structure pass runs, every sampled page's pass waits for the structure stop's answer,
  since a pick may make the homepage a page rework and so send the other sampled pages
  to the page queue (`docs/site/whole-site.md` → 4 → „The page queue"). A page rework whose owner keeps today's page at the
  compositions stop or the first-screens stop, a run that builds on the candidate whose
  owner keeps today's page at the first-screens stop, and an exploring run whose owner keeps
  the candidate's language and today's argument at the language stop, get the pass then,
  before the build: the lines the copy path changed on today's argument go into today's
  layout, which nothing has judged them in, and are built as fixes — where the owner
  picked another argument at the arguments stop, „Keep today's page" keeps today's
  argument too, the other's lines having been written for another page — unless the
  keep came after a structure pick that changed what the homepage carries, which keeps
  today's lines (`docs/site/run.md` → „Two modes" → „The owner's structure pick"); the other
  sampled pages such a keep takes back out of the page queue get the pass then too,
  before the build, page by page.
  - **The capture agent**, given the orchestrator's list of the sections whose heading,
    lead or caption changed, puts each changed line with Edit into the file in the run's
    tree that holds it — the page, a component it renders, or a content file — as the
    argument agent's checks passed it, the best line the writer returned where a check
    still marks one, a line the owner dictated as given, a cut line taken out. It
    screenshots those sections at the judging and the phone viewport (an interactive
    part's with `design-harness site-walks`) and returns the files it edited. It edits
    only a file `git status --porcelain` shows unchanged before it starts, so no
    uncommitted work is lost; a section whose file was already changed, or a line Edit
    cannot place, is named unjudged — in step 4 beside its line, in the report's „not
    judged" list, and under `auto` in the report to the caller.
  - **The orchestrator puts each file back** with `git checkout -- <file>` (its literal
    path) in the run's tree: only the files the capture agent returned as edited by this
    pass — what this run inserted — and never a file it did not write. It runs the
    restore itself, as the session that holds the tree (in a worktree, its isolation
    guard allows that session's restore of a literal path), and restores each file byte for byte, where an Edit back would turn its
    non-breaking spaces into plain ones. It then checks that `git status --porcelain
    <surfaces.<s>.root>` lists none of those files, so step 2's captures stay the before
    state and the build sets the lines from the spec (step 5). Where the restore is
    refused, the run ends there, an error and not a question: it reports the files still
    changed (under `auto`, to the caller) and starts nothing further.
  - **Assessment A is resumed** (SendMessage) with those screenshots beside the before
    captures of the same sections — past ~250k `subagent_tokens` (as the shared step 6
    measures a builder), a fresh agent with its first prompt, its findings and the new
    screenshots; on a whole-site run, page by page. It re-judges only how the copy sits
    in those sections (its length beside a picture, its hierarchy, a section that reads
    text-heavy) and returns each of its findings there — its section verdicts included —
    as covered, still open or newly caused by the new lines. Where every section was
    named unjudged, there are no screenshots and A is not resumed.
  - **What follows from it.** It writes no line. A section the new lines make too heavy
    goes back to the writer once, before the synthesis (before the build, where the pass
    runs after a keep), as a note for that section; the
    evaluator and the argument agent's check read the rewrite once, and where it fails
    one, the build uses the line that passed. A line the owner dictated keeps the
    finding, printed beside it in step 4. A line rewritten because of the pass does not
    go through it again: step 4 prints it as rewritten after the copy-fit pass (after a
    keep, the report prints it), and step 6 judges it on the built page. The pass changes the findings the synthesis works
    from, not the score: the before score's record (`docs/engine/assessments.md` → „The
    score" → „Its record"), written after the synthesis, holds the scores and counts
    of Assessment A's first judgement, of today's page, and a finding newly caused by the
    new lines is not counted in them.
- **Synthesis:** a change to the argument — a proof missing, or the wrong thing leading
  — is a finding that outranks every layout finding and needs a rework: the argument
  decides which sections exist and what leads, so it is settled first. Who picks the
  argument on a rework: `docs/site/page.md` → 3 → „Synthesis"; the argument of a
  settled run that is not a page rework, or of a fixes run while the look is exploring:
  `docs/site/maintain.md` → 3 → „Synthesis".
  Once the look is settled, changed lines alone are fixes; they never by themselves make
  a rework, and a fix carries the page's lines as the writer returned them and the fact
  check passed them, kept ones as they stand.
- What a rework may restructure: `docs/site/page.md` → 3 → „A rework".
- **Before the directions or the compositions — and in any run that redraws a picture
  — the run looks at the craft bar** (a run that only redraws pictures reads the
  product-picture crops here and no site's design language; a run that draws first
  screens reads it, whatever its route, for the ambition and finish its screens take;
  the type tables are for a
  run that renders directions or first screens or builds, since step 6 measures the
  built page beside them; the section lists are taken at 2b, item 7, in every run on a
  page): the reference sites of `PRODUCT.md` → „The craft bar" (the one list of them,
  each with the owner's reason where one is given; `config show` prints them as `surfaces.<s>.craftBar`), read from the run's craft-bar snapshot (below, „The
  craft-bar store") or captured top to bottom with `design-harness mock-shots --surface
  <s> --base <site> --pages / --viewports <the judging viewport> --slices --dismiss-consent` into its snapshot
  folder's `home/` (a site whose capture does not settle is captured in a named
  `playwright-cli` session instead; a cookie or consent dialog is closed for the capture
  by `--dismiss-consent`, which presses its refusal, else its acceptance, else its close
  button, hides what is left, and prints what it did, and one it leaves is hidden with `--css` on its root element,
  the selector read from the page, never guessed; what closed it goes into the snapshot
  folder's notes.md with any slice that stayed covered, and the capture agent opens one slice of each site to see
  that none covers the page, taking a covered site again once, then writes home/done.md;
  a site still covered is read from its uncovered slices and its cut-out pictures, and
  step 4 names it), read for their kinds of modules, scale and contrast, and for the
  design language each one is: what it leads with (the product, a photograph, an
  illustration, a gradient), where its colour stands and how strong it is, its type and
  its depth. A capture goes to no image generator. The directions take from that reading,
  through the craft bar's ambition alone (below), how much — how strong the sites' colour
  is, how much depth they carry, how finished their pictures are — and never what the sites lead with, their materials or how their product stands
  (`docs/site/look.md` → 3a → „The craft bar sets how much, never what"); the compositions
  take from it ambition and finish — what the sites lead with, how strong their colour is,
  their materials, how their product stands and how finished their pictures are — in the
  run's own words; and neither takes a site's section list as its own: a
  direction's two screens are composed from its own idea of how this page sells to this
  audience (`docs/site/look.md` → 3a), a composition's sections from the roll
  (`docs/site/page.md` → 3 → „C"). **The craft bar's ambition**, for a run that renders
  directions: once the type tables and the crops, with their filmstrips, are in, the capture agent writes
  `<scratchpad>/craft-bar-ambition.md`, the bar read as a whole, so that the directions
  agent, which opens no capture or crop of the craft bar's sites until the language is set at the sheet (`docs/site/look.md` → 3a → „The craft bar is the
  measure of a direction, never its source"), learns how far to go and sees nothing of what any
  site looks like. It names no site, no colour value, no typeface and no move one site is known
  by, and says, counted across the sites: what their heroes lead with (the product, a
  photograph, an illustration, a gradient, a field drawn in code, type alone); how strong their colour is, where it stands (none, an accent, fields, in the pictures)
  and what it comes from (a material, an image, a gradient, a field drawn in code, a flat fill); whether their grounds are
  light or dark and how their sections are told apart; their depth; how many sections
  carry a picture of the product, and how many a number, a quote or type alone, and how
  finished those pictures are; how those pictures stand (how large beside their section,
  framed, tilted or bare, and on what ground); what moves and what
  it tells; and the range of their headline, section-heading and body sizes and of the
  steps between them, from the type tables. Last, the bar's quietest site read as a whole,
  named by no site and in amounts alone, never what they come from, what moves or how: how strong its colour is, how much depth it carries and how finished its pictures are — the floor of a round's quiet one and,
  under a note that asks for less, of every direction (`docs/site/look.md` → 3a → „The
  craft bar sets how much, never what"). Every count of kinds it gives (what the heroes lead
  with, what the colour comes from, whether the grounds are light or dark, how the pictures stand) measures how much the sites carry: the directions agent reads it for how much, never for what to take, and what moves on the sites for how well it moves, never for how much a direction must. With
  it, the capture agent copies the likeness
  reading's references (`docs/site/look.md` → 3 → „B. The language"): each site's first
  three slices, `home/index-<width>-s01.png` to `-s03.png`, or, where its `notes.md`
  names one of them covered, the first three it does not, into
  `<scratchpad>/likeness/references/` as `r1.png`, `r2.png` …, the folder made first with
  `mkdir -p`, every path written out, and the site of each into
  `<scratchpad>/likeness-key.md`, outside it. Each site is read for what carries its sections, not
  only for its pictures: how many sections carry a picture of the product and how many
  stand on type, a number, a quote or space alone. **Their product pictures and designed
  graphics are cut out too**: every picture of a product the slices show, cropped whole
  with `design-harness crop` into the site's snapshot folder's crops as
  `crops/<nn>.png`. A graphic cut that its slice shows caught in motion (half drawn,
  partly lit, between two states) is also filmed: its selector, one that matches it
  alone, read in a named `playwright-cli` session of the capture agent's own, run from
  the tree's root as its others are (`docs/engine/steps.md` → 2 → „The browser"); then,
  from the tree's root, `design-harness mock-shots <scratchpad>/craft-bar-work/<site>
  --surface <s> --base https://<site> --pages / --viewports <the judging viewport>
  --dismiss-consent --element crop<nn>=<its selector> --frames 8 --out
  <scratchpad>/craft-bar-work/<site>/frames` (`<site>` the name of the site's folder in
  the snapshot, `<nn>` its crop's number), and only its frames, the files ending
  `-f01.png` … `-f08.png`, copied into the snapshot folder's `<site>/crops/frames/`,
  made first with `mkdir -p`. One that plays once as it enters the view shows
  finished in its slice, since the capture scrolls through first, and is not filmed.
  A crops/done.md is written once every one the slices show is cut, saying how many
  were cut and how many filmed — none, for a site that shows none — at least
  `defaults.craftBar.minCrops` across the sites. They are what
  every picture of the app in the run is put beside („Beside the craft bar" below), for
  how finished it looks; a composition (`docs/site/page.md` → 3 → „C") may take one
  site's way of staging its product, carried into the fixed core. **Their type and
  density are measured too, not judged by eye:** on each site's homepage at the judging
  viewport and at the owner's width (the first of `surfaces.<s>.viewports.owner`; the
  judging one alone where that list is empty), `design-harness measure --surface <s>
  --base <site> --pages / --select h1 --select h2 --select h3 --select p --props
  font-size,font-weight,line-height` gives the headline, a section heading, a card's
  title, the body and the lead, and one card's or panel's inner padding is read from its
  box and its first line's. The numbers go into the site's snapshot folder as type.md,
  one small table per site, with the steps between the levels (headline to section
  heading, section heading to card title) as ratios — the proportion a page's hierarchy
  rests on, which a thumbnail hides. The built page is measured the same way (step 6).
  The numbers inform; they never set the page's scale, which is its own. These captures,
  lists, crops and tables serve the directions (through the craft bar's ambition,
  above, and their likeness reading, `docs/site/look.md` → 3 → „B. The language"), the page's
  screens and the build alike. With „The craft bar" absent or empty the run looks at no
  craft bar: the section lists, the crops, the section crops, the type tables and the
  ambition are
  skipped and step 4 says so, and the craft-bar readings place nothing, as where the crops stay under the floor
  (below).

  **The craft-bar store.** They are kept between runs, since the sites change far more
  slowly than runs come: `design-harness craft-bar` keeps one capture per site per day,
  under the main tree's `.design-harness/craft-bar/`, for every worktree. The capture
  agent starts with `design-harness craft-bar snapshot <scratchpad>/craft-bar --need
  <parts>`, the parts this run reads — `home` and `sections` on every run on a page,
  `crops` where it puts a picture of the app beside the craft bar or renders directions
  (the craft bar's ambition counts how finished the sites' pictures are, and what moves on them is read for how well it moves), `section-crops` where
  it puts the page's sections beside the craft bar's (2b, item 7), `type` where it
  renders directions or first screens or builds, `page:<kind>` where
  `docs/site/page.md` → 2b, item 7 takes it. That copies each site's capture under
  `defaults.craftBar.maxAgeDays` days old into a folder per site inside it and prints what each still lacks, exiting 3
  while anything is (a list to take, not a failure); the agent takes only that, into
  those folders as above (`--dismiss-consent`, and any consent `--css` the printed notes give, reused), then runs
  `design-harness craft-bar save` on the same folder, which writes what it took back to
  the store. A later step that needs a part the snapshot lacks (a picture agent's crops,
  step 6's `type` on a run that took none) calls `snapshot` again with that part and
  `save` after. Every step of the run reads the craft bar from the snapshot alone, so
  what the diagnosis read is what step 6 reads whatever another run saves meanwhile.
  Where the crops are under the floor (`defaults.craftBar.minCrops` crops from
  `defaults.craftBar.minCropSites` sites) once no site has crops left to take, `snapshot` lists
  each site whose crops came from the store to cut every product picture its slices
  show again, once per capture, its crops/frames emptied first and each graphic caught
  in motion filmed again as above; where they stay under it, the readings place nothing in
  that set, as below. The section crops are printed against the same floor, and where
  they stay under it the section readings place nothing in that set. Where the user's notes say a craft-bar site has changed, its first
  `snapshot` takes it afresh (`--refresh <site>`). The store keeps captures, lists,
  crops and tables, and no run's reading of them, its ambition included: each run that reads a site's design
  language reads it from the slices as above, and its blind readings copy the crops
  under neutral names as „Beside the craft bar" says.

- **The stages a rework runs in**, and its stages A (the argument, as text) and B (the
  language, on two screens): `docs/site/page.md` → 3 → „Three stages" and „A. The
  argument, as text"; `docs/site/look.md` → 3 → „B. The language".
- **C. The page's first screens.** The page is built as one HTML mock in the scratchpad:
  one screen at the judging viewport per section in the argument's order (in a page
  rework, the dealt composition's: `docs/site/page.md` → 3 → „C"), each with its
  real copy in the page's language (`surfaces.<s>.language`), its facts and its pictures
  — designed pieces, generated pictures and, where the project has a `ui` surface,
  composed captures,
  from their briefs (below). A generated image of a whole section draws its interface as
  small, approximate fragments. What C is drawn in on a run that explores (the
  candidate's language, or a direction's), and the compositions a page rework deals and
  draws: `docs/site/page.md` → 3 → „C". Which sections C draws, and in what, in a settled
  run that is not a page rework: `docs/site/maintain.md` → 3 → „C" → „In a settled run
  that is not a page rework".

  The directions agent reads the pictures side by side twice: as briefs before any is
  drawn, and as drawn pieces, from the screens' crops, once every reader's redraws are
  done, since a redraw that answers one reader can carry a piece onto another's content
  (a hero redrawn to show the folder the next section shows). A picture that draws
  another's records or example, the hero's included, is redrawn with an example of its
  own, or, in a page rework, its section is cut where the other already carries that
  proof (in another run the cut goes to the report's queue). The directions agent names
  the piece; the agent that drew it redraws it, or cuts its section, the section's lines
  leaving with it. A piece redrawn here goes to the picture reader once more, its screen
  to the section reader once more, and the hero's to the headline reader once more, and
  what is still named is marked on the sheet. **The craft bar places, after the
  redraws.** Every picture of the app and every graphic built in the page on the first
  screens, a picture of the visitor's world a brief draws in place of a picture of the
  app aside (below, „Every picture of the app starts as a brief" → „The screen"), is put beside the craft bar's pictures once its redraws are done (below,
  „Beside the craft bar"), and its place is printed beside it on the sheet. Every screen
  is read by the section reader, after the other readers, so the reading is of the
  screen the owner sees (below, „Every section is read blind, whole"); then, before the
  sheet, each page's screens are put beside the craft bar's sections, and their
  places and the page's line are printed on the sheet (below, „Each section beside the
  craft bar").
  A section drawn as two screens, and a screen redone as two alternatives, also has an
  `option-sheet` of its own, for its own question (the shared step 4 → „A choice between
  pictures is made on one sheet"). All the first screens the run draws stand on one sheet, labelled by
  section and composition, whether or not the stop is asked. A page rework's is made as
  `docs/site/page.md` → 3 → „C" → „The sheet, and the recommendation" says; any other run's the
  same way, an HTML page the orchestrator writes in the scratchpad and captures whole with
  `design-harness mock-shots`: each screen beside today's section, where there is one, with its
  readers' marks and places under it. The owner names screens to redo (→ „Where
  a site run stops" → „The first screens": at the stop where it is asked, else in the
  conversation), and a
  redone screen comes back as two alternatives. The picked screens are the build's
  targets (step 5).
- **Judged against the calibration gallery, not counted.** The calibration gallery
  (`surfaces.<s>.records.calibration`) holds pictures: what the owner liked or settled
  on, the reference sections the owner pointed at, and the pages the owner rejected,
  each in the verdict folder that names the reaction (its subfolders;
  `defaults.calibration.verdictFolders` names the usual ones), with a line on why (its
  `README.md`). The run reads the pictures before it writes the directions' prompts, for
  how much a page carries, never as a layout to describe; on a run that renders directions, until the language is
  set at the sheet, the directions agent leaves out `references/` too, the craft bar's own
  pictures (`docs/site/look.md` → 3a → „The craft bar is the measure of a direction, never
  its source"), beside the pictures this passage leaves out below. With the gallery empty — no
  picture in any verdict folder — the reading is skipped, the run says so on the sheet
  and in the report, and the candidates go to the owner unplaced. Where the gallery's
  `README.md` says the craft bar's pictures are not cut yet (a creation's setup,
  `docs/site/setup.md` → S5), the crops of the run's craft-bar snapshot, each
  `<site>/crops/<nn>.png` and never its frames, stand for `references/` in every reading of
  the run, given by their paths in the snapshot, and a gallery that lacks only them is not
  empty. Each sheet, and later
  the built page, goes to a blind reader with the gallery's pictures and the candidates,
  who says where each sits — too quiet, right, too loud — which reference it is closest
  to in how much it carries, what kind of company made it, in a few words of the
  reader's own, and whether it reads as a finished product site. Each reading has a
  scratchpad folder of its own, its path naming no page, section or side. The agent that
  captured the candidates saves them under neutral names in a folder named candidates
  inside it (`design-harness mock-shots` with `--out` there, the mock pages named
  neutrally) and names the files that are the candidates — a first screen, a whole page
  or, in 2b item 6 (7), the section alone; the orchestrator starts `design-harness
  blind-read --question gallery --out-dir <the reading's folder> "gallery=<the
  candidates>,<the gallery's pictures>"`, every path written out literally: the
  candidates' files, then the gallery's pictures where they lie in the repo, every
  folder but `anchors/`, less the pictures left out below. A reading that fails leaves
  its candidates unplaced, printed so, and redraws nothing. It names a whole page that
  reads as unfinished; how finished each piece of a page is, which the page seen whole
  hides, is the craft-bar readings' (below, „Beside the craft bar"). While the look is
  exploring, neither the run's reading nor the reader's set includes the current
  candidate's own pictures in `liked/` (`IDENTITY.md` names the candidate, and the
  gallery's `README.md` heads each group of pictures with its look), so a direction is
  placed by the page it is, not by its distance from the candidate — and, after the
  owner's „new design language" or in a creation that replaces the site, neither includes the old look's pictures in `liked/` or
  `approved/` either; in a page rework once settled, neither includes the pictures of
  today's pages in `approved/`, for the same reason. What a reader's answer is printed as — which answers mark a page as misplaced
  or unfinished, and what else of the page is judged on the picture for what the owner
  fixed — are the project's gallery rules, in its „Design-run instructions" under step 3; without
  them, each reader's answers are printed as given. A language pair is written again on the
  reader's own answers, as `docs/site/look.md` → 3 → „Then the pairs are read against the
  calibration gallery" says; the project's rules decide only how they are printed. **A direction's pair the reader places
  right or too loud reaches the owner as drawn**, nothing redrawn for that answer, marked
  with the reader's placement and reason: choosing among directions is the owner's, and a
  pair toned down first is a direction the owner never saw (a screen past
  `docs/site/look.md` → 3a → „Loud colour is spent, never spread" was made again by that
  rule, before this reading, and never for the reader's placement). One it places too
  quiet, or calls a wireframe, a generated template, a dashboard, or nostalgic or
  analogue, is below the craft bar's floor and is written again once before the sheet, and
  replaced by a new direction where that does not lift it, as `docs/site/look.md` → 3 →
  „Then the pairs are read against the calibration gallery" says, which also names the
  exceptions. A pair placed too quiet is not below it where the owner's note asks for less
  („too loud", „busy"), or where „The craft bar" is empty; one called nostalgic or
  analogue is not where the owner's words or the site's records ask for such a look; a
  pair drawn as an HTML sketch, without the picture maker, is not below it for being
  called unfinished. A pair the owner changed and two combined are neither written again
  nor replaced.
  On a language pair the directions agent
  starts the reading, after its likeness reading (`docs/site/look.md` → 3 → „B. The
  language" → „Then the pairs are read against the calibration gallery"). **A stage C first screen the reader places too quiet,
  or calls a wireframe, a generated template or a dashboard, is below the floor too** and is
  drawn again once, by the agent that drew it, keeping its copy and the language, before
  the sheet, on the same exceptions as a pair (the owner's note asking for less, „The craft
  bar" empty, a screen drawn without the picture maker called unfinished): a first screen is often never asked about,
  and a section the run's own reader found empty reached the build that way. **A section of
  words alone placed so gets something to look at**, though the argument named a line as its
  carrier, and a quoted line of the section's own is words too (a number, or a testimonial the
  company holds, is not): a small graphic built in the page (below, „Graphics built in the
  page, and their motion") that shows the section's point at a glance, as the visitor's own
  doing or as what they end up with, from a fact of the product facts that bears out what the
  section's words say. Larger type, a panel round the words or more light behind them leaves
  the section as empty as it was. The graphic holds few words, no more than the pictures above
  it hold, and its words go through the copy checks as a piece's do; it shows no other
  section's example and is not the same module as a neighbour's; and the picture reader reads
  it with the redrawn screens. The close, which holds its button and what one starts with, a
  picked structure's questions and answers, and the footer are no such sections. Every other
  first screen reaches the owner as drawn, whatever the reader places it, its place and the
  reader's reason printed beside it, and nothing is redrawn for them: the owner names a screen
  to redo at the first-screens stop where it is asked, and in the conversation where it is not
  (→ „Where a site run stops" → „The first screens"). The hero's first screen is read with its
  headline here as on the built page („Beside the craft bar"): a picture of the app the reader
  says shows only part of the headline's claim, or neither the problem the headline names nor
  what ends it, is redrawn before the sheet.
- **The identity's open layer** (`IDENTITY.md` → „Fixed and open"): its atmosphere,
  stagings, graphics and picture style are the candidate's examples. Once the look is
  settled, everything above the fixed core stays as open as it was while exploring: the
  rest of the palette, the type's weights and scale, shape and depth, the page's
  argument, which sections exist and in which order, what carries each, the page's
  length, how the header, the heads and the close are arranged, the stagings and the
  pictures. While the look is exploring a direction brings its own (`docs/site/look.md`
  → 3a); once settled, a page may use them or bring new ones — another gradient or
  texture, a light field on the canvas, a pattern, a new staging, a timeline or a map, a
  different picture style, a new colour with its one job, another weight or step of the
  type, another depth — named on the card as new and read blind like everything else. A
  new colour, ground or depth a page brings for its own sections is a new treatment with
  one job, and a new colour keeps its one job on every page that carries it; a value
  every page shares — a type step, the pieces' shadow, a corner — changes on its shared
  token, so every page takes it and the site keeps one identity; what decorates a
  designed piece, an illustration inside it included, takes the page's palette
  (`IDENTITY.md`'s palette). The fixed core (`IDENTITY.md` → „Fixed and open") — less
  what `PRODUCT.md` → „What binds every design direction" fixes in every mode — is open
  while the look is exploring and reopened after it settles only by the owner's „new
  design language" or by a creation that replaces the site (`docs/site/run.md` → „Two modes"). How a candidate the owner has built is
  recorded: `docs/site/look.md` → 3a → „Recorded when the owner has a candidate built".
- **Passages a project overrides.** A project's „Design-run instructions" may override
  named passages of the plugin's direction and principle docs
  (`docs/engine/directions.md`, `docs/site/persuade.md`) and items of the „Refuse" list
  (`docs/engine/refuse.md`) its brief earns, each named with the file it stands in and
  what replaces it; read them at this step.
  An override holds on every site run, wherever the run reads the passage, the roll's own output and the SURFACE RULES it prints included, and the agents
  that read the passage get the override with it. Without a rule of „Design-run
  instructions" for the step, the passages hold as written. What a direction and a dealt composition
  are new in: `docs/site/look.md` → 3a and `docs/site/page.md` → 3 → „C".

  **The „Refuse" list on this site.** Once the look is settled, every
  treatment `IDENTITY.md` records is earned as recorded and needs no card line, though
  the list names some of them (soft rounded cards, icon-heading-text cards)
  among its defaults; an item the project bans is not (`docs/engine/refuse.md` → „Earning
  an item"). While it is exploring, a run that builds no new language (one that
  renders no direction: a fixes run, a pictures-only run, a build on the current candidate;
  or one whose owner keeps today's language at the language sheet or today's page at the
  first screens, `docs/site/look.md` → „Where a site run stops") keeps the candidate's
  look, today's look as built where no candidate is recorded (on a site being replaced,
  `docs/engine/create.md` → 2b, none: its old look is not kept), and what that look's
  stylesheet as built does is earned as the incumbent's
  (`docs/engine/refuse.md` → „Earning an item"), save an item the project bans (there).
  Every other item on the list that the project's „Design-run
  instructions" do not name as earned stays open to a direction that names it in its card,
  with why it uses it, or shows it in its coded pair (a composition: in its comps or drawn
  screens),
  save an item the project bans, which no brief earns (`docs/engine/refuse.md` → „Earning
  an item": one the instructions ban, or the one `PRODUCT.md` → „What binds every design
  direction" holds). A detector finding (Assessment B, or the implementer's run) is the look as
  picked where it is on an earned item, or on one the direction or composition being built
  so names or shows; and so is one on a treatment of the look being built or kept, where
  what it faults is that treatment being there and not a reading it fails (contrast, in
  every state the element can stand in and not only at rest; size; overflow). That
  look's treatments (a colour, a gradient, a glow, a blur, a face, a ground) are those of the build's design record (5 → „The implementer"; `docs/site/page.md`
  → 5 → „The implementer") and of what it was drawn from: a picked direction's card
  and coded pair, a picked composition's card and drawn screens with the comps they were
  drawn from, a picked piece's brief, comp and mock; and
  those of the look the run keeps: the settled look or the candidate `IDENTITY.md` records,
  or, on a run that builds no new language with no candidate recorded, today's stylesheet
  as built. A look the build replaces is neither, the old look of a site being replaced
  (`docs/engine/create.md` → 2b) included, though `IDENTITY.md` may still describe it: a
  finding on what is left of it is read as any other. No finding on an item the project bans is the look as picked: that one is
  a defect. A finding that is the look as picked
  is left unfixed and named in the report (`docs/engine/steps.md` → 7), and never drawn or
  asked as a miss.
- **Every picture of the app starts as a brief**, written before its first screen or
  its candidate is drawn, so its picture and its content are settled together, the
  picture first: a visual idea opens the brief and the records fill it, and a screen
  never fits the app into a shape drawn without either. One short block per picture, in
  the scratchpad beside the directions:
  - **The look at a glance**, first: what a visitor sees in one glance before reading a
    word — the shape the claim takes (a number, a date, a grid of marks, a wire from an
    answer to what it writes, a stack, a document, a map, an illustration with the app's
    object set into it), the piece's surface (white, tinted, deep, glass, or an
    illustration inside the piece's own box) and the one thing that makes it this
    picture rather than a list. Rows of names and states are one shape among these,
    chosen where the claim is a list and named so. The records below fill this idea;
    they do not set it. What the piece stands on stays its section's.
  - **The form**, in one line with its reason, picked for this piece (`PRODUCT.md`'s
    pictures' rules): a generated picture where the piece is a physical thing with few
    words lying in its scene; a designed piece in HTML where it carries a lot of text,
    shows a screen of the app or states words the site holds in one place, laid on a
    generated render where the object's material is its appeal; and, where the
    project has a `ui` surface, a composed capture where the real screen says it best.
    A look at a glance whose appeal is rendered material — paper, light, depth, texture,
    glass — leans to the generated form or a generated render, since that material
    redrawn in CSS comes out as flat boxes and HTML words fitted onto a rendered
    surface's angles overlap its edges. In a picture drawn for a
    direction, on its pair and on its first screens alike, that appeal is the thing's own
    material, never one it is remade in, save where the owner's words ask for it
    (`docs/site/look.md` → 3a → „A direction's pictures show the thing itself"). A generated picture's brief lists each word it
    letters, verbatim, with the template or screen it comes from. Without the picture
    maker („Build paths" → „Without image generation"), or where the blind
    call cannot run and the piece letters words, the form is HTML.
  - **The claim** it proves: the section's proof from the argument (above) and the
    moment in the product facts (`surfaces.<s>.records.facts`) it stages.
  - **The screen:** the app screen or message it is drawn from, by the name the app
    gives it, and the app's strings for it, read from the app's code. Where the
    project has a `ui` surface, the brief also carries a capture of it and whether its
    words pass the plain-words rule, which decides whether a capture can be the picture's
    form (`docs/site/app-pictures.md` → „The brief's screen"). Where nothing of the app
    is at hand — the project has no `ui` surface, so the app's code is not in the
    repository and no screen of it can be captured, and nothing the product itself made or
    shows (a screen, a document, a page it built) is in the project's files or given by the
    owner — the screen, its states and its
    records are those the product facts (`surfaces.<s>.records.facts`) describe, named in the visitor's words rather
    than as the app's labels; a label or a state the facts do not name is not drawn. The
    brief then says „checked against the product facts, not the app", and the report
    lists each such piece for the owner to check against the app. Where there is something
    the product made or shows, and no `ui` surface, it is what the brief is drawn from and
    checked against, whether or not the product is open yet. **While the product is
    not open yet** (`docs/site/records.md` → „`PRODUCT.md`" → „A product not open yet")
    **and nothing of it is at hand**, there is no app to check against, and the rest of
    this passage holds:
    the brief draws one of the facts' capabilities as the outcome
    the visitor gets — the finished document, the number, the message received —
    never as a working screen. Nothing in the piece reads as a screenshot of a product in
    use: no cursor, no window or app frame, and no live data (a „just now", a progress
    bar, a count of new items); a piece the picture reader (3 → „The built page is
    checked as a whole page, too") calls a real app piece reads as one, and is redrawn
    before the owner sees it — on a coded language pair and a first screen alike — and
    at step 6 is a miss — but for a generated picture the owner already picked, which is
    handled as 3 → „The built page is checked as a whole page, too" says (prepared again
    from its picked render, and one still so read reported as an open finding, never
    redrawn), and for an interactive element, whose glance has asked this
    (`docs/site/interactive.md` → „The check"). Where a picture of the product would claim more than the facts
    say, the brief's look at a glance is the visitor's world or the outcome instead — a
    photograph, an illustration, an abstract shape — and says so. Such a picture is no
    picture of the app from then on: a photograph or a painting is made and judged as 3
    → „A generated picture on the page" says (without its generator, as „Build paths" →
    „Without image generation" says), an illustration or an abstract shape is a graphic
    built in the page (3 → „Graphics built in the page"), and neither goes to the picture
    reader or the craft-bar readings, which are for pictures of the app; the section it
    stands in is still read whole by the section readings, as every section is (3 →
    „Each section beside the craft bar"); its brief keeps its claim and says it shows the
    visitor's world, and the report lists it with the pieces below. The picture carries no
    caption about the stage. The report
    lists each such piece for the owner to check against the product once it is built.
  - **The chrome:** none — no sidebar, app header or the app's window frame, whatever
    the picture's form — unless the claim is the product's breadth, and then the list is
    in a visitor's words (`PRODUCT.md`'s pictures' rules). A first screen that draws the
    app's chrome around any other picture is a miss and is redrawn before the owner sees
    it. The product's own mark, where the piece's subject shows one — a sender's avatar,
    a phone's app bar — is set in HTML as the site's „Design-run instructions" (or a file
    they name) say the mark is drawn, else as the site's layout sets it, and a generated render carries none: the HTML laid over it carries the mark.
  - **The records:** what is on that screen in this picture — the names, numbers with
    their units, dates and states — each one an account of the app could hold (the demo
    account the owner names when the `ui` surface's sign-in is saved, where there is
    one) and every state one
    the app shows, checked against the app's code (`PRODUCT.md`'s pictures' rules), or,
    where nothing of the app is at hand, against the product facts („The screen", above).
    A customer invented for a picture (its name, its page, its document) is called an example,
    in two or three words set beside the first picture that shows it and beside each later one
    a visitor could take for a real customer's: the agent that draws the piece writes them, and
    they are checked with the piece's own (below, „The words inside a designed piece are copy").
  - **The first look:** the one thing a visitor notices first, in a sentence.
  - **The staging**, on a picture agent's candidate (2b, item 6): how much of the screen
    it shows, the scale of the one object, how its words are set — a number, a grid of
    marks, a diagram or a few rows — what stands round it (a halo ring or a glass frame,
    the site's own, and layering; one the site does not show today is marked new here
    and named in the report, 7) and, on a designed piece, its surface and what decorates
    it, in the page's palette (`PRODUCT.md`'s pictures' rules: true to the app in what it
    claims, free in how it looks). An illustration inside a piece — decoration with no
    words and none of the app's objects; a picture of the app's object itself is the
    generated form („Build paths") — is built in the page from the tokens, or generated
    with `design-harness image generate` in a style of its own written from the tokens'
    values (`docs/site/pictures.md` → „Styles"), at most two renders (without the image
    tool's key, built from the tokens: „Build paths" → „Without image generation"); it is part of the
    piece, read and picked with it, and at the build prepared as step 5 prepares the
    site's generated pictures and recorded in a sources record of its own kind
    (`docs/site/pictures.md` → „Records beside, never in, the served folder"). A composed
    capture's staging: `docs/site/app-pictures.md` → „Its staging". The ground every
    form stands on is its section's.

  On a direction's first screens, a composition's and a settled run's screen drawn at C,
  how much of the screen the picture shows, its form and its treatment are the
  direction's, the card's or the screen's, and the agent that draws the screen writes
  the brief's look at a glance, from the direction or the card where there is one, its
  staging left out; a picture agent's candidate has no direction of its own, so its
  brief writes its look at a glance and its staging itself. Candidates that differ in
  their look at a glance, their example or their staging (2b, item 6) are different
  briefs, and the blind reading (below) is checked against the brief's first look.
- **The words inside a designed piece are copy.** Every string a designed piece or a
  generated picture of the app shows — a label, a row, a heading inside it, a message's
  subject and lines, a title lettered on a sheet — goes through the copy checks before
  the piece is recommended, placed on a direction's live first screen or a first screen,
  or built into a coded language pair. A document drawn in a piece is the exception: its body keeps its template's
  wording, and only what a visitor reads of it at a glance — its title, the name it is
  made out to, the date, a heading lettered on it — is checked (`PRODUCT.md`'s pictures'
  rules on a document shown); a title lettered on a document is its template's title, or
  the app's own name for the document where the printed one carries no title line,
  declared in the brief. The agent that drew the piece — the picture agent or the agent
  that drew the language pair or the first screens, resumed, or a live first screen's
  builder, before it films or renders a generated picture — writes one section per
  piece into a copy file, the brief's claim as its `>` note, and runs `design-harness
  evaluate-copy --surface <s>` on it (in `surfaces.<s>.language`); the argument agent, resumed with the strings and
  the evaluator's JSON, holds each string to `PRODUCT.md`'s plain-words rule (would the
  site's visitor, `PRODUCT.md`'s Users, who has not yet opened the app understand it?)
  and checks it against the product facts. A string that fails is reworded by the agent
  that drew the piece, from the evaluator's or the argument agent's words, once — the
  app's own label included, which a designed piece says in everyday words of the page's
  language while keeping what the app means (`PRODUCT.md`'s pictures' rules: honest
  about capability, plain in its words; true to the app in what it claims, free in how
  it looks). A title lettered on a document is not reworded: where it fails, the piece
  shows another of the account's documents whose title passes. The words of a designed
  piece or a generated picture kept from today („keep the current piece") are checked
  the same way. A string still failing reaches the owner marked with the check's words,
  printed in step 4 beside its picture; when the `claude` CLI cannot run the strings are
  marked „not evaluated", as the copy path's lines are. A composed capture is neither
  reworded nor sent through these checks (`docs/site/app-pictures.md` → „Its words").
- **A picture of the app on a first screen** (on a language pair:
  `docs/site/page.md` → 3 → „A picture of the app on a language pair and on a first
  screen"). In a direction's live first screen and the coded pair (B) and on a first screen (C) the picture is built from the
  same brief in its form — a designed piece, a generated picture of the app's output
  rendered there as „Build paths" says, that render the asset, or, where the project
  has a `ui` surface, a composed capture — its words and states the brief's,
  checked against the app (`PRODUCT.md`'s pictures' rules).
- **Graphics built in the page, and their motion.** A direction may carry pictures made
  in the page's own code — a diagram, a composition of chips, icons and labels, a loop
  that moves — the way a comp's diagram or anything that must move is drawn in code
  rather than as a generated image
  (`docs/engine/directions.md` → „Drawing a direction" → „Code or picture"). Each shows a fact the page states (`PRODUCT.md` → Voice: a picture
  that claims something shows a fact) and is true in its words: the visitor's own
  material and questions, or a data source the product really reads, named in text.
  A field drawn in code under the type (`docs/site/look.md` → 3a → „what it leads with":
  a gradient set in characters, dots or a dither, or light from a shader) is the
  exception: it is an atmosphere, which shows no fact and claims none; it is neither
  cropped beside the craft bar's product pictures nor ranked among them, and a hero it
  leads is read as one led by an atmosphere is („Beside the craft bar" → „The place,
  printed"). It is no generated picture (3 → „A generated picture on the page").
  **How a field is built:** in a `<canvas>` marked `aria-hidden`, in plain script or
  WebGL with no new package, the window's size at the device's pixel ratio capped at 2
  and no larger, its glyphs measured once the page's fonts have loaded and drawn once
  into a sprite sheet (at each of the few sizes it shows them at), then placed from it
  with `drawImage`: never set with `fillText` frame by frame, which a large window cannot
  redraw in a frame. It and a depth picture
  (`docs/site/pictures.md` → „Depth pictures"), never both, are the expensive effects that
  may cover a hero, and a seam between two grounds and a hero's opening into the next
  section (below), with a video section (`docs/site/pictures.md` → „Video sections"), the
  only others that may span the window (`docs/engine/fixes.md` →
  „Animate" bounds the rest to small regions): it
  draws at most 30 frames a second while the page stands, and its loop stops while it is
  out of view or the tab is hidden; what the scroll moves in it (a hero's opening, below)
  is drawn in the same display frame the scroll moves it, never left to the next of its
  own frames. It drifts slowly, with no seam or jump, and leaves a calm stretch under the
  words; the text on it is measured on a second filmstrip of the field, taken as it is filmed
  (below) with the words hidden through `--css`, as words over a video section's frames are
  (`docs/site/verification.md` → „Grounds and text, measured": `design-harness
  lightest-pixel … --stats` under each line of text, and `design-harness contrast` against
  the colour there that contrasts least with that text, the frame where it contrasts least
  being the reading), and the field is calmed there where the text fails. It is filmed as every moving piece is (below), but judged beside no
  craft-bar piece: what it tells the visitor is the atmosphere its direction names, and the agent that films it checks from
  its own frames that it drifts without a seam or a jump. Under reduced motion it draws
  one whole frame once, after the fonts have loaded, and never again: that frame is its
  final frame for the spec and the films. The hero's ground under the `<canvas>` is set in
  CSS, so a field that never draws leaves the words on that ground. It answers no
  pointer: no part of a direction follows the pointer but a hero's depth picture
  (`docs/site/pictures.md` → „Depth pictures"), and a ripple shows
  nothing of the product, so it is no interactive element either (`docs/site/interactive.md`
  → „It is worth what is in it").
  **A seam between two grounds.** Where two neighbouring sections stand on grounds that
  differ in lightness (a dark one meeting a light one), a direction may join them with a seam drawn in code instead of a straight edge, where its
  card names what the seam adds (`docs/site/look.md` → 3a → „its grounds", „where it
  moves"):
  a band where the one ground dissolves into the other, drawn as a mosaic in the two
  grounds' own colours alone. Its marks are of a material the page already shows (the characters, words, blocks or dots a picture on the page is drawn in, the hero
  field's marks where it has one), each one of the two
  colours, opaque: no tone between the two grounds and nothing drawn translucent, which
  reads as dirt. Where the grounds meet, blocks of each run into the other in short runs,
  a word long; beyond, the one ground's marks thin out on the other's, dark marks loose on the light ground and light ones on the dark ground, each on its own
  side of the meeting, so the eye
  reads one ground giving way to the other, never a sharp line. The whole band, from the
  first loose mark on the one side to the last on the other, is between an eighth and a
  quarter of the judging viewport's height deep all along it, its middle line wandering
  across the window, never one straight line; each seam of a page draws its own pattern,
  and the band paints both grounds' own colours at its two ends, so the sections' grounds
  meet it with no line between. It shows no fact and claims none, as a field does, and it is built as one (above): a `<canvas>` marked `aria-hidden`, plain script or WebGL with no new package, no
  larger than its band at the device's pixel ratio capped at 2, its glyphs measured once
  the page's fonts have loaded, drawn once into a sprite sheet and placed with
  `drawImage`, never set with `fillText` frame by frame, the grounds under it set in CSS
  so a seam that never draws leaves the straight edge.
  **Its shape is set by the scroll position alone:** as the page scrolls, the meeting's
  line drifts and its marks turn one at a time; while the page stands it stands, with no
  clock of its own (so it is no loop to stop and no pause to give). What it draws eases
  toward the scroll position, closing a share of the gap as time passes (it arrives within
  about half a second, whatever the frame rate), so a wheel's notches glide instead of
  jumping and the band never trails the page in steps; once within a pixel of the scroll
  position it snaps there and stops drawing. It is drawn for every seam of the page once
  the fonts have loaded and redrawn only while it eases to a new scroll position or after
  a resize, and only while it is in view. Its canvas, which holds the band wherever its line wanders, is at most 40 % of the judging
  viewport's height tall and lies in the padding of the
  sections it joins, clear of their words and pictures, so the sections stay countable on
  the page's thumbnail (below, „The built page is checked as a whole page, too"). A page's
  seams are of one material, the hero field's where the hero has one; a seam stands only
  where two grounds meet, never inside one section, and a page may have one at each such
  meeting but the one a hero that opens into the next section (below) already joins. No
  window shows two seams at once: a section met by a seam at both ends is a judging
  viewport's height taller than the parts of the two bands that lie inside it, and a
  shorter one stands on one of its neighbours' grounds instead, so a small stretch of the
  page never turns twice.
  Under reduced motion it is drawn once, at the middle of its range, and never again: that
  frame is its final frame for the spec and the films. It is filmed with `design-harness mock-shots <dir> --surface <s> --base
  <url> --pages <page> --element <the seam's selector> --scroll-frames 6`, which must
  print `still at rest` and no `(STALLS)` (the tool scrolls the page through the piece by
  mouse-wheel notches and times every display frame: `(STALLS)` is printed where more
  than 2 % of them, or the slowest 5 %, take over 25 ms, a page the visitor sees jerk; on
  a machine whose browser draws without a graphics processor, as a cloud container's
  does, it prints `(not judged: …)` instead, which is no miss, and the run's report says that the piece's smoothness was not judged),
  and once more with `--reduced-motion` beside it, where it must
  print the same and the band keeps one shape in every frame; its frames are judged by what its card says it adds, beside no craft-bar piece. A seam whose frames
  cover a line of text or a picture, that moves at rest, that is blank in a frame where
  its band stands whole in the window, whose band there shows a straight edge, a tone
  between the two grounds, a mark drawn translucent, or a depth outside the bounds above,
  or whose line prints `(STALLS)` (its wheel pass: above), is rebuilt once in a mock, then
  dropped for the straight edge; on the built page it is a miss of the fix rounds (6).
  **A hero that opens into the next section.** A hero led by a field drawn in code may open, as the page scrolls, into the section after
  it, where the field's own shape holds the opening (a centre its marks turn round or
  gather to, a gap they leave) and its card names what the opening tells (the field's
  material opening onto what the product makes of it: `docs/site/look.md` → 3a → „where
  it moves"); never through a shape cut into the field for the purpose, or a panel laid
  over it. At rest the hero fills the window
  (its stage the window's full height) and the field covers it to every edge, with an
  opening in it, clear of the hero's words, that holds the next section's picture whole at
  a size its smallest words read (9 px or more on the screen), or, on a window too narrow
  for that, a crop of the picture's middle at that size: never a hero shorter than the
  window, a field cut off inside it, an empty opening or a picture too small to read. The
  opening is clear of the words at rest at every width the page is captured at, a phone's
  included: where the window is too narrow for the two side by side, it stands below the
  words, as on a phone, so the words are whole in the first frame at every width. As
  the visitor scrolls, the field grows past the window's edges while the opening widens
  until the next section fills the window (what grows is what the window-sized canvas
  draws), its picture settling into its place in that
  section's layout and its heading arriving before the opening completes. It tells the visitor that the field's own material opens onto what the product makes of
  it, so the picture it carries is
  the next section's picture of the product or of what the product makes, never one made
  for the opening. Its card names it in „where it moves" (`docs/site/look.md` → 3a), and a
  page has one at most, on its hero alone. **How it is built:** the hero and the next
  section stand in one stage held by the scroll (a `position: sticky` stage in a wrapper
  taller than the window by the hold), held for **between one and a half and two screens
  of scroll**, so no wheel notch or two carries the visitor through it. The opening widens
  over nearly the whole hold at an even pace: each equal stretch of scroll widens it by
  about the same share (a steady zoom), easing in and out only over its first and last
  tenth, and what it draws eases toward the scroll position as a seam's does (above). It
  is complete, the next section's heading, lead and picture whole and still, by 0.85 of
  the hold, so a visitor who scrolls on reads the section at once; the next section is
  laid over the hero and shown through a `clip-path` or a mask that grows, the field drawn
  in its `<canvas>` as above (from its sprite sheet, in the same display frame as the
  opening's edge, so the two never part), the picture moved by transforms alone and never
  larger than the opening holds. **No frame of the hold is empty:** the hero's words stand still and
  whole until the opening's edge comes near them, and are gone before it reaches them, so
  the opening widens round them, never across them; the picture stands readable in the
  opening in every frame; the field stays round the opening until the opening covers the
  window. A frame with only the field's remains round a plain opening is the opening read
  as broken. The page scrolls at the visitor's own pace: no script or package takes the
  scroll over or smooths it (`docs/engine/fixes.md` → „Animate"). **Without its script,
  and under reduced motion,** nothing is held: the hero and the next section stand as two
  sections, the field drawn once (above) and the picture in its place in the section,
  which is what the section reader and the full-page capture read (below, „Every section
  is read blind, whole"; 2 → „Scroll through a page before a full-page capture"); that is
  its final frame for the spec and the films. On a phone it plays as on a wider window. It
  is filmed at each of the surface's viewports with `design-harness mock-shots <dir>
  --surface <s> --base <url> --pages <page> --element <the stage's selector>
  --scroll-frames 8`, which must print a hold of between
  `1.50` and `2.00 screens`, and once more with `--reduced-motion` beside it, where it must
  print `held for 0 px` and `still at rest`; its frames are judged as every moving piece's
  are, beside the craft bar's moving pieces (below). One held for less or more, whose line prints `(STALLS)` (its wheel pass, and a `(not judged: …)` line, which is no
  miss and is named in the report: „A seam between two grounds", above), whose frames show the opening's growth bunched into one or two steps
  of the walk, whose first frame at any width shows the hero short of the window, the
  field cut off inside it, the opening empty or the hero's words not whole, a frame where
  the opening crosses the hero's words, a picture in the opening too
  small to read, whose next section is not whole in every frame taken between 0.85 of the
  hold and its end (the hold's span and each frame's scroll position are in the line
  `mock-shots` prints), or whose reduced-motion film holds it, is rebuilt once in a mock,
  then built still: the field and the two sections as reduced motion shows them; on the
  built page it is a miss of the fix rounds (6).
  Motion built this way is built in the page, not deferred as a paid clip is
  (`docs/engine/steps.md` → 4 → „What the run decides itself" → „A generated moving
  picture is built as its still"): every moving piece is filmed and judged from its
  frames beside the craft bar's moving pieces, save a field drawn in code, judged by the atmosphere its direction names, and a seam
  between two grounds, judged by what its card says it adds (above), and a hero's depth picture, judged by its own checks
  (`docs/site/pictures.md` → „Depth pictures"). A direction's live first screen is an
  exception too: its builder sees nothing of the craft bar's sites until the language is set,
  so it films the screen alone, and its motion is judged beside the craft bar's only on
  the coded pair of the direction picked (`docs/site/look.md` → 3 → „B. The language" →
  „Then each direction that moves gets a live first screen", „Then the pair is built in
  code"). One that plays as the page loads or comes
  into view is captured as a filmstrip (`design-harness mock-shots <dir> --surface <s>
  --base <url> --pages / --element <selector> --frames 8`); one a press starts (a fold
  opening, a menu, a part's answer) with one `film` step per motion of `design-harness
  app-shots --surface <s> --signed-out --base <url> --states <file> --out <dir>/film`;
  one the pointer starts by resting on a part is shot at rest and after a `hover` step on
  it, by the same command, and judged from the two shots and its CSS, its transition
  under `prefers-reduced-motion` none; one the page's scroll drives with `--scroll-frames`,
  as its passage above gives. Each is filmed once more by the same command with `--reduced-motion`, into
  `<dir>/film-reduced`, where it must stand still and whole: `mock-shots` says of each
  piece „stands still" or „MOVES" (with `--scroll-frames`, „still at rest" or „MOVES at
  rest"), and `app-shots` counts in its `films` line the
  animations the press started, none where it stands still. A motion a press starts is
  built in CSS or the Web Animations API, which a `film` step holds. On a scratchpad mock
  `<url>` is the URL `design-harness static-server <the mock's folder>` prints, started
  in the background by the agent that films and stopped once the films are taken, before
  it returns (`docs/engine/steps.md` → „Who does what"); on the built page it is this
  tree's dev server's. The agent that builds a motion in a mock films it and returns it
  in one line: what moves, what starts it (the page's load, its coming into view, the
  page's scroll, the pointer resting on a part, or the press) and what it tells the visitor. A direction's or
  a composition's card names no part that follows the pointer or answers a drag: the
  pointer's answer it names is one a resting pointer shows, save a hero's depth picture,
  which is checked as `docs/site/pictures.md` → „Depth pictures" says. In a mock, a motion whose frames do not show
  that, or whose reduced-motion film moves or leaves the piece hidden or half drawn, is
  rebuilt once, then dropped; on the built page it is a miss of the fix rounds (6). Each motion built is named in
  the report by its line, with a link to the page so the owner can watch it. Under
  reduced motion it reads as its final frame. A part that answers the visitor — the
  pointer moving over it, a press, a drag —, is no ordinary control, no tool worked through to a
  result, and was named by no direction's or composition's card is none of this: it is an interactive element, made once the screens are
  settled and checked by use, not filmed (5 → „Interactive elements"), but for the steps of
  one drawn in a canvas, which are filmed to be timed (`docs/site/interactive.md` → „The
  maker" → „4. How it behaves").
- **Every first screen is checked for how much it asks the visitor to read** before it
  reaches the owner: one idea per section, a short lead, space around it, and a picture,
  a number or a confident display line carrying the section rather than paragraphs
  (`PRODUCT.md`'s perception checks — not text-heavy — and its pictures' rules: type
  wins the first screen as a picture does). A prompt asks for no more copy than that; a
  viewport that reads as a wall of text is redone, its words cut, never set smaller. **The
  words in a picture count as the screen's own:** a visitor does not know which words are
  not meant for them, and a picture made of sentences is a wall of text in a frame. At
  reading size its picture holds only the few words that carry the point (a name, a
  number, a verdict, one line), about fifteen at most, which its brief names; an app's
  rows, names and figures, seen as a screen and not read line by line, are not counted,
  while sentences and lists of phrases are. A thing made of text (a page, a document, a
  sheet of versions) is there to be seen: it stands whole and small, or cropped, so that
  its design shows and not its lines, drawn finished all the same, and the one part that
  carries the claim stands large. Such a thing's small lines are its design and not its
  lettering: no reader's word that they cannot be read, no lettering check and no 14 px
  floor fails the piece for them, while the part that stands large answers to all three. A visitor reads less the further they scroll, so a
  screen's picture asks for no more reading than those above it. A point that no picture
  can show without being read is carried by a number, a quote or a display line instead (one
  placed too quiet at C still gets its graphic, which then shows what the visitor ends up
  with: above, „Judged against the calibration gallery, not counted").
- **The built page is checked as a whole page, too** — the first viewport hides what
  goes wrong below it. Its full-page screenshot, shrunk to a thumbnail, must show every
  section as one (`PRODUCT.md`'s perception checks: a section is seen to be one before
  it is read): count the sections from the picture alone and compare the count with the
  page's; two that merge, and the page is fixed before the owner sees it. **Every
  picture of the app on the built page is read blind:** a separate blind call
  (`design-harness blind-read --question piece`, one call per crop, which reads no
  CLAUDE.md and no file but its crop) that has not seen the brief, the first screens or
  the page's words gets only the piece cropped from the screenshot and, as if looking for
  a few seconds, writes in one sentence what it shows and why it helps the visitor, and
  whether the piece looks like a real app piece, a designed graphic of one (a pictured
  document or message included), or a card of text (`PRODUCT.md`'s pictures' rules; a
  hero's first screen is read with `--question headline`). A reading that cannot say
  what it shows, that names a thing but not why it helps, that notices first something
  other than its brief's first look, that names lettering in it it cannot read (the small
  lines of a thing made of text aside: above, „Every first screen is checked for how much
  it asks the visitor to read"), that calls it only a card of text, or, while the product is not open yet and nothing of it is
  at hand („The screen", above), that calls it a real app piece fails the piece, and it is redrawn before the owner sees
  it — but for a generated picture the owner already picked, which is resized or
  prepared again from its picked render, and one still failing is reported as an open
  finding; and for an interactive element, whose reading here is information
  (`docs/site/interactive.md` → „On the page"). This reading judges whether a piece is understood, not how much it holds; how
  much a piece holds is judged beside the craft bar's pictures (below), so a redraw that
  adds to a piece to answer this reading is put beside them again before the owner sees
  it.
- **Every section is read blind, whole.** A picture read alone says nothing about what
  lies between the pieces of a section — how they are arranged, which caption belongs to
  which picture, whether each block connects to the rest — so each section is also read
  as one. The capture agent captures it alone at the judging width (on a page with a part
  the scroll drives, with `--reduced-motion`: above, „Graphics built in the page, and their
  motion"), from its heading to its last element, its words, pictures, captions and links together, at the size a
  visitor reads it (`design-harness mock-shots --element` on the section selector the
  stylesheet's role index names; on a mock, the mock's own section element, named in its
  file), whole rather than as a strip of the full-page capture or a judging-viewport
  screen. The orchestrator runs, per crop, a separate blind call (`design-harness
  blind-read --question section`, as above) that has not seen the brief, the first
  screens, the spec, any component's header comment, the product facts or the other
  sections; it gets that one crop and, as the site's visitor seeing the product for the
  first time (the section reader's paragraph of `surfaces.<s>.records.reader`), looking for ten
  seconds, writes: first, what it took from the first three seconds, as a visitor who skims
  takes it, from the heading and what carries it alone; then the order its eye took, naming each element it stopped on (first,
  second, third and on); in one sentence what the section tells the visitor; each
  separate thing the section claims or proves, and for each whether the heading or the
  lead says it; for each block of the section — a picture, a caption, a link with its
  text — what it belongs to: the heading and lead, or another block; which words it takes
  to describe which picture; and how much the section asks it to read, the words in its
  pictures counted. A section fails when the first thing the reader
  notices is neither its heading nor what carries it (a picture, a number, a quote, a
  display line); when what it took in those three seconds is not what the section tells
  the visitor, so that its lead or body must be read for the point; when it cannot say what the section tells the visitor; when it proves
  something its heading and lead do not say and that has no heading of its own (a second
  and a third proof standing under the first one's heading); when a block stands apart —
  the reader cannot connect it to the heading and lead or to another block (a second
  picture with nothing leading to it, a caption far from what it explains); when a caption
  set by one picture describes another, or names an example its picture does not show; or
  when it asks for a lot of reading, the words in its pictures counted (above, „Every
  first screen is checked for how much it asks the visitor to read"). A detail inside a picture of the app the reader cannot explain is the picture
  reader's (above), and a photograph used as atmosphere — a ground under a piece, a tile
  of mood — is the look's; neither is a block standing apart, and the reader's words on
  them are information — on the sheet at C, in the report on the built page. The eye's
  path is evidence for these, not a test of its own: a path that turns from text to
  picture and back is how a two-column section is read. A section passes or fails on
  this reading whatever the spec or a header comment says its composition should be: a
  layout described in a record is no evidence that it reads. How plain or how bold a
  composition is stays the direction's: the reading judges whether each block connects,
  the section is understood and its words are few enough to be read, not how few things it
  holds.

  Where it runs, and who acts on a failure. It runs where the run judges its own work
  against a brief or a spec that describes it: a reviewer who has read them fills in
  what a visitor cannot, which is how a block standing apart once passed a run's own
  review. At the diagnosis, on a page the run did not draw, Assessment A judges each
  section by these tests from its crop (3 → Assessment A), and no section reader runs.
  - **At C**, on every first screen, after the picture and headline readers. The agent
    that drew the screens recomposes a failing one, keeping its copy and language, and
    the section reader reads it once more; failing a second time, it goes on the sheet
    marked with the reader's words (a page rework's drawn composition: in its one round,
    `docs/site/page.md` → 3 → „C"). A screen that fails only for a proof its heading does
    not say goes on the sheet marked with the reader's words, without a recompose: its
    cure is a heading or a section of its own, which is the argument agent's and the
    writer's; a screen that fails only for the length of its heading and lead is the
    writer's in the same way. So too a screen that fails only because what the reader took in its first
    three seconds is its lead's point and not its heading's: it goes on the sheet marked with
    the reader's words, without a recompose. A lead the reader's three seconds show only
    repeating what the screen's heading and picture already show is named on the sheet with
    the reader's words, and it is cut before the spec as `docs/site/page.md` → 3 → „Each
    section makes its point to a visitor who skims" says: the agent that drew the screen takes
    it out of its mock, and the message that links the first screens' sheet prints the cut
    beside its section, or, where that sheet is already linked or under `auto`, step 7's
    report does.
    In a creation of a site no screen goes on marked: what still fails here is written or
    drawn once more, then drawn plainly or left out (`docs/engine/create.md` → „No flaw is left for the owner" →
    „1 — Before the build").
  - **On the built page**, in step 6 only (in a creation of a site every failing section is a
    miss, as the same section says). A failing section the build departs from its
    picked screen in is a miss, fixed within step 6's two rounds; one that matches its
    picked screen and still fails is reported marked with the reader's words, left as
    the owner picked it. A section with no picked screen is a miss only where it now
    fails for a block the build changed. Assessment A's section verdicts at step 6 are
    information beside these readings, not a miss. Any other failure is reported and
    goes to the report's queue as a run that draws its first screen.
- **Beside the craft bar.** Every picture of the app and every graphic built in the page
  — a number on a field, a set of chips, a timeline, a diagram; a field drawn in code
  under the type and a seam between two grounds aside (3 → „Graphics built in the page, and
  their motion"), and a picture of the
  visitor's world a brief draws in place of a picture of the app aside (above, „Every
  picture of the app starts as a brief" → „The screen") — is also cropped from
  each first screen at C once its redraws are done (above), and from the built page's
  capture at the judging viewport (a moving one as its filmstrip's frames) — whole, with
  the ground it stands on and whatever of it lies past that ground's edge, and clear of
  the words beside it, since a crop of one element's box cuts a piece laid across its
  ground and the reader names the cut — and put beside the craft bar's product pictures
  and graphics (above). Those crops are opened one by one by the capture agent before
  any reader sees them: each shows a whole object, with no edge cutting through a
  heading, a phone, a card or a logo, and each is a picture of a product or a designed
  graphic rather than a company's customer photographs alone; a cut crop is taken again
  once, its file in the snapshot replaced, or deleted from the snapshot (`save` then
  drops it from the store), and at least `defaults.craftBar.minCrops` must remain, from
  at least `defaults.craftBar.minCropSites` of the sites; where fewer remain, the readings place nothing in
  that set and the report says so. **Each picture reaches the reader as its own file at
  its own size**, not shrunk onto a sheet, where a reader judges the shrinking and the
  cut edges instead of the finish: every picture — ours, the craft bar's and the anchors
  (below) — is copied under a neutral name in a shuffled order, the key kept in the
  scratchpad, and all of them go to one reading as one label of `design-harness
  blind-read`. The agent that cut the crops makes the copies — the capture agent at the
  diagnosis, at C and at step 6, the directions agent on the coded pair's pieces once
  the language is set, the picture agent on its candidates — one folder per
  reading whose path names no site and no side, the anchors drawn into each, the key kept
  outside them, all in one call of `design-harness blind-set` once it has opened every
  crop, which copies, shuffles and names every reading's pictures at once — and the
  orchestrator runs the readings and works out the places. **Two readings**, each in an
  order and under names of its own, each by a reader that has seen no brief, no
  reference site and none of our pages (`--question rank`; a section reader's is
  `--question section`). Each ranks every picture from the most finished to the least
  with one line of reason each, names any that looks cheap or unfinished beside the rest
  with exactly what makes it so (the ground, the object on it, the type, the spacing, the
  amount of text) or says that none does, and gives for each the single change that
  would most raise it.

  **The anchors.** Each reading also holds four pieces the owner has rejected, drawn at
  random from the calibration gallery's `anchors/` folder and hidden among ours under
  neutral names; they are not counted among ours. Where fewer than four are filed, each
  reading holds all of them; with none, the readings place nothing and the report says
  so. A reading is trusted when every anchor ranks below the median of the craft bar's
  pictures in it. A reading that is not trusted is taken once more in a new order. The
  places come from the trusted readings alone; where none ends trusted, no place is
  given in that set, and the sheet and the report say the readers could not be trusted
  there, naming where the anchors landed. The anchors are why a reading can be believed:
  readings agree with one another and with the owner on how the craft bar ranks above the
  owner's rejected pieces far more than on which pieces they name cheap or unfinished.

  **The place, printed.** Each piece of ours gets its place averaged over the trusted
  readings, beside the median of the craft bar's pictures' places averaged over the same
  readings: above the median, it stands among the craft bar's better half; below it,
  under. The readings disagree, by several places for one piece, so the place is printed
  with each reading's own. The place, the single change each reading named, the readers'
  reasons for the pictures ranked above the piece and any cheap-or-unfinished names are
  printed beside the piece on its sheet and in the report, for the owner. They send no
  piece back to be redrawn: a redraw comes from a defect another reader or check names
  (the picture reader, the headline reader, the section reader, a measured check) or from
  the owner, named at a stop. Where the owner's note compares pictures with the craft bar
  (2b, item 6), the pieces below the median are the ones the note names, and a picture
  agent's candidates are ordered by their places. Where the hero's picture is a picture
  of the app, it is also read with its headline: a separate reader (`--question
  headline`) gets the hero's first screen alone and says whether the picture shows the
  headline's claim happening or, where the headline names the visitor's problem, that
  problem or what ends it; a piece that reads on its own but shows another claim (a
  list of clients beside a headline about getting paid) fails, and is redrawn before the
  owner sees it, an interactive element aside (`docs/site/interactive.md` → „On the page"). A hero led by a photograph, an illustration or an atmosphere claims
  nothing about the product; the reader says, in its own words, whether it suits the
  headline and the site's visitor (`PRODUCT.md`'s Users).
- **Each section beside the craft bar.** A picture ranked alone says nothing of what lies
  between the pieces — the section's ground, its spacing and alignment, its type and the
  steps between its sizes, how much text it holds — and a section carried by type, a
  number or a quote holds no piece at all; the section reader judges whether a section
  is understood, not how finished it looks, and the gallery reader sees the page whole,
  which hides it. So every section of a page is also put beside the craft bar's sections
  for how finished it looks, and only for that.
  - **Where it runs.** At the diagnosis, on today's sections (2b, item 6, beside
    Assessment A; none on a placeholder page); at C, on each page's first screens as
    they go on the sheet, once the section reader's recomposes are done (in a page
    rework, once its drawn composition's review and its redraw are done,
    `docs/site/page.md` → 3 → „C"); and at step 6, on the built page. Not on a direction's pair, which shows two screens rather than a
    page's sections (`docs/site/look.md` → 3 → „B. The language").
  - **The pictures.** Ours are the section crops the section reader reads at that point
    (above, „Every section is read blind, whole"; at the diagnosis, 2b item 6's; on a
    page rework's drawn composition, its design review's, taken again for a screen a P0
    sent back: `docs/site/page.md` → 3 → „C" → „The drawn composition's review"), each
    whole at the judging width. The craft bar's are the sections of each site's homepage,
    cut whole into the run's craft-bar snapshot (2b, item 7; „The craft-bar store"),
    their floor the crops' (`defaults.craftBar.minCrops` from
    `defaults.craftBar.minCropSites` sites): under it, the readings place nothing in that
    set. The anchors are four sections the owner has turned down for how finished they
    look, drawn at random from the calibration gallery's `anchors/sections/` (5 → „The
    owner's reactions"); where fewer are filed, each reading holds all of them. **With
    none filed, the readings are not run**, and the print, the sheet or the report says
    so in one line, naming how a section becomes an anchor.
  - **The readings.** One set per page at each point — every section of ours on that
    page (at C every screen drawn for it, a section drawn as two screens with both),
    every craft-bar section crop, and the anchors — made by the agent that cut our crops
    with `design-harness blind-set --sections`, once it has opened every crop as „Beside
    the craft bar" opens its own, and read by two readings of `design-harness blind-read
    --question section-rank`, each in an order and under names of its own. A reading is
    trusted, taken again, or left out exactly as „Beside the craft bar" → „The anchors"
    says of its readings, the craft bar's sections standing for its pictures.
  - **The place, printed.** Each section of ours gets its place averaged over the
    trusted readings, beside the median of the craft bar's sections: above it or below
    it, with each reading's own place, the single change each reading named, the readers'
    reasons for the sections ranked above it and any cheap-or-unfinished names. The page
    gets one line: how many of its sections stand above the craft bar's median, of how
    many. At the diagnosis both are printed at step 4 (4 → „The sections beside the craft
    bar"); at C, beside each screen on the sheet, with the page's line; at step 6, in the
    report, each section beside its earlier places, and the page's line before and
    after, beside the gallery reader's place. A built section's earlier places are its
    picked screen's at C, where the run drew it, and its own at the diagnosis only where
    it carries exactly the proofs one section of today's page carried, under today's
    heading or the one the copy path or a fix rewrote it to. Every other built section —
    new, joined from several of today's, split from one, narrowed, or brought from
    another page — has no place at the diagnosis and is named so, in those words, its
    places not like-for-like; a section of today's page that no built section carries
    exactly is named beside its diagnosis place. The page's line, a count, compares the
    page whole before and after. What is compared is above or below the median, not the
    rank: each set holds every section of ours at that point (at C, the screens drawn),
    which rank against each other as well; where C draws only some of a page's sections,
    its page line counts those. A section drawn as two screens counts once in the page
    line, above the median where either screen stands above it, each screen's place
    printed beside its own screen; at step 6 it is printed beside the place of the
    screen the owner picked, or beside its diagnosis place alone where the owner kept
    today's section.
  - **What it does not do.** A section's place sends nothing back, marks nothing to
    recompose, changes no recommendation at a stop and is no miss at step 6: it is
    information for the owner, as a piece's place is. A redraw comes from a defect a
    reader or a check names, or from the owner, named at a stop; a section the owner
    then calls cheap or unfinished is what the anchors are filed from.
- **A generated picture on the page** — a painting, an atmosphere made as a picture (a
  field drawn in code is built in the page: 3 → „Graphics built in the page, and their
  motion"), any picture that is not the app (a generated picture of the app's output, a document or a phone, is a
  picture of the app: its brief is 3's, its render made as „Build paths" says) — is made
  for its first screen and judged there: rendered at the size the page shows it with
  `design-harness generate-image`, `--background opaque`, its `--out` in the
  scratchpad („Build paths"), and a prompt naming
  the subject and the calm stretch the page lays its content on, with no sheet, card,
  screen or word in it. Where the picture first appeared on a generated language pair,
  that region of the pair goes in as `--ref`, the way a comp's picture region is made
  into a picture (`docs/engine/directions.md` → „Drawing a direction" → „Code or
  picture"). At most two renders per
  picture, each judged on a screenshot of the screen it stands in, never as a bare file.
  One of the visitor's world that leads the hero is then drawn with depth, with its own
  loop (`docs/site/pictures.md` → „Depth pictures").
  In a section whose first screen the run does not draw (a fixes run), the picture agent
  makes it after the synthesis with `design-harness image generate`, in the style the
  site's photographs are recorded in (a style of `surfaces.<s>.records.imageStyles`, its approved
  pictures as references; `docs/site/pictures.md` → „Styles") — where the image styles
  hold no style of the site's photographs, in a scratch style (`docs/site/pictures.md`
  → „Styles") written from the brief's subject and the page's palette, kept in the
  scratchpad until the owner picks a photograph it made, and written into the image
  styles with the build (5 → „The spec") —, at most two renders, and
  puts each into a scratchpad mock of its section — the page's own markup and
  stylesheet, the copy path's lines in place — captured at the judging and the phone
  viewport with `design-harness mock-shots`. Each render is judged there by a blind
  reader that says whether it suits the section's words and the site's visitor, as a
  hero's photograph is read (3 → „Beside the craft bar"); a photograph gets no words
  check and no craft-bar reading, which are for pictures of the app, while its section is
  read whole by the section readings (3 → „Each section beside the craft bar"). The
  renders then reach the owner as the photograph question (step 5). Without either generator's key:
  „Build paths" → „Without image generation". A picture of the
  app stays honest about capability (`PRODUCT.md`'s pictures' rules). Nothing of it
  enters the repo before step 5.

## 4 — The recommendation

- **Print the page's argument** after the before score: the belief it must leave and
  its proofs in order, the current page's beside it, or one line saying the page already
  makes it, or, on a page that makes no argument today (`docs/site/page.md` → „Where a
  site run stops" → „The arguments, as text"), one line saying so. On a run that wrote
  several arguments, the sheet of them stands in place of this print:
  `docs/site/page.md` → 4.
- **The lines with their runners-up.** (Of a page the run wrote several arguments for, when and which: `docs/site/page.md` → 4,
  which stands there in place of the shared step 4's „every new line of copy verbatim". The lines of every
  other page, and those a picked structure adds, are printed as here, after the arguments' answer.) Every changed heading and lead is printed as the
  writer ranked it — the line the run builds unless one taken after the owner's pick replaces it (5 → „The spec"), then its runners-up under it, with any mark
  the copy path left on it („not evaluated" included, which a runner-up carries when the
  line above it passed) and any copy-fit finding still open on its section (3), a newly
  caused one included — so the owner can name a runner-up afterwards and have it swapped
  without another run. This is printed, never asked.
- **Copy.** Every line passes the substance test (`PRODUCT.md` → Voice) and rests on a
  fact in the product facts (`surfaces.<s>.records.facts`), or, where it states proof the
  company holds, on its slot of `PRODUCT.md` → „Trust is content", in that slot's words; a line that needs one marked there
  „Open — needs the owner" is left out, never filled with a stand-in, and listed as a
  question at the end of the report. Material the argument needs and nobody has made yet
  — a customer's own words, a recording of a task in the app, a real document or case
  walked through, a number worth stating — is never stood in for either: it goes to the
  report's **content to make**, each item with what it would prove and where it would
  go once it exists; the page ships without it, keeping no section or place for it
  (`docs/site/records.md` → „Trust is content").
- **The sections beside the craft bar.** After Assessment A's section verdicts, each
  section's place from the diagnosis's readings (3 → „Each section beside the craft
  bar") — above or below the craft bar's median, with each reading's own and the single
  change each named — and the page's line, or the one line that says why no place is
  given. They are information, printed and never asked.
- **The sheets.** The language pairs and the compositions are set out as the shared step 4 →
  „A choice between pictures is made on one sheet" says. The page's sheet (3 → „C") labels
  each picture with its section, and
  lists what carries each section and its parts, beside the same list for each reference
  site (3 → „The page's sections, read as a sequence").

## 5 — Build

- **Interactive elements**, before the spec is written, once the first screens are settled:
  `docs/site/interactive.md`, read whole here; a step before this one that names its „When it
  runs" reads its opening and that section, and nothing more of it. A fresh agent looks for something the
  product really has that a buyer would lean in to read, and, only where there is such a
  thing, makes one section of the page something to use, in the form the material's own shape
  asks for: a field of many things, a track through time, a plan, a curve, a list with its
  detail. „None" is an ordinary answer. It is used in a browser as a visitor would, held to
  limits that keep it calm, and read at a glance before it takes the still's place. A run that
  builds no first screen skips it, save for a note that asks for one (there, „When it runs").
- **The spec.** The picked first screens are the target, one per section, and the spec
  names each with its mock file — and a picture the owner picked at „The redrawn
  pictures" is the target for its section, named with its candidate's mock file; their
  copy is each line as it last stood: step 4's, as printed, or, of an argument picked from
  several, as its file holds it after its round (3 → „The writer"), unless it was replaced, swapped
  back, worded by the owner, written for a new section or left out since. Each motion those screens carry is listed in the spec by
  the line the agent that built it in the mock returned (3 → „Graphics built in the
  page, and their motion"), and as standing at its final frame under reduced motion. An
  interactive element that stays is its section's target in place of the screen or the
  candidate it replaces (`docs/site/interactive.md` → „On the page"). A
  region showing the app is built in the form its picked screen or candidate shows — a designed piece drawn in code, a generated picture of the
  app's output, alone or under a designed piece's HTML, or, where the project has a
  `ui` surface, a composed capture (`docs/site/app-pictures.md` → „In the build"), as
  `PRODUCT.md`'s pictures' rules allow. The
  picked candidate's render, or the one a first screen's draw made at C, is the asset,
  prepared and not rendered again — prepared with `design-harness prepare-web`
  (`--width`, `--alpha-quality` and `--alpha-floor` for a cutout) under 120 KB, recorded
  with its lettering's check in the sources record of the site's generated pictures, and
  given a style of its kind, one style serving every generated picture of that kind, as
  every other generated picture is (below; `docs/site/pictures.md` → „Styles"); its
  `aria-label` says its lettered words. Every picture of the app carries its brief (3)
  into the spec, and the piece's provenance comment (`docs/site/pictures.md` →
  „Provenance") starts from it — for a generated picture, on the component that places
  it, beside its sources record. A video section is named with the cuts the mock of its
  screen carries, copied into the served folder as the footage tool made them and recorded
  in the sources record of the site's footage, never prepared again with `prepare-web` or given a style
  (`docs/site/pictures.md` → „Video sections"); a generated loop's still is the photograph
  it was made as. A field drawn in code is built as 3 → „Graphics built in the page, and
  their motion" says, with no asset and no style. Every other picture (a painting, a
  generated atmosphere, a photograph) is
  the one its first screen carries, or, in a section whose first screen the run does not
  draw, the render the owner picked at „A new set of photographs", named with the
  scratchpad mock of its section it was judged in, which is its section's target (3 →
  „A generated picture on the page"); where it takes the place of a picture of the app,
  that piece's markup and its provenance comment go with it. Each is prepared with
  `design-harness prepare-web` into the site's served public folder under 120 KB,
  recorded in its sources record (`docs/site/pictures.md` → „Records beside, never in,
  the served folder"), and its style written into the image styles
  (`surfaces.<s>.records.imageStyles`) — a style file from
  the pictures' prompts with the approved pictures as its reference images, so a later
  picture and any motion match them. A photograph is recorded as `docs/site/pictures.md`
  → „Photographs" says. The owner approves the pictures on screenshots of the built
  page, and they go in with the build when the run merges its branch. A build
  that replaces the look or builds a picked composition also rewrites the records:
  `docs/site/page.md` → 5. A build that changes the canvas token also writes its value
  as the colour `canvas` in `DESIGN.md`'s frontmatter, in the same commit (in a build with phases side by side, in its
  closing phase's), so later runs
  measure grounds against the canvas the page has (`surfaces.<s>.canvasHex`;
  `docs/settings.md` → „`DESIGN.md` (`design`)").
- **A new set of photographs is the owner's to pick, whatever the route.** Even in a
  fixes run, photographs are shown on one sheet, beside the current set where the page
  has one — the new set one column, a row per photograph in its section's scratchpad mock, and a
  second column of the second renders where a photograph was rendered twice, one rendered once
  standing in both; „Keep
  the current" the other, the same sections as they stand or, for a picture already picked at
  „The redrawn pictures", with that pick —, and asked as step 4's question („keep the current" always an option) before
  any of them enters the site; under `auto` the set is returned as a decision-stop item,
  since a photograph is public and the pick is the owner's. A photograph that breaks a
  picture rule is replaced from the settled words of its section and the room they need,
  never re-rendered from itself. Photographs a picked language pair or first screen
  carries were picked there and are not asked again; this stop is for a set the run
  brings to a section whose first screen it does not draw.
- **One more acceptance criterion:** the page makes the settled argument, its proofs in
  their order.
- **A frame change siblings share** is also an edit to the shared layout component and
  its header comment.
- **What stands for a page outside the site** — in a search result, a browser tab, a
  shared link. The spec gives each page built whole (3 → „A page built whole has a
  description") three things in its head, the last two read first with `design-harness
  page-text` (its `TAB ICON` and `SHARE PICTURE` lines):
  - **its description**, as printed;
  - **a tab icon**, where the site has none: one SVG in the site's served public folder,
    linked by the frame every page shares. It is the product's mark, drawn as the site's
    „Design-run instructions" (or a file they name) say a build draws it, else as the site's
    layout sets it; where the site has no mark, or it cannot be made out at 16 px, the first
    letter of the product's name in the look's
    colours, drawn as a path after its display face (a `<text>` takes whatever face the
    visitor's computer has) and recorded in a sources record of its own kind
    (`docs/site/pictures.md` → „Records beside, never in, the served folder") as drawn by a
    design run in place of a mark. An icon the site has stays, save a letter so recorded,
    which a build that replaces the look draws again;
  - **the tags of a shared link**, where the site's configuration or its records state
    its public address: the page's title, its description, its address and its picture
    (`og:` tags, and the large card), each address absolute. The picture is
    `share/<the page's stem>.jpg` in the served public folder, 1200 × 630, which step 6
    takes of the built page, again where an earlier run made one. A site that makes its
    share pictures in a way of its own keeps it. Where no address is stated, the tags are
    left out, nothing is asked, and the report says so (7).
- **A site-wide change** is the shared step 5's three-part deliverable with the site's
  parts: the stylesheet with its role index (the token source), the rule in `DESIGN.md`,
  and the redone checks that attach to it, as the site's „Design-run instructions" name
  them (else the checks of `docs/site/records.md` and `docs/site/verification.md`).
- **The implementer** reads the site's „Design-run instructions" and the files they
  name for the mechanics and `docs/site/records.md` for
  the rules every site's records and code keep, on every build, and
  `docs/site/pictures.md` on a build that makes or places a picture (with
  `docs/site/app-pictures.md` where it places a composed capture), and on a build that places
  an interactive element `docs/site/interactive.md` → „On the page", which has it return that
  element's `states.json`. On fixes, on a build
  on the current candidate and on a build in a settled look it also reads `DESIGN.md`
  and `IDENTITY.md` as the surface's implementation skill, except on a build of a picked
  composition (`docs/site/page.md` → 5 → „The implementer"). A picture of the app the
  owner picked — at „The redrawn pictures", or as part of a picked composition or screen
  — is built as picked: its candidate's mock, its comp and its brief are that piece's
  design record, and what `DESIGN.md` says of today's pieces (their surface, shadow,
  corners, colours, that none is turned) and its named rules describe the pieces it
  replaces and bind it nothing. Its form is the one it was picked in (3 → the brief's
  form): the build does not move a picked piece between HTML and a generated picture.
  Its closing polish pass (`docs/engine/assessments.md` → „Polish") holds the same:
  wherever this bullet, or `docs/site/page.md` → 5 → „The implementer", makes the picked
  language, composition or piece the design record, that record is the incumbent visual
  world polish preserves and the system it reads for agreement, in place of what
  `DESIGN.md` says of the look, composition or pieces being replaced. So does its detector
  run (`docs/engine/steps.md` → 5): a „card inside a card" on a picked piece of the app,
  which a picture of the app is expected to show (3 → „Assessment B"), or a finding that
  is the look as picked (3 → „The „Refuse" list on this site"), is left unfixed and named in the report
  (`docs/engine/steps.md` → 7), and not asked; any other finding on a
  picked piece is fixed as `docs/engine/steps.md` → 5 says, save one whose fix would change
  the ground, picture or staging the owner picked: that one is left unfixed and named, and
  step 6 draws and asks it as a miss that would change the look (`docs/engine/steps.md` →
  6, item 4). On a build of a picked composition, which reads no `IDENTITY.md`, the prompt
  names the treatments `IDENTITY.md` records and the items the „Design-run instructions"
  name as earned, and gives the composition's card, comps and drawn screens and the picked
  pieces' briefs, comps and mocks it reads the look as picked by, as a build that replaces
  the look gives the picked direction's card and coded pair, so the builder knows what
  that list earns; on a run that builds no new
  language while the look is exploring (fixes, pictures only, a build on the current
  candidate, today's language or page kept at the language sheet or the first screens) it says that what the candidate's stylesheet as built does (today's, where no candidate is
  recorded, save on a site being replaced) is earned, save an
  item the project bans (3 → „The „Refuse" list on this site"). The implementer runs the
  surface's checks, `surfaces.<s>.checks`, in order, before it reports, save one building a
  phase side by side with others, whose checks the next phase's implementer runs
  (`docs/engine/steps.md` → 5 → „Phases built side by side"). It measures a ground's or a gradient's
  strength with `design-harness lightest-pixel … --stats --grid N`, never a hand-written
  pixel probe.

## 6 — Verify

- **Each motion the spec lists is filmed on the built page**, by the capture agent with
  the after captures, as 3 → „Graphics built in the page, and their motion" says; it
  returns both films' folders with what the tool printed of the second. The after-run of
  Assessment A gets these beside each motion's line from the spec, and returns whether
  the frames show what the line says it tells, and whether under reduced motion the
  piece stands still and whole. One that fails either is a miss of the fix rounds
  (`docs/engine/steps.md` → 6, item 4).
- **A video section, or a clip, is checked on the built page**, by the capture agent with
  the after captures (`docs/site/pictures.md` → „Video sections", „Clips"), with
  `design-harness app-shots --surface <s> --signed-out --base <url> --states <file>
  --viewports <the judging viewport>,<the phone viewport>`: two `shot` steps on the section
  a `{ "wait": 1500 }` apart (the loop plays where they differ), the same states run again with `--reduced-motion`, and steps
  that reach the pause button by the keyboard and press it twice, a `report` step after each
  for its label; whether the loop loaded under less motion is read in a named
  `playwright-cli` session of its own: at the judging
  and the phone viewport the loop plays (a video section its own cut) and the poster shows
  before it; with less motion asked for (`--reduced-motion`) the still stands and the loop
  neither plays nor loads; the pause button is reached by the keyboard, stops the loop and
  starts it again, and its label changes; the words over a video section hold their floor
  on each of the eight frames the footage tool wrote per cut. Any of these that fails is a miss of the fix rounds
  (`docs/engine/steps.md` → 6, item 4).
- **An interactive element is used on the built page** as its mock was, by the mouse, by
  touch, by the keyboard and with less motion asked for, and what does not answer or is not
  calm is a miss of the fix rounds (`docs/site/interactive.md` → „On the page").
- **Each generated picture the build placed or re-prepared has its lettering read
  again** (one it left as it was is read too, against the list in its sources record,
  and a mismatch reported as an open finding) from a crop of the piece in a 2×
  after-capture at the judging viewport and in the phone capture, transcribed blind and
  compared with its list as „Build paths" says, a combined piece's HTML words left out of
  the comparison. A combined piece's HTML is checked to sit inside its blank surface, or
  clear of every lettered word where it lies across as a staging; one covering a
  lettered word is a placement miss, fixed in the HTML. The picked render passed that
  check, so a mismatch comes from its preparation or its size on the page: it is a miss,
  printed in the report, and the asset is prepared once more from the picked render at a
  larger width or a higher quality within 120 KB, nothing rendered again. One still
  mismatched after that stands as picked and is listed as an open finding at the
  report's end. Where the blind call cannot run after the pick, the piece is reported as
  not re-read and nothing is redrawn.
- **The built page's type and density are measured** as the craft bar's were (3 → the
  craft bar), at the judging width and the owner's width (the judging width alone where
  `surfaces.<s>.viewports.owner` is empty, the report saying the owner's width is
  skipped), and the report prints its
  table beside theirs (alone where `PRODUCT.md` → „The craft bar" is empty, the report
  saying so) — a step that flattened between the first screens and the build is
  named, and so is a size that grows between the judging width and the owner's width
  where the craft bar's sizes hold, with its factor.
- **Every picture of the app on the built page** is put beside the craft bar once more,
  cropped from the after-screenshots at the judging viewport (3 → „Beside the craft
  bar") — the ones the build placed or redrew, the ones it only reframed, rescaled or
  moved, and the ones it left as they were — and its place is printed in the report
  beside the place it had at the pick, with the readers' reasons. Each piece is ranked as
  it was at the pick, the only piece of ours in its set beside the craft bar's and the
  anchors, since a set holding all of the page's pieces ranks them against each other
  and moves a piece whose pixels did not change; a piece no stop picked, left as it was,
  has no place at a pick, so its place is printed beside its diagnosis reading's, named
  not like-for-like, as information. A piece the build touched that ranks
  more than three places lower than at its pick is a miss — the build departed from what
  the owner picked; every other place is information for the owner.
- **Every composed capture's scale is measured**, where the project has a `ui` surface:
  `docs/site/app-pictures.md` → „The scale, measured".
- **Every built page is seen in lightness and colour vision, its loud colour measured,
  and its colour pairs measured** (`docs/site/verification.md` → „Lightness and colour
  vision", „Strong colours" and „Loud colour"). The capture agent, once the after captures are back (the shared step 6,
  item 1), runs `design-harness vision <png>...` on each after capture at the judging
  viewport that item took and sets each beside its views on one sheet (`design-harness
  option-sheet`, one per capture), and `design-harness glare` on the same captures, a
  full-page one read screen by screen (`--screen`, the judging viewport's height in the
  capture's pixels); it also runs `design-harness contrast` on every colour
  pair the build added or set on a new ground, read from the build's diff of the
  stylesheet — its token block and its component layer, each custom property resolved
  to its value in the token block — and of the changed markup, a colour there that is
  no one solid hex (a translucent value, a gradient, a photograph under words) read off
  the after capture at its lightest point with `design-harness lightest-pixel --surface
  <s>`, as `docs/site/verification.md` → „Grounds and text, measured" reads a ground,
  each pair labelled (`label=#hex`)
  with what it is and where — text, a thin line, or a field that meets another, with
  its section, a text of more than two lines labelled as running text — and returns the sheets' paths and the lines `glare` and `contrast` printed. Assessment A's after-run gets them beside its prompt and
  returns each miss those three bullets name, with the view or the line that shows it.
  These misses are reported, never fixed: none is a miss of the fix rounds, none is
  drawn or asked, and the report lists each under its page with the view or the
  `glare` or `contrast` line that shows it, for the owner to act on. In a creation of a site
  each is a miss of the fix rounds instead (`docs/engine/create.md` → „No flaw is left for the owner").
- **Every built page is held on a wide window** (`docs/site/verification.md` → „Wide
  windows"): the capture agent, once the after captures are back, runs `design-harness
  measure --surface <s> --base <url> --pages <the after captures' pages> --hold
  --viewports <the viewports of surfaces.<s>.viewports.wide>` and returns what it printed.
  A page marked `✗` is a miss of the fix rounds where the build's diff brought what it
  names, as that passage says.
- **Every built page's loading is measured**, on the pages the site's build wrote and
  never on the dev server, whose files are not what a visitor downloads. The capture
  agent, once the after captures are back, runs `design-harness load-speed --surface <s>
  --pages <the after captures' pages>` and returns what it printed: when the main content
  is there and how far the page jumps, each beside its target, and the heaviest files. The
  tool builds nothing: the pages are those the surface's checks (`surfaces.<s>.checks`)
  left when the implementer ran them. Its exit 4 (no built pages, or a build older than
  the source) is no miss: the report says that loading was not measured, with the reason
  the tool printed. A target marked ✗ is a miss of the fix rounds (`docs/engine/steps.md`
  → 6, item 4) where the run brought its cause: the build's diff adds or changes what the
  tool names as the main content, what it names as moved, or one of the heaviest files.
  The fix changes how a thing is delivered, never what the owner picked — no picture,
  typeface or section goes or is swapped for it: a picture prepared at twice the widest
  width it is drawn at, whatever a CSS crop hides counted in, and no wider
  (`docs/site/pictures.md`) — but a picture with lettering stays as its check (above) left
  it, and a composed capture keeps its width, from which its scale is read
  (`docs/site/app-pictures.md` → „The scale, measured"), and only its quality is lowered —,
  its size written in the markup, one below the first screen loaded late and the first
  screen's own loaded first, a video section's files cut again under their budget with
  `design-harness footage` (an app reel's with its `--tall-source` again) and its poster loaded first where the section is the first
  screen, a typeface cut to the glyphs the page's language needs
  (`docs/site/records.md` → „The glyph subset gates a new typeface"), a script deferred.
  The round ends with the surface's checks run again, so the new build is what is measured
  again. Any other ✗, and any file the tool names as not found that the build's diff did
  not bring, is reported under its page with the tool's lines, and nothing is changed for
  it.
- **Every built page is proofread.** The copy path read the lines the run wrote, for
  whether a native writer would write them; nobody has read the page's every word for a
  slip. The capture agent, once the after captures are back, writes each captured page's
  words with `design-harness page-text --surface <s> --base <url> --pages <the pages>
  --out <folder>`, and one fresh **proofreader** gets only those files, the after captures
  of the same pages (whole, and the later screens of their interactive parts), the page's
  language and the product's name (the product facts' title). It is told that a wording it
  would merely put differently is no mistake, and that a word the file splits or joins
  where the capture shows it whole is the file's slip and none of the page's. It returns only what is certainly wrong: a misspelt word, a
  word missing or doubled, grammar or punctuation the language leaves no choice about, one
  name written in two ways; each with its page, the line as it stands and the line put
  right. Each is a miss of the fix rounds (`docs/engine/steps.md` → 6, item 4), in a line
  the run wrote and in one it kept alike, whatever the note's scope. It holds, as does a
  link the run broke (below, „The site's every link is followed"), over every passage that leaves a page or its lines as
  they are: a page the owner kept at a stop, one sent to the page queue, a settled page's
  body, the lines of a run whose note names only pictures. The fix mends the slip
  and no other word of the line, where the line is written once, and takes no copy path;
  the report lists each slip mended in a line the run did not write.
  Five are reported and not fixed: a slip on a page of record of a site a creation replaces
  (`docs/engine/create.md` → 4); in a customer's own words; in a wording that is
  the owner's, dictated in the run (3 → „What the owner's words change") or fixed in
  `PRODUCT.md` (the guarantee, a wording a standing rule keeps); in a label or a document's
  text a picture shows as the app has it, which is the app's to mend first; and in a
  generated picture's lettering, which the lettering check above handles. The pages a fix changed are read once
  more by a fresh proofreader, within the two rounds.
- **What stands for each page outside the site is checked**, in the files `page-text` wrote
  for the proofreader: their `DESCRIPTION`, `TAB ICON` and `SHARE PICTURE` lines. On a page
  built whole (3 → „A page built whole has a description") a `(none)` is a miss of the fix
  rounds (`docs/engine/steps.md` → 6, item 4), `SHARE PICTURE`'s only where the site's
  public address is stated (5 → „What stands for a page outside the site"), and so is a
  description other than the one printed, a slip the proofreader had mended aside. On any
  other page it is reported as 7 → „Outside the site" says, and nothing is changed for it.
  **The shared link's picture is taken last**, once the fix rounds are over, of each page
  whose tags name `share/<stem>.jpg` and which the run built whole or whose first screen it
  changed, the frame included, so no link shows a page as it no longer is: the capture
  agent runs `design-harness mock-shots <scratchpad>/share
  --surface <s> --base <url> --pages <those pages> --viewports 1200x630`, writes each
  first screen into the site with `design-harness crop <its -first.png> <the served
  public folder>/share/<stem>.jpg --rect 0,0,1200,630`, and commits the pictures on the
  run's branch by their paths. A correction made after that which changes a page's first
  screen takes its picture again. Under `--verify` none is taken: each `share/<stem>.jpg` the
  tags name that the tree does not hold, or that the build did not take again, joins the
  fix list, with these two commands.
- **The site's every link is followed**, on every page and not only the built ones, since a
  page renamed or a section gone breaks the links of pages the run never opened. The
  capture agent, once the after captures are back, runs `design-harness link-check
  --surface <s> --base <url> --start /,<the after captures' pages> --external` on the dev
  server, and returns what it printed. The live site is never asked: the tool follows a link
  to the site's own address on the dev server, and knows that address from the pages'
  canonical links. Where they state none it says so and asks no other site, and the agent
  runs it again with `--own-host <the site's domain>`, read from the site's configuration or
  its records, or `--own-host none` where its configuration or its records say it has no
  address yet. Where neither states its address nor says it has none, the tool is not run again: the links inside the
  site are followed, and the report says that those to other sites were not, and why. A link broken inside
  the site is a miss of the fix rounds (`docs/engine/steps.md` → 6, item 4) where the run
  broke it: the build's diff adds or changes the link, or takes away or renames the page,
  the file or the place it leads to. The fix leads it to where the thing now is, or takes
  the link out where the thing went — an item of the navigation too, which is then a mended
  link and no structural proposal (3 → Assessment A, „A structural proposal"), and is named
  in the report; an id a script adds is opened in the browser before it
  is called broken. After a fix round that changed the site's markup, or a file or an
  address a link leads to, the same command is run once more, within the two rounds. In a part of a creation, a link to a page not built yet (one
  this run's page queue names, or one of the queue the creation's `run.md` holds that has no
  „6 — Page" section there, the page this run builds aside) stands as it is and is listed in
  the report as waiting for its page. A link to the page this run builds waits no longer:
  one still broken is a miss of this run, whichever part wrote it. Any other link that was broken before the run, and every address on another
  site, broken or unclear, is reported with the pages that hold it, and nothing is changed
  for it.
- **The built page is checked as a whole page and placed against the gallery** — 3 →
  „The built page is checked as a whole page, too" (the thumbnail's section count, every
  picture of the app read blind with `--question piece`, the hero's first screen with
  `--question headline`) and 3 → „Judged against the calibration gallery, not counted"
  (its full-page capture at the judging width; the reader's place and reason printed in
  the report, nothing sent back for them), each a blind reader of this step.
- **In a creation of a site, each finished page is gone through whole** by two blind readers
  (`--question visit`), and what they find is a miss (`docs/engine/create.md` → „No flaw is left for the owner"
  → „3 — The whole page, gone through as a visitor").
- **Every section is read whole** on the after page at the judging width, a fresh
  reader per section, as part of the shared step 6 (1–2); which failure is a miss, and
  which is only reported, is 3 → „Every section is read blind, whole" → „On the built
  page", whatever the spec's acceptance criteria say.
- **Every section of the built page is put beside the craft bar once more**, from the
  section crops its section readers read: each section's place is printed in the report
  beside its earlier places, a section the build made new named so, and the page's line
  before and after, beside the gallery reader's place (3 → „Each section beside the
  craft bar" → „The place, printed"). A place is no miss, whatever it moved.
- **Where the run drew first screens, Assessment A also says, of each picked screen the
  build built, what it dared that the build did not** (`docs/engine/directions.md` → „The build path" → „The comp check"), section by section; a screen nobody picked, and a
  section kept as today's, are not compared. Each difference is a departure from the picked
  screen and a miss of the fix rounds (`docs/engine/steps.md` → 6); what the picked screen itself did not
  keep of its render was printed beside it on the sheet at C.
- **The built page's sections are listed again** by Assessment A as at the diagnosis (3
  → „The page's sections, read as a sequence"), and the report prints the list beside
  the before list and the craft bar's. A body the run drew that still comes back as one
  pattern in more than half its sections is a miss where the built page departs from
  its picked screens, and is reported marked where it matches them.

## 7 — Report

- **Content to make:** each item, what it would prove, where it would go once it
  exists — a list the owner works through, since the page ships without it; every trust
  item `PRODUCT.md` writes absent among them (2b, item 3), a sample-proof
  flag to remove (1 → „The dev server"), and the footage a video section is waiting for
  where none of its sources was at hand: built with a photograph as its ground, or standing
  on its ground without the image key (`docs/site/pictures.md` → „Video sections" →
  „Where the footage comes from"; „Build paths").
- **Facts the site does not show:** who runs the site, where the site inventory found it
  missing (2b, item 3), as `PRODUCT.md` → „Capabilities and Constraints" gives it, with
  where it would stand (the footer, or a page of its own): a line for the owner to have
  added through its one writer (`docs/site/records.md` → „One writer per trust fact").
  Where `PRODUCT.md` says it is not named on the site, nothing is listed.
- **Outside the site:** for each page built whole, its description, and the tab icon and
  the shared link's picture the run made, each linked by its full absolute path; on any
  other, a shared link's picture it took again. Where
  the run built a page whole and no public address is stated (5 → „What stands for a page
  outside the site"), one line says that a shared link shows no picture until the site's
  configuration states it. On a run that
  reached step 6, what is missing on pages it did not build whole (a description, an icon or, where the address is stated, a shared link's picture) is one
  line for them all, naming the pages.
- **The interactive element:** what it is, the material it shows and where that came from, or
  why the page has none (`docs/site/interactive.md` → „On the page").
- **New stagings and missing shots:** each staging a built picture brought that the
  site did not show before, so the owner can keep it as an example (`IDENTITY.md` →
  „Fixed and open"), and, where the project has a `ui` surface, each shot a brief found
  missing („no capture taken"), with the screen it would cover.
- **What the run files after the build's commit** — the first screens and the built
  page put into the calibration gallery with their `README.md` rows (`docs/site/page.md`
  → 7 → „A built composition is recorded" and „A build on the current candidate is
  recorded"; `docs/site/look.md` → 3a → „Recorded when the owner has a candidate
  built"), filed and committed by the capture agent, resumed for it: each picture
  copied from the scratchpad with `cp`, both paths written out, each row written with
  Edit (`docs/engine/steps.md` → „Who does what"), the commit staging each of those
  files by its path — on the run's branch before the merge (`docs/engine/steps.md` → 7 →
  „The merge"), so it goes in with the work. **With them, the craft bar's
  pictures, where the gallery's `README.md` says they are not cut yet** (a creation's setup
  leaves them to the run, `docs/site/setup.md` → S5) and the run's craft-bar snapshot holds
  crops: every `crops/<nn>.png` of the snapshot, never its frames, into the gallery's
  `references/` as `<site>-<nn>.png` (the site's dots as dashes), that README line replaced by
  one line per file, `` `references/<file>` — `<site>` ``, with the owner's reason where „The
  craft bar" in `PRODUCT.md` quotes one, and one line per site that gave none, saying why; the folder's `.gitkeep` is
  removed.
- **The branch and the preview link.** The report ends with the run's branch, every
  commit on it, where it was merged (`docs/engine/steps.md` → 7 → „The merge"), and the dev server's URL serving it — with, where the run started that
  server, what `docs/engine/steps.md` → 7 → „The branch and the preview link" adds to
  it — followed only by the lessons line (`docs/engine/steps.md` → 7 → „The lessons
  line") and the settle line where the run asks the settle question (`docs/site/settle.md` → „Who asks it,
  and when").

The settle question at the end of a run that built a candidate or reworked an exploring
page: `docs/site/settle.md`, asked by the run itself (under `auto`, a
decision-stop item; in a creation, not asked: the creation settles itself,
`docs/engine/create.md` → 5 and „The end"); a built
composition's record:
`docs/site/page.md` → 7.

## Constraints

- Before step 5 the scratchpad may also hold the language pairs and their coded build,
  the page's screens and their generated pictures, with a scratch style where one was
  needed. The copy-fit pass's edit of the site's source and its restore, and the other
  repo edits a run makes before step 5: above, „What the site adds to the shared steps"
  → „Constraints".
