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

<!-- design-harness:everyday begin app: written by /design-harness:init, which rewrites what lies between these two lines -->
## Design work on `app/` outside a design run

`app/` is the design-harness surface `app`, a product UI. Its records say how
it must look and read: `app/DESIGN.md`, the look as built, and `app/PRODUCT.md`:
who uses it, „What binds every design direction" and „Design-run
instructions". Paths here are relative to the project root. A design run and
`/design-harness:sync` follow their own procedures and pass over this section, and so does
every change the owner asks for in a design run's session after its report, which
`/design-harness:lessons` files as that session's lessons; it is for every other piece of
work here.

- **Before changing anything a user sees**, read `app/DESIGN.md` and `app/PRODUCT.md` and build
  within them: a colour, a size or a spacing is a token of `app/src/tokens.css`, never a new literal value;
  a component is one the code already has.
- **A request about how something should look, read or work** goes through
  `/design-harness:improve app/<route> <the request>`: a design problem
  („this list is heavy"), a rework, a new screen designed from a brief. Everything else is built here: a feature, a component, a screen whose design the request does not ask for, laid out like the app's nearest screen of its kind. Where such a build needs a design decision the records do not settle, say so at the end of the reply, with the `/design-harness:improve` command that would settle it.
- **A change that adds or changes a token** edits `app/src/tokens.css` and, where `app/DESIGN.md`
  exists, its frontmatter, in the same change. A change the rules of `app/DESIGN.md` do not
  cover is named at the end of the reply, with the `/design-harness:improve` command that
  would design it.
- **Pages are looked at** with `playwright-cli` in a named session or a `design-harness`
  capture tool, never the owner's own browser.
- **When the owner corrected a design in this session** („make it quieter", „the empty
  state should say X"), offer `/design-harness:lessons app` before the session
  ends, so the correction reaches the records.
<!-- design-harness:everyday end app -->
