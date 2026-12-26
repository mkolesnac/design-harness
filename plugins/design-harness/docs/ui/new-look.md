# An app that exists, in a new look

Read by a creation's jobs `new-look` and `screens` (`docs/engine/create.md` → „Where one exists
already"). **`new-look`** designs one look and builds it on two or three of the app's own screens,
for the owner to decide on; it reads `docs/ui/create.md` too. **`screens`** then carries it to the
rest (`docs/ui/new-look-screens.md`). Both join the engine's steps under their numbers, its 2b to
2d, its assessments at 3 and its step 4 passed over, and take of `docs/ui/core.md` only the passages
named here: that doc keeps the look an app has.

## What changes, and what stays

The look agent's prompt and every builder's carry this section whole. **Today's look binds nobody
here.** Until the `screens` job writes `DESIGN.md` anew, the look's file (3) stands in place of what
it, the token source, the app's `CLAUDE.md` and its guides say of how the app looks.

- **What may change:** colours, faces, sizes, spacing, corners, depth, icons, drawings, motion; how
  a shared component looks in each of its states; the form of a control that still does the same (a
  select as tabs, a row's „Open" as the row itself), and a press that only opened what now stands
  open may go; on a screen, what stands where, how much room and weight it takes, and what waits
  behind one press on that same screen, named there and with its count where it holds records. Only
  what is looked up now and then goes behind one, the reason in the look's file; never a record
  about to go wrong, what is compared side by side, or a control the main jobs need.
- **What the app does stays.** Every screen and its address; every control, what it does and who may
  use it; every piece of data a user can read; what is asked of a server, saved or sent. No control
  is added but the presses above and a link to a record. The order a list opens in may change; each
  sort still does what it did. A fault in any of these is not mended: the report names it with its
  `/design-harness:improve-app` command.
- **The words stay**, labels and messages too; capitals and typed signs (`<<`, `+`) are look, and a
  heading the new form makes plain (a column's, once the table is a board) may be for a screen
  reader only. Two things may be added, true of data the screen has loaded, kept where the app keeps
  its texts, in every language it has: a line or a figure at the head of a main screen that says
  what matters now, the screen's name then standing small or for a screen reader only; and the few
  words that name a group, a press or what the look's thing of its own shows.
- **What the app is built with stays:** its framework, its packages, but for a face or an icon set,
  and its component library, dressed through its own theme and, where that does not reach, the app's
  styles. A component keeps its name and what it takes, so untouched screens still work. The look's
  thing of its own may be a new one.
- **What users know by heart** (where the navigation stands, on a phone too, what a state's colour
  means) changes only for a reason of theirs, in the look's file.
- **The logo stays**, and what `PRODUCT.md` names under „Brand Commitments" and „What binds every
  design direction", but for a line there that only describes today's look.
- **An app keeps as many themes as it has**; a single one is light or dark as the owner's words or
  its use ask.
- **What another surface uses too** (a stylesheet, a package) is not changed: the app overrides it
  in its own files.
- **The e-mails and what the app makes for others to see** (a public page, a printed sheet) keep
  their look, unless they take the shared parts. The stock lists each and whether it does; one with
  a route is captured with the screens, an e-mail is read in the diff, and the report says which
  changed.

## 1 — The app starts

As `docs/engine/steps.md` → 1 → „The surface's dev server", in the creation's worktree, and „Signing
in" (there, 2), which this job may ask for. The surface's checks (`surfaces.<s>.checks`) run once
first: what fails already is written down, not mended.

## 2 — The stock

The inventory agent reads the router, the navigation, the components and the styles, and writes
`<scratchpad>/app-stock.md`:

- **every screen:** its route, its file, what it is for, the kind it is (a list, a record, a form, a
  flow …), the overlays and tabs it opens, and the roles that reach it; a second area's screens too
  (`PRODUCT.md` → „Design-run instructions");
- **the shared parts**, how many screens take each, and where a screen draws one by hand;
- **where the look is written down:** the tokens, the library's theme, and the values written out on
  the screens themselves, counted for each;
- **what else depends on it:** tests that compare pictures or name a style, another surface;
- **the app's main jobs**, one to three: where the user starts, and each press until it is done.

**The main screens** are two, or three where two leave a kind of shared part unseen: first the one
the users' work turns on, then what shows the most of what the rest is made of.

**The app as it is, kept to compare with.** The capture agent takes, before anything changes, by the
rules of `docs/ui/core.md` → 2 → „Where and as whom" and „Reaching a state": every screen of the
stock it can reach, its ordinary day, and each overlay as it opens; the main screens also with
nothing in them, crowded and failing, where they have such a state. All at the judging and phone
viewports, with `design-harness app-shots … --controls --out <scratchpad>/before`, which lists the
buttons, links and fields beside each picture; the states file is kept for step 6. What it cannot
reach is listed. Then the path reader goes the way of the main jobs, nothing saved
(`docs/ui/core.md` → 3 → „The path reader").

## 3 — The look

The look agent gets the stock, the main screens' pictures, `PRODUCT.md`, the owner's words, and what
„3 — The look" of `docs/ui/create.md` gives it. It writes the look's file as told there, but:

- **It first says what today's look gets wrong for these users**, in at most five lines, each with
  the screen that shows it, and what it gets right, which is carried over. A new look that leaves a
  fault standing has failed.
- **It is another design**, not today's arrangement in other colours, faces and corners, unless the
  owner's words ask for less. What serves its users well may stay, named in the look's file with
  why.
- **In place of the plan** stand the main screens as they are: for each, its one thing, what is read
  first, the main action, what becomes quieter and what goes behind a press.
- **It reaches every screen.** For each shared part of the stock, what becomes of it, in the terms
  of the library the app uses; for each other kind of screen, which main screen it is laid out
  after, or, where none is like it (a calendar, a chart, a long form), how it takes the look. The
  `screens` job has not read `docs/ui/create.md`, so what that says of the ground, the one place to
  look and the thing of its own is written here.
- **The one thing is met first, in the form the screen has for it**: a line at its head, a figure, a
  map, a board, the record itself. The sentence that doc puts at the head is one of these.
- **The three looks** differ from today's as from one another. **The quiet that doc and „An app's
  screens" ask for is a working screen's**: where people come to learn, play or browse, the look
  says how strong its colours, type, pictures and motion are, and why; the one thing and the main
  action are still met first.

## 5 — Build

As `docs/ui/create.md` → 5, but for the starter, the sample records, the app's name and an undo.
Each prompt holds the look, the stock's rows for its files, „What changes, and what stays", and the
floor and the list that doc names.

1. **What all screens share, and the first main screen:** the tokens and the library's theme, the
   faces, the navigation, the shared parts the main screens take. A colour, a size or a spacing
   written out on a main screen becomes a token, and what it draws by hand the shared part, where
   that does the same.
2. **The first look**, as `docs/ui/create.md` → „The first look" says, on that screen. What the
   build changes of the look, here or later, is changed in its file.
3. **The other main screens**, side by side; one implementer then commits them and runs the checks.
   A test that fails for the look alone is brought up to date; any other is a fault of the build.

## 6 — Verify, then the owner's word

The main screens' states are captured again, and „Nothing was lost" (below) is checked on them. The
first look's two readers look once more at all of them together; the fresh one also gets today's
pictures and the faults the look named. A fault that still stands is a miss, and so is today's
arrangement kept with no such reason. One fix round; what still fails then takes the shared part's
plain form or today's arrangement, and what was lost is put back all the same.

**The one question.** A sheet, today's main screens beside the new ones (`design-harness
option-sheet`, no `--numbered`), is made and shown (`docs/engine/steps.md` → 4 → „The message links
the sheet"). The message links the first main screen in the preview, gives the others' routes, and
says that this is the real app (what is saved there is saved), that every other screen is half
changed for now, and what the look does about today's faults. Then one `AskUserQuestion`: „Should
the whole app get this look?", its text saying that a change is asked for under Other. None is
recommended:

- „Use it for the whole app" — „Claude changes the other `<n>` screens the same way, checks them
  all, and merges at the end."
- „Make another one" — „A different look. Say under Other what bothers you about this one."
- „Stop" — „Your app stays as it is today, and this look is thrown away."

**What comes back:**

- **A change to this look** is built once, checked as above, and the question asked again.
- **Another**, or words that turn this one down whole: a fresh look agent gets the stock and every
  look turned down so far with the owner's words on it, which its three do not repeat; it is built
  from the commit the build began from (the records' corrections kept), over the same screens, its
  steps saved under names of their own („3 — The look: the second"), and the question asked again.
- **Stop**: the job ends, `stopped` its answer. Words that only put it off stop the work as
  `docs/engine/create.md` → 0 says, nothing deleted.

**What it returns**, under `FOR THE CALLER:`: the answer and the owner's words; the preview link;
the faults found, the words added, the tests brought up to date; the main screens; the look in two
sentences, the two not taken in one each; the commit the build began from; the checks that failed
before it; what could not be reached; and, copied to the creation's folder, the stock, the look, the
states file, `before`, and the path reader's tasks, reader file and walks.

## Nothing was lost

- **The controls:** `design-harness app-shots … --controls --against <scratchpad>/before` prints,
  for each picture, every button, link and field that is gone, and what is new. One the look put
  behind a press is looked for there; one the owner's own commits took away stays away; one whose
  capitals, sign or form alone changed, or that only opened what now stands open, is not gone; any
  other goes back.
- **The behaviour reader:** a fresh agent gets the branch's diff against the owner's commit last
  brought in (the one the build began from, where none was) and „What changes, and what stays", and
  returns, by line, every change to what is asked of a server, saved, sent, checked, allowed, shown
  or said, and to where a press leads. What that section does not allow is undone.
- **The main jobs:** the path reader goes their way again. A step it now misses is a miss.
- **The surface's checks** pass as they did before, or better.
- **What a form and an overlay do** is pressed on the main screens and each form laid out anew
  (`docs/ui/core.md` → 6).

The rest is read in the diff and reported as not looked at.
