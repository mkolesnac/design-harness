---
name: create-app
description: "Makes a new app's look and its main screens, working in the browser on sample records, or gives an app that exists a new look, on a branch merged into yours when it reports (design-harness). Use when the owner of a project wants the interface of a web app, a dashboard or an internal tool made from nothing, or wants the whole app they have redesigned, restyled or made to look different: its screens and what they do are kept, and the owner decides on the first ones. Not for a screen that is confusing, heavy or broken (/design-harness:improve-app), a marketing website (/design-harness:create-site), nor a backend."
argument-hint: "[note…]"
---

# /design-harness:create-app

**The session this command is typed in conducts it, and runs none of it.** It reads
`docs/engine/conduct.md` (`design-harness docs path engine/conduct` prints its path) and
follows it, and reads nothing more of this file: each job of the command is done by a deputy, a
background agent that reads this file and follows it (`docs/engine/deputy.md`). A deputy, or a
session the conductor's doc sends back to this file, reads on from here.

Make a new app's main screens, in a look worked out for it, from what the app is for. They work in
the browser on sample records; the backend, the accounts and the sign-in are not made. An app that
has screens is never discarded: it is given a new look, first on two or three of its screens, for
the owner to decide on, then on the rest, and does what it did. It keeps its progress, so typing it
again goes on where it stopped, and builds on one branch, merged into the owner's when it reports.

**Where things are.** This skill belongs to the `design-harness` plugin, whose root is
`${CLAUDE_PLUGIN_ROOT}`; every `docs/…` and `skills/…` path in this file and in the docs it names is
under that root (`design-harness docs path <name>` prints a doc's absolute path). Settings and
records are named by their path in the output of `design-harness config show`. Every tool is called
as `design-harness <tool>`, with `--surface <s>` where it takes one.

## Arguments

`[note…]` — what the app does and for whom, in the owner's words, with any file that describes it;
for an app that exists, what its new look should be like. None is needed where the repository says
it. The words go to setup as the brief.

## The files a run reads

1. **`docs/engine/create.md`**, the procedure, from its step 0 to its end, and
   **`docs/engine/saved-run.md`**: `design-harness docs reads engine/create engine/saved-run`.
2. Nothing else. What each job it starts reads is in `docs/engine/create.md` → „The jobs".

## Where it stops, and how it ends

At the question whether to go on with an unfinished creation, at what the app is for where neither
the owner's words nor the repository say it, and, once the owner says the work is done, at the
lessons. For an app that exists: which one is meant, where there are several, whether to give it a
new look, setup's questions, the sign-in, and whether the whole app gets the look they are shown. It
ends with its work committed on its worktree's branch and merged into the owner's, the report saying
so (or why not, naming the branch) beside the preview link.
