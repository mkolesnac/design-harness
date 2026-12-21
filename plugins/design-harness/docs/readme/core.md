# The README procedure — the core

Read by every README run — a run of `/design-harness:improve` on a surface of kind
`readme`: the repository's README as GitHub shows it on the repository's page — after
`docs/engine/steps.md` — the steps every design run takes — and `docs/readme/run.md`,
which reads the scope at step 0 and names the files the run reads, in order. This file
holds what every README run adds to those steps, under their numbers and section names,
and replaces a sentence of the engine only where it says so. Where it is silent, the
engine's step applies as written.

Paths written `docs/…`, `skills/…` and `agents/…` are under the plugin root, which
`design-harness help` prints on its last line. Settings, records and defaults are named
by their path in the output of `design-harness config show` (`docs/settings.md`), `<s>`
being the run's surface; step 0 resolves them once (`docs/engine/steps.md` → 0), and
every `design-harness` tool that takes `--surface` is called with `--surface <s>`.
„The README" is the file `defaults.readme.file` (its case ignored) in `surfaces.<s>.root`;
„the reader" is the person `PRODUCT.md` → „Who reads the README" names
(`surfaces.<s>.records.product`); „the outcomes" are that file's „What they must be able
to do after reading"; „the pictures' folder" is `<surfaces.<s>.records.folder>/<defaults.readme.pictures>/`.
„The judging viewport" is `surfaces.<s>.viewports.judging` and „the phone viewport" the
phone-wide one of `surfaces.<s>.viewports.default`. The examples are the plugin
fixture's (`tests/fixtures/profile/`): the README of Wordbill's repository, read first by
a developer joining the team.

**What a README is held to.** GitHub shows a README as Markdown with its own styles: no
stylesheet, no script and no font of the project's reaches the page. What a README can
do is its words, their order, GitHub's own elements — headings, lists, tables, code
blocks, callouts (`> [!NOTE]`), folds (`<details>`), a centred block (`<p
align="center">`) — and pictures. So the run's judgement is the reader's: whether the
first screen tells them what this is, who it is for, why they would use it and how to
start; whether they can do the first useful thing with only what the README says; and
whether each picture explains what words would not, in both of GitHub's modes. The
mechanical rules a reader should never trip on are `design-harness doc-rules`'s.

## Where a README run stops

