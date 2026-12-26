# The product-UI procedure — the core

Read by every product-UI run (`/design-harness:improve-app`, on a surface of kind `ui`), after
`docs/engine/steps.md` and `docs/ui/run.md`; a creation's job on an app reads only the passages
`docs/ui/create.md`, `docs/ui/new-look.md` and `docs/ui/new-look-screens.md` name. It holds what
every product-UI run adds to the engine's steps, under their numbers and section names. A
whole-surface run also reads `docs/ui/whole-surface.md`, and a run on a second area
`docs/ui/second-area.md` after that; they replace a sentence of this file or of the engine only
where they say so.

Settings, records and defaults are named by their path in the output of `design-harness
config show`, `<s>` being the run's surface; every `design-harness` tool that takes
`--surface` is called with `--surface <s>`. „The user" is the surface's user as `PRODUCT.md`
→ Users names them (`surfaces.<s>.records.product`); „the judging viewport" is
`surfaces.<s>.viewports.judging` and „the phone viewport" the phone-wide viewport of
`surfaces.<s>.viewports.default`. The examples are the plugin fixture's invoicing app for
freelance translators (`tests/fixtures/profile/`).

**The project's own files.** A product keeps much of what a run must know in files of
its own — its product principles, its component library's rules (the surface's
**implementation skill**: which component when, the anatomy of a screen, writing in the
interface), the guides of its feature areas, how its test accounts are made. The run
reads such a file only where the surface's `PRODUCT.md` → „Design-run instructions" name
it, at the step whose heading it stands under. Each passage
below that says „as „Design-run instructions" say" states the default that holds where
the section says nothing. A run never starts a command of the project's: what a
project's own script prepares (an account, a fixture, a usage figure), the project
prepares before the run, and „Design-run instructions" name the result.

**A generated surface** is one built from what its users entered — a public page an
account publishes from its own data, a document the product prints from a record. Its
`PRODUCT.md` says so (Users, Product Purpose): it is judged for the people it is
published to, its sections gate on the account's data, and its text is the account's,
not the run's. The surface where that data is entered is its **source surface**.

