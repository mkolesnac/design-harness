# Pictures of the app's own screens — composed captures

Read only where the project has a `ui` surface (`surfaces.<u>.kind` `ui` in the
settings): then a picture of the app may also be a **composed capture**, a tightly
cropped detail of a real screen of the app, captured from that surface signed in as
the demo account the owner names at that time. Where the project has no `ui` surface no
capture is taken, no brief carries one, and the pictures of the app are designed pieces
and generated pictures alone (`docs/site/core.md` → its opening); a designed piece is
then checked against what `docs/site/core.md` → 3 → „The screen" names (something the
product made or shows, else the product facts) rather than against a capture, and nothing below
applies.

This file adds to `docs/site/core.md` and `docs/site/pictures.md` at the places they
name it, under the same step numbers; it replaces no sentence of either. Which form a
picture of the app takes — a composed capture, a designed piece or a generated picture —
is the brief's, under the site's `PRODUCT.md`'s pictures' rules, which name none
preferred; how the look stages a capture and the size it is shown at are the identity
record's (`IDENTITY.md`, its capture rule); paths written `docs/…` are under the plugin
root.

## The capture command

The captures are taken from the `ui` surface (`<u>` below) with the plugin's own tools,
never with a command of the project's, signed in as the **demo account** — the account
the owner names for pictures of the product, never a test account, whose names and data
are made up:

- **Its server.** When the run first needs a capture — before it starts the first agent
  that captures `<u>` (a picture agent writing its briefs, the directions agent writing
  a language pair's briefs or a page rework's cards, a direction's live first screen's
  builder, or the agent drawing a first screen
  where the argument gives a proof a picture of the app as its carrier, `docs/site/core.md`
  → 3 → „Argument and copy"), whose prompt then carries `surfaces.<u>.url` — the orchestrator resolves `<u>` as
  `docs/engine/steps.md` → 0 → „Resolve the settings once" says of another surface —
  `design-harness config show --surface <u> --port auto` in the run's tree, once the
  site's server answers, so its port is another — and finds or starts `<u>`'s server as
  `docs/engine/steps.md` → 1 → „The surface's dev server" says, its dependencies
  installed first as that passage says of another surface: as `<u>`'s `### 2 — Capture`
  says, where it says, else with the package manager `surfaces.<u>.start` runs, in the
  folder of its lockfile. A site rule that has the run read the app's screen at a step
  starts no server: the screen is read from the code the rule names, unless the rule
  asks for a capture. That output is `<u>`'s for the rest of the run
  (`surfaces.<u>.url` below). Where `<u>`'s server still does not answer after step 1's
  wait, the run stops the command it started and goes on without captures: every brief
  says „no capture taken" (below, „The brief's screen") and the report says why. The
  run stops a server it started for `<u>` before its report: the report's preview link
  is the site's.
- **Which account.** When the run first needs a capture, it asks the owner once which
  account is the demo account, unless the session already knows it (the owner named it
  in this session); the answer holds for every tree, and its sign-in is saved per tree
  (below). Under `auto` nobody is asked: the demo account is the one this session
  or the saved run's notes know, else the one `<u>`'s `### 2 —
  Capture` calls the demo account, and where neither names one, or the session has no
  credentials for it and no sign-in is saved for this tree, no capture is taken — every
  brief says „no capture taken", and the report names, as a decision-stop item, the
  account or the variables the run lacked.
- **Its sign-in** is saved once per tree, as `docs/engine/steps.md` → 2 → „Signing
  in" says: the credentials from the session — the variables `<u>`'s `PRODUCT.md` →
  „Design-run instructions" → `### 2 — Capture` names for that account (the one
  passage of `<u>`'s records a site run reads for its captures:
  `docs/engine/steps.md` → its opening), or what the owner told the session for
  this tree — else asked of the owner once — or the
  owner signs in in the browser — then `design-harness login <u> --base <its URL>
  [--user … --password …]`. They are never written down. Where a sign-in of
  `<u>` was already saved for this tree before the run, the run signs in again when it is
  not the demo account's. Where this session saved it (an earlier run of the session, or
  an earlier part of the same creation), or the saved run's notes name its account, the
  run knows whose it is and asks nothing; else it asks the owner whether it is the demo
  account's before it captures; under `auto` nobody is asked —
  the run signs in again as the demo account where it has its credentials, and
  otherwise captures in the saved sign-in and says so in the report.
- **Every capture** of the run is taken in that state: `app-shots`, `measure` and
  `mock-shots` run with `--surface <u>` load it. A tool that stops with exit 3 (no
  saved sign-in, or one the app has expired) is answered by signing in again, never by
  capturing signed out.

What is captured, and how:

- **A shot** is one screen of the app in one state at one window size, written as one
  state of a states file in the run's scratchpad (`design-harness app-shots --help`
  gives its form): its route, the steps that enter its records through the app and
  bring the screen to its state, and its viewport;
