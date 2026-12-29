---
name: improve-site
description: "Improves the marketing website a project has, in the look it has (design-harness): fixes what is wrong, fills in what is missing, takes out what is no longer true. Use when the owner asks how a page of the site looks, reads or works, reports a problem with one („the homepage doesn't convince\", „the price card is too small\"), wants a page added or taken down, tells a fact that changed („the yearly price is now $130\"), says the site is out of date, or gives an export of what customers said. Typed alone, it brings the site back in step with the product, then reviews all of it. Not for a new site, look or message (/design-harness:create-site), nor a token fix or dictated copy, which are made directly."
argument-hint: "[note…]"
---

# /design-harness:improve-site

**The session this command is typed in conducts it, and runs none of it.** It reads
`docs/engine/conduct.md` (`design-harness docs path engine/conduct` prints its path) and
follows it, and reads nothing more of this file: each job of the command is done by a deputy, a
background agent that reads this file and follows it (`docs/engine/deputy.md`). A deputy, or a
session the conductor's doc sends back to this file, reads on from here.

Take the project's marketing site as it is and make it better: fix what is wrong, fill in what is
missing, take out what is no longer true. Its look, each page's message and its layout as a whole
stay; the owner is shown the result, never versions to pick from.

**Where things are.** This skill belongs to the `design-harness` plugin, whose root is
`${CLAUDE_PLUGIN_ROOT}`; every `docs/…` and `skills/…` path in this file and in the docs it names is
under that root (`design-harness docs path <name>` prints a doc's absolute path). Settings and
records are named by their path in the output of `design-harness config show`. Every tool is called
as `design-harness <tool>`, with `--surface <s>` where it takes one.

## Arguments

`[note…]` — the owner's words: a page or a part of one, what is wrong with it, what changed in the
product, or files of what customers said. Typed alone: the site brought back in step with the
product, then reviewed whole.

## The files a run reads

1. **`docs/engine/improve.md`**, **`docs/site/improve.md`** and **`docs/engine/steps.md`**, first:
   `design-harness docs reads engine/improve site/improve engine/steps`.
2. Once these have the scope, those it needs, in one message: **`docs/site/core.md`** where the run
   reviews or draws anything; for the catch-up, **`docs/site/sync.md`** with
   **`docs/site/facts.md`**; for exports, **`docs/site/voice.md`**; for a page the site does not
   have, **`docs/site/create.md`** (its sections 6 and 7) with **`docs/site/describe.md`** and
   **`docs/site/last-pass.md`**.
3. **`docs/engine/setup.md`** with **`docs/site/setup.md`**, before item 2, where the site is not set
   up yet.

## Where it stops, and how it ends

Only where `docs/engine/improve.md` → „What it may ask" says. It ends with its work committed on its
worktree's branch and merged into the owner's, the report saying so (or why not, naming the branch)
beside the preview link.