**The surface's e-mails** are the messages the product sends because of what happens on
the surface — an invoice sent to a client, an invitation to a team, a reminder. A run
reads them as text, from the code that builds them, in place of the engine's „Never judge
from source": their words and links are judged and their look is named not judged (7). No
run renders or receives an e-mail, and none sends one but a walk that finishes a task on
its throwaway account, whose sends reach no one (3 → „Finishing a task"). No blind reader
reads an e-mail: each reads pictures.

- **Where they are built** is what the surface's „Design-run instructions", or a file of
  the project they name, say; the orchestrator puts it in the prompt of the agent that
  reads the e-mails, its paths absolute, with where the text of those the repository does
  not hold is kept. Where neither says, that agent finds them by searching the surface's
  root and the rest of the project for where the code calls the service that sends mail,
  and for the templates and the functions that build a message.
- **An e-mail's row** — what the agent that reads it returns, one row per e-mail: what
  sends it and when (a press on a screen, with its route, or a schedule), with the file
  and the function that send it; who receives it (the surface's user, someone the user
  works with, a person the product writes to on the user's behalf); its subject and its
  text as the code holds them, in the order they render, each value the code fills in
  named as a placeholder (`<client name>`); and each link with the route it opens and
  whether the surface serves that route (its router, `surfaces.<s>.pagesDir`), a link
  off the surface (a payment page, the marketing site) named so. The agent reads code
  only and sends nothing.
- **Text the repository does not hold** — an e-mail kept in a mail provider's dashboard,
  or in a database table a screen edits — is listed with where its text lives and named
  not judged; where the code holds a default for text kept in the database, the default
  is read, and its row says it is a default.

## An app's screens

What a fix is held to on a working screen, where the user came to get a job done. Someone
who uses tools like this one knows where everything is before they notice the look. (Derived from
Impeccable's guide to working screens: `NOTICE`.)

- **The app's own look.** Colours, faces and components are `DESIGN.md`'s and the token
  source's.
- **Colour stays calm and does real jobs**: state, selection, data series, the primary
  action. It is never spread for presence. State colours (red for critical, amber for at
  risk) appear only where they carry meaning.
- **Every control is one the user already knows how to use**: buttons, tabs, inputs,
  selects, filters over what they scope, tables with sortable headers, navigation that
  reads as navigation, native controls in a native app. A screen an engineer could not
  build from the platform's standard components is a picture of the tool, not the tool.
- **The shell first**: the navigation, a distinct area for each job, and the data the user
  reads first with its states. Expression never hides the task, a state or a familiar
  control. A number that moves over time shows its recent history, with the onset marked
  where something changed.
- **Never dressed up as some other object or tool.** A look taken from an instrument the
  audience operates (a terminal, a scope, a cockpit) or from a fictional interface comes
  back as a costume on a working screen: a function-key bar, a bezel, ruled ledger paper
  standing in for a table.
- **The last look at every screen a run changes:** with the name covered, does it read as a
  product of its category, could the user do the task from it, and is it as clean as the
  best product in its category (an aligned grid, consistent spacing, a real type scale,
  clear hierarchy)?

Where `PRODUCT.md` says the surface persuades (a public page the app serves to win people
over), a fix takes its „on marketing pages" line (`docs/engine/fixes.md`) in place of its
„on app screens" one.

## Where a product-UI run stops

- **A fix a binding rule blocks** (`docs/engine/steps.md` → 3).
- **The area** a whole-surface run covers, on a surface whose „Design-run instructions"
  name a second area (`docs/ui/run.md` → „Step 0 — the surface's records", item 3).
- **The sign-in** (`docs/engine/steps.md` → 2 → „Signing in"), where the session lacks it.
- **The lessons**, once the work is done (`docs/engine/steps.md` → 8).

Before these come only the questions `docs/engine/improve.md` asks to start a run: which
surface, and a setup's. A state the run may not reach — a press that would write what
cannot be undone, a role no account holds — is named unjudged, never asked.

## The records and the context

- **The design record** is the surface's `DESIGN.md` (`surfaces.<s>.records.design`),
  the app's design rules. Beside it the implementation skill holds the product
  behaviour `DESIGN.md` has no place for, and a change to product behaviour goes to it;
  „Design-run instructions" name it, and the sections of it each step reads. With none
  named, the run reads no skill and a change to product behaviour goes to `DESIGN.md`.
  Two surfaces that share one design language share one `DESIGN.md` (a link in the
  records folder, or `surfaces.<s>.recordPaths.design`).
- **Context root:** `surfaces.<s>.root`.
- **The project's own rules.** The product principles a project states (`PRODUCT.md` →
  Product Principles, or a file „Design-run instructions" name) bind a design as
  audience truths. A section of a project's file that describes how a current screen is
  built is the current design: a proposal may challenge it by naming what it overrides.

## Who does what

The procedure's own rows of the agent table (`docs/engine/steps.md` → „Who does what"):

| Agent | Step | Starts when | Returns |
|---|---|---|---|
| First-time reader | 3, 4, 6 | beside Assessment A, one over all the captures; again in step 4 on the run's new lines; at 6, once the after captures are back, one per state | per screen, what it is for, what the reader would do first, where its eye landed first, every element it could not place, every phrase it flags (3 → „The first-time reader"; 6 → „A first-time reader per state") |
| Path reader | 3, 6 | beside Assessment A, a walk that finishes a task on another account before A starts; again once the after captures are back | per task, the way it took, where it ended, each step it found very confusing, and, finishing, what it could not answer (3 → „The path reader") |
| E-mail reader | 2, 6 | a whole-surface run: with the first capture batch (`docs/ui/whole-surface.md` → 2); any run whose build changed an e-mail: at step 6, item 1 | one row per e-mail of the surface or the area, or per changed e-mail |
| Interface examples | 3 | beside Assessment A, where the surface's language has no interface examples; step 4's lines are written only after it returns | the file it filled and the products it quotes (3 → „A language without interface examples") |

The first-time reader is a blind reading with `design-harness blind-read` rather than an agent: it
sees only its pictures and the question the orchestrator writes, nothing of the run, the
records or the code. The path reader is a blind reading too, with `design-harness find-path`,
which shows it one picture at a time and makes the presses it names; the orchestrator runs it
in the background (Bash `run_in_background`, its `timeout` set to two hours, `7200000`: a
background command is stopped when its timeout runs out, and a walk stopped halfway leaves its
account half changed) and reads the walk once its completion notice comes.

## 0 — Scope and the user's notes

- **An overlay is a valid scope** („the rate modal on /invoices"): then it is the
  surface — its own one thing, zero state and copy — and its host page is a neighbour
  (2b).
- **No screen named, only a problem** („I can't find where to change a client's rate")
  → find the screen from the surface's router, its navigation and its feature folders,
  and say which you chose.
- **A folder of captures the note names** — a walk of a flow made outside the run, say
  — is read by the run itself, which writes what it shows into the note it belongs to, as
  it does for pasted screenshots, and handed to the agents by path. Unlike pasted
  screenshots, it replaces the run's walk of the flow it covers rather than adding to it:
  that flow's before captures are the folder's, and after the build the walker walks it.

## 2 — Capture

- **Where and as whom.** This tree's dev server, signed in with the surface's saved
  sign-in (`docs/engine/steps.md` → 2 → „Signing in"), as the account „Design-run
  instructions" name, else the one the owner gives when the sign-in is saved. A screen
  that differs by role is captured as each role it serves: signed in as one, captured,
  then signed in again as the next. `design-harness login <s>` replaces the tree's one
  saved state, which every capture tool of the run loads, so a capture as another account
  is taken only while no other agent of the run loads it — after Assessment B has returned
  and before Assessment A starts, or after the build — and the run signs in again as the
  account it started with before any other agent starts. A screen that renders differently
  by viewer (a record seen by its owner and by someone it is shared with) is captured as
  each viewer, or named unjudged at step 4 only when no account reaches it.
- **The viewports** are `surfaces.<s>.viewports`, unless „Design-run instructions"
  name a judging or phone viewport of their own, which then holds for the whole run.
- **Prefer the zero state** — what a new account sees, and what an account's data
  hides. The zero state is captured on the empty account „Design-run instructions" name
  for it, else on one the owner names when the sign-in is saved; with neither, it is
  named not captured, with why. An overlay's zero state is its state as it opens, on
  the account whose data opens it.
- **Reaching a state.** The run changes nothing outside the surface: a state gated on
  data is reached through the surface itself, as a user would reach it, or is one the
  project prepared before the run and „Design-run instructions" name (the account that
  holds it, and what the run should expect to see). Every change the run makes to reach
  a state is noted, set back afterwards through the surface, and the setting-back
  checked on a capture. A state that needs records the account lacks (a list long enough
  to fold its tail, an entry that repeats) is built through the surface on the empty
  account. A press that may write (a row's own button, a submit) is made on the empty
  account; where the state needs the run's account's data, the code is read first for
  whether the press asks before writing and how it is undone. **A surface whose records
  other people work on** (an internal tool over live data, a workspace shared with a team)
  is never edited to reach a state: such a state is one the project prepared, else it is
  named unjudged. A press that writes for several accounts at once, or that cannot be
  undone, is not made (a walk that finishes a task on its throwaway account aside): the
  screens behind it are named unjudged.
- **A flow that saves as it goes** — each step's button saves its answer, so a flow
  left half done keeps what was given — is written to by the walker, which presses its
  way forward (`docs/engine/steps.md` → 2 → „A sequence"). It is walked on the empty
  account; every value it changed is noted and set back through the surface afterwards.
  Where no account may be changed, it is named not walked. A finished flow's edit view —
  the flow reopened to change its answers — is captured where the diagnosis needs it,
  reached with the walker or with `app-shots` steps, never clicked through by hand (a
  file to attach aside).
- **A flow the walker cannot get through is a finding,** not only a part named not
  walked: where it stops on a step a user would go on from (a primary button that
  changes nothing), or a step's screen does not show what the flow's own code says it
  asks, a user meets the same wall. The steps behind it are captured with `app-shots`
  where no step sends, and named so in step 4. A stop on a field the walker leaves alone
  (a file to attach) is not such a wall.
- **A generated surface is captured on two accounts' data** — a thin one, with only
  what a new account enters, and a full one — because every section gates on that data,
  and a page judged only on rich data is judged for the few accounts that have it. How
  the thin account's surface is published is „Design-run instructions"'s; without it,
  the thin case is named not captured.
- **A problem about finding where a thing goes is captured at every door.** Type the
  user's own words for the thing (the words of the note) into every search they could
  start from — the surface's global search and each neighbouring screen's add or pick
  search — and capture what each offers, a miss included.

## 2b — Inventory the neighbours

The inventory agent's prompt carries this step with the engine's 2c and 2d; it returns the
tables below and three lists for the orchestrator: the overlapping neighbours, every
overlay and tab the screen can open, and the siblings.

- **Where else does this screen's data appear or get edited?** Answered in writing
  before diagnosis: the data the screen reads — its queries, its stores, the keys it
  fetches by — is traced to their other readers in the code, and the surface's router
  and navigation are read for screens whose names overlap. Every neighbour that overlaps
  is captured: one record, one place, across screens.
- **Then at field grain:** a table of every editable field the screen offers · the
  consumers of what it stores (the column, the answer's key) · where it is collected in
  context. A field, upload or record whose consumers all live elsewhere is a finding:
  collected there with write-back, it leaves this screen; not collected there, the
  proposal moves it. A field with no consumer is a finding of the other kind. Add a row
  for every read-only fact an import, a sync or an outside register can leave wrong,
  with where a person corrects it — a displayed fact with no editor anywhere is a
  finding. A consumer is not a licence: would the user fill this field on this visit,
  with what they have in hand? A project's own rule on where settings are placed and
  edited is read with this step where „Design-run instructions" name it.
- **The e-mails the screen sends, and those that open it.** Each press of the screen
  and of its in-scope overlays that writes (a send, a save, an invitation) is traced to
  the code it calls, and every e-mail that code sends is listed; then, where the
  surface's e-mails are built, every e-mail with a link to the screen's route. One row per
  e-mail („The surface's e-mails"). Where the screen sends none, or none opens it, the
  inventory says which in one line. An e-mail whose text the repository does not hold is
  listed here only where a press of the screen or of its in-scope overlays sends it, with
  where its text lives; one a schedule sends, whose links nothing in the repository shows,
  is left to the whole-surface run, and that one line names it so.
- **A generated surface skips 2b and the engine's 2c and 2d:** it edits nothing and
  opens nothing of its own; what its sections hold is the source surface's data, judged at
  3 → „Assessment A's reading".

## 3 — Diagnose

- **Assessment A's reading.** Besides the engine's prompt (`docs/engine/steps.md` → 3 →
  „Assessment A — design review") it gets „An app's screens" (above) and the sections of
  the implementation skill „Design-run instructions" name under step 3 — its method, its
  rules for writing in the interface — and nothing more of that skill. On a generated
  surface the words are the account's: a section that reads thin with the thin account's
  data is a finding about what the source surface asks the account for and what it fills
  in from data the account already gave, never a reason to invent text on the page. It
  also returns:
  - a one thing for each in-scope overlay and each step of a sequence, which the first-time readers
    are compared against (6);
  - per in-scope screen, overlay and tab, its labels as rendered — buttons, field labels,
    column headings, tabs, menu entries, status tags, its title — one list each, for step
    4's `--labels` reading;
  - each change of state a press on the scope makes without showing it — a row saved where
    the screen does not show it, a panel that replaces what stood there, a total that
    changes away from the field that changed it — as a finding whose fix may be motion
    (`docs/engine/fixes.md` → „Animate"), read from the captures before and after the
    press and from the code;
  - for each form in scope, and each overlay that takes over the screen, what no picture
    shows, read from its code (for these alone, in place of the engine's „Never judge from
    source"): when a field's error appears and when it goes, what takes an error off the
    screen, and where the keyboard focus goes as the overlay opens and closes. An error
    shown before the user has finished with the field, one that stays once the field is
    right, one a timer takes away, and a focus left behind the overlay or not given back
    to what opened it are each a finding with its file and line, its fix Harden;
  - with each structural proposal, the duplicate it removes and what it costs: the users'
    spatial memory, what they learned to find where it stood.
- **The e-mails' rows** (2b) are in Assessment A's prompt. It judges each e-mail as the
  step after the press that sends it (on a sequence, in the cognitive walkthrough, the
  step after its last) and each of its links as a way back onto the surface: does the
  e-mail tell its reader what happened and what, if anything, they must do, naming each
  thing as the screen names it; does each link open a route the surface serves, on a
  screen that carries what the e-mail asks for; is it written for its reader — the
  surface's user, or, for someone else (a client the user writes to), that reader. Its
  findings on an e-mail are grouped under the e-mail, as an overlay's are.
- **The first-time reader.** Beside Assessment A, one blind reading of the captures of the
  surface's states (step 2's list, the overlays included), in the list's order:
  `design-harness blind-read --surface <s> --question <scratchpad>/first-time-reader.md --out-dir
  <scratchpad>/first-time-reader "screens=<every capture>"`, the captures copied under neutral
  names first (`blind-read`'s usage says why). The orchestrator writes the question file, the
  one steps 4 and 6 use too: first the reader paragraph — as „Design-run instructions" give
  it, else written in the second person from `PRODUCT.md` → Users: the surface's user meeting
  these screens for the first time, the least experienced of its users (where the screens
  differ by role, the role the scope serves), who knows their own work but neither the product
  nor its vocabulary, naming no product (step 4's print says in one line that the paragraph
  was written from Users, where the instructions give none) — then a line naming the language
  of the screens (`surfaces.<s>.language`), then the question: per screen, in one sentence,
  what the screen is for and what they would do first; where their eye landed first; every
  element they cannot place; every phrase they had to read twice or cannot explain; every term
  they take for jargon; answered in English, the screen's words quoted as written. Each flag
  is a finding in the synthesis on the same footing as A's, whatever A found, and a flagged
  string the run keeps gets one line in step 4 on why. It is a reading of its own because A
  has read the records and the code, and a reviewer who knows what a label means reads past
  the place this audience stumbles. A generated surface has no first-time reader: its words are
  the account's.
- **The path reader.** The other readers judge the screens they are handed; none can
  notice that a user would never reach one. Beside Assessment A, one blind reader gets a
  task and the app's first screen, names what it would press, gets the next picture, and
  goes on until it says the thing is done here, gives up or runs out of steps:
  `design-harness find-path --surface <s> --base <dev server URL> --tasks
  <scratchpad>/find-path.json --reader <scratchpad>/find-path-reader.md --out
  <scratchpad>/find-path-before`, one walk per task, signed in as the account the
  everyday state is captured on (with `--viewport <the judging viewport>` where „Design-run
  instructions" name one of their own).
  - **The tasks, one to three.** A note that tells of something the user could not find
    or did not know how to do is the first, as the note tells it. The rest come from the
    moments the user comes to the scope's screen, one task for each moment it serves,
    from `PRODUCT.md` → Users, Product Purpose and Usage figures: their first days with
    the product (what they bring and enter to start), the routine they repeat, and a
    rarer event the product exists for (a warning it gives, a deadline it keeps), taken in
    that order where fewer fit. Each task the run writes carries the amount its moment
    brings, from the usage figures (below), in the user's words („about forty clients to
    add, each with a rate"); where the run lacks the figure, the task is written without
    one and the figure goes to the report (7). Each is written as what the user wants, in
    their everyday words, with the app's own names for it left out: a menu's word in the
    task gives the way away. Each starts where a signed-in user lands (`start` in the tasks
    file). A task the account holds no data for, or whose place is reached only after
    something is saved, is not used, unless it is finished (below).
  - **Finishing a task.** Where „Design-run instructions" name throwaway accounts or
    workspaces for walks that finish a task — made fresh by the project before the run
    and removed after, holding no real person's address, so that what a walk sends
    reaches no one: one for the walk before the build, one for the walk after — the
    reader finishes up to two tasks (the note's first, then in the order of the moments)
    in the „before" one, with `find-path … --finish`: it does the task start to finish,
    and its presses save. Each task it finishes is walked in a call of its own, one after
    the other, the note's first, since each saves into the account the next one walks
    (one call of several tasks opens every task's first page before any walk starts, and
    walks them at once); the order is noted with the tasks. A third task, and every task
    where no such account is named, is only found; where a task could have been finished,
    the report gives the bullet that would name the accounts (7). A walk that finishes is
    signed in as that account and reaches the workspace as the instructions say: a switch
    made in the app is each task's `prepare` in the tasks file. Where it is another account
    than the everyday state's, the walk is made while no other agent of the run loads the
    saved sign-in (2 → „Where and as whom"), before Assessment A starts, and the run then
    signs in again as before. Each account holds what the instructions say it is made with,
    the same records in both, so a task finished again after the build meets what it met
    before. A task it finishes gives the details the user would have at hand (what is
    printed on a box, a client's name), each a record the instructions say the account
    holds or a new one the task enters, so that the reader never has to guess them, every
    e-mail address, phone number or web address it gives being at `example.com`, so that a
    record a walk adds reaches no one either; a task that needs records they do not name is
    only found, as the everyday state's account. Where its moment brings many items it asks
    for two of them, the amount kept as what the user has in mind („you have about ten
    agencies to add; add these two now: …").
  - **The place is written down first**, in the run's notes and never in the tasks file:
    where each task is done and the ways there, from the inventories and the captures;
    for a task that enters several things, every way the surface offers to enter them,
    one at a time or several at once (a form of lines, an import).
  - **The reader** is told as little as a reader of `blind-read`: neither the rules every
    agent prompt carries nor the surface's go into its two files. Its file is the first-time
    reader's paragraph alone, without its language line and question, which the tool adds. It
    says what the records say of the user, and never an invented age or character, which adds
    no finding.
  - **Nothing a walk that only finds presses is saved:** the tool stops every request after
    a press that is not a read, so a press on a button that sends or saves changes nothing,
    and what lies behind it stays unjudged. Two ways of saving it cannot stop: over a
    WebSocket, and by opening an address. So a walk that only finds is not run where the
    code shows the surface saves over a WebSocket, and no walk is run on a borrowed account
    or on a surface whose records other people work on (2 → „Reaching a state"), whichever
    account is signed in; the report's „not judged" list then says so.
  - **A request that only reads.** An app may read with a request the tool takes for a
    save; the walk then ends on a press that shows something, naming the request. Where
    the code shows it only reads, that task is run once more with its path in `--reads`.
    Paths „Design-run instructions" name under step 2 are given from the start; the
    report gives the bullet that names the ones the run found, for the owner to add (7).
  - **What is a finding:** what the tool prints as one (a step the reader found very
    confusing, giving up, running out of steps, leaving the app, and in a walk that
    finishes, what the reader could not answer, but a detail the task should have
    given); a wrong turn, a page that is on no way to the place; a place it took for the
    right one that is not; in a walk that finishes, a „done" where the thing is not done:
    the orchestrator opens that walk's last picture, and where it does not show the thing
    done (the record not in its list, the invoice still a draft), the „done" is a finding
    with that picture; and, on a task that enters several things, a place that enters them
    one at a time where the surface has a way to enter several that the reader did not find.
    Each joins the synthesis on the same footing as A's, with the task and its picture. Its
    fix belongs where the reader went wrong: on the scope's screen it is a change like any
    other; in the navigation, a search or another screen it is a structural proposal, or
    the surface-wide one of 4.
  - **What is none:** a step it found slightly confusing, which is nearly every step; what
    a finishing reader says it is unsure of; a „cannot answer" about a detail the task
    should have given; the end of a walk that finishes at a step asking for a file to
    attach, which the reader cannot give, step 4 printing the task as finished up to that
    step; and getting there, or saying „done" where its last picture shows the thing
    done. Such a reader finds its way more easily than a person does, so a task
    it did is named with the number of its steps and the words that this says little,
    never as a strength, and never as the answer to a note that says the user could not.
  - A generated surface has none, as it has no first-time reader; nor has a run whose scope is a
    screen of the signed-out app.
- **A language without interface examples.** Whoever writes the run's lines
  first reads `<surfaces.<s>.records.copyExamples>/interface/<language>.md`, `<language>`
  being `surfaces.<s>.language`: real labels and short interface sentences from products
  first built in that language, so a line is written in the language's own interface
  idiom rather than translated from English. Where the file is missing or quotes no
  label, a background agent fills it, started beside Assessment A. It finds the products
  by a web search (companies founded where the language is spoken, never a product
  localised from another language) and reads each in a named `playwright-cli` session of
  its own, on what any visitor reaches without an account: a sign-up or sign-in form, a
  checkout or a booking form, a search with its filters, a consent dialog, and help pages
  that quote the product's screens. A form is read, never filled or sent. It quotes as
  rendered, never from a summarised fetch: thirty or more labels (buttons, field labels,
  column headings, tabs, menu entries, status tags) and a dozen interface sentences (an
  empty state, a message, a field's help) from three or more products, each with its URL
  and the date it was read, and each kept only where `design-harness evaluate-copy
  --surface <s>` passes it: the labels with `--labels`, one section per page read, the
  sentences as interface text, both with `--context` naming the product and the page and
  the writing rules step 4 names. The file is written in the run's tree before step 5 and
  committed with the run's work, or, where the run builds nothing, alone on the run's
  branch before the run ends, which is then merged like any other. The report names the
  file and the products it quotes, in one line. Where fewer than three products could be
  read, the file holds what was read and the report says so; where it stays empty, the
  lines are written without it and step 4's print says so in one line.
- **Usage figures.** When the answer depends on how the users use the surface — how
  many records they hold, in how many places, how often an act is done — the run uses
  the figures the owner gave: in the note, in `PRODUCT.md` → Usage figures or elsewhere
  in the records (Users, a principle), or in a record „Design-run instructions" name;
  and prints them with the diagnosis. A recommendation made without them says so and
  names the figure that would decide it, and the report gives it as a line for that
  section (7). A figure names no customer and leaves the project's internal and test
  accounts out. When the act under review shares its stored kind with another screen's
  writes (a count typed when a record is added and a recount; one kind of entry written
  from two places), a figure is used only split by origin: a total of both justifies
  whichever screen the run happens to be judging.
- **What the change needs** (`docs/engine/steps.md` → 3 → „Decide what the change needs").
  Each finding is mapped to the fix that builds it, inside the look the app has. Where the
  notes find the screen sound but flat („dull", „needs polish", „OK but") and Assessment A
  returned no page-level finding, the fixes are local: more presence for a colour already
  in the palette, motion where it informs, a richer picture, detail polish.
- **A structural fix** (the engine's rework of a screen, or a structural proposal) — where
  local fixes would leave the problem standing: a page-level finding, regions, an order or a
  mechanic that keep the user from the job, one record drawn in two places, an entry where
  nobody looks for it. The orchestrator designs it once, in the spec, and it is built: which
  areas the screen divides into and what each is for, which data leads, the density, the
  mechanics, every state it has. Nothing is drawn beside it and nothing is asked.
  - **What binds it:** „An app's screens", the frame the screen shares with its siblings,
    audience truths, honesty rules and the standing decisions the owner made as rules. How
    the screen is composed today is no constraint: its records are its history.
  - **One record, one place.** A fix that adds a surface for records the screen already
    lists is weighed against that list first: a second drawing of the same groups or
    columns is a duplicate, and the entry goes into the existing list itself.
  - **Real lists.** Every list is planned at the length a real run leaves — a step of
    per-row choices with as many rows as the capture account produces — never a tidy
    handful.
  - **The mechanics.** Where the user's notes leave open how the screen works (when work
    is saved, which action is the main one), the run decides, and step 4 prints the
    decision as an assumption with its reason. A gesture (drag, drop, reorder) is judged
    at step 6 on the moment after it completes — where the moved thing now is and what
    opened — beside the moment during it.
- **Where it moves.** Motion on an app screen only explains a change of state — that a
  thing was saved, where a new row went, what a press opened, a finding of Assessment A's
  on a change of state it answers (`docs/engine/fixes.md` → „Animate"). Motion that only
  decorates is left out.
- **A picture.** Where `PRODUCT.md`'s pictures' rules or „Design-run instructions" give the
  screen a picture (a completion, an introduction, an empty state) and it lacks one, the
  build puts in an approved picture of the nearest style in the image styles
  (`surfaces.<s>.records.imageStyles`); where the styles hold none that fits, the place is
  named in the report.

## 4 — Print the recommendation

- **New lines are read before they are printed.** The first-time reader reads the run's new lines
  first, with the same question file: the before capture of each screen a line goes on, the
  question listing its new lines beside the words they replace. A line it flags is reworded
  once, then printed with the reason it stands. Then:
  - **each new or changed sentence** — a lead, an empty state, a message — goes through
    `design-harness evaluate-copy --surface <s>`, which judges it by `PRODUCT.md` → Users
    and Voice; where the surface's `PRODUCT.md` has no Voice section, it is judged as
    interface text: `--context "<the screen, and who reads it>" --rules-file <the file
    „Design-run instructions" name for writing in the interface, else
    surfaces.<s>.records.product>` with `--rules-section` where they name a section, and
    the print says so in one line;
  - **each new or changed label** — a button, a field's label, a column heading, a tab, a
    menu entry, a status tag, a screen's title — is read with its screen, never as a
    sentence (alone, a label reads to the evaluator as a sentence missing its verb):
    `design-harness evaluate-copy --surface <s> --labels` with that same `--context`,
    `--rules-file` and `--rules-section`, whatever the surface's Voice, one section of the
    copy file per screen (an in-scope overlay is a screen of its own), its new or changed
    labels as lines and the screen's other labels as `~` lines, taken from Assessment A's
    lists, which the reader sees and does not judge.

  A FAIL — most runs read the sentence or the label as carried over from another language,
  or as written by a language model, naming the words — is reworded once, or printed with the
  reason it stands; the patterns are the evaluator's, and whoever writes the lines is never
  handed them or asked to sound human, rewording for them only a line a FAIL names. An `edit`
  naming words is reworded once from those words, or printed beside its line with the reason
  it stands. A label that clashes with another of its screen (one thing named two ways, two
  forms of address) comes back as an `edit` naming that label, and the rewording makes the
  screen agree. Where the `claude` CLI cannot run, the sentences and labels are printed unread
  and the print says so.
- **The path reader's tasks** are printed with the diagnosis, one line each: the task,
  whether it was finished or only found, how it ended, and its findings, findings that
  say the same thing once.
- **An e-mail's new lines** — its subject, its text, the words of a link or a button —
  are printed verbatim under the e-mail's name, beside the press that sends it, a
  changed link with the route it now opens. Its sentences and its subject go through
  `evaluate-copy` as above, with `--context` naming the e-mail, what sends it and who
  reads it, judged for that reader; the words of its links and buttons through `--labels`,
  one section per e-mail, its other link and button words as `~` lines. The first-time reader does
  not read them.
- **Copy on a generated surface.** The run writes only the surface's own fixed words
  (section headings, labels), which go through `evaluate-copy --labels` as the labels
  above do; an account's text is the account's, and the run's answer
  to thin content is a proposal for the source surface — what it asks, what it fills in
  from data already given — named in the report (7).
- **A line that states a fact of the product's domain** — why a step exists, what it
  changes, how often it comes round — is never written from memory: a background
  agent reads the source „Design-run instructions" name for that area of the product (a
  domain guide, a reference file), else the product facts
  (`surfaces.<s>.records.facts`), and returns the fact with the passage it rests on.
  Where that source is the product facts, `design-harness sync-check --surface <the
  project's site>` (the site's name, never this surface's) says whether they are behind;
  anything but `in-step` and `facts` goes to the report with what it printed
  (`docs/engine/steps.md` → 7). The run starts no refresh of the facts. The line says only
  that, in the user's everyday words, with the source's own framing of whether it is
  required or recommended, and a citation only where the surface's rules ask for one on
  screen. A fact the source does not hold stays out of the line and goes to the report as a
  question.
- **A surface-wide change found on a screen run** — a token, a rule every screen
  follows — is printed as a proposal for a whole-surface run, never built in a screen run.
- **Pictures stay still** unless `PRODUCT.md` lets the surface's pictures move.

## 5 — Build

- **The implementer reads**, besides what the engine's prompt names, „An app's screens"
  (above), the surface's `DESIGN.md` and the implementation skill and files „Design-run
  instructions" name under step 5, in full; with none named, `DESIGN.md` is its skill.
- **Its checks** are `surfaces.<s>.checks`, as the engine runs them.
- **The look as kept.** A detector finding (step 3's Assessment B, the implementer's run) is
  the look as kept where it is on a treatment `DESIGN.md` states and the screens show as built
  (a colour, a gradient, a glow, a blur, a face, a ground) and what it faults is that
  treatment being there, not a reading it fails (contrast, in every state the element can
  stand in and not only at rest; size; overflow; a state told apart). It is no defect at step
  3, is left unfixed and is named in the report as a finding on an exempt item
  (`docs/engine/steps.md` → 3 → „Assessment B"). No finding on an item of the „Refuse" list
  the project bans (`docs/engine/refuse.md` → „Earning an item") is the look as kept: that one
  is a defect. The implementer's prompt carries this bullet whole on every build.
- **An e-mail the spec changes** is edited where its row says the code builds it: the
  spec names the file, the e-mail's lines verbatim, each as it last stood, and the route
  each link opens, and the builder never sends it to check it. A change that removes,
  renames or moves a route rewrites, in the same build, every e-mail link to it the rows
  hold.
- **Motion the spec names** is listed one motion a line: the press that starts it,
  what moves, what it tells the user, its duration (`docs/engine/fixes.md` → „Animate"),
  and that under reduced motion the screen shows its end at once. The implementer builds it
  in CSS or the Web Animations API (the project's motion library only
  where it runs on them), which a `film` step holds and steps through; where the
  project's motion library draws frame by frame in a script, the spec names that
  motion so.
- **A surface-wide change** (a whole-surface run's) is the engine's three-part
  deliverable: the token source — the file „Design-run instructions" name, else the one
  the build finds the surface's tokens in (its theme module, its stylesheet's custom
  properties) — the rule in `DESIGN.md` (or the implementation skill) that documents the
  value, and the measurements redone with it (a colour's contrast with `design-harness
  contrast`).

## 6 — Verify

A miss any check below finds is fixed within the engine's fix rounds
(`docs/engine/steps.md` → 6).

- **A first-time reader per state** — the everyday state, the zero state and each in-scope
  overlay's first state; for a sequence, each step and the completion screen where it was
  walked — beside step 6's Assessment A: `design-harness blind-read --surface <s> --question
  <scratchpad>/first-time-reader.md --out-dir <scratchpad>/first-time-readers "s01=<its after
  capture>" "s02=…"`, one label per state under a neutral name (the key kept in the
  scratchpad), so each reader sees one screenshot and none of the spec, the acceptance
  criteria, the code, the records or the before captures. The question file is step 3's. A
  state fails when the reader cannot say what the screen is for; when what they would do first
  is not that screen's one thing (step 3's return names one for the screen, each in-scope
  overlay and each step of a sequence; the orchestrator compares, and the reader is not told
  it); or when they leave an element unplaced that is not a row of the user's own data or a
  standard control. A phrase they flag is information, the run's own lines having been read at
  step 4. A failing state is a miss whatever the acceptance criteria say. The readers are
  blind because Assessment A judges the build holding a spec that describes it, and a reviewer
  who knows what a screen is meant to show fills in what a user cannot. A generated surface
  has none (3).
- **Lightness and colour vision.** The capture agent, once the after captures are back
  (step 6, item 1), runs `design-harness vision <png>...` on the after capture at the
  judging viewport of every state the first-time readers read (on a generated surface,
  which has none, the states they would have read, on each account it is captured on),
  in lightness alone and as the two red–green deficiencies see it, and sets each state's
  capture with its views on one sheet (`design-harness option-sheet`, one per state); it
  also runs `design-harness contrast` on every colour pair the build added or set on a new
  ground, read from the build's diff of the token source and of the changed markup and
  styles, each custom property resolved to its value in the token source and each pair
  labelled (`label=#hex`) with what it is and where — text, a thin line, or a field that
  meets another, with its state — and returns the sheets' paths and the lines `contrast`
  printed. Step 6's Assessment A gets them beside its prompt and returns, per state,
  whether the state's one thing still leads in grey and every status, selection, error and
  chart series it shows is still told apart in each view, each miss with the view that
  shows it. One told apart by hue alone is a miss, fixed by a lightness step, a label or a
  shape: colour is never the only code (`docs/engine/fixes.md` → „Colorize"). Of the colour
  pairs, text or a thin line in one strong hue on another (a pair marked `hues ✗`) is a
  miss, and so are two strong fields that meet under the `ground` floor against each other.
  A miss on a colour `DESIGN.md` states takes a label or a shape where one tells the thing
  apart, and is otherwise reported open, with the view that shows it: a token's value
  changes only in a whole-surface run.
- **The path reader walks again** beside step 6's Assessment A, where it walked before the
  build: the same tasks, start and reader, into a folder of its own, one walk per task. A task
  finished before the build whose findings the build was to answer is finished again, in the
  „after" throwaway account (3 → „Finishing a task"), the tasks finished before it finished
  again first, each in a call of its own and in the order they were finished before, so each
  meets what it met before — once the after captures are back and before step 6's Assessment A
  starts where it is another account, the run then signing in again as before. A task only
  found before is found again, as before; a task finished before and not finished again is not
  walked again — its words name records of the throwaway account, which the everyday state's
  account lacks — and its findings, the build not being to answer them, are reported open as
  its walk before the build left them. A finding the build was to answer that is still there
  is a miss, and so is one on a screen the build changed that the before walk did not have;
  any other is reported open. A fix round walks again only the tasks it was to mend, a
  finished one only found, in the „after" account, which holds the records its words name.
- **What a form and an overlay do is pressed**, since no picture shows it: each finding of
  step 3 on when an error appears and goes or where the focus goes (3 → „Assessment A's
  reading"), and each form and each overlay that takes over the screen the build added or
  changed. The capture agent, in step 6, item 1, plays each with `design-harness app-shots
  --surface <s> --states <file> --out <scratchpad>/behaviour-after`: the overlay opened and
  closed, a `report` after each (it prints the focused field or button); a field filled
  wrongly and left, then put right, a `shot` at each moment; an error still there after a
  `wait` of ten seconds. It presses a send control only where `docs/engine/steps.md` → 2 →
  „A sequence" lets a form's error lines be reached, and nothing else that sends or saves;
  a form whose code saves a field as it is typed or left is not filled. The fresh agent
  that checks the before findings one by one gets what was printed and shot for these
  findings beside the after captures, and step 6's Assessment A gets all of it. A fault of
  these kinds the build was to answer, or on a form or an overlay the build added or
  changed, is a miss; any other is reported open. What could not be played so, Assessment A
  reads from the built code, and the report names it read, not pressed. Each fix round that
  touches one plays it again.
- **A walked sequence is walked again** in step 6, item 1: the walker on the same pages,
  into a new folder, both walks. They are the sequence's after captures and the check
  that the build left every walk running: a part the before walk got through and the
  after walk stops in (a label it pressed is gone, a step whose button now changes
  nothing) is a miss the builder fixes first. Each fix round that touches the sequence
  walks it again.
- **Each motion the spec names is filmed** in step 6, item 1, on this tree's dev server,
  signed in as the after captures are: `design-harness app-shots --surface <s> --states
  <file> --out <scratchpad>/film-after`, one `film` step per motion at the judging
  viewport, then once more with `--reduced-motion` into a folder of its own. The capture
  agent returns each film's folder with its `films` line; step 6's Assessment A gets each
  motion's line from the spec beside its two folders and returns, per motion, whether its
  frames show what the line says it tells, with the frame that shows it. A motion a press
  starts that sends, writes for several accounts at once or cannot be undone (2 →
  „Reaching a state") is not filmed: it is read from the built code and named not judged
  (7). A motion is a miss where its frames do not show what the spec says it tells; where
  its film counts animations under `--reduced-motion`; or where its film counts none and
  the code shows it built in CSS or the Web Animations API. One the code shows a script
  draws frame by frame, which a `film` step does not hold, is a miss unless the spec names
  it so (5), and is then named not judged (7). Each fix round that touches a motion films
  it again.
- **An e-mail the build changed is read again** in step 6, item 1, by a fresh agent
  that returns its row from the committed code. The orchestrator compares each line
  with the spec's and each link with a route the surface serves: a line that
  differs, or a link onto the surface that opens a route the surface does not serve, is
  a miss.

## 7 — Report

- **A generated surface's thin content** — the run to make on its source surface, its
  command's note naming what that screen should ask for or fill in from data the account
  already gave.
- **The path reader:** each task before and after, as step 4 prints it — a task step 6
  does not walk again with its walk before alone, „not walked again: the build was not to
  answer it", and its findings open —, and, where the run found requests that only read,
  the bullet for „Design-run instructions" → „2 — Capture" that names their paths; where a
  task could have been finished and none was, the bullet for the same heading that
  names the two throwaway accounts and how a run reaches them, for the owner to fill in.
- **Motion:** each motion the build added or changed, one line — what moves, on which
  press, what it tells the user — with a link, by its full absolute path, to its frames
  on one sheet (`design-harness option-sheet`, the film's frames with the
  reduced-motion film's last); a motion a script draws
  frame by frame in the „not judged" list, with why.
- **A surface-wide proposal** a screen run found: `/design-harness:improve-app` with
  nothing after it, the whole-surface run that would carry it.
- **A figure the run lacked:** the bullet for `PRODUCT.md` → Usage figures that would hold
  it, its number left for the owner to fill in, with the section's heading where the file
  has none.
- **The e-mails.** The „not judged" list names the look of every e-mail the run read
  (how it renders in a mail program, since no run renders one), and every e-mail whose
  text the repository does not hold that 2b listed (on a whole-surface run, the e-mail
  reader), with where its text lives. Where the e-mails were found by searching, the
  report gives the bullet for „Design-run instructions" that names where they are
  built, for the owner to add.