- `design-harness app-shots --surface <u> --base <its URL> --states <states file>
  --out <dir>` captures every shot of the file into `<dir>` (the run's scratchpad), the
  stills at 2× (`--viewports` at the shot's window size);
- a new or changed shot is a new state in that file, made in the run; nothing of it is
  committed to the project.

Its output — a still — is what a designed piece is checked
against, and what a composed capture is cut from. Who may be captured, with which
records, and in what state: `docs/site/pictures.md` → „Captures of the app".

**A composed capture** is a tightly cropped detail of a shot's still: the app's chrome
cut away, cut at whole rows or blocks so no sentence is cut off, clear of every label
and control at its edges — a small detail or most of a screen, shown large. It is
prepared as WebP (`design-harness prepare-web <in.png> <out.webp> --no-whiten`) under the
site's served public folder, under 120 KB, and recorded with its shot and its cut in the
sources record of the site's captures (`docs/site/pictures.md` → „Records beside, never
in, the served folder"), which also gives each file's pixel size. An uncropped capture is
never committed under the served folder. A state the shot lacks is entered through the
app and captured again; where the demo account cannot reach it through the app, the
brief says so (below).

## The brief's screen

The brief's „The screen" line (`docs/site/core.md` → 3 → „Every picture of the app
starts as a brief") carries, beside the screen and its strings, a capture of it from
the demo account (`design-harness app-shots --surface <u>` on the shot of that screen),
and whether its words pass the plain-words rule (`PRODUCT.md`'s pictures' rules), which
decides whether a capture can be the picture's form: among a picture agent's candidates
(`docs/site/core.md` → 2b, item 6), or on a first screen (C). Where no shot covers that
screen in the state or the window the picture needs, the brief says „no capture taken",
no capture is among the picture's candidates, and the reason is printed beside them or,
at C, on the sheet, the shot it needs named in the report (`docs/site/core.md` → 7 →
„New stagings and missing shots").

**Its chrome:** none, as for every form (`docs/site/core.md` → the brief's „The
chrome"): the capture is cut to a region of the screen without the app's sidebar,
header or window frame.

**Its records:** what is on the captured region — names, numbers with their units,
dates and states — are the demo account's, entered for this picture through the app
(`docs/site/pictures.md` → „Captures of the app"). No crop shows a person's name where
`PRODUCT.md`'s pictures' rules forbid one; the crop is cut to a region that shows none.

## Among the candidates, and on a first screen

Where a screen of the app holds the claim in words a visitor understands, a composed
capture of it is one of a picture agent's candidates (`docs/site/core.md` → 2b, item 6).
It takes no comp, since it shows its screen as captured, and it counts as the one
candidate of rows of names and states where it captures a list screen. On a direction's live
first screen, a first screen (C) and in a coded language pair it is built from the brief
as captured.

**Its words** are neither reworded nor sent through the copy checks of the words inside a
designed piece (`docs/site/core.md` → 3 → „The words inside a designed piece are copy"):
a capture cannot reword the app, so it shows a region whose words already pass the
plain-words rule, and the blind picture reader judges it as it judges every piece.

**Its staging.** A composed capture shows its words and its screen as captured,
uncovered by any layering, a mark the brief declares aside (a wash laid across the rows
still owed, a ring round the row a message is about — each named in its provenance
comment, `docs/site/pictures.md` → „Provenance"). What stands round it — a halo ring, a
glass frame, a piece laid beside it — leaves it uncovered and at its size, and the
ground it stands on stays its section's.

## The capture band

A capture is believed because it looks like the app at its own size, so it is shown at
about its real size — the size the app itself draws it at, half the 2× file's pixels —
within the band the identity record's capture rule sets (`IDENTITY.md`); where that
record names none, about 0.9 of the real size at the least, so its labels stay readable,
and about 1.25 at the most, so its buttons and empty fields keep the app's own
proportions instead of reading as a zoomed browser. Inside the band, the words the
picture rests on — the app's sentence, the row names, the readings — render at 14 px or
more; the app's smaller labels (a column's range under its name, a unit, a date line)
follow the band and stay at the size the app gives them. The piece scale's floor in
`DESIGN.md` is for designed pieces, whose sizes the site sets.

- **Size comes from the crop, never from scaling the screen.** A capture that would
  shrink below the band is cut narrower — fewer columns, fewer rows — rather than set
  smaller; one that would have to grow past it to fill its place is captured again at a
  wider window of the app, or cut to hold more columns or rows, or its place is
  narrowed.
- **At the phone width** a desktop capture rarely fits in the band: the picture is then
  the app's own phone capture of the same screen (the shot captured at the phone
  viewport), or a crop narrow enough to fit — one column, the rows that
  carry the claim.

## The scale, measured

A capture's scale is the rendered width of the whole capture file — the file's,
whatever a CSS crop hides — over half its pixel width (the stills are taken at 2×; the
captures' sources record gives each file's size): its share of the app's real size.

- **In the picture agent's candidates** (`docs/site/core.md` → 2b, item 6 (3)): each
  composed capture's scale is measured in its section mock, a capture outside the band is
  recut once, and one still outside it is dropped from the candidates with its reason
  printed beside the picture's candidates.
- **On every first screen at C**, before its sheet: a capture outside the band is
  recut there once, and one still outside it goes on the sheet marked with its measure.
- **On the built page** (step 6), on a desktop capture at the judging viewport and a
  phone capture at the phone viewport, measured with `design-harness measure --surface
  <s> --select <the capture's element>` beside the file's size; printed in the report. Outside the
  band it is a miss of the run where the build set the capture's size, and an open
  finding where it did not.

## In the build

A region the owner picked as a composed capture is built as one (`docs/site/core.md` → 5
→ „The spec"): the picked crop, prepared and recorded as „The capture command" says, set
in its staging, its provenance comment naming the shot and the cut. The implementer
reads this file on a build that places a composed capture.

A recording of the app reaches a page only where the site's `PRODUCT.md`'s pictures'
rules let the app be shown by a recording, or by a composed capture: an app reel is a
composed capture in motion, recorded from the demo account as a capture is
(`docs/site/pictures.md` → „App reels"). Otherwise a recording is a reference only.
