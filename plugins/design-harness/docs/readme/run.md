# A README run: the scope and the surface's records

Read by a run of `/design-harness:improve` on a surface of kind `readme` (the
repository's README as GitHub shows it), at step 0, after the skill's own step 0
(`skills/improve/SKILL.md` → „Step 0 — the settings, the surface and the route": the
settings checked, the surface picked, the run routed here). It takes what the owner says
about the README — „it's a wall of text", „nobody gets past the install section", or
nothing at all — and carries it to a verified result: the README read as a newcomer
reads it, diagnosed, rewritten, its pictures made in GitHub's light and dark mode,
checked and reported on a branch. The owner is asked only at the stops
`docs/readme/core.md` → „Where a README run stops" lists. Everything else is decided by
the run's own recommendation, printed as it goes, and changed afterwards if the owner
disagrees (`docs/engine/steps.md` → 4 → „What the run decides itself").

**The steps are `docs/engine/steps.md`'s**, the procedure every design run follows. This
doc reads the scope and the surface's records at step 0 and names the files the run
reads after it, in order (below, „The files a run reads"); what every README run adds to
the engine is `docs/readme/core.md`. That file adds to the engine's step of the same
number, and replaces a sentence of it only where it says so; where it is silent, the
engine's step applies as written.

## The scope

The README is one page: the file `defaults.readme.file` (its case ignored) in the
surface's root, `surfaces.<s>.root`, as GitHub shows it on the repository's page.

- **`<surface>` alone, or with words that ask for the whole of it, with or without a note**
  („review the whole design": `skills/improve/SKILL.md` → „A sync, or a design run", which
  says when the surface alone is a sync instead, `docs/readme/sync.md`) — the README. A note is the owner's
  words for its problem („it's a wall of text") or a task on it („add a picture of the
  app"); with none, the run judges the README whole.
- **`<surface>/<anything>`** names no page: the README is the surface's only one. The
  words after the slash are read as the start of the note, and the run says so in one
  line.
- **No surface named** — the note picks the surface where it names the README or what
  only a README holds („the install section", „the badges") (`skills/improve/SKILL.md` →
  „Step 0", item 3).
- **A README that does not exist yet** is a scope too: the run writes it from the
  records, its before state being the empty page, said so in one line. One that holds nothing
  yet (`docs/engine/create.md` → „What a creation makes") counts as one, here and in
  `docs/readme/core.md`: its few words are read as a source, beside the records.
- **A README being replaced** — a creation's run, where the owner asked for a new one in place of
  the one that is there (`docs/engine/create.md` → „What exists already"). It is captured,
  inventoried and diagnosed as any README, so the report sets the new one beside it. What differs: the decision is
  a rework, whatever the diagnosis finds; its outline is written from the records and the
  outcomes, never from the old outline; the creation's carry-over list (there, 2b) goes to
  whoever writes the outline and to the builder, each carried row given its place in the README
  or in a file it links to, and step 4 prints each one left out, with why; a carried row marked
  unchecked stands as it stood, held by none of „Facts come from the repository"
  (`docs/readme/core.md` → 5), Assessment A's honesty rules (there, 3) and step 6's facts check,
  whose agents are told which lines these are, and the report names it; and where the
  direction question is asked, neither „Fixes only" nor „Verdict only" is offered. A picture or a
  file only the old README showed stays in the repository and is named in the report.

**`--spec` and `--verify` are a site's and a product UI's**: a README is built by the run
itself, with nothing for a project's own planning to build. A README run given either
ends at step 0 with one line saying so and naming the command without the flag and its file:
`/design-harness:improve <s> <the note>`, or, with no note, `/design-harness:improve <s>
review the whole design` (`<s>` alone is a sync: `skills/improve/SKILL.md` → „A sync, or a
design run").

## Step 0 — the surface's records

1. **Resolve the settings** from the project root:
   `design-harness config show --surface <s> --port auto` (`docs/engine/steps.md` → 0).
   Every step names settings, records and defaults by their dotted path and takes their
   values from this output; settings that do not resolve stop the run with the message
   the command prints. A surface without
   `PRODUCT.md` has been set up before this step (`skills/improve/SKILL.md` → „A surface not set up
   yet").
2. **Read the surface's records** (below, „The records"): `PRODUCT.md`
   (`surfaces.<s>.records.product`), `DESIGN.md` (`surfaces.<s>.records.design`; a
   surface without one is said to have none: its build writes one with GitHub's own
   greys and GitHub's blue as the accent, `docs/readme/core.md` → 5 → „The pictures",
   and step 4's print says so), and `PRODUCT.md` → „Design-run instructions", held through the run as
   `docs/engine/steps.md` → 0 → „The surface's own rules" says; the files the
   instructions name under step 0 are read now.
3. **Read the README** itself, and the list of files it links to in the repository: the
   run's before state is that text, and a file it links to is where a section may move
   (`docs/readme/core.md` → 3 → „What a README run changes").

Then the run follows the files of „The files a run reads", from step 0 of
`docs/engine/steps.md` on (its „The settings file is current" and „Resolve the settings
once" are `skills/improve/SKILL.md` → „Step 0", item 1, and item 1 above, not run
twice).

## The records

A `readme` surface has two records (`docs/settings.md` → „The records"), written by
its setup (`docs/readme/setup.md`):

- **`PRODUCT.md`** — „Who reads the README" (the reader every judgement is made for, and
  the paragraph the 30-second reader reads as, `design-harness blind-read --question
  readme`), „What they must be able to do after reading" (the outcomes the README is
  ranked by), „What the project is, in one sentence", „What may be claimed" (the
  honesty rules: every claim the README makes is one of these, or a fact the code
  shows), „Voice", „Pictures" (the top picture's kind and the diagram, where there is
  one) and „Design-run instructions".
- **`DESIGN.md`** — the look of the README's pictures: its frontmatter's `colors:` (each
  token for GitHub's light mode, its `-dark` twin for the dark one) and `typography:`
  (the label face and the code face), which `design-harness readme-pictures` fills a
  picture's placeholders from; its body says how a diagram, a terminal picture and a
  screenshot look.

**The pictures' folder**, `<records folder>/<defaults.readme.pictures>/`, is no record:
it holds each picture's source and its light and dark files (a moving picture's also
its two moving files), which the README shows,
committed with the README. The first run that makes a picture makes it.

## The files a run reads

In this order, each adding to the steps of the files before it under the same step
numbers:

1. **`skills/improve/SKILL.md` and this doc**, at step 0, and **`docs/engine/steps.md`**,
   the steps they add to.
2. **`docs/readme/core.md`** — what every README run does.
3. **The surface's „Design-run instructions"** (`PRODUCT.md` → „Design-run
   instructions"), read at step 0 and held through the run: a bullet outside a step
   heading binds the whole run, a rule under a `###` heading naming a step (`### 3 —
   Diagnose` …) is part of that step and is read with it, by whoever reads the step, and
   a file the section names is read where it says. A `PRODUCT.md` without the section
   adds nothing.

**Read in one message.** Once step 0 has let the run go on, the docs of items 1 and 2 not
read yet are loaded together:
`design-harness docs reads engine/steps readme/core` prints the `Read` calls that load them whole,
all made in one message.

A README run reads neither `docs/readme/sync.md` nor any file of `docs/site/` or
`docs/ui/`, save what `docs/engine/setup.md` → „The everyday section" names where it writes another
surface's section (`docs/engine/steps.md` → 5 → „The everyday sections"). Where its top picture is a
screenshot of the project's app, it captures another surface as the engine says
(`docs/engine/steps.md` → 0 → „Resolve the settings once" and 2 → „Signing in"), and
`docs/readme/core.md` → 5 → „A screenshot of the app" says which account.

## Where a README run stops

Only at the stops `docs/readme/core.md` → „Where a README run stops" lists; the run stops
nowhere else.

## The end of a run

Every run that built ends as `docs/engine/steps.md` → 7 says: its work committed on the
worktree's branch (step 1 entered the worktree), the report naming that branch beside the
preview link — the README shown as GitHub shows it, by `design-harness md-preview --serve`
(`docs/readme/core.md` → 1) — and the branch merged into the owner's before the report is
shown (`docs/engine/steps.md` → 7 → „The merge"). Under `auto` the report goes to the caller
with the branch and its commits, never merged, and no preview link (`docs/engine/steps.md` → „Unattended runs
(`auto`)"). The report's last line is the lessons line (`docs/engine/steps.md` → 7 →
„The lessons line"). The learnings are step 8's: when the owner says the work is done,
the run starts `/design-harness:lessons <s>`, which files the session's lessons
(`docs/engine/steps.md` → 8). A run that is a part of a creation prints no lessons line and
starts no lessons: the creation does, once (`docs/engine/create.md` → „A part's start and
end").
