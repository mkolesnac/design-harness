---
description: Build what this session proposed and the owner agreed to — the items sorted into lanes by fixed rules, the lanes built side by side (this session one, agents the rest, each in a worktree) and landed one at a time
argument-hint: "[which items, if not all agreed ones]"
---

# Implement this session's proposals

This session proposed changes to the plugin, and the owner agreed to some of them. This
command builds them and lands them on `main`. The owner answers questions, and types
nothing else.

What runs side by side is decided by `ledger.mjs lanes`, not by judgement: items that change
the same file share a lane, an item goes after the item it builds on, every other item gets
a lane of its own; this session builds the lane that touches most of the procedure, agents
build the others, each in a worktree of its own; the lanes land one at a time, through
`/land`, which walks the dry runs once per lane on the text that reaches `main`
(`plugins/design-harness/docs/maintaining.md` → „Parallel sessions"). `$ARGUMENTS`, if
present, says which items to build; otherwise every item the owner agreed to in this
session. This command never pushes.

## Step 0 — A clean start

The agents' worktrees branch from this session's current commit
(`.claude/settings.json` → `worktree.baseRef`), which must be `main` itself. Check:

```
git status --porcelain
git log --oneline main..HEAD
```

If either lists anything, this session holds work not yet on `main`: ask the owner whether
to land it first with `/land` (Skill tool), and go on once it has landed. `/land` leaves the
session in the main tree.

## Step 1 — The items

List the proposals from this conversation, one line each, numbered as the conversation
numbered them. Leave out, and say so:

- what the owner declined, or has not agreed to;
- what waits on a result nobody has yet (an item to be decided by what another item
  measures or finds): it is reported as waiting, with what it waits on.

Where an item still holds a choice this conversation did not settle (two ways to do it, a
name, a scope), ask the owner, all such questions at once (`AskUserQuestion`), now: an
agent cannot ask, and a brief must never leave its reader to guess.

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
builds it, and the dry-run sets it walks. Show it to the owner as it is, and go on: the
lanes are not up for a vote, but a file list the owner corrects is fixed and the command run
again.

## Step 3 — The agents' lanes

For each lane an agent builds, start a background `general-purpose` agent with
`isolation: "worktree"`, all of them in one message, before this session changes anything.
Its prompt is the lane's brief, self-contained: its reader has not seen this conversation,
so there is no „as discussed", and every reason is restated.

```
You are building one lane of changes to the design-harness plugin, in the git worktree you
were started in. Never leave it, and never touch the main tree or another worktree.

Before anything: `git log --oneline main..HEAD` must list nothing (your branch starts at
main); if it lists anything, stop and say so. Run `npm ci` in `plugins/design-harness/`.
Read `CLAUDE.md`, and `plugins/design-harness/docs/maintaining.md` where the lane changes
the procedure.

Build the items below in order, one commit per item, each following
`.claude/commands/commit.md` (read it): its steps 1–3 and 6. In a worktree it walks no dry
runs, and its step 5 is left to the session that lands this lane. Run git as plain,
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

## Step 4 — This session's lane

Enter a worktree named for the lane (`EnterWorktree`), run `npm ci` in
`plugins/design-harness/`, and build its items in order, one commit per item, each through
`/commit` (Skill tool), which in a worktree walks no dry runs. An agent's completion notice
may arrive meanwhile: finish the item in hand, then see to it (step 5).

If the session's lane has no items (every lane is an agent's), skip to step 5 and wait for
the agents' notices; never set a timer to wait.

## Step 5 — Landing, one lane at a time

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
   (`git diff main...HEAD`) against its brief. Whatever falls short of the brief, or goes
   beyond it, is fixed here, in its worktree, as one more commit through `/commit`.
3. Run `/commit`'s step 5 on the lane's diff (the guide, the diagrams, a fresh reader): the
   agent could not.

**Then `/land`** (Skill tool), in the lane's worktree. It rebases onto `main`, which now
holds the lanes landed before; runs the tests and the leak check; walks the sets `status`
names on the combined text; fast-forwards `main`; removes the worktree; and leaves this
session in the main tree. A walk's failure is fixed there, in that lane. A stop in `/land`
stops this command: report what has landed and what has not.

After each landing, while this session's own lane is not finished, enter its worktree again
(`EnterWorktree` with its path) and go on with it. Go on until every lane has landed.

## Step 6 — Report

A short table: each lane, its items, who built it, the sets walked with their results, its
commits on `main`. Then the items held back as waiting, each with what it waits on and the
`/implement` that builds it once that is in; anything an agent found that the brief did not
foresee; and that `main` is not pushed.
