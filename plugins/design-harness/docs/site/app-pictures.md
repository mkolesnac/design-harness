# Pictures of the app's own screens — composed captures

Read only where the project has a `ui` surface (`surfaces.<u>.kind` `ui` in the settings): then
a picture of the app may also be a **composed capture**, a tightly cropped detail of a real
screen of the app, captured from that surface signed in as the demo account
(„Which account", below). Where the project has no `ui` surface no capture is taken, no brief carries one, and
the pictures of the app are designed pieces, generated pictures, the real things the product
made that may be shown and examples (`docs/site/graphics.md` → „What is real in it") alone; a designed piece is then checked against what `docs/site/graphics.md` → „Every
picture of the app starts as a brief" → „The screen" names (something the product made or shows that may be shown and carries the claim, else the product facts) rather than against a capture, and nothing below applies.

It is read at the places `docs/site/core.md`, `docs/site/graphics.md` and
`docs/site/pictures.md` name it. Which form a picture of the app takes — a composed capture, a
designed piece, a generated picture or a real thing the product made — is the brief's, under the site's `PRODUCT.md`'s
pictures' rules, which name none preferred; how the look stages a capture and the size it is
shown at are the identity record's (`IDENTITY.md`, its capture rule); paths written `docs/…` are
under the plugin root.

## The capture command

The captures are taken from the `ui` surface (`<u>` below) with the plugin's own tools,
never with a command of the project's, signed in as the **demo account** — the account
the owner names for pictures of the product, never a test account, whose names and data
are made up:

- **Its server.** When the run first needs a capture, or the `homepage` job a sign-in — before it starts the first agent that
  captures `<u>` (a picture agent writing its briefs, a new page's builder, or the agent drawing a
  first screen where the argument gives a proof a picture of the app as its carrier), whose prompt
  then carries `surfaces.<u>.url` — the orchestrator resolves `<u>` as `docs/engine/steps.md` → 0 →
  „Resolve the settings once" says of another surface — `design-harness config show --surface <u>
  --port auto` in the run's tree, once the site's server answers, so its port is another — and finds
  or starts `<u>`'s server as `docs/engine/steps.md` → 1 → „The surface's dev server" says, its
  dependencies installed first as that passage says of another surface: as `<u>`'s `### 2 — Capture`
  says, where it says, else with the package manager `surfaces.<u>.start` runs, in the folder of its
  lockfile. A site rule that has the run read the app's screen at a step starts no server: the
  screen is read from the code the rule names, unless the rule asks for a capture. That output is
  `<u>`'s for the rest of the run (`surfaces.<u>.url` below). Where `<u>`'s server still does not
  answer after step 1's wait, the run stops the command it started and goes on without captures:
  every brief says „no capture taken" (below, „The brief's screen") and the report says why. The run
  stops a server it started for `<u>` before its report: the report's preview link is the site's.
- **Which account.** Where `surfaces.<u>.signIn` is `null` there is none: captures are taken signed
  out, and nothing below about an account or a sign-in applies. When an improve run first needs a
  capture, it asks the owner once which account is the demo account, unless the session already
  knows it (the owner named it in this session); the answer holds for every tree, and its sign-in is
  saved per tree (below). **A job of a creation asks nobody**: the demo account is the one the
  creation's saved notes give, as the owner answered at setup (`docs/site/setup.md` → S1 → topic 8),
  else the one `<u>`'s `### 2 — Capture` calls the demo account. The `homepage` job signs in first
  of all, once the site's server and `<u>`'s answer, so that nothing waits for the owner later: with
  the account's variables, or, on „I'll sign in myself in the browser", by the window
  `design-harness login <u>` opens, which one line tells them of first. Where the notes say „Make
  example pictures instead", where neither they nor the instructions name an account and the owner
  is not to sign in, where a named account's variables are not set, or where that one sign-in fails
  or is left, no capture is taken and nobody is asked again — every brief says „no capture taken",
  and the report names, among what needs the owner, the account or the variables the job lacked. A
  `page` job uses the sign-in the homepage's saved.
- **Its sign-in** is saved once per tree, as `docs/engine/steps.md` → 2 → „Signing in" says: the
  credentials from the session — the variables `<u>`'s `PRODUCT.md` → „Design-run instructions" →
  `### 2 — Capture` names for that account (the one passage of `<u>`'s records a site run reads for
  its captures: `docs/engine/steps.md` → its opening), or what the owner told the session for this
  tree — else, in an improve run, asked of the owner once — or the owner signs in in the browser —
  then `design-harness login <u> --base <its URL> [--user … --password …]`. They are never written
  down. Where a sign-in of `<u>` was already saved for this tree before the run, the run signs in
  again when it is not the demo account's. Where this session saved it (an earlier run of the
  session, or an earlier job of the same creation), or the creation's saved notes name its account,
  the run knows whose it is and asks nothing; else it asks the owner whether it is the demo
  account's before it captures; a creation's job signs in again as the demo account where it has its
  credentials, and otherwise takes no capture and says so in the report.
