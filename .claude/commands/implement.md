---
description: Build a change to the plugin and open its pull request to main — what this session proposed and the owner agreed to, or a change described in the arguments, which it plans first; the items sorted into lanes by fixed rules, approved once at a checkpoint, built side by side (this session one lane, agents the rest, each in a worktree), landed one at a time into this session's branch, and opened as one pull request
argument-hint: "[item numbers from this session, or a description of the change]"
---

# Implement

This command builds changes to the plugin, lands them into this session's branch (the
landing branch) and opens one pull request for them to `main`. The owner answers
questions, approves once at the checkpoint (step 3), looks at the showcase of any lane that
gives a run something new to design (`/land` step 4), and types nothing else: the pull request merges
itself once its tests pass.
`$ARGUMENTS` says what to build:

- **nothing:** every item this session proposed and the owner agreed to;
- **item numbers** (`1-3`, `2 4`): those of this session's proposals;
- **anything else** is a description of a change (`a test that every „file → heading"
  reference resolves`): step 1 plans it first, as items, from the repository.

What runs side by side is decided by `ledger.mjs lanes`, not by judgement: items that change
the same file share a lane, an item goes after the item it builds on, every other item gets
a lane of its own; this session builds the lane that touches most of the procedure, agents
build the others, each in a worktree of its own; the lanes land one at a time into the
landing branch, through `/land --into`, which runs the tests, any showcase and the rules check
once per lane on the combined text (`plugins/design-harness/docs/maintaining.md` → „Parallel sessions"). Step 7's
`/land` pushes the landing branch and opens the pull request; nothing else is pushed.

## Step 0 — A clean start

The agents' worktrees branch from this session's current commit
(`.claude/settings.json` → `worktree.baseRef`), which must be GitHub's `main` itself, on the
landing branch. Where the session is on `main`, make the landing branch first
(`git switch -c <a name for the change>`); a cloud session's landing branch is the one its
instructions name. Then check:

```
git fetch origin main
git status --porcelain
git cherry origin/main HEAD
```

Where the status lists anything, or `git cherry` lists a commit marked `+`, this session
holds work not yet on `main`: ask the owner whether to land it first with `/land` (Skill
tool), and go on once its pull request has merged. Then bring the branch to GitHub's `main`:
`git reset --hard origin/main`, with the tree clean and every commit `git cherry` lists
marked `-` (already on `main`), so nothing is lost.

## Step 1 — The items

**From this session's proposals** (no arguments, or item numbers): list them one line each,
numbered as the conversation numbered them. Leave out, and say so:

- what the owner declined, or has not agreed to;
- what waits on a result nobody has yet (an item to be decided by what another item
  measures or finds): it is reported as waiting, with what it waits on.

**From a description:** plan it here, before anything is built. Read `CLAUDE.md`; where
the change touches the procedure, `plugins/design-harness/docs/maintaining.md`; and every
file the change reaches, in full, with what points to it (`grep` for its headings and its
name). Then write the change as items, each one commit, each with what changes, why, what
you considered and ruled out, and its files. Plan the change whole: what the description
asks for, with everything the repository's rules make it touch (the tests, the guide, the
settings key's four places), not a first part of it. A part that cannot be decided before
another is built or measured is an item held back as waiting.

Either way: where an item still holds a choice nothing settled (two ways to do it, a name,
a scope), ask the owner, all such questions at once (`AskUserQuestion`), now: an agent
cannot ask, and a brief must never leave its reader to guess.

## Step 2 — The lanes

For each item, name every file it will change or create (repository-relative paths) and the
items it builds on. A file this repository's rules make an item change goes in its list:
`docs/how-it-works.md` where the item changes what the guide says, the settings file's four
places for a settings key (`CLAUDE.md` → „Rules"). Write them to a file in the scratchpad
with the Write tool:

```json
[{ "id": "1", "slug": "ledger-skip-unchanged", "files": ["plugins/design-harness/…"], "after": [] }]
```

The slug says what the item does, in kebab-case: the first item's slug names its lane and
the lane's worktree. Then:

```
node plugins/design-harness/tests/dry-runs/ledger.mjs lanes <file>
```

It prints the lanes in landing order: each lane's items in the order they are built, who
builds it, and the dry-run sets it moves (walked by the week's walk, `.claude/commands/walk.md`, not here).

## Step 3 — The checkpoint

The owner's one approval, before anything is built. Show:

- each item, one line on what will change, numbered as in step 1 (for a planned
  description, also one line on why);
- the lanes as `lanes` printed them: landing order, who builds each;
- the items held back as waiting, with what each waits on.

Then one question (`AskUserQuestion`): **Build** (recommended) or **Adjust**. On Adjust,
the owner's note (an item to drop, change or add, a file list to correct) is applied, step 2
run again, and the checkpoint shown again. The lanes follow from the items and their files:
they change only when those do. Nothing is built before Build.

## Step 4 — The agents' lanes

For each lane an agent builds, start a background `general-purpose` agent with
`isolation: "worktree"`, all of them in one message, before this session changes anything.
Its prompt is the lane's brief, self-contained: its reader has not seen this conversation,
so there is no „as discussed", and every reason is restated.

```
You are building one lane of changes to the design-harness plugin, in the git worktree you
were started in. Never leave it, and never touch the main tree or another worktree.

Before anything: `git log --oneline <landing branch>..HEAD` must list nothing (your branch
starts at <landing branch>); if it lists anything, stop and say so. Run `npm ci` in `plugins/design-harness/`.
Read `CLAUDE.md`, and `plugins/design-harness/docs/maintaining.md` where the lane changes
the procedure.

Build the items below in order, one commit per item, each following
`.claude/commands/commit.md` (read it): its steps 1–3 and 6. In a worktree it runs no rules
check and makes no showcase, and its step 5 is left to the session that lands this lane. Run git as plain,
separate commands; write each commit message with the Write tool to a file in your
scratchpad directory and commit with `git commit -F`. Where commit.md or the work says to ask the
owner, do not guess: stop, and end with the question, the options and your recommendation.
Do not land, merge, push or remove the worktree.

End with: the commits (hashes and subjects), the tests' result, anything left undone, and
anything you found that the brief did not foresee.

## Items
### <id>. <title>
- The change: what is built, in the plugin's terms, precise enough that no choice is left.
- Why: the problem it solves, with what was measured or found.
- Ruled out: each alternative this session rejected, and why.
- Files: each file to change or create, and what changes in it.
- Done when: the test, the command's output, or the check that shows it works.

## Not in this lane
The other lanes' items, one line each: leave their files alone.
```

Note each agent's name and lane. Every rule the brief relies on is named where it lives,
not copied.

## Step 5 — This session's lane

Enter a worktree named for the lane (`EnterWorktree`), run `npm ci` in
`plugins/design-harness/`, and build its items in order, one commit per item, each through
`/commit` (Skill tool), which in a worktree runs no rules check and makes no showcase. An agent's completion notice
may arrive meanwhile: finish the item in hand, then see to it (step 6).

If the session's lane has no items (every lane is an agent's), skip to step 6 and wait for
the agents' notices; never set a timer to wait.

## Step 6 — Landing, one lane at a time

A lane is landed once it is built: this session's when its last item is committed, an
agent's when its notice arrives. When several are ready, they land in the order `lanes`
printed. Never two at a time.

**An agent's lane** is first checked here:

1. Its result says where its worktree is (`git worktree list` names it otherwise). An agent
   that stopped on a question: ask the owner, and send the answer to the same agent
   (`SendMessage`); it goes on with its context, and its lane lands when its next notice
   says it is done.
2. Enter its worktree (`EnterWorktree` with its path; where it refuses the path, stop and
   report the lane's branch and worktree, for the owner to land) and read the lane's diff
   (`git diff <landing branch>...HEAD`) against its brief. Whatever falls short of the brief, or goes
   beyond it, is fixed here, in its worktree, as one more commit through `/commit`.
3. Run `/commit`'s step 5 on the lane's diff (the guide, the diagrams, a fresh reader): the
   agent could not.

**Then `/land --into <landing branch>`** (Skill tool), in the lane's worktree. It rebases
onto the landing branch, which now holds the lanes landed before; runs the tests; makes the
showcase of a new design ability and runs the rules check on the combined text;
fast-forwards the landing branch; removes the worktree; and leaves this session in the
main tree. What the rules check finds is fixed there, in that lane. A lane left empty because the owner
dropped its change at the showcase is not a stop: remove its worktree and branch, and land the next
lane. An item that builds on a dropped one is in the same lane or a later one: ask the owner
whether it goes too. Any other stop in `/land` stops this command: report what has landed and
what has not.

After each landing, while this session's own lane is not finished, enter its worktree again
(`EnterWorktree` with its path) and go on with it. Go on until every lane has landed.

## Step 7 — The pull request, and the report

Once every lane has landed, run `/land` (Skill tool, no `--into`) on the landing branch in
the main tree. It rebases onto GitHub's `main`, runs the tests again on what merged there
meanwhile, pushes the branch and opens one pull request; its description lists the lanes.

A short table: each lane, its items, who built it, what the owner said of its showcase (or none needed), its
commits. Then the pull request's link, and whether auto-merge is on; the
items held back as waiting, each with what it waits on and the `/implement` that builds it
once that is in; and anything an agent found that the brief did not foresee. Where `/land`
offered `/calibrate`, the report carries the offer. Its last line is `/land`'s, on `/compact`.

Then the follow-ups: each landing's kept ones, and whatever the agents found that would be
done next, judged here, together, by `/commit`'s step 7 (one fresh agent, its bar) — the
kept ones offered to do now, the dropped ones one line each with the reason.
