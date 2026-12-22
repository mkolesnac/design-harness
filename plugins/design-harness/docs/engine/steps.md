# The design-run steps — shared by every surface's procedure

Read at step 0 by every design procedure, which `/design-harness:improve` picks by the
surface's kind: the site procedure (`docs/site/run.md`, then `docs/site/`) for a
surface of kind `site`, the product-UI procedure (`docs/ui/run.md`, then
`docs/ui/`) for a surface of kind `ui`, and the README procedure (`docs/readme/run.md`,
then `docs/readme/core.md`) for a surface of kind `readme`. This file holds the steps every run
takes, in order. The procedure that runs the surface adds to them or replaces them
under the same step numbers and section names; where it is silent, the step here
applies as written. „The procedure" below means the
one running. **A surface's particulars live in its procedure and its records** — which
account captures, which inventory is written, which reader reads the copy, which stops
the owner is asked, which build path it takes — so no surface's runs read another's,
save three passages: before a surface is picked, where a note picks it,
`/design-harness:improve` reads, of each `ui` surface's records, only the bullets of its
„Design-run instructions" that open with the bold words „A second area:" (`**A second area: <its name>**`), to match the note against them, and
applies nothing of them
(`skills/improve/SKILL.md` → „Step 0", item 3); and a run that captures another
surface's screens (a marketing site's
pictures of the product) reads, of that surface's records, only its `PRODUCT.md` →
„Design-run instructions" → `### 2 — Capture`, for the variables that hold the
credentials of the account it captures as (2 → „Signing in"; the account itself is the
procedure's: `docs/site/app-pictures.md` → „Which account", and for a README's
screenshot of the app `docs/readme/core.md` → 5 → „A screenshot of the app"); and a run that writes another
surface's everyday section (5 → „The everyday sections") reads, of that surface's records, only
what `docs/engine/setup.md` → „The everyday section", item 1, fills it from, and applies nothing
of them. What a project adds to the
procedure for one surface it writes in that surface's `PRODUCT.md` → „Design-run
instructions" (step 0).

Paths written `skills/…`, `agents/…` and `docs/…` in this file are under the plugin
root, which `design-harness help` prints on its last line; an agent handed one gets it
as an absolute path. Settings, records and the plugin's defaults are named by their
path in the output of `design-harness config show` (`surfaces.<s>.records.product`,
`surfaces.<s>.checks`, `defaults.images.clipCap` …; `docs/settings.md`), `<s>` being
the run's surface; step 0 resolves them.

The design judgement is the plugin's own assessments (`docs/engine/assessments.md`: the
diagnosis, the score, the craft floor and polish, with `docs/engine/refuse.md`), its
way of proposing directions (`docs/engine/directions.md`, with each surface's
principles), and the fixes the builder follows (`docs/engine/fixes.md`). Further methods are the plugin's
own, in `docs/engine/methods.md`, each read by the section named where it is used, with
the three rules that open that file (what a method finds goes into the return the
passage that hands it asks for, `PRODUCT.md` outranks a method, a page is looked at only
as „Who does what" says): the
state catalogue for the capture list, the cognitive walkthrough for a surface that is a
sequence, and „A task across surfaces" and „The way around" for a finding that crosses
pages or is about finding something. The procedures and the records add only what those
cannot know about the project — which states to capture and on which account, the
inventories that find duplicates across pages, the owner's stops, the worktree, the
build routes, the checks. **Keep it that way when editing these files:** judging rules
live in `docs/engine/assessments.md`, `docs/engine/refuse.md`, `docs/engine/fixes.md`,
`docs/engine/methods.md` and the surface's `PRODUCT.md`
(`surfaces.<s>.records.product`), never here.

## Unattended runs (`auto`)

A caller that cannot ask anyone — another command, a build lead working a queue of
tasks — runs a design procedure with `auto` as the last word of the arguments. Such
runs build without the owner, who corrects the result afterwards with a scoped run of
their own. A caller that starts one in an unattended session (`claude -p`) sets
`CLAUDE_CODE_PRINT_BG_WAIT_CEILING_MS=0` in its environment: by default Claude Code stops
a background agent the session still waits on after ten minutes, and a run's directions,
its drawn sections and its build each take longer, so the run would end without them.
Then:

- **The caller's task is the user's notes** (step 0), and a proposed solution in it is
  a note to answer, never an instruction: the run's own design decides how. Where
  every answer to a note would break a rule of the surface's `DESIGN.md`
  (`surfaces.<s>.records.design`), its implementation skill or its `PRODUCT.md`, or a
  recorded owner decision (a dated ruling in a comment, a skill, the surface's
  „Design-run instructions" or a file they name), build nothing and return that as a
  decision-stop item naming the rule. A **decision-stop item** is what an unattended
  run hands back to its caller in place of a question: the decision only the owner can
  make, the run's recommendation, and the rule or fact it turns on — in the form the
  caller asks for.
- **Step 1** works in the caller's worktree where the caller sits in one, and enters
  one otherwise, as every run that edits does.
- **Step 4 asks nothing.** Print as usual; when directions (or what the procedure
  renders in their place) were rendered, the recommended one is taken („Fixes only" or
  „Verdict only" only when the recommendation itself says so) and the print says it
  was taken on recommendation. Only a choice the run cannot recommend — two directions
  the evidence leaves exactly balanced — is returned as a decision-stop item, beside
  any the procedure adds.
- **Step 5** asks nothing anyway: a structural build's phases are built in the run.
- **Step 6 asks nothing.** A miss whose fix would change the look the owner picked
  (6, item 4), a detector finding the surface's procedure has step 6 draw and ask
  included (6, item 2), is neither drawn nor built: it is returned as a decision-stop item with its delta
  and the picture that shows it, as under `--verify` with `auto` — save in a creation of a site, where it is
  built (`docs/engine/create.md` → „No flaw is left for the owner").
- **Step 7 reports to the caller**, not the owner: the verdict, what was built, every
  finding open and 7's detector lines (the pieces not overlaid, the findings left
  unfixed, those on an exempt item, each with its rule and page), the branch and its
  commits, and the full paths of one or two after-captures of the
  changed state at `surfaces.<s>.viewports.judging`. „Good as it is" is reported the
  same way, without the offer to remove the worktree. A question the procedure asks at
  the end of a run (the site's settle question) is returned as a decision-stop item,
  save by a part of a creation, whose creation settles itself (`docs/engine/create.md`).
- **Step 8 does not apply**: the run held no correction from the owner.

## Spec and verify modes (`--spec`, `--verify`)

A project whose own planning builds a change runs a design procedure in two halves:
`--spec <file>` designs the change and writes its spec, and once the project has built
it, `--verify <spec file>` checks the build. `/design-harness:improve` reads each
flag with its file wherever it stands in the arguments (`skills/improve/SKILL.md` →
„Arguments"); the two never run together, and a site run on the look route takes
neither (`docs/site/run.md` → „Spec and verify modes").

- **`--spec <file>`** runs steps 0–4 as written — the notes, the captures, the
  inventories, the diagnosis, the blocked-finding question, the print, the direction
  question where two or more directions were rendered, and every stop the procedure
  names before step 5 — then writes step 5's spec to `<file>` (5 → „Under `--spec`")
  and stops there: no builder, no plan agent, no commit, no step 6. It enters no
  worktree (1 → „Isolation"), unless a step before 5 changes a file of the tree to reach
  a state or to capture a line in place (the procedure names such steps); then it enters
  one as a run that edits does, and what it leaves is the spec, not the tree's changes.
  A run that ends at step 4 on „good as it is", or on the owner's „Verdict only", writes
  no spec and says so. Step 7 reports (7 → „Under `--spec` and `--verify`"). Where the
  run wrote a spec, step 8 starts `/design-harness:lessons <s>` after the report,
  whatever the owner chose — the owner says no „done" to a spec —, and what the owner
  approves is written into the spec's „Records the build writes", not into the tree; a
  run that wrote none names its lessons in one line, as a run the user abandons does
  (8).
- **`--verify <spec file>`** runs step 0 — its scope is the spec's, read first from the
  spec's head; the scope a run compares with the spec's is `<surface>[/<route>]` (a site's
  `<surface>[/<page>]`) alone; on a product UI's whole-surface run the area is the spec's
  head's, as the overlay, the note and the rest are the spec's — and step 1 without
  a worktree: the build is checked out in the session's tree, whose dev server serves
  it. Steps 2–5 do not run: the before state, the findings and the acceptance criteria
  are the spec's. Then step 6 on that build (6 → „Under `--verify`"): the after
  captures of the spec's state list, the reassessment, the before findings checked one
  by one, the blind readers the procedure names, and in place of the fix rounds a fix
  list. Nothing is edited or committed: a miss is reported with its delta, never fixed.
  Step 7 reports; step 8 does not apply.
- **With `auto`.** `--spec` asks nothing at step 4, as „Unattended runs (`auto`)" says:
  the recommended direction is taken and the spec says it was taken on recommendation,
  a blocked fix is narrowed and returned as a decision-stop item, and the report to the
  caller is the spec's path with the decision-stop items. `--verify` asks nothing in any
  case; a miss whose fix would change the look the owner picked (6, item 4) is returned
  as a decision-stop item beside the fix list.

## The records and the context

The design judgement and the builder's methods are the plugin's own docs (above); the
deal (`docs/engine/directions.md`), the critique's record (`docs/engine/assessments.md`),
the picture maker (the site's procedure) and the detector (step 3) are its own commands.

- **The design record is the surface's `DESIGN.md`**, `surfaces.<s>.records.design`, in
  the format `docs/engine/setup.md` → „`DESIGN.md`" gives. A rework that changes the look
  rewrites it the way `docs/engine/directions.md` → „What a run starts from" and that
  section say; a change to product behaviour goes where the procedure says. No
  design.json and no direction contract is left in the repo. The deal's ledger is kept
  in the `.design-harness/` folder of the surface's root, where the deal runs
  (`docs/engine/directions.md` → „Running it"), and the critiques' records in that of
  the project root `critique-storage` resolves from the folder it runs in; both stay
  untracked (`design-harness config show`, which step 0 runs, has git ignore every
  `.design-harness/` folder).
- **Context:** run `design-harness context` once, with no `--target` (but `--target .`
  at a monorepo's root, where it would list the workspaces instead), from the surface's
  root (`surfaces.<s>.root`), so it resolves that root's `PRODUCT.md` and `DESIGN.md`:
  the product truth a judgement binds to (the audience, voice, principles, the owner's
  standing decisions) and the look as built today. In a worktree that is the one compound command
  „Who does what" allows, `cd <the surface's root, written out> && design-harness context`.
  Then `cd` back to the root of the tree the run works in (the worktree's, where the run sits in
  one, entered at step 1 or already there; else the project root) before the next agent starts: subagents start in the session's current
  directory, and a run left in a sub-project sends every project-relative command of
  theirs to the wrong tree. A file too long to inline it names
  instead („DOCUMENT_NOT_INLINED"), so each agent these steps say reads them gets
  their paths in its prompt and reads them itself. A surface with no `DESIGN.md` yet
  (a brand-new site) has no recorded look: the agents are told so, and judge the
  build as it stands; step 4's print says so in one line.
- **Nothing of Impeccable's own is run but its in-page detector**, which the plugin
  carries and `design-harness detect-overlay` loads: no skill, command or engine of it,
  and no file it keeps is read.

## Who does what

**The session the owner typed the command in conducts the run, and does none of it**
(`docs/engine/conduct.md`): the run is done by its **deputy**, a background agent that reads
these docs and follows them (`docs/engine/deputy.md`), so that the owner's answers and the
session's every turn re-read a short conversation, not the run's reading. Every „this
session", „the orchestrator" and „the run" of the procedure is the deputy, save where it asks
the owner (`AskUserQuestion`), tells or shows them anything, enters or leaves a worktree
(`EnterWorktree`, `ExitWorktree`), starts a server in the background for the run, or starts a
skill with the Skill tool: those it hands to the conductor, as `docs/engine/deputy.md` →
„What only the conductor can do" says, and the procedure reads each as done where it says.
Under `auto` typed as the command, and in a session whose agents cannot start agents, the
session does the run itself (`docs/engine/conduct.md` → „Where the conductor conducts
nothing").

The deputy, or the session that does the run itself, is the **orchestrator**. It keeps what needs the conversation or is the
judgement the user is shown: the scope and the user's notes, the list of states to
capture, which overlays are in scope, the synthesis, the recommendation and the
direction question, the spec and the report. Everything that is reading code, driving
a browser or writing files goes to a background agent (Agent tool, `general-purpose`)
— unless the procedure names an exception — whose prompt is self-contained (the agent
has not seen this conversation) and whose return is short: file paths with one line
each, or a written table, never a transcript. Agents never call `EnterWorktree`; they
work in this tree, on its port and (where the surface signs in) its account. Every
agent prompt carries these three rules verbatim — a blind agent's too (0 → „The surface's own
rules"), save a reading run through `design-harness blind-read`, whose reader runs no
command and whose question file is the procedure's alone: it says nothing about what
the agent judges (the prompts of a deputy's agents that work beside it also carry its done-file line, which
their own agents do not get: `docs/engine/deputy.md` → „Waiting on your agents"):

- **Wait for your own commands before you return.** Run each command in the
  foreground with a timeout long enough for it — several at once as separate calls in
  one message — and never end your turn while a command you started in the background
  is still running (a server a passage has you start for your own captures,
  `design-harness static-server`, is started in the background and stopped before you
  return): the end of your turn is your return, and in an unattended session
  (`claude -p`) a command left running keeps the session open, or is stopped when it
  ends.
- **The dev server is the orchestrator's.** Where a dev server's URL you were given
  does not answer, return at once, saying so and naming what you could not do; never
  run a surface's `start`, and never start a server in its place (a `design-harness`
  tool that serves what it needs inside its own command is not one).
- **Look at a page only through a `design-harness` tool or `playwright-cli`.** A
  capture, a check of what a page shows or a state probed by hand is taken with the
  `design-harness` tool that does the job, called with `--surface` and the surface whose
  page it looks at — the run's (also for a page no surface serves: a craft-bar site, a
  scratchpad mock), or another surface a step captures (2) — (`mock-shots`,
  `app-shots`, `site-walks`, `measure` and `detect-overlay` drive `playwright-cli` and,
  against a `ui` surface's server, load its saved sign-in; `page-text` and `page-mock`
  read the served markup with no browser and no sign-in, so a signed-in screen's words
  are read from its capture), else with
  `playwright-cli` itself in a named session of your own — on a signed-in screen, the
  one `app-shots --session <name> --keep-open` left open — closing only that session
  (`playwright-cli --help` lists its commands). Reading a status or a served file that
  is not a page (a redirect, a stylesheet) is not bound by this rule. Never Claude
  in Chrome or another tool that drives the owner's own browser, whatever a reference
  you were handed says of „the live site" or „browser automation".

Once the run sits in a worktree (step 1), every agent prompt — a blind agent's too, a
`blind-read` question aside — also carries these two rules verbatim:

- **In a worktree, write every shell command plainly — literal arguments, one command
  per call.** A value computed at run time (`$(…)`, a loop variable — a variable of the
  environment named as a credential, 2 → „Signing in", aside) or a compound
  pipeline is what a worktree's isolation guard cannot prove stays inside the tree. The
  one compound allowed is a command the procedure runs from a folder of the tree other
  than its root: `cd <that folder, written out> && <the command>`, in one call.
- **In a worktree, write a file's content with Write and Edit — never by hand through
  the shell** (`echo >`, `cat <<`, `sed -i`, `tee`, a script of your own that writes).
  Every command the procedure names runs as named, with its paths written out, and
  writes, moves or removes what it does. Files outside the tree, such as the
  scratchpad, are not bound by this rule.

A reading-only run that never entered one leaves them out.

An agent that starts agents of its own (a directions agent's builders, a lead's) copies
these rules — the worktree rules where they apply — and the surface's rules its own
prompt carries, verbatim, into each of theirs.

The agents every run has — the procedure adds its own rows and extends these:

| Agent | Step | Starts when | Returns |
|---|---|---|---|
| Inventory | 2b–2d | step 1 is done | the written inventories |
| Detector (Assessment B) | 3, and again at 6 | step 1 is done; at 6, with Assessment A (6, item 2) | the detector's findings and overlay screenshots |
| Capture | 2, 3, 6 | step 1 is done (the surface's own states); again with the inventory's states; again after the build | capture paths, one line each |
| Design review (Assessment A) | 3, 6 | captures and inventories are back | its return (`docs/engine/assessments.md`); in step 6, each criterion and the before/after verdict |
| Directions | 3 | the diagnosis says „rework" | mock files, captures (the sheet the owner chooses from: 4 → „A choice between pictures is made on one sheet") |
| Plan agent (structural only) | 5 | step 4 is printed (and the direction picked, when one is asked) | the phased spec's path and summary |
| Implementer | 5 | step 4 is printed, or on a structural build the plan agent (then the previous phase's implementer, or every one of the phases built side by side before it) is back | files changed, check results, the pieces its detector run did not overlay, the detector findings it left unfixed |

**What runs together.** After step 1, the inventory, detector and first capture agents
start at once, in one message. The capture agent is resumed with the states the
inventory adds; the design review — and beside it the agents the procedure starts with
it — starts when both are back. Nothing else runs in parallel unless the procedure
says so: the directions need the diagnosis and are dealt as one set by one agent
(which then hands each direction's mock to a builder of its own, as the procedure's
step 3 → „Rework" says), and two builders in one tree would edit the same shared files,
save the phases a structural plan marks as sharing none (step 5 → „Phases built side by
side"). How a deputy starts agents that work at the same time, and one that works beside it:
`docs/engine/deputy.md` → „The rest".

**What the orchestrator reads itself:** the agents' returns, one side-by-side sheet
per decision, and only the single screenshots a finding or a miss points at — at most
four per response.

**The orchestrator waits on its agents' completion notices** (a deputy through their done
files first, `docs/engine/deputy.md` → „Waiting on your agents"), never on a timed wake-up
(`ScheduleWakeup`) it sets for itself: a wake-up still pending when the run has reported
wakes the run again after its work is done, and keeps an unattended session (`claude
-p`) open until it fires.

## 0 — Scope and the user's notes

The procedure reads the argument and sets the scope. Then:

- **The settings file is current.** The plugin writes `design-harness.json` itself.
  Run `design-harness config show` from the project root: it checks the file and every
  record it points to first, and has git ignore the folders runs write into a tree
  (`docs/settings.md` → „Checking it"). Where it fails saying the file is missing, is
  version 1 or is out of date, write it as `docs/settings.md` → „Writing the settings"
  says — the owner is asked only what the detection is unsure of; under `auto`, nothing
  — and run it again. A surface with no records (no `PRODUCT.md`) is only a warning
  here: where it is the run's own, the run has set it up before this step
  (`skills/improve/SKILL.md` → „A surface not set up yet"). Another surface's missing records never stop the run.
- **Resolve the settings once.** From the project root run
  `design-harness config show --surface <s> --port auto` (`<s>`: the surface the scope
  names; `--port auto` picks the free port `{port}` stands for in `surfaces.<s>.start`,
  `surfaces.<s>.url` and `surfaces.<s>.checks`). Every step below names settings,
  records and defaults and takes their values from this output — record paths
  absolute, `{port}` and `{tree}` filled, presets and defaults merged; nothing re-reads
  `design-harness.json`. Where step 1 then enters a worktree, the same command is run
  once more inside it, since the record paths, `{tree}` and the dev server's URL are
  that tree's; its output replaces this one. Settings that do not resolve (the command
  exits non-zero, naming the key) stop the run here with that message. **The project's
  other surfaces** are read once beside it, from `design-harness config show` run
  without `--surface` — each surface's `kind` and `root`: whether the project has a
  `ui` surface, and where — never from this output, whose `{port}` is this surface's
  (its url lines, and any `urlError` warning, are not this read's: a `urlCommand` that
  needs `{port}` is not even run there).
  Where step 1 enters a worktree, that command too is run once more inside it, since
  the roots it prints are absolute and that tree's.
  A step that captures another surface `<u>` (a marketing site's pictures of the
  product) resolves it when it first needs it, with `design-harness config show
  --surface <u> --port auto` run in the run's tree once this surface's server answers
  (so its port is another), and finds or starts `<u>`'s server as step 1 → „The
  surface's dev server" says, for `<u>`; that output is `<u>`'s for the rest of the run. Where
  `<u>` has no records yet, `--surface <u>` is refused: the command is run without it, its
  `surfaces.<u>.…` lines read; where the run starts `<u>`'s server, it waits for it with `curl -s
  -o /dev/null --retry 45 --retry-delay 2 --retry-connrefused <its URL>` (its Bash `timeout`
  `150000`) in place of `--wait`, which needs `--surface` (with a `urlCommand`, which gives no URL
  until a server answers, `http://localhost:<that port>` is waited for so, and then the URL is read
  from `config show --port <that port>`, run once more without `--surface`); and what the records would say of signing in is asked as 2 →
  „Signing in" says.
  A server the run started for another surface is stopped before the report (7), once
  no step left needs it: no preview link points at it.
- **The surface's own rules.** Read `PRODUCT.md` → „Design-run instructions"
  (`surfaces.<s>.records.product`) now and hold it through the run: a bullet outside a
  step's heading binds the whole run (or, where it names the steps it binds, those
  steps); a rule under a `###` heading naming a step
  (`### 3 — Diagnose` …) is part of that step of this file and is read with it, by
  whoever reads the step; a file of the project the section names is read where it says.
  A value the section states for something the plugin has a default for — a viewport, a
  cap, a freshness (`docs/settings.md` → „The plugin's defaults") — replaces that
  default for the run, in every step and every surface kind, where the run would read
  `defaults.…` or the surface's `viewports`; a viewport so named is passed with
  `--viewports` to every capture tool that takes it (`app-shots`, `mock-shots`,
  `site-walks`, `measure`, `detect-overlay`), and „the judging viewport" or „the phone
  viewport" then means it. A section that is absent adds nothing, and every default holds.
  **The rules travel with the work:** an agent has not seen this conversation, so every
  agent prompt carries the section's whole-run bullets verbatim, and the rules under
  the headings of the steps the agent works in, with the files they name by path — save
  a blind agent's: an agent whose prompt the procedure lists whole, as one that „gets
  only" what it reads (the site's copy reader, `docs/site/core.md` → 3 → „The copy
  reader"; the writer of one of several arguments, there, „The writer"; the agent that checks the
  before findings, 6, item 2; every reader run through `design-harness blind-read`, the
  product UI's copy reader and screen readers among them) gets only what its passage gives it,
  since a rule it has read is what its reading must not have seen. A rule reaches a blind
  reading only where the rule names that reading.
- **The route is the entry point, not the boundary.** Merging this page with another,
  removing one, moving a block to another page, renaming a navigation entry are
  legitimate outputs; step 4 keeps them in their own tier, each built only when the
  run recommends it (or where the procedure says, when the owner picks it).
- **The user's notes are findings already made, read last.** Write each note down as a
  numbered item before capturing anything, and print under each, in one line, how the
  run reads it: what it will change and what it will keep — a message the user reads
  when they like, not a question, so a note read too literally („quieter" taken as
  flat, „stricter" as contained) can be corrected before the work it shapes is built;
  a reading the user corrects is the note from then on. Then keep the notes out of the
  diagnosis agents' prompts: a critique that starts from the user's list becomes a
  fix-list for it and judges everything unnamed against a design already bent toward
  it. After the diagnosis returns, take the notes one by one: whether a finding covers
  it, and if not, the change that answers it. Where the obvious fix for a note would
  hurt something, say so and propose another answer — never drop the note. A note
  outranks a finding it conflicts with but never narrows what was judged. A note left
  unanswered, or answered by a change the user would not see on the screen, is a
  failed run (saying what already answers it, and where to see it, is an answer; under
  `auto`, so is a decision-stop item naming the change the run recommends, where the
  answer is the owner's to pick).
- **Pasted screenshots** are seen only by the session the owner pasted them into, never by
  a subagent. Where a conductor holds them (`docs/engine/conduct.md` → „Starting a deputy", „The
  owner's messages"), its description of each, one line, stands among the owner's words;
  the run writes what each shows into the note it belongs to. They add to the capture,
  never replace it.

## 1 — Worktree and context

- **What the run works on must be committed.** A worktree holds only what is committed, so a run about
  to enter one of its own (below, „Isolation") first reads, before anything is saved and in the tree the
  session sits in, `git status --porcelain --untracked-files=all` for the whole project. Where that lists a file the
  scope is drawn from — its page or screen, or the README; a component, layout, stylesheet, data file or picture that one
  uses; for the whole surface, any page's or screen's; for a new one, the frame it takes and the pages or screens
  that lead to it (the orchestrator tells by the imports and the paths the markup names, reading
  nothing more for it) — or the surface's record `product`, `identity` or `design`, the run ends, under `auto` too. One
  line names those files, and the settings file with them where that list holds it (the next run finds it current, and would
  not write it in its worktree), says that they are to be committed first, and gives the command to type then, the scope and
  the request in it whatever the owner had typed: `/design-harness:improve <the scope> <the request>`, `auto` last where
  it was given; for the whole surface with no request `/design-harness:improve <s> review the whole design`, for a second area
  `/design-harness:improve <s> <the area's name>`.
  - **Any other file stops nothing:** one only another page uses, a test, a `CLAUDE.md`, the settings file alone
    („Isolation", item 4), the product facts and the voice digest, which a run reads as committed
    (`docs/site/facts.md`, `docs/site/voice.md`).
  - **Runs it does not check:** one that enters no worktree of its own here, since it sits in one already (a part of a
    creation, a design run a sync starts, a caller's) or works on the tree as it stands (`--spec`, `--verify`); a sync, which
    reads the default branch; and a creation, whose own check is `docs/engine/create.md` → „What exists already". Where a
    `--spec` run would enter one later („Spec and verify modes"), it reads the list first: where that names a file that would end
    another run, it enters none, and what the step would have judged there is named unjudged.
- **The saved run starts here**, before the worktree: `docs/engine/saved-run.md` → „Saving
  as the run goes" starts it and says what the run saves after this step and every later
  one. A run that goes on with an unfinished one has it already. A `--verify` run has none.
- **Isolation.** A run that may edit **enters a worktree now** (`EnterWorktree`, named
  for the surface and the scope, e.g. `improve-homepage`; `improve-homepage-2`, and so on,
  where a worktree of that name, or a branch named so or `worktree-<that name>`, the branch
  `EnterWorktree` makes and which stays after an earlier run's worktree is removed, is there
  already, as `git worktree list` and `git branch --list '<name>' 'worktree-<name>'` show: a
  name already taken can put the run into that run's tree)
  unless this session already sits in one, in this order:
  1. Before entering, it reads the commit the session sits on (`git rev-parse HEAD`).
  2. It enters. The new worktree starts where Claude Code's `worktree.baseRef` puts it —
     by default the remote's default branch, not that commit: where the new tree's `git
     rev-parse HEAD` differs from it, the orchestrator moves the new branch to it
     itself (`git reset --hard <commit>` in the new tree, the commit written out), so the
     run designs on the tree it was started from.
  3. It saves the new worktree: `design-harness run save --entered-tree`
     (`docs/engine/saved-run.md` → „Saving as the run goes").
  4. Where step 0 wrote the settings file and no setup has committed it since
     (`docs/engine/setup.md` → „Step 5 — Check, report and commit"), the new worktree does not hold it (a
     worktree holds only what is committed): the run writes it there the same way —
     `design-harness setup --yes` with step 0's `--surface`, `--set` and `--drop` — and commits it on
     the run's branch, its first commit, merged with the rest (7 → „The merge"). The main
     tree's copy is then what the branch makes of it, so the merge puts it aside first and
     brings it back; where the owner has changed it since, the merge does not go through,
     and the report says what the main tree's copy needs: a file step 0 created is deleted
     (git refuses to overwrite an untracked file); a tracked file step 0 rewrote is
     restored (`git checkout -- design-harness.json`).
  5. It runs step 0's two `config show` commands once more inside it.

  Every capture,
  every change made to reach a state and its revert, the build and the user's review
  then happen in one tree, on its own branch (on the account this session alone uses,
  where the surface signs in). If the run ends on „Verdict only", offer to remove the
  tree (`ExitWorktree`), once step 8's skill has reported (8) — never a tree a sync or a
  creation started the run in, here or at any other end that offers it: that sync or
  creation removes its tree itself when its work is done (`docs/site/sync.md` → „Step 8 —
  Record, report, and what comes next"; `docs/engine/create.md` → „The end"); a run that was resumed removes its tree as
  `docs/engine/saved-run.md` → „The end of a run" says, here and wherever these docs say
  `ExitWorktree`. A reading-only run — one that by its arguments builds nothing,
  as a `--spec` or a `--verify` run („Spec and verify modes") — enters none, save where
  that section says a `--spec` run does.
- **The surface's dev server.** The run first asks for its URL: the resolved
  `surfaces.<s>.url` line of step 0's `config show` (run with `--port auto`, so `{port}`
  is a free port picked for this tree and `{tree}` the tree's name) — what
  `surfaces.<s>.urlCommand` prints, where one is set, else `surfaces.<s>.url` with its
  placeholders filled. Where the line holds a URL and a server answers there (`curl -s -o
  /dev/null <url>` exits 0), the run uses it; a `url` resolved to null, its `urlError`
  set, is nothing answering. Otherwise it starts
  the server itself: `surfaces.<s>.start` as that same output fills it (the same
  `{port}`, this tree's `{tree}`), from the project root, in the background (Bash
  `run_in_background`, its `timeout` set to two hours, `7200000`: a background command
  is stopped when its timeout runs out), and waits for a server to answer, for at most
  90 seconds, in one command that waits by itself — no loop, no timed wake-up:
  `design-harness config show --surface <s> --port <that port> --wait 90` (its Bash
  `timeout` above the wait, `150000`), which
  resolves the settings again (running `urlCommand` again, where one is set) until a
  server answers at the URL, and exits non-zero where none does; its output replaces
  step 0's. A new worktree holds none of the files git ignores, so the surface's
  installed dependencies are not in it: where they are missing, they are installed in
  this tree before the server starts — as the surface's „Design-run instructions" say
  they are installed, where the run reads them (for another surface a run captures, 0 →
  „Resolve the settings once", whose records it reads, for its captures,
  only under `### 2 — Capture`, as
  that passage says, where it says), else with the package manager `surfaces.<s>.start`
  runs (`npm ci`, `pnpm install --frozen-lockfile` … in the folder of its lockfile). Only where the server
  still does not answer after the wait does the run stop here: it stops the command it
  started, and says the command, what it printed last, and what `config show` printed
  for the URL (its `urlError`, where `urlCommand` failed); a worktree it entered at
  this step it offers in one line to remove (`ExitWorktree`), and under `auto` removes.
  A surface whose `start` is null has no server
  the run can start: where nothing answers at its URL, the run stops here at once,
  saying so. Every step below that names „the dev server" means the URL that answered.
  **A server the run started ends when its timeout runs out**, two hours after it was
  started, and a stop waits on the owner as long as the owner takes: so a step that
  needs the dev server after a stop or after any agent returns first checks that it
  still answers (`curl -s -o /dev/null <url>`, its URL, exits 0), and where it does not, the run starts it again as above, on
  the same port, before that step goes on — for each server the run started, this
  surface's and another's it captures, and before the report's preview link too; a
  capture that failed on it is taken again. Where such a restart does not answer within
  the wait, the run stops the command and goes on without that server, never stopping
  at step 1 or offering to remove its tree: the step that needed it names what it could
  not capture or check (not judged), and the report gives, in place of the preview link,
  the command that starts it and what it printed last. An agent that finds a server not answering
  returns, as „Who does what" has every agent prompt say; the run starts it again as
  above and resumes that agent's work. The notice of a server that ended on its own
  before the run has reported is answered by nothing: the next step that needs it starts
  it again. The completion notice of the server the report's preview link points at, reaching
  the session after the run has reported, is answered with one line — the preview has
  stopped, and the command that starts it again — and nothing else (a start after the
  report gives its new stop time); the notice of a
  server the run stopped itself is not answered.
  **A server the run started** is the run's to stop: it is stopped before the report
  (7), unless the report's preview link points at it (a run that built; a `--verify` run) —
  then it is left running, and the report says so, with its port, how to stop it
  (stop the process listening on that port, or end the session), the time it stops by
  itself (two hours after it was last started) and the command that starts it again
  (`surfaces.<s>.start` as the run filled it, from the tree's project root). Under `auto` it is
  stopped in every case: the report to the caller carries no preview link, and in an
  unattended session (`claude -p`) a server left running keeps the session open until
  its timeout runs out.
- Run the context command (above, „The records and the context") and note what it
  reports.

## 2 — Capture

**The orchestrator writes the state list; the capture agent takes it.** Which states
matter is the judgement — a capture agent left to choose captures the states it
thinks of — so before spawning it, write every state to capture, by the rules below
and the procedure's: surface, state, how to reach it, account, viewports. The agent
captures exactly that list, plus any state it found it could not reach (named, with
why), and returns one line per file. When the inventory comes back, send the agent
(`SendMessage`) the second list: the states the inventory adds (the procedure's step
2b says which). Copy the rules below and the procedure's into its prompt, „Signing in"'s
rule on credentials included.

**The browser.** Every look at a page goes through the plugin's tools or
`playwright-cli` (the third rule every agent prompt carries, „Who does what"): through
the dispatcher's capture tools below, which drive `playwright-cli` in named sessions of
their own and load a `ui` surface's saved sign-in — `page-text` and `page-mock`, which
read the served markup with no browser, beside them — and, for a look none of them
takes (a state probed by hand, a check), through `playwright-cli` itself (its skill
where it is installed; `playwright-cli --help` lists its commands) in a **named**
session of the agent's own; on a signed-in screen, the one `app-shots --session <name>
--keep-open` left open. Never Claude in Chrome (`mcp__claude-in-chrome__*`) or another
tool that drives the owner's own browser: its screenshot is that window's size with
the owner's zoom, extensions and sign-ins, not a file at the surface's viewports, and it
takes over the browser the owner is working in. A design run never uses the owner's
browser, for a capture, a check or to show the owner a page (4: „Never open a browser
or a window for the user"); the headed window `design-harness login` opens where the
owner answers „I'll sign in myself" (below, „Signing in") is the plugin's browser, not
the owner's, and shows no page of the run. The plugin's `refuse-chrome` hook refuses Claude in
Chrome's tools in a project with a settings file; any other such tool is ruled out by
this rule alone. `DESIGN_HARNESS_ALLOW_CHROME=1`, set where the session starts, lets
them through for the owner's own work outside a run; it changes nothing a run does.

Captures go to the scratchpad: in a saved run, the run's folder
(`docs/engine/saved-run.md` → „Saving as the run goes"). A `playwright-cli` session of the agent's own is
`resize`d to the judging viewport of the surface it looks at
(`surfaces.<s>.viewports.judging`; the run's surface's for a page no surface serves)
before judging, and only that session is closed. Where a worktree's isolation guard refuses `playwright-cli eval`, inline
`run-code "async page => …"` runs and replaces it. A script too long to quote goes in
a scratchpad file, written and run (`run-code --filename=<file>`) in one message — the
two calls run in order. The capture tools are the dispatcher's, each printing its
usage when run with `--help`; never a hand-written loop or sign-in. **Every
`design-harness` tool whose usage names `--surface` is called with `--surface <s>`** —
`--surface <u>` where a step captures another surface `<u>` (0 → „Resolve the settings
once")
— here and wherever a procedure names one, whether or not its command is written out
with the flag — so its defaults (the viewports, the framework's dev strip, the records
it reads) are those of the surface it is called for; without it a tool takes the settings' first `site`
surface, else the first surface:

- a served mock or a set of the surface's pages: `design-harness mock-shots --surface
  <s>`;
- a route state by state: `design-harness app-shots --surface <s>` (a field is filled
  by its label, its placeholder, or its role and name, `nth` picking among fields that
  share one, and a `measure` step prints an element's box in that
  state; a `shot` step writes a screenshot at that moment of a flow and a `report` step
  prints the focused field, the open dialogs' text and values, toasts and lit rows
  then, so one states file covers a flow's several moments; `--session <name>
  --keep-open` leaves the session open for a flow that has to be probed step by step).
  The signed-in screens of a `ui` surface are captured with its saved sign-in (below,
  „Signing in"); a surface that signs no one in — a marketing site — is captured as
  served pages;
- an element's box, gap or computed style, whether a page scrolls sideways at any
  width (`--overflow --sweep 320-1920:8`), and whether it holds its composition on a
  window 640 px wider (`--hold`): `design-harness measure --surface <s>` (a
  folder of mocks passed as its first argument, as to `mock-shots`; `--lines` for where
  each line of a heading's text sits), never a hand-written `run-code` script;
- a region of a capture (one section, the page from the hero down to a given section):
  `design-harness crop` from the box `measure` gives, never a hand-written sharp
  script;
- a page's interactive parts — its forms, its step-by-step flows, the header's menus,
  its disclosure widgets: `design-harness site-walks --surface <s> --pages <the
  pages>`, the plugin's walker, never a hand-written loop. It finds the parts itself,
  walks each form and flow twice from its first screen — the first option at every
  choice, then the last — filling its fields with plausible values, shooting every
  screen at the viewports, and opens the menus and the folds. It never presses a
  control that would send data off the page. It prints one line per file, then a
  manifest: what it walked, and every part or rest of a walk it could not get
  through, with why („sent state not walked", „no screen change after the primary
  button", „the primary button leaves the page: a link, not a flow", „hidden at this
  width").

**Signing in.** A `ui` surface whose `surfaces.<s>.signIn` names its sign-in page is
captured signed in: every tool above run with `--surface <s>` against its server loads
the surface's saved sign-in for this tree (`docs/settings.md` → „The saved sign-ins")
before its first page. Before the capture agent, or any agent that captures this
surface, is spawned, the orchestrator makes sure one is saved, once per tree and surface; where `<stateDir>/sign-in/<tree>/<s>.json`
exists (`config show` gives `stateDir` and `tree`), nothing is asked — save where the
procedure asks whose sign-in it is and neither this session nor the saved run's notes say
(a site's pictures of the product: `docs/site/app-pictures.md` → „Its sign-in"):

- **The account** is the one the procedure names (as whom, below) — for pictures of the
  product on a marketing site, the demo account the owner names
  (`docs/site/app-pictures.md`). Its credentials come from the session: the variables
  of the environment the captured surface's „Design-run instructions" name for that
  account (under `### 2 — Capture`), or what the owner told the session for this tree.
  Where the session has none, ask the owner once (`AskUserQuestion`: the account's
  e-mail and password, or „I'll sign in myself in the browser"). Under `auto` nobody
  is asked: with no credentials in the session and no sign-in saved for this tree —
  save a site run's capture of another surface for its pictures of the product, which
  takes no capture and goes on (`docs/site/app-pictures.md` → „Which account"), and a
  README run's screenshot of the app, which takes none and draws a title picture in its
  place (`docs/readme/core.md` → 5 → „A screenshot of the app") —
  nothing behind the sign-in is captured or judged and nothing is built; the run stops
  the server it started, leaves no worktree it entered (`ExitWorktree`, removing it),
  and reports a decision-stop item naming the variables the
  instructions name for every account the run's state list signs in as — else, where
  the caller sits in a worktree, `design-harness login <s>` run in that worktree before
  the run is started again from it (a sign-in is saved per tree); where it sits in none,
  the variables are the only remedy. Never write
  the credentials down — not in the scratchpad, a states file, the report or a record;
  where the session has them as variables, pass the variables, not their values
  (`--user "$<VAR>" --password "$<VAR>"`).
- **Sign in** with `design-harness login <s> --base <the surface's URL> --user <u>
  --password <p>`; with the owner's „I'll sign in myself", `design-harness login <s>
  --base <URL>` run in the background — a headed browser opens on the sign-in page,
  and the state is saved once the owner has signed in. A failed sign-in exits 2 with
  the page's text and its error message: show it to the owner and ask again once.
  Where no sign-in was saved for this tree before, the run's report (7; under `auto`
  the report to the caller) says in one line that one was saved, and as which accounts
  — the one the run started with and each it signed in as after it (each by its
  e-mail; never a password). The report, not step 4's print: a site run first signs in
  to the product's surface when it first needs a capture of it, which can come after
  that print.
- **A tool that stops with exit 3** has no saved sign-in for this tree, or the app has
  expired it (a page went to the sign-in page): sign in again as above, then run the
  tool again. A screen of the signed-out app — the sign-in page itself — is captured
  with `--signed-out`.

The rules:

- **Where and as whom** — the procedure says.
- **Viewports**, from `surfaces.<s>.viewports`: `judging` always. The `wide` viewports
  for anything that does not fill its container. The phone viewport of `default` (a
  phone-wide one; where `default` holds none, say so) for any surface used on a phone.
  The `owner` viewports — the widths the
  owner reviews on — for a stage that grows with the window. An empty list (`owner` is
  empty by default, `docs/settings.md` → „The plugin's defaults") is skipped, and the
  capture list says so.
- **The everyday state first** — what a user sees on most days, with no rare task or
  alert showing. A note about how a surface looks or feels is judged on that state; a
  state seen a few times a year is not what makes it heavy.
- **Every state the surface genuinely has** — empty vs. populated, collapsed vs.
  expanded, mid-setup vs. terminal. A sticky or fixed element has two states: at rest,
  and with content scrolled under it. Check the list against the state catalogue
  (`docs/engine/methods.md` → „The state catalogue", with its questions of time and the
  user's behaviour): partial, disabled
  with its reason, success and what comes after it, overflow, a flow left and resumed.
  Each one the surface can reach is on the list; offline and network states are not
  captured.
- **A sequence** (a wizard, a form or a check walked screen by screen) **is not a
  state.** It is walked by the walker (above) from the first screen past the last
  answer, every screen captured, the completion screen too. What the walker could not
  get through is named not walked in the capture list, with its reason, never guessed
  at: a form's sent state (it never sends), a flow whose primary button changes
  nothing, a press that leaves the page, a branch neither the first nor the last option
  opens. Such a state is reached with `app-shots` steps only where no step sends: a
  form's error lines with steps that leave a required field empty and press its send
  control, only where the form's code, read by the capture agent, shows it checks its
  fields before it sends (a `required` field in a form that neither `novalidate` nor its send control's
  `formnovalidate` switches off, a script that stops before the request), as
  6 → „An owner's request to check more" reaches them; where it does not show it, the
  state is named not walked, with why. A
  step that asks for what neither the walker nor `app-shots` fills — a file to attach —
  is no wall the flow puts up: `app-shots --session <name> --keep-open` goes up to it,
  then `playwright-cli` in that session attaches a file the agent writes to the
  scratchpad (`upload`) and presses the way forward (the third rule of „Who does
  what"), and the walk goes on from there with `app-shots` steps; the capture list
  names the step so reached.
- **A collapsed block is not judged until it is open** — expand it in the capture, or
  name it unjudged.
- **Read at most four screenshots per response**; a result reading
  `[media removed: request limit]` is unread, never judged.
- **Never judge from source or `--raw snapshot`.** Look at the picture.

## 2b — Inventory

Steps 2b–2d are the **inventory agent's** (background, `general-purpose` or
`Explore`), started together with the first capture batch. Its prompt carries the
procedure's step 2b, steps 2c and 2d below (as far as the procedure keeps them)
verbatim, the surface's rules under `### 2 — Capture`, and the surface; it reads code and the served pages' words (`design-harness
page-text`) only, captures nothing, and returns the
written inventories plus the lists the orchestrator needs: every state they add to
the capture (overlapping neighbours, overlays and tabs, siblings). The orchestrator
decides from those lists what is in scope and sends the capture agent the second
batch. **What step 2b inventories is the procedure's.**

## 2c — Inventory the embedded surfaces, then scope them

Surfaces of kind `ui`; a `site` surface skips them.

- **Inline disclosures are page content and are always opened.**
- **Every overlay the page can open is judged.** List every Modal, Drawer, Popover,
  document window, row-click detail and route the page can open, those opened from
  inside an overlay included (the inventory agent lists them). Each one is a surface
  of the run: capture its zero state and judge it as a surface plus the transition
  both ways (where the entry sits, whether the overlay matches the page's density and
  register, whether the page visibly changes after it closes). An overlay the page
  opens on its own — on arrival, on return from another surface, after a save (a
  completion dialog, a what's-new notice) — is found the same way. An overlay other
  surfaces share is judged and its fixes are built or recommended like the page's,
  with how far they reach stated in step 4 — never left out for being shared. A wide
  set is captured and judged in batches — the main journey first, the nested surfaces
  second — never trimmed; the „not judged" list holds only what no account or fixture
  can reach, each with why.
- **The stages of one overlay are judged as a sequence:** what an earlier stage
  settled is never re-offered or asked again later — not asking what the user already
  answered binds inside one drawer too.
- **Tabs are peer surfaces.** Capture the tab bar plus one picture per structurally
  distinct tab (decide from the components behind them, never from the tab count),
  always including a tab in its not-yet-set-up state. Members that are not peers are a
  finding about the shell.

## 2d — Inventory the siblings

Surfaces of kind `ui`. A `site` surface runs it only where its procedure says so
(`docs/site/core.md` → „2b — The site inventory": on a run on one page, the siblings are
the pages built on the same layout).

Surfaces that share this one's *kind* — the other record-detail drawers, the other
list pages, the other create modals. List them; each is captured once, in its
common state. Siblings share the **frame** — header and identity block, where the
primary action sits, the order of common sections, footer and close behaviour, and
the grammar of their lines — never the body. Note which sibling was redesigned most
recently: its frame is the settled one. Skip and say so when the surface has none. A
surface that renders this one's body component is not a sibling but a second host:
its fields join 2b's field table and its states the capture list.

## 3 — Diagnose (isolated agents)

Run the two assessments (`docs/engine/assessments.md` → „The two assessments") as
background `general-purpose` agents. **Assessment B starts right after step 1**, beside
the inventory and capture agents, since it needs only the live page;
**Assessment A — and beside it any agent the procedure starts with it — starts when
the captures and the inventories are back.** On a site that is only its starter page neither
runs here (`docs/site/core.md` → 3 → „A site that is only its starter page is not reviewed at
the diagnosis"), as on a README that does not exist yet (`docs/readme/core.md` → 2).

- **Assessment A — design review.** Prompt: `docs/engine/assessments.md` → „Assessment
  A — design review" with the sections it names, the surface's `PRODUCT.md` and
  `DESIGN.md` by path (`surfaces.<s>.records.product`,
  `surfaces.<s>.records.design`; a surface with no `DESIGN.md` yet is said to have
  none) plus what the procedure adds to its reading, the absolute paths of every
  capture from steps 2–2d with what each shows, and the inventories in writing. It
  reads the files and never re-captures a state on the list. If a state it needs is
  missing, it may
  capture that one state — on this tree's dev server and account, with the capture
  tool that takes it or in a named `playwright-cli` session of its own (2 → „The
  browser"; on a signed-in screen, the one `app-shots --session <name> --keep-open`
  left open) — and names it in its return, so the gap is visible. It must **not** load
  the surface's design-system skill (the implementation skill the procedure names)
  beyond the sections the procedure names, that skill's reference files, or the
  `frontend-design` skill — the catalogue anchors a judgement to the current UI.
  (`DESIGN.md` is the incumbent look a critique judges; a rework keeps a settled look and
  replaces it only where the surface's procedure opens a new one: `docs/engine/directions.md`
  → „What a run starts from".) Not so
  a surface's own design record — named deviations and owner rulings in
  a component's header comment: Assessment A and the directions agent receive them as
  history of the incumbent, never as constraints, and a direction may set any aside by
  naming it. It also reads every string in rendered order and judges the copy as
  prose, separately from the layout. **On a surface that is a sequence** — a wizard, a
  drawer with stages, a create flow with what follows its submit — it also runs the
  cognitive walkthrough (`docs/engine/methods.md` → „The cognitive walkthrough") on
  the primary task over the captured steps; every step
  that hesitates or fails is a finding. **When the task starts on one surface and ends
  on another, or the problem is finding something** (a sidebar entry, a tab, a label
  the user does not look under), it walks the task across the surfaces the inventory
  found by `docs/engine/methods.md` → „A task across surfaces", and judges the labels
  and the way there by → „The way around" → „Labels" and „Wayfinding"; what
  it finds goes to the structural tier. **On a page read top to bottom as sections** —
  a marketing page, a product's public landing page — it also reads the page whole,
  from the full-page capture, since a section judged alone says nothing about the ones
  around it. It returns one line per section: what carries it (a picture, a number, a
  table, a list, a grid of cards, tabs, a timeline, a quote, type alone), its parts in
  the order they stand (heading, lead, link, picture), and each separate thing it
  claims or shows beside what its heading says. Two sections whose parts are the same
  and differ only in the side the picture stands on, or in whether the lead stands
  under the heading or beside it, are one pattern. Where more than half of the
  sections between the first screen and the close are one pattern, it returns a
  **page-level finding** that stands above the per-section findings, and proposes the
  body anew from what each section holds — several parallel items as a grid or tabs, a
  sequence as steps, one proof as one picture or one number, a claim believed from a
  sentence as type alone (on a site, only where its heading makes the point on its own:
  `docs/site/page.md` → 3 → „Each section makes its point to a visitor who skims") — merging or splitting sections where the content asks for
  it. A section that claims more than its heading says is a finding of its own: each
  claim gets a heading of its own, or moves to the section that is its. **It looks for
  improvements, not only defects**: a different layout, section order, structure or
  component that would make the surface easier to use or more engaging is a finding
  even when nothing on the current surface is broken, ranked by the outcome the
  surface's `PRODUCT.md` names. Return: first the surface's one thing and where it
  read it (`PRODUCT.md`, `DESIGN.md`, a component's header comment) or „inferred"; then
  Assessment A's return (`docs/engine/assessments.md`), findings grouped per surface
  (the page,
  each in-scope overlay and tab), and two tiers: **page-local** changes and
  **structural** proposals (merging, removing, adding, renaming or moving between
  pages — each naming what it gains and what it costs, in the terms the procedure
  gives).
- **Assessment B — detector and browser evidence.** `docs/engine/assessments.md` →
  „Assessment B — detector and browser evidence" against this tree's dev server: the
  detector on the rendered pages at the viewports of `surfaces.<s>.viewports.default` —
  its screenshots are of the overlay only, never plain captures of states step 2 already
  holds — run with
  `design-harness detect-overlay --surface <s> --base <dev server URL> --pages <paths>
  --out <dir>` (its viewports default to `surfaces.<s>.viewports.default`; a `ui`
  surface's routes are overlaid with its saved sign-in, as step 2 → „Signing in"
  captures them, and an exit 3 is handled as there; where the surface's
  „Design-run instructions" name checks to switch off, or give a value for
  `defaults.detector.off` or, on a `ui` surface, `defaults.detector.offOnUi`,
  `--rules-off <ids>` with the whole list (`--rules-off ''` where it is empty), since it
  replaces the default one: those the instructions name and `defaults.detector.off`'s, on a
  `ui` surface with `defaults.detector.offOnUi`'s, which the checks the instructions name
  add to; a value they give for one of those defaults itself replaces it, as 0 → „The
  surface's own rules" says), never a hand-written
  injection script.
  A „Refuse" item that is earned (by the instructions, or as `docs/engine/refuse.md` →
  „Earning an item" says, on a site with `docs/site/core.md` → 3 → „The „Refuse" list on
  this site") is no check to switch off: its rule stays on, and
  its findings are read as the surface's procedure says (on a site, `docs/site/core.md` → 3 → „The „Refuse" list
  on this site"; elsewhere a finding on an item so earned is left unfixed and named in the
  report, 7). Such an item, one the surface's procedure names, and a finding it reads as
  the look as picked (on a site, the same passage), is what steps 5 to 7 call an item the
  surface's procedure exempts, and a finding it so reads counts as one on such an item.

When they return (and whatever the procedure runs before the synthesis is done),
synthesize them (`docs/engine/assessments.md` → „The synthesis"). Then take the user's
notes (step 0). Record the before score (`docs/engine/assessments.md` → „The score" →
„Its record"): step 4 prints it and step 6 compares against it.

**A P1 or P2 finding whose recommended fix a binding rule blocks is the owner's
call.** Where, inside the note's scope (the surface or section the note names; the
whole surface when the note is broad), the fix the diagnosis recommends needs
something a binding rule rules out — a standing rule of the surface's `PRODUCT.md`,
the fixed core of its `IDENTITY.md` (`surfaces.<s>.records.identity`, where the
surface keeps one) once its look is settled (as the procedure's step 0 reads the look),
a dated owner decision, or a rule
`DESIGN.md` or the surface's design-system skill states as a rule rather than as a
description of today's build — the run asks the owner right after the synthesis,
before anything is drawn for it (a picture, a direction, a first screen), after a
short print of the before score and the blocked findings (the rest of step 4 follows
the answer): the finding with the picture that shows it, the rule by name, the fix it
blocks, and the narrower fix it allows. The options are the narrower fix, „Allow the
fix here — this run only" (built as a named deviation; no record changes) and „Leave
it", the run's recommendation first and marked „(Recommended)"; where the rule is an
honesty or legal rule (`PRODUCT.md`'s truth rules for pictures and claims), only the
narrower fix and „Leave it" are offered. At most three such questions per run, in A's
order; the rest are reported open. A blocked finding outside the note's scope is
reported open with A's words and asked nowhere, and a finding inside a directions
render, or inside a surface or section whose first screen the run draws, asks none,
since the screen answers it. With `auto` the narrower fix is built and the blocked fix
is returned as a decision-stop item naming the rule. A finding narrowed or left is
reported open — never reported as kept on the run's own reading of a rule.

**Decide what the change needs**, and say which:

- **Fixes** — the findings are local: copy, hierarchy, spacing, type, colour,
  contrast, states, responsiveness. Map each finding to the fix that builds it, a
  section of `docs/engine/fixes.md`: Clarify, Layout, Typeset, Distill, Quieter, Bolder
  (a site's only), Colorize, Adapt, Harden, Onboard, Animate, Delight or Optimize.
- **Rework** — the surface needs a new composition or a new look, or it is new, or a
  different layout, structure or set of components would serve its outcome clearly
  better than fixes to the current one. When in doubt between fixes and a rework,
  render the rework: choosing a direction is the one thing the user decides (step 4),
  and „fixes only" is always one of the options where step 4 asks. **How a rework is
  rendered is the procedure's** (step 3 → „Rework" there).
- **Structural** — at least one structural proposal is worth offering. Its build goes
  through step 5's structural route, built in the run phase by phase.

## 4 — Print the recommendation; ask only for the direction

**Print, never stop** (the blocked-finding call above step 4's print aside, and any
stop the procedure names — the surface's procedure names its stops). State plainly
that a design review ran and what it found, then what the run will build — as a
message in the session that the user reads when they like, not a question the run
waits on:

- **the before score**, first: the design health total over its applicable
  maximum with its band („24/40 · Acceptable"), the count of P0 and P1 issues, and
  each heuristic scored 0 or 1 with its key issue;
- the recommended changes, and each finding left out with one line on why;
- the structural proposals, each saying what it removes and what it costs, marked
  built or not built;
- the siblings a frame change is carried to, and every frame element this surface
  will stop sharing with its siblings (a band, a header slot, a column-header look),
  each as a cost the owner reads before choosing;
- **every new line of copy verbatim**, in the surface's language
  (`surfaces.<s>.language`) (heading, lead, label, empty state), after the checks the procedure runs on them;
- the assumptions the agents made in place of questions to the owner, one line
  each — an inferred purpose of the surface first, so the owner can correct it before
  choosing a direction.

Pictures named in it are links to their full absolute paths.

**A blocked finding** (step 3 → „A P1 or P2 finding whose recommended fix a binding
rule blocks", not under `auto`) has already been asked by the time this step prints,
in its own `AskUserQuestion` call once the synthesis was done and before anything was
drawn for it; this print carries the answer. A run holding one is never „good as it
is".

**Then exactly one of three things:**

- **Nothing is worth changing** → say so: **"good as it is" is a first-class
  verdict** — never manufacture findings, never overcorrect a surface that works.
  End the report on the lessons line (7 → „The lessons line") and stop; where the run
  entered a worktree, it offers in one line to remove it once step 8's skill has
  reported, where step 8 starts it, and not where that skill committed a lesson (8).
- **No rework was rendered, or it rendered one direction** → no question; go straight
  to step 5 with the recommendation (a single rendered direction is the recommendation,
  printed with its mock).
- **A rework rendered two or more directions** → one `AskUserQuestion` call, the only
  stop in the run beside those the procedure names: one option per rendered direction, the
  recommended one first and marked „(Recommended)", plus „Fixes only — keep the
  current layout" whenever fixes were found too, and „Verdict only — build nothing"
  while that keeps the call at four options (the tool's limit); past four, the
  question text says to answer „Verdict only" under „Other". „Other" is where the user
  asks for changes. Nothing else goes into this call.

The procedure may name further stops, or replace these options at its own; it says so
under its step 4.

**Under `--spec`** („Spec and verify modes") this step runs as written: the print, and
the direction question where two or more directions were rendered (its „Verdict only"
ends the run with no spec, as „good as it is" does). The two other outcomes go on to
step 5, which writes the spec and builds nothing. A `--verify` run does not reach this
step.

**What the run decides itself — its recommendation is the answer:**

- **Copy.** The run writes every new line of copy, in `surfaces.<s>.language`; for
  design runs this replaces any rule of the project's own files that copy is never
  invented without asking — the user changes a line afterwards by asking.
- **Structure.** A structural proposal is built when the run recommends it; the
  questions its plan would need are answered by the recommendation and printed as
  assumptions.
- **Siblings** are carried where recommended.
- **A generated moving picture is built as its still** (on a surface whose pictures
  may move, as its procedure or `PRODUCT.md` says; elsewhere pictures stay still). The
  report offers its motion in one sentence plus what the visitor learns from it that
  the still does not tell; a clip is paid for, so it is made only when the owner says
  so (save the loop of a site hero's depth picture and of a site's video section, which
  the run makes: `docs/site/pictures.md` → „Depth pictures", „Video sections") — a generated picture's with `design-harness image animate --brief`
  (`defaults.images.clipCap` clips per brief at most; a miss at the cap goes back to
  the owner, save a depth picture's or a video section's, which its procedure settles). On a site, footage the owner supplied, an app reel the run records, or a clip
  the site's procedure lets a run fetch, is no paid clip: it is built in the run as `docs/site/pictures.md` → „Video
  sections" says; the product-UI and README procedures name no video section, and there
  footage is no picture a run builds: the report names it, with the place it would stand. **Motion built in code** — a CSS or SVG animation in the page, a dot
  travelling a loop — is not a clip: it is part of the design, built in the mock and
  the page, shown to the owner by a link to the mock page where there is one, and judged
  from a filmstrip:
  motion that plays as the page loads or comes into view with `design-harness
  mock-shots --surface <s> … --element <selector> --frames 8`, motion the page's scroll
  drives with `--scroll-frames` in place of `--frames` (the count the passage that
  names it gives), motion a press starts
  with a `film` step of `design-harness app-shots`, as the procedure films it
  (`docs/ui/core.md` → 3 → „Rework" → „Where it moves"; `docs/site/core.md` → 3 →
  „Graphics built in the page, and their motion"); under reduced motion it stands as its final frame (an interactive element, on its item chosen at rest, not the start of its loop: `docs/site/interactive.md` → „The maker" → „4. How it behaves").

All of it lands on the owner's branch when the run reports (7 → „The merge"), as a
correction asked after it does — so every one of these is the user's to undo after seeing the result: by asking
for a change, or by reverting the run's commits (a fast-forward leaves no merge commit).

**A choice between pictures is made on one sheet.** It holds for the direction question and
for every stop of the procedures whose options are pictures: looks, layouts, screens, a
picture's candidates, photographs, the first screens of a README, the variants of a
correction (the sites a setup shows for the craft bar have their own rule, `docs/site/setup.md` → S1, topic 6;
versions of a page's text theirs, `docs/site/page.md` → 4). The sheet, the message and the
question each say what the other two do not, save what a stop has both a picture's caption
and its option's description say, since the question may be all the owner sees
(`docs/site/look.md` → 3 → „B. The language": what the build will not keep of a render):

- **The sheet shows the options.** `design-harness option-sheet --numbered --out
  <scratchpad>/<name>.png --title "<the question's first sentence>" --note "<what a column is, and that these
  are sketches where they are>" --option "<name>" <abs path>::<caption> … [--recommended]
  --about "<one sentence>" …`, a column per option that has a picture, in the question's order (the
  tool refuses an option without one), every column's pictures in the same order and one that
  only some options have last. Today's version is one of them wherever there is a picture of
  it: in its option's place, under that option's name as the owner reads it, where the
  question offers to keep it, else last, named „Today". `--about` says what kind the option is
  and, where its card or its mock settles that by then, what a still cannot show: where it
  moves, or that it stays still. What the procedure has reach the owner beside a picture — a reader's mark, a place — goes into that picture's caption, in
  plain words. A call that asks about several things has a sheet for each. The orchestrator
  makes it, once what its recommendation rests on is back, save where the procedure gives it to
  another agent. A sheet a procedure has made another way is made as it says; the message and
  the question stay as here. A question `auto` leaves unasked needs no `option-sheet`.
- **The message links the sheet,** right before the call, after the rest of this step's print
  where it is printed with it: first `design-harness show <the sheet's absolute path>`, which
  opens the sheet on the owner's screen and prints its link line, then that line pasted as the
  reply's own text, a markdown link whose target is the sheet's full absolute path (in a
  cloud session, the sheet attached to that message instead, as `show` says there). A link
  written in the session's reasoning, or a sheet named without its link, is not shown: while
  the question is open the owner may see only the question, whose text can be neither
  clicked nor copied. The `require-sheet-link` hook refuses the question about a sheet
  `option-sheet --numbered` or `copy-sheet` made, the one that carries its title, until the
  sheet has been through `show`; a sheet a redraw under another name replaced is forgotten
  with `design-harness show --drop <path>`. Beside it stands, a line each, only what holds whichever option is picked and is on
  neither the sheet nor the question: an example that is made up, what is put right in any case. It describes no option and links
  none of the captures and mocks behind the sheet, but for the mock page of an option whose
  motion or video loop starts or plays there (above, „What the run decides itself" →
  „Motion built in code"; `docs/site/pictures.md` → „Video sections"). An owner who asks to see one larger gets its capture's link.
- **The question decides.** Its first sentence is the sheet's title, word for word (the
  hook knows the question's sheet by it), and it is worded as the owner reads it, never in the
  procedure's own („look", not „design language"; „layout", not „composition"), and its text
  says what „Other" takes and what its stop has it say, with no file's path. An option that has
  a column carries its number and name; its description is one plain sentence on what speaks
  for it and what against it, which repeats nothing of `--about`. Where its stop
  gives the description something to say (what keeping today's version still builds, what a
  reading found), it says that too, in plain words.

Never open a browser or a window for the user, but for the sheet or picture `design-harness
show` opens in the system's picture viewer (above, „The message links the sheet") and the
sign-in window of 2 → „Signing in"; never hand over an `.html` file in place of the sheet.

## 5 — Build, routed by the answers

Say which route is running. Nothing below stops to ask, unless the procedure names a
stop; a genuine decision only the owner can make (a legal claim no record or skill of
the project states, a fact only the owner holds) is left out of the build, never
guessed, and listed as a question at the end of the report, with the build otherwise
complete.

**The before state is step 2's captures** (same tree, nothing changed since). Only a
measurement an acceptance criterion compares against and step 2 did not take is added
now, by the capture agent, before any builder starts.

**Write the spec** to the scratchpad (`improve-spec-<surface>.md`), implementable
without seeing any screenshot:

- Per surface: the one thing the user should do there, the structure (the zero state
  included), and the copy verbatim, each line as it last stood: as printed in step 4, unless it changed since.
- The references to follow for each change: its fixes, by their sections of
  `docs/engine/fixes.md`, always ending with `docs/engine/assessments.md` → „Polish" —
  and, for a rework, the chosen direction's
  mock files
  and screenshots as the target picture (or what the procedure names in their place).
- **Named deviations:** every house-style rule the approved design overrides, each
  mapped to the skill entry it overrides (opening the reference files is safe now: the
  design is settled). An unnamed deviation will be linted away. A build that changes
  what a design record describes — `DESIGN.md`, and any record the procedure adds —
  rewrites that description in the same build, as a description of what now ships,
  never as a rule: „today's windows hold two rows", never „a window holds at most two
  rows", and never with the owner's note from this run quoted as the reason a thing
  must be so. A later direction reads it as the incumbent, not a limit. A rule a
  record states (a fact said once per page, a value the owner approved) is not such a
  description: a build that would break one reports the clash to the orchestrator
  instead of rewording it.
- **The owner's reactions stay in the run.** A rejected direction, a disliked element
  or a picked candidate is a judgement of that composition, not a ban on its parts,
  which may work in another. It is recorded in this spec and binds this run only; an
  unpicked direction is not a rejection. It is never written into `PRODUCT.md`,
  `DESIGN.md`, a README, a component's header comment, a project's `CLAUDE.md`, its
  „Design-run instructions" or a skill as a standing rule („never X", „owner rejected Y",
  „forbidden"). A standing rule is added only when the owner explicitly asks for one —
  or answers „Write it" to one step 8 proposes —, in their words, credited to them. A deviation that restyles a control other pages
  also draw is never page-local (one look per control): the spec makes it surface-wide,
  with its blast radius in step 4, or drops it.
- **What is removed**, and what stays with the answer to "what does this carry that no
  element of the new design carries?" — an element kept without an answer is a
  finding, not "unchanged".
- **Siblings** the user ticked, as surfaces of their own: the frame changes, the body
  stays. A frame change siblings share is also an edit to the skill entry that
  describes it.
- **Width behaviour** for anything living in more than one container: fixed, hug or
  fill, and which part absorbs leftover space.
- **Acceptance criteria**, 3–7, checked on the after-screenshots: what the eye lands on
  first, what disappeared, what the zero state shows — at least one testing the
  surface's product principles (`PRODUCT.md`) rather than affordance, and at least one
  quoting a copy block as it will render and saying what it *says*. A criterion that
  measures a height or a count states the data volume it assumes, read from the
  capture account — never from a mock's made-up data.
- A surface-wide change is a three-part deliverable: the token source, the rule in
  `DESIGN.md` (or the skill) that documents the value, and the redone measurements or
  checks that attach to it, with the blast radius stated — each part as the procedure
  names it for its surface.

**Then route:**

- **Fixes or a rework, nothing structural ticked** (Route A) → spawn one
  implementation agent (Agent tool, background, `general-purpose`). When the spec spans more than one frame
  (a scope-file run, or a look change carried to the siblings), split it into
  consecutive builders instead, each with this same prompt plus the previous builder's
  notes and `git diff --stat`: the first takes the tokens and the look; never two at
  once, since they share the stylesheet. Size each slice to about four sections of one
  page, or four pages of one kind (a section or a page takes a builder about 20
  turns), and never hand one builder „the remaining pages": a frame larger than that is
  two or more slices — a builder handed a whole site's pages runs for hundreds of turns
  and fills its context long before the end. Its prompt:
  - the spec's path; its named deviations are licensed — implement them, never lint
    them back;
  - read the references the spec names, `docs/engine/assessments.md` → „The craft
    floor" and `docs/engine/refuse.md`, and the surface's implementation
    skill in full, as the procedure names it — never the `frontend-design` skill; the
    spec's last reference, `docs/engine/assessments.md` → „Polish", is run once, when
    every change of its own is built;
  - the three rules of „Who does what" and, in a worktree, its two worktree rules;
  - the dev server's URL (step 1), every capture tool's `--base`;
  - captures and measurements go through the dispatcher's tools, each that takes it
    with `--surface <s>` (step 2) (`design-harness mock-shots --surface <s>` with
    `--css` to hide or override elements, `design-harness measure --surface <s>
    --overflow`, `design-harness site-walks --surface <s>` for open menus and the other
    interactive parts — what it could not get through is named not walked, with its
    reason — `design-harness crop`), never a `run-code` script;
  - run `design-harness detect-overlay --surface <s> --base <dev server URL> --pages
    <the changed pages> --out <dir>` once over the pages the build changed (the pages it built, and each sibling
    the spec carries a frame change or a changed shared style to; a page it removed
    aside, whose address answers with a status, not a page), as step 3
    runs it (a `ui` surface's saved sign-in, an exit 3, and the `--rules-off` list built as
    step 3 → „Assessment B — detector and browser evidence" builds it, written into this
    prompt whole), and fix what is real where the build brought it or the spec's scope
    reaches it; a finding on what the build did not change and the spec does not reach is
    left unfixed, as is one the surface's procedure exempts, and one it reads as a false
    positive, with why. With consecutive builders
    (Route A's slices, Route B's phases), only the one whose prompt names it the last runs
    it, over every page any of them changed (the orchestrator lists them), and the others
    run none. A
    piece a page shows only once walked to it (a result, an opened part), or only to
    another account than the saved sign-in's (an empty account's zero state), is not
    overlaid, and the report names it so;
  - commit the build on the run's branch (one sentence in the project's style; nothing
    reaches the owner's branch before the report merges it, 7 → „The merge"), then run the surface's checks —
    each command of `surfaces.<s>.checks`, in order, once, immediately before
    reporting, scoped to what the diff touched where a check takes a scope (a check may
    need the committed tree). One test run at a time — never two live, never
    kill-and-restart. Fix every failure — each fix committed on the run's branch and
    its check run again, so the checks reported are the committed tree's — unless the
    agent's context is past ~250k tokens: then it reports the failing check's output
    instead, and the orchestrator hands it to a fresh agent with that output and
    `git diff --stat`. With `surfaces.<s>.checks` empty nothing is checked, and the
    report says so. Report files changed, checks with results, anything it could
    not build as specified, with why, each piece its detector run did not overlay, and
    each detector finding it left unfixed (outside what the build changed and the spec
    reaches, as the surface's procedure exempts, or as a false positive, with why), with
    its rule and page.
  After each builder reports, the orchestrator reads its check results before the next
  builder starts; a builder that reports a check failing hands that output to the next
  one (or a fresh agent) before any new slice is built.
- **Any structural proposal ticked** (Route B) → one plan for everything, so there is
  one build, made in this run: write the design as a brief in the format of
  `docs/engine/directions.md` → „The brief" (job and
  audience, outcome and proof, the selected direction, scope and boundaries, states,
  interaction and layout, constraints) to the scratchpad as
  `improve-brief-<surface>.md`, with the spec above appended. Then spawn background
  agents in turn (Agent tool, `general-purpose`), all in this tree — planning reads a
  great deal of code, so it never runs in this session, and never in an agent that
  then builds, whose every turn would re-read that exploration:
  - a **plan agent** that reads the code the brief touches and writes a phased spec
    beside it in the scratchpad (`improve-phases-<surface>.md`): consecutive phases,
    each sized as a slice above (about four sections of one page, or four pages of one
    kind), each naming its files, the brief's and spec's items it builds and its
    acceptance criteria, the tokens and the look first, and the phases that can be built
    side by side marked so (below); it answers every question from
    step 4's recommendation and the direction picked (both passed verbatim) and returns
    the phased spec's path and summary;
  - then the build, phase by phase, **one implementer per phase**, in turn, save the
    phases the plan marks side by side — builders share the stylesheet, the layout and the
    frame, so two at once is only for phases that touch none of them: each is spawned
    fresh with the prompt of Route A, its phase as the spec — the phased spec's path and
    the brief's (`improve-brief-<surface>.md`, the spec appended), its phase named, so
    every item the phase names is read in the brief's own words and a command the brief
    names for one runs as named — the previous implementer's notes and `git diff
    --stat`; it commits its phase and runs the surface's checks
    (`surfaces.<s>.checks`) before it reports, and the next phase starts only once
    they pass (or their failing output is handed on, as in Route A), save one built side by
    side (below), which leaves both to the phase after it. A decision only
    the owner can make is left out and listed, as above (under `auto`, returned as a
    decision-stop item). This session reads the implementers' reports; the last one's
    is the run's result.
  - **Phases built side by side.** Where a page's or a surface's parts stand in files of
    their own, the plan agent arranges the phases so that the middle ones share no file:
    - **the first phase** builds, beside the tokens, the look and the frame, everything
      more than one later phase would otherwise edit: the shared classes and components with
      their index, and the page with each later part's own file made, empty but whole, and
      placed in its order;
    - **the phases after it** are marked „side by side" where each only fills files of its
      own. The plan lists, for each, every file it may change or create, and no file stands
      in two lists. A part's styles go into its own file, or a stylesheet of its own the
      first phase made and loaded. A phase that removes a file, changes a redirect or a
      setting, or needs a file on another's list is not marked, and is built in turn;
    - **a closing phase**, always built alone and last, holds what reads the whole: the
      records, the polish and the detector run, with whatever is left to build.

    Where the code gives the parts no files of their own, or only one middle phase would be
    left, nothing is marked and every phase is built in turn. The phases marked are started in
    one message, at most three at a time, once the first phase's checks pass. The prompt of
    each gives its list of files and says, in place of Route A's lines on the commit and the
    checks: leave the polish pass to the closing phase; change no file off the list, and return what another file would need for this part
    (a class, a token, a record's line) in place of adding it; commit nothing and run none of
    the surface's checks, which read a tree the others are still writing; look at the part
    with the capture tools, and read an error the dev server names in a file off the list as
    another builder's, looking again once it is gone. Once all of them are back, the
    orchestrator checks with `git status --porcelain` that only the listed files changed and
    writes what each returned into `run.md` before it saves them as one step
    (`docs/engine/saved-run.md` → „Saving as the run goes"). The next phase's implementer, as
    its first act, unless a resumed run has already, commits the whole group in one commit, its files staged by their paths (one
    commit, since a run cut short between two would lose the second's files), then adds what
    they returned as needed and runs the surface's checks, fixing what fails, before its own
    work.

While an agent runs, do nothing that collides with its edits — it shares this tree,
its ports and its claims.

**Under `--spec`** („Spec and verify modes") the spec is written to `<file>` in place of
the scratchpad — replacing a file already there, which the report says — and the run
routes nowhere: no implementer, no plan agent, no commit. A stop the procedure names at
this step is still asked (the site's new set of photographs), before the spec is
written. The build and its verification are other sessions', and the scratchpad is
not kept once this one is over, so the file stands alone:

- **Its head:** the procedure (site or product UI) and the scope as step 0 read them
  (the arguments' own words, so `--verify` can repeat them, and the area a product UI's
  whole-surface run covers, `docs/ui/run.md` → „Step 0 — the surface's records"), the surface, the commit the run designed against
  (`git rev-parse HEAD`) and the date.
- **The spec** as „Write the spec" lists it, the copy verbatim, the named deviations
  and the acceptance criteria; for a structural change, Route B's brief above it
  (`docs/engine/directions.md` → „The brief"), for the project's own planning to phase — no plan agent runs.
- **What verification needs:** the before score with each heuristic's score; every P1
  and P2 finding of the diagnosis in Assessment A's words, each marked open where step
  3 narrowed or left it; Assessment B's findings, each with its rule, page and element; step 2's state list as the capture agent took it (surface,
  state, how to reach it, account, viewports), the inventory's states included; the
  user's notes with how each is answered; and what the procedure's blind readers
  returned on the before state, where it ran them then.
- **The pictures:** every capture of the state list, and the chosen direction's mocks
  and screenshots (or what the procedure names in their place), copied into a folder
  beside the file named as the file without its extension plus `-assets`, and named in
  the spec by paths relative to the file.
- **„Records the build writes":** each record the build must change with the code —
  `DESIGN.md` and any record the procedure adds, rewritten as „Named deviations" says,
  a record the procedure would have committed before step 5 — and each learning the
  owner approved at step 8, with its destination.

**The everyday sections.** Once the build is committed, the orchestrator reads the warnings of
step 0's `config show` run without `--surface` (in the run's tree): where one says that a
surface's `CLAUDE.md` has no everyday section, or holds it as another version of the plugin
wrote it, the section is written as `docs/engine/setup.md` → „The everyday section" says, for
each surface warned of that has its records, in one commit of its own, `design-harness: the
everyday section of <the surfaces' names>`. Nothing is asked; the report names it in one line
(7). A section warned of as holding only one of its two marker lines is left as it is, and that
line of the report names the file and the marker line that is missing, for the owner to put right.
A run that builds nothing, and one under `--spec`, leaves them as they are: the next that
builds writes them.

## 6 — Verify (at most two fix rounds)

When the build reports:

1. Resume the capture agent with the same state list on the same tree: the after
   state, the same states and viewports as the before, plus one side-by-side sheet
   per surface (`design-harness option-sheet`, before beside after).
2. Run step 3's two assessments again on the after state, both at once (fresh agents,
   same prompts). Assessment A also gets the before captures, the after captures, the
   sheets and the spec's acceptance criteria, and returns each criterion pass or miss
   with the picture that shows it; the before beside the after — **is this better, or
   merely spec-compliant?** (less to read counts as better; a block that aligns now
   but carries more text is not); on a full-page capture, whether consecutive sections
   share one left edge; and a concrete delta for every miss. **Beside them, every P1
   and P2 finding of the before diagnosis is checked on its own** by a fresh agent
   that gets only those findings' words (no fix, no spec, no before captures) and the
   after captures, and says of each: gone, or still standing, with the picture that
   shows it. „Better than before" describes the change, not the surface. A finding
   still standing that the spec's acceptance criteria covered in full is a miss, fixed
   in the rounds below; a finding narrowed or left at step 3 is never a miss and stays
   open; any other is reported open with A's words, and where A's step-6 verdict on
   its section reads „keep", the report prints „open" instead. Assessment B's after
   findings are read against the builder's report: one it named left unfixed, and one on
   an item the surface's procedure exempts, go to the report as step 7 says, save one the
   surface's procedure has step 6 draw and ask (`docs/site/core.md` → 5 → „The
   implementer"), which is a miss for item 4; any other on
   what the build changed that the before's B did not report (on a new screen, any other)
   is a miss; the rest stand as the before's findings do. Under `--verify`, with no
   builder's report, the spec's B findings stand for the before's, and the pieces this B
   did not overlay stand for the builder's in the report (7). Record the after score
   (`docs/engine/assessments.md` → „The score" → „Its record").
   Beside them run the blind readers the procedure names.
3. Confirm the verdict yourself from the side-by-side sheets and from each picture a
   miss points at — never every after-screenshot. Where you disagree with A, your
   reading wins and the report says so.
4. For each miss, give the builder concrete deltas — resume it with `SendMessage` only
   while its last completion notification reports under ~250k `subagent_tokens`; past
   that, every later turn of a resumed builder re-reads its whole context, so spawn a
   fresh agent with the spec, `git diff --stat` of the build, the file and line range
   and the delta. An owner decision is a new dated section of the spec, built by a
   fresh agent from that section (split into consecutive builders, one per area, when
   it spans more than one — step 5), not a fix round, and resets the count; a
   correction that judges the look without naming the fix („cold", „sterile") is
   answered with two or three variants on one sheet and the step-4 question, never one
   rebuilt guess. Before the owner sees them, the variants are ranked blind at one
   scale beside crops of the reference the owner named (or what the procedure names
   where none was named); where there is none, they are not ranked. A variant that
   reading ranks below every reference the owner named, for a reason it names, is
   redrawn once from that reason, keeping the correction's direction. The sheet gives
   each variant's rank in its picture's caption, before and after any redraw, and its last
   column, in place of today's version, is what the run built, from the after captures, named
   „As built now". A miss whose fix
   would change the look the owner picked — a picked screen's ground, picture or
   staging — is drawn the same way and asked, never built as a fix. Re-verify on step
   2's whole state list and every viewport in it — a delta made for one width changes
   the others — and, after a round that fixed a detector miss, run Assessment B again
   over the pages it changed. **Two fix rounds at most**; a residual miss is reported, not looped on.
   In a creation of a site it is replaced by a plainer form that passes, and nothing of this item is
   asked but the owner's own correction (`docs/engine/create.md` → „No flaw is left for the owner").

**An owner's request to check more.** Where the owner, after the build, asks the run to
check what step 2's state list does not hold — a part walked again, a width, a state —
it joins the list as one more state from then on: the capture agent takes it on the
after state with the tool that reaches it, and it is judged as 1–4 judge the rest, a
miss it shows being a miss of the current round, within the two. A form's error lines
are reached with `app-shots` steps that leave a required field empty and press its send
control only where the form's code shows it checks its fields before it sends (a
`required` field in a form that neither `novalidate` nor its send control's
`formnovalidate` switches off, a script that stops before the request), so no step sends; where the
code does not show it, the state is named not walked, with why. Where the run has
already reported, it answers the request with a short report of its own — the state
checked, pass or miss with its picture, any fix committed — ending as step 7's report
ends. Where the list already holds what the request names, at the width it names, nothing
joins it: the run answers with that state's after capture, pass or miss with its picture,
a miss being one of the current round, within the two, or, for a state the list names not
walked, with the reason it gives, or, where it has already
reported, with that short report. Either way the request is a step-8 candidate (8 →
„Where each learning goes").

For a structural build the surface's checks ran after each phase or group of phases; still run
1–4 on the surfaces the build touched.

**Under `--verify`** („Spec and verify modes") the spec file and its pictures stand in
for steps 2–5, and the build is someone else's:

1. The capture agent takes the spec's state list on the build, at the same viewports,
   and makes the side-by-side sheets with the spec's before captures. A state the build
   removed is named so; a state the list can no longer reach is named not captured,
   with why.
2. Item 2 as written, Assessment A given the spec's before captures and acceptance
   criteria; the before findings checked one by one are the spec's P1 and P2 findings,
   and the before score is the spec's; the after score is recorded as
   `docs/engine/assessments.md` → „The score" → „Its record" says. The blind readers the procedure names, and every other
   check its step 6 adds, run as written, their misses joining the list below.
3. Item 3 as written.
4. In place of item 4, the **fix list** — every miss, every failing reader, every
   before finding still standing that the acceptance criteria covered: the picture that
   shows it, the concrete delta, and the file and line range where the run can name
   them. A miss whose fix would change the look the spec's direction picked is listed
   as a question for the owner. Nothing is built, edited or committed, and no fix round
   runs; the surface's checks are the build's and are not run here.

## 7 — Report

- **Exactly one link first, labelled as the result** — the preview: the dev server's
  URL (step 1: the resolved `surfaces.<s>.url` of this tree) serving the state that
  would go live („The redesigned page: …"). Any other URL below it, each with one line
  on when to open it. A run that built nothing has no preview: its report starts with
  the before score, where it took one.
- **The score before → after** on one line („24/40 Acceptable → 33/40 Good"), the
  after taken from the last Assessment A run, then each heuristic whose score moved,
  with both scores. When the two runs scored different heuristic sets (a heuristic
  marked n/a on one side only), print each total over its own maximum and say they are
  not like-for-like.
- What changed (files), each acceptance criterion, the check results, residual misses
  with a recommendation, every finding open — a before P1 or P2 still standing (step 6
  → 2), and one narrowed, left or out of scope at step 4 with its rule — in one list,
  siblings that now look different and are left for later, the "not judged" list, the
  pieces the builder's detector run names not overlaid in a line of their own (each
  judged where step 6 looks at it again: in the after captures of the state list it takes
  again (step 2's, and on a new screen the spec's too), or by a check step 6 runs on that
  piece (on a site, an interactive element's `interaction-check`,
  `docs/site/interactive.md` → „On the page"), or in a walk the surface's „Design-run
  instructions" have step 6 take, at the widths it takes it at; where none reaches it, as
  with a piece in a sibling's walked state that no such walk takes, or at a width none
  takes it at, it is named „not judged" with why), each detector finding the builder's run left
  unfixed (outside the build and the spec's reach, as the surface's procedure allows, or
  as a false positive, with why)
  and each Assessment B finding on an item the surface's procedure exempts, with its rule
  and page, apart from the open findings, and any decision collected during the build.
- What the procedure adds to the report, and every staleness the run noticed in a
  record it does not refresh (the product facts, the voice digest), with what makes it
  behind (the facts' commits or the stamp's age; the digest's export day) and the
  command the owner starts for it: for the facts `/design-harness:improve <the site>` with
  nothing after it, the sync that brings them and the site's pages up to date together; for the digest a site's record task,
  named on the project's site surface whatever the run's surface.
- Where the run committed the settings file step 0 wrote in its worktree (1 → „Isolation", item 4)
  and the merge did not go through for it, what the main tree's copy needs.
- **The merge.** A run that built, or committed anything on its branch, merges it into
  the branch the owner's main tree has checked out once everything above is written and
  before the report is shown: `design-harness run merge`, from the run's worktree. It
  fast-forwards that branch where it can, else makes one merge commit; where the branch
  holds nothing new, it says so and nothing changes. Where it merges nothing else — the
  worktree holds uncommitted edits, the owner holds uncommitted changes to a file the branch
  changes, the main tree is on no branch, or the merge conflicts and was undone — the report says so in one line, with what
  the command printed, and the branch stays for the owner. A run that worked in a worktree
  the owner's session already sat in when the command began (1 → „Isolation") merges
  nothing, since that branch holds more than the run, and its report names the branch; a
  design run a sync started, in a worktree the sync entered itself, merges as any run. A run that is a part of a creation merges nothing:
  the creation merges (`docs/engine/create.md` → „7 — The report"). Under `auto`, `--spec`
  and `--verify` nothing is merged: the caller decides what happens to the branch. **Every
  commit the run makes on its branch after the report** — a correction the owner asks for,
  the lessons, a settle — is merged the same way once it is made, and the message that
  reports that commit says in one line that it is merged, or why not. So is a lessons commit on
  the branch of a run that built nothing and committed nothing before it (ended on „Verdict
  only").
- **The branch and the preview link.** A run that built has committed its work on its
  worktree's branch and merged it (above); the report ends with the line „Merged
  `<the run's branch>` into `<the owner's branch>`" (or why not, with the run's branch's name) and the preview link above
  — with, where the run started the server the link points at, its port, how to stop
  it, the time it stops by itself and the command that starts it again (1 → „The
  surface's dev server") — followed only by the lessons line (below) and the one line
  the procedure names for a question it asks at the end of the run, where it asks one
  (the site's settle line, `docs/site/settle.md` → „Who asks it, and when"). A
  run that built nothing but committed something alone on its branch (a record a step
  wrote, a record's line) ends its report with the branch's name and those commits, merged as above, and the
  lessons line. Under `auto` the report to the caller names the branch and its
  commits, never merged, and carries no preview link („Unattended runs (`auto`)"). The
  user looks at the running result through the preview link, the same work their own
  branch now holds, and asks for changes here; the
  run's worktree stays, serving the preview, until the work is done (8). A question the procedure asks
  at the end of a run (the site's settle question) is asked after the report, never
  under `auto`.
- **The lessons line.** Every report — a run's that built nothing, and under `auto`,
  `--spec` and `--verify` too — ends with this line, after everything above (under
  `auto`, after the decision-stop items) and before only the line the procedure names
  for a question it asks at the end of the run: „If
  you go on changing this design in this session, run `/design-harness:lessons`
  before you finish." (8). A run that is a part of a creation prints neither that line
  nor the end question's: the creation asks the lessons once, for the whole, and settles itself
  (`docs/engine/create.md` → „A part's start and end"). A run that ends with one line at step 0, or at step 1's first check (no surface
  picked, what it works on not committed, a site's record task on a surface that is not a
  site, a note already met, a new screen without its brief, a `--verify` file no design run wrote or a scope that is
  not its spec's, `--spec` and `--verify` together, a README run given `--spec` or
  `--verify`) prints
  no lessons line; a run that stops later (at step 1, its server never answering)
  ends what it says with it.

**Under `--spec` and `--verify`** („Spec and verify modes") nothing was built in the
run, so no branch is named and no end-of-run question of the procedure is asked: the
report names the command the owner runs for it once the build is merged.

- **`--spec`:** the one link first, labelled as the result, is the spec file's full
  path. Then the before score, the direction picked (or taken on recommendation), the
  recommended changes as step 4 printed them, every new line of copy as the spec holds it, every finding
  open, each Assessment B finding on an item the surface's procedure exempts, with its
  rule and page, the „not judged" list, the questions left for the owner, any staleness, and the
  command that checks the build once the project has made it:
  `/design-harness:improve <the scope> --verify <file>`.
- **`--verify`:** the one link first is the dev server serving the verified build (under
  `auto`, the command that serves it: `surfaces.<s>.start` as step 1 filled it, from the
  project root of the tree holding the build, with that tree's branch and commit). Then
  the score before (the spec's) → after as above, each acceptance criterion pass or miss
  with the picture that shows it, what the blind readers found, every finding open, each
  Assessment B finding on an item the surface's procedure exempts, with its rule and page,
  each piece step 6's Assessment B did not overlay, in a line of its own, judged in the
  after captures of the spec's state list or by a check step 6 runs on that piece (on a
  site, an interactive element's `interaction-check`), or in a walk the surface's
  „Design-run instructions" have step 6 take, at the widths it takes it at, or, where none
  reaches it, named
  „not judged" with why, the fix list (6 → „Under `--verify`"), and the „not judged" list.

## 8 — Learnings, when the owner is done

The run files its lessons itself, never at the end of a build or a fix round — the
user tweaks the design after it is built. A run that is a part of a creation files none:
the creation starts `/design-harness:lessons` once, at its end
(`docs/engine/create.md` → „The end"). The run starts
`/design-harness:lessons <s>` (the Skill tool, the run's surface as its
argument):

- when the owner says the work is done, before the question the procedure asks at the
  end of a run, where it asks one — a run that ends building nothing but still asks
  that question (the site's settle question after „Keep today's page") included;
- when the run ends building nothing and asks no question at its end — on „Verdict
  only", as a run on „Verdict only" ends, or on „good as it is" through the owner's
  keep at a stop the procedure names — after the user rejected, kept or corrected a
  finding, a direction or what the procedure renders in its place: at once, before the
  run ends.

When the user abandons the work, the run names its lessons in one line instead. A
removal of the worktree a run offers when it ends building nothing (1 → „Isolation";
4 → „Nothing is worth changing") is offered only once the skill has reported; where the
skill committed a lesson on the run's branch, none is offered: the lesson is merged, and the
worktree goes as below. The skill walks the
session — the run, and every change the owner asked for after it — routes each lesson
as below, asks for them in one question, and writes only what the owner approves, committed on the
run's branch and merged (7 → „The merge"; under `--spec`, into the spec's „Records the build writes"). **The
worktree goes once the work is done:** a run that entered one, committed something on its
branch and merged all of it removes it after the question the procedure
asks at the end, unasked, since nothing on it is left unmerged (whether its branch goes with
it matters not: the owner's branch holds all of it). It first stops any server it
started from it (1 → „The surface's dev server") and checks, from the worktree:
`git merge-base --is-ancestor HEAD <the owner's branch>` succeeds and
`git status --porcelain` prints nothing. Then `ExitWorktree` with `remove` and
`discard_changes`, since the tool counts the merged commits as the branch's own and refuses
them otherwise (a resumed run: `docs/engine/saved-run.md` → „A worktree to remove"). One whose last merge did not go through, or whose check finds anything,
keeps it, saying so with the branch's name. A run that committed nothing on its branch offers
the removal instead, as 1 → „Isolation" says. The saved
run is closed last, after the question the procedure asks at the end and any removal of the
worktree (`docs/engine/saved-run.md` → „The end of a run"). The owner, or a project's own end-of-session command, starts the same skill when the session goes
on past the run (7 → „The lessons line").

**How the learnings are asked:** all at once, as one list. The message before the call
lists every learning proposed, numbered, each with the lesson in the owner's words and
its destination; one the owner took back by a later word in the session is marked so
(„you took this back") and is left unless named. Then one `AskUserQuestion` call, one
question: „Write these lessons? To leave some, or to word one differently, type their numbers under
Other.", with „; one marked „you took this back" is written only if you type its number"
where any is so marked, and the numbered list repeated in the question's text, since
while it is open the owner may see only the question — „Write them all (Recommended)", its description naming how many it writes and where, then „Leave them all". Under „Other" the owner names the numbers to leave,
or a number with other words, which are then that lesson's words; every number not named
is written (one taken back, only where named). A lesson written so is the owner's „Write
it" to it, and one left their „Leave it": the passages that name those two answers mean
these. A criterion or a procedural rule is proposed only from what the owner said in the
session, and the owner's „Write it" to it is the owner asking for that standing rule in so many words
(5 → „The owner's reactions stay in the run"): it is written in the owner's words from
the session, credited to them and dated.

**Where each learning goes** — the one statement of the routing, which
`/design-harness:lessons` applies:

- an owner's reaction to a picture or a composition (a direction rejected or picked, a
  change asked for) → the surface's calibration gallery (`surfaces.<s>.records.calibration`),
  as pictures under the verdict folder that names the reaction (a direction picked →
  `liked/`; one rejected for a reason, or a change asked for → the folder naming it: one
  of `defaults.calibration.verdictFolders` where one names it, else a folder named for
  the reaction in the owner's words — `too-<word>` in lower case where the owner judged
  a quality („heavy", „long"), else two or three of the owner's words for the fault, in
  lower case joined by hyphens (`hides-minimum-fee`) — made when its first picture is
  filed), never a sentence in a
  record: the reaction stays in the run's spec and binds that run only (step 5 → „The
  owner's reactions stay in the run"). Where the procedure files the owner's reactions
  at steps of its own, those govern and this step proposes no picture but the ones that
  passage hands to it: on a marketing site, `docs/site/core.md` → „What the site adds to
  the shared steps" → 5 → „The owner's reactions", whose anchors — a section or a piece
  the owner turned down for how finished it looks — this step proposes, into the
  gallery's folder that passage names (nothing else is filed as a reaction's picture, at
  the learnings neither; the items below still apply). Where it names
  none (a product UI), this step proposes them. A surface that keeps no gallery (a
  README, `docs/readme/core.md` → 8) files none: its reactions are named only;
- a criterion a judgement should apply → the surface's `PRODUCT.md`, only in the
  owner's words, credited to them;
- a token (a value of the look) → the surface's `DESIGN.md`; a change the owner asked
  for that names its value (a colour, a size) is this item's, not a reaction's;
- a procedural rule that holds for this project only (how its runs must go, a file of
  its own a run must read) → the surface's `PRODUCT.md` → „Design-run instructions",
  under the heading of the step it binds — a rule binding several steps as a bullet
  outside the steps' headings naming the steps it binds, and one binding the whole run
  as a bullet naming none;
- a gap in this procedure → named in the report as a proposed change to the plugin
  (`design-harness`), never patched into the project;
- a description of today's composition → nowhere: the build already rewrote what the
  records describe (step 5 → „Named deviations").

A learning the surface's records already hold is named as held, with where, and not
proposed.

## Constraints

- **No code and no repo edits before step 5.** Until then, the only artifacts are
  captures, the score's record and the direction mocks — all in the scratchpad or
  in the plugin's untracked state folder (`.design-harness/`) — and the exceptions the
  procedure names.
  A `--spec` run's one edit is its spec file and the folder beside it (5 → „Under
  `--spec`"); a `--verify` run makes none.
- **Every picture or page handed to the user is a link, one click from open** — a
  markdown link whose target is the full absolute path written in one piece, or a
  served page's full URL. A directory is not a link to its files. A sheet or picture the
  owner is asked about is also opened for them: `design-harness show <path>…` opens it in
  the system's viewer (none in an unattended or a cloud session) and prints the link line
  to paste (4 → „A choice between pictures is made on one sheet"). In a cloud session the
  owner can open neither a path nor a served address on its machine: the picture is
  attached to the message, and the page is published as a private page whose address is
  the link, as `show` and `static-server` say when they run there.
- **The user is asked only which direction to take**, and only when step 4 rendered
  more than one (step 4 → „Then exactly one of three things"), beside the stops the
  procedure names and the learnings step 8 proposes. Everything else is printed with
  the run's recommendation and built; the user's corrections come afterwards, in the
  conversation. The blocked-finding call (step 4) is asked once where step 3 found
  one. A second `AskUserQuestion` is allowed only when the user's „Other" answer asks
  for revised directions, or a correction after the build judges the look without
  naming the fix, or a miss's fix would change the look the owner picked (step 6,
  item 4), or where the procedure allows one. Beside these, only the settings' questions
  at step 0 (the values setup is unsure of, `docs/settings.md` → „Writing the
  settings"), the questions of a setup, where the surface is not set up yet (`docs/engine/setup.md`), the question whether to go on with an unfinished run (`docs/engine/saved-run.md` → „An unfinished run"), the surface question `/design-harness:improve` asks before routing where the project has several surfaces and no word picks one (`skills/improve/SKILL.md` → „Step 0", item 3), and the sign-in's (2 → „Signing in"; `docs/site/app-pictures.md` → „The
  capture command") are asked, each only where the session lacks the answer.
