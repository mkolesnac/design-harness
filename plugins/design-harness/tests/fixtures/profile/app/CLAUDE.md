# The app

A Vite app. Routes live in `src/routes/`, one file per route; the tokens every screen
uses in `src/tokens.css`; the rules of its components, the app's implementation skill,
in `docs/components.md`.

- **Installed** with `npm --prefix app ci` from the project root — once in the main
  tree, and once in every new worktree before its server starts.
- **Served** by `npm --prefix app run dev -- --port <port>`, and reached under the
  tree's own host name, `http://<tree>.app.localhost:<port>` (`node scripts/dev-url.mjs
  <tree> <port>` prints it where the server answers); checked by `npm --prefix app
  test`.
- **E-mails** the app sends are built in `src/emails/`, one file per e-mail, its header
  comment naming what sends it and who receives it. The payment reminder a client gets
  for an invoice past its due date (sent by a nightly schedule, and by the team view's
  reminder flow) is not in this repository: its text is kept in the mail provider's
  dashboard.

<!-- design-harness:everyday begin app: written by design-harness (text 7a8410e8), which rewrites what lies between these two lines -->
## Design work on `app/` outside a design run

`app/` is the design-harness surface `app`, a product UI. A folder in it whose
`CLAUDE.md` opens with `<!-- design-harness:site -->` is a website and no part of it: only that file
holds there. The surface's records say how it must look and read: `app/DESIGN.md`, the look as built, and `app/PRODUCT.md`:
who uses it, „What binds every design direction" and „Design-run
instructions". Paths here are relative to the project root. A design run
(`/design-harness:improve-app`) follows its own procedure and passes over this section, and so does
every change the owner asks for in a design run's session after its report, which
`/design-harness:lessons` files as that session's lessons; it is for every other piece of
work here.

- **Before changing anything a user sees**, read `app/DESIGN.md` and `app/PRODUCT.md` and build
  within them: a colour, a size or a spacing is a token of `app/src/tokens.css`, never a new literal value;
  a component is one the code already has.
- **A request about how something should look, read or work** goes through
  `/design-harness:improve-app <the screen> <the request>`: a design problem
  („this list is heavy"), a screen that does not do its job. Everything else is built here: a feature, a component, a new screen, laid out like the app's nearest screen of its kind. Where such a build needs a design decision the records do not settle, say so at the end of the reply, with the `/design-harness:improve-app` command that would settle it.
- **A change that adds or changes a token** edits `app/src/tokens.css` and, where `app/DESIGN.md`
  exists, its frontmatter, in the same change. A change the rules of `app/DESIGN.md` do not
  cover is named at the end of the reply, with the `/design-harness:improve-app` command that
  would make it.
- **Pages are looked at** with `playwright-cli` in a named session or a `design-harness`
  capture tool, never the owner's own browser.
- **A change to what a user sees is looked at before it is called done**, in the running
  app, by the session that built it. Where the project's own instructions ask for more, or
  name other sizes or another account, they hold.
  - **At 1440 × 900 and 390 × 844** (`playwright-cli resize <width> <height>`): every screen, dialog and
    drawer the change touched, as a screenshot that is opened and looked at, never judged
    from the code or a text snapshot. A change of words alone needs only this.
  - **Every new or changed control is pressed**, and what it opens or changes is looked at
    at the same sizes. One that saves is pressed only on a test account that `app/PRODUCT.md`
    → „Design-run instructions" or the project's instructions let a run or a session
    write to, and what it changed is set back; with no such account it is not pressed. One
    that sends something to a person, pays, or deletes a record this session did not make is pressed
    only where a confirmation comes first, and the confirmation is cancelled.
  - **The empty state and a failure**, for every change but one of words alone: nothing
    entered yet, or nothing found; and the load or the save behind what changed failing,
    also where the screen it then shows is older than the change. One the account does not
    show is fed to the page: `playwright-cli route` answers the request with nothing, or
    with an error.
  - **A fault is fixed, and the place looked at again**: something cut off, overlapping,
    out of reach, missing or unexplained, a control that does nothing, a break with
    `app/DESIGN.md`. The reply ends with a line or two: what was looked at, what that led to
    fixing, and what could not be looked at or pressed, with why.
- **When the owner corrects a design** („make it quieter", „the empty state should say
  X"), the reply that makes the correction ends by offering `/design-harness:lessons
  app`, so the correction reaches the records.
<!-- design-harness:everyday end app -->
