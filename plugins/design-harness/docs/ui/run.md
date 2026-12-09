# A product-UI run: the scope and the surface's records

Read by a run of `/design-harness:improve` on a surface of kind `ui` (an app, an
internal tool, any surface that is not a marketing site), at step 0, after the skill's
own step 0 (`skills/improve/SKILL.md` → „Step 0 — the settings, the surface and the
route": the settings checked, the surface picked, the run routed here). It takes a
problem the owner describes about a screen of the product — „the new-invoice flow is
confusing", „the invoice list is heavy", or just a route — and carries it to a verified
result: diagnose, propose, build (phase by phase where the change is structural), verify
and report. The owner never invokes an Impeccable sub-command and is asked only at the
engine's stops: whether to allow a fix a binding rule blocks, which design direction to
take when the run renders more than one, a correction after the build that judges the
look without naming the fix, a miss whose fix would change the picked look, and the
learnings once the work is done, asked
by `/design-harness:lessons` (`docs/ui/core.md` → „Where a product-UI run stops") —
beside them only the settings' questions at step 0 and the sign-in's, each where the
session lacks the answer. Everything else is decided by the run's own recommendation, printed as it goes, and
changed afterwards if the owner disagrees (`docs/engine/steps.md` → 4 → „What the run
decides itself").

**The steps are `docs/engine/steps.md`'s**, the procedure every design run follows. This
doc reads the scope and the surface's records at step 0 and names the files the run
reads after it, in order (below, „The files a run reads"); what every product-UI run
adds to the engine is `docs/ui/core.md`. Those files add to the engine's step of the same
number, and replace a sentence of it only where they say so; where they are silent, the
engine's step applies as written.

## The scope

What follows the surface's name in the arguments (`skills/improve/SKILL.md` →
„Arguments"), or, where the first word named no surface, what the note names:

- **`<surface>/<route>`** — one screen: `<route>` the screen's path without its leading
  slash (`app/invoices` is `/invoices`); `<surface>/` alone is the surface's home route,
  `/`. A route with a parameter takes a real value (`app/clients/42`), or keeps the
  parameter's name, which the run fills from the capture account's data.
- **`<surface>` alone** — a whole-surface run (`docs/ui/whole-surface.md`): a sample of
  the surface's screens judged as one product, the vocabulary set once and the screens
  queued; with or without a note.
- **`<surface>@<start route>`** — a second shell of the surface: a role's own navigation
  over the same records, starting at that route (`app@/team`), judged as its own surface
  by the whole-surface run (`docs/ui/whole-surface.md`, then `docs/ui/shell.md`).
- **No surface named** — the note: a note that names a screen („the invoice list") runs
  on that screen, its route found from `surfaces.<s>.pagesDir` and the surface's
  navigation; a note that names an overlay („the rate modal on
  /invoices") makes the overlay the screen of the scope; a note that names no screen,
  only a problem, has the run find the screen (`docs/ui/core.md` → 0). With no note
  either (the project's only surface), the scope is the surface's home route, `/`, the
  run saying so in one line.

A note that names an overlay after `<surface>/<route>` makes the overlay the screen of
the scope there too. Under `--verify` the scope is the spec's
(`skills/improve/SKILL.md` → „Arguments"), the scope compared being
`<surface>[/<route>|@<start route>]` alone; an overlay, the note and the rest are the
spec's. `--spec` runs steps 0–4, the direction question included where more than one
direction is rendered, then step 5's spec; `--verify` the after captures, the
reassessment, the blind readers and the fix list, fixes reported, not made
(`docs/engine/steps.md` → „Spec and verify modes").

## Step 0 — the surface's records

1. **Under `--verify`**, done first — the spec's head gave the surface and the scope
   (`skills/improve/SKILL.md` → „Step 0", item 3) —, read the rest of the spec file and
   the folder of pictures beside it (`docs/engine/steps.md` → 5 → „Under `--spec`"); a file a
   product-UI run did not write — no state list, no acceptance criteria — ends the run
   with one line naming what it lacks.
2. **Resolve the settings** from the project root:
   `design-harness config show --surface <s> --port auto` (`docs/engine/steps.md` → 0).
   Every step names settings, records and defaults by their dotted path and takes their
   values from this output; settings that do not resolve stop the run with the message
   the command prints — a surface without `PRODUCT.md` among them, which ends the run
   naming `/design-harness:init` (`skills/improve/SKILL.md` → „Step 0", item 1).
3. **Read the surface's records**: `PRODUCT.md` (`surfaces.<s>.records.product`),
   `DESIGN.md` (`surfaces.<s>.records.design`; a surface without one is said to have
   none), and `PRODUCT.md` → „Design-run instructions", held through the run as
   `docs/engine/steps.md` → 0 → „The surface's own rules" says; the files the
   instructions name under step 0 are read now (`docs/ui/core.md` → 0).

Then the run follows the files of „The files a run reads", from step 0 of
`docs/engine/steps.md` on (its „The settings file is current" and „Resolve the settings
once" are `skills/improve/SKILL.md` → „Step 0", item 1, and item 2 above, not run
twice).

## The files a run reads

In this order, each adding to the steps of the files before it under the same step
numbers:

1. **`skills/improve/SKILL.md` and this doc**, at step 0, and **`docs/engine/steps.md`**,
   the steps they add to.
2. **`docs/ui/core.md`** — what every product-UI run does.
3. **`docs/ui/whole-surface.md`**, on a whole-surface run and on a second shell.
4. **`docs/ui/shell.md`**, on a second shell.
5. **The surface's „Design-run instructions"** (`PRODUCT.md` → „Design-run
   instructions"), read at step 0 and held through the run: a bullet outside a step
   heading binds the whole run, a rule under a `###` heading naming a step (`### 3 —
   Diagnose` …) is part of that step and is read with it, by whoever reads the step, and
   a file the section names is read where it says. A `PRODUCT.md` without the section
   adds nothing.

## Where a product-UI run stops

Only at the stops `docs/ui/core.md` → „Where a product-UI run stops" lists; the run stops
nowhere else.

## The end of a run

Every run that built ends as `docs/engine/steps.md` → 7 says: its work committed on the
worktree's branch (step 1 entered the worktree), the report naming that branch beside the
preview link — the dev server's URL, `surfaces.<s>.url`, serving the result — and the
run never merges: the owner merges the branch with the project's own workflow. Under
`auto` the report goes to the caller with the branch and its commits and no preview link
(`docs/engine/steps.md` → „Unattended runs (`auto`)"). The report's last line is the
lessons line (`docs/engine/steps.md` → 7 → „The lessons line"). The learnings are step
8's: when the owner says the work is done, the run starts `/design-harness:lessons <s>`,
which files the session's lessons (`docs/engine/steps.md` → 8). A `--spec` run's report
leads with the spec's path and names the command that verifies its build; a `--verify`
run's carries its fix list (`docs/engine/steps.md` → 7 → „Under `--spec` and
`--verify`").
