---
name: lessons
description: "Use to file the design lessons of a session (design-harness): what the owner picked, rejected or corrected in every design run of the session, and every change they asked for afterwards on a surface's files or records (make the hero quieter, the empty state should say X) — each routed to its record by the design-run steps' step 8 and written only on the owner's yes. Started by a design run's step 8 when the owner says the work is done; by the owner, when a reply that corrected a design offers it, or before ending a session in which they went on changing one; or by a project's own end-of-session command."
argument-hint: "[<surface>] [auto]"
---

# /design-harness:lessons

**The session this command is typed in conducts it, and runs none of it.** It reads
`docs/engine/conduct.md` (`design-harness docs path engine/conduct` prints its path) and
follows it, and reads nothing more of this file: each job of the command is done by a deputy, a
background agent that reads this file and follows it (`docs/engine/deputy.md`). A deputy, or a
session the conductor's doc sends back to this file, reads on from here.

A design run files its lessons at step 8, when the owner says the work is done
(`docs/engine/steps.md` → 8). The owner often goes on after the run — „make the hero
quieter", „the empty state should say X" — and those requests teach as much as the
run's stops did. They are lost when the owner never says „done", lands the work with a
command of their own, or the run has left the session's context. This skill files the
lessons of the whole session at once: it walks the session from its start, lists every
lesson with its surface, its kind and its destination, proposes them as step 8 does, and
writes only what the owner approves.

**The routing is step 8's.** Which kind of lesson goes to which record, and how each is
asked, is stated once, in `docs/engine/steps.md` → 8; this skill applies it and states
none of it again. What it adds is where the lessons come from (a whole session, not one
run), when a lesson can be filed at all, and that nothing is proposed twice.

