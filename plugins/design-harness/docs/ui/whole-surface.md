# The product-UI procedure — the whole surface

Read by a product-UI run on the whole app, or on one area of it (`docs/ui/run.md` → „The
scope"; a second area reads `docs/ui/second-area.md` after this file), after
`docs/engine/steps.md` and `docs/ui/core.md`. It holds what such a run changes in a run on
one screen, and replaces the passages it names; the rest of both files applies.

## The whole surface

Not a crawl. Running the screen procedure on every route would yield dozens of shallow
verdicts, each prescribing a cure in its own vocabulary: livelier and less consistent. A
whole-surface run judges a sample of the screens and the users' journeys as one product,
brings what every screen shares to one consistent form of the look the app has, and queues
the screens that need a run of their own. The judging context is the surface's `PRODUCT.md`,
with its `DESIGN.md` as the look.

## 2 — Capture

- **A sample instead of a screen** — one screen of each kind the surface has: the home
  screen (where a signed-in user lands), one list of records, one record's detail (a
  page, a drawer or a viewer), one step of a flow, one modal, and the screen where the
  account's people or settings are managed — plus the navigation (a sidebar, a top bar,
  a switcher) as it appears on any of them. „Design-run instructions" may name the
  sample's screens under step 2; else the run picks them from the surface's router and
  navigation (in the fixture's app: the invoice list, a client's page, the new-invoice
  flow's first step, the rate modal, the settings). On a surface whose records name a
  second area, a run on the main area samples only the main area's screens, none that lies
  under a second area's start route or that only its own navigation reaches, and its screen
  queue holds none of them either. The run prints the sample, and which kind each screen
  stands for, before capturing. Each is captured at the judging viewport only (in place of
  the engine's „Viewports": no phone or wide capture) in one state: its zero state where
  that is not trivial, else its everyday state — not both.
- **The sample with the logo covered.** For Assessment A's first question (3), each
  sampled route's first screen is captured once more at the judging viewport with the
  product's mark hidden, in a folder of its own, on the account and in the window its
  sample capture was taken in:
  `design-harness mock-shots <scratchpad>/logo-covered --surface <s> --base <dev server
  URL> --pages <the sampled routes> --viewports <the judging viewport> --css "<the
  mark's selector>{visibility:hidden!important}"` (the selector read from the
  navigation's code). A sampled overlay is not taken again.
- **Steps 2b–2d are skipped** — no screen's content is being judged — and so are the
  screen-level methods: the state catalogue, the flow's walk and its cognitive walkthrough
  (its step is captured as a state), Assessment A's reading of changes of state a press
  makes without showing it, of a form's errors and of an overlay's focus, and step 6's
  „What a form and an overlay do is pressed". All of these belong to the screen runs in the
  queue. What lies outside the sample — a flow's other steps, a screen's other tabs and
  states — is not judged in this run, not from its source either; step 7 names it not
  judged, for a run of its screen. The e-mails (below) and the screens the path reader
  passes on its way are judged all the same.
- **The e-mails are read whole.** The e-mail reader — a background agent started with the
  first capture batch — reads every e-mail of the surface where „The surface's e-mails"
  (`docs/ui/core.md`) says they are built, and returns one row each; Assessment A starts
  once its rows are back too. On a surface whose records name a second area, a run on one
  area reads the e-mails a press on its screens sends, and those a schedule sends whose
  links open its screens — on the main area, also those a schedule sends with no link onto
  the surface; an e-mail sent from another area's screens, or linking only into it, is left
  to that area's run. An e-mail whose text the repository does not hold is listed on every
  area's run, since nothing shows which area it serves, and named not judged.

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
  - where the sampled screens draw one thing in different ways (a control, a status, a
    heading, a spacing step), or in a value `DESIGN.md` does not state, and which form is
    the app's;
  - which single surface-wide change — a token, a surface rule, a colour given one job
    everywhere, the shape a verdict or a status takes — gives the most lift per screen;
  - the way around the surface, by `docs/engine/methods.md` → „The way around" →
    „Labels" and „Wayfinding": does each navigation entry and tab name what the user
    finds under it (judged where what lies under it is in the sample; one whose screen is
    not is named not judged), do the sample's screen titles, breadcrumbs and labels name
    one thing one way, and does every sampled screen say where the user is. A finding here
    joins the surface-wide tier when it changes a rule every screen follows (the
    navigation's grouping, how a screen names itself), the screen queue otherwise;
  - the e-mails, from the e-mail reader's rows, as `docs/ui/core.md` → 3 → „The e-mails'
    rows" says, a link to a screen outside the sample named not judged. A finding that
    changes how a thing is named on the screens and in the e-mails alike joins the
    surface-wide tier; every other e-mail finding joins the screen queue;
  - and it names a one thing for each sampled screen, which step 6's first-time readers —
    one per sampled screen, in the state it was captured in — are compared against.
- **The journeys: the path reader's tasks** (`docs/ui/core.md` → 3 → „The path reader") are
  the main things the area's users come to do at the moments that passage names, two or
  three of them, each with its amount, wherever in the surface they are done, each place
  found in the router and the navigation the sample was picked from. A finding that changes
  a rule every screen follows (the navigation's grouping, how its entries are named, what
  its search finds) joins the surface-wide tier; every other joins the screen queue, under
  the screen where the reader went wrong.
- **Assessment B** runs the detector on three to five of the sampled screens, among them
  the ones that show most of the surface's shared components (the parts its screens take
  from one folder).

## 4 — The recommendation

- **Verdict, two tiers.** „Good as it is" remains available, with the count table stated.
  - **The surface-wide tier**: token and global-rule changes that bring the screens to one
    form of the look `DESIGN.md` states, or mend it where it fails a reading. It proposes no
    new palette, no new faces and no other look. Each states the measurements it must redo
    (a changed colour its measured ratios, `design-harness contrast`, never „looks
    better"), the token source and `DESIGN.md` changing together, and its blast radius. It
    is built in this run (`docs/ui/core.md` → 5 → „A surface-wide change") and verified on
    the sample: the builder's detector run takes the sampled screens as the pages the build
    changed, and the blast radius names the rest. A change to the navigation that
    removes, merges, renames or moves screens is a structural fix, its plan phased tokens
    first, a screen's route file removed with `git rm` or moved with `git mv`, each path
    written out, and every e-mail link to such a route rewritten in the same build. A
    change to how a thing is named is built in the e-mails' text too.
  - **The screen queue**: the screens that still need their own run once the surface-wide
    change lands, ranked, each with one line on why and the command for it
    (`docs/ui/run.md` → „The scope"), its note the finding. No screen's body is built in
    this run. An e-mail finding is queued under the screen whose press sends the e-mail,
    else under the screen its first link onto the run's area opens, else under the area's
    start route, its note naming the e-mail by its file and the finding in Assessment A's
    words.
- **On the main area of a surface whose records name a second area**, a surface-wide change
  that also reaches a second area (a token both read, a rule both follow) is named as such,
  with its blast radius on that area, whose screens this run does not capture.

## 7 — Report

- **The screen queue as it stands after the build**, ranked, each command with its note and
  its line on why. It ends the report's body: every other line the engine's step 7 prints
  before the branch and the preview link stands before it.
- **The second areas, not judged.** On the main area of a surface whose records name a
  second area, the report's „not judged" list names each second area, with
  `/design-harness:improve-app <the area's name>`, and with the surface-wide changes this
  run built that reach it.
