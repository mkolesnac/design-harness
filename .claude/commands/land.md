---
description: Bring this worktree's branch onto main — rebase, the tests, the trial and the dry runs on the combined text, a fast-forward — and remove the worktree
argument-hint: "[commit message for uncommitted work]"
---

# Land this worktree

Sessions that work in parallel each work in a git worktree of their own, so one session's
edits never reach another's dry-run walkers (`plugins/design-harness/docs/maintaining.md` →
„Parallel sessions"). In a worktree `/commit` commits without trying or walking; the trial
and the dry runs are run here, on the text that reaches `main`: this branch's change on top of everything
landed before it. `main` is claimed only for the last rebase and the merge (step 5), so
other sessions walk at the same time. This command never pushes.

**This command is terminal**: it ends with the branch on `main` and the worktree removed.
Do not run it while follow-up work on this branch is still open.

## Step 0 — Where this is

```
git rev-parse --git-dir --git-common-dir --abbrev-ref HEAD
```

Where the first two are the same, this session is in the main tree, not a worktree: stop
and say so — there is nothing to land; `/commit` commits here. Otherwise note the branch, the
worktree's root (`git rev-parse --show-toplevel`) and the main tree (the first `worktree`
line of `git worktree list --porcelain`). The leak check is
`"$(git rev-parse --git-common-dir)/hooks/pre-push"`, the hook the main tree keeps: resolve
it once and call it by its absolute path.

A session isolated in a worktree runs git as plain, separate commands: a chain, a heredoc
or a command substitution around a git command is refused. A commit message is written to a
file in the scratchpad with the Write tool and given to `git commit -F`.

If `plugins/design-harness/node_modules` is missing, run `npm ci` in
`plugins/design-harness/`.

## Step 1 — Commit what is uncommitted

If `git status --porcelain` lists anything, run `/commit` (Skill tool) with `$ARGUMENTS` as
its message, if given; the owner never has to run it first. In a worktree it commits without
the trial or the dry runs. Where it asks the owner something (work to split, a red test), its
question is answered before landing goes on.

Then `git status --porcelain` again. If it still lists anything (a file `/commit` left out,
a commit the owner declined), stop and name the files: a rebase refuses a tree with
uncommitted changes, and landing without them would leave them behind in a worktree about to
be removed. Ask whether to commit them; nothing is discarded unless the owner says so.

## Step 2 — Rebase onto main

Steps 2 to 4 take no claim on `main`: other sessions may be rebasing, testing and walking
at the same time, each on its own worktree. A landing that reaches `main` meanwhile costs
this one only the sets its change touched: the ledger records each set against the text it
passed on, and step 5's rebase walks again only what that landing changed. `main` is
claimed in step 5, for the last rebase and the merge.

```
git rebase main
```

`main` is the local branch every worktree shares, so it holds whatever another session
landed. A conflict is almost always another session's edit to a file this branch also
changed: read both sides before choosing, never take one side wholesale, and where the
right merge is not clear, stop and ask. Resolve every other file first; then, if
`plugins/design-harness/tests/dry-runs/passed.json` is in conflict:

```
node plugins/design-harness/tests/dry-runs/ledger.mjs reconcile
```

It keeps, for each set, the side that passed on the set's text as it is now. Stage what was
resolved and `git rebase --continue`.

## Step 3 — The tests and the leak check

```
cd plugins/design-harness && npm test
```

Every test passes, as in `/commit` step 2: a failure is fixed here, on the combined text,
before anything lands. Then run the leak check (step 0); a hit is fixed and committed here.

## Step 4 — The trial and the dry runs, on the combined text

