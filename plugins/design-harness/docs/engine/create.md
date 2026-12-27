# A creation — a new site, a new app or a new README, made in one go

Read by `/design-harness:create-site`, `/design-harness:create-app` and
`/design-harness:create-readme`, and by each job a creation starts. Each command makes the one thing
its name says, from nothing to a branch merged into the owner's: a marketing site, an app's look and
main screens, or the repository's README. **It always works as in an empty repository**: new pages,
new looks, new layouts, nothing kept of one that was there. Where one is there, the owner is asked
one thing, whether to discard it or to stop; an app gets a new look instead.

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
| `homepage` | the site's pages and their order, the homepage and the site's look | `engine/create`, `engine/saved-run`, `engine/steps`, `site/core`, `site/structure`, `site/page`, `site/look` |
| `page <page>` | one other page, in that look | `engine/create`, `engine/saved-run`, `engine/steps`, `site/core`, `site/page` |
| `app` | the app's main screens and their look | `engine/create`, `engine/saved-run`, `engine/steps`, `ui/create` |
| `new-look` | another look for an app that exists, on two or three of its screens, for the owner to decide on | `engine/create`, `engine/saved-run`, `engine/steps`, `ui/create`, `ui/new-look` |
| `screens` | that look on every other screen of the app | `engine/create`, `engine/saved-run`, `engine/steps`, `ui/new-look`, `ui/new-look-screens` |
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
`/design-harness:improve-app` where the app exists and they name what is wrong with it. Where they
ask for nothing else, the creation ends there, nothing saved. Every other word is about the product,
and is setup's brief.

## Where one exists already

**An app is never discarded**: its screens hold work this plugin cannot make again. It gets a new
look, all it does kept (`docs/ui/new-look.md`). By the owner's words:

