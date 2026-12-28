# The README procedure — the core

Read by every README run, after `docs/engine/steps.md` and `docs/readme/run.md`. It holds what
a README run adds to the engine's steps, under their numbers and section names. „Writing it
whole" is a creation's `readme` job, „improving it" a run of `/design-harness:improve-readme`.

Settings, records and defaults are named by their path in the output of `design-harness
config show`, `<s>` being the run's surface; every `design-harness` tool that takes
`--surface` is called with `--surface <s>`. „The README" is the file `defaults.readme.file`
(its case ignored) in `surfaces.<s>.root`; „the reader" is the person `PRODUCT.md` → „Who
reads the README" names; „the outcomes" are that file's „What they must be able to do after
reading"; „the pictures' folder" is `<surfaces.<s>.records.folder>/<defaults.readme.pictures>/`.
„The judging viewport" is `surfaces.<s>.viewports.judging` and „the phone viewport" the
phone-wide one of `surfaces.<s>.viewports.default`.

**What a README is held to.** GitHub shows a README as Markdown with its own styles: no
stylesheet, script or font of the project's reaches the page. What a README has is its
words, their order, GitHub's own elements and pictures. So the run's judgement is the
reader's: whether the first screen tells them what this is, who it is for, why they would
use it and how to start; whether they can do the first useful thing with only what the README
says; and whether each picture explains what words would not, in both of GitHub's modes. The
mechanical rules a reader should never trip on are `design-harness doc-rules`'s.

## Where a README run stops

