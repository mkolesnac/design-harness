---
name: create-site
description: "Makes a new marketing website for your product, in one go, on a branch merged into yours when it reports (design-harness). Use when the owner of a project wants a website made, created, built or started over from nothing: it sets the project up where it is not, builds the homepage the owner picks of three, then every other page in that look by itself. Where a site exists, it asks whether to discard it or stop. Not for changing a site that stays (/design-harness:improve-site), a README (/design-harness:create-readme) or a product's app (/design-harness:create-app)."
argument-hint: "[note…]"
---

# /design-harness:create-site

**The session this command is typed in conducts it, and runs none of it.** It reads
`docs/engine/conduct.md` (`design-harness docs path engine/conduct` prints its path) and
follows it, and reads nothing more of this file: each job of the command is done by a deputy, a
background agent that reads this file and follows it (`docs/engine/deputy.md`). A deputy, or a
session the conductor's doc sends back to this file, reads on from here.

Make the project's marketing site from nothing: new texts, a new look, new pages. Where there is one
already, ask whether to discard it or to stop. It asks only what nobody but the owner can answer or
choose, keeps its progress, so typing it again goes on where it stopped, and builds on one branch,
merged into the owner's when it reports.

**Where things are.** This skill belongs to the `design-harness` plugin, whose root is
`${CLAUDE_PLUGIN_ROOT}`; every `docs/…` and `skills/…` path in this file and in the docs it names is
under that root (`design-harness docs path <name>` prints a doc's absolute path). Settings and
records are named by their path in the output of `design-harness config show`. Every tool is called
as `design-harness <tool>`, with `--surface <s>` where it takes one.

## Arguments

`[note…]` — none is needed. The owner's words are about the product, and go to setup as the brief.

## The files a run reads

1. **`docs/engine/create.md`**, the procedure, from its step 0 to its end, and
   **`docs/engine/saved-run.md`**: `design-harness docs reads engine/create engine/saved-run`.
2. Nothing else. What each job it starts reads is in `docs/engine/create.md` → „The jobs".

## Where it stops, and how it ends

At the question whether to discard a site that exists (`docs/engine/create.md` → „Where one exists
already") or to go on with an unfinished creation, at setup's questions, once at the choice of three
homepages, before them at the app's sign-in where the owner chose at setup to do it themselves, and,
once the owner says the work is done, at the lessons. It
ends with its work committed on its worktree's branch and merged into the owner's, the report saying
so (or why not, naming the branch) beside the preview link. The owner can use the site from then on;
the run then mends each page's small faults and merges that by itself.