- **They plainly ask for a new look** („make it look modern"): it is begun, nothing asked here.
- **They plainly ask for another app** beside it: that one is made, in a folder of its own.
- **They name what is wrong with a screen or how it works** („the invoice list is heavy"): one line
  gives `/design-harness:improve-app` with their words, and the creation ends, nothing saved.
- **Anything else, or nothing typed:** one `AskUserQuestion`: „You already have an app (`<folder>`).
  Give it a new look?", what is typed under Other read as above. Neither option is marked
  „(Recommended)": **„Give it a new look"** — „What the app does stays. You see the new design on
  two or three screens and decide before the rest is changed." — and **„Stop"** — „Nothing is
  changed. `/design-harness:improve-app` fixes the screens in the look they have.", which ends the
  creation, nothing saved.

Which app, where the project has several, is settled as a site is, below. Before a new look is
begun, `git status --porcelain --untracked-files=all` is read: a file of the app's folder, or one
its screens use, that is not committed ends the creation with one line that names it, says it is to
be committed first and gives the command to type then, a record a cut-short setup wrote aside.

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
   `create-app` a folder with screens is an app that exists, unless its pages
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
rough lengths and never a promise: **at the start**, that setup's questions come at once, that
Claude then works alone for about an hour, sometimes longer, before it asks which of three homepages
to keep, that the one picked is then finished in about an hour, sometimes longer, and that each
other page takes about an hour after it, by itself, and that they can leave meanwhile, since the
question waits; **once setup has reported**, that nothing is asked for about an hour; **once the
homepage is picked**, by the homepage's job, that it takes about an hour from here, sometimes
longer, with nothing to answer. Where the owner signs in to their app themselves, the second says that
its window opens now. An app's creation says, once setup has what
the app is for, that Claude works alone from here, for about an hour, sometimes longer, and that
they can leave meanwhile. A new look for an app says, before its first job, that the screens to
decide on take about an hour, sometimes longer; once it is taken, how many are left, and that they
can leave meanwhile. A README's says none of this.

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

**A site whose product facts hold no „May be shown" line** is asked what may be shown before the
homepage's job starts: `docs/site/setup.md` → S1 → topic 8, its question about real things alone,
where something is found. The answer, or that nothing was found, is written into the facts as that
doc's „S2 — The records" says, in the worktree once there is one, and committed.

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
surfaces set up, the open lines of setup's report, the answer on the app's pictures and what the
owner corrected.

## 3 — The worktree

Entered here, from the commit setup made, unless step 1 entered it: `docs/engine/steps.md` → 1 →
„Isolation", items 1–5, the worktree named as the command (`create-site`), with
`-2` after it where that name is taken. `design-harness config show` run inside it gives the record
paths used from here on. Every job works in it, and its branch is the one merged at 7. Saved as „3 —
The worktree".

## 4 — The README, or the app

`create-app`: the `app` job (`docs/ui/create.md`), asked nothing. Then step 7. Saved as „4 — The app",
its section holding what the job returned.

`create-app` where the app exists: the `new-look` job, which asks one question. Saved as „4 — The
new look", its section holding what the job returned. On „Use it for the whole app", the `screens`
job, saved as „4 — The other screens"; then step 7. On „Stop", nothing is merged: the app's server
is stopped, one line says that the app is as it was and names each correction to a record that goes
too, the session leaves the worktree (`ExitWorktree` with `keep`), and `design-harness run discard
<id>` takes it, its branch and the record.

`create-readme`: the `readme` job (`docs/readme/run.md` → „The scope" → „Writing it whole"),
asking only which account's screens a screenshot of the app may show, and the sign-in it needs. Then
step 7. Saved as „4 — The README", its section naming the commits, the preview link, what the report
says to publish first and what needs the owner.

## 5 — The homepage

`create-site` alone: the `homepage` job, on the index page (`defaults.indexPage`). It settles the
site's structure and takes it unasked (`docs/site/structure.md`), then asks **one question**, which
of three homepages, each built whole in a look of its own, the site should have (`docs/site/look.md`
→ „Where a site run stops"). It signs in to the app first, where setup's answer allows it. It
moves the picked one in, checks and mends it once, builds every other page's frame, and writes the
look into `IDENTITY.md`, which every page after it and every later run keeps.

Its section in the creation's `run.md`, saved as „5 — The homepage", holds what the job returned:
the homepage the owner picked, its idea, its headline and its look, with their words; the structure
taken; each choice taken on recommendation with its runner-up; what a visitor can use on the page;
the preview link; each capability the owner left out and each visitor whose frustration they struck;
what is to be published before the site goes live; the examples to replace; what only the owner can
give; a craft-bar site replaced, with why and by which; the findings left open and the detector's
lines; **„Turned down"**, one line for each thing a reader turned down on the page: what was shown,
the reader's words, what took its place; and **the page queue**
(`docs/site/structure.md` → „7 — The page queue"), each entry its page and its note.

## 6 — Every other page

One `page` job per entry of the queue, in its order, none asked anything. Each finds in the
creation's `run.md` the entry's note, the homepage's idea and headline, and what the owner left out or struck
at the homepage, which stays out of these pages too. Its section, „6 — Page: `<page>`", holds what it
built, what it chose at each choice with the runner-up, what a visitor can use on the page, what
needs the owner, a craft-bar site replaced, the findings left open, the detector's lines and its own
„Turned down", which every later page's job reads, and is saved by that name. One line tells the
owner which page is done and which is next. A word of theirs about the pages to come changes the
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
  the runner-up; what a visitor can use on it, where there is any such thing; or the README; or the
  app's screens, its look with the two not taken, the job as it can be tried press by press, and
  what runs on sample records, with the file where a backend is connected; or, for an app that
  existed, all its two jobs returned, what was not looked at and what waits behind a press first.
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
job left in the creation's folder; for an app that existed, by the jobs `new-look` and `screens`
once more, the first on their words and the looks turned down, saved under names of their own („4 —
The new look: the second"). Nothing is merged until `screens` has ended; cut short, it is gone on
with when the owner asks (`design-harness run list --all`), as one line tells them at its start; on
„Stop" the branch goes back to the commit last merged, and the creation stays open. When the owner
says the work is done:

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
issue or a „recompose" or „rework" verdict of Assessment A, what it says makes the page look less
finished than the craft bar's sites, a detector finding left unfixed, a slip of language, a link of
the site's that leads nowhere. These are none:

- a comparison with the picture a page started from, the scores;
- a finding on an item the procedure exempts, a false positive (`docs/engine/steps.md` → 3 →
  „Assessment B"), or what a tool says it could not judge;
- words that are not the site's to change: a customer's, a wording the owner fixed or dictated, a
  label a picture shows as the app has it;
- that a customer's quote, the person's photograph with it or the row of customers named is on the
  page. How it is set may be a flaw, and is mended; it is never replaced or taken out;
- what a rule of the owner's holds in place: the narrower fix the rule allows is then the fix
  (`docs/engine/steps.md` → 3 → „A P1 or P2 finding whose recommended fix a binding rule blocks");
- a link waiting for a page of the queue („A job's start and end" → „Its links"), and another
  site's page that refuses automatic visits.

**1 — As the page is built.** Its builder tries, measures and finishes it before it hands it on
(`docs/site/look.md` → 3 → „B. Three homepages, built"; `docs/site/page.md` → 5), so the round
starts from a finished page.

**2 — On the built page, one round.** Every flaw step 6 finds is a miss, whichever passage calls it
reported only, and all are fixed together in one round. **Only the part that failed changes**: a
section that passed is not touched but for a flaw of the page as a whole, and none is drawn again
for a fault in one of its parts. Where a picture or an arrangement must change, the new one is
another, never the failed one adjusted; one that only lacks finish stays, and is finished. A proof
no heading says gets a section of its own where the page's idea gives it a place, and is left out
where it gives none. The run then opens each changed part (`docs/site/page.md` → 6); no reader and
no review runs again. The measured checks that failed run again on the whole page. A fix that would
change the ground, a picture or the staging of the page the owner picked is built like any other,
neither drawn as variants nor asked. It keeps the look the owner picked — its palette, its type, its
shape and depth, what it leads with. **A part changed under this section is judged from then on by
what its fix was to do**, and no longer against its card's line: that it now differs from it is no
miss. A P3 issue that is nothing else on the list above is no flaw and opens no round. One whose
finding names its fix (a line that ends in a single word, a gap a few pixels off) is built with the
page's misses in the round, where there is one and the fix changes nothing the owner picked; else,
or where the fix breaks something and is undone, it is left, named only in `run.md`.

**3 — The whole page, gone through as a visitor.** A page can pass every check of its parts and
still be admired and left, so each page a run builds whole is also read whole. The capture agent
runs `design-harness page-set --page <the page's full after capture at the judging viewport> --out
<scratchpad>/visit-<n> --key <scratchpad>/visit-<n>-key.json`, which cuts it into screens for two
readers; the orchestrator runs them with `design-harness blind-read --question visit`. Each of these
is a miss of the round:

- **What the product does:** a reader cannot say what it does for them, or says something the
  product facts do not hold. The hero's lead and picture change first, then its headline (below).
- **A section** both call `lost` or `vague`, or both name under „Only looks": it gets another thing
  to show (`docs/site/graphics.md` → „What is real in it"), never more of an effect, and new words
  alone only where they hid what is seen or are what the section shows.
- **A picture, a motion or an effect** both call `in the way`, or a picture both `would not miss`: a
  motion or an effect goes; a picture gives its place to another such thing, or goes, and its
  section stands as words. The ground, the light and the texture the picked look leads with stay:
  they are quieted where a reader calls them `in the way`, and never taken out; a motion it leads
  with at worst stands still. A page stripped to plain text is not what this asks for.
- **The next step:** a reader cannot say what the page wants them to do, or where. The button's
  words, its place or its contrast change, in the hero and in the close.

**4 — After the round**, where it left a flaw: a look still less finished than the craft bar's sites
stands, and is reported; each part that has any other is built in its plain form, and the run opens
it, and the measured check it failed is run, once more; what still has a flaw then is taken out,
with no gap and no anchor or link left to it, its point left out with it, but for a section whose
picture alone fails, which stands as words (one that simply shows goes). Where the flaw is what the
product does or the next step, nothing is taken out: the hero's headline is written again (below),
or the button is put right. The surface's checks are run a last time, and the shared link's picture
(`docs/site/core.md` → 6 → „What stands for each page outside the site is checked") is taken after
this.

**What always stands** on the page: the header, the footer, the hero, the
problem, the close, the ground the look leads with, and a section whose content is what the visitor
came to use or to read (a form, a tool, a price table, questions and answers, a legal text), and a
section that holds a customer's quote alone. It is never taken out. Where its plain form fails too,
the hero, the problem and the close stand as their words alone on the look's quietest ground, and
the others in their plain form.

A customer's quote that stood in a part taken out or left out is placed again (`docs/site/page.md` →
3 → „Proof from peers always has a place"). The customers named keep their place; in a part of words
alone their names stand in place of their logos.

The page's builder makes all of it, new pictures and lines too (`docs/site/page.md` → 6).

| What has the flaw | Its plain form |
|---|---|
| A motion, a part the visitor uses, a seam, an opening hero | Its plain form where `docs/site/graphics.md` gives it one (a seam's is a straight edge), else its still |
| A picture | The same thing, cropped large on a quiet ground; where that fails, or where its fault is a stock idea, a missed heading or another business taken for this one, none, and the section stands as words, one that simply shows then headed by its gain |
| A ground, a glow, a texture or another effect | The look's quietest ground |
| A colour only hue tells apart, or a pair that flickers or is under its floor | Another colour of the palette that clears it, or a word, a shape or a step in lightness beside the hue |
| A section | Its heading, its sentence and, where it has one no reader failed, its picture, arranged as a section of the page that passed; a customer's quote it holds stays, with who said it and their photograph where there is one, and a section that holds a quote alone is its heading and that quote, with no other picture |
| A form, a tool, a price table, questions and answers | The same fields, rows and answers, each asking, saying and sending what it did, in one column or one plain table on the look's quietest ground |
| The header, the footer | The logo, every link and the one button in plain rows on the page's own ground |
| A line of text | The point said in one shorter sentence |

A flaw of the page as a whole (its loading, its width on a large window, its description, a pattern
repeated against its card) has no plain form: it is mended as its own check says, in the round and
once more here, after the plain forms are built.

**The hero's headline** on the homepage is the one the owner picked, so it is the last thing to
change. Where the run, opening the changed hero, still cannot tell from it what the product does, or
a check fails the headline itself, the next of the two runners-up on its card (`docs/site/look.md` → 3) that answers the check takes its place, and where neither does it is written again from the check's words.
On another page the run chose the headline, and it changes like any other line.

**What the report carries.** What was found and what became of it stay in the runs' records and in
the creation's `run.md`. The owner's report names only what is listed here: no reader's words, no
detector line, no list of what was fixed. „What only the owner can give" (7) holds, in plain words,
where there is any:

- a fact, a proof or material a page would gain from and nobody else has (the jobs' „Content to
  make", the setup's open lines, `docs/site/records.md` → „Trust is content");
- a certain slip in words that are not the site's to change (above);
- a page that could not be built;
- a flaw that stands all the same: a look still less finished than the craft bar's sites, or one for
  which everything above was tried or nothing could be made or checked in its place (no image key, a
  tool that did not run), with what stopped it. It is never left out to make the report look clean;
- a link to another site's page that refused the automatic visit, for the owner to try;
- a craft-bar site of the plugin's list that was replaced, with why and by which.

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
  call, the new look's one question, which account a README's screenshot may show, and a sign-in the
  session lacks (a site's jobs and an `app` job not even that). Everything else is taken as recommended
  and named in its report, with the runner-up; a fix a binding rule blocks is narrowed and named in
  the creation's `run.md` alone.
- **Its end.** It reports as its procedure says, without the lessons line and, in a creation of a
  site, without what its checks found („What the report carries"), closes its record at once
  (`design-harness run finish`), and gives under `FOR THE CALLER:` (`docs/engine/deputy.md`, item 6)
  everything its section of the creation's `run.md` holds, with the owner's words at its questions,
  verbatim, and every word of theirs that was the creation's.
