# The design-run steps — shared by every surface's procedure

Read at step 0 by every design run: an improve run (`docs/engine/improve.md`) and each job of a
creation that builds something (`docs/engine/create.md` → „The jobs"). This file holds the steps a
run takes, in order. The procedure of the surface's kind (`docs/site/` for a surface of kind `site`,
`docs/ui/` for `ui`, `docs/readme/` for `readme`; „the procedure" below) adds to them or replaces
them under the same step numbers and section names; where it is silent, the step here applies as
written.

**A surface's particulars live in its procedure and its records**, so no run reads another
surface's, but for three passages, and applies nothing else of them: the opening of an app's „A
second area:" bullets, which `docs/engine/improve.md` matches a note against; `PRODUCT.md` →
„Design-run instructions" → `### 2 — Capture` of another surface whose screens the run captures, for
the variables that hold its account's credentials (2 → „Signing in"); and what
`docs/engine/setup.md` → „The everyday section", item 1, fills another surface's section from (5 →
„The everyday sections"). What a project adds to the procedure for one surface it writes in that
surface's `PRODUCT.md` → „Design-run instructions" (step 0).

Paths written `skills/…`, `agents/…` and `docs/…` are under the plugin root; an agent is handed a
doc by its absolute path (`design-harness docs path <name>`; `design-harness help` prints the root
on its last line). Settings, records and the plugin's defaults are named by their path in the output
of `design-harness config show` (`surfaces.<s>.records.product`, `surfaces.<s>.checks`,
`defaults.images.clipCap` …), `<s>` being the run's surface; step 0 resolves them.

The design judgement is the plugin's own: the assessments (`docs/engine/assessments.md`, with
`docs/engine/refuse.md`), the fixes the builder follows (`docs/engine/fixes.md`) and the methods
beside them (`docs/engine/methods.md`), each read by the section named where it is used, a method's
with the three rules that open its file. Judging rules live there and in the surface's `PRODUCT.md`
(`surfaces.<s>.records.product`), never here.

## A creation's jobs

A job of a creation (`homepage`, `page <page>`, `app`, `readme`) takes these steps too, and differs
from an improve run only here and as `docs/engine/create.md` says. It asks nothing but the one
question its creation gives it (the message and the look, for `homepage`; the top picture, for
`readme`) and a sign-in the session lacks (2; a `page` or an `app` job not even that): wherever else
a step asks or leaves a choice open, it takes its recommended answer and says so in its report, with
the runner-up. What only the owner can decide or give goes into its report's `FOR THE CALLER:` part
(`docs/engine/deputy.md`), one „what needs the owner" line each: the decision, the job's
recommendation, and the rule or fact it turns on. It works in the creation's worktree, saves as it
goes (`docs/engine/saved-run.md`), merges nothing and files no lessons: the creation does both.

## The records and the context

