---
description: Bring this branch onto main through a pull request — rebase onto GitHub's main, the tests, the trial and the dry runs on the combined text, push, open the pull request — and, once it has merged, remove the branch and its worktree
argument-hint: "[--into <branch>] [commit message for uncommitted work]"
---

# Land this branch

Every change reaches `main` through a pull request on GitHub, from a cloud session or a
maintainer's own clone alike (`CLAUDE.md` → „Changing the procedure"). This command makes
a branch ready to merge: it rebases it onto GitHub's `main` (`origin/main`), runs the
tests, the trial and the dry runs on the combined text, pushes the branch and opens its
pull request, and turns on auto-merge: GitHub rebases it onto `main` once the tests check
passes, with nobody clicking merge. Sessions that work in parallel on one machine each
work in a git worktree of their own, so one session's edits never reach another's
dry-run walkers (`plugins/design-harness/docs/maintaining.md` → „Parallel sessions"). In a
worktree `/commit` commits without trying or walking; the trial and the dry runs are run
here, on the text that reaches `main`: this branch's change on top of everything merged
before it.

Below, `<main>` is `origin/main`, fetched fresh (`git fetch origin main`) before each step
that reads it. **With `--into <branch>`** (`/implement`, landing a lane into its own branch),
`<main>` is that local branch instead: nothing is fetched or pushed, and no pull request is
opened; the lane is fast-forwarded into `<branch>` in the tree that has it checked out
(step 5) and its worktree removed (step 6).

Run on a branch whose pull request has merged, it goes straight to step 6 and removes the
branch and its worktree. Do not run it while follow-up work on this branch is still open.

## Step 0 — Where this is

```
git rev-parse --git-dir --git-common-dir --abbrev-ref HEAD
```

Where the branch is `main` itself, stop and say so: work is landed from a branch of its
own (`git switch -c <branch>` keeps the uncommitted work), and `main` only ever moves by a
merged pull request. Where the first two are the same, this session is in the main tree,
on its branch (where a cloud session usually is); otherwise it is in a worktree: note the
worktree's root (`git rev-parse --show-toplevel`) and the main tree (the first `worktree`
line of `git worktree list --porcelain`). Below, `<tree root>` is the worktree's root in a
worktree and the repository's root (`git rev-parse --show-toplevel`) in the main tree.

Without `--into`, then `git fetch origin main` and `git cherry origin/main HEAD`. Where it lists commits and
every line starts with `-`, GitHub's `main` already holds every commit of this branch (a
rebase merge gives them new hashes, so `git cherry` compares the changes): the pull request
has merged. Go to step 6.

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

Other sessions, on this machine or another, may be rebasing, testing and walking at the
same time. A pull request that merges meanwhile costs this one only the sets its change
touched: the ledger records each set against the text it passed on, and step 5's rebase
walks again only what that merge changed.

```
git fetch origin main
git rebase <main>
```

(With `--into`, only the rebase.)

`<main>` holds whatever another session or another maintainer merged. A conflict is almost always another session's edit to a file this branch also
changed: read both sides before choosing, never take one side wholesale, and where the
right merge is not clear, stop and ask. Resolve every other file first; then, if
`plugins/design-harness/tests/dry-runs/passed.json` is in conflict:

```
node plugins/design-harness/tests/dry-runs/ledger.mjs reconcile
```

It keeps, for each set, the side that passed on the set's text as it is now. Stage what was
resolved and `git rebase --continue`.

## Step 3 — The tests

```
cd plugins/design-harness && npm test
```

Every test passes, as in `/commit` step 2: a failure is fixed here, on the combined text,
before anything lands.

Then read the branch's whole diff (`git diff <main>...HEAD`) and its commit messages
(`git log --format=%B <main>..HEAD`) for project content, as `/commit` step 3 says: the
pull request merges itself, and no one reads it before it does. A hit is fixed here, in a
new commit, or with a reworded message where it is in one.

## Step 4 — The trial and the dry runs, on the combined text

