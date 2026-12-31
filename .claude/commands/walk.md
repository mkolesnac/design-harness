---
description: The week's dry-run walk — walk every set the week's changes moved on GitHub's main, record the passes, fix the failures, make the kept follow-ups, and land it all as one pull request that merges itself
argument-hint: ""
---

# The week's walk

The dry runs are walked once a week, on GitHub's `main`, never at a commit or a landing
(`plugins/design-harness/docs/maintaining.md` → „The dry runs are walked once a week, on
main"). A scheduled cloud session runs this command; nobody watches it. It walks, in one
round, every set or run of a set that `ledger.mjs status` names, so a week of changes is
walked once; records the sets that passed; fixes what failed; makes the follow-ups that
pass the bar; and lands it all through `/land` as one pull request with auto-merge on.
Nothing walks again this week: what the fixes touched, and what failed, is walked by next
week's run.

**Nobody is there to answer.** Never ask the owner (`AskUserQuestion`). Where `/commit` or `/land`
would ask, this command says what to do instead: the notes of every rules check that `/commit` and
`/land` run here, and their own follow-ups, join step 5's judging (those found after step 5 are
dropped), and nothing is offered; the follow-ups step 5's agent keeps are made; no showcase is made
(a follow-up that would need one, `/commit` step 4 → „The showcase", is dropped, and named in the
pull request); a design rule that still fails „The design-rule test" after its two mends is put back
as it was before the fix, and named in the pull request; an older passage that test finds shutting a
design out is left as it is and named in the pull request, and is no reason to put the fix back; the
homepages' text stays as it is, and its lock is never renewed (`maintaining.md` → „The homepages'
text is locked"): a failure or a follow-up that would change it is named in the pull request instead;
and where a step would stop for the owner (a red test the walk did not cause, a conflict whose right
merge is not clear), stop, push the branch, open its pull request without auto-merge, and say in its
description what stopped and what was walked.

## Step 0 — Start from GitHub's main

```
git fetch origin main
git status --porcelain
git cherry origin/main HEAD
```

