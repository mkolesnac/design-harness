# Setup — a product UI's records

Read by a setup at its step 4 (`docs/engine/setup.md` → „Step 4 — The records") for a surface of
kind `ui`: U1 to U3, in order (for an app a creation gives a new look too), or for the new app a
creation makes „A new app", at the end. „The
brief" below is that doc's.

The surface's root, `<root>`, is `surfaces.<u>.root` (`<u>` the surface's name) in
`config show`'s output; each record below is written at its path there
(`surfaces.<u>.records.product`, `.design`, `.calibration`), which is the records folder
unless `recordPaths` puts it elsewhere. Its records are drafted from the code, and the
owner is asked only what the code cannot say.

## U1 — Read the app

From `<root>` and the project root, read: the README and any `CLAUDE.md` or `AGENTS.md` (the app's
own, then the project's); the routes (the framework's routes folder — the fixture's is `src/routes/`
— one entry per screen, and the navigation that links them); the sign-in page
(`surfaces.<u>.signIn`) and the roles or permissions the code checks, and whether one role is given
a navigation of its own in place of the main one, under a route of its own (a second area,
`docs/ui/second-area.md`: a team owner's view, an administrator's console); the token source and the
global stylesheet (custom properties, a Tailwind theme, a tokens file); the component library (its
button, input, table, card, dialog and navigation); the project's own design or writing guides where
the README or the `CLAUDE.md` names one; and where the app's e-mails are built (`docs/ui/core.md` →
„The surface's e-mails"): what the README or a `CLAUDE.md` says of them, else the folders, templates
and functions that build a message, found by searching `<root>` and the rest of the project for
where the code calls the service that sends mail — and each e-mail whose text the repository does
not hold (kept in a mail provider's dashboard, or in a database table a screen edits), with where it
is kept. Take notes, each with the file it came from; never run the app's own commands beyond
reading.

## U2 — Ask what the code cannot say

One `AskUserQuestion` call, or none where nothing is left to ask. A question the code has a reading
for (items 1 and 2) is not asked: its reading, marked „(from the code)", stands in the setup's
report, where a word of the owner's corrects it. In a creation of a site nothing here is asked: an
item with no reading is an Open line, and item 3 is what the owner answered of the app's pictures
(`docs/site/setup.md` → S1 → topic 8), open where the app has a sign-in page and that was not asked or was „Make
example pictures instead". The questions offer „Leave it open" last. Typing goes under „Other", as
`docs/site/setup.md` → S1 → „Typing goes under Other" says: each question's text says what to type
there, and a question with no reading and no other option offers „I'll type it under Other" before
„Leave it open".

1. **Who uses it.** „Who uses `<root>/`, and in which roles? Type your own under
   Other." — the code's reading (the roles it checks, the screens each reaches).
2. **What it is for.** „What is `<root>/` for — the one job its main screen does? Type
   your own under Other." — the code's reading (the landing route and what it shows).
3. **How runs sign in** — asked only where `surfaces.<u>.signIn` names a sign-in page.
   „When a design run captures `<root>/`, which account does it sign in as? To use a
   test account, type its e-mail and the name of the environment variable holding its
   password under Other." — „I'll sign in myself in the browser when a run asks
   (Recommended)". A password is never written anywhere: only the variable's name.

## U3 — Write the records

- **`PRODUCT.md`**, at `surfaces.<u>.records.product`, from `setup/templates/ui-PRODUCT.template.md`
  (the product schema, the sections `docs/ui/core.md` reads), every `{{…}}`
  replaced; grep it for `{{` — none may remain. Every path it writes is relative to the
  project root, whatever root the file U1 read it in uses (`<root>/docs/components.md`
  for the `docs/components.md` that `<root>/CLAUDE.md` names, `<root>/src/emails/` for its
  `src/emails/`). `{{productName}}` is the product's name
  (the README's, else the name the app's own screens show — a page title, the header's
  mark — else the `package.json` `name`); `{{surfaceNoun}}` „app" (or what the
  README calls it); `{{root}}` `<root>`; `{{date}}` today.
  - `{{users}}` — U2's first answer: one paragraph on who they are and when they use it,
    then one bullet per role with what it does where — the code's reading written with its mark
    „(from the code)" at the line's end.
  - `{{purpose}}` — U2's second answer, one sentence, marked so the same way.
  - `{{context}}` — where and how it is used (at a desk, on a phone), from the brief or
    the owner's words, else an `Open — needs the owner` line.
  - `{{usage}}` — the figures the brief or the files U1 read state (what a user
    brings when they start, how often the main job is done and how many each time), one
    bullet each, quoted with their file; else „None recorded yet: a run names in its
    report the figure it needs, for the owner to add." Nothing is asked for them.
  - `{{perceptionChecks}}`, `{{principles}}`, `{{binds}}` — what the brief or the
    project's own guides state as such, quoted with their file, else „None recorded yet:
    the owner adds them, or a run's lessons propose them (`/design-harness:lessons`)."
  - `{{craftBar}}` — the apps the owner's words name as the measure of this one, never asked for:
    one bullet each, `- <address> (picked by the owner, <today>)`, followed by ` — <the owner's
    reason>` where they gave one, the address in full; else „None recorded yet — the owner
    has named no app."
  - `{{instructions}}` — the whole-run bullets: one per file of the project U1 found
    that a run must read, naming the step that reads it — the app's mechanics (how it is
    installed, served and checked: its `CLAUDE.md` or README) at step 0, its writing
    guide at step 4 (by its section, where it is a section of a larger file); then, where
    U1 found the app's e-mails, one bullet, „**The e-mails** the app sends are built in
    `<each folder or file>`. `<Each e-mail whose text the repository does not hold, and
    where its text is kept.>` (from the code)"; then one
    bullet per second area U1 found, „**A second area: `<its name>`** (`<start route>`).
    `<The role>` works in it, in place of `<the main navigation>`. (from the code)", its
    name the one its own screens or navigation give it; „None yet." where there is
    none.
  - `{{stepRules}}` — where U1 found the component library's rules or an implementation
    skill: `### 5 — Build`, then one bullet, „The implementer reads `<file>` in full."
    (with the token source's path where U1 found one); else nothing. A file that serves
    two steps — a components guide holding the writing rules — is named in both
    places.
  - `{{capture}}` — U2's third answer: „The everyday state is captured as the owner's
    own sign-in: the owner signs in in the browser when a run asks." or „The everyday
    state is captured as `<e-mail>`; its password is in the session's environment as
    `<VARIABLE>`." (`docs/engine/steps.md` → 2 → „Signing in"); on „Leave it open",
    „Open — needs the owner: the account a run signs in as." (a run asks for it when it
    signs in); with no sign-in page, „Every screen is public: runs capture signed out."