**Where things are.** This skill belongs to the `design-harness` plugin, whose root is
`${CLAUDE_PLUGIN_ROOT}`; every `docs/…` and `skills/…` path in this file is under that
root (`design-harness docs path engine/steps` prints the steps' absolute path). Every
setting and record is named by its path in the output of `design-harness config show`
(`surfaces.<s>.records.product` …; `docs/settings.md`). Every tool is called as
`design-harness <tool>`, with `--surface <s>` where it takes one.

## Arguments

`[<surface>] [auto]`

- **None** — the lessons of every surface, over the whole session.
- **`<surface>`** — a key of the settings' `surfaces`: only the lessons on that surface.
  A design run's step 8 passes its own surface.
- **`auto`**, as the last word — an unattended caller: nothing is asked and nothing is
  written; each lesson is returned as a decision-stop item (below, „Step 3").

A first word that is neither a surface nor `auto` ends the skill, after Step 0, item 2,
with one line naming the settings' surfaces.

## Step 0 — the settings

From the project root of the tree the session sits in now — a run's worktree, where the
session is in one:

1. **Check the settings** as `skills/improve/SKILL.md` → „Step 0 — the settings, the
   surface and the route", item 1, says: `design-harness config show`; where it says
   the settings file is missing, version 1 or out of date, `docs/settings.md` →
   „Writing the settings" (only what setup is unsure of is asked; under `auto`,
   nothing). A settings file setup writes here is named in the report and committed with
   the lessons (Step 4); under `auto` it is the one file the skill may leave, uncommitted.
2. **The surfaces**, from item 1's `design-harness config show` output, run without
   `--surface` — each surface's `kind`, `root` and records. Once Step 2 has found the surfaces the lessons are on,
   `design-harness config show --surface <s>` for each (with `--port auto` where Step 4
   captures a page of it); every path below comes from it.

## The files a run reads

1. **This skill**, at step 0.
2. **`docs/engine/steps.md` → 8** — „How the learnings are asked" and „Where each learning goes" — before Step 2; under `auto`, also → „Unattended runs (`auto`)".
3. **`docs/settings.md` → „The records"**, for the record each destination names.
4. **On a marketing site**, `docs/site/core.md` → „What the site adds to the shared
   steps" → 5 → „The owner's reactions", the passage step 8 hands the site's reactions
   to.

## Step 1 — Walk the session

From the session's first message to this one, in order:

- **Every design run of the session** — a `/design-harness:improve` run, on a site, a
  product UI or a README: its surface and
  scope, its branch, and everything the owner said or chose in it — the notes, with how
  the run read each; each pick and each rejection at a stop (a direction, an argument, a
  composition, a language sheet, a picture), with any words typed under „Other"; every
  finding the owner rejected or corrected; every correction to the build; and the
  answers to the learnings step 8 proposed in it.
- **Every change the owner asked for after a run** — or in a session with no run — on a
  surface's files or records: a file under `surfaces.<s>.root`, or a record of the
  surface (`surfaces.<s>.records.*`); a `readme` surface's are its README and its
  records alone. Each with the owner's words and the files it
  changed. A change outside every surface's root and records is no design lesson and is
  not listed.
- **Every earlier `/design-harness:lessons` of the session** — started by a run's
  step 8 or by the owner — with each lesson it listed and its answer.

A change the run made on its own — a fix round, a check's repair, a description a build
rewrote (`docs/engine/steps.md` → 5 → „Named deviations") — is not the owner's and is no
lesson, nor is a record an earlier `/design-harness:lessons` of the session
wrote (it is listed under that skill's run, above).

**Where the session's start is no longer in the context** (the conversation was
summarised), or a run of the session was resumed from an earlier one
(`docs/engine/saved-run.md`), the skill also reads what the session's runs left: the notes
of each saved run, `run.md` in its folder, which hold the owner's words, and the owner's
answers, which `design-harness run resume` printed with them, those to an earlier session's
lessons included; each run's spec in the
scratchpad (`improve-spec-<surface>.md`, which records the owner's reactions,
`docs/engine/steps.md` → 5 → „The owner's reactions stay in the run"), a `--spec` run's
spec file, and the commits on the current branch (`git log`), and the report says it
walked the session from what remains.

**In a deputy** (`docs/engine/deputy.md`), the session is no one conversation: each job of the
command was done by a deputy of its own. So the skill walks, with its own conversation, every
file `words-*.md` in the `stops/` folder of the session's scratchpad, one per deputy, in which
each kept the owner's words of its job verbatim and in order (there, „The owner's words,
kept"), and, as above, the notes of each saved run and the commits on the current branch. A
creation's `run.md` also holds what each part returned of the owner's words at its stops
(`docs/engine/create.md` → „A part's start and end" → „Its end").

## Step 2 — The candidates

Each thing the owner said or chose (Step 1) that a later run could learn from is one
candidate. For each, the skill notes:

- **its surface** — the run's, or the surface whose root or records hold the files the
  change touched; where several surfaces' roots hold them, the one whose root lies
  deepest. A `readme` surface's files are its README (`defaults.readme.file` in its
  root) and its records alone: its root is usually the project's, and holds every other
  surface's files. With a surface argument, a candidate on another surface is dropped and
  only counted in the report;
- **its kind and its destination** — the item of `docs/engine/steps.md` → 8 → „Where each
  learning goes" it fits, read in the owner's words, and the destination that item
  names, by its `config show` path (for a reaction, the verdict folder that names it);
- **whether the records already hold it** — the destination and the surface's other
  records read for it (`PRODUCT.md` with its „Design-run instructions", `DESIGN.md`, the
  gallery's `README.md`).

Then each candidate has one standing:

- **proposed** — its destination a record, the records not holding it yet;
- **held** — named with where, and not proposed (step 8);
- **named only** — a destination of step 8 that writes no record (its last two items,
  and its passage on a procedure that files the owner's reactions at steps of its own,
  but for the anchors that passage hands to this skill, which are proposed; and a
  reaction on a surface that keeps no gallery, a README), with that
  passage; and a choice that fits no item of step 8's routing (an argument
  picked as text; a recommended option taken at a stop whose options are not pictures
  or compositions, such as a blocked finding's narrower fix where the rule it kept is no record's — a
  ruling in a comment), with that reason. A
  direction or a picture picked is a reaction (step 8's first item) whether or not it
  was the recommended option;
- **not filable** — a reaction to a picture that no longer exists. A reaction is filed
  as pictures only where the picture it was about is still at hand: a capture in the
  run's scratch folder (`docs/engine/saved-run.md` → „Saving as the run goes"; a `--spec`
  run's assets folder), a screenshot this session took of it before the change, where its
  file is still there (for an anchor, only one at the judging viewport's width that holds
  the section or the piece whole), or the page as built where the reaction is to what is
  built now (a picked direction, as built, where the run built it whole; one a whole-surface run
  built only as its surface-wide tier is filed from its mocks). Otherwise it is named in
  the report as not filable, with what is missing;
- **answered earlier** — listed at an earlier `/design-harness:lessons` of this
  session (a run's step 8 included) and answered „Write it" or „Leave it" there: never
  proposed again, and counted in the report — one written then is reported as answered
  earlier and held, with where. A decision-stop item returned under `auto` was not
  answered: it is proposed again.

A candidate that fits more than one standing takes the first of these that holds:
answered earlier, held, not filable, named only, proposed.

## Step 3 — Ask, or return under `auto`

One message first lists every candidate as „The report" (below) lists it — its
surface, the lesson in the owner's words, its kind, its destination and its standing
from Step 2 — with no answer yet, so the owner sees the held, the named and the
not-filable beside what is asked. Then the proposed candidates are asked as `docs/engine/steps.md` → 8 → „How the
learnings are asked" says: numbered in that list, in one question. With none proposed, nothing is asked: that message
is then the report itself, ending „Nothing written", and the list is not printed twice. Started by a run's step 8, the skill asks before the question the run asks at
its end, where it asks one.

**Under `auto`** no `AskUserQuestion` is made. Each proposed candidate is returned as a
decision-stop item (`docs/engine/steps.md` → „Unattended runs (`auto`)"): the decision —
write this lesson, in the owner's words, to this destination, or leave it —, the
recommendation, and the item of step 8's routing it turns on. Nothing is written and
nothing is committed.

## Step 4 — Write what the owner approves

Each „Write it" is written where step 8 sends it, in the tree the session sits in now;
a „Leave it" writes nothing:

- a reaction's pictures are copied from where Step 2 found them (the page as
  built captured anew, with the capture tool the procedure's step 2 uses for the surface, from
  a dev server started as `docs/engine/steps.md` → 1 → „The surface's dev server" says
  and stopped after) into the verdict folder — an anchor's into the folder the site's
  passage names, `anchors/sections/` for a section and `anchors/` for a piece, cropped
  as that passage says — made first where it is not there
  (`mkdir -p`), each picture copied with `cp`, every path written out
  (`docs/engine/steps.md` → „Who does what") — with a line in the gallery's `README.md`:
  the picture, the reaction in the owner's words, the date;
- every other lesson is written as its item of step 8 says, in the owner's words where
  that item asks for them.

A lesson of a `--spec` run is written into that run's spec, under „Records the build
writes" (`docs/engine/steps.md` → 5 → „Under `--spec`"), not into the tree, and is not
committed; a reaction's pictures are named there by their paths relative to the spec,
copied first into its `-assets` folder where they lie only in the scratchpad, which
is not kept once the run is over.

Then, where the skill wrote a file in the tree other than a `--spec` run's spec and its
`-assets` folder, one commit on the current branch (in a
worktree, that worktree's branch), staging
only the files the skill wrote, each by its path — never `git add -A` or `git add .`, so
nothing else the tree holds is committed —, with a message naming each record changed
(`Design lessons: app/PRODUCT.md („Design-run instructions"), app/calibration/README.md,
app/calibration/too-wordy/`). The skill never pushes. Its commit on a run's branch is merged into the owner's branch once
it is made, from that worktree, as `docs/engine/steps.md` → 7 → „The merge" says (not under
`auto`, `--spec` or `--verify`, on a creation's part, or where the run worked in a worktree the
owner's session already sat in); outside a run's worktree it is on the branch the
owner works on already.

## The report

- **What was walked:** each design run (its skill, scope and branch), the number of
  changes the owner asked for after the runs, and whether the session's start was in
  the context.
- **Every candidate**, one line each: its surface, the lesson in the owner's words, its
  kind, its destination, and its outcome — written, left, held (where), named only
  (why), not filable (what is missing), answered earlier, or, under `auto`, a
  decision-stop item.
- The candidates dropped for another surface, counted.
- **The commit** — its hash, branch and message —, the spec it wrote into (its path),
  or „Nothing written".
- Under `auto`, the decision-stop items, in the form the caller asks for.

Started by a run's step 8, the run then goes on to the question it asks at its end,
where it asks one.
