---
name: site-improve
description: "Use to diagnose and improve a product's marketing site (a design-harness surface of kind site) and carry it to a verified, built result: a page rework in the settled look, fixes, a section, a picture, a page's copy and argument, carrying the current candidate look to another page, or a whole-site run with its structure pass. Routes a run on an exploring look that asks for new design directions to /design-harness:site-look."
argument-hint: "[<surface>[/<page>]] [note…] [--spec <file> | --verify <spec file>] [auto]"
---

# /design-harness:site-improve

Take a problem the user describes about the marketing site — „the homepage doesn't
convince", „the price card's text is too small", or just a page — and carry it to a
verified result: diagnose, settle what the page argues, propose, build, verify and
report. The run drives Impeccable's sub-commands itself and asks the user only at the
stops the site procedure lists (below, „Where a site run stops"); the rest it settles on
its own recommendation (`docs/engine/steps.md` → 4).

**Where things are.** This skill belongs to the `design-harness` plugin, whose root is
`${CLAUDE_PLUGIN_ROOT}`. Every `docs/…`, `skills/…` and `agents/…` path in this file and
in the docs it names is under that root: read `docs/site/core.md` as
`${CLAUDE_PLUGIN_ROOT}/docs/site/core.md`, and hand an agent a doc by the absolute path
`design-harness docs path <name>` prints (`design-harness help` prints the root on its
last line). Every tool is called as `design-harness <tool>` — the plugin's `bin/` is on
the Bash PATH — with `--surface <s>` where it takes one (`docs/engine/steps.md` → 2),
and Impeccable's launcher as `design-harness impeccable <verb>`, never
by a path into the plugin.

**Use it for:** any question about how a page of the site looks or reads, a rework, a
new page, a new picture. **Not for:** a sweep of many pages for conformance to a rule,
which is not a design run; a token fix or a line of copy the user dictated, which is
made directly; a surface of another kind (`ui`), which is `/design-harness:ui-improve`'s
— an argument naming such a surface is answered at step 0 with one line pointing to
`/design-harness:ui-improve <the same arguments>`, and the run ends (below, „Step 0 —
the settings and the three inputs", item 3). Those surfaces never read this procedure.

**The steps are `docs/engine/steps.md`'s**, the procedure every design run follows.
This skill routes the run: it reads three inputs (below, „Two modes"), sets the run's
route by them (below, „The routing table"), and names the files the run reads after it,
in order (below, „The files a run reads"); what every site run adds to the shared steps
is `docs/site/core.md` → „What the site adds to the shared steps". Those files add to or
replace the shared step of the same number; where they are silent, the shared step
applies as written. In the site docs, „the skill's „Two modes"" is the section of that
name of the skill that routes the run — this one, or `skills/site-look/SKILL.md` for a
run that explores the look.

The site is a Persuade surface: the site's visitor (`PRODUCT.md` → Users), sceptical,
deciding whether to take the next step. So a run here does two things a product-UI run
does not: it settles what the page argues before it judges the design, and a rework
picks the argument as text, settles a design language on two screens in that argument
while the look is exploring (`/design-harness:site-look`) or, once the look is settled,
deals a page still being explored three compositions with Impeccable's roll, shown as
comps, and draws the one the owner picks, settles the page's first screens, and builds
from them.

## Arguments

`[<surface>[/<page>]] [note…] [--spec <file> | --verify <spec file>] [auto]`

- **No argument** (or `auto` alone) — the homepage of the settings' one surface of kind
  `site` (`<surface>/<defaults.indexPage>`), the run saying so in one line; where the
  settings have several, the run names them in one line and ends. The surfaces are read
  as for a first word that names no surface (below).
- **`<surface>/<page>`** — one page: `<surface>` a key of the settings' `surfaces` whose
  `kind` is `site`, `<page>` the page's file name under `surfaces.<s>.pagesDir` without
  its extension, `defaults.indexPage` the homepage.
- **`<surface>` alone** — a whole-site run, with or without a note after it (a note
  there, even one that names a page, keeps the run on the whole site:
  `docs/site/whole-site.md` → „The structure pass"), which also reads
  `docs/site/whole-site.md` in the place „The files a run reads" (below) gives it.
- **A first word that names no surface** starts the note, and the surface is the
  settings' one surface of kind `site`; where the settings have several and the note
  names none of them, the run names them in one line and ends. The surfaces and their
  kinds are read, after step 0's settings check and before step 0 resolves the one
  surface, from `design-harness config show` run without `--surface` (its
  `surfaces.<s>.kind` lines).
- **The note** — every word after the surface that is not `auto`: the user's
  description of the problem. On a run whose first word names no surface: a note that
  names a page („the pricing page") runs on that page, its file under
  `surfaces.<s>.pagesDir`; no page named, only a problem („the price card's text is too
  small") → find the page from
  `surfaces.<s>.pagesDir` and the site's navigation, and say which you chose; a note
  that judges the look („dull", „loud", „busy") or names no part of any page runs on the
  homepage (`defaults.indexPage`), where a round's directions are drawn, and the run
  says so.
- **`--spec <file>`** — design the change and write its spec to `<file>` for the
  project's own planning to build, building nothing; **`--verify <spec file>`** — check
  a build someone else made from such a spec, reporting fixes, not making them (below,
  „Spec and verify modes"; `docs/engine/steps.md` → „Spec and verify modes"). Each takes
  the word after it as its file, wherever it stands, relative to the project root unless
  absolute; the note is the words that are neither. Under `--verify` the scope is the
  spec's: the argument may be the flag and its file alone, and a scope that differs from
  the spec's ends the run with one line saying so — the scope compared being
  `<surface>[/<page>]` alone; the note and the rest are the spec's. Under `--verify` the
  spec file is read first, at step 0 before item 2, its head giving the surface, the
  scope and the route (below, item 5). The two together end the run with one line.
- **`auto`**, as the last word — an unattended run (`docs/engine/steps.md` →
  „Unattended runs (`auto`)"; `docs/site/core.md` → „What the site adds to the shared
  steps" → „Unattended runs (`auto`)"), alone or with either flag.

## Step 0 — the settings and the three inputs

1. **Check the settings** from the project root: `design-harness config check`. Where
   the settings file, `design-harness.json`, is missing, is version 1, or records a path
   that is gone, write it before anything else: run `design-harness setup --dry-run
   --json` and ask the owner one question per surface it found, four to an
   `AskUserQuestion` call, as `docs/engine/steps.md` → 0 → „The settings file is
   current" says: „Confirm (Recommended)", the detected values in its description, then
   „Leave this surface out", a correction typed under „Other" as `key=value` pairs
   (`kind=ui language=cs recordPaths.facts=docs/facts.md`); then run `design-harness
   setup --yes` with each correction as `--set <s>.<key>=<value>` and each surface left
   out as `--drop <s>`. Under `auto` nothing is
   asked: `design-harness setup --yes` takes the detection, and a value it cannot detect
   (a language) stops the run with the key named. A project whose setup finds no
   `PRODUCT.md` and no site has nothing to design yet: the run says so in one line, names
   `/design-harness:site-init`, and ends. The settings are never edited by hand
   (`docs/settings.md`).
2. **Resolve the settings** from the project root:
   `design-harness config show --surface <s> --port auto` (`docs/engine/steps.md` → 0).
   Every step names settings, records and defaults by their dotted path and takes their
   values from this output; the project's other surfaces — whether it has a `ui`
   surface, and its root — are read as `docs/engine/steps.md` → 0 → „Resolve the
   settings once" says. Settings that do not resolve stop the run with the message
   the command prints.
3. **The surface is of kind `site`.** A surface of kind `ui` (`surfaces.<s>.kind`) —
   named by the arguments' first word, or the one a note's problem is found on — is not
   this skill's: the run prints one line, that `<s>` is a product UI and the run is
   `/design-harness:ui-improve <the same arguments>`'s, and ends here, before step 1 —
   nothing entered, captured or started.
4. **Read the three inputs**: the look's line (the first line of
   `surfaces.<s>.records.identity`, `IDENTITY.md`), the page's own line (`IDENTITY.md`
   → „Pages"; read only once the look is settled and the note does not hold the owner's
   „new design language"; a whole-site run reads the homepage's,
   `defaults.indexPage`; a page with no row is `composition: exploring`), and the
   owner's note.
5. **Route** by „The routing table" (below), its guards first. A run handed to
   `/design-harness:site-look` is handed over here, before step 1 — nothing has been
   captured and no worktree entered. Under `--verify` the route is the spec's: the spec
   file and the folder of pictures beside it, read first (above, „Arguments"), name it,
   and the run takes it whatever the three inputs say now (below, „Spec and verify
   modes").

Then the run follows the files of „The files a run reads", from step 0 of
`docs/engine/steps.md` on — a run handed over follows none of them here: the receiving
skill's run writes the notes down (`docs/engine/steps.md` → 0).

## Two modes

A run's route is set by three inputs, read at step 0: the look's line, the page's own
line, and the owner's note (above). The site is in one of two modes, read from the first
line of `IDENTITY.md`. Only the owner's words change it.

- **`look: exploring`** — the owner is still choosing the site's design language; what
  that makes of a run is `skills/site-look/SKILL.md` → „Two modes": every run renders
  three design directions unless its note asks for a fix or to build on the current
  candidate. Those two stay in this skill. A note that names a change on the current
  page (a size, a word, a picture) makes fixes only; a judgement of the look („dull",
  „loud", „busy") goes to the directions. A note that asks to build on the current
  candidate — to carry it to a page, or to rework or improve a page within it — keeps
  the candidate's language and starts at stage C in it (`docs/site/page.md` → 3 → „B, on
  a run that builds on the candidate"). One case is already met and is checked first,
  before the worktree, step 1's product-facts check and any capture: a note that asks
  for nothing beyond carrying the candidate to a page that already carries it whole —
  its body as well as its frame and head (`IDENTITY.md` → „Built so far") — the run says
  so and ends.
- **`look: settled <date>`** — written only when the owner answers „Settle on this look"
  to the settle question the run asks at its end (`skills/site-settle/SKILL.md`) after a
  site design session that built a candidate, or says so in so many words, with the
  owner's words beside it; the other answer, „Keep exploring — keep it as a candidate",
  keeps the work on the run's branch as the current candidate and leaves the line
  `exploring`. Approving pictures, picking a variant to see, or merging the branch never
  writes it. **What settles is the look, not the page.** From then on the identity's fixed core
  (`IDENTITY.md` → „Fixed and open") binds every page, and a run renders no new design
  language. So a run on a page whose own mode is exploring (below, „A page's own mode")
  with no note, or whose note is about the page as a whole — its layout, composition,
  structure or content, its sameness from section to section, or how it stands beside
  the craft bar — is a **page rework in the settled look**: the argument as text
  (`docs/site/page.md` → 3 → „A. The argument, as text"), then three compositions of
  the page dealt by Impeccable's roll and shown as comps in the fixed core, and the one
  the owner picks drawn from a blank start beside today's page (`docs/site/page.md` → 3
  → „C"); the owner builds it or keeps today's. A run whose note names a part of the
  page — a picture, a section, a line, or a kind of picture across the page („the
  pictures", „the designed pieces", „the photographs"), even where it compares them with
  the craft bar — does what the note asks within the look and today's argument (a kind
  of picture: `docs/site/maintain.md` → 2b, item 6). Carrying the settled look to a page
  that does not have it yet is the right move. Changing the design language again takes
  the owner's explicit „new design language", which sets the line back to `exploring`
  (below, „The routing table"). What stays open above the fixed core is
  `docs/site/core.md` → 3 → „The identity's open layer".

**A page's own mode.** Once the look is settled, each page has a line of its own in
`IDENTITY.md` → „Pages" for what stands above the fixed core, read at step 0 for the
page the run is on (a whole-site run reads the homepage's); a page with no row is
`composition: exploring`. Only the owner's words change it. While the look is
exploring, the page lines are not read: every page follows the look's mode.

- **`composition: exploring`** — the owner is still choosing the page: a run with no
  note, or a note about the page as a whole, is a page rework (above).
- **`composition: settled <date>`** — the owner is happy with the page. A run with no
  note, or a note about the page as a whole, improves it within today's composition and
  argument: fixes, the copy path's changed lines, pictures, and the sections Assessment
  A marks to recompose, drawn at C as in a run whose note names a part
  (`docs/site/maintain.md` → 3 → „C"). A note that asks for a new composition for the
  page in so many words — „new composition", „rework this page", the owner approving a
  report's proposal for a new composition, or the owner picking, at a whole-site run's
  structure stop, a structure that changes what the page carries
  (`docs/site/whole-site.md` → „Where a site run stops" → „The site's structure") —
  makes the page a page rework: in this run, or for a page other than the homepage after
  a structure pick, in its queued run (`docs/site/whole-site.md` → „The structure
  pass").
- **Settling a page.** A session that ran a page rework on a page whose line reads
  exploring — one that built the picked composition, or one that ended on „Keep today's
  page" at the compositions stop or the first-screens stop, whose settle question then
  asks whether to settle today's composition — ends with the page's settle question
  (`skills/site-settle/SKILL.md`), and the owner may also settle a page in so many
  words. „Keep exploring this page" leaves the line as it is, and merging the run's
  branch alone settles nothing. Pages that share one body template (one page file or
  body layout rendering several URLs) share one line and settle together; pages that
  share only the frame's layout keep a line each.

What each route adds to this section is in its route doc, under the same heading.

### On a whole-site run

- **The mode decides** („Two modes", above). While the look is exploring, a whole-site
  run with no note or a judgement of the look is the look's: three design directions on
  the homepage's hero and one feature section, the structure pass before them where
  there is no note (a judgement of the look skips it: `docs/site/whole-site.md` → „The
  structure pass"; `skills/site-look/SKILL.md`). Once the look is settled, a whole-site run with no
  note, or a note about the site as a whole, keeps its fixed core and, while the
  homepage's own mode is exploring (`IDENTITY.md` → „Pages"), reworks the homepage as a
  page rework („Two modes", above): the arguments as text, then three compositions of
  the homepage dealt by Impeccable's roll and shown as comps, the one the owner picks
  drawn blank in the fixed core (`docs/site/page.md` → 3 → „C"), and every other page
  goes to the page queue by its own mode (`docs/site/whole-site.md` → 4 → „The page
  queue"). With the homepage settled, the run improves the sample within today's
  compositions; a page-level finding is a proposal for a new composition on a settled
  page and a queue entry on an exploring one („A page's own mode", above). A note that
  names a part of the site is done as „Two modes" above says, within the look.
- **The owner's structure pick** (`docs/site/whole-site.md` → „The structure pass").
  Where the pick changes what the homepage carries, the homepage is reworked in this run
  as a page rework („Two modes", above), whatever its own mode, since the pick is the
  owner's word for it. **„Keep today's page" then keeps today's structure too.** At the
  homepage's compositions stop or its first-screens stop, „Keep today's page" keeps
  today's structure — the whole pick — the question's text saying so
  (`docs/site/page.md` → „Where a site run stops"), and the run goes on as if „Keep
  today's structure" had been picked: the
  homepage keeps today's lines as well, since the new ones were written for the other
  structure; its sections Assessment A marked to recompose go to the report's queue, as
  for any page the owner keeps at those stops (`docs/site/core.md` → 3 → „Assessment
  A"), no further first screens are drawn for them, and its page-local fixes are
  reported open (`docs/site/core.md` → „Where a site run stops" → „The first screens");
  and the other sampled pages are improved within today's compositions after all, none
  going to the page queue for the pick. On a direction run (`skills/site-look/SKILL.md`)
  the same holds for „Keep today's page" at its first-screens stop, and for today's
  language and today's argument both kept at the language sheet: nothing of the pick is
  built, and the run ends as `docs/site/look.md` → „Where a site run stops" says. This
  is the one statement of what a keep keeps after a structure pick. What a pick that stands does to the other sampled pages:
  `docs/site/whole-site.md` → 4 → „The page queue".

## Spec and verify modes

`--spec <file>` and `--verify <spec file>` run as `docs/engine/steps.md` → „Spec and
verify modes" says, on the route the routing table gives (a run it would hand to
`/design-harness:site-look` ends instead, above). What the site adds:

- **`--spec`** asks every stop of `docs/site/core.md` → „Where a site run stops" that it
  reaches before step 5 — the site's structure, the arguments, the compositions, the
  first screens, the redrawn pictures, a fix a binding rule blocks — and a new set of
  photographs at step 5, before the spec is written. The spec's head also names the
  route, and its target picture is the picked first screens and the pictures picked at
  the redrawn-pictures stop, each with its mock file, comp and any generated render
  copied beside it (`docs/site/core.md` → 5 → „The spec"); a render is prepared by the
  build, not by this run. The copy-fit pass (`docs/site/core.md` → 3 → „The copy-fit
  pass") puts lines into the page and takes them out again, so a run that reaches it
  enters a worktree for it. The records a site run commits before step 5 — the copy
  examples, a sheet filed in the calibration gallery — and the gallery's records of a
  built composition (`docs/site/page.md` → 7) go into the spec's „Records the build
  writes" instead.
- **`--verify`** runs the site's step 6 (`docs/site/core.md` → 6) as written against
  the spec's picked screens and pictures — the lettering read again, the craft-bar
  places beside those at the pick, the sections read whole — every miss joining the
  fix list. It files nothing in the gallery.
- **Neither asks the settle question** (`skills/site-settle/SKILL.md`): nothing was
  built in the run. A spec for a page rework or a candidate names
  `/design-harness:site-settle`, for the owner to run once the build is merged.

## The routing table

Read at step 0. A whole-site run is routed by the homepage's line, „the site as a whole"
standing for „the page as a whole" and „a part of the site" for „a part of the page". The
last column names the dry runs (`docs/maintaining.md` → „Changing the procedure") that
walk each row; a row marked „site-look" is walked there. A note that asks for a new
composition in so many words takes that row: it is never „about the page as a whole".

| Look | The page's line | The note | Route | Dry runs |
|---|---|---|---|---|
| exploring | not read | asks to build on the current candidate: carry it to a page, or rework or improve a page within it | page (`docs/site/page.md`), from stage C in the candidate's language; a note already met ends the run here, before the worktree | S2, S7 |
| exploring | not read | names a change on the current page (a size, a word, a picture) | maintain: fixes only | S20 |
| exploring | not read | none, or a judgement of the look („dull", „loud", „busy") | handed to `/design-harness:site-look` (guard 2) | S1, S3, S4, S6, S18 (site-look) |
| settled | exploring | none, or about the page as a whole | page: a page rework | S10, S11, S12, S16 |
| settled | settled | none, or about the page as a whole | maintain: within today's composition and argument | S13, S19 (to the structure stop) |
| settled | either | names a part of the page: a picture, a section, a line, a kind of picture | maintain | S5, S8, S9, S15, S17 |
| settled | either | asks for a new composition in so many words, or the owner's structure pick changes what the page carries | page: a page rework | S14, S19 (from the structure stop) |
| settled | either | the owner's „new design language" | handed to `/design-harness:site-look` (guard 3), which sets the look's line back to `exploring` | X3 (site-look) |

**The guards**, checked before the rows, in this order:

1. **Exploring, building on the candidate, stays here.** A run whose look is `exploring`
   and whose note asks to build on the current candidate is this skill's, and starts at
   stage C in the candidate's language (`docs/site/page.md` → 3 → „B, on a run that
   builds on the candidate"; „A. The argument, as text" first where the note asks for new
   content). The „already met" exit („Two modes" → `look: exploring`) is checked first:
   where it holds, the run says so and ends.
2. **Exploring, with no note or a judgement of the look, is handed over.** A run whose
   look is `exploring` with no note, or a note that judges the look, prints one line —
   that the run is `/design-harness:site-look`'s, since the look is exploring and the
   run renders new design directions — and starts
   `/design-harness:site-look` (Skill tool) with the same arguments, `auto` included;
   this skill's run ends there.
3. **The owner's „new design language"** is handed over the same way, with one line and
   the same arguments: `/design-harness:site-look` reads the look as exploring from
   step 0 and writes the line `look: exploring`, with the owner's words, in the run's
   tree at step 5 (`skills/site-look/SKILL.md` → „The owner's „new design language"").
   This skill writes nothing.

Under `--spec` or `--verify` no run is handed over: where guard 2 or 3 would hand it to
`/design-harness:site-look`, the run says in one line that exploring the look builds its
candidate in the run and has no spec mode, and ends.

## The files a run reads

In this order, each adding to the steps of the files before it under the same step
numbers; a later site doc adds a case or a step and replaces no sentence of an earlier
site doc (any of them may replace a sentence of the shared steps, as above).

1. **This skill**, at step 0, and **`docs/engine/steps.md`**, the steps it adds to.
2. **`docs/site/core.md`** — what every site run does, under the shared step numbers.
3. **One route doc**, by the routing table: `docs/site/page.md` or
   `docs/site/maintain.md`. A whole-site run whose structure pass runs
   (`docs/site/whole-site.md` → „The structure pass": every whole-site run whose note is
   neither about the look alone nor a change inside one part of the site) also reads
   `docs/site/page.md` from step 0, after the route doc its homepage's line gives, since its
   structure stop may make the homepage a page rework (above, „The owner's structure
   pick"); so the hooks and Assessment A's judgement of today's page are at hand at the
   diagnosis. Such a run follows `docs/site/page.md` for the homepage from the structure
   stop where the pick changes what the homepage carries, and its homepage's route
   otherwise.
4. **`docs/site/whole-site.md`**, on a whole-site run.
5. **The surface's „Design-run instructions"** (`PRODUCT.md` →
   „Design-run instructions", `surfaces.<s>.records.product`), read at step 0 and held
   through the run: a bullet outside a step heading binds the whole run, a rule under a
   `###` heading naming a step (`### 3 — Diagnose` …) is part of that step and is read
   with it, by whoever reads the step, and a file the section names is read where it
   says (`docs/engine/steps.md` → 0). A `PRODUCT.md` without the section adds nothing.

The docs `docs/site/core.md` hands to its agents — `docs/site/records.md`,
`docs/site/pictures.md`, `docs/site/verification.md`, and `docs/site/app-pictures.md`
only where the project has a `ui` surface — are read where it names them.

## Where a site run stops

Every stop is asked as `docs/site/core.md` → „Where a site run stops" says, and only at
the stops it lists, each with the doc that holds it; the run stops nowhere else.

## The end of a run

A run that ran a page rework on a page whose line reads exploring at the run's end — a
settled page made a page rework included, its line written back at step 5
(`docs/site/page.md` → „Two modes") — and built the picked composition, or ended on
„Keep today's page" at the compositions stop or the first-screens stop, ends with the
settle question, asked by the run itself at its end, as `skills/site-settle/SKILL.md` →
„Who asks it, and when" says — never under `auto`, where it is a decision-stop item.
Every other run — fixes, a picture, a section, a build on the current candidate, a page
kept settled — asks nothing about settling.

A `--spec` or `--verify` run asks no settle question (above, „Spec and verify modes"): it
ends as `docs/engine/steps.md` → 7 → „Under `--spec` and `--verify`" says.

Every run that built ends as `docs/engine/steps.md` → 7 says: its work committed on the
worktree's branch (step 1 entered the worktree), the report naming that branch beside the
preview link — the dev server's URL, `surfaces.<s>.url`, serving the result — and the
run never merges: the owner merges the branch with the project's own workflow. Under `auto` the report goes to the caller with the branch and its commits and no
preview link (`docs/engine/steps.md` → „Unattended runs (`auto`)"). The
report's last lines are the lessons line and, where the run asks it, the settle line
(`docs/engine/steps.md` → 7 → „The lessons line"). The learnings are step 8's
(`docs/engine/steps.md` → 8): the run starts `/design-harness:design-lessons <s>`, which
files the session's lessons, when the owner says the work is done, before the settle
question where the run asks it — or, on a run that ends building nothing and asks
nothing at its end, at once, before it ends and before any offer to remove its
worktree.
