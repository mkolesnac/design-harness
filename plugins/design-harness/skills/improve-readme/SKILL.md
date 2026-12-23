---
name: improve-readme
description: "Improves the README a repository has (design-harness): checks every statement against the code and corrects what is wrong, fills in what a newcomer needs, takes out what is outdated, mends its pictures. Use when the owner says the README is out of date, unclear, too long, missing something or needs a picture. Typed alone, it checks and reviews all of it. Not for writing a new one from nothing (/design-harness:create-readme), nor for a README in a subfolder or dictated text."
argument-hint: "[note…]"
---

# /design-harness:improve-readme

**The session this command is typed in conducts it, and runs none of it.** It reads
`docs/engine/conduct.md` (`design-harness docs path engine/conduct` prints its path) and
follows it, and reads nothing more of this file: each job of the command is done by a deputy, a
background agent that reads this file and follows it (`docs/engine/deputy.md`). A deputy, or a
session the conductor's doc sends back to this file, reads on from here.

Take the repository's README as it is and make it better: correct what the code no longer bears out,
fill in what a newcomer needs, take out what is outdated. Its outline as a whole stays; the owner is
shown the result, never versions to pick from.

**Where things are.** This skill belongs to the `design-harness` plugin, whose root is
`${CLAUDE_PLUGIN_ROOT}`; every `docs/…` and `skills/…` path in this file and in the docs it names is
under that root (`design-harness docs path <name>` prints a doc's absolute path). Settings and
records are named by their path in the output of `design-harness config show`. Every tool is called
as `design-harness <tool>`, with `--surface <s>` where it takes one.

## Arguments

`[note…]` — the owner's words: what is wrong with it, what it lacks, or what changed in the project.
Typed alone: every statement checked and the README reviewed whole.

## The files a run reads

1. **`docs/engine/improve.md`**, **`docs/readme/run.md`** and **`docs/engine/steps.md`**, first:
   `design-harness docs reads engine/improve readme/run engine/steps`.
2. Then **`docs/readme/core.md`**.
3. **`docs/engine/setup.md`** with **`docs/readme/setup.md`**, before item 2, where the README is not
   set up yet.

## Where it stops, and how it ends

Only where `docs/engine/improve.md` → „What it may ask" says. It ends with its work committed on its
worktree's branch and merged into the owner's, the report saying so (or why not, naming the branch)
beside the preview link.
