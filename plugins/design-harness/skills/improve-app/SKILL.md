---
name: improve-app
description: "Improves the screens of the product's own app, in the look it has (design-harness): fixes what is confusing, broken or hard to read, and fills in what is missing. Use when the owner asks how a screen of the app looks, reads or works, how easy it is to use, or reports a design problem with one („the invoice list is heavy\", „the new-invoice flow is confusing\"). Typed alone, it reviews the whole app. Not for an app that has no screens yet nor for a new look for the whole app (both /design-harness:create-app), for building a feature, a component or a new screen, nor a token fix, which are built directly, nor for a marketing website, whose changes are asked for in plain words."
argument-hint: "[note…]"
---

# /design-harness:improve-app

**The session this command is typed in conducts it, and runs none of it.** It reads
`docs/engine/conduct.md` (`design-harness docs path engine/conduct` prints its path) and
follows it, and reads nothing more of this file: each job of the command is done by a deputy, a
background agent that reads this file and follows it (`docs/engine/deputy.md`). A deputy, or a
session the conductor's doc sends back to this file, reads on from here.

Take a screen of the product's app, or the whole app, as it is and make it better: find what is wrong
with it, fix it, check the result. The app keeps its look; the owner is shown the result, never
versions to pick from.

**Where things are.** This skill belongs to the `design-harness` plugin, whose root is
`${CLAUDE_PLUGIN_ROOT}`; every `docs/…` and `skills/…` path in this file and in the docs it names is
under that root (`design-harness docs path <name>` prints a doc's absolute path). Settings and
records are named by their path in the output of `design-harness config show`. Every tool is called
as `design-harness <tool>`, with `--surface <s>` where it takes one.

## Arguments

`[note…]` — the owner's words: a screen by its route or its name, and what is wrong with it. Typed
alone: the whole app reviewed.

## The files a run reads

1. **`docs/engine/improve.md`**, **`docs/ui/run.md`** and **`docs/engine/steps.md`**, first:
   `design-harness docs reads engine/improve ui/run engine/steps`.
2. Once these have the scope, the other docs `docs/ui/run.md` → „The files a run reads" lists for
   it, in one message.
3. **`docs/engine/setup.md`** with **`docs/ui/setup.md`**, before item 2, where the app is not set up
   yet.

## Where it stops, and how it ends

Only where `docs/engine/improve.md` → „What it may ask" says. It ends with its work committed on its
worktree's branch and merged into the owner's, the report saying so (or why not, naming the branch)
beside the preview link.
