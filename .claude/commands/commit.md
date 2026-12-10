---
description: Run the repository's checks — the tests, the leak check, the dry runs a procedure change needs — then commit
argument-hint: "[commit message]"
---

# Commit

Commit the work of this session on the branch that is checked out, after the checks
`CLAUDE.md` and `plugins/design-harness/docs/maintaining.md` ask of every commit. This
command never pushes: the pre-push hook guards the push. `$ARGUMENTS`, if present, is
the commit message.

In a git worktree (`git rev-parse --git-dir` differs from `git rev-parse --git-common-dir`)
this commits on the worktree's branch, and the dry runs of step 4 wait for `/land`, which
walks them once on the text that reaches `main`. The leak check is the main tree's hook,
`"$(git rev-parse --git-common-dir)/hooks/pre-push"`, in the main tree and in a worktree
alike; below it is called `<hook>`. In a worktree, resolve it once and call it by its
absolute path, and run git as plain, separate commands: an isolated session refuses a chain,
a heredoc or a command substitution around a git command.

## Step 1 — What is being committed

Run `git status --porcelain` and list the changes grouped by area (a tool, the procedure's
docs, a skill, the fixture, the repository's own files).

Other sessions work in this tree too. A change this session did not make is not committed
with it: say which files look like another session's and leave them out. If this session's
changes span unrelated pieces of work, say so and ask whether to commit them together or
split them.

Stage this session's files by name, never with `git add -A`.

## Step 2 — The tests

```
cd plugins/design-harness && npm test
```

Every test passes. A failure in a file this session did not touch is still a failure: run
the file again once — a failure that does not repeat is named in the report as flaky, with
the test's name; one that repeats is fixed, or named as another session's
(`git status --porcelain <path>`, `git log -3 -- <path>`) and the owner asked before
committing past it. Never commit past a red test because it "looks unrelated".

## Step 3 — The leak check

The repository is public. With the files staged, run the maintainer's leak check:

```
"$(git rev-parse --git-common-dir)/hooks/pre-push"
```

It runs `tests/no-project-content.test.mjs` with the word list it names, over every tracked
file (staged files included) and every commit message. A hit is removed from the file and
the check run again. If the hook is not there (a clone without it), say in the report that
the leak check did not run.

The word list cannot know words that are generic in English but are a served project's
subject. Read the staged diff (`git diff --cached`) for them: an example, a fixture, a
comment or a test that describes a real project's domain instead of the fixture's invented
product (`tests/fixtures/profile/`, Wordbill). Rewrite any in the fixture's terms.

## Step 4 — A procedure change has walked its dry runs

**In a worktree, nothing is walked here.** Run `ledger.mjs status` (below) and name, in the
report, the sets `/land` will walk; the commit's message says the dry runs are walked at
landing, and `passed.json` is not changed. Then go on to the paragraph on tools at the end of
this step.

In the main tree, this is where the dry runs are walked: never after each edit, only here
(`plugins/design-harness/docs/maintaining.md` → „A change passes the dry run before it is
committed"). With the files staged, run

```
node plugins/design-harness/tests/dry-runs/ledger.mjs status
```

It names each set to walk, the files changed since it last passed, and its stamp; a set
marked `passed` is not walked. Where it says a set's file is not staged, the walker would
read text the commit does not hold: stage it or leave the change out before walking. Where
the staged diff changes what `docs/settings.md` says a setting, a record's absence or a
default means, add the sets of 2–4 whose runs have it so.

Name the sets, then walk them in that section's order. **Only a failure is fixed in this
commit, and only a failure walks a set again.** A failure names the run, the step and
what a run following the text would do wrong there: stop, guess, contradict a passage,
or do something the scenario's criteria rule out. Every other finding is a note, however
good — wording, a clearer reference, a passage that could say more. A note is never
fixed in the commit whose walk found it, and never sends a set back to be walked: it is
listed in the report as a follow-up, and taken later, with others, only when the owner
asks or a real run stumbles on it. A commit that takes such follow-ups is walked like any
other, and the notes its own walk finds wait in turn.

1. Find every passage that states a rule the change touches and edit them together, then
   have one fresh `general-purpose` agent, given the staged diff and only those files,
   say whether any passage contradicts another or still names what the change removed.
   Fix and stage the contradictions and stale names it finds; what else it suggests is a
   note.
2. Walk the first set alone — the one the change is for, else the one `status` names with
   the most changed files — with one fresh `design-harness:dry-run-walker` agent, given
   the plugin root and the staged diff. Its prompt asks for pass or fail per criterion,
   each failure with the passage at fault and a fix, and asks for nothing else: no list of
   improvements. Fix and stage each failure, and walk the set again with a fresh walker
   until it passes.
3. Walk every other set `status` names, one fresh walker each, in parallel, with the same
   prompt. A failure is fixed and staged, then `status` again — it names the failing set
   and any passed set whose reading the fix touched — and those are walked by fresh
   walkers until none is left.

Each set that reports every run passing is recorded with the stamp `status` gave before its
walk:

```
node plugins/design-harness/tests/dry-runs/ledger.mjs pass <set> <stamp>
```

Stage `plugins/design-harness/tests/dry-runs/passed.json` with the commit. Skip the walk
only when the owner says so; the ledger then records nothing, and the message says which
sets were not walked.

A new or changed tool under `plugins/design-harness/tools/` has been run against
`tests/fixtures/site/` in this session (`CLAUDE.md` → „Tests per tool"); if it has not, run
it now.

## Step 5 — The docs for people

The docs written for people rather than for runs are listed in
`plugins/design-harness/tests/reader-docs.test.mjs` (`CLAUDE.md` → „Writing docs for
people"). Step 2's tests already checked their mechanical rules; this step checks what a
test cannot.

1. **The guide follows the procedure.** Where the staged diff changes the procedure (the
   docs under `plugins/design-harness/docs/engine/`, `docs/site/`, `docs/ui/`,
   `docs/settings.md`, or the skills), read `plugins/design-harness/docs/how-it-works.md`
   against it. Wherever the guide now says something untrue (a stage, a stop, a route, a
   record, a command, what the machine needs), change it and stage the change with this
   commit. Say in the report whether the guide needed a change.
2. **Diagrams are looked at.** Where a staged reader-facing doc holds a changed Mermaid
   diagram, render it:

   ```
   node plugins/design-harness/tests/render-mermaid.mjs <the doc>
   ```

   Every diagram must render, and each picture it saves (light and dark theme) is looked
   at against „Writing docs for people". A fix is made, staged and rendered again.
3. **A new or rewritten reader-facing doc gets a fresh reader.** Where the commit adds
   such a doc, or rewrites a whole section of one, one fresh `general-purpose` agent reads
   only that doc, with no access to the repository. It answers the questions a newcomer
   would ask of it and names every term it met unexplained, everything it had to guess,
   and every place it got lost. Each finding is fixed in the doc and staged.

## Step 6 — Commit

The message, unless `$ARGUMENTS` gives one, follows this repository's history
(`git log -5 --format=%B`):

- a subject that is one sentence saying what changed, in the plugin's terms — a tool's
  change may open with the tool's name and a colon;
- for anything beyond a small fix, a body of short paragraphs: why the change was needed
  (what went wrong, what a run found), what changed, and the dry-run sets walked with their
  results;
- no `Co-Authored-By` or other trailer.

Pass the message through a file (`git commit -F <file in the scratchpad>`) so its quotes
and line breaks survive.

Then run `<hook>` again: it now reads the new message. A hit is fixed with
`git commit --amend` — the commit is not pushed yet.

## Step 7 — Report

A few lines: the commit (hash and subject), what was left out as another session's, the
tests' result (and any flaky test, by name), whether the leak check ran, the dry-run
sets walked or skipped, the notes left as follow-ups (one line each) (in a worktree: the sets `/land` will walk), and step 5's outcome: whether the guide needed a change, the
diagrams rendered, and the fresh reader's findings.