- **`DESIGN.md`**, at `surfaces.<u>.records.design`, where the app has a look built (tokens, a
  stylesheet, components): one `general-purpose` agent writes it by
  `docs/engine/setup.md` → „`DESIGN.md`" (the absolute path of the doc and that section
  named), given `<root>`, the path to write (`surfaces.<u>.records.design`) and U1's
  notes on the token source, the stylesheet and the components; it writes `DESIGN.md`
  and nothing else and returns its assumptions. The setup waits for it: a surface's everyday
  section is filled once its `DESIGN.md` is written, so `{{designAbsent}}` finds it, and the
  report's „What Claude understood" lists the assumptions it returned. Where the app has no
  look built yet, no `DESIGN.md` is written.
- **The calibration gallery**, at `surfaces.<u>.records.calibration`: its `README.md`
  only — „# Calibration gallery", then one line saying the owner's reactions are filed
  here as pictures, one folder per verdict, made when the first picture is filed
  (`/design-harness:lessons`). No verdict folder is made.
- **No product facts, persona cards or readers' paragraphs**: they are a site's. A line
  of the app that states a fact of the product's domain rests on the source „Design-run
  instructions" name, else on the code (`docs/ui/core.md` → 4).
- **No interface examples**: `copy-examples/interface/` stays absent — the first
  product-UI run in the language fills it.

## A new app

For `/design-harness:create-app`, in place of U1 and U2. There is no code to read a user from, so the
app is understood from the owner's words, and what they leave out is drafted, never asked.

1. **What it is for** is read in the brief, the README, the product facts, the marketing site's
   `PRODUCT.md`, and the code of a backend the project has (its schema, its API). Only where none of
   them says it, one question: „What should the app do, and for whom? One or two sentences are enough,
   or the path of a file that describes it. Type it under Other." — „I'll type it under Other", then
   „Stop here for now": the job then returns that under `FOR THE CALLER:`, and the creation throws its
   record away (`design-harness run discard <its id>`) and ends with one line. „I'll type it under
   Other" picked with nothing typed is asked once more, then read as that.
2. **Drafted from that**, each line marked „(drafted by Claude, `<today>`)" where nothing states it:
   who uses it and in which roles, the one job its main screen does, where and how often it is used,
   on which screens, and its language (the site's, else that of the owner's words; where the plugin
   has no preset for it, `en` in the settings alone, the report saying that a preset is missing). No
   figure, price, customer or feature is drafted that no source names.
3. **The folder.** The framework's starter where the project holds one, used as it is. Else a new
   folder, `app` unless the owner's words name another (where it is taken, `web-app`, `web-app-2` and
   so on), made from the project root with the package manager the project uses:
   `npm create --yes vite@latest <folder> -- --template react-ts --no-interactive`; the project's own
   framework in place of React and Vite where its README, its workspace or the owner's words name one.
   The package's `name` and the page's `lang` and title are set, its packages installed and its build
   run once; a failing build is fixed before going on.
4. **The records** as U3 says, at the default paths in the app's folder, with these differences:
   „(from the code)" stands only on what a backend's code says; the craft bar is the apps the owner
   names, else empty; `{{capture}}` is „Every screen is public: runs capture signed out.";
   `{{stepRules}}` is nothing; no `DESIGN.md` is written, since the `app` job writes it with the
   look it builds.
5. **The settings**, then the everyday section: `docs/settings.md` → „Writing the settings", for the
   app alone (`--surface <s>`; any other surface is left to the command that is about it), with
   `--set <s>.kind=ui`, `--set <s>.signIn=null`, where the package has no `dev` script `--set
   <s>.start=<its own serve command, with {port}>`, and the language of item 2 where the detection
   differs, so nothing is asked.

The report prints what was drafted under „What Claude understood", in three or four lines, for the
owner to correct while the work goes on; a correction reaches the job as `docs/engine/create.md` →
„2 — Setup" says.