- **Writing it whole**: which account a screenshot of the app may show, where „Pictures" names a
  screenshot and no account (5 → „A screenshot of the app").
- **Improving it**: a fix a binding rule blocks (`docs/engine/steps.md` → 3), and the
  lessons, once the work is done (→ 8).
- **Either**: the sign-in a screenshot needs, where the session lacks it (→ 2 → „Signing
  in").

## The records and the context

- **The design record** is the surface's `DESIGN.md` (`surfaces.<s>.records.design`),
  the look of the README's pictures; the README's words and order are judged against
  `PRODUCT.md`. A build that changes a picture's look rewrites `DESIGN.md`'s
  description of it (`docs/engine/steps.md` → 5 → „Named deviations").
- **Context root:** the surface's records folder (`surfaces.<s>.records.folder`), in place of
  the engine's surface root, so `design-harness context` resolves the README's `PRODUCT.md`
  and `DESIGN.md`, never a site's at the project root.

## Who does what

The procedure's own rows of the agent table (`docs/engine/steps.md` → „Who does what"),
which replace its rows for the detector and the plan agent:

| Agent | Step | Starts when | Returns |
|---|---|---|---|
| The second reader | 3 | improving it, once the inventory calls something gone, changed or new | 2b → „A second reader, before anything is called gone" |
| The 30-second reader | 3, 6 | the captures are back; again on the after captures | 3 → „The 30-second reader" |
| Pictures | 5 | the README's builder has written the text | each picture's source and files, and the `<picture>` the tool printed (5 → „The pictures") |

No plan agent runs: a README is built by one builder, whatever moves.

## 1 — Worktree and context

- **The README's preview takes the place of the dev server.** A `readme` surface has no
  server of its own (its `start` is null): the run serves the README itself. It starts
  `design-harness md-preview <the README's path in the tree> --serve --port <port>`
  from the tree's project root, in the background (Bash `run_in_background`, its
  `timeout` set to two hours, `7200000`), `<port>` the free port step 0's `config show
  --port auto` printed as `port`, then waits for it in one command that waits by itself:
  `design-harness config show --surface <s> --port <port> --wait 90` (its Bash `timeout`
  `150000`).
  `http://localhost:<port>/__md-preview/` is then „the dev server" of every step below, and
  the report's preview link. It renders the README again whenever the file changes. Where the
  wait fails, or the preview's completion notice comes first, it has exited, and its output
  says why. Where it exits 3 (GitHub could not render the file: the GitHub CLI missing or
  signed out), the run stops here, saying so and that `gh auth login` is the owner's, and
  removes the worktree it entered at this step. Any other exit stops the run the same way,
  with the output's last line. The engine's rules on a server the run started hold as
  written, `start` being this command.
- **Writing it whole**, the preview starts once the builder has written the README.

## 2 — Capture

**Improving it.** The state list is fixed: **the README as GitHub shows it** — the first
screen and the full page, at the judging viewport and the phone viewport, each in GitHub's
light mode and its dark mode — taken in one command: `design-harness md-preview <the README>
--out <scratchpad>/readme-before` (a viewport the surface's „Design-run instructions" name is
passed with `--viewports`). The everyday state is the light mode at the judging viewport.
Where the README holds a fold (`<details>`), a second capture takes it open, the same command
with `--open-folds`, whose files are named `readme-open-…`. This replaces the engine's capture
tools for this surface: `mock-shots`, `app-shots`, `site-walks`, `measure` and
`detect-overlay` are not run on it.

**Writing it whole** captures nothing before the build.

## 2b — The README inventory

The inventory agent's (`docs/engine/steps.md` → 2b), reading the README, the files it
links to, the records and the code, capturing nothing and running no command the README
prints. Steps 2c and 2d are not run.

**Writing it whole**, it returns what a newcomer needs, read from the repository: the
commands, in the order they are run, the packages, variables and services they need, the
paths, the scripts, the example output it holds, and each feature „What may be claimed"
allows, each with the file and line it rests on and the mark „What is not published yet"
(below) gives.

**Improving it**, it returns:

- **The outline**: every heading in order with its level, and under each the count of
  its words, its code blocks, its lists, its tables, its pictures and its links; the
  words before the first heading below the title; where the first screen of the
  judging viewport ends (from the capture's height, the heading or line it cuts).
- **The pictures**: each with its file, its size, its width and height, whether a
  `<picture>` gives it a dark version, whether it moves (an animated file) and then
  whether a still stands in for it under reduced motion, and whether it is a Mermaid
  block.
- **The links**: each local link and where it lands; each section that a file it links
  to already covers.
- **The facts check**, below.

**The facts check.** Every statement of the README is held to the repository at the commit
the run's worktree started from, with the project's product facts beside it where it has
them. The agent is given that commit, the owner's news where the note tells any, and
`design-harness sync-check --surface <s> --json`'s row for the README: its `last.sha` is the
commit the last check was made at. It returns one row for each statement that does not hold:
the statement verbatim with its line; what is true now, with the file and line it rests on;
and **untrue**, **missing** or **unchecked** (what it would take to know):

- **commands, paths, file names, scripts, flags, versions, ports, URLs and links** — a
  script against the package's `scripts`, a path against the tree, a flag against the code
  that reads it, a version against the package's own;
- **the steps a newcomer follows**, in order: a step the code now needs and the README
  lacks (a package to install, a variable to set, a service to start), read from the
  package files, the scripts and an example settings file;
- **what the project is said to do**: each feature, limit, price and name, by the code;
- **what its pictures show**: a diagram's boxes, a terminal picture's command and output, a
  screenshot's labels, read from the source in the pictures' folder where there is one;
- **what a list of features, commands or options lacks**, only where the README keeps such a
  list, and only what came since `last.sha` and a user of the project can reach once it is
  published. With no `last`, or for what the list lacks from before it, the item is named in
  the report and not added: whether it was left out on purpose cannot be told. Where the
  row's status is `waiting`, an earlier run's update of the README stands on the branch
  `waiting`, unmerged: each item it added to a list (`git diff <last.sha> <waiting> -- <the
  README>`) is a row again, and the report says that this run's branch replaces that one.

What the owner's news makes untrue rests on their word. **Never reworded**: a customer's or a
contributor's words, a licence, a changelog or another dated text. What a change makes untrue
there goes to the report.

**What is not published yet holds:** a command or a feature the code has, or „What may be
claimed" names, is stated like the rest where the published version is behind the code, and is
never left out, or kept small, for that or for another doubt of the run's own. One nobody
could reach once it is published (a switch that is off by default, a placeholder in its place)
is not stated, unless „What may be claimed" names it, and step 4 says which. The check marks
each one that the repository's own words (a changelog's unreleased part among them, read for
this alone) say is not released; the orchestrator adds each one that the owner's words or what
the run or its creation has already found say so of. Nothing else is looked up for this. Where
the project's product facts say early access or a waitlist in their „Stage" line, there is no
published version to lack one, and none is marked. Step 4 names each one marked, with what to
publish before the README is pushed, and the report repeats it (7).

**A second reader, before anything is called gone.** A feature that moved, was renamed or is
built another way looks like one that was removed. So before a row that calls a feature gone,
changed or new changes the README, a fresh background agent, which has not seen the rows, is
given the project root and plain questions in no order: „Can someone who uses this project
`<do this>` today?", or, for a changed one, „`<How does this work>` today?", naming neither the
old way nor the new, with two features no row touches among them, whose answer is known to be yes
(„today" is the code in this tree, released or not). It searches the repository but for the README,
the sites' pages, the product facts, the records and the git history, and answers each from the
code: **yes** (or how it works), with where; **no**, with what it searched for; or **unclear**, with
why. Gone stands only on a no, new only on a yes, changed only where the answer describes what the
row says; unclear, or an answer that differs from the row, changes nothing and goes to the report.
Where either known answer comes back wrong, another fresh agent reads once more; wrong again, every
gone row is unclear. A row that rests on the owner's word is not asked about.

## 3 — Diagnose

**Writing it whole**, nothing is reviewed yet. The orchestrator writes the outline from the
records, the outcomes and the inventory — in the order Assessment A judges (below), what most
readers skip in a fold or a file the README links to — and settles the pictures („The top
picture", below, and the diagram „Pictures" names).

**Improving it, Assessment A** reads the README's captures as the engine says, with these in
its prompt beside the engine's:

- the reader and the outcomes, by `PRODUCT.md`'s path: the README is judged as a page
  read top to bottom by that reader, its outcome the reader's first useful step;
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

The heuristics apply to the README as the page GitHub shows (`docs/engine/assessments.md`
→ „The score" → „What may be n/a").

**In place of Assessment B**, the orchestrator runs `design-harness doc-rules <the README> --language
<surfaces.<s>.language>` (`--max-kb` from `defaults.readme.maxPictureKB` unless the
instructions state another) and holds each finding as a P2 finding (a `missing-file` or an
`anchor` finding P1: the reader lands nowhere), and the facts check beside it: an untrue row
is a finding of its own, P1 where a reader following the README would fail on it.

**The 30-second reader** — beside Assessment A, a blind reading: `design-harness
blind-read --surface <s> --question readme "readme=<the first screen, light, judging
viewport>,<the full page, light, judging viewport>"`, which reads as the reader „Who
reads the README" names. The two captures are first copied under neutral names,
`<scratchpad>/readme-reader/<n>/first.png` and `full.png` (`<n>` a number, the key to
which reading it is kept in the scratchpad), and read from there with `--out-dir
<scratchpad>/readme-reader/<n>`: a reader is given each picture's full path, so no
folder or file name may say before or after. It returns what the first screen told them, the
steps they would take and where they had to guess, where they got lost, which pictures they
understood, what was missing and what could go, and two lines: `FIRST-SCREEN: <0–4>` (how
many of what, who, why and how to start the first screen answered) and `FIRST-STEP:
<yes|no>` (whether they could do the first useful thing with only what the README says).
Each place it names where it got lost or had to guess is a finding, P1 where it stops the
first step; FIRST-SCREEN below 4 and FIRST-STEP no are findings of the page.

**What an improve run changes** (`docs/engine/steps.md` → 3 → „Decide what the change
needs"). The README's outline, its voice and its pictures' look stay; one version is made of
each change, by the README's builder:

| What was found | What the run does |
|---|---|
| **An untrue fact** — a command, a path, a version, a link, a name, a number | The true one in its place, everywhere the README states it. |
| **A step a newcomer now needs** | One step, or one line of a code block, where it is taken, in the form of the steps beside it. |
| **A feature that is gone** | Its sentence, item or table row out. A section about nothing else goes, with its line in a table of contents and the links to it. |
| **A feature that works differently** | The smallest true sentence in place of the old one. |
| **A new feature, command or option** a list lacks | One item, in the list's own form, where „What may be claimed" allows it; otherwise the report. |
| **A passage the reader stumbles on**, a `doc-rules` finding on the text | The words mended (`docs/engine/fixes.md` → „Clarify"), or what nobody needs taken out (→ „Distill"). |
| **A first screen that fails to say** what, who, why or how to start | The missing answer written in, and what the reader does not need first moved below it. |
| **Something a reader needs and the README lacks** | A section of its own, where the reader needs it. |
| **A section in the wrong place, said twice, or that most readers skip** | Moved, merged, folded, or moved whole to a file the README links to (an existing one, or a new one). The sections around it keep their order. |
| **A picture that shows what is no longer true, or does not read** | Corrected in its source, and its files made again (5 → „The pictures"); a Mermaid block in the README's text, a `doc-rules` finding on it too. One drawn picture takes the block's place only where no correction makes it read at the column's width and on a phone, or where Assessment A found that a drawn one would read better. One with no source in the pictures' folder is drawn again in its own kind; a screenshot is taken again where 5 → „A screenshot of the app" allows. |
| **A picture the README needs and lacks** (one „Pictures" names, a passage that reads better as one) | Made, in one version: the top picture in the first kind „Pictures" names, else a title picture. |

**The top picture**, writing it whole. Where „Pictures" names its kind, that kind is made.
Where it names none, or two to choose from, one agent renders **two first screens of the
README** — each its title, its one sentence, its top picture and how to start — written in a
Markdown draft in `<scratchpad>/directions/<a|b>/README.md`, its top picture made as 5 → „The
pictures" says into `<scratchpad>/directions/<a|b>/pictures/`, and captured with
`design-harness md-preview <the draft> --out <scratchpad>/directions/<a|b>/shots --kinds
first` — the two differing in the kind of top picture: a diagram, a title picture, or a
terminal session where one is at hand, each a kind „Pictures" allows. A screenshot of the app
is never one of the two: it is made only where „Pictures" names it. Then the 30-second reader
reads each first screen alone (`design-harness blind-read --surface <s> --question readme
"a=<a's first screen, light, judging viewport>" "b=<b's first screen, light, judging
viewport>"`), and the one whose reading gives the higher FIRST-SCREEN is taken, unasked, the drawing
agent's own order breaking a tie.

## 4 — Print the recommendation

**Improving it**, the engine's print, with these (on news alone, the facts check's rows and the lines
that change, and no score):

- beside the before score, the 30-second reader's two lines and the count of `doc-rules`
  findings and of untrue facts;
- each row of the facts check with what the run does about it, and each command or feature
  marked as not published yet;
- each line of the first screen that changes, verbatim, and each section added, moved,
  merged, folded or taken out, with the file it moves to; the rest of the new text is the
  build's, printed in the report as the diff.

**Writing it whole**, in place of the score:

- the new outline: every heading in order, each with one line on what it holds, and each
  section written into another file with that file's path;
- the new first screen verbatim: the title, the one sentence, what the top picture shows, how
  to start; the rest of the text is the build's, written within the outline;
- each command or feature marked as not published yet.

**Either**: each picture to be made — its kind, what it shows, where it stands, and, where it
moves, in one line what the motion shows that the still does not.

**Where two first screens were drawn**, the first screen printed is the one taken, with a line on
what its reading found and one on the other: its kind of top picture, and why it was passed over.
The report names the other too, for the owner to ask for. The one taken and its top picture's line
go into the spec.

## 5 — Build

**The spec** is the engine's, with the changes of step 3 (writing it whole: the outline and
the first screen verbatim), each picture to be made with its kind and, where it moves, the
line step 4 printed, the fixes `docs/engine/fixes.md` → „Clarify" and „Distill", and, last,
`docs/engine/assessments.md` → „Polish". Its acceptance criteria include at least: the first
screen answers what, who, why and how to start; every fact holds; `doc-rules` reports
nothing but what „The checks" (below) leaves; and each picture reads in both modes at the
column's width.

**The README's builder** — the engine's implementer, one agent, with the engine's prompt save
what this replaces: it reads the spec, `PRODUCT.md` and `DESIGN.md`, writes the README in
Markdown (and each file a section moves to) in the README's „Voice", changes nothing beyond
the spec, and reads neither `docs/engine/assessments.md` → „The craft floor" nor
`docs/engine/refuse.md` nor an implementation skill, and runs no detector. Its closing polish
pass is a README's words (the pictures are the next agent's, and keep their marker lines
here): its evidence is the README as `design-harness md-preview <the README> --out
<scratchpad>/readme-polish` shows it, in both of GitHub's modes at the judging and the phone
viewport; of „Polish the whole path" it applies „Layout and type" and „Content and code", and
of „Verify and finish" those two viewports, the modes and the diff. Then:

- **Facts come from the repository**: a command the README tells the reader to run is one
  the facts check found holds, or one the builder read in the code; a claim is one
  „What may be claimed" allows.
- **GitHub's elements only**: headings, lists, tables, code blocks with their language,
  callouts (`> [!NOTE]`), folds (`<details>`) for what most readers skip, a centred block
  (`<p align="center">`) for the top. No HTML GitHub strips (a `style`, a `class`, a
  script), and no Mermaid block where a picture is made in its place.
- **The pictures** are the next agent's (below); the builder leaves a marker line
  `<!-- picture: <name> -->` where each stands, and the pictures agent replaces it.
- **The checks**: `surfaces.<s>.checks` is empty on a README; in its place `design-harness
  doc-rules <the README> --language <surfaces.<s>.language>` runs once the README is whole,
  by the pictures agent after the last picture is in, or by the builder where the spec names
  no picture; every finding is fixed, the text's among them, save one outside what a note or
  news has the run build (`docs/readme/run.md` → „The scope"), left open. The report gives
  its result where the engine's gives the checks'.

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
  where it names the terminal session alone, and the report names the session that would make
  it. The session is written to `<the pictures' folder>/<name>.txt`, then `design-harness
  readme-pictures terminal <that file> --design … --out … --alt … --title <the project's
  name> --readme <the README>`.
- **A moving picture** — a diagram or a terminal session made to show its sequence one step at a
  time — is made only where the spec names it moving, and only for a sequence the reader follows in
  order: a session's commands, a flow's boxes, a change before and after. A loop that only draws the
  eye is never made. Its last frame is the whole picture, the still shown to a reader who asks for
  reduced motion, so it must read alone as any picture does. A diagram's source marks each element
  with the step it first shows in (`data-step="1"`, `"2"` …: one step per thing the reader follows,
  in the order the words around it tell), paced as `DESIGN.md`'s body says („Moving pictures", where
  it has one); a terminal session is marked by the tool. It is made as the picture's kind says, with
  `--animate --frames-out <scratchpad>/frames/<name>` added, and the `<picture>` the tool prints
  names its four files, the stills first. The agent reads the frames in order: a frame that adds
  nothing, adds two things at once or adds them out of the words' order is a miss, fixed in the
  source and made again.
- **A screenshot of the app** is the capture below, copied into the pictures' folder as
  `<name>.png`, cropped to what the README shows of it (`design-harness crop`), shown with an
  `<img>` and its description, no `<picture>`: the app is shown as it looks.
- **Where the surface has no `DESIGN.md`**, the agent first writes it, from
  `setup/templates/readme-DESIGN.template.md`, with `#0969da` as `{{accent}}` and
  `#4493f8` as `{{accentDark}}`, the default faces and the quiet look's overview
  (`docs/readme/setup.md` → R3), and the report names it.
- Every file stays under `defaults.readme.maxPictureKB` (a PNG or a moving picture's
  WebP over it is made again at a smaller `--width`; a session's WebP still over it as
  a shorter session; a diagram's that would need a frame adding two things at once is
  made still instead, and the report says so); then `design-harness doc-rules` as above; then
  the agent commits the pictures, their sources and the README on the run's branch.

**A screenshot of the app** is made where „Pictures" names one, before the pictures agent
starts, by the capture agent, from the project's `ui` surface `<u>` (`config show` without
`--surface` names it; where the project has none, a title picture is made in its place):
resolved as `docs/engine/steps.md` → 0 → „Resolve the settings once" says of another surface,
its server found or started as 1 → „The surface's dev server" says for `<u>`, and captured
with `design-harness app-shots --surface <u>` at the README's judging viewport, signed in as
2 → „Signing in" says. Where `surfaces.<u>.signIn` is null it is captured signed out, and
nothing below applies.

**The account** is the one „Pictures" names, its credentials the variables `<u>`'s
„Design-run instructions" name for it under `### 2 — Capture`. Where „Pictures" names none:

- **writing it whole**, the owner is asked once, right after step 4's print and before the
  spec is written (`AskUserQuestion`: „The README is public: which account's screens may it
  show?" — the accounts `<u>`'s instructions name under `### 2 — Capture`, the one its
  everyday state is captured as first, at most three, each with its e-mail and what it
  holds, the question's text naming any left out, to type under „Other"; then „No
  screenshot: draw the top picture instead"; no option is marked „(Recommended)", since
  which data may be public is the owner's to say). Where `<u>` has no records yet, or its
  instructions name no account, the question's text ends „Type its e-mail under Other.", and
  its options are „No screenshot: draw the top picture instead" and „I'll type the account"
  (its description: „Type its e-mail under Other instead of picking this."; picked all the
  same, it is taken as the first);
- **improving it**, nothing is asked: the README's own top picture stays, what it shows that
  is no longer true named in the report; where it has none, a title picture is made. The
  report names the account line „Pictures" should hold.

A screen showing what looks like a real person's or a real client's data is never used: the
report says so and names the account to use instead. The server the run started for `<u>` is
stopped before the report.

## 6 — Verify

The engine's step 6, with these:

1. **The after captures** are `design-harness md-preview <the README> --out
   <scratchpad>/readme-after`, the list of step 2, and with `--open-folds` where the README
   now holds a fold; the side-by-side sheets are the first screen and the full page, before
   beside after, in each mode at the judging viewport (`design-harness option-sheet`). A
   README written whole has no before: its sheets are its first screen in each mode.
2. **Assessment A**, as the engine says and as step 3 prompts it (on a README written whole,
   for the first time); **`doc-rules` again** (it must report nothing but what 5 → „The
   checks" leaves) and one fresh agent, given the README as it now is, the lines that
   changed, each that rests on the owner's word marked so, and the repository, which names
   every other changed line the code contradicts, every command or path in one that is not
   there, and every line left standing that a cut made wrong („both packages", „the third
   step", „as above"); and **the 30-second reader again**, a fresh reading of the after
   captures, copied under a neutral name of their own. FIRST-SCREEN below 4, or FIRST-STEP
   no, is a miss of the build, its delta the reader's words; a reading lower than the before
   on either line is a miss however the rest reads. A run held to a note counts as a miss
   only what it was to change, and a reading that fell.
3. **Each picture** is looked at in both modes on the after captures; one that does not
   read in a mode is a miss, fixed by its source, its files made again together. A
   moving picture stands there as the still its `<picture>` gives, whole, since
   `md-preview` captures the page as a reader who asks for reduced motion sees it; its motion
   is judged from its frames (`<scratchpad>/frames/<name>`), which Assessment A gets beside the
   after captures, and a fix makes its frames again with its files.

**A run on news alone** takes of this step `doc-rules` and the fresh agent on the changed lines, and
no captures, Assessment A or reader.

**The check is recorded** once an improve run is verified, or has nothing to build: `design-harness
sync-check --record --surface <s> --sha <the commit the facts check was made at>`, with `--branch
<the run's branch>` where the README changed. The next run's „what came since" starts there.

## 7 — Report

The engine's report, with these:

- **the first link** is the preview `md-preview --serve` gives (1), labelled „The README
  as GitHub will show it", and below it the two sheets (light and dark) of the first screen;
- **what to publish before the README is pushed**, where it states something the published
  version lacks (2b → „The facts check"), right under the first link and its sheets;
- **beside the score before → after**, the 30-second reader's two lines and the `doc-rules` findings
  before → after (none after but those left open);
- **what was corrected**, each with the old words, the new ones and what the code says; what
  was taken out or added; where nothing was, one line that says the README holds;
- **the pictures made**, each with its source, its files and what it shows, and a
  moving one with what its motion shows; each section moved to another file, with the file;
- **what needs the owner**: what a list lacks and was not added, each statement left
  unchecked or unclear, with why, and what a change made untrue in words that are not the
  run's to reword; where no screenshot was taken for want of an account, or no terminal
  picture for want of a session, the account or the session that would make it;
- **in place of the checks**, `doc-rules`'s result;
- **the preview's end**: its port, how to stop it, the time it stops by itself, and, in
  place of a command that starts it again, that asking in the session shows it.

A README written whole has the after alone.

## 8 — Learnings

As the engine says, with one difference: a `readme` surface keeps no calibration gallery,
so an owner's reaction to a picture or a draft stays in the run's spec and is named only. A
criterion goes to `PRODUCT.md` in the owner's words, a colour or a face to `DESIGN.md`, a rule
for this README's runs to „Design-run instructions".
