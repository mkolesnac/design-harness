# The README brought back in step with the repository

A README states what is true elsewhere: commands, paths, versions, what the project does.
The code moves on and the README goes on saying the old thing, where a newcomer follows it
and fails. This procedure checks every statement of the README against the repository and
corrects what is no longer true, on the sync's branch.

**It is no README run** (`docs/readme/run.md`). It scores nothing, and keeps the README's
order, its sections, its voice and its pictures' look. What needs more than a true word in
place of an untrue one is named in the report with the command that does it. **It asks
nothing**: it merges what it corrected when it reports (`docs/engine/steps.md` → 7 → „The
merge"), and the owner corrects a line by asking, or undoes the merge.

**Where it is read.** By a sync (`docs/engine/sync.md`), after the sites it covers, in the
same worktree, for each `readme` surface `<r>` it covers. Every value is read from
`design-harness config show --surface <r>`; „the README" and „the pictures' folder" are
`docs/readme/core.md`'s. What `docs/engine/steps.md` → „Who does what" says of agents holds
here, and so does its 0 → „The surface's own rules": the README's „Design-run instructions"
bind the whole sync, a rule under `### 5 — Build` at Step 3, under `### 6 — Verify` at Step
4, under `### 7 — Report` in the report; a rule under any other step binds no step here.

## Step 0 — Is there anything to do

`design-harness sync-check --surface <r> --json`, the README's row. Its `branch` is the
project's default branch and `commit` that branch's commit, as `docs/site/sync.md` → „Step 0
— Is there anything to do, and where" says of a site's. By its `status`:

- **`in-step`** — one line: nothing in the repository changed since `last.date`. The
  README's part ends.
- **`no-readme`** — one line: the default branch holds no README, and
  `/design-harness:create-readme` writes one. The part ends.
- **`waiting`** — with `commits` 0, the branch `waiting` is merged as `docs/site/sync.md` →
  „Step 0 — Is there anything to do, and where" → „`waiting`" says, with one line on it; the part ends (under `auto` the branch is left for the owner, as that item says, and the part goes on as below, its report naming that branch as left, not replaced). Otherwise go on: this sync starts
  from the default branch again, and the report says that its branch replaces that one.
- **`never`**, **`changed`** — go on.

Where the owner typed news of the product, `in-step` and `waiting` go on too.

**The worktree** is the one a site's part of this sync entered. Where none did, it is
entered now, saving begun before it where no part has begun it, as that Step 0 says, named `sync-<r>`, at the row's
`commit`. „The commit checked" is the one the sync's worktree started at.

## Step 1 — What is no longer true

One background agent reads the README whole, the files it links to, and the code, and
captures nothing. It runs no command the README prints. It is given the commit checked,
`last.sha` where there is one, the README's `PRODUCT.md`, the owner's news, and, where this
sync read a site's app, that site's facts as they will stand (`facts-<s>.md` where
`docs/site/sync.md` → „Step 5 — The words" wrote it, else the product facts as they are),
which say what the product does; otherwise the code does, with the
project's product facts beside it where it has them. It returns, apart from the rows, each
command or feature the README states, or a row brings into it, that the facts check marks
as not released yet: the mark is no row and changes nothing; and one row for each statement
that does not hold:

- **the facts and the links**, as `docs/readme/core.md` → 2b → „The facts check" and „The
  links" list them, with each `missing-file` and `anchor` finding of `design-harness
  doc-rules <the README>`;
- **the steps a newcomer follows**, in order: a step the code now needs and the README
  lacks (a package to install, a variable to set, a service to start), read from the
  package files, the scripts and an example settings file;
- **what the project is said to do**: each feature, limit, price and name, by the code,
  save one nobody can reach yet (a switch that is off by default, a placeholder in its
  place) that „What may be claimed" names, which holds (`docs/readme/core.md` → 2b → „The
  facts check");
- **what its pictures show**: a diagram's boxes, a terminal picture's command and output, a
  screenshot's labels, read from the source in the pictures' folder where there is one;
- **what a list of features, commands or options lacks**, only where the README keeps such a
  list, and only what came since `last.sha` and a user of the project can reach once it is published. With no
  `last`, what the list lacks is named in the report and not added: whether it was left out
  on purpose cannot be told. Where the row is `waiting`, `last.sha` is what the unmerged update
  checked, so the agent also gets that update's own change of the README (`git diff <last.sha>
  <waiting> -- <the README>`): each item it added to a list is a row again, judged by the code
  at the commit checked. Where the row's `lost` is true (the last update's branch is gone,
  merged or thrown away: git cannot say which), what came since `last.sha` is added as ever,
  and what the list lacks from before it is named in the report and not added.

Each row: the statement verbatim with its line; what is true now, with the file and line it
rests on; and **untrue**, **missing** or **unchecked** (what it would take to know). A
statement the owner's news makes untrue rests on their word as `docs/site/sync.md` → „Step 1 —
What changed in the app" → „What the owner typed" says, and the second reader (below) is not
asked about a row that does.

**Before a feature is called gone or new**, a second reader answers as `docs/site/sync.md` →
„Step 3 — A second reader, before anything is called gone" has it, the README left out of
what it searches as the site is; in a project with no `ui` surface it is asked all the same,
starting from the project root; a row that reader has settled for the site in this sync is
not asked again. Unclear, or an answer that differs from the row, changes nothing and goes
to the report.

**Never reworded**: a customer's or a contributor's words, a licence, a changelog or another
dated text. What a change makes untrue there goes to the report.

With no row but unchecked ones, go to Step 5.

## Step 2 — What each row does to the README

Decided and printed before anything is written:

| The row | What the sync does |
|---|---|
| **An untrue fact** — a command, a path, a version, a link, a name, a number | The true one in its place, everywhere the README states it. |
| **A step a newcomer now needs** | One step, or one line of a code block, where it is taken, in the form of the steps beside it. |
| **A feature that is gone** | Its sentence, item or table row out. A section about nothing else goes, with its line in a table of contents and the links to it. |
| **A feature that works differently** | The smallest true sentence in place of the old one. |
| **A new feature, command or option** a list lacks | One item, in the list's own form, where „What may be claimed" (`PRODUCT.md`) allows it; otherwise the report. |
| **A word in a picture drawn from a source in the pictures' folder, or in a Mermaid chart** | Corrected in the source, and the picture's files made again from it (`docs/readme/core.md` → 5 → „The pictures"). |
| **Any other picture that shows what is gone or changed** | Left, and named in the report with `/design-harness:improve <r> the picture of <what> shows <what is no longer true>: redraw it`. |
| **What would take a new section or another order** | Left, and named in the report with `/design-harness:improve <r> <the request>`. |

## Step 3 — Build

One implementer is given the rows with their decisions, the README's `PRODUCT.md` and its
„Design-run instructions", and writes the changes in the README's „Voice", each line for
the reader it names and nothing beyond the rows. It commits them as one commit of their own
on the branch.

## Step 4 — Check

- **One fresh agent**, given the README as it now is, the lines that changed, each that rests
  on the owner's word marked so, and the repository, names every changed line the code
  contradicts (a marked line is not held to the code: the owner's word is what is true), every command or path in one
  that is not there, and every line left standing that a cut made wrong („both packages",
  „the third step", „as above").
- **`design-harness doc-rules <the README>`** reports nothing it did not report before.

A miss goes back to the implementer with the concrete fix, at most twice; what is left is
reported open.

## Step 5 — Record and report

`design-harness sync-check --record --surface <r> --sha <the commit checked>`, with
`--branch <the worktree's branch>` where the README changed.

**Its part of the sync's report** (`docs/engine/sync.md` → „The end"), in plain words: what
was corrected, each with the old words, the new ones and what changed in the code; what was
taken out or added; then what needs the owner: first each command or feature marked as not
released yet, with what to publish before the README is pushed;
then each picture and each
larger change left, with its command, what a list lacks and was not added, and each statement left unchecked,
with why. Where nothing changed, one line says that the README holds, or, where a
picture or a larger change is left, that nothing was corrected; what needs the owner follows
all the same, also where the sync ends by „Nothing to change" (`docs/site/sync.md` → „Step 8 —
Record, report, and what comes next").
