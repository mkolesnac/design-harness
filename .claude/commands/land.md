---
description: Bring this branch onto main through a pull request — rebase onto GitHub's main, the tests, any showcase and the rules check on the combined text, push, open the pull request — and, once it has merged, remove the branch and its worktree
argument-hint: "[--into <branch>] [commit message for uncommitted work]"
---

# Land this branch

Every change reaches `main` through a pull request on GitHub, from a cloud session or a
maintainer's own clone alike (`CLAUDE.md` → „Changing the procedure"). This command makes
a branch ready to merge: it rebases it onto GitHub's `main` (`origin/main`), runs the
tests, the showcase a new design ability needs and the rules check on the combined text, pushes the branch and opens its
pull request, and turns on auto-merge: GitHub rebases it onto `main` once the tests check
passes, with nobody clicking merge. Sessions that work in parallel on one machine each
work in a git worktree of their own, so one session's edits never reach another's tests
(`plugins/design-harness/docs/maintaining.md` → „Parallel sessions"). In a worktree
`/commit` commits without the rules check or the showcase; they are made here, on the text
that reaches `main`: this branch's change on top of everything merged before it. No
landing walks the dry runs: a scheduled session walks them on `main` once a week
(`.claude/commands/walk.md`).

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
the rules check or the showcase. Where it asks the owner something (work to split, a red test), its
question is answered before landing goes on.

Then `git status --porcelain` again. If it still lists anything (a file `/commit` left out,
a commit the owner declined), stop and name the files: a rebase refuses a tree with
uncommitted changes, and landing without them would leave them behind in a worktree about to
be removed. Ask whether to commit them; nothing is discarded unless the owner says so.

## Step 2 — Rebase onto main

Other sessions, on this machine or another, may be rebasing and testing at the same time.
A pull request that merges meanwhile costs this one a rebase and the tests again (step 5).

```
git fetch origin main
git rebase <main>
```

(With `--into`, only the rebase.)

`<main>` holds whatever another session or another maintainer merged. A conflict is almost always another session's edit to a file this branch also
changed: read both sides before choosing, never take one side wholesale, and where the
right merge is not clear, stop and ask. In `plugins/design-harness/tests/homepage-lock.json` the one side
to take is `<main>`'s, never the two merged by hand: the owner has not judged the two changes
together, and step 4 asks them. Resolve every other file first; then, if
`plugins/design-harness/tests/dry-runs/passed.json` is in conflict:

```
node plugins/design-harness/tests/dry-runs/ledger.mjs reconcile
```

It keeps, for each set, the side that passed on the set's text as it is now; only the
week's walk changes the ledger, so this is a walk's branch meeting another's. Stage what
was resolved and `git rebase --continue`.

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

## Step 4 — The showcase and the rules check, on the combined text

First, the showcase. Read the branch's diff (`git diff <main>...HEAD`) as `/commit` step 4 → „The
showcase" says. Where it gives a run something new to design, make the example as that step says,
from this branch's plugin root (`<tree root>/plugins/design-harness`), never another tree's. It is
already made where a commit message of the branch carries its `Showcase:` line (or a trial's line,
or says that the owner did without) and the text it speaks of has not changed since, by a later
commit or by a conflict resolved in step 2. What the owner says is wrong is mended here, in a new
commit, and a change they drop is reverted here, as that step's item 4 says; where nothing else is
left on the branch, stop and report it: there is nothing to land. Where the diff needs none, say
why in the report.

Then the rules check, and beside it, where the diff changes a design rule, the design-rule test:
`/commit` step 4 → „The rules check", „The design-rule test", given `git diff <main>...HEAD`, their
fixes committed. Where a fix would change the example, it is made and shown again.

Then the homepages' lock, on the text as it now stands: `/commit` step 4 → „The homepages' lock". Until
the owner has answered, step 3's `tests/homepage-lock.test.mjs` may be red, and step 5 waits, with
`--into` too.

The dry runs are not walked: the week's walk on `main` walks what this change moved
(`.claude/commands/walk.md`). A branch that `/walk` made already holds its walk.

Then commit what this step changed, after `/commit`'s steps 2, 3 and 5 (the tests, the read for project content, the docs for people):

- **No fix, only the showcase's line:** amend the branch's last commit
  (`git commit --amend -F <file in the scratchpad>`). Its message gets the line as a closing
  paragraph.
- **Fixes, or a renewed lock:** stage them as one commit whose message says what the owner or the rules check
  found and how it was fixed, and carries the showcase's and the lock's line where there was one.

## Step 5 — Onto main

Without `--into`, `git fetch origin main` again. If `<main>` moved since step 2 (`git merge-base
--is-ancestor <main> HEAD` fails), bring it in: rebase as step 2 says and run step 3, and step 4's question where the lock's test is red. The
showcase is not made again unless a conflict's resolution changed the text it was made by.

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
the tests' result, and the showcase's line or why none was needed (a branch
`/walk` made: the description its step 6 gives). Where `gh` is not signed in, give the owner the link that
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
second one then stops. GitHub cannot merge such a pull request, and
`.github/workflows/conflicts.yml` comments on it, naming `/land`. `/land` run again on the
branch rebases it (step 2), resolves the conflict, runs the tests, and pushes; auto-merge
then finishes it. The owner is asked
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
subjects), any conflict and how it was resolved, the tests' result, the showcase: its line,
or why none was needed, what the owner's next real run is to show, where the change bears on how
whole sites come out, and what the owner does
next: nothing where auto-merge is on (it merges once the tests pass), else merge the pull
request once they do. After step 6, whether the branch and worktree were removed. Where the owner may go on with another change in this
session, the report's last line suggests typing `/compact` first: every turn after a
landing otherwise carries the landed change's whole context.

Where this landing opened the pull request and its branch renewed the homepages' lock (`git diff --name-only <main>...HEAD`, taken before the
merge, names `plugins/design-harness/tests/homepage-lock.json`), run `node
plugins/design-harness/tests/calibrate.mjs due`. Where it says „due", this report offers
`/calibrate`, to be started once the pull request has merged, in one line: how many changes the homepages' instructions took since the
plugin was last compared with a plain sentence, and what a comparison takes, as that command says it.
With `--into`, the landing that opens the pull request does this. Nothing starts before the owner says
yes, and it is no follow-up: it is not judged below.

Then the follow-ups: the rules check's notes (step 4) and anything else
this session would propose doing
next, judged first by `/commit`'s step 7 (one fresh agent, its bar) — the kept ones offered
to do now, on a new branch, in a new worktree, or in the next planned change's where that step says
so, and the dropped ones one line each with the
reason.
