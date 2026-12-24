# A new app — its screens and its look

Read by a creation's `app` job, after `docs/engine/create.md`, `docs/engine/saved-run.md` and
`docs/engine/steps.md`. It makes an app's main screens from nothing, in a look of its own, working in
the browser on sample records. It joins the engine's steps under their numbers. Of
`docs/ui/core.md` it takes the passages it names and no other: that doc is about screens that exist.

**What it does not make:** a backend, accounts, a sign-in, or anything that sends, charges or saves
beyond the browser. The report says what is to be connected, and where.

**It asks nothing.** The screens and the look are taken on the run's own judgement and named in the
report; the owner corrects them afterwards. The owner's own words about either hold everywhere.

## Who does what

| Agent | Step | Returns |
|---|---|---|
| Planner | 3 | `<scratchpad>/app-plan.md`: the job, the screens, the records („The plan") |
| Look agent | 3, 5 | `<scratchpad>/app-look.md` („The look"); again at the first look, what to change |
| Implementers | 5, 6 | one for the frame and the main screen, one per other screen, one to close: files changed, check results |
| Capture | 5, 6 | the pictures of every state in the plan |
| Readers | 5, 6 | the judgements „The first look" and step 6 name |

## 1 — The app starts

The creation's worktree holds the app's folder as setup left it: the framework's starter, no design.
Its packages are installed and its server is started (`docs/engine/steps.md` → 1 → „The surface's
dev server"). There is nothing of today's to capture, take stock of, judge or print: steps 2 to 2d,
the engine's assessments at step 3 and its step 4 are passed over. What step 2 says of how pictures
are taken holds at 5 and 6.

## 3 — The plan

The planner gets `PRODUCT.md`, the product facts where the project has them, the owner's words, and
the code that says what the product keeps (a schema, an API, a data model), and writes:

- **What the user works with:** the few kinds of record, each with its real fields and the states it
  goes through, named as the user names them. Where the code has them, they are the code's.
- **The job, start to end:** what the user opens the app for, each thing they do until it is done,
  and what they look at next. Every screen stands somewhere on this way.
- **The screens, three to five:** for each its route, its one thing in a sentence, what is read
  first, its main action, the overlays it opens and where it leads. The first is the one the user
  starts from: the list of what waits for them, or an overview only where they start by deciding
  between several kinds of thing. A screen that only fills the navigation (settings, reports, a
  profile) is not planned.
- **What a screen shows at rest, and what it keeps for a press.** Its one thing takes most of the
  room. Records the user only looks up (what waits for someone else, what is done) stand behind a
  tab, a filter or a closed group that says how many there are, so that one list is open at a time,
  or two where the work goes back and forth between them; a short list may stand in groups. A record
  about to go wrong (a part that comes after the day its bike is promised) is never put away. A row
  says what is needed to choose it and no more, mostly a name and two facts; the record it opens
  holds the rest.
- **The states of each screen:** an ordinary day; nothing yet; a crowded one; a failure it can have;
  the moment after its main action.
- **The sample records:** as many as real use leaves, uneven as real ones are (long names and short,
  a large amount beside a small one, one overdue), every state among them, dates counted from today.
  People and companies are invented, and none is a real one's.

**Nothing on a screen is a dummy.** The navigation names only screens that are built. A button, a
filter, a search, a sort does on the sample records what it says, or is not there. The job can be
done from its first screen to its last without a dead end. The orchestrator walks the plan for this
before the look is begun, sends back once what breaks it, and mends itself what is left.

## 3 — The look

The look agent gets the plan, `PRODUCT.md`, the owner's words on the look, `docs/engine/refuse.md`,
`docs/ui/core.md` → „An app's screens", and, where the project has a marketing site with a look
built, that site's `DESIGN.md`: the app shares its colours and its faces, calmer. What the brief
says must hold for every look, holds.

It writes three looks in a paragraph each, as different as the product allows, then takes one: the
one that suits the product and the people who use it all day, and that would fit another product
least. **With the name covered, a look any app could wear is the category's default**, and is taken
only where neither of the others serves its users better. One that is bold and would make the people
who pay for it doubt the product is not taken. The other two are named in the report, a line each.

The one taken is written out as values, so that no builder has to choose:

- **The ground is quiet**, and so are the surfaces on it: neutrals leaning a little towards the
  look's hue. Depth is told one way everywhere: a thin line, a step in tone, or one soft shadow.
  Light or dark comes from where and when the app is used.
- **One action colour**, for the main action, the selection, links and the focus ring; it carries its
  label at 4.5:1. A screen shows one filled button at a time: where it has a main action of its own,
  the navigation's steps back. Where its presses are equal, none is filled.
- **State colours are few**: one that stands out, for what waits for the user or is late, and quiet
  ones for the rest. What is done is the quietest. A state is a word in its colour, once: not a
  heading, a ground, a border and a pill that all say it.
- **Tints that tell things apart** (whose, which kind) where the records need them: pale, of one
  lightness and strength, on small areas such as a tile with initials, so that none calls louder
  than another.
- **Type:** one family with character that stays easy to read small, self-hosted, a second only
  where it has a job. Four or five sizes. Figures line up in columns, and only there are they of
  equal width.
- **Form:** one scale of spacing, one of corners, one icon set in one stroke. The density is the
  work's: many records a day want rows, a few want room.
- **Each component with its states:** the navigation, buttons, fields, rows, tags, tiles, menus,
  dialogs, messages, the empty state; at rest, hovered, focused, pressed, chosen, disabled, wrong.
- **Motion** only where it explains a change of state (`docs/engine/fixes.md` → „Animate").

Every text and line pair is measured with `design-harness contrast` before the look is handed over.

**One place to look.** Each thing that calls (bold type, a frame, a fill, a colour) takes from the
others, and where all of them do the user does not know where to look: the most common way a screen
that is right in every part goes wrong. So the look is written quiet, whatever
`docs/engine/refuse.md` → „When torn" says, and says what each call is spent on:

- **The head of a screen says its one thing in words**, for this day and these records
  (`Marta's invoice is overdue`, not `Dashboard`), with the main action beside it. It is the largest
  text there, and the rest of the screen is plain beside it.
- **Weight:** names, labels, headings and buttons stand at the text's weight or a step above it. Rank
  is told by size, tone and room. Bold is for the one or two things a screen is about.
- **What repeats is quiet.** Whatever stands on every row is multiplied by the rows: there an action
  is plain text or an icon with no frame, or waits in the record the row opens. A framed button
  stands on a row only where the row waits for the user, and on no more than the first few.
- **One coloured mark to a row**, small: the tile or the state, not both.
- **Room before lines:** groups are told apart by space, then a thin line, and only then by a box.

**One thing of its own.** Lists and forms in a component kit's usual dress are the app any product
could have, and ornament spread over them gets in the way. So the look is searched for one thing
that makes it this product's. The agent sets down **three of different kinds**, a line each, drops
any that would suit another product as well, and takes the one that does most for the people at
work, or none where none helps them: the look's type, colour and spacing carry it then. The look's
file names the others and says why. The kinds are open: the main record drawn as the thing it is in
the trade; a small drawing made of the user's own records (in an invoicing app for translators, a
row of short strokes, one for every hundred words counted); a voice in the type or the figures; a
material or a shape the navigation or the head of a screen is made of; what happens at the moment
the job is done; a picture where nothing is there yet; or something nobody has listed. None is the
usual one. Where one is taken, the look says where it stands and where it never does, and:

- **It comes from what the product works with**, not from a shelf of patterns.
- **It never outshouts what the user came to read.** With the eyes half shut, the user's data and
  the main action are seen first. It never lies behind text that is read, and where it stands on
  every row it is the row's own form, never something added to it.
- **It holds with one record and with a hundred**, and on a phone: where drawing every record would
  crowd it into a tangle, it shows the few that matter now, or a share.
- **With it covered, nothing is missing** that the user needs: what it shows is said in words or
  figures too, which is what a screen reader reads.

Nothing else on the screens is there to decorate. A row of large number tiles above a list is there
only where the user acts on each number.

## 5 — Build

As `docs/engine/steps.md` → 5 → „Anything structural" and „Phases built side by side", with these
phases in place of a plan agent's. Every implementer's prompt holds the plan, the look, the surface's
rules, `docs/engine/assessments.md` → „The craft floor" and `docs/engine/refuse.md`. The look stands
there for the spec: where the floor's steps of weight, or that list's „When torn", would make a
screen louder, the look's quiet wins.

1. **The frame and the main screen**: the look's values as tokens in the starter's global
   stylesheet, the faces, the navigation, the shared components, and the screen the job turns on,
   whole. The starter's demo and its README go. The router, the icons and the faces come as
   packages. The sample records stand in one module, and every screen reads and changes them through
   one small set of functions beside it, named for what they do: the one place a backend is
   connected later. A change lasts until the page is loaded again. The states no press reaches
   (nothing yet, crowded, a failure) are sets of records a word in the address loads
   (`?records=none`). The app has its name, its mark (the owner's logo, else the name set in type),
   its page titles, its language and its icon.
2. **The first look**, below, before anything is built on it.
3. **The other screens**, side by side, at most three at once. The first phase makes each one's file
   and route, empty but whole, and the orchestrator lists the files each may change.
4. **The closing phase**, alone: the way from screen to screen, the polish and the detector run; then
   `DESIGN.md` (7).

**Each screen, at every width:** nothing is cut off or scrolls sideways at the phone viewport, where
the navigation takes the form phones use and a table becomes rows that can be read; on a window
1920 px wide the content keeps its measure and does not float in emptiness. Everything can be done
from the keyboard, the focus is seen, and an overlay takes and gives back the focus. A message says
what happened, and what can be undone offers it.

### The first look

Everything after copies the main screen, so it is judged now. The capture agent takes its ordinary
day at the judging viewport, at 1920x1080 and at the phone viewport, and the crowded one at the
judging viewport. The look agent, which has not seen the code, and one fresh reader, who gets the
pictures and one sentence on who uses the app, each say:

- what the eye meets first, second and third, and whether that is the screen's one thing; then
  everything else that calls for attention, and which of it could be quiet;
- whether the thing of its own, where it has one, gets in the way, goes unnoticed or belongs;
- whether anything looks unfinished, taken from a starter, or bare;
- what does not line up, and which spaces, sizes or tones are off;
- what other product this could be, and what gives it its own face.

The orchestrator looks at the pictures itself, and the implementer builds what was found, in at most
two rounds. Where the eye does not meet the one thing first, or two things call as loud, that is
mended before all else: the others are made quieter or moved behind a press, and the one thing is
not made louder. A thing of its own that is too loud is halved rather than removed. What is bare is
given better type, spacing or a truer record before it is given ornament.

## 6 — Verify

The capture agent takes every state of the plan at the judging and the phone viewport, and each
screen's ordinary day at 1920x1080 too. Then, side by side:

- **Assessment A** (`docs/engine/assessments.md`), with the plan and the look in place of a spec. It
  gets „An app's screens" too (`docs/ui/core.md`). Its score is recorded, for the next run to
  compare with; the owner's report leaves it out.
- **A first-time reader** for each screen's ordinary day, its „nothing yet" and each overlay's first
  state, held to the plan's one thing for it, and **lightness and colour vision** on the same states
  (`docs/ui/core.md` → 6; the question is there, 3 → „The first-time reader"). A phrase a reader
  flags is a miss, since no one has read the words before.
- **The path reader** does the job from the first screen to its end (`design-harness find-path
  --finish`), signed out as the app is, on the sample records (`docs/ui/core.md` → 3 → „The path
  reader", „Finishing a task"; no account is needed, since nothing leaves the browser).
- **What a form and an overlay do is pressed** (`docs/ui/core.md` → 6), and so is every other
  control once, what sends and saves too, since nothing leaves the browser: one that does nothing is
  a miss.

**No flaw is left for the owner**, by these rules in place of `docs/engine/create.md`'s, which are a
site's, and of what `docs/ui/core.md` → 6 reports open: a colour's value may still change. Every P0
to P2 finding, failed reading, missed floor and detector finding that is no false positive is a miss
of the fix rounds, at most two. What still fails then takes its plain form: the look's thing of its
own gives way to the standard form, a motion goes; a part goes back to the standard control; a
secondary control or panel is taken out, with every way to it. The job's own way always stands. The
checks that failed read it once more. No finding is handed to the owner but a flaw that stands all
the same, with what stopped it (`docs/engine/create.md` → „What the report carries").

## 7 — Records and report

**`DESIGN.md`** is written and committed by the closing phase's implementer, with the rest of this
step, and put right after a fix round that changed what it says. It is written from the code as
`docs/engine/setup.md` → „`DESIGN.md`" says. It holds what the next screen needs to belong: what
each colour, bold type, a frame and a fill are for, how depth is told, and, among its named rules,
what the look's thing of its own is, if it has one, where it stands and where it never does.
`PRODUCT.md` → „Design-run instructions" takes one bullet under step 2: the screens run on sample
records, the module they stand in, and the word in the address that loads each set. The everyday
section is filled again (`docs/engine/setup.md` → „The everyday section"), now that `DESIGN.md` is
there.

The plan and the look are copied into the creation's folder, for a look made again later. The job
returns, under `FOR THE CALLER:`: the preview link; each screen with its one thing in a line; the
look in two sentences, and the two not taken; the job as it can be tried, press by press; what runs
on sample records, and the file where a backend is connected; what only the owner can give (their
logo, a rule of their trade the plan had to guess); and each choice taken with its runner-up.