- **Every capture** of the run is taken in that state: `app-shots`, `measure` and
  `mock-shots` run with `--surface <u>` load it. A tool that stops with exit 3 (no
  saved sign-in, or one the app has expired) is answered by signing in again, never by
  capturing signed out: by a creation's job only with the account's variables, else it takes no
  further capture and its report says so.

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

The brief's „The screen" line (`docs/site/graphics.md` → „Every picture of the app starts as a
brief") carries, beside the screen and its strings, a capture of it from the demo account
(`design-harness app-shots --surface <u>` on the shot of that screen), and whether its words
pass the plain-words rule (`PRODUCT.md`'s pictures' rules), which decides whether a capture can
be the picture's form. Where no shot covers that screen in the state or the window the picture
needs, the brief says „no capture taken", the picture takes another form, and the shot it needs
is named in the report (`docs/site/core.md` → 7 → „New stagings and missing shots").

**Its chrome:** none, as for every form (the brief's „The chrome"): the capture is cut to a
region of the screen without the app's sidebar, header or window frame.

**Its records:** what is on the captured region — names, numbers with their units,
dates and states — are the demo account's, entered for this picture through the app
(`docs/site/pictures.md` → „Captures of the app"). No crop shows a person's name where
`PRODUCT.md`'s pictures' rules forbid one; the crop is cut to a region that shows none.

## As a picture's form

Where a screen of the app holds the claim in words a visitor understands, a composed capture of
it can be the picture's form. It takes no comp, since it shows its screen as captured, and is built
from the brief as captured.

**Its words** are neither reworded nor sent through the copy checks of the words inside a
designed piece (`docs/site/copy.md` → „The words inside a designed piece are copy"):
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

- **In a picture agent's mock and on every first screen at C**, before a reader sees it: a
  capture outside the band is recut once; one still outside it gives way to another form of the
  same brief, the reason printed beside the picture.
- **On the built page** (step 6), on a desktop capture at the judging viewport and a
  phone capture at the phone viewport, measured with `design-harness measure --surface
  <s> --select <the capture's element>` beside the file's size; printed in the report. Outside the
  band it is a miss of the run where the build set the capture's size, and an open
  finding where it did not.

## In the build

A region drawn as a composed capture is built as one (`docs/site/core.md` → 5 → „The spec"): its
crop, prepared and recorded as „The capture command" says, set in its staging, its provenance
comment naming the shot and the cut. The implementer reads this file on a build that places a
composed capture.

A recording of the app reaches a page only where the site's `PRODUCT.md`'s pictures'
rules let the app be shown by a recording, or by a composed capture: an app reel is a
composed capture in motion, recorded from the demo account as a capture is
(`docs/site/pictures.md` → „App reels"). Otherwise a recording is a reference only.
