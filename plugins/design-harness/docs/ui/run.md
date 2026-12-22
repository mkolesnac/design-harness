# A product-UI run: the scope and the surface's records

Read by a run of `/design-harness:improve` on a surface of kind `ui` (an app, an
internal tool, any surface that is not a marketing site), at step 0, after the skill's
own step 0 (`skills/improve/SKILL.md` → „Step 0 — the settings, the surface and the
route": the settings checked, the surface picked, the run routed here). It takes a
problem the owner describes about a screen of the product — „the new-invoice flow is
confusing", „the invoice list is heavy", or just a route — and carries it to a verified
result: diagnose, propose, build (phase by phase where the change is structural), verify
and report. The owner runs no command of the run's and is asked only at the
engine's stops: whether to allow a fix a binding rule blocks (or, on a new screen, an
item of its brief), which design direction to
take when the run renders more than one, a correction after the build that judges the
look without naming the fix, a miss whose fix would change the picked look, and the
learnings once the work is done, asked
by `/design-harness:lessons` (`docs/ui/core.md` → „Where a product-UI run stops") —
beside them only, on a whole-surface run, which area it covers where the surface's
records name a second area, the questions of a setup where the surface is not set up yet
(`docs/engine/setup.md`), the question whether to go on with an unfinished run
(`docs/engine/saved-run.md`), the surface question at the skill's step 0 where the project
has several surfaces and no word picks one, and the settings' questions at step 0 and the sign-in's,
each where the session lacks the answer. Everything else is decided by the run's own recommendation, printed as it goes, and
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
  parameter's name, which the run fills from the capture account's data. A route no
  screen of the surface serves is a new screen (`docs/ui/new-screen.md`): with a note,
  the note is its brief; with none, the run ends at step 0 with one line naming the
  command that designs it (`docs/ui/new-screen.md` → 0).
- **`<surface>` alone, or with words that ask for the whole of it** („review the whole
  design": `skills/improve/SKILL.md` → „A sync, or a design run") — a whole-surface run (`docs/ui/whole-surface.md`): a sample of
  the surface's screens judged as one product, the vocabulary set once and the screens
  queued; with or without a note. Where the surface's records name a second area — a
  role's own navigation over the same records, in place of the main one
  (`docs/ui/second-area.md`) — the run covers one area, the main one or a second, as
  step 0 settles (below, item 4); on a second area it reads `docs/ui/second-area.md`
  too.
- **No surface named** — the note: a note that asks for the whole app („review the whole
  design") is `<surface>` alone, above, what it says beyond that being the run's note
  (`skills/improve/SKILL.md` → „A sync, or a design run"); a note that names a second area („the team view")
  runs on that area, as a whole-surface run on its surface, the words that name it
  being the scope's (below, item 4); a note that names a screen
  („the invoice list") runs
  on that screen, its route found from `surfaces.<s>.pagesDir` and the surface's
  navigation; a note that names an overlay („the rate modal on
  /invoices") makes the overlay the screen of the scope; a note that asks for a screen
  the surface does not have („a screen where a translator sees what each agency owes")
  is a new screen, the note its brief and its route the run's proposal
  (`docs/ui/new-screen.md` → 0); a note that names no screen,
  only a problem, has the run find the screen (`docs/ui/core.md` → 0). With nothing
  typed, or only a flag with its file or `auto` (the project's only surface), the scope is the surface's home route, `/`, the
  run saying so in one line.

A note that names an overlay after `<surface>/<route>` makes the overlay the screen of
the scope there too. Under `--verify` the scope is the spec's
(`skills/improve/SKILL.md` → „Arguments"), the scope compared being `<surface>[/<route>]`
alone; on a whole-surface run the area is the spec's head's, as an overlay, a new
screen, the note and the rest are the spec's. `--spec` runs steps 0–4, the direction question included where more than one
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
   the command prints. A surface without
   `PRODUCT.md` has been set up before this step (`skills/improve/SKILL.md` → „A surface not set up
   yet").
3. **Read the surface's records**: `PRODUCT.md` (`surfaces.<s>.records.product`),
   `DESIGN.md` (`surfaces.<s>.records.design`; a surface without one is said to have
   none), and `PRODUCT.md` → „Design-run instructions", held through the run as
   `docs/engine/steps.md` → 0 → „The surface's own rules" says; the files the
   instructions name under step 0 are read now (`docs/ui/core.md` → 0).
4. **Which area**, on a whole-surface run whose „Design-run instructions" name a second
   area (`docs/ui/second-area.md` → „A second area"). A note that names one of the
   surface's areas — by the name the records give it, its start route, or the main
   area's users — picks it, and the words that name it are the scope's, not a note: only
   what the note says beyond them is written down as the user's notes
   (`docs/engine/steps.md` → 0), and with nothing beyond them the run has no note; under
   `--verify` the spec's head names it; under `auto`, where no note names one, the
   run takes the main area, its report naming each second area as
   `docs/ui/whole-surface.md` → 7 → „The second areas, not judged" says. Otherwise, before anything else is done, one
   `AskUserQuestion`: „Which part of `<surface>` should this run review?" — the main
   area first, described by who works in it (`PRODUCT.md` → Users) and its navigation
   as „The scope" finds it (`surfaces.<s>.pagesDir` and the surface's navigation), then
   one option per second area, by its name, its start route and who works in it; past
   four options, the question's text names the rest, each answered under „Other". No
   option is marked „(Recommended)": which part is reviewed is the owner's choice, not a
   finding of the run.

   However the area was settled, the run prints it in one line, then goes on; the
   command for a second area is `/design-harness:improve <surface> <the area's name>`.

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
3. **`docs/ui/whole-surface.md`**, on a whole-surface run, a second area's included.
4. **`docs/ui/second-area.md`**, on a whole-surface run on a second area.
5. **`docs/ui/new-screen.md`**, on a new screen.
6. **The surface's „Design-run instructions"** (`PRODUCT.md` → „Design-run
   instructions"), read at step 0 and held through the run: a bullet outside a step
   heading binds the whole run, a rule under a `###` heading naming a step (`### 3 —
   Diagnose` …) is part of that step and is read with it, by whoever reads the step, and
   a file the section names is read where it says. A `PRODUCT.md` without the section
   adds nothing.

**Read in one message.** Once step 0 has the scope and, on a whole-surface run, its area,
the docs of items 1 to 5 not read yet are loaded together: `design-harness docs reads engine/steps ui/core <those of items 3 to 5 the run
takes>` prints the `Read` calls that load them whole, all made in one message. They are followed
in the order above.

## Where a product-UI run stops

Only at the stops `docs/ui/core.md` → „Where a product-UI run stops" lists; the run stops
nowhere else.

## The end of a run

Every run that built ends as `docs/engine/steps.md` → 7 says: its work committed on the
worktree's branch (step 1 entered the worktree), the report naming that branch beside the
preview link — the dev server's URL, `surfaces.<s>.url`, serving the result — and the
branch merged into the owner's before the report is shown (`docs/engine/steps.md` → 7 → „The
merge"). Under `auto` the report goes to the caller with the branch and its commits, never
merged, and no preview link
(`docs/engine/steps.md` → „Unattended runs (`auto`)"). The report's last line is the
lessons line (`docs/engine/steps.md` → 7 → „The lessons line"). The learnings are step
8's: when the owner says the work is done, the run starts `/design-harness:lessons <s>`,
which files the session's lessons (`docs/engine/steps.md` → 8). A `--spec` run's report
leads with the spec's path and names the command that verifies its build; a `--verify`
run's carries its fix list (`docs/engine/steps.md` → 7 → „Under `--spec` and
`--verify`").
