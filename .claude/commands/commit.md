---
description: Run the repository's checks — the tests, the leak check, the dry runs a procedure change needs — then commit
argument-hint: "[commit message]"
---

# Commit

Commit the work of this session on the branch that is checked out, after the checks
`CLAUDE.md` and `plugins/design-harness/docs/maintaining.md` ask of every commit. This
command never pushes: `.git/hooks/pre-push` guards the push. `$ARGUMENTS`, if present, is
the commit message.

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
.git/hooks/pre-push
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

If the staged diff touches any path in the table under „A change passes the dry run" in
`plugins/design-harness/docs/maintaining.md`, the sets that table names for it must have been
walked in this session, after the last edit to those paths, each passing. If they have not,
stop: name the sets and offer to walk them now as that section says (one fresh
`design-harness:dry-run-walker` agent per set, in parallel). Commit without them only when
the owner says so, and then the message says which sets were not walked.

A new or changed tool under `plugins/design-harness/tools/` has been run against
`tests/fixtures/site/` in this session (`CLAUDE.md` → „Tests per tool"); if it has not, run
it now.

## Step 5 — Commit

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

Then run `.git/hooks/pre-push` again: it now reads the new message. A hit is fixed with
`git commit --amend` — the commit is not pushed yet.

## Step 6 — Report

A few lines: the commit (hash and subject), what was left out as another session's, the
tests' result (and any flaky test, by name), whether the leak check ran, and the dry-run
sets walked or skipped.