First, the rules check: `/commit` step 4 → „The dry runs" item 1, given `git diff
<main>...HEAD`, its fixes committed. Its fixes change the text, so it runs before the trial,
and the trial tries the text it settled; where the trial's rework changes the text, it
runs again before the walks. Then the trial. Read the branch's diff (`git diff <main>...HEAD`) as `/commit` step 4 →
„The trial" says. Where the diff is a change to what a run draws, try it as that step
says, with `--base <main>`, from this branch's plugin root
(`<tree root>/plugins/design-harness`), never another tree's. The owner judges the
arms blind before anything is walked. A change that fails is reworked here, in a new commit,
and tried again, unless the owner lands it as the better text, as that step's item 5 allows.
Where the diff needs no trial, say why in the report.

Then the dry runs:

```
node plugins/design-harness/tests/dry-runs/ledger.mjs status
```

It names each set, or the runs of a set, whose reading or cited passages moved since it
last passed, whether this branch changed it or the rebase brought it in. Where the branch's diff (`git diff
<main>...HEAD`) changes what `docs/settings.md` says a setting, a record's absence or a default
means, add the sets of 1–4 and 6 whose runs have it so. If there is nothing to walk and no trial
ran, go to step 5. If there is nothing to walk but a trial ran, record its verdict as the
commit below says, then go to step 5.

Name the sets, then walk them in the order `maintaining.md` → „A change passes the dry run
before it is committed" gives — the rules the change touches checked first by one agent (done
above, before the trial), then the first set alone until it passes, then the others in parallel — one
fresh walker per set, each given this branch's plugin root
(`<tree root>/plugins/design-harness`, never another tree's) and the parts `ledger.mjs reading <set>
--base <main>` prints, as `/commit` step 4 → „The dry runs" item 2 says. The
walker is a `general-purpose` agent on Opus at medium effort (`model: opus`, `effort: medium`, as `/commit` says) told to read first the `brief.md` that `ledger.mjs
reading` writes from this tree (the body of `plugins/design-harness/agents/dry-run-walker.md`,
then the walk), as `/commit` step 4 → „The dry runs" item 2 says, never the installed plugin's agent. Where
`status` names runs of a set, the walker walks those alone (`reading <set> … --runs <ids>`).
Each set that reports every run passing is recorded with the stamp `status` gave before its
walk and the walker's report, its block marked `cited` included:

```
node plugins/design-harness/tests/dry-runs/ledger.mjs pass <set> <stamp> --cites <report>
```

Every walker's report, failing or passing, is logged as it comes in, as `/commit` step 4 →
„The dry runs" says (`ledger.mjs walked <set> --tokens <n> --tools <n> --ms <n> [--runs
<ids>] --result pass|fail`), each into a file of its own under `tests/dry-runs/walks/`,
staged with `passed.json` below.

A failure is fixed in the procedure here. The fix is checked and the sets are walked again
in the order `/commit` step 4 → „The dry runs" items 2 and 3 give — one agent checks the
fix for contradictions, one failing set walks alone until it passes, then the others
`status` names — until none is left. The agent is given the branch's diff
with the fixes in it (`git diff --merge-base <main>`), which `git diff <main>...HEAD` leaves
out until they are committed; each walker its set's parts, made anew after the fix. Only a
failure is fixed here, with the contradictions no run met where a run of the round failed;
those of a round where every run passed, and every note, are follow-ups, judged before the
report (step 7), but for what is found before a parallel round, or in one where a run failed,
which `/commit` step 4 → „The dry runs" items 1 to 3 judge and offer once, before the next one starts. Skip the walk only when the owner says so.

Then commit what the walk changed, after `/commit`'s steps 2, 3 and 5 (the tests, the read for project content, the docs for people):

- **No fix, only the ledger or the trial's verdict:** stage `passed.json`, if the walk
  changed it, and the walks' files under `tests/dry-runs/walks/`, and amend the branch's last commit
  (`git commit --amend -F <file in the scratchpad>`). Its message gets a closing paragraph
  that carries the trial's line (`reveal`), and names the sets walked with their results.
- **Fixes:** stage them with `passed.json` and the walks' files as one commit whose message says what the walk
  found and fixed, carries the trial's line (`reveal`), and names the sets walked with their
  results. A fix that alters what a run draws goes back to the trial first.
- **Skipped on the owner's word:** nothing is recorded; the last commit's message says which
  sets were not walked, or which trial was not made.

## Step 5 — Onto main

Without `--into`, `git fetch origin main` again. If `<main>` moved since step 2 (`git merge-base
--is-ancestor <main> HEAD` fails), bring it in: rebase as step 2 says, run step 3, then
step 4's dry runs. `status` names only the sets the newly merged changes touched, and only
those are walked and recorded, and the result committed, as step 4 says. The trial is not
made again unless a conflict's resolution changed what this branch's change draws.

**Without `--into`: push and open the pull request.**

```
git push --force-with-lease -u origin <branch>
```

The branch is this session's own, so a rebased branch replaces what was pushed before; a
push refused because the remote branch holds commits this one lacks is a stop, never a
reason to force further. Then open the pull request into `main`, or find the one already
open for the branch (`gh api repos/<owner>/<repo>/pulls -X GET -f head=<owner>:<branch>`, the
owner and repository read from `git remote get-url origin`); where the session's own
instructions say how pull requests are opened and what their description carries, they
hold. Its title is the change in one sentence; its description says what changed and why,
the tests' result, the trial's line from `reveal` or why none was needed, and the dry-run
sets walked with their results. Where `gh` is not signed in, give the owner the link that
opens it: `https://github.com/<owner>/<repo>/compare/main...<branch>?expand=1`.