First, the rules check: `/commit` step 4 → „The dry runs" item 1, given `git diff
main...HEAD`, its fixes committed. Its fixes change the text, so it runs before the trial,
and the trial tries the text it settled; where the trial's rework changes the text, it
runs again before the walks. Then the trial. Read the branch's diff (`git diff main...HEAD`) as `/commit` step 4 →
„The trial" says. Where the diff is a change to what a run draws, try it as that step
says, with `--base main`, from this worktree's plugin root
(`<worktree root>/plugins/design-harness`), never the main tree's. The owner judges the
arms blind before anything is walked. A change that fails is reworked here, in a new commit,
and tried again, unless the owner lands it as the better text, as that step's item 5 allows.
Where the diff needs no trial, say why in the report.

Then the dry runs:

```
node plugins/design-harness/tests/dry-runs/ledger.mjs status
```

It names each set, or the runs of a set, whose reading or cited passages moved since it
last passed, whether this branch changed it or the rebase brought it in. Where the branch's diff (`git diff
main...HEAD`) changes what `docs/settings.md` says a setting, a record's absence or a default
means, add the sets of 1–4 and 6 whose runs have it so. If there is nothing to walk and no trial
ran, go to step 5. If there is nothing to walk but a trial ran, record its verdict as the
commit below says, then go to step 5.

Name the sets, then walk them in the order `maintaining.md` → „A change passes the dry run
before it is committed" gives — the rules the change touches checked first by one agent (done
above, before the trial), then the first set alone until it passes, then the others in parallel — one
fresh walker per set, each given this worktree's plugin root
(`<worktree root>/plugins/design-harness`, never the main tree's) and the parts `ledger.mjs reading <set>
--base main` prints, as `/commit` step 4 → „The dry runs" item 2 says. The
walker is a `general-purpose` agent told to read first the `brief.md` that `ledger.mjs
reading` writes from this worktree (the body of `plugins/design-harness/agents/dry-run-walker.md`,
then the walk), as `/commit` step 4 → „The dry runs" item 2 says, never the installed plugin's agent. Where
`status` names runs of a set, the walker walks those alone (`reading <set> … --runs <ids>`).
Each set that reports every run passing is recorded with the stamp `status` gave before its
walk and the walker's report, its block marked `cited` included:

```
node plugins/design-harness/tests/dry-runs/ledger.mjs pass <set> <stamp> --cites <report>
```

Every walker's report, failing or passing, is logged as it comes in, as `/commit` step 4 →
„The dry runs" says (`ledger.mjs walked <set> --tokens <n> --tools <n> --ms <n> [--runs
<ids>] --result pass|fail`).

A failure is fixed in the procedure here. The fix is checked and the sets are walked again
in the order `/commit` step 4 → „The dry runs" items 2 and 3 give — one agent checks the
fix for contradictions, one failing set walks alone until it passes, then the others
`status` names — until none is left. The agent is given the branch's diff
with the fixes in it (`git diff --merge-base main`), which `git diff main...HEAD` leaves
out until they are committed; each walker its set's parts, made anew after the fix. Only a
failure is fixed here, with the contradictions no run met where a run of the round failed;
those of a round where every run passed, and every note, are follow-ups, judged before the
report (step 7), but for what is found before a parallel round, or in one where a run failed,
which `/commit` step 4 → „The dry runs" items 1 to 3 judge and offer once, before the next one starts. Skip the walk only when the owner says so.

Then commit what the walk changed, after `/commit`'s steps 2, 3 and 5 (the tests, the leak check, the docs for people):

- **No fix, only the ledger or the trial's verdict:** stage `passed.json`, if the walk
  changed it, and amend the branch's last commit
  (`git commit --amend -F <file in the scratchpad>`). Its message gets a closing paragraph
  that carries the trial's line (`reveal`), and names the sets walked with their results.
- **Fixes:** stage them with `passed.json` as one commit whose message says what the walk
  found and fixed, carries the trial's line (`reveal`), and names the sets walked with their
  results. A fix that alters what a run draws goes back to the trial first.
- **Skipped on the owner's word:** nothing is recorded; the last commit's message says which
  sets were not walked, or which trial was not made.

Run the leak check once more: it reads the new message.

## Step 5 — Onto main

Now claim `main` for this landing: from here to the merge, no other landing may move it.

```
node plugins/design-harness/tests/dry-runs/ledger.mjs claim
```

Where it names another session's landing (exit 3), say so and wait for it with one
background command, then go on: `until node plugins/design-harness/tests/dry-runs/ledger.mjs
claim; do sleep 30; done`. A session that is open but has stopped landing keeps its claim:
ask it (`SendMessage`), or the owner. The claim is released in step 6, and at every stop
that leaves this landing for later.

If `main` moved since step 2 (`git merge-base --is-ancestor main HEAD` fails), bring it in
while the claim is held: rebase as step 2 says, run step 3, then step 4's dry runs.
`status` names only the sets the new landings touched, and only those are walked and
recorded, and the result committed, as step 4 says. The trial is not made again unless a
conflict's resolution changed what this branch's change draws. Then check again: with the
claim held, `main` moves only by a commit made outside any landing.

`main` is checked out in the main tree, and a session isolated in a worktree may not run git
there. So leave the worktree first, keeping it: `ExitWorktree` with `keep`, which takes the
session back to the main tree. Then, in the main tree:

```
git merge --ff-only <branch>
```

- **Refused because `main` moved** in the moment between the check and the merge: enter the
  worktree again (`EnterWorktree` with its path) and bring it in as above, under the claim
  this session still holds.
- **Refused because the main tree holds uncommitted changes to files this branch changed:**
  stop and name the files. They are another session's work, and are never stashed, reset or
  overwritten here; the worktree stays for the owner to land once they are committed.

Uncommitted changes in the main tree to other files stay as they were.

Where the session cannot leave the worktree (it was started inside it, with
`claude --worktree`, or is a copy (`/fork`) of the session that made it, and `ExitWorktree`
does nothing), stop here and give the owner the lines to run from the main tree: the merge
above, then step 6's two commands. Where `git worktree list --porcelain` shows the worktree
`locked`, both of those are refused while the lock stands. Its reason names the session that
holds it, so tell the owner which session to close first, and give `git worktree unlock
<worktree root>` before the two for a lock that outlives it. The merge needs no wait. Never
force the removal (`remove -f -f`): the session may still be working there.

## Step 6 — Remove the worktree

From the main tree:

```
git worktree remove <worktree root>
git branch -d <branch>
```

`git branch -d` refuses a branch that is not on `main`: that is a stop, never a reason for
`-D`.

Then give `main` back: `node plugins/design-harness/tests/dry-runs/ledger.mjs release`.

## Step 7 — Report

A few lines: the commits landed (hashes and subjects), any conflict and how it was
resolved, the tests' result, whether the leak check ran, the trial: its line from
`reveal`, or why none was needed, the dry-run sets walked (and which
were brought in by the rebase) with their results, or skipped, whether the worktree was
removed. `main` is not pushed. Where the owner may go on with another change in this
session, the report's last line suggests typing `/compact` first: every turn after a
landing otherwise carries the landed change's whole context.

Then the follow-ups: the walk's notes, the contradictions it left (step 4) and anything else
this session would propose doing
next, judged first by `/commit`'s step 7 (one fresh agent, its bar) — the kept ones offered
to do now, on `main`, in a new worktree, or in the next planned change's where that step says
so, and the dropped ones one line each with the
reason.