Only at the engine's stops: a fix a binding rule blocks (`docs/engine/steps.md` → 3 → „A
P1 or P2 finding whose recommended fix a binding rule blocks"), the direction when two or
more were rendered (→ 4 → „Then exactly one of three things"; below, 3 → „Rework"), a
correction after the build that judges the look without naming the fix, or a miss whose
fix would change the picked look (→ 6, item 4), and the learnings (→ 8, asked by
`/design-harness:lessons`; in a part of a creation, asked by the creation at its end:
`docs/engine/create.md`). Beside these, only the account a screenshot of the app is
captured as (below, 5 → „A screenshot of the app"), the settings' questions at step 0
(the values setup is unsure of, `docs/settings.md` → „Writing the settings"), the questions of a setup, where the surface is not set up yet (`docs/engine/setup.md`), the question whether to go on with an unfinished run (`docs/engine/saved-run.md` → „An unfinished run"), the surface question `/design-harness:improve` asks before routing where the project has several surfaces and no word picks one (`skills/improve/SKILL.md` → „Step 0", item 3), and the
sign-in's (`docs/engine/steps.md` → 2 → „Signing in") are asked, each only where the
session lacks the answer, and none under `auto`.

## The records and the context

- **The design record** is the surface's `DESIGN.md` (`surfaces.<s>.records.design`),
  the look of the README's pictures; the README's words and order are judged against
  `PRODUCT.md`. A build that changes a picture's look rewrites `DESIGN.md`'s
  description of it as the engine says (`docs/engine/steps.md` → 5 → „Named
  deviations").
- **Context root:** the surface's records folder (`surfaces.<s>.records.folder`), so
  `design-harness context` resolves the README's `PRODUCT.md` and `DESIGN.md`, never a
  site's at the project root. This replaces `docs/engine/steps.md` → „The records and the
  context" → „Context"'s „from the surface's root (`surfaces.<s>.root`)", and the folder of its compound command in a worktree.
- **Assessment B is not run** (below, 3): the detector runs on a served page, and a
  README has none of its own: GitHub renders it, and GitHub's page around it is not
  the README's to judge; `design-harness
  doc-rules` and the facts check take its place.
- **Builds are written, not coded**: the builder writes the README in Markdown and draws
  its pictures as SVG sources filled from `DESIGN.md` (below, 5); no comp round, no
  plates.

## Who does what

The procedure's own rows of the agent table (`docs/engine/steps.md` → „Who does what"),
which replace its rows for the detector and the plan agent:

| Agent | Step | Starts when | Returns |
|---|---|---|---|
| The 30-second reader | 3, 6 | the captures are back; again on the after captures | what the first screen told them, whether they could do the first useful thing, where they got lost, and the two lines FIRST-SCREEN and FIRST-STEP (3 → „The 30-second reader") |
| Pictures | 5 | the README's builder has written the text | each picture's source and its light and dark files (a moving picture's also its two moving files), made with `design-harness readme-pictures`, and the `<picture>` it printed (5 → „The pictures") |

The 30-second reader is a blind reading with `design-harness blind-read`: it sees only
its pictures and the question, nothing of the run, the records or the code. The inventory
agent returns the README's outline and the facts check (2b); the capture agent takes the
README with `design-harness md-preview` (2). No plan agent runs: a README run has no
structural route (3 → „What a README run changes").

## 0 — Scope and the user's notes

- **The scope is `docs/readme/run.md`'s** („The scope"): the README, whole.
- **The files „Design-run instructions" name under step 0** are read now, before
  anything is captured.

## 1 — Worktree and context

- **Isolation** as the engine says: every README run that may build enters a worktree.
- **The README's preview takes the place of the dev server.** A `readme` surface has no
  server of its own (its `start` is null): the run serves the README itself. It starts
  `design-harness md-preview <the README's path in the tree> --serve --port <port>`
  from the tree's project root, in the background (Bash `run_in_background`, its
  `timeout` set to two hours, `7200000`), `<port>` the free port step 0's `config show
  --port auto` printed as `port`, then waits for it as the engine waits for a server,
  in one command that waits by itself: `design-harness config show --surface <s> --port
  <port> --wait 90` (its Bash `timeout` `150000`), which returns once anything answers
  at `surfaces.<s>.url`. `http://localhost:<port>/__md-preview/` is then „the dev
  server" of every step below, and the report's preview link. It renders the README
  again whenever the file changes, so it serves the build as it is written. Where the
  wait fails, or the preview's completion notice reaches the session first, it has
  exited, and its output says why. Where it exits 3 (GitHub could not render the
  file: the GitHub CLI missing or signed out, `design-harness doctor`'s `gh` line), the
  run stops here, saying so and that `gh auth login` is the owner's, having captured
  nothing; the worktree it entered at this step it offers in one line to remove
  (`ExitWorktree`), as the engine's stop at step 1 does. Under `auto` it removes the
  worktree and returns the sign-in as a decision-stop item. Any other exit stops the
  run the same way, with the output's last line. This replaces `docs/engine/steps.md` → 1 → „The
  surface's dev server"'s start and „A surface whose `start` is null" for this
  surface; its rules on a server the run started — the restart where it no longer
  answers, the stop before the report unless the preview link points at it, what the
  report says of it — hold as written, `start` being this command, which only the run
  starts: where the engine's report, or its answer to the preview's completion notice,
  gives the command that starts it again, a README run says instead that asking in the
  session shows the README's preview again, and the run then starts it as above, on the
  same port. A README that does
  not exist yet is previewed once the builder has written it: until then the run has
  no server, and step 2's before state is the empty page.
- **The context** from the records folder (above, „The records and the context").

## 2 — Capture

The state list is fixed, and the orchestrator writes it as such: **the README as GitHub
shows it** — the first screen and the full page, at the judging viewport and the phone
viewport, each in GitHub's light mode and its dark mode — taken in one command:
`design-harness md-preview <the README> --out <scratchpad>/readme-before` (its viewports
default to `defaults.viewports.readme.default`; a viewport the surface's „Design-run
instructions" name is passed with `--viewports`). The everyday state is the light mode
at the judging viewport. Nothing on the page is walked or pressed: where the README
holds a fold (`<details>`), it is captured open as well as closed, by a second capture,
`design-harness md-preview <the README> --out <scratchpad>/readme-before --open-folds`,
whose files are named `readme-open-…`. This
replaces the engine's capture tools for this surface (`mock-shots`, `app-shots`,
`site-walks`, `measure` and `detect-overlay` are not run on it).

**Every picture the README shows** is listed with its file, its size in kilobytes, its
width and height, and whether it has a dark version — read by the inventory agent (2b),
never judged from the list: the captures show it in place.

No screen of another surface is captured here: a screenshot of the app is the build's
(5 → „A screenshot of the app").

**A README that does not exist yet** (`docs/readme/run.md` → „The scope") has no before
state: step 2 captures nothing, and step 3 runs no Assessment A, no `doc-rules` and no
30-second reader on it; the inventory agent's facts check reads the repository for the
commands, paths and scripts a newcomer needs, for the builder. The decision is a rework,
its outline written from the records. Step 4 prints „no README yet" in place of the before
score and the reader's two lines; step 6 holds its readings to their own bars alone, with
no before to fall below; step 7 prints the after alone, its sheets the after's first
screen in each mode.

## 2b — The README inventory

The inventory agent's (`docs/engine/steps.md` → 2b), reading the README, the files it
links to and the code, and capturing nothing:

- **The outline**: every heading in order with its level, and under each the count of
  its words, its code blocks, its lists, its tables, its pictures and its links; the
  words before the first heading below the title; where the first screen of the
  judging viewport ends (from the capture's height, the heading or line it cuts).
- **The pictures**: each with its file, its size, its width and height, whether a
  `<picture>` gives it a dark version, whether it moves (an animated file) and then
  whether a still stands in for it under reduced motion, and whether it is a Mermaid
  block (named so).
- **The facts check**: every command, path, file name, script, flag, version, port and
  URL the README states, checked against the repository — a script against the
  package's `scripts`, a path against the tree, a flag against the code that reads it, a
  version against the package's own — each listed as holds, stale (what the repository
  says instead) or unchecked (what it would take). A stale fact is a finding of its own,
  P1 where a reader following the README would fail on it. **What is not published yet
  holds:** a command or a feature the code has, or „What may be claimed" names, is stated
  like the rest where the published version is behind the code, and is never left out, or
  kept small, for that or for another doubt of the run's own. One nobody could reach once
  it is published (a switch that is off by default, a placeholder in its place) is not
  stated, unless „What may be claimed" names it, and step 4 says which. The check marks each one that
  the repository's own words (a changelog's unreleased part among them, read for this alone)
  say is not released; the orchestrator adds each one that the owner's words or what the run
  or its creation has already found say so of. Nothing else is looked up for this. Where the
  project's product facts say early access or a waitlist in their „Stage" line (in a file
  written earlier, being built or an idea), there is no published version to lack one, and
  none is marked.
  Step 4 names each one marked, with what to publish before the README is pushed, and the
  report repeats it right under its first link (7). A sync, which takes neither step, names
  them in its own report (`docs/readme/sync.md` → „Step 5 — Record and report").
- **The links**: each local link and where it lands; each section that a file it links
  to already covers (a section the README repeats from a file it could link to).

Steps 2c and 2d are not run: a README has no overlays, tabs or siblings.

## 3 — Diagnose

**Assessment A** as the engine says, on the README's captures, with these in its prompt
beside the engine's:

- the reader and the outcomes, by `PRODUCT.md`'s path: the README is judged as a page
  read top to bottom by that reader (the engine's „On a page read top to bottom as
  sections", each section's parts as the README's outline gives them), its outcome the
  reader's first useful step;
- the first screen at the judging viewport, judged alone: whether it says what this is,
  who it is for, why they would use it and how to start, and what of it the reader does
  not need first (a table of contents of a short README, a wall of badges, a long
  install before the reader knows what they install);
- the order: what the reader needs before what they need later — what it is and how to
  start before reference, options, internals and contributing; one name for each thing
  throughout; each term explained where it first appears or linked;
- every command copyable as it stands, in a code block, in the order it is run;
- each picture: what it explains that the words around it do not, whether it reads at
  the README column's width and on a phone, whether it reads in both modes, whether a
  diagram looks drawn for the project or is a default chart (Mermaid's default look on
  GitHub, its boxes too small at the column's width, is a finding where a drawn picture
  would read better); which passage would read better as a picture; and which picture
  would read better moving: one that shows a sequence the reader follows in order (a
  session run command by command, a flow followed box by box), which a still shows all
  at once;
- the facts check and the `doc-rules` findings (below), as findings already made;
- the honesty rules: every claim the README makes is one „What may be claimed" allows,
  or a fact the code shows.

It reads no file of `docs/site/` or `docs/ui/`. This adds to the engine's Assessment A;
the heuristics apply to the README as the page GitHub shows (`docs/engine/assessments.md`
→ „The score" → „What may be n/a").

**In place of Assessment B**, the orchestrator runs `design-harness doc-rules <the
README> --language <surfaces.<s>.language>` (`--max-kb` from `defaults.readme.maxPictureKB`
unless the instructions state another) and holds each finding as a P2 finding (a
`missing-file` or an `anchor` finding P1: the reader lands nowhere), and the inventory's
facts check beside it. The detector (`design-harness detect-overlay`) is not run.

**The 30-second reader** — beside Assessment A, a blind reading: `design-harness
blind-read --surface <s> --question readme "readme=<the first screen, light, judging
viewport>,<the full page, light, judging viewport>"`, which reads as the reader „Who
reads the README" names. The two captures are first copied under neutral names,
`<scratchpad>/readme-reader/<n>/first.png` and `full.png` (`<n>` a number, the key to
which reading it is kept in the scratchpad), and read from there with `--out-dir
<scratchpad>/readme-reader/<n>`: a reader is given each picture's full path, so no
folder or file name may say before or after (`blind-read`'s usage says why). It returns what the first screen told them, the steps they
would take and where they had to guess, where they got lost, which pictures they
understood, what was missing and what could go, and two lines: `FIRST-SCREEN: <0–4>` (how
many of what, who, why and how to start the first screen answered) and `FIRST-STEP:
<yes|no>` (whether they could do the first useful thing with only what the README says).
Each place it names where it got lost or had to guess is a finding, P1 where it stops the
first step; FIRST-SCREEN below 4 and FIRST-STEP no are findings of the page.

**What a README run changes.** The engine's decision (`docs/engine/steps.md` → 3 →
„Decide what the change needs") reads so here:

- **Fixes** — the README keeps its outline: a stale fact, a sentence, a section's
  order within it, a picture fixed or added in place, a finding of `doc-rules`. A README
  being replaced (`docs/readme/run.md` → „The scope") is a rework, never this.
- **Rework** — the README's outline changes: a new first screen, sections reordered,
  merged or cut, a section moved to a file the README links to (a new file in the
  repository, or one it already links to), new pictures. A rework is built in the run,
  by the README's builder (5), whatever it moves: a README run has **no structural
  route** — a section moved into a file of its own is part of the rework's outline, and
  the file is written by the same builder. The engine's Route B and its plan agent are
  not run.

**Rework** is rendered as directions only where „Pictures" leaves the top picture's kind
open (it names none, or names two to choose from): then one agent renders **two
directions of the README's first screen** — each the top of the new README (its title,
its one sentence, its top picture, how to start) written in a Markdown draft in
`<scratchpad>/directions/<a|b>/README.md`, its top picture made as 5 → „The pictures"
says into `<scratchpad>/directions/<a|b>/pictures/`, and captured with
`design-harness md-preview <the draft> --out <scratchpad>/directions/<a|b>/shots --kinds
first` — the two differing in the kind of top picture: a diagram, a title picture, or a
terminal session where one is at hand (5 → „The pictures"), each a kind „Pictures"
allows. A screenshot of the app is never a direction: it is made only where „Pictures"
names it, and then the kind is named. Then the 30-second reader reads each direction's
first screen alone (`design-harness blind-read --surface <s> --question readme
"a=<a's first screen, light, judging viewport>" "b=<b's first screen, light, judging
viewport>"`, one reading each), and
the direction whose reading gives the higher FIRST-SCREEN is the recommendation, the
directions agent's own order breaking a tie. Where „Pictures" names the top picture's
kind, the rework renders no directions: the new outline is the recommendation
(`docs/engine/steps.md` → 4: „No rework was rendered, or it rendered one direction").

## 4 — Print the recommendation

The engine's print (`docs/engine/steps.md` → 4), with these:

- **beside the before score**, the 30-second reader's two lines (FIRST-SCREEN, FIRST-STEP)
  and the count of `doc-rules` findings and of stale facts;
- **the new outline**, where the run reworks: every heading in order, each with one line
  on what it holds, and each section moved to another file with that file's path;
- **the new first screen verbatim** — the title, the one sentence, what the top picture
  shows, how to start — in place of every new line of copy: the rest of the README's new
  text is the build's, written within the outline and printed in the report as the diff;
- **each picture to be made**: its kind, what it shows, where it stands in the outline,
  and, where it moves, in one line what the motion shows that the still does not;
- where the surface has no `DESIGN.md`, one line: the pictures take GitHub's own greys and
  its blue as the accent (5 → „The pictures").

Where the rework rendered two directions, the print leaves the new first screen and the top
picture to the sheet, which shows them, and gives what holds whichever is picked: the new
outline and every other picture to be made. Once the owner has answered, the picked
direction's first screen is printed verbatim with its top picture's line, its motion in it
where it moves, and both go into the spec (5); under `auto` the recommended direction's are
printed at once. The direction question is the engine's: one
option per direction, the one 3 → „Rework" recommends first and marked
„(Recommended)", each option's description saying in its one sentence what its reading's
FIRST-SCREEN found, then
„Fixes only — keep the current outline" where fixes were found too, and „Verdict only —
build nothing" (neither on a README being replaced: `docs/readme/run.md` → „The scope"); the sheet's columns are the two first screens and, where the README exists already,
today's (step 2's capture), each at the judging viewport, light above dark (`docs/engine/steps.md`
→ 4 → „A choice between pictures is made on one sheet").

## 5 — Build

**The spec** is the engine's, with the new outline and the first screen verbatim in
place of the copy, each picture to be made with its kind and, where it moves, the line
step 4 printed of what its motion shows, the fixes `docs/engine/fixes.md` → „Clarify"
(the words) and „Distill" (what goes), and,
last, `docs/engine/assessments.md` → „Polish", as the engine says. Its acceptance criteria include at least: the first
screen answers what, who, why and how to start; every fact the facts check found stale
holds; `doc-rules` reports nothing; and each picture reads in both modes at the column's
width.

**The README's builder** — the engine's implementer (Route A), one agent, with the
engine's prompt save what this replaces: it reads the spec, `PRODUCT.md` and `DESIGN.md`,
writes the README in Markdown (and each file a section moves to), never
`docs/engine/assessments.md` → „The craft floor", `docs/engine/refuse.md` or an
implementation skill (a README has none), and runs no
detector. Its closing polish pass (`docs/engine/assessments.md` → „Polish") is
a README's words: its incumbent is the spec's outline and first screen (the pictures are
the next agent's, and keep their marker lines here); its evidence is the README as
`design-harness md-preview <the README> --out <scratchpad>/readme-polish` shows it, in
both of GitHub's modes at the judging and the phone viewport, in place of the engine's
capture tools; of „Polish the whole path" it applies „Layout and type" and „Content and
code", and of „Verify and finish" those two viewports, the modes and the diff; no state,
interaction or detector check runs: `doc-rules`, run where „The checks" below says, takes
their place. Then:

- **Facts come from the repository**: a command the README tells the reader to run is one
  the facts check found holds, or one the builder read in the code; a claim is one
  „What may be claimed" allows.
- **GitHub's elements only**: headings, lists, tables, code blocks with their language,
  callouts, folds for what most readers skip, a centred block for the top. No HTML
  GitHub strips (a `style`, a `class`, a script), and no Mermaid block where a picture is
  made in its place.
- **The pictures** are the next agent's (below); the builder leaves a marker line
  `<!-- picture: <name> -->` where each stands, and the pictures agent replaces it.
- **The checks**: `surfaces.<s>.checks` is empty on a README; in its place
  `design-harness doc-rules <the README> --language <surfaces.<s>.language>` runs once
  the README is whole. Where the spec names pictures, the pictures agent runs it after
  the last picture is in (below) and fixes every finding, the text's among them; where
  it names none, the builder runs it before it reports and fixes every finding. The
  report gives its result where the engine's gives the checks'.

**The pictures.** One agent, after the builder, makes every picture the spec names, each
into the pictures' folder, and replaces each marker line with the `<picture>` the tool
prints:

- **A diagram or a title picture** is drawn by hand as an SVG source,
  `<the pictures' folder>/<name>.svg`, at the README column's width
  (`defaults.readme.columnWidth`), every colour and face a placeholder named as a token
  of `DESIGN.md`'s frontmatter (`{{ground}}`, `{{ink}}`, `{{accent}}`, `{{label}}` …),
  following `DESIGN.md`'s body („Diagrams"): its labels the words the README uses, at
  most six boxes in a row, the accent only on what the reader must follow. Then
  `design-harness readme-pictures svg <the source> --design <surfaces.<s>.records.design>
  --out <the pictures' folder> --alt "<what it shows, in a sentence>" --readme <the
  README>`.
- **A terminal session** shows a session as the repository holds it verbatim — the
  README's own example output, a test's expected output, a doc's transcript — or as the
  owner pasted it in the session; a run never starts a command of the project's for it.
  Where none is at hand, the top picture is another kind „Pictures" allows, or a title picture
  where it names the terminal session alone, and the
  report names the session that would make it. The session is written to
  `<the pictures' folder>/<name>.txt`, then `design-harness readme-pictures terminal
  <that file> --design … --out … --alt … --title <the project's name> --readme <the
  README>`.
- **A moving picture** — a diagram or a terminal session made to show its sequence one
  step at a time — is made only where the spec names it moving, as step 4 printed it,
  and only for a sequence the reader follows in order: a session's commands, a flow's boxes, a change before and
  after. A loop that only draws the eye is never made. Its last frame is the whole
  picture, the still shown to a reader who asks for reduced motion, so it must read
  alone as any picture does. A diagram's source marks each element with the step it
  first shows in (`data-step="1"`, `"2"` …: one step per thing the reader follows, in the
  order the words around it tell), paced as `DESIGN.md`'s body says („Moving pictures",
  where it has one); a terminal session is marked by the tool, each command and its
  output being one thing. It is made as the picture's kind says, with
  `--animate --frames-out <scratchpad>/frames/<name>` added, and the `<picture>` the tool
  prints names its four files, the stills first. The agent reads the frames in order: a
  frame that adds nothing, adds two things at once or adds them out of the words' order
  is a miss, fixed in the source and made again.
- **A screenshot of the app** is the capture below („A screenshot of the app"), copied
  into the pictures' folder as `<name>.png`, cropped to what the README shows of it
  (`design-harness crop`), shown with an `<img>` and its description, no `<picture>`:
  the app is shown as it looks.
- **Where the surface has no `DESIGN.md`**, the agent first writes it, from
  `setup/templates/readme-DESIGN.template.md`, with `#0969da` as `{{accent}}` and
  `#4493f8` as `{{accentDark}}`, the default faces and the quiet look's overview
  (`docs/readme/setup.md` → R3), and the report names it among the records the
  build wrote.
- Every file stays under `defaults.readme.maxPictureKB` (a PNG or a moving picture's
  WebP over it is made again at a smaller `--width`; a session's WebP still over it as
  a shorter session; a diagram's that would need a frame adding two things at once is
  made still instead, and the report says so); then `design-harness doc-rules` as above; then
  the agent commits
  the pictures, their sources and the README on the run's branch.

**A screenshot of the app.** Where the spec makes a screenshot of the project's app (the
top picture „Pictures" names as one), it is captured before the pictures agent starts,
by the capture agent, from the project's `ui` surface `<u>` (`config show` without
`--surface` names it; where the project has none, the top picture is a title picture,
and step 4's print says so): resolved as `docs/engine/steps.md` → 0 → „Resolve the
settings once" says of another surface, its server found or started as 1 → „The
surface's dev server" says for `<u>`, and captured with `design-harness app-shots
--surface <u>` at the README's judging viewport, signed in as 2 → „Signing in" says.
Where `surfaces.<u>.signIn` is null, every screen is public: it is captured signed out, and nothing
below about an account applies, under `auto` neither.
**The account** is the one „Pictures" names, its credentials the variables `<u>`'s
„Design-run instructions" name for it under `### 2 — Capture`. Where „Pictures" names
none, the owner is asked once, right after step 4's print and before the spec is
written (`AskUserQuestion`: „The README is public: which account's screens may it
show?" — the accounts `<u>`'s instructions name under `### 2 — Capture`, the one its
everyday state is captured as first, at most three, each with its e-mail and what it
holds, the question's text naming any left out, to type under „Other"; then „No
screenshot: draw the top picture instead"; no option is marked
„(Recommended)", since which data may be public is the owner's to say). Where `<u>` has no records yet, or its
instructions name no account, the question's text ends „Type its e-mail under Other.", and its
options are „No screenshot: draw the top picture instead" and „I'll type the account" (its
description: „Type its e-mail under Other instead of picking this."; picked all the same, it is
taken as the first); the account typed is signed in as `docs/engine/steps.md` → 2 → „Signing in"
says. Under `auto`
nothing is asked: with no account named, or with its credentials neither in the session
nor saved for this tree, no screenshot is taken, the top picture is a title picture, and
the report names the account „Pictures" should name or the variables `<u>`'s
instructions name for it; the run goes on (`docs/engine/steps.md` → 2 → „Signing in"
names this exception). A screen showing
what looks like a real person's or a real client's data is never used: the report says
so and names the account to use instead. The server the run started for `<u>` is
stopped before the report, as the engine says of another surface's.

## 6 — Verify

The engine's step 6, with these:

1. **The after captures** are `design-harness md-preview <the README> --out
   <scratchpad>/readme-after`, the same list as the before, and with `--open-folds` where the
   new README holds a fold, whether or not the old one did; the side-by-side sheets are
   the first screen and the full page, before beside after, in each mode at the judging
   viewport (`design-harness option-sheet`).
2. **Assessment A** again as the engine says; **in place of Assessment B**, `doc-rules`
   again (it must report nothing) and the facts check again on the new README (every
   fact holds); and **the 30-second reader again**, a fresh reading of the after
   captures, copied under a neutral name of their own as 3 → „The 30-second reader"
   says. FIRST-SCREEN below 4, or FIRST-STEP no, is a miss of the build, its delta
   the reader's words; a reading lower than the before on either line is a miss however
   the rest reads.
3. **Each picture** is looked at in both modes on the after captures; one that does not
   read in a mode is a miss, fixed by its source, its files made again together. A
   moving picture stands there as the still its `<picture>` gives, whole, since
   `md-preview` captures the page as a reader who asks for reduced motion sees it; its motion is judged from its frames
   (5 → „The pictures", `<scratchpad>/frames/<name>`), which Assessment A gets beside the
   after captures, and a fix makes its frames again with its files.

## 7 — Report

The engine's report, with these:

- **the first link** is the preview `md-preview --serve` gives (1), labelled „The README
  as GitHub will show it", and below it the two sheets (light and dark) of the first
  screen, before beside after;
- **beside the score before → after**, the 30-second reader's two lines before → after,
  and the `doc-rules` findings before → after (none after);
- **what to publish before the README is pushed**, where it states something the published
  version lacks (2b → „The facts check"), right under the first link and its sheets;
- **the pictures made**, each with its source, its files and what it shows, and a
  moving one with what its motion shows; each
  section moved to another file, with the file;
- **in place of the checks**, `doc-rules`'s result;
- **the preview's end**: its port, how to stop it and the time it stops by itself, as
  the engine says, and in place of the command that starts it again, that asking in the
  session shows it again (1);
- where no screenshot was taken for want of an account, or no terminal picture for want
  of a session, the account or the session that would make it.

## 8 — Learnings

As the engine says, with one difference: a `readme` surface keeps no calibration gallery,
so an owner's reaction to a picture or a draft stays in the run's spec and is named only
(`docs/engine/steps.md` → 8 → „Where each learning goes", first item). A criterion goes
to `PRODUCT.md` in the owner's words, a colour or a face to `DESIGN.md`, a rule for this
README's runs to „Design-run instructions".