- **The design record is the surface's `DESIGN.md`**, `surfaces.<s>.records.design`, in the format
  `docs/engine/setup.md` → „`DESIGN.md`" gives. A build that changes what it describes rewrites that
  description (5 → „Named deviations"); a change to product behaviour goes where the procedure says.
  No other design file (a design.json, a direction contract) is left in the repository. The
  critiques' records are kept in the `.design-harness/` folder of the project root
  `critique-storage` resolves from the folder it runs in, untracked (step 0's `config show` has git
  ignore the folder).
- **Context:** run `design-harness context` once, with no `--target` (but `--target .` at a
  monorepo's root, where it would list the workspaces instead), from the surface's root
  (`surfaces.<s>.root`), so it resolves that root's `PRODUCT.md` and `DESIGN.md`: the product truth
  a judgement binds to and the look as built today. In a worktree that is the one compound command
  „Who does what" allows, `cd <the surface's root, written out> && design-harness context`. Then
  `cd` back to the root of the tree the run works in before the next agent starts, since subagents
  start in the session's current directory. A file too long to inline it names instead
  („DOCUMENT_NOT_INLINED"), so each agent these steps say reads them gets their paths in its prompt
  and reads them itself. A surface with no `DESIGN.md` yet has no recorded look: the agents are told
  so, and judge the build as it stands; step 4's print says so.
- **Nothing of Impeccable's own is run but its in-page detector**, which `design-harness
  detect-overlay` loads: no other skill, command, engine or file of it.

## Who does what

**The session the owner typed the command in conducts the run, and does none of it**
(`docs/engine/conduct.md`): the run is done by its **deputy**, a background agent that reads these
docs and follows them (`docs/engine/deputy.md`), or, where agents cannot start agents, by that
session itself. Either is the **orchestrator**, „this session" and „the run" of the procedure. What
a deputy cannot do itself — ask the owner (`AskUserQuestion`), tell or show them anything, enter or
leave a worktree, start a server in the background, start another job — it hands to the conductor
(`docs/engine/deputy.md` → „What only the conductor can do"), and the procedure reads each as done
where it says.

The orchestrator keeps what is the judgement the owner is shown: the scope and the owner's notes,
the list of states to capture, which overlays are in scope, the synthesis, the recommendation, the
spec and the report. Everything that is reading code, driving a browser or writing files goes to a
background agent (Agent tool, `general-purpose`) — unless the procedure names an exception — whose
prompt is self-contained (the agent has not seen this conversation) and whose return is short: file
paths with one line each, or a written table, never a transcript. Agents never call `EnterWorktree`;
they work in this tree, on its port and (where the surface signs in) its account. Every agent prompt
carries these three rules verbatim — a blind agent's too (0 → „The surface's own rules"), save a
reading run through `design-harness blind-read`, whose reader runs no command and whose question
file is the procedure's alone:

- **Wait for your own commands before you return.** Run each command in the foreground with a
  timeout long enough for it — several at once as separate calls in one message — and never end your
  turn while a command you started in the background is still running (a server a passage has you
  start for your own captures, `design-harness static-server`, is started in the background and
  stopped before you return): the end of your turn is your return.
- **The dev server is the orchestrator's.** Where a dev server's URL you were given does not answer,
  return at once, saying so and naming what you could not do; never run a surface's `start`, and
  never start a server in its place (a `design-harness` tool that serves what it needs inside its
  own command is not one).
- **Look at a page only through a `design-harness` tool or `playwright-cli`.** A capture, a check of
  what a page shows or a state probed by hand is taken with the `design-harness` tool that does the
  job, called with `--surface` and the surface whose page it looks at — the run's (also for a page
  no surface serves: a craft-bar site, a scratchpad mock), or another surface a step captures (2) —
  (`mock-shots`, `app-shots`, `site-walks`, `measure` and `detect-overlay` drive `playwright-cli`
  and, against a `ui` surface's server, load its saved sign-in; `page-text` and `page-mock` read the
  served markup with no browser and no sign-in, so a signed-in screen's words are read from its
  capture), else with `playwright-cli` itself in a named session of your own — on a signed-in
  screen, the one `app-shots --session <name> --keep-open` left open — closing only that session
  (`playwright-cli --help` lists its commands). Reading a status or a served file that is not a page
  (a redirect, a stylesheet) is not bound by this rule. Never Claude in Chrome or another tool that
  drives the owner's own browser, whatever a reference you were handed says of „the live site" or
  „browser automation".

Once the run sits in a worktree (step 1), every agent prompt — a blind agent's too, a `blind-read`
question aside — also carries these two rules verbatim:

- **In a worktree, write every shell command plainly — literal arguments, one command per call.** A
  value computed at run time (`$(…)`, a loop variable — a variable of the environment named as a
  credential, 2 → „Signing in", aside) or a compound pipeline is what a worktree's isolation guard
  cannot prove stays inside the tree. The one compound allowed is a command the procedure runs from
  a folder of the tree other than its root: `cd <that folder, written out> && <the command>`, in one
  call.
- **In a worktree, write a file's content with Write and Edit — never by hand through the shell**
  (`echo >`, `cat <<`, `sed -i`, `tee`, a script of your own that writes). Every command the
  procedure names runs as named, with its paths written out, and writes, moves or removes what it
  does. Files outside the tree, such as the scratchpad, are not bound by this rule.

An agent that starts agents of its own copies these rules, and the surface's rules its own prompt
carries, verbatim, into each of theirs.

The agents every run has — the procedure adds its own rows and extends these:

| Agent | Step | Starts when | Returns |
|---|---|---|---|
| Inventory | 2b–2d | step 1 is done | the written inventories |
| Detector (Assessment B) | 3 | step 1 is done | the detector's findings and overlay screenshots |
| Capture | 2, 3, 6 | step 1 is done (the surface's own states); again with the inventory's states; again after the build | capture paths, one line each |
| Design review (Assessment A) | 3, 6 | captures and inventories are back | its return (`docs/engine/assessments.md`); in step 6, each criterion and the before/after verdict |
| Plan agent (structural only) | 5 | step 4 is printed | the phased spec's path and summary |
| Implementer | 5 | step 4 is printed, or on a structural build the plan agent (then the previous phase's implementer, or every one of the phases built side by side before it) is back | files changed, check results, the pieces its detector run did not overlay, the detector findings it left unfixed |

**What runs together.** After step 1, the inventory, detector and first capture agents start at
once, in one message. The capture agent is resumed with the states the inventory adds; the design
review — and beside it the agents the procedure starts with it — starts when both are back. Nothing
else runs in parallel unless the procedure says so, since two builders in one tree would edit the
same shared files. How a deputy starts agents that work at the same time: `docs/engine/deputy.md` →
„The rest".

**What the orchestrator reads itself:** the agents' returns, one side-by-side sheet per decision,
and only the single screenshots a finding or a miss points at — at most four per response. It waits
on its agents' completion notices (a deputy as `docs/engine/deputy.md` → „Waiting on your agents"
says), never on a timed wake-up (`ScheduleWakeup`).

## 0 — Scope and the user's notes

`docs/engine/improve.md` or the creation has named the surface, and the procedure reads the scope.
Then:

- **The settings file is current.** The plugin writes `design-harness.json` itself. Run
  `design-harness config show` from the project root: it checks the file and every record it points
  to first, and has git ignore the folders runs write into a tree (`docs/settings.md` → „Checking
  it"). Where it fails saying the file is missing, is version 1 or is out of date, write it as
  `docs/settings.md` → „Writing the settings" says — the owner is asked only what the detection is
  unsure of — and run it again. Another surface's missing records are only a warning, and never stop
  the run.
- **Resolve the settings once.** From the project root run `design-harness config show --surface <s>
  --port auto` (`--port auto` picks the free port `{port}` stands for in `surfaces.<s>.start`,
  `surfaces.<s>.url` and `surfaces.<s>.checks`). Every step below names settings, records and
  defaults and takes their values from this output; nothing re-reads `design-harness.json`. **The
  project's other surfaces** are read once beside it, from `design-harness config show` run without
  `--surface` — each surface's `kind` and `root`, never its url lines, whose `{port}` is not this
  surface's. Where step 1 then enters a worktree, both commands are run once more inside it, since
  the paths, `{tree}` and the dev server's URL are that tree's; their output replaces this one.
  Settings that do not resolve (the command exits non-zero, naming the key) stop the run here with
  that message. A step that captures another surface `<u>` (a marketing site's pictures of the
  product) resolves it when it first needs it, with `design-harness config show --surface <u> --port
  auto` run in the run's tree once this surface's server answers (so its port is another), and finds
  or starts `<u>`'s server as step 1 → „The surface's dev server" says, for `<u>`. Where `<u>` has
  no records yet, `--surface <u>` is refused: the command is run without it, its `surfaces.<u>.…`
  lines read; where the run starts `<u>`'s server, it waits for it with `curl -s -o /dev/null
  --retry 45 --retry-delay 2 --retry-connrefused <its URL>` (its Bash `timeout` `150000`) in place
  of `--wait` (with a `urlCommand`, for `http://localhost:<that port>`, the URL then read from
  `config show --port <that port>`). A server the run started for another surface is stopped before
  the report (7), once no step left needs it.
- **The surface's own rules.** Read `PRODUCT.md` → „Design-run instructions"
  (`surfaces.<s>.records.product`) now and hold it through the run: a bullet outside a step's
  heading binds the whole run (or, where it names the steps it binds, those steps); a rule under a
  `###` heading naming a step (`### 3 — Diagnose` …) is part of that step of this file and is read
  with it, by whoever reads the step; a file of the project the section names is read where it says.
  A value the section states for something the plugin has a default for — a viewport, a cap, a
  freshness (`docs/settings.md` → „The plugin's defaults") — replaces that default for the run, in
  every step; a viewport so named is passed with `--viewports` to every capture tool that takes it
  (`app-shots`, `mock-shots`, `site-walks`, `measure`, `detect-overlay`), and „the judging viewport"
  or „the phone viewport" then means it. **The rules travel with the work:** an agent has not seen
  this conversation, so every agent prompt carries the section's whole-run bullets verbatim, and the
  rules under the headings of the steps the agent works in, with the files they name by path — save
  a blind agent's: an agent whose prompt the procedure lists whole, as one that „gets only" what it
  reads (the site's copy reader and writer, `docs/site/copy.md`; the agent that checks the before
  findings, 6, item 2; every reader run through `design-harness blind-read`) gets only what its
  passage gives it, since a rule it has read is what its reading must not have seen. A rule reaches
  a blind reading only where the rule names that reading.
- **The route is the entry point, not the boundary**, for a run on the whole surface: merging a page
  with another, removing one, moving a block to another page, renaming a navigation entry are
  legitimate outputs; step 4 keeps them in their own tier, each built only when the run recommends
  it and the procedure lets it. A run with a note builds only what the note asks, within the page or
  screen it is about (where the note is about finding something, or a task that crosses screens, the
  screens on that way); what it finds beyond that is reported open.
- **The user's notes are findings already made, read last.** Write each note down as a numbered item
  before capturing anything, and print under each, in one line, how the run reads it: what it will
  change and what it will keep — a message, not a question, so a note
  read too literally („quieter" taken as flat, „stricter" as contained) can be corrected before the
  work it shapes is built; a reading the user corrects is the note from then on. Then keep the notes
  out of the diagnosis agents' prompts: a critique that starts from the user's list becomes a
  fix-list for it and judges everything unnamed against a design already bent toward it. After the
  diagnosis returns, take the notes one by one: the finding that covers it, or the change that
  answers it. A proposed solution in a note is a note to answer, the run's own design deciding how.
  Where the obvious fix for a note would hurt something, say so and build another answer — never
  drop the note. A note outranks a finding it conflicts with but never narrows what was judged. A
  note left unanswered, or answered by a change the user would not see on the screen, is a failed
  run (saying what already answers it, and where to see it, is an answer).
- **Pasted screenshots** are seen only by the session the owner pasted them into, never by a
  subagent. The conductor's description of each, one line, stands among the owner's words; the run
  writes what each shows into the note it belongs to. They add to the capture, never replace it.

## 1 — Worktree and context

A creation's job skips the first two items: it works in the creation's worktree, whose start is
`docs/engine/create.md`'s.

- **What the run works on must be committed.** A worktree holds only what is committed, so a run
  about to enter one first reads, in the tree the session sits in, `git status --porcelain
  --untracked-files=all` for the whole project. The run ends where that lists the surface's record
  `product`, `identity` or `design`, or a file the scope is drawn from: its page or screen, or the
  README; a component, layout, stylesheet, data file or picture that one uses; for the whole
  surface, any page's or screen's. One line names those files, and the settings file with them
  where that list holds it, says that they are to be committed first, and gives the command to type
  then: the one the owner typed, its words with it. Any other file stops nothing: one only another
  page uses, a test, a `CLAUDE.md`, the settings file alone („Isolation", item 4), the product facts
  and the voice digest, which a run reads as committed.
- **Isolation.** The run **enters a worktree now** (`EnterWorktree`, named for the surface and the
  scope, e.g. `improve-homepage`; `improve-homepage-2`, and so on, where a worktree of that name, or
  a branch named so or `worktree-<that name>`, which `EnterWorktree` makes, is there already, as
  `git worktree list` and `git branch --list '<name>' 'worktree-<name>'` show: a name already taken
  can put the run into another run's tree) unless this session already sits in one, in this order. A
  worktree that an earlier design-harness command of this session entered is no such one: it is left
  first (`ExitWorktree` with `keep`, its branch named in the report where it is not merged).
  1. Before entering, it reads the commit the session sits on (`git rev-parse HEAD`).
  2. It enters. The new worktree starts where Claude Code's `worktree.baseRef` puts it — by default
     the remote's default branch, not that commit: where the new tree's `git rev-parse HEAD` differs
     from it, the orchestrator moves the new branch to it itself (`git reset --hard <commit>` in the
     new tree, the commit written out), so the run designs on the tree it was started from.
  3. A creation saves the new worktree: `design-harness run save --entered-tree`
     (`docs/engine/saved-run.md` → „Saving as the run goes").
  4. Where step 0 wrote the settings file and no setup has committed it since
     (`docs/engine/setup.md` → „Step 5 — Check, report and commit"), the new worktree does not hold
     it: the run writes it there the same way — `design-harness setup --yes` with step 0's
     `--surface`, `--set` and `--drop` — and commits it on the run's branch, its first commit. The
     merge (7) puts the main tree's copy aside and brings it back; where the owner has changed it
     since, the merge does not go through, and the report says what that copy needs: one step 0
     created is deleted, a tracked one is restored (`git checkout -- design-harness.json`).
  5. It runs step 0's two `config show` commands once more inside it.

  Everything the run does from here happens in that tree, on its own branch, until 8 → „The worktree
  goes once the work is done".
- **The surface's dev server.** The run first asks for its URL: the resolved `surfaces.<s>.url` line
  of step 0's `config show` — what `surfaces.<s>.urlCommand` prints, where one is set, else
  `surfaces.<s>.url` with its placeholders filled. Where the line holds a URL and a server answers
  there (`curl -s -o /dev/null <url>` exits 0), the run uses it (a `url` of null, its `urlError`
  set, is nothing answering). Otherwise it starts the server itself: `surfaces.<s>.start` as that
  same output fills it, from the project root, in the background (Bash `run_in_background`, its
  `timeout` set to two hours, `7200000`: a background command is stopped when its timeout runs out),
  and waits for a server to answer, for at most 90 seconds, in one command that waits by itself:
  `design-harness config show --surface <s> --port <that port> --wait 90` (its Bash `timeout` above
  the wait, `150000`), which resolves the settings again until a server answers, and exits non-zero
  where none does; its output replaces step 0's.
  - **Its dependencies.** Where they are missing in this tree (a new worktree holds none of the
    files git ignores), they are installed before the server starts — as the surface's „Design-run
    instructions" say they are installed (another surface's: under `### 2 — Capture`), else with the
    package manager `surfaces.<s>.start` runs (`npm ci`, `pnpm install --frozen-lockfile` … in the
    folder of its lockfile).
  - **Where it does not answer** after the wait, the run stops here: it stops the command it
    started, removes the worktree it entered at this step (`ExitWorktree`), and says the command,
    what it printed last, and what `config show` printed for the URL (its `urlError`, where
    `urlCommand` failed). Where a surface's `start` is null and nothing answers at its URL, the run
    stops here at once, saying so.
  - **It ends when its timeout runs out**, two hours after it was started: so a step that needs it
    after a question to the owner or after any agent returns, and the report's preview link, first
    checks that it still answers, and where it does not, the run starts it again as above, on the
    same port; a capture that failed on it is taken again, and an agent that returned because it was
    not answering is resumed. Where such a restart does not answer within the wait, the run goes on
    without that server: the step that needed it names what it could not capture or check (not
    judged), and the report gives, in place of the preview link, the command that starts it and what
    it printed last. Of the notices that a server has ended, only one is answered: that of the
    preview's, after the report, with one line — the preview has stopped, and the command that
    starts it again.
  - **It is the run's to stop**, before the report (7), unless the report's preview link points at
    it: then it is left running, and the report gives its port, how to stop it (stop the process
    listening on that port, or end the session), the time it stops by itself and the command that
    starts it again, from the tree's project root.

  Every step below that names „the dev server" means the URL that answered.
- Run the context command (above, „The records and the context") and note what it reports.

## 2 — Capture

**The orchestrator writes the state list; the capture agent takes it.** Which states matter is the
judgement — a capture agent left to choose captures the states it thinks of — so before spawning it,
write every state to capture, by the rules below and the procedure's: surface, state, how to reach
it, account, viewports. The agent captures exactly that list, plus any state it found it could not
reach (named, with why), and returns one line per file. When the inventory comes back, send the
agent (`SendMessage`) the second list: the states the inventory adds (the procedure's step 2b says
which). Copy the rules below and the procedure's into its prompt, „Signing in"'s rule on credentials
included.

**The browser.** Every look at a page goes through the plugin's tools or `playwright-cli`, as the
third rule every agent prompt carries says („Who does what"): the owner's own browser gives a
screenshot at its window's size, with their zoom, extensions and sign-ins, and is the one they are
working in. The plugin's `refuse-chrome` hook refuses Claude in Chrome's tools in a project with a
settings file; any other such tool is ruled out by this rule alone.

Captures go to the scratchpad: a creation's job's run folder (`docs/engine/saved-run.md` → „Saving
as the run goes"), an improve run's own folder in the session's scratchpad
(`docs/engine/improve.md`). A `playwright-cli` session of the agent's own is `resize`d to the
judging viewport of the surface it looks at (the run's surface's for a page no surface serves)
before judging. Where a worktree's isolation guard refuses `playwright-cli eval`, inline `run-code
"async page => …"` replaces it; a script too long to quote goes in a scratchpad file, written and
run (`run-code --filename=<file>`) in one message. The capture tools print their usage when run with
`--help`; never a hand-written loop, script or sign-in in their place. **Every `design-harness` tool
whose usage names `--surface` is called with `--surface <s>`** (`--surface <u>` where a step
captures another surface `<u>`), whether or not a procedure writes the flag out, so its defaults
(the viewports, the framework's dev strip, the records it reads) are those of the surface it is
called for:

- a served mock or a set of the surface's pages: `design-harness mock-shots`;
- a route state by state: `design-harness app-shots` (a field is filled by its label, its
  placeholder, or its role and name, `nth` picking among fields that share one, and a `measure` step
  prints an element's box in that state; a `shot` step writes a screenshot at that moment of a flow
  and a `report` step prints the focused field, the open dialogs' text and values, toasts and lit
  rows then, so one states file covers a flow's several moments; `--session <name> --keep-open`
  leaves the session open for a flow that has to be probed step by step);
- an element's box, gap or computed style, whether a page scrolls sideways at any width (`--overflow
  --sweep 320-1920:8`), and whether it holds its composition on a window 640 px wider (`--hold`):
  `design-harness measure` (a folder of mocks passed as its first argument, as to `mock-shots`;
  `--lines` for where each line of a heading's text sits);
- a region of a capture (one section, the page from the hero down to a given section):
  `design-harness crop` from the box `measure` gives;
- a page's interactive parts — its forms, its step-by-step flows, the header's menus, its disclosure
  widgets: `design-harness site-walks --pages <the pages>`, the walker. It finds the parts itself,
  walks each form and flow twice from its first screen — the first option at every choice, then the
  last — filling its fields with plausible values, shooting every screen at the viewports, and opens
  the menus and the folds. It never presses a control that would send data off the page. It prints
  one line per file, then a manifest: what it walked, and every part or rest of a walk it could not
  get through, with why („sent state not walked", „no screen change after the primary button", „the
  primary button leaves the page: a link, not a flow", „hidden at this width").

**Signing in.** A `ui` surface whose `surfaces.<s>.signIn` names its sign-in page is captured signed
in: every tool above run with `--surface <s>` against its server loads the surface's saved sign-in
for this tree (`docs/settings.md` → „The saved sign-ins") before its first page. Before any agent
that captures this surface is spawned, the orchestrator makes sure one is saved, once per tree and
surface; where `<stateDir>/sign-in/<tree>/<s>.json` exists (`config show` gives `stateDir` and
`tree`), nothing is asked — save where the procedure asks whose sign-in it is and neither this
session nor the saved run's notes say (a site's pictures of the product: `docs/site/app-pictures.md`
→ „Its sign-in"):

- **The account** is the one the procedure names (for a site's pictures of the product, the demo
  account the owner names). Its credentials come from the session: the variables of the environment
  the captured surface's „Design-run instructions" name for that account (under `### 2 — Capture`),
  or what the owner told the session for this tree. Where the session has none, ask the owner once
  (`AskUserQuestion`: the account's e-mail and password, or „I'll sign in myself in the browser"); a
  creation's `page` job asks nobody, takes no capture of the app and goes on without. Never write
  the credentials down — not in the scratchpad, a states file, the report or a record; where the
  session has them as variables, pass the variables, not their values (`--user "$<VAR>" --password
  "$<VAR>"`).
- **Sign in** with `design-harness login <s> --base <the surface's URL> --user <u> --password <p>`;
  with the owner's „I'll sign in myself", `design-harness login <s> --base <URL>` run in the
  background — a headed browser opens on the sign-in page, and the state is saved once the owner has
  signed in. A failed sign-in exits 2 with the page's text and its error message: show it to the
  owner and ask again once. Where no sign-in was saved for this tree before, the run's report (7)
  says in one line that one was saved, and as which accounts (each by its e-mail; never a password).
- **A tool that stops with exit 3** has no saved sign-in for this tree, or the app has expired it (a
  page went to the sign-in page): sign in again as above, then run the tool again. The sign-in page
  itself is captured with `--signed-out`.

The rules:

- **Viewports**, from `surfaces.<s>.viewports`: `judging` always. The `wide` viewports for anything
  that does not fill its container. The phone viewport of `default` (a phone-wide one; where
  `default` holds none, say so) for any surface used on a phone. The `owner` viewports — the widths
  the owner reviews on — for a stage that grows with the window. An empty list is skipped, and the
  capture list says so.
- **The everyday state first** — what a user sees on most days, with no rare task or alert showing.
  A note about how a surface looks or feels is judged on that state; a state seen a few times a year
  is not what makes it heavy.
- **Every state the surface genuinely has** — empty vs. populated, collapsed vs. expanded, mid-setup
  vs. terminal. A sticky or fixed element has two states: at rest, and with content scrolled under
  it. Check the list against the state catalogue (`docs/engine/methods.md` → „The state catalogue"):
  partial, disabled with its reason, success and what comes after it, overflow, a flow left and
  resumed. Each one the surface can reach is on the list; offline and network states are not
  captured.
- **A sequence** (a wizard, a form or a check walked screen by screen) **is not a state.** It is
  walked by the walker (above) from the first screen past the last answer, every screen captured,
  the completion screen too. What the walker could not get through is named not walked in the
  capture list, with its reason, never guessed at: a form's sent state (it never sends), a flow
  whose primary button changes nothing, a press that leaves the page, a branch neither the first nor
  the last option opens. Such a state is reached with `app-shots` steps only where no step sends: a
  form's error lines with steps that leave a required field empty and press its send control, only
  where the form's code, read by the capture agent, shows it checks its fields before it sends (a
  `required` field in a form that neither `novalidate` nor its send control's `formnovalidate`
  switches off, a script that stops before the request); where it does not show it, the state is
  named not walked, with why. A step that asks for a file is no wall the flow puts up: `app-shots
  --session <name> --keep-open` goes up to it, `playwright-cli` in that session attaches a file the
  agent writes to the scratchpad (`upload`) and presses the way forward, and `app-shots` steps go on
  from there; the capture list names the step so reached.
- **A collapsed block is not judged until it is open.**
- **Read at most four screenshots per response**; a result reading `[media removed: request limit]`
  is unread, never judged.
- **Never judge from source or `--raw snapshot`.** Look at the picture.

## 2b — Inventory

Steps 2b–2d are the **inventory agent's** (background, `general-purpose` or `Explore`), started
together with the first capture batch. Its prompt carries the procedure's step 2b, steps 2c and 2d
below (as far as the procedure keeps them) verbatim, the surface's rules under `### 2 — Capture`,
and the surface; it reads code and the served pages' words (`design-harness page-text`) only,
captures nothing, and returns the written inventories plus every state they add to the capture
(overlapping neighbours, overlays and tabs, siblings), from which the orchestrator decides what is
in scope. **What step 2b inventories is the procedure's.**

## 2c — Inventory the embedded surfaces, then scope them

Surfaces of kind `ui`; a `site` surface skips them.

- **Inline disclosures are page content and are always opened.**
- **Every overlay the page can open is judged.** List every Modal, Drawer, Popover, document window,
  row-click detail and route the page can open, those opened from inside an overlay included (the
  inventory agent lists them). Each one is a surface of the run: capture its zero state and judge it
  as a surface plus the transition both ways (where the entry sits, whether the overlay matches the
  page's density and register, whether the page visibly changes after it closes). An overlay the
  page opens on its own — on arrival, on return from another surface, after a save (a completion
  dialog, a what's-new notice) — is found the same way. An overlay other surfaces share is judged
  and its fixes are built or recommended like the page's, with how far they reach stated in step 4 —
  never left out for being shared. A wide set is captured and judged in batches — the main journey
  first, the nested surfaces second — never trimmed; the „not judged" list holds only what no
  account or fixture can reach, each with why.
- **The stages of one overlay are judged as a sequence:** what an earlier stage settled is never
  re-offered or asked again later — not asking what the user already answered binds inside one
  drawer too.
- **Tabs are peer surfaces.** Capture the tab bar plus one picture per structurally distinct tab
  (decide from the components behind them, never from the tab count), always including a tab in its
  not-yet-set-up state. Members that are not peers are a finding about the shell.

## 2d — Inventory the siblings

Surfaces of kind `ui`. A `site` surface runs it only where its procedure says so
(`docs/site/core.md` → „2b — The site inventory").

Surfaces that share this one's *kind* — the other record-detail drawers, the other list pages, the
other create modals. List them; each is captured once, in its common state. Siblings share the
**frame** — header and identity block, where the primary action sits, the order of common sections,
footer and close behaviour, and the grammar of their lines — never the body. Note which sibling was
redesigned most recently: its frame is the one the others follow. Skip and say so when the surface
has none. A surface that renders this one's body component is not a sibling but a second host: its
fields join 2b's field table and its states the capture list.

## 3 — Diagnose (isolated agents)

Run the two assessments (`docs/engine/assessments.md` → „The two assessments") as background
`general-purpose` agents. **Assessment B starts right after step 1**, beside the inventory and
capture agents, since it needs only the live page; **Assessment A — and beside it any agent the
procedure starts with it — starts when the captures and the inventories are back.** On a site's page
a run builds whole neither runs here (`docs/site/core.md` → 3), nor on a README that does not exist
yet.

- **Assessment A — design review.** Prompt: `docs/engine/assessments.md` → „Assessment A — design
  review" with the sections it names, the surface's `PRODUCT.md` and `DESIGN.md` by path (a surface
  with no `DESIGN.md` yet is said to have none) plus what the procedure adds to its reading, the
  absolute paths of every capture from steps 2–2d with what each shows, and the inventories in
  writing. It reads the files and never re-captures a state on the list. If a state it needs is
  missing, it may capture that one state — on this tree's dev server and account, with the capture
  tool that takes it or in a named `playwright-cli` session of its own — and names it in its return.
  It must **not** load the surface's design-system skill (the implementation skill the procedure
  names) beyond the sections the procedure names, that skill's reference files, or the
  `frontend-design` skill — the catalogue anchors a judgement to the current UI. Not so a surface's
  own design record — named deviations and owner rulings in a component's header comment: it
  receives them as history of the look, never as constraints. It also reads every string in rendered
  order and judges the copy as prose, separately from the layout.
  - **On a surface that is a sequence** — a wizard, a drawer with stages, a create flow with what
    follows its submit — it also runs the cognitive walkthrough (`docs/engine/methods.md` → „The
    cognitive walkthrough") on the primary task over the captured steps; every step that hesitates
    or fails is a finding.
  - **When the task starts on one surface and ends on another, or the problem is finding something**
    (a sidebar entry, a tab, a label the user does not look under), it walks the task across the
    surfaces the inventory found by `docs/engine/methods.md` → „A task across surfaces", and judges
    the labels and the way there by → „The way around" → „Labels" and „Wayfinding"; what it finds
    goes to the structural tier.
  - **On a page read top to bottom as sections** — a marketing page, a product's public landing page
    — it also reads the page whole, from the full-page capture, since a section judged alone says
    nothing about the ones around it. It returns one line per section: what carries it (a picture, a
    number, a table, a list, a grid of cards, tabs, a timeline, a quote, type alone), its parts in
    the order they stand (heading, lead, link, picture), and each separate thing it claims or shows
    beside what its heading says. Two sections whose parts are the same and differ only in the side
    the picture stands on, or in whether the lead stands under the heading or beside it, are one
    pattern. Where more than half of the sections between the first screen and the close are one
    pattern, it returns a **page-level finding** that stands above the per-section findings, and
    proposes the body anew from what each section holds — several parallel items as a grid or tabs,
    a sequence as steps, one proof as one picture or one number, a claim believed from a sentence as
    type alone (on a site, only where its heading makes the point on its own: `docs/site/page.md` →
    3 → „Each section makes its point to a visitor who skims") — merging or splitting sections where
    the content asks for it. A section that claims more than its heading says is a finding of its
    own: each claim gets a heading of its own, or moves to the section that is its.
  - **It looks for improvements, not only defects**: a different layout, section order, structure or
    component that would make the surface easier to use or more engaging is a finding even when
    nothing on the current surface is broken, ranked by the outcome the surface's `PRODUCT.md`
    names.

  Return: first the surface's one thing and where it read it (`PRODUCT.md`, `DESIGN.md`, a
  component's header comment) or „inferred"; then Assessment A's return
  (`docs/engine/assessments.md`), findings grouped per surface (the page, each in-scope overlay and
  tab), and two tiers: **page-local** changes and **structural** proposals (merging, removing,
  adding, renaming or moving between pages — each naming what it gains and what it costs, in the
  terms the procedure gives).
- **Assessment B — detector and browser evidence.** `docs/engine/assessments.md` → „Assessment B —
  detector and browser evidence" against this tree's dev server: the detector on the rendered pages
  — its screenshots are of the overlay only, never plain captures of states step 2 already holds —
  run with `design-harness detect-overlay --surface <s> --base <dev server URL> --pages <paths>
  --out <dir>` (at the viewports of `surfaces.<s>.viewports.default`; a `ui` surface's routes are
  overlaid with its saved sign-in, and an exit 3 is handled as step 2 → „Signing in" says), never a
  hand-written injection script. Where the surface's „Design-run instructions" switch checks off, or
  give a value for `defaults.detector.off` (on a `ui` surface, `defaults.detector.offOnUi` too),
  `--rules-off <ids>` is given the whole list, since it replaces the default one: those checks and
  the defaults', each default as the instructions' value replaces it (`--rules-off ''` where that
  leaves none). **An exempt item**, one the surface's procedure exempts, is a „Refuse" item that is
  earned (by the instructions, or as `docs/engine/refuse.md` → „Earning an item" says, on a site
  with `docs/site/core.md` → 3 → „The „Refuse" list on this site"), or one that procedure names: its
  rule stays on, and a finding on it is read as the surface's procedure says, elsewhere left unfixed
  and named in the report (7).

When they return (and whatever the procedure runs before the synthesis is done), synthesize them
(`docs/engine/assessments.md` → „The synthesis"). Then take the user's notes (step 0). Record the
before score (`docs/engine/assessments.md` → „The score" → „Its record"): step 4 prints it and step
6 compares against it.

**A P1 or P2 finding whose recommended fix a binding rule blocks is the owner's call.** Where the
fix of a finding the run would build needs something a binding rule rules out — a standing rule of
the surface's `PRODUCT.md`, the fixed core of its `IDENTITY.md` (where the surface keeps one), a
dated owner decision, or a rule `DESIGN.md` or the surface's design-system skill states as a rule
rather than as a description of today's build (on a site, never what its pages have only not done:
`docs/site/core.md` → 3 → „The identity's open layer") — the run asks the owner right after the
synthesis, before anything is drawn for it: the finding with the picture that shows it, the rule by
name, the fix it blocks, and the narrower fix it allows. The options are the narrower fix, „Allow
the fix here — this run only" (built as a named deviation; no record changes) and „Leave it", the
run's recommendation first and marked „(Recommended)"; where the rule is an honesty or legal rule
(`PRODUCT.md`'s truth rules for pictures and claims), only the narrower fix and „Leave it" are
offered. At most three such questions per run, in A's order; the rest are reported open with A's
words, as is a blocked finding outside what the note asks. A finding narrowed or left is reported
open — never reported as kept on the run's own reading of a rule. A creation's job asks none: the
narrower fix is built, and the rule named under „what needs the owner".

**Decide what the change needs**, and say which:

- **Fixes** — the findings are local: copy, hierarchy, spacing, type, colour, contrast, states,
  responsiveness. Map each finding to the fix that builds it, a section of `docs/engine/fixes.md`:
  Clarify, Layout, Typeset, Distill, Quieter, Bolder (a site's only), Colorize, Adapt, Harden,
  Onboard, Animate, Delight or Optimize.
- **Rework** — a part, or the whole page or screen, needs another composition than the one it has,
  which no local fix gives it. One version is drawn, in the look the surface has, as the procedure
  says; where its checks fail it is mended once, and failing again, today's stays and the report
  says so. In doubt between fixes and a rework, the fixes. A page a creation makes, or a new page of
  a site, is made whole instead (`docs/site/page.md`; a README, `docs/readme/core.md`).
- **Structural** — at least one structural proposal is worth building. Its build goes through step
  5's structural route, built in the run phase by phase.

## 4 — Print the recommendation

**Print, never stop**: what the review found, then what the run will build, as a message the owner
reads when they like, not a question the run waits on:

- **the before score**, first: the design health total over its applicable maximum with its band
  („24/40 · Acceptable"), the count of P0 and P1 issues, and each heuristic scored 0 or 1 with its
  key issue;
- the recommended changes, and each finding left out with one line on why;
- the structural proposals, each saying what it removes and what it costs, marked built or not
  built;
- the siblings a frame change is carried to, and every frame element this surface will stop sharing
  with its siblings (a band, a header slot, a column-header look), each as a cost;
- **every new line of copy verbatim**, in the surface's language (`surfaces.<s>.language`) (heading,
  lead, label, empty state), after the checks the procedure runs on them;
- the assumptions the agents made in place of questions to the owner, one line each — an inferred
  purpose of the surface first, so the owner can correct it before it is built on.

**Then one of two things:**

- **Nothing is worth changing** → say so: **„good as it is" is a first-class verdict** — never
  manufacture findings, never overcorrect a surface that works. End the report on the lessons line
  (7 → „The lessons line") and stop, the worktree going as 8 says. A run holding a blocked finding
  (3) is never „good as it is".
- **Anything else** → straight to step 5 with the recommendation.

**What the run decides itself — its recommendation is the answer:**

- **Copy.** The run writes every new line of copy, in `surfaces.<s>.language`, whatever a file of
  the project's says of never inventing copy without asking.
- **Structure and siblings.** A structural proposal is built, and a frame change carried to the
  siblings, where the run recommends it and the procedure lets it; the questions its plan would need
  are answered by the recommendation and printed as assumptions.
- **A generated moving picture is built as its still** (on a surface whose pictures may move, as its
  procedure or `PRODUCT.md` says; elsewhere pictures stay still). The report offers its motion in
  one sentence plus what the visitor learns from it that the still does not tell; a clip is paid
  for, so it is made only when the owner says so, with `design-harness image animate --brief`
  (`defaults.images.clipCap` clips per brief at most; a miss at the cap goes back to the owner). On
  a site, what `docs/site/pictures.md` → „Depth pictures" and „Video sections" say comes first;
  elsewhere footage is no picture a run builds: the report names it, with the place it would stand.
- **Motion built in code** — a CSS or SVG animation in the page, a dot travelling a loop — is not a
  clip: it is part of the design, built in the page and judged from a filmstrip: motion that plays
  as the page loads or comes into view with `design-harness mock-shots … --element <selector>
  --frames 8`, motion the page's scroll drives with `--scroll-frames` in place of `--frames`, motion
  a press starts with a `film` step of `design-harness app-shots`; under reduced motion it stands as
  its final frame (an interactive element, on its item chosen at rest: `docs/site/interactive.md` →
  „The maker" → „4. How it behaves").

Every one of these is the owner's to undo after seeing the result.

**A choice between pictures is made on one sheet.** It holds for a creation's two choices of
pictures: a site's looks (`docs/site/look.md`) and a README's top picture (`docs/readme/core.md`).
The sheet, the message and the question each say what the other two do not, save what a stop has two
of them say, since the question may be all the owner sees:

- **The sheet shows the options.** `design-harness option-sheet --numbered --out
  <scratchpad>/<name>.png --title "<the question's first sentence>" --note "<what a column is, and
  that these are sketches where they are>" --option "<name>" <abs path>::<caption> … [--recommended]
  --about "<one sentence>" …`, a column per option, in the question's order (the tool refuses an
  option without a picture), every column's pictures in the same order and one that only some
  options have last. `--about` says what kind the option is and, where its card or its mock settles
  that by then, what a still cannot show: where it moves, or why it stays still. What the procedure
  has reach the owner beside a picture — a reader's mark, a place — goes into that picture's
  caption, in plain words. The orchestrator makes the sheet once what its recommendation rests on is
  back, save where the procedure says otherwise.
- **The message links the sheet,** right before the call: first `design-harness show <the sheet's
  absolute path>`, which opens the sheet on the owner's screen and prints its link line, then that
  line pasted as the reply's own text (in a cloud session, the sheet attached to that message
  instead, as `show` says there). The `require-sheet-link` hook refuses the question about a sheet
  `option-sheet --numbered` or `copy-sheet` made, the one that carries its title, until the sheet
  has been through `show`; a sheet a redraw under another name replaced is forgotten with
  `design-harness show --drop <path>`. Beside it stands, a line each, only what holds whichever
  option is picked and is on neither the sheet nor the question (an example that is made up). It
  describes no option and links none of the captures and mocks behind the sheet, but for the page of
  an option that moves or is used there, with what to try in a line. An owner who asks to see one
  larger gets its capture's link.
- **The question decides.** Its first sentence is the sheet's title, word for word (the hook knows
  the question's sheet by it), and it is worded as the owner reads it, never in the procedure's own
  („look", not „design language"; „layout", not „composition"), and its text says what „Other" takes
  and what its stop has it say, with no file's path. An option carries its column's number and name;
  its description is one plain sentence on what speaks for it and what against it, which repeats
  nothing of `--about`, and what its stop has it say besides.

Never open a browser or a window for the user, but for the sheet or picture `design-harness show`
opens in the system's picture viewer and the sign-in window of 2 → „Signing in"; never hand over an
`.html` file in place of the sheet.

## 5 — Build, routed by the answers

Nothing below stops to ask; a genuine decision only the owner can make (a legal claim no record or
skill of the project states, a fact only the owner holds) is left out of the build, never guessed,
and listed at the end of the report under „what needs the owner".

**The before state is step 2's captures**; a measurement an acceptance criterion compares against
and step 2 did not take is taken now, by the capture agent, before any builder starts.

**Write the spec** to the scratchpad (`improve-spec-<surface>.md`), implementable without seeing any
screenshot:

- Per surface: the one thing the user should do there, the structure (the zero state included), and
  the copy verbatim, each line as it last stood.
- The references for each change: its fixes, by their sections of `docs/engine/fixes.md`, always
  ending with `docs/engine/assessments.md` → „Polish" — and, where something was drawn for it, those
  mock files and screenshots as the target picture.
- **Named deviations:** every house-style rule the design overrides, each mapped to the skill entry
  it overrides (opening the reference files is safe now: the design is settled). An unnamed
  deviation will be linted away. A build that changes what a design record describes — `DESIGN.md`,
  and any record the procedure adds — rewrites that description in the same build, as a description
  of what now ships, never as a rule: „today's windows hold two rows", never „a window holds at most
  two rows", and never with the owner's note from this run quoted as the reason a thing must be so.
  A rule a record states (a fact said once per page, a value the owner approved) is not such a
  description: a build that would break one reports the clash to the orchestrator instead of
  rewording it. A deviation that restyles a control other pages also draw is never page-local (one
  look per control): the spec makes it surface-wide, with its blast radius in step 4, or drops it.
- **The owner's reactions stay in the run.** A disliked element or a picked option is a judgement of
  that composition, not a ban on its parts, which may work in another. It is recorded in this spec
  and binds this run only; an unpicked option is not a rejection. It is never written into
  `PRODUCT.md`, `DESIGN.md`, a README, a component's header comment, a project's `CLAUDE.md`, its
  „Design-run instructions" or a skill as a standing rule („never X", „owner rejected Y",
  „forbidden"). A standing rule is added only when the owner explicitly asks for one — or has one
  step 8 proposes written —, in their words, credited to them.
- **What is removed**, and what stays with the answer to "what does this carry that no element of
  the new design carries?" — an element kept without an answer is a finding, not "unchanged".
- **Siblings** the change is carried to, as surfaces of their own: the frame changes, the body
  stays. A frame change siblings share is also an edit to the skill entry that describes it.
- **Width behaviour** for anything living in more than one container: fixed, hug or fill, and which
  part absorbs leftover space.
- **Acceptance criteria**, 3–7, checked on the after-screenshots: what the eye lands on first, what
  disappeared, what the zero state shows — at least one testing the surface's product principles
  (`PRODUCT.md`) rather than affordance, and at least one quoting a copy block as it will render and
  saying what it *says*. A criterion that measures a height or a count states the data volume it
  assumes, read from the capture account — never from a mock's made-up data.
- A surface-wide change is a three-part deliverable: the token source, the rule in `DESIGN.md` (or
  the skill) that documents the value, and the redone measurements or checks that attach to it, with
  the blast radius stated.

**Then route:**

- **Fixes or a rework, nothing structural** (Route A) → spawn one implementation agent (background,
  `general-purpose`). When the spec spans more than one frame, split it into consecutive builders
  instead, each with this same prompt plus the previous builder's notes and `git diff --stat`: the
  first takes the tokens and the look; never two at once, since they share the stylesheet. Size each
  slice to about four sections of one page, or four pages of one kind, and never hand one builder
  „the remaining pages", which fill its context long before the end. Its prompt:
  - the spec's path; its named deviations are licensed — implement them, never lint them back;
  - read the references the spec names, `docs/engine/assessments.md` → „The craft floor" and
    `docs/engine/refuse.md`, and the surface's implementation skill in full, as the procedure names
    it — never the `frontend-design` skill; the spec's last reference, `docs/engine/assessments.md`
    → „Polish", is run once, when every change of its own is built;
  - the three rules of „Who does what" and, in a worktree, its two worktree rules;
  - the dev server's URL (step 1), every capture tool's `--base`;
  - captures and measurements go through step 2's tools (`mock-shots`'s `--css` hides or overrides
    elements), never a `run-code` script;
  - run `design-harness detect-overlay --surface <s> --base <dev server URL> --pages <the changed
    pages> --out <dir>` once over the pages the build changed (each sibling the spec carries a
    change to among them; not a page it removed), its `--rules-off` list as step 3 builds it,
    written out, and fix what is real where the build brought it or the spec's scope reaches it; a
    finding on what the build did not change and the spec does not reach is left unfixed, as is one
    on an exempt item, and one it reads as a false positive. With consecutive builders (Route A's
    slices, Route B's phases), only the last runs it, over every page any of them changed. A piece a
    page shows only once walked to it, or only to another account than the saved sign-in's, is not
    overlaid, and is named so;
  - commit the build on the run's branch (one sentence in the project's style), then run the
    surface's checks — each command of `surfaces.<s>.checks`, in order, once, immediately before
    reporting, scoped to what the diff touched where a check takes a scope. One test run at a time —
    never two live, never kill-and-restart. Fix every failure — each fix committed and its check run
    again, so the checks reported are the committed tree's — unless the agent's context is past
    ~250k tokens: then it reports the failing check's output instead, and a fresh agent gets that
    output and `git diff --stat`. With no checks set, the report says so. Report files changed,
    checks with results, anything it could not build as specified, with why, each piece its detector
    run did not overlay, and each detector finding it left unfixed, with why, its rule and page.

  The orchestrator reads each builder's check results before the next starts: a failing check is
  handed on with its output before any new slice is built.
- **Anything structural** (Route B) → one plan for everything, so there is one build, made in this
  run: write the design as a brief (job and audience, outcome and proof, what is built, scope and
  boundaries, states, interaction and layout, constraints) to the scratchpad as
  `improve-brief-<surface>.md`, with the spec above appended. Then spawn background agents in turn,
  all in this tree — planning reads a great deal of code, so never in this session, nor in an agent
  that then builds:
  - a **plan agent** that reads the code the brief touches and writes a phased spec beside it in the
    scratchpad (`improve-phases-<surface>.md`): consecutive phases, each sized as a slice above,
    each naming its files, the brief's and spec's items it builds and its acceptance criteria, the
    tokens and the look first, and the phases that can be built side by side marked so (below); step
    4's recommendation, passed verbatim, answers its questions;
  - then the build, phase by phase, **one implementer per phase**, in turn, save the phases the plan
    marks side by side: each is spawned fresh with the prompt of Route A, its phase as the spec —
    the phased spec's path and the brief's, its phase named, so every item is read in the brief's
    own words — the previous implementer's notes and `git diff --stat`; it commits its phase and
    runs the surface's checks before it reports, and the next phase starts only once they pass (or
    their failing output is handed on, as in Route A). The last one's report is the run's result.
  - **Phases built side by side.** Where a page's or a surface's parts stand in files of their own,
    the plan agent arranges the phases so that the middle ones share no file:
    - **the first phase** builds, beside the tokens, the look and the frame, everything more than
      one later phase would otherwise edit: the shared classes and components with their index, and
      the page with each later part's own file made, empty but whole, and placed in its order;
    - **the phases after it** are marked „side by side" where each only fills files of its own. The
      plan lists, for each, every file it may change or create, and no file stands in two lists. A
      part's styles go into its own file, or a stylesheet of its own the first phase made and
      loaded. A phase that removes a file, changes a redirect or a setting, or needs a file on
      another's list is not marked, and is built in turn;
    - **a closing phase**, always built alone and last, holds what reads the whole: the records, the
      polish and the detector run, with whatever is left to build.

    Where the code gives the parts no files of their own, or only one middle phase would be left,
    nothing is marked. The phases marked are started in one message, at most three at a time, once
    the first phase's checks pass. The prompt of each gives its list of files and says, in place of
    Route A's lines on the commit and the checks: leave the polish pass to the closing phase; change
    no file off the list, and return what another file would need for this part in place of adding
    it; commit nothing and run none of the surface's checks; read an error the dev server names in a
    file off the list as another builder's, looking again once it is gone. Once all of them are
    back, the orchestrator checks with `git status --porcelain` that only the listed files changed
    (a creation's job writes what each returned into `run.md` and saves them as one step). The next
    phase's implementer, as its first act, unless a resumed job has already, commits the whole group
    in one commit, its files staged by their paths, then adds what they returned as needed and runs
    the surface's checks, fixing what fails, before its own work.

While an agent runs, do nothing that collides with its edits: it shares this tree.

**The everyday sections.** Once the build is committed, the orchestrator reads the warnings of step
0's `config show` run without `--surface` (in the run's tree): each surface that has its records and
whose `CLAUDE.md` they say has no everyday section, or one another version of the plugin wrote, gets
it as `docs/engine/setup.md` → „The everyday section" says, in one commit of its own,
`design-harness: the everyday section of <the surfaces' names>`. Nothing is asked; the report names
it in one line (7). A section warned of as holding only one of its two marker lines is left as it
is, and that line names the file and the missing marker line, for the owner to put right.

## 6 — Verify (at most two fix rounds)

When the build reports:

1. Resume the capture agent with the same state list on the same tree: the after state, the same
   states and viewports as the before, plus one side-by-side sheet per surface (`design-harness
   option-sheet`, before beside after).
2. Run Assessment A again on the after state (a fresh agent, step 3's prompt), with the blind
   readers the procedure names beside it. It also gets the before and the after captures, the sheets
   and the spec's acceptance criteria, and returns each criterion pass or miss with the picture that
   shows it; the before beside the after — **is this better, or merely spec-compliant?** (less to
   read counts as better; a block that aligns now but carries more text is not); on a full-page
   capture, whether consecutive sections share one left edge; and a concrete delta for every miss.
   **Beside them, every P1 and P2 finding of the before diagnosis is checked on its own** by a fresh
   agent that gets only those findings' words (no fix, no spec, no before captures) and the after
   captures, and says of each: gone, or still standing, with the picture that shows it. „Better than
   before" describes the change, not the surface. A finding still standing that the spec's
   acceptance criteria covered in full is a miss, fixed in the rounds below; a finding narrowed or
   left at step 3 is never a miss and stays open; any other is reported open with A's words.
   The detector is not run a second time, since the builder ran it over what it changed (5): of the
   findings it left unfixed, the orchestrator reads its reasons, and one on what the build changed
   that is no false positive, no exempt item and none the before's B reported is a miss; the rest go
   to the report as step 7 says. Record the after score (`docs/engine/assessments.md` → „The score"
   → „Its record").
3. Confirm the verdict yourself from the side-by-side sheets and from each picture a miss points at
   — never every after-screenshot. Where you disagree with A, your reading wins and the report says
   so.
4. For each miss, give the builder concrete deltas — resume it with `SendMessage` only while its
   last completion notification reports under ~250k `subagent_tokens`; past that, spawn a fresh
   agent with the spec, `git diff --stat` of the build, the file and line range and the delta.
   Re-verify on step 2's whole state list and every viewport in it — a delta made for one width
   changes the others — and after a round that changed markup or styles the builder runs the
   detector again over the pages it changed. **Two fix rounds at most**; a residual miss, and one
   whose fix would change the surface's look itself, is reported, not looped on; where the run
   itself drew or rewrote what still fails and today's was sound, today's is put back. On a site's
   page made whole there is one round, what still fails is replaced by a plainer form that passes, and
   a fix that changes what was drawn is built (`docs/engine/create.md` → „No flaw is left for the owner").

**A correction the owner makes**, once the result is before them, is a new dated section of the
spec, built by a fresh agent from that section (split into consecutive builders, one per area, when
it spans more than one — step 5), checked as 1–4 check the rest, with two fix rounds of its own. One
that judges the look without naming the fix („cold", „sterile") is answered with one changed
version, built: the run says in one line how it read the word and what it changed, and the owner
says so if it is still not right.

**An owner's request to check more** (a part walked again, a width, a state) joins step 2's list
from then on: the capture agent takes it on the after state with the tool that reaches it, and it is
judged as 1–4 judge the rest, a miss it shows being a miss of the current round. Where the run has
already reported, or the list already holds what is asked, it answers with a short report of its
own: the state checked, pass or miss with its picture, any fix committed. The request is a step-8
candidate.

A structural build is verified on every surface it touched.

## 7 — Report

- **Exactly one link first, labelled as the result** — the preview: the dev server's URL (step 1)
  serving the state that went live („The redesigned page: …"). Any other URL stands below it, with
  when to open it. A run that built nothing has no preview: its report starts with the before score,
  where it took one.
- **The score before → after** on one line („24/40 Acceptable → 33/40 Good"), the after taken from
  the last Assessment A run, then each heuristic whose score moved, with both scores. When the two
  runs scored different heuristic sets (a heuristic marked n/a on one side only), print each total
  over its own maximum and say they are not like-for-like.
- **What changed** (files), each acceptance criterion, the check results, residual misses with a
  recommendation, and, last, „what needs the owner" (5).
- **Every finding open**, in one list: a before P1 or P2 still standing (6, item 2), and one
  narrowed, left or out of scope, with its rule; siblings that now look different and are left for
  later; the "not judged" list.
- **The detector's lines**, apart from the open findings: the pieces the builder's run did not
  overlay, each judged where step 6 looks at it again (an after capture, a check on that piece, a
  walk the „Design-run instructions" have it take), and named „not judged", with why, where nothing
  does; each finding the builder left unfixed, with why; and each finding on an exempt item, the
  diagnosis's too, with its rule and page.
- What the procedure adds to the report, and every record the run found behind, with what makes it
  so (the facts' commits or the stamp's age; the digest's export day) and the command for it: for
  the product facts `/design-harness:improve-site` typed alone; for the voice digest
  `/design-harness:improve-site` with the new exports named (`docs/site/voice.md`).
- **The merge.** A run that built, or committed anything on its branch, merges it into the branch
  the owner's main tree has checked out once everything above is written and before the report is
  shown: `design-harness run merge`, from the run's worktree. It fast-forwards that branch where it
  can, else makes one merge commit. Where it merges nothing (uncommitted edits in the worktree, or
  in the main tree to a file the branch changes, no branch in the main one, a conflict, which it
  undoes), the report says so in one line, with what the command printed (and, where step 0's
  settings file is why, what the main tree's copy needs: 1 → „Isolation", item 4), and the branch
  stays for the owner. A run that worked in a worktree the owner's session already sat in when the
  command began merges nothing, since that branch holds more than the run, and its report names the
  branch. **Every commit the run makes on its branch after the report** — a correction the owner
  asks for, the lessons — is merged the same way once it is made, and the message that reports that
  commit says in one line that it is merged, or why not.
- **The branch and the preview link.** The report ends with the line „Merged `<the run's branch>`
  into `<the owner's branch>`" (or why not, with the run's branch's name) and the preview link above
  — with what 1 → „The surface's dev server" has the report give of a server the run started —
  followed only by the lessons line. The owner looks at the result through the preview link and asks
  for changes here; the run's worktree stays, serving the preview, until the work is done (8).
- **The lessons line.** Every report, a run's that built nothing too, ends with: „If you go on
  changing this design in this session, run `/design-harness:lessons` before you finish." (8). A run
  that ends with one line at step 0, or at step 1's first check, prints none.

A creation's job reports as `docs/engine/create.md` says: neither the merge nor the lessons line is
its.

## 8 — Learnings, when the owner is done

The run files its lessons itself, never at the end of a build or a fix round — the user tweaks the
design after it is built. (A creation's: `docs/engine/create.md` → „The end".) It starts
`/design-harness:lessons <s>` (`docs/engine/deputy.md` → „What only the conductor can do", item 5):

- when the owner says the work is done, or types the command themselves after the report, which says
  the same;
- when the run ends building nothing after the owner rejected, kept or corrected a finding: at once.

When the user abandons the work, the run names its lessons in one line instead. The skill walks the
session, routes each lesson as below, asks for them in one question, and writes only what the owner
approves, committed on the run's branch and merged (7 → „The merge").

**The worktree goes once the work is done**, after the lessons, unasked: a run that entered one and
merged all it committed, or committed nothing, removes it, since nothing on it is left unmerged. It
first stops the server it started from it and checks, from the worktree: `git merge-base
--is-ancestor HEAD <the owner's branch>` succeeds and `git status --porcelain` prints nothing. Then
`ExitWorktree` with `remove` and `discard_changes`, without which the tool refuses the merged
commits (a resumed creation: `docs/engine/saved-run.md` → „A worktree to remove"). One whose last
merge did not go through, or whose check finds anything, is kept, one line saying so with the
branch's name.

**How the learnings are asked:** all at once, as one list. The message before the call lists every
learning proposed, numbered, each with the lesson in the owner's words and its destination; one the
owner took back by a later word in the session is marked so („you took this back") and is left
unless named. Then one question: „Write these lessons? To leave some, or to word one differently,
type their numbers under Other.", with „; one marked „you took this back" is written only if you
type its number" where any is so marked, and the numbered list repeated in the question's text,
since it may be all the owner sees — „Write them all (Recommended)", its description naming how many
it writes and where, then „Leave them all". Under „Other" the owner names the numbers to leave, or a
number with other words, which are then that lesson's words; every number not named is written (one
taken back, only where named): that is their „Write it" to it, and one left their „Leave it". A
criterion or a procedural rule is proposed only from what the owner said in the session, and their
„Write it" is the owner asking for that standing rule in so many words (5 → „The owner's reactions
stay in the run"): it is written in the owner's words from the session, credited to them and dated.

**Where each learning goes** — the one statement of the routing, which `/design-harness:lessons`
applies:

- an owner's reaction to a picture or a composition (something turned down, a change asked for) →
  the surface's calibration gallery (`surfaces.<s>.records.calibration`), as pictures under the
  verdict folder that names the reaction (one of `defaults.calibration.verdictFolders` where one
  names it, else a folder named for the reaction in the owner's words — `too-<word>` in lower case
  where the owner judged a quality („heavy", „long"), else two or three of the owner's words for the
  fault, in lower case joined by hyphens (`hides-minimum-fee`) — made when its first picture is
  filed), never a sentence in a record (5 → „The owner's reactions stay in the run"). Where the
  procedure files the owner's reactions at steps of its own, those govern and this step proposes no
  picture but the ones that passage hands to it (a marketing site: `docs/site/core.md` → 5 → „The
  owner's reactions"). Where it names none (a product UI), this step proposes them. A surface that
  keeps no gallery (a README) files none: its reactions are named only;
- a criterion a judgement should apply → the surface's `PRODUCT.md`, only in the owner's words,
  credited to them;
- a token (a value of the look) → the surface's `DESIGN.md`; a change the owner asked for that names
  its value (a colour, a size) is this item's, not a reaction's;
- a procedural rule that holds for this project only (how its runs must go, a file of its own a run
  must read) → the surface's `PRODUCT.md` → „Design-run instructions", under the heading of the step
  it binds — a rule binding several steps as a bullet outside the steps' headings naming the steps
  it binds, and one binding the whole run as a bullet naming none;
- a gap in this procedure → named in the report as a proposed change to the plugin
  (`design-harness`), never patched into the project;
- a description of today's composition → nowhere: the build already rewrote what the records
  describe (5 → „Named deviations").

A learning the surface's records already hold is named as held, with where, and not proposed.

## Constraints

- **No code and no repo edits before step 5.** Until then, the only artifacts are captures, the
  score's record and what is drawn — all in the scratchpad or in the plugin's untracked state folder
  (`.design-harness/`) — and the exceptions the procedure names.
- **Every picture or page handed to the user is a link, one click from open** — a markdown link
  whose target is the full absolute path written in one piece, or a served page's full URL. A
  directory is not a link to its files. In a cloud session, where the owner can open neither, the
  picture is attached to the message, and the page is published as a private page whose address is
  the link, as `design-harness show` and `static-server` say when they run there.
- **The user is asked only what the command lists**: an improve run what `docs/engine/improve.md`
  does, a creation what `docs/engine/create.md` does, each only where the session lacks the answer.
  Everything else is printed with the run's recommendation and built; the owner's corrections come
  afterwards, in the conversation.
