---
description: Hand this session's proposals to fresh sessions running in parallel — one self-contained brief per lane, lanes sorted by the files and dry-run sets each item touches
argument-hint: "[which proposals, if not all]"
---

# Hand off this session's proposals

This session proposed changes to the plugin: fixes, rules, tools, a list of items the
owner agreed to. Some are better built by other sessions, side by side, each in a worktree
of its own and landed with `/land` (`plugins/design-harness/docs/maintaining.md` → „Parallel
sessions"). This command writes what those sessions need: one brief per **lane** (the items
one session builds, in order) and the order to start and land the lanes in. It changes no
file of the repository and commits nothing. `$ARGUMENTS`, if present, says which proposals
to hand off; otherwise every proposal the owner agreed to in this session.

## Step 1 — The items

List the proposals from this conversation, each in a line. Leave out, and say so:

- what the owner declined, or has not yet agreed to;
- what waits on a result nobody has yet (an item to be decided by what another item
  measures or finds): it is named under „Waiting" in the report with what it waits on, and
  handed off once that result is in.

Where an item still holds a choice this conversation did not settle (two ways to do it, a
name, a scope) ask the owner, all such questions at once (`AskUserQuestion`), before writing
anything. A brief must never leave its reader to guess.

## Step 2 — What each item touches

For each item, name the files it will change or create, as paths in the repository, and
run

```
node plugins/design-harness/tests/dry-runs/ledger.mjs reads <file>...
```

It names the dry-run sets each file is read by: the sets the item's landing walks. A new
file no set reads yet walks the sets of the files that will point to it; name those too.

## Step 3 — The lanes

- **Items that change the same file go in one lane.** Two sessions editing one doc meet in
  a rebase conflict in prose, and one session keeps its terms and cross-references
  consistent.
- **An item that builds on another goes after it, in the same lane.**
- **Everything else gets a lane of its own**, whatever sets it walks. In a worktree
  `/commit` walks nothing, and `/land` walks the sets the combined text changed, so two
  lanes cost the walks they would cost one after the other.

Then the **landing order**. Two `/land`s at the same time whose sets overlap make the second
walk again what the first changed under it: such lanes land one after the other, never
together. Lanes whose sets do not overlap, and lanes that walk nothing, land whenever they
are done. Put first the lane that unblocks a waiting item, then the lane that walks fewest
sets.

Name each lane in kebab-case for what it does (`cross-reference-test`). The name is the
worktree's, and the brief's file name.

## Step 4 — The briefs

Write each lane's brief to `~/.cache/design-harness-dev/handoffs/<lane>.md`, outside the
repository: the repository is public, a brief's reasons may come from a real project's
run, and a session isolated in a worktree may not write into the main tree. If a brief of
that name already exists, ask before replacing it.

**A brief is self-contained.** Its reader is a fresh session that has not seen this
conversation: no „as discussed", no „the approach we agreed on" — restate it. It holds:

```
# <lane>: <what the lane does, one line>

> Handed off <date> from main at <short hash>. Walks sets: <sets, or none>.
> Lands <first | after <lane> has landed | whenever it is done>.

## How to work
Enter a worktree named `<lane>` (`EnterWorktree`) before changing anything. Build the
items below in order, each one commit through `/commit`. When every item is done and the
owner agrees, run `/land`: it walks the dry runs and deletes this brief.

## Items
### 1. <title>
- **The change:** what is built, in the plugin's terms, precise enough that no choice is
  left open.
- **Why:** the problem it solves, with what was measured or found (numbers, the run, the
  passage at fault).
- **Ruled out:** each alternative this session rejected, and why, so the reader does not
  build it.
- **Files:** each file to change or create, and what changes in it.
- **Done when:** what shows it works: a test, a command's output, a dry-run set passing.
### 2. …

## Not in this lane
The other lanes and waiting items, one line each, so the reader leaves them alone.
```

Every rule a brief relies on is named where it lives (`CLAUDE.md`, a section of
`maintaining.md`, a step of the procedure), not copied: the reader reads them there.

## Step 5 — Report

The lanes as a short table (lane, items, sets walked, when it lands), the waiting items
with what each waits on, and for each lane the line to start a fresh session with, from
the main tree:

```
Work in a worktree named <lane> and follow ~/.cache/design-harness-dev/handoffs/<lane>.md
```

If this session will itself build one of the lanes, say which; its brief is still written,
so the lane can move to another session if this one ends.
