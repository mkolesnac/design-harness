# The product-UI procedure — a new screen

Read by a product-UI run on a screen the surface does not have yet (`docs/ui/run.md` →
„The scope"), after `docs/engine/steps.md` and `docs/ui/core.md`, which it builds on. It
replaces the passages it names; the rest of those files applies.

## A new screen

The owner describes a screen the product lacks — what it is for, who uses it, what it
shows and lets them do — and the run designs it and builds it. Nothing of it can be
captured, read or scored before the build, so the run judges what the screen will stand
among instead: the screens it is reached from, the screens of its kind, and the screens
that already show its data. It draws the directions in the surface's own look and builds
the one picked as a new route with its entries. It is the engine's rework of a surface
that „is new" (`docs/engine/steps.md` → 3 → „Decide what the change needs"), always built
through the structural route.

**What starts one** (`docs/ui/run.md` → „The scope"): a route no screen of the surface
serves, given with a note, the note being the brief; or, with no surface named, a note
that asks for a screen the surface does not have, the run proposing its route. A new
overlay or tab on a screen that exists (a modal, a drawer) is not a new screen: it is a
screen run on its host screen, which adds it.

**The look is the surface's.** The screen is a surface inside an established world
(`skills/impeccable/reference/new-work.md` → 3 → „Create a whole surface inside an
established world"). It takes the surface's colours, type and components, and the frame
the screens of its kind share: the navigation, the screen's title and its primary action,
the order of filters and content. Until the build, that frame is read from how those
screens are built (step 2's captures, the frame Assessment A returns at 3); at step 5 the
implementer also reads it from the implementation skill, where „Design-run instructions"
give it one. A new screen changes none of these beyond adding its own entries (0 → „The
brief", where it is reached from): any other change it seems to need there is a
surface-wide change, printed as a proposal for a whole-surface run (`docs/ui/core.md` → 4
→ „A surface-wide change found on a screen run").

## 0 — Scope and the user's notes

- **The route.** A route the arguments give that no screen serves — none in
  `surfaces.<s>.pagesDir` or the surface's router — is the new screen's. The run says so
  in one line, naming the surface's routes beside it (the closest few where there are
  many), so a mistyped route is caught before anything is built: a message, not a
  question. With no surface named, the route is the run's proposal, named as the
  surface's other routes are (its route files, its router's paths), and said in the same
  line. Under `--verify`, the spec's head names the scope a new screen, and the route the
  build added is its screen.
- **No brief, no screen.** A route no screen serves, given with no note, ends the run at
  step 0 with one line: no screen serves it, and the command that designs one —
  `/design-harness:improve <surface>/<route> <what the screen is for, who uses it, what
  it shows>`. This line takes the place of „The route"'s.
- **The brief.** The note is written down as the engine's notes are
  (`docs/engine/steps.md` → 0 → „The user's notes"), as numbered items, each with how
  the run reads it: the screen's one thing; the role it serves (the one the brief names,
  else the first user `PRODUCT.md` → Users names); its route; where it is reached from
  (the brief's words, else the run's proposal: the navigation of the area the role works
  in, for a screen of its own the role comes back to; the screen the job starts from,
  for a step of a job begun there); then each thing the screen shows or lets the user
  do. A document the note names (a written brief, a ticket) is read now, its items
  written down the same way. Unlike a note, the brief is the scope: the inventory agent
  and the directions lead get it whole, the lead with each blocked item as the owner
  answered it (3 → „An item a binding rule rules out": the narrower item in its place,
  or the item left out); Assessment A gets of it only the screen's one
  thing, in the run's reading of it and not the brief's words, and its role; beside them,
  the screens it will stand among and 2b's table without its items (3).
- **A role of a second area.** Where the role works in a second area the surface's
  records name (`docs/ui/second-area.md` → „A second area"), the screen is that area's:
  its route under the area's start route, its entry in the area's navigation, its
  captures signed in as the account that holds the role (`docs/ui/second-area.md` → 2 →
  „The account holds the area's role").

## 2 — Capture

- **The inventory first.** 2b (below) runs before the capture list is written, from the
  code alone, since the screens to capture are the ones it finds. This replaces, for a
  new screen, the first sentence of `docs/engine/steps.md` → „Who does what" → „What runs
  together" and its second up to the semicolon, the „Starts when" of the agent table's
  Capture row up to „again after the build", 2b's „started together with the first
  capture batch" and its „sends the capture agent the second batch", and step 2's „When
  the inventory comes back, send the agent (`SendMessage`) the second list": the
  inventory agent starts alone, and the capture agent once it has returned, with the
  state list the orchestrator writes from the inventory's lists.
- **The screens around it, in place of the screen** (this replaces the states of the
  scope's screen in `docs/ui/core.md` → 2 and `docs/engine/steps.md` → 2): each screen
  the new one is reached from, in its everyday state, the navigation on it — where the
  entry is in a navigation every screen of the area draws, the nearest screens of its kind
  (below) stand for those screens, the navigation captured on them; the nearest
  screens of its kind — two at most, where the surface has them: a list beside a new
  list, a record's page beside a new record's page — in their everyday and zero states,
  at the judging and the phone viewport; and each screen 2b found already showing or
  editing the brief's data, in the state that shows it. The accounts are
  `docs/ui/core.md` → 2 → „Where and as whom"'s; with no Assessment B before step 6, a
  capture as another account is taken, in place of „after Assessment B has returned",
  once the capture agent's states on the run's first account are back,
  and the run signs in again as the account it started with before Assessment A starts.
- **Steps 2c and 2d are 2b's here:** the screen embeds nothing yet, and its siblings are
  the screens of its kind, captured as „The screens around it" says.

## 2b — Inventory the neighbours

This replaces `docs/ui/core.md` → 2b, since there is no screen whose fields to
inventory.

- **Each brief item traced to the code**, as a table: the item · where the surface
  stores or computes what it needs (the record, the column, the query) or „none" · the
  screens that already show it or edit it. An item whose data the surface does not store
  is **data the surface lacks**: no direction draws it, and the build never fakes it (3,
  5).
- **Where the job is already done.** Where one screen already shows or edits the data
  of the brief's one thing (2b's table: that item's screens), one direction takes the job
  onto that screen (3), whatever the brief's other items ask; where two do, the one that
  shows more of it. Where screens already do all of it, the run says which, and where on
  each, and ends at step 4 as on „good as it is" (`docs/engine/steps.md` → 4): saying
  what already answers a note, and where to see it, is an answer
  (`docs/engine/steps.md` → 0). A brief that asks in so many words for a
  screen of its own goes on, the existing screen being one of the directions.
- **One record, one place.** An item that edits what another screen edits is set beside
  that screen's edit, the orchestrator naming the rule that keeps it there where the
  surface's records state one (3 → „An item a binding rule rules out").

## 3 — Diagnose

- **Assessment A judges where the screen will stand**, in place of its return on the
  scope's screen (`docs/engine/steps.md` → 3; `docs/engine/assessments.md` → „Assessment
  A — design review": no heuristic table and no score): from the screen's one thing and its role (0 → „The brief"), the
  captures and 2b's table without its items — the data each
  needs and the screens that already show or edit it, never the brief's words (0 → „The
  brief") — it returns the frame the screens of its kind share, which the new screen
  keeps; where its entries fit, in the navigation
  and on the screens it is reached from, with the labels beside them; for each screen
  that receives an entry, its labels as rendered, one list each, as `docs/ui/core.md` →
  3 → „Assessment A's reading" returns them for step 4's `--labels` reading; and the findings
  on those screens that bear on the new one. It scores nothing, and none of its findings
  is built: each goes to the report with the command that would fix it.
- **Assessment B, the before score, the copy reader and the path reader do not run
  here**: there is no screen to detect, score, read or find, and nothing is persisted with `critique-storage`
  (this replaces the Detector row of `docs/engine/steps.md` → „Who does what" and that
  file's 3 → „Assessment B starts right after step 1", and, for step 3, the copy reader's
  and the path reader's rows and „The design review starts with the copy reader beside it" of
  `docs/ui/core.md` → „Who does what", and core's 3 → „The copy reader" and „The path
  reader").
  Assessment B and the score run first at step 6; the new screen's lines, its entry's
  label among them, are read at step 4 (`docs/ui/core.md` → 4 → „New lines are read
  before they are printed"), the question file written then as `docs/ui/core.md` → 3 →
  „The copy reader" writes it.
- **An item a binding rule rules out** is asked as the engine's blocked finding is
  (`docs/engine/steps.md` → 3 → „A P1 or P2 finding whose recommended fix a binding rule
  blocks"), among its three questions, right after Assessment A returns and before
  anything is drawn, its short print opening „A new screen: no before score" (4): the
  item, the rule by name, and the narrower item the rule allows. In the fixture's app, a
  brief that asks to change a client's rate from the new screen meets „One record, one
  place", and the narrower item is a link to the client's page, where the rate is
  changed. This replaces, for an item of the brief, the engine's sentence that a finding
  inside a directions render asks none: a direction cannot answer whether the owner
  allows it.
- **The change is a rework** (`docs/engine/steps.md` → 3 → „Decide what the change
  needs"), rendered as below and built through the structural route (5).
- **The directions** are `docs/ui/core.md` → 3 → „Rework"'s, with these changes:
  - **The roll is the surface scope's.** The lead runs new-work's sections 1 and 3, with
    `design-harness impeccable concept-seed --scope surface --mode <mode>`, and not
    „Commit the world": the colours, faces and components are `DESIGN.md`'s and the token
    source's, as the lead finds it by new-work's section 1 (a file „Design-run
    instructions" name for the token source binds step 5, not this step), and every mock
    is drawn from them and anchored on step 2's captures of the screens of its kind. A
    card names the surface's look once and spends its words on the composition: which
    data leads, how it is drawn, the density, the mechanics, where it moves. The
    directions the bullets below require — one built as the nearest screen of its kind is (the card names
    which), one onto an existing screen where 2b found one — are among the two or three
    rendered, each in place of a dealt structure, the dealt lead kept, its card saying
    which structure it replaced; where the bullets below require two, three are
    rendered.
  - **One direction is built as the nearest screen of its kind is**, its anatomy and
    patterns holding the brief's data, in place of „the current surface, evolved",
    which a new screen does not have. It is left out where the surface has no screen of
    the kind.
  - **Every direction keeps the frame** of the screens of its kind („The look is the
    surface's", above), in place of core's bullet „The other directions are structurally
    different" whole: no set is redone for keeping the frame, and the surface's look and
    that frame bind every direction beside the audience truths, honesty rules and
    standing decisions it names. The directions differ in the body and in the
    mechanics.
  - **Where 2b found a screen already holding the brief's one thing,** one direction
    takes the job onto that screen, set beside its capture (`docs/ui/core.md` → 3 → „What
    a direction is set beside").
  - **Data the surface lacks** is drawn by no direction; each card names it as left
    out.
  - **What every direction but the one onto an existing screen is set beside** in the
    comparison sheet is step 2's capture of the screen the card of the direction built
    as the nearest screen names, in place of the current surface, or nothing where the
    surface has none. These captures are the sheet's last columns, each named by the screen it
    shows („Today's invoice list") and never „Today"; its `--about` says it is there to compare
    with, not to pick.

## 4 — Print the recommendation

- **In place of the before score:** „A new screen: no before score". Then the brief,
  each item with how the recommended direction answers it or why it is left out (data
  the surface lacks, a rule, the owner's answer); the route and each entry the build
  adds, with its label; the data the surface lacks, each with what the surface would
  have to store; and the findings on the screens around it, each with its command.
- **The direction question** offers no „Fixes only — keep the current layout": there is
  no layout to keep. „Verdict only — build nothing" stays.

## 5 — Build

- **Always the structural route** (Route B, `docs/engine/steps.md` → 5 → „Then route").
  The brief in shape's Phase 3 format carries the owner's items, each under its heading.
  The plan's first phase adds the route — its file under `surfaces.<s>.pagesDir`, the
  path written out — and its entries, in every file that draws the navigation or the
  screen they stand in, each path written out; the next phases build the body.
- **Where the picked direction takes the job onto an existing screen** (3 → „Where 2b
  found a screen already holding the brief's one thing"), no route is added: the plan's
  first phase changes that screen's file, the path written out, and its entries where the
  job needs one. Where it is the recommendation, step 4 prints that screen in place of
  the route; where the owner picks it instead, the spec and the report name it in place
  of the route step 4 printed. Step 6 captures that screen's states from step 2's list,
  before beside after, and checks the brief's items on it; step 7's score line reads
  „<the screen's route>, the new job added → <n>/40 <band>".
- **Data the surface lacks is never faked:** no invented column, sample figure or
  placeholder. The screen is built without it, and whether the product starts storing
  it is a decision only the owner can make, left out and listed (`docs/engine/steps.md`
  → 5).
- **The spec names the new screen's states** — its everyday state, its zero state, each
  overlay and tab it opens, each with its account and how it is reached — as the state
  list step 6 captures (under `--spec`, beside step 2's list in „What verification
  needs"). Under `--spec` its head names the scope a new screen, and „What verification
  needs" holds no before score, and the path reader's one task (6) with the
  place it is done and the way there.
- **`DESIGN.md`** gains only the description of a component the screen adds that the
  surface did not have, as „Named deviations" says: an ordinary extension does not
  rewrite it (`skills/impeccable/reference/new-work.md` → 5).

## 6 — Verify

- **Item 1:** the capture agent takes the new screen's states from the spec's list, and
  takes again the states step 2 took of the screens around it (the nearest screens of its
  kind standing, as there, for every screen that draws the navigation); the sheets set
  each state beside the picked direction's mock of it — a state the mocks do not draw
  (the zero state, an overlay) beside step 2's capture of the nearest screen of its kind
  in that state, or alone where the surface has none — and each of those screens before
  beside after.
- **Item 2:** both assessments run for the first time on the new screen, Assessment A
  with its whole return (`docs/engine/assessments.md`) and the score, and with the nearest screen of its
  kind beside the build in place of the before: is it a screen of this surface, and is
  it the direction picked? The before findings checked one by one are the brief's items:
  the fresh agent gets each item's words and the after captures, and says of each
  whether the screen answers it, with the picture that shows it. An item the build was
  to answer and does not is a miss. The score is recorded as
  `docs/engine/assessments.md` → „The score" → „Its record" says.
- **The path reader** (`docs/ui/core.md` → 3) walks here for the first time, since before
  the build there was nothing to find: one task, the brief's one thing in the user's
  everyday words, with the amount the usage figures give it (`docs/ui/core.md` → 3 →
  „Usage figures"), starting where a signed-in user lands, and finished in the „after"
  throwaway account where „Design-run instructions" name one (`docs/ui/core.md` → 3 →
  „Finishing a task"). A finding on the way to the screen, or on it, is a miss: its entry
  and the screen are the run's.
- **The screen readers** compare what the screen is for with the brief's one thing
  (`docs/ui/core.md` → 6 → „A blind screen reader per state").

## 7 — Report

- **The score** on one line as „A new screen → 31/40 Good", in place of before → after.
- **The route and each entry added**; each brief item, where on the screen it is
  answered or why it is left out; the data the surface lacks, as questions for the
  owner; and the findings on the screens around it, each with
  `/design-harness:improve <surface>/<route> <the finding>`.
