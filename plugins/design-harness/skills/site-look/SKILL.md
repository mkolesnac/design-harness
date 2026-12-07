---
name: site-look
description: "Use to explore the design language of a product's marketing site (a design-harness surface of kind site) while its look is exploring, or when the owner asks for a „new design language\": the page's arguments as text, three design directions on two screens, the language sheet, the picked language built in code and carried to the page's first screens and the site's frame, then the settle question. On the whole site it also runs the structure pass, unless its note judges the look. Page reworks in a settled look, fixes and builds on the current candidate are /design-harness:site-improve's."
argument-hint: "[<surface>[/<page>]] [note…] [auto]"
---

# /design-harness:site-look

Explore the site's design language: take a page — or the whole site, whose homepage
stands for it — while the owner is still choosing the site's look, and carry it to a
verified result in a new language: the diagnosis, the page's arguments as text, three
design directions each rendered as two screens in the picked argument, the language
sheet, the picked language built in code, the page's first screens in it, the build,
the verification and the report, ending on the question whether to settle on the look.
The run asks the user only at the stops the site procedure lists (below, „Where a site
run stops"); the rest it settles on its own recommendation (`docs/engine/steps.md` → 4).

**Where things are.** This skill belongs to the `design-harness` plugin, whose root is
`${CLAUDE_PLUGIN_ROOT}`. Every `docs/…`, `skills/…` and `agents/…` path in this file and
in the docs it names is under that root: read `docs/site/look.md` as
`${CLAUDE_PLUGIN_ROOT}/docs/site/look.md`, and hand an agent a doc by the absolute path
`design-harness docs path <name>` prints (`design-harness help` prints the root on its
last line). Every tool is called as `design-harness <tool>` — the plugin's `bin/` is on
the Bash PATH — with `--surface <s>` where it takes one (`docs/engine/steps.md` → 2),
and Impeccable's launcher as `design-harness impeccable <verb>`, never
by a path into the plugin.

**The steps are `docs/engine/steps.md`'s.** This skill routes the run as
`skills/site-improve/SKILL.md` routes any other site run — the same arguments, the same
three inputs, the same site docs — and holds the rows of the routing table that explore
the look. In the site docs, „the skill's „Two modes"" is, for a run of this skill, the
section below.

**Not for:** a surface of kind `ui` (an app, any surface that is not a marketing
site), which is `/design-harness:ui-improve`'s — answered at step 0 with one line naming
`/design-harness:ui-improve <the same arguments>`, and the run ends (below, „Step 0 —
the settings and the three inputs", item 3); and any run that does not explore the look — fixes, a picture, a section, a
build on the current candidate, a page rework or any other run on a settled look but
the owner's „new design language" — which is `/design-harness:site-improve`'s, and is
handed to it (below, „The routing table").

## Arguments

`[<surface>[/<page>]] [note…] [auto]` — as `skills/site-improve/SKILL.md` → „Arguments"
reads them: no argument the homepage, `<surface>/<page>` one page, `<surface>` alone a
whole-site run, with or without a note after it, the words after the surface that are
not `auto` the user's note (on a run whose first word names no surface, a note that
judges the look, with no page named, runs on the homepage), `auto` last an unattended
run. `--spec` and `--verify` are not this skill's: exploring the look builds its
candidate in the run (`skills/site-improve/SKILL.md` → „The routing table"), so a run
given either says so in one line and ends.

## Step 0 — the settings and the three inputs

1. **Check the settings**, and write them where they are missing, version 1 or stale, as
   `skills/site-improve/SKILL.md` → „Step 0 — the settings and the three inputs", item
   1, says: `design-harness config check`; then `design-harness setup --dry-run --json`,
   one question per surface („Confirm (Recommended)", then „Leave this surface out", a
   correction under „Other" as `key=value` pairs), and `design-harness setup --yes --set
   <s>.<key>=<value> … --drop <s> …`; under `auto`,
   `design-harness setup --yes`. A project with no `PRODUCT.md` and no site has nothing
   to design yet: the run says so in one line, names `/design-harness:site-init`, and
   ends.
2. **Resolve the settings** from the project root:
   `design-harness config show --surface <s> --port auto` (`docs/engine/steps.md` → 0);
   the project's other surfaces are read as that step's „Resolve the settings once"
   says. Settings that do not resolve stop the run with the message the command prints.
3. **The surface is of kind `site`.** A surface of kind `ui` (`surfaces.<s>.kind`) —
   named by the arguments' first word, or the settings' only surface where none is named
   — is not this skill's: the run prints one line, that `<s>` is a product UI and the run
   is `/design-harness:ui-improve <the same arguments>`'s, and ends here, before step 1
   — nothing entered, captured or started.
4. **Read the three inputs**: the look's line (the first line of
   `surfaces.<s>.records.identity`, `IDENTITY.md`), the page's own line (`IDENTITY.md` →
   „Pages"; read only once the look is settled and the note does not hold the owner's
   „new design language"), and the owner's note.
5. **Route** by „The routing table" (below). A run handed to
   `/design-harness:site-improve` is handed over here, before step 1 — nothing has been
   captured and no worktree entered.

Then the run follows the files of „The files a run reads", from step 0 of
`docs/engine/steps.md` on — a run handed over follows none of them here: the receiving
skill's run writes the notes down (`docs/engine/steps.md` → 0).

## Two modes

- **`look: exploring`** — the owner is still choosing the site's design language. Every
  run renders variants unless its note asks for a fix or to build on the current
  candidate (those are `/design-harness:site-improve`'s): three design directions, each
  its own language (`docs/site/look.md` → 3a), on the hero and one feature section
  (`docs/site/look.md` → 3 → „B. The language"), since nothing is settled. Today's site,
  whatever was built and merged last, is the current candidate and one point of
  comparison — never a target, and never a reason to skip the directions; „good as it
  is" is not a verdict an exploring run reaches unless its note's request is already
  met. A candidate the owner wants to see in a browser is built as one candidate, on the
  run's branch; merging it does not settle anything — only the owner's answer to the
  settle question does (`skills/site-settle/SKILL.md`).
- **On a whole-site run**, while the look is exploring, the run renders variants: three
  design directions on the homepage's hero and one feature section, each its own
  language (`docs/site/look.md` → 3a); the current candidate, on the homepage or on
  every page, is one point of comparison, never the target. The structure pass runs
  before them on a run with no note; a note that judges the look skips it
  (`docs/site/whole-site.md` → „The structure pass"). The language
  picked on the homepage is carried to every page's frame and head
  (`docs/site/look.md` → „Two modes").
- **`look: settled <date>`, a page's own mode, and the owner's structure pick** —
  `skills/site-improve/SKILL.md` → „Two modes". A settled look renders no new design
  language until the owner says „new design language" (below, „The routing table").

## The routing table

Read at step 0, a whole-site run routed by the homepage's line as
`skills/site-improve/SKILL.md` → „The routing table" says. The last column names the dry
runs (`docs/maintaining.md` → „Changing the procedure") that walk each row.

| Look | The page's line | The note | Route | Dry runs |
|---|---|---|---|---|
| exploring | not read | none, or a judgement of the look („dull", „loud", „busy"), on one page | look: three directions (`docs/site/page.md`, `docs/site/look.md`) | S1, S3, S4, S6 |
| exploring | not read | none, or a judgement of the look, on a whole-site run | look: three directions on the homepage; the structure pass runs where the run has no note (a judgement of the look skips it: `docs/site/whole-site.md` → „The structure pass") | S18 |
| settled | either | the owner's „new design language" | the look's line goes back to `exploring` (below), and the run renders three directions as the rows above | X3 |
| exploring | not read | asks to build on the current candidate, or names a change on the current page | handed to `/design-harness:site-improve` | X2, X4; S2, S7, S20 (site-improve) |
| settled | either | any other | handed to `/design-harness:site-improve` | (site-improve) |

**The owner's „new design language".** A note that holds those words on a settled look
— given here, or handed over by `/design-harness:site-improve` — sets the look back to
exploring: the run reads the look as `exploring` from step 0 on, and writes the line
back to `look: exploring`, with the owner's words under it, in the run's tree at step 5
together with the build (a run that ends building nothing commits that line alone on
the run's branch before it ends). The page lines stay as they are and are not read while
the look is exploring. Today's settled look is then the current candidate the directions
stand beside, and „Keep today's language" keeps it: kept with today's argument, no
section is drawn, and the line is committed with the changed lines and picked pictures
that run builds, or alone where it builds nothing (`docs/site/look.md` → „Where a site
run stops"); kept with another argument, the run goes on to C in it and the line is
committed with that build (`docs/site/look.md` → 3 → „B. The language"). Either way no new candidate is
built, and the run asks nothing about
settling (below, „The end of a run").

**A run this skill does not explore is handed over.** A run whose look is `exploring`
and whose note asks to build on the current candidate or names a change on the current
page, and a run on a settled look with any note but „new design language", prints one
line — which skill's run it is, and why — and starts `/design-harness:site-improve`
(Skill tool) with the same arguments, `auto` included; this skill's run ends there.

## The files a run reads

In this order, each adding to the steps of the files before it under the same step
numbers; a later site doc adds a case or a step and replaces no sentence of an earlier
site doc.

1. **This skill**, at step 0, and **`docs/engine/steps.md`**, the steps it adds to.
2. **`docs/site/core.md`** — what every site run does, under the shared step numbers.
3. **`docs/site/page.md`** — the hooks, the several arguments, stage A, stage C, the
   build and the report a direction run shares with a page rework.
4. **`docs/site/look.md`** — the language: stage B, section 3a, the language sheet.
5. **`docs/site/whole-site.md`**, on a whole-site run.
6. **The surface's „Design-run instructions"** (`PRODUCT.md` →
   „Design-run instructions"), read at step 0 and held through the run, each rule under a
   step's heading read with that step, as `skills/site-improve/SKILL.md` → „The files a
   run reads", item 5, says (`docs/engine/steps.md` → 0).

The docs `docs/site/core.md` hands to its agents — `docs/site/records.md`,
`docs/site/pictures.md`, `docs/site/verification.md`, and `docs/site/app-pictures.md`
only where the project has a `ui` surface — are read where it names them.

## Where a site run stops

Every stop is asked as `docs/site/core.md` → „Where a site run stops" says, and only at
the stops it lists, each with the doc that holds it; the run stops nowhere else. Of
them, a direction run can reach the site's structure (a whole-site
run whose structure pass runs), a fix a binding rule blocks, the arguments, as text,
the language sheet (`docs/site/look.md`), the first screens, the redrawn pictures, a
new set of photographs, the stop after the build, the learnings (`docs/engine/steps.md`
→ 8, asked by `/design-harness:design-lessons`) and the settle question.

## The end of a run

A run that built a new candidate — a language the owner picked on its two screens —
ends with the settle question, asked by the run itself at its end, as
`skills/site-settle/SKILL.md` → „Who asks it, and when" says — never under `auto`, where
it is a decision-stop item. A run that kept today's language at the language sheet, or
today's page at the first screens (`docs/site/look.md` → „Where a site run stops"),
built no new candidate and asks nothing about settling.

Every run that built ends as `skills/site-improve/SKILL.md` → „The end of a run" says:
its work committed on the worktree's branch, the report naming that branch beside the
preview link, never a merge — the owner merges the branch with the project's own
workflow. Under `auto` the report goes to the caller with the branch and its commits and no
preview link (`docs/engine/steps.md` → „Unattended runs (`auto`)"). The learnings are
step 8's (`docs/engine/steps.md` → 8): the run starts `/design-harness:design-lessons
<s>` when the owner says the work is done, before the settle question where the run
asks it — or, on a run that ends building nothing and asks nothing at its end, at once,
before it ends and before any offer to remove its worktree.
