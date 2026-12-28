# A creation — a new app or a new README, made in one go

Read by `/design-harness:create-app` and `/design-harness:create-readme`, and by each job either
starts. Each command makes the one thing its name says, from nothing to a branch merged into the
owner's: an app's look and main screens, or the repository's README. A site is made by
`docs/site/create.md`, and by nothing here. **It always works as in an empty repository**: new pages,
new looks, new layouts, nothing kept of one that was there. Where one is there, the owner is asked
one thing, whether to discard it or to stop; an app gets a new look instead.

A creation is long and outlives sessions, so it is saved as it goes (`docs/engine/saved-run.md`).
Its own notes, `run.md` in its folder, hold what a later session or a later job needs: what is being
made, each step's result, and what each job returned.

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
| `app` | the app's main screens and their look | `engine/create`, `engine/saved-run`, `engine/steps`, `ui/create` |
| `new-look` | another look for an app that exists, on two or three of its screens, for the owner to decide on | `engine/create`, `engine/saved-run`, `engine/steps`, `ui/create`, `ui/new-look` |
| `screens` | that look on every other screen of the app | `engine/create`, `engine/saved-run`, `engine/steps`, `ui/new-look`, `ui/new-look-screens` |
| `readme` | the README, whole | `engine/create`, `engine/saved-run`, `engine/steps`, `readme/run`, `readme/core` |

## What a creation makes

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

