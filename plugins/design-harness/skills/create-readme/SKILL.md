---
name: create-readme
description: "Writes a new README for your repository, the page GitHub shows first, with its pictures, on a branch merged into yours when it reports (design-harness). Use when the owner of a project wants the repository's README made, created or written where there is none or only a title and a line or two, or wants theirs started over with a new one in its place: it sets the README up where it is not, then writes it from what the project does. Where a README exists, it asks whether to improve it, replace it or leave it. Not for changing a README that stays: that is /design-harness:improve's. Not for a website (/design-harness:create-site), nor for a README in a subfolder."
argument-hint: "[note…]"
---

# /design-harness:create-readme

**The session this command is typed in conducts it, and runs none of it.** It reads
`docs/engine/conduct.md` (`design-harness docs path engine/conduct` prints its path) and
follows it, and reads nothing more of this file: each job of the command is done by a deputy, a
background agent that reads this file and follows it (`docs/engine/deputy.md`). A deputy, or a
session the conductor's doc sends back to this file, reads on from here.

Write the repository's README from nothing, the one at the project's root, in one command,
typed alone; where there is one already, ask whether to improve it, replace it or leave it, and
do that. It makes the README and nothing else. It asks only what nobody but the owner can answer
or choose, keeps its progress, so typing it again goes on where it stopped, and writes on one
branch, merged into the owner's when it reports.

**Where things are.** This skill belongs to the `design-harness` plugin, whose root is
`${CLAUDE_PLUGIN_ROOT}`; every `docs/…` and `skills/…` path in this file and in the docs
it names is under that root (`design-harness docs path engine/create` prints the
procedure's absolute path). Every setting and record is named by its path in the output
of `design-harness config show`. Every tool is called as `design-harness <tool>`, with
`--surface <s>` where it takes one.

## Arguments

`[note…]` — none is needed. The owner's words are about the project, and go to setup as the
brief, but those that say what to do with a README that exists, which answer the question about
it, and those that ask for something this command does not make (`docs/engine/create.md` →
„What a creation makes").

## The files a run reads

1. **This skill** and **`docs/engine/create.md`**, the procedure, from its step 0 to its
   end, what it says of `create-readme` and of both commands; **`docs/engine/saved-run.md`**,
   at its step 0.
2. **`docs/engine/setup.md`**, where the README is not set up or a setup this creation started
   is not finished, with `docs/readme/setup.md`.
3. **What the run it starts reads**, by `skills/improve/SKILL.md`.

## Where it stops, and how it ends

At the question whether to go on with an unfinished creation (`docs/engine/saved-run.md`
→ „An unfinished run"), at the question what to do with a README that exists
(`docs/engine/create.md` → „What exists already") or with one made and not merged yet (there, 0, item 2), at the questions of the runs it starts
(setup's; the README run's own stops), and, once the owner says the work is done, at the lessons
(`docs/engine/create.md` → „The end"). It ends with its work committed on its worktree's branch
and merged into the owner's, the report saying so (or why not, naming the branch) beside the
preview link.