Where the session's instructions name a branch, it is checked out; else, first, make one
(`git switch -c walk-<YYYY-MM-DD>`, today's date). Where the status lists anything, or `git cherry` lists a
commit marked `+`, the branch holds work that is not this walk's: stop and say so.
Otherwise `git reset --hard origin/main`.

`npm test` needs Node 24 or later (`plugins/design-harness/package.json` → `engines`): where
`node --version` is older, install the latest 24 first:

```
V=$(curl -s https://nodejs.org/dist/latest-v24.x/ | grep -o 'node-v24[^"]*-linux-x64.tar.xz' | head -1)
curl -sO https://nodejs.org/dist/latest-v24.x/$V && mkdir -p ~/.local/node24 && tar -xJf $V -C ~/.local/node24 --strip-components=1
export PATH=~/.local/node24/bin:$PATH
```

and keep it first on `PATH` in every later call. Where that fails, stop and report it: the
walk needs the tests. Then `npm ci` in `plugins/design-harness/`.

## Step 1 — What is owed

```
node plugins/design-harness/tests/dry-runs/ledger.mjs status
```

It names each set to walk, or the runs of a set, with its stamp. The base of the week is the last commit on `main` that changed the ledger:
`git log -1 --format=%H origin/main -- plugins/design-harness/tests/dry-runs/passed.json`.
Where the week's diff (`git diff <base> origin/main`) changes what `docs/settings.md` says a
setting, a record's absence or a default means, add those of the sets 2, 5 and 6 whose runs have it
so (`maintaining.md` → „Which sets the week's walk walks is computed"): only those runs walk
(`--runs <ids>` below), recorded with the stamp `status` printed for the set.

Where nothing is to walk, the week changed nothing a run rests on: report that in one line
and end, with no branch pushed and no pull request.

## Step 2 — Walk every owed set, in parallel

One fresh walker per set, all started in one message, each named `Dry-run walk, set <n>`.
Make each set's parts anew:

```
node plugins/design-harness/tests/dry-runs/ledger.mjs reading <set> --out <scratchpad>/set-<set> --base <base> --change "the changes merged to main since the last walk" [--runs <ids>]
```

with `--runs` where `status` named runs of the set. A walker is a `general-purpose` agent on
Opus at medium effort (`model: opus`, `effort: medium`: on a past text with a known failure
it caught what a walker at the default effort caught, in less time; Sonnet missed it, and
read a fraction of the set) whose prompt only tells it to read first, in full, the
`brief.md` that `reading` wrote beside the parts, and to follow it as its instructions.
Never the installed plugin's `design-harness:dry-run-walker`: the installed copy is a
pinned release's, and its instructions lag this tree's. The brief asks for the report and,
below it, the block marked `cited`, and for nothing else; never write it out again in the
prompt.

A walker that stops on a server error or the usage limit is resumed (`SendMessage`:
„continue your walk from where you stopped, by the same instructions"), not started afresh:
a fresh one only if it stopped within its first few turns or stops again.

## Step 3 — Record the walks, before anything is fixed

Every walker's report is logged as it comes in, a failing one and a resumed one's too, with
the figures the `Agent` tool gave with it:

```
node plugins/design-harness/tests/dry-runs/ledger.mjs walked <set> --tokens <n> --tools <n> --ms <n> [--runs <ids>] --result pass|fail
```

Once every walker has reported, record each set that reports every run passing, one call a
set, with the stamp `status` gave in step 1 and the walker's report saved to a file in the
scratchpad, its block marked `cited` included:

```
node plugins/design-harness/tests/dry-runs/ledger.mjs pass <set> <stamp> --cites <report>
```

Where `pass` says a run that was to walk lists no passage, ask its walker for them
(`SendMessage`) and record again; never write a run's passages for it. Then commit
`passed.json` and every file `walked` wrote under `tests/dry-runs/walks/`, a failed walk's
too, as one commit through `/commit` (Skill tool), its message naming the sets walked and
their results. That commit holds no rule, so its rules check has nothing to read and is
skipped.

## Step 4 — Fix the failures

A failure names the run, the step and what a run following the text would do wrong there:
stop, guess, contradict a passage, or do something the scenario's criteria rule out. Fix
every failure in the procedure, together, with the contradictions the walkers held where a
run of the round failed; where a fix needs the steps around a failure, ask its walker for
them (`SendMessage`). Commit the fixes through `/commit`: its rules check checks them, and
its message says what each walk found and how it was fixed. A fix mends the text a run
failed on and gives it nothing new to design, so it needs no showcase; one that alters how a
design comes out says so in its message.

No set walks again: the sets that failed, and those whose passages a fix moved, stay owed,
and next week's `status` names them.

## Step 5 — The follow-ups

Every other finding of the walkers, and the contradictions of sets where every run passed,
are follow-ups. One fresh agent judges them, together, by `/commit` step 7 (its bar, its
model). Make each kept one, a commit of its own through `/commit`; what that commit's rules
check suggests is dropped, not judged again. The dropped ones are named in the pull request,
one line each with the reason.

## Step 6 — Land

Run `/land` (Skill tool). Its rules check reads the branch's diff without
`tests/dry-runs/passed.json` and `tests/dry-runs/walks/`, which hold no rule. Its pull
request's title is „The week's dry-run walk, `<date>`"; its description says:

- the sets walked (or their runs), each passed or failed;
- each failure, the passage at fault and how it was fixed, and any fix that alters how a
  design comes out;
- the follow-ups made, and the dropped ones with their reasons;
- what the walk cost (`ledger.mjs usage --since <YYYY-MM-DD>`, today's date);
- what is owed to next week's walk (`status` after the fixes).

## Step 7 — Report

A few lines: the pull request's link and whether auto-merge is on, the sets walked with
their results, the fixes and follow-ups made, what the walk cost, and anything that stopped
it.
