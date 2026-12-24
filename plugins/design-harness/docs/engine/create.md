# A creation — a new site, a new app or a new README, made in one go

Read by `/design-harness:create-site`, `/design-harness:create-app` and
`/design-harness:create-readme`, and by each job a creation starts. Each command makes the one thing
its name says, from nothing to a branch merged into the owner's: a marketing site, an app's look and
main screens, or the repository's README. **It always works as in an empty
repository**: new arguments, new looks, new layouts, nothing kept of one that was there. Where one
is there, the owner is asked one thing, whether to discard it or to stop; an app that is there is
left alone.

A creation is long and outlives sessions, so it is saved as it goes (`docs/engine/saved-run.md`).
Its own notes, `run.md` in its folder, hold what a later session or a later job needs: what is being
made, each step's result, the pages still to build, and what each job returned.

**Who does it.** The session the command is typed in conducts it and does none of it
(`docs/engine/conduct.md`). The creation's deputy does this doc's own steps, and starts each job
below in a fresh deputy, one after another, so that none carries the reading of those before it.

## The jobs

Started by the creation with `NEXT: start <job> part of <id>` (`docs/engine/deputy.md` → „What only
the conductor can do", item 5), and by nothing else. A job reads the docs of its row whole, this one
first, then the creation's notes, `<the session's scratchpad>/<the creation's id>/run.md`, whole;
any other doc is read where one of these names it. „A job's start and end" (below) says how each
begins and ends.

| Job | What it makes | What it reads |
|---|---|---|
| `setup <file>` | the records and the settings, from the words in the file | `engine/create`, `engine/saved-run`, `engine/setup` |
| `homepage` | the site's pages and their order, its message and its look, the homepage | `engine/create`, `engine/saved-run`, `engine/steps`, `site/core`, `site/structure`, `site/page`, `site/look` |
| `page <page>` | one other page, in that look | `engine/create`, `engine/saved-run`, `engine/steps`, `site/core`, `site/page` |
| `app` | the app's main screens and their look | `engine/create`, `engine/saved-run`, `engine/steps`, `ui/create` |
| `readme` | the README, whole | `engine/create`, `engine/saved-run`, `engine/steps`, `readme/run`, `readme/core` |

## What a creation makes

- **`create-site`: a site**, where the project has none, or only the starter page a setup made: its
  `IDENTITY.md` names nothing under „Built so far", and its page folder holds that one page alone.
  Any other site exists.
- **`create-app`: an app**, where the project has none, or only a framework's starter: the page its
  own tool wrote, with no route added, no component of the project's and no records but those a
  setup made. Any other app exists, a prototype or one without styles too. A site, a documentation
  site and a backend are no app.
- **`create-readme`: a README**, where the project root holds no README file
  (`defaults.readme.file`, its case ignored), or one that **holds nothing yet**: beside its title at
  most fifty words, and no other heading, code block, list, table or picture. Such a file is written
  anew without a question, its words read as a source (`docs/readme/run.md` → „The scope"). Any
  other README exists.

What the project lacks beside it is neither made nor asked about. Words that ask for something the
command does not make get one line that names the command for it: `/design-harness:create-site`,
`/design-harness:create-readme`, or for an app's screens `/design-harness:create-app`, or
`/design-harness:improve-app` where the app exists. Where they ask for nothing else, the creation
ends there, nothing saved. Every other word is about the product, and is setup's brief.

## Where one exists already

**An app is never discarded**: behind its screens stands work this plugin cannot make again.
`create-app` where one exists ends with one line that names `/design-harness:improve-app` with the
owner's words, nothing asked, saved or changed. Where the words plainly ask for another app beside
it, that one is made, in a folder of its own.

**Of a site and a README it is always asked, whatever the owner typed**, before anything is saved.
Which site is meant, where the project has several, is the one their words name, else asked first
(„Which website?", one option per site, its folder in the description). Words that ask for another
site beside the one there name no site to discard: it is made in a folder of its own.

`design-harness discard site <its folder> --dry-run --json`, or `design-harness discard readme
--dry-run --json`, says what would go and what would stay, and whether it can:

- **`refused`, or any other failure** — the creation ends with one line in the tool's words, nothing
  changed: what is not committed is to be
  committed first and the command typed again (so that git can always bring it back), or the site
  shares its folder with the app or another package, named, and is the owner's to take out by hand.
- **Otherwise**, one `AskUserQuestion` call, one question: „You already have a website (`<folder>`).
  Discard it and make a new one?", or „You already have a README. Discard it and write a new one?".
  Its text says, in plain words and from that list alone:
  - what goes: every page by its name (`pages`, and any file under `goes` that holds a page's text), the
    legal ones (terms, privacy, a contract) first and called that, with their texts and pictures, and
    the design notes; of a README, its pictures and its
    notes;
  - what stays: how the site is published, by its files, what the app uses too (the product facts, for
    one), and whatever else the list keeps;
  - that the old addresses stop answering unless a new page takes the same one;
  - that today's stays as it is until the new one is finished and merged, and that git keeps the old
    one after that.

  The options, none marked „(Recommended)": **„Stop"** — „Nothing is changed.
  `/design-harness:improve-site` fixes and updates the one you have." (`improve-readme` for a
  README) — and **„Discard it and make a new one"** — „New text, a new look and new pages, as if
  there had been none." Words typed under „Other" are read as the answer they come nearest to: a
  change they want to what is there is „Stop".

„Stop" ends the creation with one line that gives the improve command with the owner's words about
the site, nothing saved.

## 0 — The start

1. **A worktree another run left.** Where the session still sits in the worktree of a run that is
   not this creation, that run is ended first where it has reported, by its own procedure's end, and
   stays saved where it has not; the session then leaves it (`ExitWorktree` with `keep`) where it is
   still there: a creation starts from the project's own branch.
2. **An unfinished creation** of this command: `docs/engine/saved-run.md` → „An unfinished
   creation". One that goes on reads its `run.md` whole and goes on at its first step not finished;
   the owner's words typed now are a correction where they name what is being made, and are otherwise
   noted there.
3. **Whether it exists**, by „What a creation makes", read from `design-harness config show` where
   it passes, else from the project root and the surfaces `design-harness setup --dry-run --json`
   would write. A folder the settings do not name is a site that exists where its pages sell the
   product to visitors, whatever `kind` the detection gives it; where the pages do not settle it,
   the `kind` question of `docs/settings.md` → „Writing the settings" is asked, and it is one only
   on „A marketing site". One that exists is asked about now („Where one exists already"). For
   `create-app` nothing is asked here: a folder with screens is an app that exists, unless its pages
   sell the product or only document it, whatever `kind` the settings give it. A README that holds
   nothing yet, or a framework's starter of the owner's (one that a cut-short setup made is used as
   it is), and is not committed as it stands ends the creation with the line that it is to be
   committed first.
4. **Start saving**: `design-harness run start --command <create-site | create-app | create-readme>
   --scratch <the session's scratchpad> --words-file <the owner's words, written to a file>`.
   `run.md` opens with `## The request`, then `## 0 — The start`: what is made and why, the answer
   about the one that existed, its folder, and what was settled about a folder. Saved as „0 — The
   start". One line tells the owner what will be made and in what order, how long it takes where it
   is a site (below; an app's is said after setup), and that the work can be stopped at any time and
   gone on with by typing the command again.

**A word that stops it** („leave the rest for now"), given at any step, a job's too
(`docs/engine/deputy.md` → „The rest"), stops the work where it is and deletes nothing. Every agent
that has not returned is stopped (`TaskStop`) and, before „7 — Report" is saved, every background
command, the site's server and the README's preview among them, and the session leaves the worktree
(`ExitWorktree` with `keep`). One line says what is done, its branch, that a preview link stops
answering, and that the command typed again goes on with it. Once the report is saved, the preview
and the worktree stay, and the line says that the work ends when the owner says it is done. The
creation is gone on with as any other, even by this session (`docs/engine/saved-run.md` → „Going on
with a run"), its server or preview started again on the port its `run.md` names.

**How long it takes.** A site takes hours, most of them without a word, so the owner is told, as
rough lengths and never a promise: **at the start**, that setup's questions come in the first
quarter of an hour, that Claude then works alone for about an hour, sometimes longer, before it asks
for the message and the look, that the homepage then takes another two to three hours, and each
other page comes after it by itself, and that they can leave meanwhile, since the question waits;
**once setup has reported**, that nothing is asked for about an hour; **once the message and the
look are picked**, by the homepage's job, that it takes two to three hours from here with nothing to
answer. Where the project has an app that signs in and the session lacks its account, the first two
add that the job may ask for it. An app's creation says, once setup has what the app is for,
that Claude works alone from here, for about an hour, sometimes longer, and that they can leave
meanwhile. A README's says none of this.

## 1 — What was there is discarded

Only on „Discard it and make a new one". The creation enters its worktree now, as step 3 says, and in
it runs `design-harness discard site <the folder>` or `design-harness discard readme`: one commit that
deletes what the question named and nothing else. The owner's own tree is untouched until the
merge. Where it exits non-zero nothing is discarded: one line says why, the session leaves the worktree
(`ExitWorktree` with `remove`), and the creation ends (`design-harness run finish`). Saved as „1 —
The discard", its section naming the commit, the command the tool printed that brings the old one
back, and each file that stayed. From here on nothing reads the old one, and no line, picture or
layout is taken from it.

**What stayed is made ready for the new one** by one background agent, which commits: out of product
facts the app shares go the order of the site's pages („Ranking"), the site's own line of what it
was checked against and, of the „May be shown" line, each thing the discard deleted; out of a `CLAUDE.md` that stayed at the site's folder goes what describes the
discarded site, its everyday section included.

## 2 — Setup

Where `design-harness config show` fails, names no surface for what is being made, or warns „no
records for" a surface the setup covers (`docs/engine/setup.md` → „What a setup covers"), the
`setup` job runs, the owner's words in the file its line names. Where one was discarded, the file's
last line gives the folder it stood in: the new site is made there. A setup this creation started
and did not finish is gone on with first. Where no setup runs and the owner's words say something
about the product the records do not hold, one background agent writes it into the record that keeps
such a thing (`docs/settings.md` → „The records"), in the worktree once there is one, and commits.

**A site whose product facts hold no „May be shown" line** is asked what
may be shown before the homepage's job starts: `docs/site/setup.md` → S1 → topic 8, its question
alone, where something is found or possible. The answer, or that nothing was found, is written into the facts as that doc's „S2
— The records" says, in the worktree once there is one, and committed.

**A site that is published by files that stayed** is then made to fit them: where something was
discarded and a file that stayed, `.github/` and the project's root included, names a build command,
an output folder, the site's folder or a runtime version, one background agent sets each to what the
new site's `package.json` and build need, leaves every domain, header, redirect and secret in it as
it is, adds to a kept `.gitignore` the lines of `setup/scaffold/gitignore` it lacks, and commits.
The report names each file changed, or, where nothing in the repository says how the site was
published, that its host's build settings are to be checked before the merge is pushed.

A correction the owner sends, at any point of the creation, to what setup drafted, to its craft bar
or to any fact about the product is written as
`docs/engine/setup.md` → „Step 5 — Check, report and commit" says, in the worktree once there is
one, so the jobs after it read the corrected records. Saved as „2 — Setup", its section naming the
surfaces set up, the open lines of setup's report and what the owner corrected.

## 3 — The worktree

Entered here, from the commit setup made, unless step 1 entered it: `docs/engine/steps.md` → 1 →
„Isolation", items 1–5, the worktree named as the command (`create-site`), with
`-2` after it where that name is taken. `design-harness config show` run inside it gives the record
paths used from here on. Every job works in it, and its branch is the one merged at 7. Saved as „3 —
The worktree".

## 4 — The README, or the app

`create-app`: the `app` job (`docs/ui/create.md`), asked nothing. Then step 7. Saved as „4 — The app",
its section holding what the job returned.

`create-readme`: the `readme` job (`docs/readme/run.md` → „The scope" → „Writing it whole"),
asking only for the top picture, where its procedure does, and the sign-in a screenshot needs. Then
step 7. Saved as „4 — The README", its section naming the commits, the preview link, what the report
says to publish first and what needs the owner.

## 5 — The homepage

`create-site` alone: the `homepage` job, on the index page (`defaults.indexPage`). It settles the
site's structure and takes it unasked (`docs/site/structure.md`), then asks **one call with two
questions**, the message and the look (`docs/site/page.md` → „Where a site run stops";
`docs/site/look.md` → „Where a site run stops"), and besides only the sign-in where it captures the
app. It builds the homepage and every other page's frame, and writes the look into `IDENTITY.md`,
which every page after it and every later run keeps.

Its section in the creation's `run.md`, saved as „5 — The homepage", holds what the job returned:
the message and the look the owner picked, with their words; the structure taken; each choice taken
on recommendation with its runner-up; the preview link; the interactive element, or why there is
none; each capability the owner left out and each visitor whose frustration they struck; what is to
be published before the site goes live; the examples to replace; what only the owner can give; the findings left open and the
detector's lines; and **the page queue** (`docs/site/structure.md` → „7 — The page queue"), each
entry its page and its note.

## 6 — Every other page

One `page` job per entry of the queue, in its order, none asked anything. Each finds in the
creation's `run.md` the entry's note, the homepage's message, and what the owner left out or struck
at the homepage, which stays out of these pages too. Its section, „6 — Page: `<page>`", holds what it
built, what it chose at each choice with the runner-up, the interactive element, what needs the
owner, the findings left open and the detector's lines, and is saved by that name. One line tells
the owner which page is done and which is next. A word of theirs about the pages to come changes the
queue: a page they drop („no pricing page yet") is left unbuilt, and one they add („add one about
security") is queued with their words as its note, its job also doing what `docs/site/improve.md` →
„A page that does not exist yet" says joins it to the site.

A page left unbuilt is run once more, at once, in a fresh job, what stopped the first written into
its section before. One unbuilt after that is named in the report with the reason, and the next page
goes on. After the last page one implementer removes each page of the structure that was left unbuilt or
dropped (the homepage's build gave it a head and a lead: its file, and its row in `IDENTITY.md` →
„Pages") with every link to it, and each redirect in a hosting file that stayed that starts at a new
page's address or leads to a page that is gone, commits, and the creation saves „6 — Unbuilt pages".

## 7 — Report

When the last page is done, or, for a README or an app, step 4 has reported:

- **Exactly one link first**: the preview in the creation's worktree, serving every page built („Your
  new site: …"), checked first and started again where it does not answer, with its port, how to
  stop it, when it stops by itself and the command that starts it again (`docs/engine/steps.md` → 7
  → „The branch and the preview link"); `create-readme` links the README as `docs/readme/core.md` →
  7 does, `create-app` the screen the app starts on.
- **What to publish before it goes live**, right under the link: each capability a page or the README
  states that the published version lacks, and the hosting settings step 2 names.
- **What was made**, page by page: what it argues in one line; each choice made without asking, with
  the runner-up; what a visitor can use on it, or in a few words why there is nothing; or the
  README; or the app's screens, its look with the two not taken, the job as it can be tried press by
  press, and what runs on sample records, with the file where a backend is connected.
- **Examples to replace**, where a page shows any, as the jobs returned them (`docs/site/core.md` → 7).
- **What was discarded**, where something was: the pages by name, the legal ones called that, since a
  site that sells needs them again, and the command that brings the old one back.
- **What only the owner can give**, under `create-site` and, as its job returned it, `create-app`:
  in plain words, the facts, proof and material nobody but them has, each page left unbuilt with its
  reason, and of what the checks found only what „What the report carries" (below) lists. Under
  `create-readme`, **what needs the owner**: the job's lines, every finding left open and the
  detector's lines.
- **The merge**, made before the report is shown (`docs/engine/steps.md` → 7 → „The merge", from the
  creation's worktree): „Merged `<the creation's branch>` into `<the owner's branch>`", or why it did
  not go through, with the branch's name. Every commit after the report is merged the same way. Then
  the line: „Once you say the work is done, I ask which lessons to file."

Saved as „7 — Report": from then on it is no longer offered as unfinished.

## The end

What the owner asks for after the report is made on the branch as `docs/engine/steps.md` → 6 → „A
correction the owner makes" says, in one version. A word that turns the whole site or its look down
is answered with one line: `/design-harness:create-site` typed again discards this one and starts
over. One that judges an app's look as a whole and names no fix („too cold", „I don't like it")
turns it down, and it is made again, in place of that passage's one changed version, each time they
say so: a fresh look agent gets their words and the look they turned down, and its look is built
over the same screens (`docs/ui/create.md` → „3 — The look", „5 — Build", 6, 7), from the plan the
job left in the creation's folder. When the owner says the work is done:

1. **The lessons**: `/design-harness:lessons`, once, with no surface named, so those on another
   surface the creation touched are filed too (`docs/engine/steps.md` → 8).
2. **The worktree goes**, its branch merged (`docs/engine/steps.md` → 8 → „The worktree goes once the
   work is done"). Where the last merge did not go through it stays, and one line names the branch.
   A creation that was resumed removes it as `docs/engine/saved-run.md` → „A worktree to remove"
   says, which takes item 3's place.
3. `design-harness run finish`: the record goes, with any job's still saved.

## No flaw is left for the owner

For the `homepage` and `page` jobs of `create-site`, and for a page an improve run makes whole
(`docs/site/improve.md` → „A page that does not exist yet"). The owner is to get a site that is
beautiful, clear and working, and to correct nothing on it. So whatever a run's checks find wrong on
a page it builds whole, or in what it changes on another page, is prevented, fixed or taken out
before the site is shown, and never handed over. Where a passage of those runs has such a flaw go on
marked, stand as picked, be asked or be reported, this section holds in its place.

**What a flaw is:** what a check finds wrong in what a visitor sees, reads or uses — a reader's
failure, a floor or a target a tool marks missed, an acceptance criterion missed, a P0, P1 or P2
issue or a „recompose" or „rework" verdict of Assessment A, a detector finding left unfixed, a
slip of language, a link of the site's that leads nowhere. These are none:

- a comparison: the gallery reader's place, what a comp dared that its screen did not, the type
  table, the scores. Where the passage that makes one asks for a redraw or calls it a miss (a
  screen the gallery reader places below the floor, a comp's check), that passage's redraw or
  the fix rounds answer it, and what is left after them stands;
- a finding on an item the procedure exempts, a false positive (`docs/engine/steps.md` → 3 →
  „Assessment B"), what a tool says it could not judge, and an interactive element's blind
  readings (`docs/site/interactive.md` → „On the page");
- words that are not the site's to change: a customer's, a wording the owner fixed or dictated, a
  label a picture shows as the app has it;
- that a customer's quote, the person's photograph with it or the row of customers named is on the
  page. How it is set may be a flaw, and is mended; it is never replaced or taken out;
- what a rule of the owner's holds in place: the narrower fix the rule allows is then the fix
  (`docs/engine/steps.md` → 3 → „A P1 or P2 finding whose recommended fix a binding rule blocks");
- a link waiting for a page of the queue („A job's start and end" → „Its links"), and another
  site's page that refuses automatic visits.

**1 — Before the build.** A screen of C that still fails a reader or a measured check once the
redraw that check gives is done is not passed on marked:

- where the fault is in its words (its heading and lead ask for too much reading, its point is in
  the lead and not in the heading, it proves something no heading says, its heading says something
  else than a picture with an idea of its own shows), the argument agent and the
  writer change those lines on the copy path, or give the proof a section of its own where „How much
  is said" has room for one and leave it out where it has none (`docs/site/page.md` → 3 → „The
  promise first, said plainly"), and the screen is drawn again in them. In the hero the lead
  changes, and the headline as „The hero's headline" (below) says;
- where it is in how the screen is drawn, the agent that drew it draws it once more another way:
  the same point in the picked look, with another picture or another arrangement, never the one that
  failed adjusted.

The checks it failed read it again. One that fails then too is drawn in its plain form (below), and
read once more; a section whose plain form fails is left out of the page, its point with it, but
for a part that always stands („What always stands", below).

**2 — On the built page.** Every flaw step 6 finds is a miss of the fix rounds
(`docs/engine/steps.md` → 6, item 4), whichever passage calls it reported only. A fix that would
change a picked screen's ground, picture or staging is built like any other, neither drawn as
variants nor asked. It keeps the look the owner picked — its palette, its type, its shape and depth,
what it leads with — and changes only the part that is wrong. **A part changed under this section is
judged from then on by what its fix was to do**, and no longer against its picked screen, its mock
or the spec's line for it: that it now differs from them is no miss. A P3 issue that is nothing else
on the list above is no flaw and opens no round. One whose finding names its fix (a line that ends
in a single word, a gap a few pixels off) is built with the page's misses in the round that follows
it, where one does and the fix changes nothing the owner picked. Where none follows it is left;
where its fix breaks something the fix is undone and it is left. Either is named only in `run.md`.

**3 — The whole page, gone through as a visitor.** Each other check looks at one part, and a page can
pass them all and still be one that people admire and leave. So each page a run builds whole is also
read whole, beside step 6's other blind readers. The capture agent runs `design-harness page-set
--page <the page's full after capture at the judging viewport> --out <scratchpad>/visit-<n> --key
<scratchpad>/visit-<n>-key.json`, which cuts it into screens for two readers; the orchestrator runs
them with `design-harness blind-read --question visit`. Each of these is a miss of the first round:

- **What the product does:** a reader cannot say what it does for them, or says something the
  product facts do not hold. The hero's lead and picture change first, then its headline (below).
- **A section** both call `lost` or `vague`, or that either names under „Only looks": it gets words that show its point, or another thing to show (`docs/site/graphics.md` → „What is real in it"), never more of an effect.
- **A picture, a motion or an effect** both call `in the way` or `would not miss`: a motion or an
  effect goes; a picture gives its place to another such thing, or goes, and its section stands as
  words (`docs/site/copy.md` → „The argument agent"). An interactive element is judged by its own
  check instead. The ground, the light and the texture the picked look leads with, and a homepage's
  only seam, stay: they are quieted where a reader calls them `in the way`, and never taken out. A
  page stripped to plain text is not what this asks for.
- **The next step:** a reader cannot say what the page wants them to do, or where. The button's
  words, its place or its contrast change, in the hero and in the close.

**4 — After the rounds**, once, also where the first left no flaw, in this order: each part that
still has a flaw is built in its plain form; the surface's checks are run and the page is captured
again; the checks that failed read it once more, and, where anything on the page changed since the
first reading, two fresh visitor readers go through it whole; what still has a flaw then, or gets
one from those two, is taken out, with no gap and no anchor or link left to it, its point left out
with it, but for a section whose picture alone fails, which stands as words; and the surface's
checks are run a last time. Where what those two find is what the product does or the next step,
nothing is taken out: the hero's headline gives way to its runner-up (below), or the button is put
right, as this last change. The shared link's picture (`docs/site/core.md` → 6 → „What stands for
each page outside the site is checked") is taken after this.

**What always stands**, before the build and after it: the header, the footer, the hero, the
problem, the close, the ground the look leads with, and a section whose content is what the visitor
came to use or to read (a form, a tool, a price table, questions and answers, a legal text), and a
section that holds a customer's quote alone. It is never taken out. Where its plain form fails too,
the hero, the problem and the close stand as their words alone on the look's quietest ground, and
the others in their plain form.

A customer's quote that stood in a part taken out or left out is placed again
(`docs/site/page.md` → 3 → „Proof from peers always has a place"). The row of customers named keeps
its place under the hero's button; in a hero of words alone it gives their names in place of their logos.

One implementer builds all of it. A new picture is made and read before it is given one, by the
agent that draws the page's screens at C (a fresh one with its brief) and the picture reader; a new
line comes from the copy path.

| What has the flaw | Its plain form |
|---|---|
| A motion, a seam, an opening hero | Its plain form where `docs/site/graphics.md` gives it one, else its still; a straight edge where a seam's plain form fails too |
| An interactive element | The still it stands in for (`docs/site/interactive.md` → „On the page") |
| A picture | The same thing, cropped large on a quiet ground; where that fails, or where its fault is a stock idea or a missed heading, none, and the section stands as words |
| A ground, a glow, a texture or another effect | The look's quietest ground |
| A colour only hue tells apart, or a pair that flickers or is under its floor | Another colour of the palette that clears it, or a word, a shape or a step in lightness beside the hue |
| A section | Its heading, its sentence and, where it has one that has passed its reader, its picture, arranged as a section of the page that passed; a customer's quote it holds stays, with who said it and their photograph where there is one, and a section that holds a quote alone is its heading and that quote, with no other picture |
| A form, a tool, a price table, questions and answers | The same fields, rows and answers, each asking, saying and sending what it did, in one column or one plain table on the look's quietest ground |
| The header, the footer | The logo, every link and the one button in plain rows on the page's own ground |
| A line of text | The point said in one shorter sentence |

A flaw of the page as a whole (its loading, its width on a large window, its description, one
pattern in most of its sections) has no plain form: it is mended as its own check says, in the
rounds and once more here, after the plain forms are built.

**The hero's headline** on the homepage is the one the owner picked, so it is the last thing to
change. Where a reader still cannot tell from the hero what the product does once its lead and its
picture have changed, or a check fails the headline itself, the next of its runners-up in the same
argument takes its place. On another page the run chose the headline, and it changes like any other
line.

**What the report carries.** What was found and what became of it stay in the runs' records and in
the creation's `run.md`, for whoever works on the site next. The owner's report names none of it,
but for what is listed here: no finding, no reader's words, no detector line, no list of what was
fixed. „What only the owner can give" (7) holds, in plain words and only where there is any:

- a fact, a proof or material a page would gain from and nobody else has (the jobs' „Content to
  make", the setup's open lines, `docs/site/records.md` → „Trust is content");
- a certain slip in words that are not the site's to change (above);
- a page that could not be built;
- a flaw that stands all the same, because everything above was tried or nothing could be made or
  checked in its place (an image key missing, a tool that did not run), with what stopped it. It is
  never left out to make the report look clean;
- a link to another site's page that refused the automatic visit, for the owner to try.

The report of each job gives the owner no more than this one would: its findings, its readers' words
and places, its detector lines and what it fixed go under `FOR THE CALLER:`, from where they reach
`run.md`. An improve run that makes a page names them in its own report's open findings.

## A job's start and end

- **Its start.** It saves with `--part-of <the creation's id>` (`docs/engine/saved-run.md` → „Saving
  as the run goes") and asks nothing about unfinished work.
- **Its worktree** is the creation's, which the session already sits in; a setup with nothing to
  discard runs before there is one. A job never removes it, and merges nothing.
- **Its dev server** is the one an earlier job left running, since a framework's server can refuse a
  second start in one folder: its `config show … --port auto` calls take `--port <the port of the
  preview link in the creation's run.md>` instead, and step 1 finds the server answering or starts
  it on that port. The first job that needs a server has no such link yet, and starts one with
  `--port auto` as written. It leaves the server running.
- **Its links.** A link to a page of the queue not built yet stands, listed as waiting for its page
  (`docs/site/core.md` → 6 → „The site's every link is followed").
- **What it asks**: the setup's questions (what may be shown among them: 2), the homepage's one
  call, the README's top picture, and a sign-in the session lacks (a `page` or an `app` job not even
  that). Everything else is taken as recommended and named in its report, with the runner-up; a fix
  a binding rule blocks is narrowed and named in the creation's `run.md` alone.
- **Its end.** It reports as its procedure says, without the lessons line and, in a creation of a
  site, without what its checks found („What the report carries"), closes its record at once
  (`design-harness run finish`), and gives under `FOR THE CALLER:` (`docs/engine/deputy.md`, item 6)
  everything its section of the creation's `run.md` holds, with the owner's words at its questions,
  verbatim, and every word of theirs that was the creation's.