Which app is meant, where the project has several, is the one their words name, else asked first
(„Which app?", one option per app, its folder in the description). Before a new look is
begun, `git status --porcelain --untracked-files=all` is read: a file of the app's folder, or one
its screens use, that is not committed ends the creation with one line that names it, says it is to
be committed first and gives the command to type then, a record a cut-short setup wrote aside.

**Of a README it is always asked, whatever the owner typed**, before anything is saved.
`design-harness discard readme --dry-run --json` says what would go and what would stay, and whether
it can:

- **`refused`, or any other failure** — the creation ends with one line in the tool's words, nothing
  changed: what is not committed is to be committed first and the command typed again, so that git
  can always bring it back.
- **Otherwise**, one `AskUserQuestion` call, one question: „You already have a README. Discard it and
  write a new one?". Its text says, in plain words and from that list alone:
  - what goes: the README, the pictures only it shows and its notes;
  - what stays: whatever the list keeps;
  - that today's stays as it is until the new one is finished and merged, and that git keeps the old
    one after that.

  The options, none marked „(Recommended)": **„Stop"** — „Nothing is changed.
  `/design-harness:improve-readme` fixes and updates the one you have." — and **„Discard it and
  write a new one"** — „New text and new pictures, as if there had been none." Words typed under
  „Other" are read as the answer they come nearest to: a change they want to what is there is
  „Stop".

„Stop" ends the creation with one line that gives the improve command with the owner's words,
nothing saved.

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
   would write. One that exists is asked about now („Where one exists already"). For `create-app` a
   folder with screens is an app that exists, unless its pages sell the product or only document it,
   whatever `kind` the settings give it. A README that holds nothing yet, or a framework's starter of
   the owner's (one that a cut-short setup made is used as it is), and is not committed as it stands
   ends the creation with the line that it is to be committed first.
4. **Start saving**: `design-harness run start --command <create-app | create-readme> --scratch <the
   session's scratchpad> --words-file <the owner's words, written to a file>`. `run.md` opens with
   `## The request`, then `## 0 — The start`: what is made and why, the answer about the one that
   existed, its folder, and what was settled about a folder. Saved as „0 — The start". One line
   tells the owner what will be made and in what order, and that the work can be stopped at any time
   and gone on with by typing the command again. Where `run start` printed an `awake:` line, a
   second line says the same in plain words: the computer stays awake while Claude works and its lid
   is to stay open, or it is theirs to keep awake.

**A word that stops it** („leave the rest for now"), given at any step, a job's too
(`docs/engine/deputy.md` → „The rest"), stops the work where it is and deletes nothing. Every agent
that has not returned is stopped (`TaskStop`) and, before „5 — Report" is saved, every background
command, an app's server and the README's preview among them, and the session leaves the worktree
(`ExitWorktree` with `keep`). Last, `design-harness run pause` lets the computer go to sleep again.
One line says what is done, its branch, that a preview link stops answering, and that the command
typed again goes on with it. Once the report is saved, the preview and the worktree stay, and the
line says that the work ends when the owner says it is done. The creation is gone on with as any
other, even by this session (`docs/engine/saved-run.md` → „Going on with a run"), its server or
preview started again on the port its `run.md` names.

**How long it takes** is said as a rough length and never a promise. An app's creation says, once
setup has what the app is for, that Claude works alone from here for about an hour, sometimes
longer, and that they can leave meanwhile. A new look for an app says, before its first job, that
the screens to decide on take about an hour; once it is taken, how many are left, and that they can
leave. A README's says none of this.

## 1 — What was there is discarded

Only on „Discard it and make a new one". The creation enters its worktree now, as step 3 says, and in
it runs `design-harness discard readme`: one commit that
deletes what the question named and nothing else. The owner's own tree is untouched until the
merge. Where it exits non-zero nothing is discarded: one line says why, the session leaves the worktree
(`ExitWorktree` with `remove`), and the creation ends (`design-harness run finish`). Saved as „1 —
The discard", its section naming the commit, the command the tool printed that brings the old one
back, and each file that stayed. From here on nothing reads the old one, and no line, picture or
layout is taken from it.

## 2 — Setup

Where `design-harness config show` fails, names no surface for what is being made, or warns „no
records for" a surface the setup covers (`docs/engine/setup.md` → „What a setup covers"), the
`setup` job runs, the owner's words in the file its line names. A setup this creation started
and did not finish is gone on with first. Where no setup runs and the owner's words say something
about the product the records do not hold, one background agent writes it into the record that keeps
such a thing (`docs/settings.md` → „The records"), in the worktree once there is one, and commits.

A correction the owner sends, at any point of the creation, to what setup drafted, to its craft bar
or to any fact about the product is written as
`docs/engine/setup.md` → „Step 5 — Check, report and commit" says, in the worktree once there is
one, so the jobs after it read the corrected records. Saved as „2 — Setup", its section naming the
surfaces set up, the open lines of setup's report and what the owner corrected.

## 3 — The worktree

Entered here, from the commit setup made, unless step 1 entered it: `docs/engine/steps.md` → 1 →
„Isolation", items 1–5, the worktree named as the command (`create-readme`), with
`-2` after it where that name is taken. `design-harness config show` run inside it gives the record
paths used from here on. Every job works in it, and its branch is the one merged at 5. Saved as „3 —
The worktree".

## 4 — The README, or the app

`create-app`: the `app` job (`docs/ui/create.md`), asked nothing. Then step 5. Saved as „4 — The app",
its section holding what the job returned.

`create-app` where the app exists: the `new-look` job, which asks one question. Saved as „4 — The
new look", its section holding what the job returned. On „Use it for the whole app", the `screens`
job, saved as „4 — The other screens"; then step 5. On „Stop", nothing is merged: the app's server
is stopped, one line says that the app is as it was and names each correction to a record that goes
too, the session leaves the worktree (`ExitWorktree` with `keep`), and `design-harness run discard
<id>` takes it, its branch and the record.

`create-readme`: the `readme` job (`docs/readme/run.md` → „The scope" → „Writing it whole"),
asking only which account's screens a screenshot of the app may show, and the sign-in it needs. Then
step 5. Saved as „4 — The README", its section naming the commits, the preview link, what the report
says to publish first and what needs the owner.

## 5 — Report

When step 4 has reported:

- **Exactly one link first**: the preview in the creation's worktree, checked first and started again
  where it does not answer, with its port, how to stop it, when it stops by itself and the command
  that starts it again (`docs/engine/steps.md` → 7 → „The branch and the preview link");
  `create-readme` links the README as `docs/readme/core.md` → 7 does, `create-app` the screen the
  app starts on.
- **What to publish before it goes live**, right under the link: each capability the README states
  that the published version lacks.
- **What was made**: each choice made without asking, with the runner-up, and the README; or the
  app's screens, its look with the two not taken, the job as it can be tried press by press, and
  what runs on sample records, with the file where a backend is connected; or, for an app that
  existed, all its two jobs returned, what was not looked at and what waits behind a press first.
- **What was discarded**, where something was, and the command that brings it back.
- **What only the owner can give**, under `create-app`, as its job returned it: in plain words, the
  facts and material nobody but them has. Under `create-readme`, **what needs the owner**: the job's
  lines, every finding left open and the detector's lines.
- **The merge**, made before the report is shown (`docs/engine/steps.md` → 7 → „The merge", from the
  creation's worktree): „Merged `<the creation's branch>` into `<the owner's branch>`", or why it did
  not go through, with the branch's name. Every commit after the report is merged the same way. Then
  the line: „Once you say the work is done, I ask which lessons to file."

Saved as „5 — Report": from then on it is no longer offered as unfinished.

## The end

What the owner asks for after the report is made on the branch as `docs/engine/steps.md` → 6 → „A
correction the owner makes" says, in one version. One that judges an app's look as a whole and names
no fix („too cold", „I don't like it") turns it down, and it is made again, in place of that
passage's one changed version, each time they say so: a fresh look agent gets their words and the
look they turned down, and its look is built over the same screens (`docs/ui/create.md` → „3 — The
look", „5 — Build", 6, 7), from the plan the job left in the creation's folder; for an app that
existed, by the jobs `new-look` and `screens` once more, the first on their words and the looks
turned down, saved under names of their own („4 — The new look: the second"). Nothing is merged
until `screens` has ended; cut short, it is gone on with when the owner asks (`design-harness run
list --all`), as one line tells them at its start; on „Stop" the branch goes back to the commit last
merged, and the creation stays open. When the owner says the work is done:

1. **The lessons**: `/design-harness:lessons`, once, with no surface named, so those on another
   surface the creation touched are filed too (`docs/engine/steps.md` → 8).
2. **The worktree goes**, its branch merged (`docs/engine/steps.md` → 8 → „The worktree goes once the
   work is done"). Where the last merge did not go through it stays, and one line names the branch.
   A creation that was resumed removes it as `docs/engine/saved-run.md` → „A worktree to remove"
   says, which takes item 3's place.
3. `design-harness run finish`: the record goes, with any job's still saved.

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
- **What it asks**: the setup's questions, the new look's one question, which account a README's
  screenshot may show, and a sign-in the session lacks (an `app` job not even that). Everything else
  is taken as recommended and named in its report, with the runner-up; a fix a binding rule blocks is
  narrowed and named in the creation's `run.md` alone.
- **Its end.** It reports as its procedure says, without the lessons line, closes its record at once
  (`design-harness run finish`), and gives under `FOR THE CALLER:` (`docs/engine/deputy.md`, item 6)
  everything its section of the creation's `run.md` holds, with the owner's words at its questions,
  verbatim, and every word of theirs that was the creation's.
