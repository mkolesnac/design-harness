# The product-UI procedure — the whole surface

Read by a product-UI run on the whole surface — its argument naming the surface alone
(`<surface>`), or a note naming a second area — on its main area or on a second area (`docs/ui/run.md` → „The scope"; a second area reads
`docs/ui/second-area.md` after this file), after `docs/engine/steps.md` and `docs/ui/core.md`. It holds what a run on the
whole surface changes in a run on one screen: the sample and its captures, the judgement
of the sample as one picture, the directions on three screens, the two verdict tiers and
the screen queue. It replaces the passages it names; the rest of both files applies.

## The whole surface (`<surface>` alone)

Not a crawl. Running the screen procedure on every route would yield dozens of shallow
verdicts, and on a monotonous product each would prescribe „add colour" in its own
vocabulary — livelier and less consistent. A whole-surface run sets the vocabulary once;
the screen runs it queues then spend within it. The judging context is the surface's
`PRODUCT.md`, with its `DESIGN.md` — named by the context (`design-harness context`) and read by path — as
the incumbent design.

## 2 — Capture

- **A sample instead of a screen** — one screen of each kind the surface has: the home
  screen (where a signed-in user lands), one list of records, one record's detail (a
  page, a drawer or a viewer), one step of a flow, one modal, and the screen where the
  account's people or settings are managed — plus the navigation (a sidebar, a top bar,
  a switcher) as it appears on any of them. „Design-run instructions" may name the
  sample's screens under step 2; else the run picks them from the surface's router and
  navigation (in the fixture's app: the invoice list, a client's page, the new-invoice
  flow's first step, the rate modal, the settings). On a surface whose „Design-run
  instructions" name a second area (`docs/ui/second-area.md`), a run on the main area
  samples only the main area's screens, none that lies under a second area's start
  route or that only its own navigation reaches, and its screen queue holds none of
  them either.
  However the sample was chosen, the run prints it, and which kind each screen stands
  for, before capturing. Each
  is captured at the judging viewport only (this replaces `docs/engine/steps.md` → 2 →
  „Viewports" for the sample: no phone or wide capture) in one state: its zero state where that is not
  trivial (`docs/ui/core.md` → 2 → „Prefer the zero state"), else its everyday state —
  not both (a screen a rework's directions are drawn on aside: 3).
- **The sample with the logo covered.** For Assessment A's first question (3), each
  sampled route's first screen is captured once more at the judging viewport with the
  product's mark hidden, in a folder of its own, on the account and in the window its
  sample capture was taken in (`docs/ui/core.md` → 2 → „Where and as whom"):
  `design-harness mock-shots <scratchpad>/logo-covered --surface <s> --base <dev server
  URL> --pages <the sampled routes> --viewports <the judging viewport> --css "<the
  mark's selector>{visibility:hidden!important}"` (the selector read from the
  navigation's code). A sampled overlay is not taken again.
- **Steps 2b–2d are skipped** — no screen's content is being judged. So are the
  screen-level methods (`docs/engine/methods.md`): each sampled screen is captured in the one
  state named here, not checked against the state catalogue, and the flow's step is captured as a
  state, not walked, and gets no cognitive walkthrough, and Assessment A returns no
  change of state a press makes without showing it (`docs/ui/core.md` → 3 →
  „Assessment A's reading"; on a second area, but on the jobs' captured steps) and, from
  the same reading, nothing on when a form's error appears or goes or where an overlay's
  focus goes, and step 6 plays none (`docs/ui/core.md` → 6 → „What a form and an overlay do
  is pressed") — all of
  these belong to the
  screen runs in the queue. What lies outside the sample — a flow's other steps, a
  screen's other tabs and states — is not judged in this run, not from its source
  either (`docs/engine/steps.md` → 2: never judge from source), the e-mails (below),
  the screens the path reader passes on its way, and the everyday state of a sampled
  screen a rework's directions are drawn on (both 3) aside: step 7 names it not
  judged, for a run of its screen.
- **The e-mails are read whole.** With no inventory agent to read them, the e-mail
  reader — a background agent started with the first capture batch — reads every e-mail
  of the surface where „The surface's e-mails" (`docs/ui/core.md`) says they are built,
  and returns one row each; Assessment A starts once its rows are back too. On a surface
  whose records name a second area, a run on one area reads the e-mails a press on its
  screens sends, and those a schedule sends whose links open its screens — on the main
  area, also those a schedule sends with no link onto the surface; an e-mail sent from
  another area's screens, or linking only into it, is left to that area's run. An
  e-mail whose text the repository does not hold
  is listed on every area's run, since nothing shows which area it serves, and named not
  judged (`docs/ui/core.md` → 7).

## 3 — Diagnose

- **Assessment A judges the sample as one picture**, besides its own return
  (`docs/engine/assessments.md`), and answers:
  - with the logo covered, would the surface's user (`PRODUCT.md` → Users) recognise a
    screen of this product?
  - a colour-moment count per sampled screen, as a small table — icon tiles, tinted
    panels, coloured fields, illustrations, area colours, badges; the primary button
    does not count, and a moment repeated on every row counts once;
  - which of the commitments `PRODUCT.md` → Brand Commitments names the surface
    expresses today, and which it does not;
  - which single surface-wide change — a token, a surface rule, a colour system, the
    shape a verdict or a status takes everywhere — gives the most lift per screen;
  - the way around the surface, by `docs/engine/methods.md` → „The way around" →
    „Labels" and „Wayfinding": does each navigation entry and tab name what the user
    finds under it (judged where what lies under it is in the sample; an entry or tab
    whose screen is not is named not judged at step 7, for a run of its screen), do the sample's screen titles, breadcrumbs and labels name one thing
    one way, and does every sampled screen say where the user is. A finding here joins
    the surface-wide tier when it changes a rule every screen follows (the navigation's
    grouping, how a screen names itself), the screen queue otherwise;
  - the e-mails, from the e-mail reader's rows: does each name the product's things as
    the sampled screens name them; does each link open a route the surface serves, and,
    where that route's screen is in the sample, does it carry what the e-mail asks for
    (a screen outside the sample is named not judged at step 7, for a run of its screen);
    is each written for its reader (`docs/ui/core.md` → 3 → „The e-mails' rows"). A
    finding that changes how a thing is named on the screens and in the e-mails alike
    joins the surface-wide tier; every other e-mail finding joins the screen queue;
  - and it names a one thing for each sampled screen, which step 6's screen readers —
    one per sampled screen, in the state it was captured in — are compared against
    (`docs/ui/core.md` → 6).
- **The path reader's tasks** (`docs/ui/core.md` → 3 → „The path reader") are the main
  things the area's users come to do at the moments that passage names, two or three of
  them, each with its amount, wherever in the surface they are done, each place found in
  the router and the navigation the sample was picked from.
  A finding that changes a rule every screen follows (the navigation's grouping, how its
  entries are named, what its search finds) joins the surface-wide tier; every other
  joins the screen queue, under the screen where the reader went wrong.
- **Assessment B** runs the detector on three to five of the sampled screens, among them
  the ones that show most of the surface's shared components (the parts its screens take
  from one folder).
- **A rework's directions are rendered on three sampled screens, not one** — the home
  screen, the list and one record's detail (a drawer where the surface has them), each
  at the judging viewport only (this replaces `docs/ui/core.md` → 3 → „Rework"'s
  capture at the phone viewport, for a whole-surface run) — because a surface-wide change that reads well on the home
  screen can still flatten a list or crowd a drawer. Where one sampled screen is two of
  these kinds (the list is where the user lands), it stands for both; where the record's
  detail the sample holds is a page though the surface also has drawers, the page stands
  for it. The directions are rendered on the sampled screens that differ, and step 4's
  print says which stands for which. Which states each such screen is drawn in, and
  which the comparison sheet shows, follow `docs/ui/core.md` → 3 → „Rework" („Three
  directions", „What a direction is set beside"), its everyday state the one the
  account the everyday state is captured on shows; where step 2 captured the screen in
  its zero state, the capture agent takes it once more in its everyday state at the
  judging viewport once the diagnosis says rework, before the directions lead starts;
  that capture counts as step 2's (in place of core's „never a fresh screenshot"), goes
  to the lead with step 2's captures, and stands in today's place; it joins the state
  list step 6 takes again (`docs/engine/steps.md` → 6, item 1), and that screen's screen
  reader, with its views in lightness and colour vision, reads the state step 2 first
  took it in, the one Assessment A named its one thing for (above, „Assessment A judges
  the sample as one picture"); with no phone screen; the sheet holds each screen's pictures together, the
  screens in the print's order. The lines core writes
  at step 4 for a state no direction drew are not written for these screens, whose
  bodies this run does not build (4). The directions differ in the
  product's organisation — the navigation model, how the screen divides into work
  areas, which data leads, the density — and, since the surface-wide tier sets the app's
  tokens, each may also propose a new palette and type for the whole app, in place of
  core's `DESIGN.md` colours and faces: still calm, with a signature move optional
  (`docs/ui/operate.md` → „Directions"; `docs/ui/core.md` → 3 → „Rework"). What
  stays is the controls' kind: every control is a standard one this audience already
  knows (as `DESIGN.md` states the surface's controls), and no direction dresses a
  screen up as some other object.

## 4 — The recommendation

- **Verdict, two tiers.** A **surface-wide tier** of token and global-rule proposals,
  each stating the measurements it must redo (a proposed colour states its measured
  ratios, `design-harness contrast`, never „looks better"), the token source (as
  step 5 will take it, named here only as what that step changes) and `DESIGN.md`
  changing together, and its blast radius; built through step 5
  (`docs/ui/core.md` → 5 → „A surface-wide change") and verified on the sample: the builder's
  detector run (`docs/engine/steps.md` → 5) takes the sampled screens as the pages the build
  changed, and the blast radius names the rest. A
  screen run never builds such a change: it reports it as a proposal for this run
  (`docs/ui/core.md` → 4). Then a **screen queue**: the screens that still need their
  own run once the surface-wide change lands, ranked, each with one line on why —
  handed to the user as `/design-harness:improve <surface>/<route>` commands, never
  fixed inside this run. An e-mail finding is queued under the screen whose press sends
  the e-mail, else under the screen its first link onto the run's area opens, else under
  the area's start route (the surface's home route, `/`, on the main area), its
  command's note naming the e-mail by its file and the
  finding in Assessment A's words; that screen's run reads the e-mail as one that its
  screen sends or that opens it (`docs/ui/core.md` → 2b). A surface-wide change to how
  a thing is named is built in the e-mails' text too, their new lines printed, built
  and read again as `docs/ui/core.md` → 4, 5 and 6 say. „Good as it is" remains
  available, with the count table stated. On the main area of a surface whose records name a second area, a
  surface-wide proposal that also changes a second area (a token both read, a rule both
  follow) is named as such, with its blast radius on that area, whose screens this run
  does not capture; `docs/ui/second-area.md` → 4 says the same of a second area's run.
- **A picked direction is built as the surface-wide tier** — its tokens, its rules, the
  navigation model it changes — its contrast measured in its own palette; its rendered
  screens go to the head of the screen queue, each entry's command carrying a note that
  says, in words from the direction's card, what the direction drew on that screen (its
  composition, which data leads, the density, where it moves), the scratchpad's mocks not outliving the
  run, the note also saying that the screen keeps the surface-wide tier this run built —
  its tokens and the rule `DESIGN.md` now states for them —, which the queued run
  answers as it answers any note (`docs/engine/steps.md` → 0); the rest of `DESIGN.md` stays
  the incumbent there, not a limit. No screen's body is built in this run. It is built
  through step 5's Route A (`docs/engine/steps.md` → 5 → „Then route"); where the
  direction's navigation model removes, merges, renames or moves screens, through Route
  B, its plan phased tokens first — a screen's route file removed with `git rm` or
  moved with `git mv`, each path written out, the brief naming the file and the
  command, which the plan gives to the phase that does it (`docs/engine/steps.md` →
  „Who does what") — and every e-mail link to a route it removes, renames or moves
  rewritten in the same build (`docs/ui/core.md` → 5). „Fixes only"
  builds the surface-wide tier in today's frame.

## 7 — Report

- **The screen queue as it stands after the build** — the picked direction's screens
  first, each command with its note, then the rest, ranked, each with its line on why;
  with no direction picked, the queue as step 4 printed it. The queue ends the report's
  body: every other line the engine's step 7 prints before the branch and the preview
  link — the one saying a sign-in was saved (`docs/engine/steps.md` → 2 → „Signing in")
  included — stands before it.
- **The second areas, not judged.** On the main area of a surface whose records name a
  second area, the report's „not judged" list names each second area, with
  `/design-harness:improve <surface> <the area's name>`, and with the surface-wide
  changes this run built that reach it (under `--spec`, the ones its spec names).