Then turn on auto-merge, by rebase: `gh pr merge <number> --auto --rebase`, or where the
session's own instructions give another way to turn it on (a cloud session's
`gh api repos/<owner>/<repo>/pulls/<number>/ccr/auto_merge -X PUT -f merge_method=rebase`),
that way. GitHub merges the pull request itself as soon as the tests pass
(`.github/workflows/test.yml`, run on every push to it); nobody clicks merge. Where
auto-merge is refused (the repository does not allow it, or `gh` is not signed in), say so
in the report: the owner merges it with „Rebase and merge" once the tests pass.

A pull request that merged before this one is no reason to come back: GitHub rebases this
one onto it at the merge. Two pull requests that changed the same lines conflict, and the
second one then stops. Two that walked the same set conflict too, on its entry in
`passed.json`, so neither lands that set as passed on a combined text no walk read. GitHub
cannot merge such a pull request, and `.github/workflows/conflicts.yml` comments on it, naming `/land`. `/land` run again
on the branch rebases it (step 2), resolves the conflict, runs the tests, walks only what
the merge before it changed, and pushes; auto-merge then finishes it. The owner is asked
only where two changes truly disagree (step 2: where the right merge is not clear). After
the merge, `/land` on this branch
goes from step 0 to step 6.

**With `--into <branch>`: fast-forward it.** `<branch>` is checked out in the main tree,
and a session isolated in a worktree may not run git there. So leave the worktree first,
keeping it: `ExitWorktree` with `keep`, which takes the session back to the main tree.
Then, in the main tree:

```
git merge --ff-only <lane branch>
```

- **Refused because `<branch>` moved** in the moment between the check and the merge:
  enter the worktree again (`EnterWorktree` with its path) and bring it in as above.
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
<worktree root>` before the two for a lock that outlives it. Never force the removal
(`remove -f -f`): the session may still be working there.

## Step 6 — Remove the branch and its worktree

Only once the branch is on `main` (its pull request merged, step 0) or in `<branch>` (with
`--into`). In a worktree, leave it first, keeping it (`ExitWorktree` with `keep`). From the
main tree:

```
git worktree remove <worktree root>
git branch -D <branch>
```

`git worktree remove` is skipped where the branch was not in a worktree. With `--into`,
`git branch -d` in place of `-D`: it refuses a lane not in `<branch>`, and that is a stop.
After a rebase merge the local branch's commits are not `main`'s own, so `-d` would refuse
it; `-D` is safe only because step 0's `git cherry` found every change on `main`. A cloud
session's branch is the one its instructions name: it is left in place, not removed.

Then bring the local `main` up to GitHub's, where it is not checked out anywhere with
uncommitted changes: `git fetch origin main:main` where no tree has `main` checked out,
else `git merge --ff-only origin/main` in that tree.

## Step 7 — Report

A few lines: the pull request's link (or, with `--into`, the commits landed, hashes and
subjects), any conflict and how it was resolved, the tests' result, the trial: its line from
`reveal`, or why none was needed, the dry-run sets walked (and which
were brought in by the rebase) with their results, or skipped, and what the owner does
next: nothing where auto-merge is on (it merges once the tests pass), else merge the pull
request once they do. After step 6, whether the branch and worktree were removed. Where the owner may go on with another change in this
session, the report's last line suggests typing `/compact` first: every turn after a
landing otherwise carries the landed change's whole context.

Then the follow-ups: the walk's notes, the contradictions it left (step 4) and anything else
this session would propose doing
next, judged first by `/commit`'s step 7 (one fresh agent, its bar) — the kept ones offered
to do now, on a new branch, in a new worktree, or in the next planned change's where that step says
so, and the dropped ones one line each with the
reason.
