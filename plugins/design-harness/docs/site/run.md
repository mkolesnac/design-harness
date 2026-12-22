# A site run: the scope, the three inputs and the route

Read by a run of `/design-harness:improve` on a surface of kind `site`, at step 0, after
the skill's own step 0 (`skills/improve/SKILL.md` → „Step 0 — the settings, the surface
and the route": the settings checked, the surface picked, the run routed here). It takes
a problem the owner describes about the marketing site — „the homepage doesn't
convince", „the price card's text is too small", „the variants are too dull", or just a
page — and carries it to a verified result: diagnose, settle what the page argues,
propose, build, verify and report. The run drives its own steps and
asks the owner only at the stops the site procedure lists (below, „Where a site run
stops"); the rest it settles on its own recommendation (`docs/engine/steps.md` → 4).

**The steps are `docs/engine/steps.md`'s**, the procedure every design run follows.
This doc routes the run: it reads the scope (below, „The scope") and three inputs
(below, „Two modes"), sets the run's route by them (below, „The routing table"), and
names the files the run reads after it, in order (below, „The files a run reads"); what
every site run adds to the shared steps is `docs/site/core.md` → „What the site adds to
the shared steps". Those files add to or replace the shared step of the same number;
where they are silent, the shared step applies as written.

The site is a Persuade surface: the site's visitor (`PRODUCT.md` → Users), sceptical,
deciding whether to take the next step. So a run here does two things a product-UI run
does not: it settles what the page argues before it judges the design, and a rework
picks the argument as text, settles a design language on two screens in that argument
while the look is exploring (the look route, `docs/site/look.md`) or, once the look is
settled, deals a page still being explored three compositions with the deal,
shown as comps, and draws the one the owner picks, settles the page's first screens,
and builds from them.

## The scope

What follows the surface's name in the arguments (`skills/improve/SKILL.md` →
„Arguments"), or, where the first word named no surface, what the note names:

- **`<surface>/<page>`** — one page: `<page>` the page's file name under
  `surfaces.<s>.pagesDir` without its extension, `defaults.indexPage` the homepage.
- **`<surface>` alone, or with words that ask for the whole of it** („review the whole
  design": `skills/improve/SKILL.md` → „A sync, or a design run", which says when the surface
  alone is a sync instead) — a whole-site run, with or without a note after it (a note
  there, even one that names a page, keeps the run on the whole site:
  `docs/site/whole-site.md` → „The structure pass"), which also reads
  `docs/site/whole-site.md` in the place „The files a run reads" (below) gives it.
- **Nothing typed, or only a flag with its file or `auto`** (the project's only surface: a site
  still to be made, one this command has just set up, or any site under `--spec`) — the homepage
  (`<surface>/<defaults.indexPage>`), the run saying so in one line.
- **No surface named, a note** — a note that asks for the whole site is `<surface>`
  alone, above, what it says beyond that being the run's note (`skills/improve/SKILL.md` → „A
  sync, or a design run"); any other note that names a page („the pricing page") runs on
  that page, its file under `surfaces.<s>.pagesDir`; no page named, only a problem („the
  price card's text is too small") → find the page from `surfaces.<s>.pagesDir` and the
  site's navigation, and say which you chose; a note that judges the look („dull",
  „loud", „busy") or names no part of any page runs on the homepage
  (`defaults.indexPage`), where a round's directions are drawn, and the run says so.

Under `--verify` the scope is the spec's (`skills/improve/SKILL.md` → „Arguments"), the
scope compared being `<surface>[/<page>]` alone; the note and the rest are the spec's.

## Step 0 — the three inputs

1. **Resolve the settings** from the project root:
   `design-harness config show --surface <s> --port auto` (`docs/engine/steps.md` → 0).
   Every step names settings, records and defaults by their dotted path and takes their
   values from this output; the project's other surfaces — whether it has a `ui`
   surface, and its root — are those `skills/improve/SKILL.md` → „Step 0", item 2 read,
   not read again (`docs/engine/steps.md` → 0 → „Resolve the settings once"). Settings that do not resolve stop the run with the message the
   command prints. A site without
   `PRODUCT.md` has been set up before this step (`skills/improve/SKILL.md` → „A surface not set up
   yet").
2. **Read the three inputs**: the look's line (the first line of
   `surfaces.<s>.records.identity`, `IDENTITY.md`), the page's own line (`IDENTITY.md`
   → „Pages"; read only once the look is settled and the note does not hold the owner's
   „new design language"; a whole-site run reads the homepage's, `defaults.indexPage`; a
   page with no row is `composition: exploring`), and the owner's note.
3. **Route** by „The routing table" (below), its guard first. Under `--verify` the
   route is the spec's: the spec file and the folder of pictures beside it, read first
   (`skills/improve/SKILL.md` → „Step 0", item 3), name it, and the run takes it
   whatever the three inputs say now (below, „Spec and verify modes").

Then the run follows the files of „The files a run reads", from step 0 of
`docs/engine/steps.md` on (its „The settings file is current" and „Resolve the settings
once" are `skills/improve/SKILL.md` → „Step 0", item 1, and item 1 above, not run
twice).

## Two modes

A run's route is set by three inputs, read at step 0: the look's line, the page's own
line, and the owner's note (above). The site is in one of two modes, read from the first
line of `IDENTITY.md`. Only the owner's words change it, or `/design-harness:create-site`
on the owner's pick at its language sheet (`docs/engine/create.md` → 5).

- **`look: exploring`** — the owner is still choosing the site's design language. Every
  run renders variants unless its note asks for a fix or to build on the current
  candidate: three design directions, each its own language (`docs/site/look.md` → 3a),
  on the hero and one feature section (`docs/site/look.md` → 3 → „B. The language"),
  since nothing is settled — the look route. Today's site, whatever was built and merged
  last, is the current candidate and one point of comparison — never a target, and never
  a reason to skip the directions; „good as it is" is not a verdict an exploring run
  reaches unless its note's request is already met. A candidate the owner wants to see
  in a browser is built as one candidate, on the run's branch; merging it does not
  settle anything — only the owner's answer to the settle question does
  (`docs/site/settle.md`), or, in a creation, the owner's pick at its language sheet
  (`docs/engine/create.md` → 5).

  A note that names a change on the current page (a size, a word, a picture) makes fixes
  only; a judgement of the look („dull", „loud", „busy") goes to the directions. A note
  that asks to build on the current candidate — to carry it to a page, or to rework or
  improve a page within it — keeps the candidate's language and starts at stage C in it
  (`docs/site/page.md` → 3 → „B, on a run that builds on the candidate"). One case is
  already met and is checked first, before the worktree, step 1's product-facts check
  and any capture: a note that asks for nothing beyond carrying the candidate to a page
  that already carries it whole — its body as well as its frame and head (`IDENTITY.md`
  → „Built so far") — the run says so and ends.
- **`look: settled <date>`** — written only when the owner answers „Settle on this look"
  to the settle question the run asks at its end (`docs/site/settle.md`) after a site
  design session that built a candidate — or, in a creation, picks the look at its language
  sheet, which the creation settles once the homepage is built (`docs/engine/create.md` →
  5) — or says so in so many words, with the owner's
  words beside it; the other answer, „Keep exploring — keep it as a candidate", keeps
  the work on the run's branch as the current candidate and leaves the line
  `exploring`. Approving pictures, picking a variant to see, or merging the branch never
  writes it. **What settles is the look, not the page.** From then on the identity's
  fixed core (`IDENTITY.md` → „Fixed and open") binds every page, and a run renders no
  new design language until the owner says „new design language" (below, „The owner's
  „new design language"") or has a creation replace the site (`docs/engine/create.md` → 2b). So a run on a page whose own mode is exploring (below, „A
  page's own mode") with no note, or whose note is about the page as a whole — its
  layout, composition, structure or content, its sameness from section to section, or
  how it stands beside the craft bar — is a **page rework in the settled look**: the
  argument as text (`docs/site/page.md` → 3 → „A. The argument, as text"), then three
  compositions of the page dealt by the deal and shown as comps in the fixed
  core, and the one the owner picks drawn from a blank start beside today's page
  (`docs/site/page.md` → 3 → „C"); the owner builds it or keeps today's. A run whose
  note names a part of the page — a picture, a section, a line, or a kind of picture
  across the page („the pictures", „the designed pieces", „the photographs"), even where
  it compares them with the craft bar — does what the note asks within the look and
  today's argument (a kind of picture: `docs/site/maintain.md` → 2b, item 6). Carrying
  the settled look to a page that does not have it yet is the right move. What stays
  open above the fixed core is `docs/site/core.md` → 3 → „The identity's open layer".

**A page's own mode.** Once the look is settled, each page has a line of its own in
`IDENTITY.md` → „Pages" for what stands above the fixed core, read at step 0 for the
page the run is on (a whole-site run reads the homepage's); a page with no row is
`composition: exploring`. Only the owner's words change it, or `/design-harness:create-site`
once the owner says its work is done (`docs/engine/create.md` → „The end"). While the look is
exploring, the page lines are not read: every page follows the look's mode.

- **`composition: exploring`** — the owner is still choosing the page: a run with no
  note, or a note about the page as a whole, is a page rework (above).
- **`composition: settled <date>`** — the owner is happy with the page. A run with no
  note, or a note about the page as a whole, improves it within today's composition and
  argument: fixes, the copy path's changed lines, pictures, and the sections Assessment
  A marks to recompose, drawn at C as in a run whose note names a part
  (`docs/site/maintain.md` → 3 → „C"). A note that asks for a new composition for the
  page in so many words — „new composition", „rework this page", the owner approving a
  report's proposal for a new composition, or the owner picking, at a whole-site run's
  structure stop, a structure that changes what the page carries
  (`docs/site/whole-site.md` → „Where a site run stops" → „The site's structure") —
  makes the page a page rework: in this run, or for a page other than the homepage after
  a structure pick, in its queued run (`docs/site/whole-site.md` → „The structure
  pass").
- **Settling a page.** A session that ran a page rework on a page whose line reads
  exploring — one that built the picked composition, or one that ended on „Keep today's
  page" at the compositions stop or the first-screens stop, whose settle question then
  asks whether to settle today's composition — ends with the page's settle question
  (`docs/site/settle.md`), and the owner may also settle a page in so many words; a
  creation settles every page it built once the owner says the work is done
  (`docs/engine/create.md` → „The end"). „Keep
  exploring this page" leaves the line as it is, and merging the run's branch alone
  settles nothing. Pages that share one body template (one page file or body layout
  rendering several URLs) share one line and settle together; pages that share only the
  frame's layout keep a line each.

What each route adds to this section is in its route doc, under the same heading.

### On a whole-site run

- **The mode decides** („Two modes", above). While the look is exploring, a whole-site
  run with no note, a judgement of the look, or a note about the site as a whole takes
  the look route: three design
  directions on the homepage's hero and one feature section, each its own language
  (`docs/site/look.md` → 3a), the current candidate — on the homepage or on every page —
  one point of comparison, never the target; the structure pass runs before them unless
  the note judges the look alone (`docs/site/whole-site.md` → „The structure pass"), and the language picked on the homepage is carried to every page's
  frame and head (`docs/site/look.md` → „Two modes"). Once the look is settled, a
  whole-site run with no note, or a note about the site as a whole, keeps its fixed core
  and, while the homepage's own mode is exploring (`IDENTITY.md` → „Pages"), reworks the
  homepage as a page rework („Two modes", above): the arguments as text, then three
  compositions of the homepage dealt by the deal and shown as comps, the one
  the owner picks drawn blank in the fixed core (`docs/site/page.md` → 3 → „C"), and
  every other page goes to the page queue by its own mode (`docs/site/whole-site.md` → 4
  → „The page queue"). With the homepage settled, the run improves the sample within
  today's compositions; a page-level finding is a proposal for a new composition on a
  settled page and a queue entry on an exploring one („A page's own mode", above). A note
  that names a part of the site is done as „Two modes" above says, within the look.
- **The owner's structure pick** (`docs/site/whole-site.md` → „The structure pass").
  Where the pick changes what the homepage carries, the homepage is reworked in this run
  as a page rework („Two modes", above), whatever its own mode, since the pick is the
  owner's word for it. **„Keep today's page" then keeps today's structure too.** At the
  homepage's compositions stop or its first-screens stop, „Keep today's page" keeps
  today's structure — the whole pick — the question's text saying so
  (`docs/site/page.md` → „Where a site run stops"), and the run goes on as if „Keep
  today's structure" had been picked: the homepage keeps today's lines as well, since
  the new ones were written for the other structure; its sections Assessment A marked to
  recompose go to the report's queue, as for any page the owner keeps at those stops
  (`docs/site/core.md` → 3 → „Assessment A"), no further first screens are drawn for
  them, and its page-local fixes are reported open (`docs/site/core.md` → „Where a site
  run stops" → „The first screens"); and the other sampled pages are improved within
  today's compositions after all, none going to the page queue for the pick, their
  marked pictures getting their picture agents then, page by page after the homepage's
  (`docs/site/whole-site.md` → 2b, item 6), asked at the redrawn-pictures stop with it. On the look
  route the same holds for „Keep today's page" at its first-screens stop, and for
  today's language and today's argument both kept at the language sheet: nothing of the
  pick is built, and the run ends as `docs/site/look.md` → „Where a site run stops"
  says. This is the one statement of what a keep keeps after a structure pick. What a
  pick that stands does to the other sampled pages: `docs/site/whole-site.md` → 4 → „The
  page queue".

## The owner's „new design language"

A note that holds those words on a settled look sets the look back to exploring: the
run reads the look as `exploring` from step 0 on, takes the look route, and writes the
line back to `look: exploring`, with the owner's words under it in place of the settled
line and its words, in the run's tree at step 5 together with the build — the spec names
the line among the records the build's commit takes, and the implementer writes it; a
run that ends building nothing has one background agent write that line and commit it
alone on the run's branch before it ends. The page lines stay as they are and are not read
while the look is exploring. Today's settled look is then the current candidate the
directions stand beside, and „Keep today's language" keeps it: kept with today's
argument, no section is drawn, and the line is committed with the changed lines and
picked pictures that run builds, or alone where it builds nothing (`docs/site/look.md` →
„Where a site run stops"); kept with another argument, the run goes on to C in it and
the line is committed with that build (`docs/site/look.md` → 3 → „B. The language").
Either way no new candidate is built, and the run asks nothing about settling (below,
„The end of a run").

**A creation that replaces the site** (`docs/engine/create.md` → 2b) has written the line back
itself before its runs start, and recorded no candidate: there is no language to keep.

## Spec and verify modes

`--spec <file>` and `--verify <spec file>` run as `docs/engine/steps.md` → „Spec and
verify modes" says, on the route the routing table gives — but for the look route:
exploring the look builds its candidate in the run and has no spec mode, so a run the
table sends there says so in one line and ends. What the site adds:

- **`--spec`** asks every stop of `docs/site/core.md` → „Where a site run stops" that it
  reaches before step 5 — the site's structure, the arguments, the compositions, the first screens where `docs/site/core.md` asks them, the redrawn
  pictures, a fix a binding rule blocks — and a new set of
  photographs at step 5, before the spec is written. The spec's head also names the
  route, and its target picture is the picked first screens, the pictures picked at the
  redrawn-pictures stop, and a photograph or a painting picked at „A new set of
  photographs" for a section whose first screen the run does not draw, each with its
  mock file (a photograph's: the scratchpad mock of its section it was judged in, and
  its scratch style where it was made in one), comp and any generated render copied
  beside it (`docs/site/core.md` → 5 → „The spec"), and an interactive element that stays
  with its mock's folder, its `states.json` and its check's pictures
  (`docs/site/interactive.md`, run before the spec is written, as on any run), and a video section
  with each of its cuts' WebM, MP4, poster, frame sheet and frames, and the footage tool's JSON,
  every file the tool wrote whose name starts with its `<outBase>`, its frames folders whole, and for an app reel its
  script and its `reel.*.mp4`, `reel.*.frames.jpg` and `reel.json` (`docs/site/pictures.md` →
  „Video sections", „App reels"), since the scratchpad is not kept for the build and the check of it; a render is prepared by the
  build, not by this run. The copy-fit pass (`docs/site/core.md` → 3 → „The copy-fit
  pass") puts lines into the page and takes them out again, so a run that reaches it
  enters a worktree for it (save where `docs/engine/steps.md` → 1 says it enters none). The records a site run commits before step 5 — the copy
  examples, a sheet filed in the calibration gallery —, the gallery's records of a
  built composition (`docs/site/page.md` → 7) and what the run found the product facts to
  lack, with a drafted frustration the owner corrected or struck
  (`docs/site/page.md` → 5; one this session's setup listed is committed at once instead), go into the spec's „Records the build
  writes" instead.
- **`--verify`** runs the site's step 6 (`docs/site/core.md` → 6) as written against
  the spec's picked screens and pictures — the lettering read again, the craft-bar
  places beside those at the pick, the sections read whole — every miss joining the
  fix list. It files nothing in the gallery.
- **Neither asks the settle question** (`docs/site/settle.md`): nothing was built in the
  run. A spec for a page rework names `/design-harness:improve <s> settle <page>`, for
  the owner to run once the build is merged.

## The routing table

Read at step 0. A whole-site run is routed by the homepage's line, „the site as a whole"
standing for „the page as a whole" and „a part of the site" for „a part of the page". A
note that asks only for something to use on the page („make it more interactive", „let people
press the rows") names a part of the page, or while the look is exploring a change on the current
page, whether or not it names a section: it is never about the page as a whole, and on a
whole-site run that names no page it means the homepage (`docs/site/interactive.md` → „When it
runs"). A
note on a whole-site run that judges a page as a whole — the homepage or another — is a
note about the site as a whole; „a part of the site" is a picture, a section, a line or a
kind of picture, never a page. The last column names the dry runs (`docs/maintaining.md` → „Changing the procedure") that
walk each row. A note that asks for a new composition in so many words takes that row:
it is never „about the page as a whole".

| Look | The page's line | The note | Route | Dry runs |
|---|---|---|---|---|
| exploring | not read | asks to build on the current candidate: carry it to a page, or rework or improve a page within it | page (`docs/site/page.md`), from stage C in the candidate's language; a note already met ends the run here, before the worktree | S2, S7 |
| exploring | not read | names a change on the current page (a size, a word, a picture) | maintain: fixes only | S20 |
| exploring | not read | none, or a judgement of the look („dull", „loud", „busy"), on one page | look: three directions (`docs/site/page.md`, `docs/site/look.md`) | S1, S3, S4, S6 |
| exploring | not read | none, a judgement of the look, or a note about the site as a whole, on a whole-site run | look: three directions on the homepage; the structure pass runs unless the note judges the look alone (`docs/site/whole-site.md` → „The structure pass") | S18 |
| settled | exploring | none, or about the page as a whole | page: a page rework | S10, S11, S12, S16 |
| settled | settled | none, or about the page as a whole | maintain: within today's composition and argument | S13, S19 (to the structure stop) |
| settled | either | names a part of the page: a picture, a section, a line, a kind of picture | maintain | S5, S8, S9, S15, S17, S21, S23 |
| settled | either | asks for a new composition in so many words, or the owner's structure pick changes what the page carries | page: a page rework | S14, S19 (from the structure stop) |
| settled | either | the owner's „new design language" | look: the look's line goes back to `exploring` (above, „The owner's „new design language""), three directions as the look rows above | X3 |

**The guard**, checked before the rows: **exploring, building on the candidate.** A run
whose look is `exploring` and whose note asks to build on the current candidate starts
at stage C in the candidate's language (`docs/site/page.md` → 3 → „B, on a run that
builds on the candidate"; „A. The argument, as text" first where the note asks for new
content). The „already met" exit („Two modes" → `look: exploring`) is checked first:
where it holds, the run says so and ends.

## The files a run reads

In this order, each adding to the steps of the files before it under the same step
numbers; a later site doc adds a case or a step and replaces no sentence of an earlier
site doc (any of them may replace a sentence of the shared steps, as above).

1. **`skills/improve/SKILL.md` and this doc**, at step 0, and **`docs/engine/steps.md`**,
   the steps they add to.
2. **`docs/site/core.md`** — what every site run does, under the shared step numbers.
3. **The route's docs**, by the routing table: on the page route `docs/site/page.md`; on
   the maintain route `docs/site/maintain.md`; on the look route `docs/site/page.md` —
   the hooks, the several arguments, stage A, stage C, the build and the report a
   direction run shares with a page rework — then `docs/site/look.md` — the language:
   stage B, section 3a, the language sheet. A whole-site run whose structure pass runs
   (`docs/site/whole-site.md` → „The structure pass": every whole-site run whose note is
   neither about the look alone nor a change inside one part of the site) also reads
   `docs/site/page.md` from step 0, after the route doc its homepage's line gives, since
   its structure stop may make the homepage a page rework (above, „The owner's structure
   pick"); so the hooks and Assessment A's judgement of today's page are at hand at the
   diagnosis. Such a run follows `docs/site/page.md` for the homepage from the structure
   stop where the pick changes what the homepage carries, and its homepage's route
   otherwise.
4. **`docs/site/whole-site.md`**, on a whole-site run.
5. **The surface's „Design-run instructions"** (`PRODUCT.md` →
   „Design-run instructions", `surfaces.<s>.records.product`), read at step 0 and held
   through the run: a bullet outside a step heading binds the whole run, a rule under a
   `###` heading naming a step (`### 3 — Diagnose` …) is part of that step and is read
   with it, by whoever reads the step, and a file the section names is read where it
   says (`docs/engine/steps.md` → 0). A `PRODUCT.md` without the section adds nothing.

**Read in one message.** Once step 0 has the route, and the run is not one that ends there (a request
already met, above, „Two modes"; a `--spec` run on the look route, „Spec and verify modes"),
the docs of items 1 to 4 not read yet are loaded together:
`design-harness docs reads engine/steps site/core <every doc item 3 gives this run, as site/page,
site/look or site/maintain> <site/whole-site, on a whole-site run>` prints the `Read` calls that
load them whole, all made in one message. They are followed in the order above.

The docs `docs/site/core.md` hands to its agents — `docs/site/records.md`,
`docs/site/pictures.md`, `docs/site/interactive.md`, `docs/site/verification.md`, and
`docs/site/app-pictures.md` only where the project has a `ui` surface — are read where it names them.

## Where a site run stops

Every stop is asked as `docs/site/core.md` → „Where a site run stops" says, and only at
the stops it lists, each with the doc that holds it; the run stops nowhere else. Which
of them a route reaches, and in what order, is its route doc's „Where a site run stops"
(`docs/site/page.md`, `docs/site/look.md`, `docs/site/maintain.md`, and
`docs/site/whole-site.md` on a whole-site run). A run on the look route can reach the site's structure (a whole-site run whose
structure pass runs), a fix a binding rule blocks, the arguments, as text, the language
sheet (`docs/site/look.md`), the first screens, the redrawn pictures, a new set of
photographs, the stop after the build, the learnings (`docs/engine/steps.md` → 8, asked
by `/design-harness:lessons`) and the settle question.

## The end of a run

Two kinds of run end with the settle question, asked by the run itself at its end, as
`docs/site/settle.md` → „Who asks it, and when" says — never under `auto`, where it is a
decision-stop item:

- a run on the look route that built a new candidate — a language the owner picked on
  its two screens. One that kept today's language at the language sheet, or today's
  page at the first screens (`docs/site/look.md` → „Where a site run stops"), built no
  new candidate and asks nothing about settling;
- a run that ran a page rework on a page whose line reads exploring at the run's end — a
  settled page made a page rework included, its line written back at step 5
  (`docs/site/page.md` → „Two modes") — and built the picked composition, or ended on
  „Keep today's page" at the compositions stop or the first-screens stop.

Every other run — fixes, a picture, a section, a build on the current candidate, a page
kept settled — asks nothing about settling. Nor does a run that is a part of a creation:
the creation settles the look and the pages itself (`docs/engine/create.md` → 5 and „The end").

A `--spec` or `--verify` run asks no settle question (above, „Spec and verify modes"): it
ends as `docs/engine/steps.md` → 7 → „Under `--spec` and `--verify`" says.

Every run that built ends as `docs/engine/steps.md` → 7 says: its work committed on the
worktree's branch (step 1 entered the worktree), the report naming that branch beside the
preview link — the dev server's URL, `surfaces.<s>.url`, serving the result — and the
branch merged into the owner's before the report is shown (`docs/engine/steps.md` → 7 → „The
merge"). Under `auto` the report goes to the caller with the branch and its commits, never
merged, and no preview link
(`docs/engine/steps.md` → „Unattended runs (`auto`)"). The report's last lines are the
lessons line and, where the run asks it, the settle line (`docs/engine/steps.md` → 7 →
„The lessons line"). The learnings are step 8's (`docs/engine/steps.md` → 8): the run
starts `/design-harness:lessons <s>`, which files the session's lessons, when the owner
says the work is done, before the settle question where the run asks it — or, on a run
that ends building nothing and asks nothing at its end, at once, before it ends and
before any offer to remove its worktree. A run that ends with one line at step 0 or at
step 1's first check, a note already met among them, starts none (`docs/engine/steps.md`
→ 7 → „The lessons line"). A run that is a part of a creation prints no
lessons line and starts no lessons: the creation does, once (`docs/engine/create.md` →
„A part's start and end").
