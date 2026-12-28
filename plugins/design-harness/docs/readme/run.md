# A README run: the scope and the surface's records

Read at step 0 by the two runs on a surface of kind `readme`, the repository's README as
GitHub shows it:

- **a creation's `readme` job** (`docs/engine/create.md`) **writes the README whole**, from
  the records and the repository: its outline, its words, its pictures. „Writing it whole",
  below;
- **`/design-harness:improve-readme`** (`docs/engine/improve.md`, read first) **works on the
  README that is there**: it checks every statement against the repository, corrects what is
  untrue, mends what the diagnosis finds, fills what is missing and takes out what is
  outdated. It writes no new outline of the whole and asks nothing about pictures.
  „Improving it", below.

The owner is asked only at the stops `docs/readme/core.md` → „Where a README run stops"
lists; everything else is decided by the run's own recommendation, printed as it goes, and
changed afterwards if the owner disagrees.

**The steps are `docs/engine/steps.md`'s.** `docs/readme/core.md` adds to them under the same
step numbers, and replaces a sentence of them only where it says so.

## The scope

The README is one page: the file `defaults.readme.file` (its case ignored) in the
surface's root, `surfaces.<s>.root`, as GitHub shows it on the repository's page.

- **Writing it whole**: no README is there, or one that holds nothing yet
  (`docs/engine/create.md`), whose few words are read as a source beside the records.
- **Improving it**, with nothing typed or words that ask for the whole of it — every
  statement checked, the README judged whole.
- **Improving it, with a note** („it's a wall of text", „add a picture of the app"): every
  statement is still checked and what is untrue corrected; beyond that the run builds only
  what the note asks, and any other finding is reported open, with the note that has it
  done (`/design-harness:improve-readme <the finding in a few plain words>`). News of the
  product („the export is gone") is a fact to check first, on the owner's word: the run
  corrects what it and the check make untrue, reports any other finding open, and takes no
  captures before, no assessment, no reader and no score.

## Step 0 — the surface's records

1. **Resolve the settings** (`docs/engine/steps.md` → 0 → „Resolve the settings once").
2. **Read the surface's records** (below): `PRODUCT.md`, `DESIGN.md` (where there is none,
   step 4's print says that the pictures take GitHub's own greys and its blue as the accent),
   and `PRODUCT.md` → „Design-run instructions", held through the run as
   `docs/engine/steps.md` → 0 → „The surface's own rules" says; the files the instructions
   name under step 0 are read now.
3. **Improving it: read the README** itself, and the list of files it links to in the
   repository, where a section may move.

Then the run follows the files below, from step 0 of `docs/engine/steps.md` on.

## The records

A `readme` surface has two records, written by its setup (`docs/readme/setup.md`):

- **`PRODUCT.md`** (`surfaces.<s>.records.product`) — „Who reads the README" (the reader
  every judgement is made for, and the paragraph the 30-second reader reads as,
  `design-harness blind-read --question readme`), „What they must be able to do after
  reading" (the outcomes the README is ranked by), „What the project is, in one sentence",
  „What may be claimed" (the honesty rules: every claim the README makes is one of these, or
  a fact the code shows), „Voice", „Pictures" (the top picture's kind and the diagram, where
  there is one) and „Design-run instructions".
- **`DESIGN.md`** (`surfaces.<s>.records.design`) — the look of the README's pictures: its
  frontmatter's `colors:` (each token for GitHub's light mode, its `-dark` twin for the dark
  one) and `typography:`, which `design-harness readme-pictures` fills a picture's
  placeholders from; its body says how a diagram, a terminal picture and a screenshot look.

**The pictures' folder**, `<records folder>/<defaults.readme.pictures>/`, is no record:
it holds each picture's source and its light and dark files (a moving picture's also
its two moving files), which the README shows, committed with the README. The first run that
makes a picture makes it.

## The files a run reads

1. **This doc**, at step 0, and **`docs/engine/steps.md`**.
2. **`docs/readme/core.md`** — what every README run does.
3. **The surface's „Design-run instructions"**: a bullet outside a step heading binds the
   whole run, and a rule under a `###` heading naming a step (`### 3 — Diagnose` …) is read
   with that step, by whoever reads it. A `PRODUCT.md` without the section adds nothing.

**Read in one message.** `design-harness docs reads engine/steps readme/core` prints the
`Read` calls that load items 1 and 2 whole, all made in one message.

A README run reads no file of `docs/site/` or `docs/ui/`, save what `docs/engine/setup.md` →
„The everyday section" names where it writes another surface's section.
