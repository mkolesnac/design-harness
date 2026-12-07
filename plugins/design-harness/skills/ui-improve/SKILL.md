---
name: ui-improve
description: "Use to diagnose and improve a product's UI — an app, an internal tool, any design-harness surface of kind ui — and carry it to a verified, built result: one screen or overlay, a problem report about how a screen works, a rework of a screen's information architecture, a new screen, a whole-surface run that sets the product's design vocabulary once and queues the screens, or a second shell (a role's own navigation). With --spec it writes the change's spec for a project's own planning to build; with --verify it checks a build made from such a spec. A marketing site is /design-harness:site-improve's."
argument-hint: "[<surface>[/<route>|@<start route>]] [note…] [--spec <file> | --verify <spec file>] [auto]"
---

# /design-harness:ui-improve

Take a problem the user describes about a screen of the product — „the new-invoice flow
is confusing", „the invoice list is heavy", or just a route — and carry it to a verified
result: diagnose, propose, build (phase by phase where the change is structural), verify
and report. The user never invokes an Impeccable sub-command and is asked only at the
engine's stops: whether to allow a fix a binding rule blocks, which design direction to
take when the run renders more than one, and the learnings once the work is done,
asked by `/design-harness:design-lessons` (`docs/ui/core.md` → „Where a product-UI run
stops"). Everything else is decided by the
run's own recommendation, printed as it goes, and changed afterwards if the user
disagrees (`docs/engine/steps.md` → 4 → „What the run decides itself").

**Where things are.** This skill belongs to the `design-harness` plugin, whose root is
`${CLAUDE_PLUGIN_ROOT}`. Every `docs/…`, `skills/…` and `agents/…` path in this file and
in the docs it names is under that root: read `docs/ui/core.md` as
`${CLAUDE_PLUGIN_ROOT}/docs/ui/core.md`, and hand an agent a doc by the absolute path
`design-harness docs path <name>` prints (`design-harness docs path ui/core`;
`design-harness help` prints the root on its last line). Every tool is called as
`design-harness <tool>` — the plugin's `bin/` is on the Bash PATH — with `--surface <s>`
where it takes one (`docs/engine/steps.md` → 2), and Impeccable's launcher as
`design-harness impeccable <verb>`, never by a path into the plugin.

**Use it for:** any question about how a screen of the product looks or works, how
intuitive or easy to use it is — such a question is a request for this skill —, a
problem report about how a screen works, a rework of a screen's information
architecture, a new screen, the whole surface's design vocabulary. **Not for:** a sweep
of many screens for conformance to a rule, which is not a design run; a token fix or a
line of copy the user dictated, which is made directly; a surface of kind `site`, which
is `/design-harness:site-improve`'s — an argument naming one is answered at step 0 with
one line pointing to `/design-harness:site-improve <the same arguments>`, and the run
ends (below, „Step 0 — the settings and the surface's records", item 3).

**The steps are `docs/engine/steps.md`'s**, the procedure every design run follows. This
skill reads the arguments and the surface's records at step 0 and names the files the
run reads after it, in order (below, „The files a run reads"); what every product-UI run
adds to the engine is `docs/ui/core.md`. Those files add to the engine's step of the same
number, and replace a sentence of it only where they say so; where they are silent, the
engine's step applies as written.

## Arguments

`[<surface>[/<route>|@<start route>]] [note…] [--spec <file> | --verify <spec file>] [auto]`

- **`<surface>/<route>`** — one screen: `<surface>` a key of the settings' `surfaces`
  whose `kind` is `ui`, `<route>` the screen's path without its leading slash
  (`app/invoices` is `/invoices`); `<surface>/` alone is the surface's home route, `/`. A
  route with a parameter takes a real value (`app/clients/42`), or keeps the parameter's
  name, which the run fills from the capture account's data.
- **`<surface>` alone** — a whole-surface run (`docs/ui/whole-surface.md`): a sample of
  the surface's screens judged as one product, the vocabulary set once and the screens
  queued; with or without a note.
- **`<surface>@<start route>`** — a second shell of the surface: a role's own navigation
  over the same records, starting at that route (`app@/team`), judged as its own surface
  by the whole-surface run (`docs/ui/whole-surface.md`, then `docs/ui/shell.md`).
- **A first word that names no surface** starts the note. The surface is the settings'
  one surface of kind `ui`; where they have several, the one the note names, else the
  one on which the note's problem is found (below), the run saying which it chose. The
  surfaces and their kinds are read, after step 0's settings check, from `design-harness
  config show` run without `--surface` (its `surfaces.<s>.kind` lines).
- **The note** — every word after the scope that is neither a flag, a flag's file nor
  `auto`: the user's description of the problem. A note that names an overlay („the rate
  modal on /invoices") makes the overlay the screen of the scope; a note that names no
  screen, only a problem, has the run find the screen (`docs/ui/core.md` → 0).
- **`--spec <file>`** — design the change and write its spec to `<file>`, building
  nothing: steps 0–4, the direction question included where more than one direction is
  rendered, then step 5's spec (`docs/engine/steps.md` → „Spec and verify modes").
- **`--verify <spec file>`** — check a build someone else made from a spec this skill
  wrote: the after captures, the reassessment, the blind readers and the fix list; fixes
  are reported, not made (`docs/engine/steps.md` → „Spec and verify modes"). The scope is
  the spec's: the argument may be the flag and its file alone, and a scope that differs
  from the spec's ends the run with one line saying so — the scope compared being
  `<surface>[/<route>|@<start route>]` alone; an overlay, the note and the rest are the
  spec's.
- **`auto`**, as the last word — an unattended run (`docs/engine/steps.md` →
  „Unattended runs (`auto`)"), alone or with either flag.

Each flag takes the word after it as its file, wherever it stands; a file path is
relative to the project root unless it is absolute. `--spec` and `--verify` together end
the run with one line saying they are two runs.

## Step 0 — the settings and the surface's records

1. **Check the settings** from the project root: `design-harness config check`. Where
   the settings file, `design-harness.json`, is missing, is version 1, or records a path
   that is gone, write it before anything else: run `design-harness setup --dry-run
   --json` and ask the owner one question per surface it found, four to an
   `AskUserQuestion` call, as `docs/engine/steps.md` → 0 → „The settings file is
   current" says: „Confirm (Recommended)", the detected values in its description, then
   „Leave this surface out", a correction typed under „Other" as `key=value` pairs
   (`kind=ui signIn=/login checks=[]`); then run `design-harness setup --yes` with each
   correction as `--set <s>.<key>=<value>` and each surface left out as `--drop <s>`. Under `auto` nothing is asked: `design-harness
   setup --yes` takes the detection, and a value it cannot detect (a language) stops the
   run with the key named. The settings are never edited by hand (`docs/settings.md`).
   A surface whose `PRODUCT.md` is missing has nothing to judge against: `config check`
   names it, and the run stops with that message and `docs/settings.md` → „The records".
2. **Resolve the settings** from the project root:
   `design-harness config show --surface <s> --port auto` (`docs/engine/steps.md` → 0).
   Every step names settings, records and defaults by their dotted path and takes their
   values from this output; settings that do not resolve stop the run with the message
   the command prints.
3. **The surface is of kind `ui`.** A surface of kind `site` (`surfaces.<s>.kind`) is
   not this skill's: the run prints one line, that `<s>` is a marketing site and the run
   is `/design-harness:site-improve <the same arguments>`'s, and ends here, before step 1
   — nothing entered, captured or started.
4. **Read the surface's records**: `PRODUCT.md` (`surfaces.<s>.records.product`),
   `DESIGN.md` (`surfaces.<s>.records.design`; a surface without one is said to have
   none), and `PRODUCT.md` → „Design-run instructions", held through the run as
   `docs/engine/steps.md` → 0 → „The surface's own rules" says; the files the
   instructions name under step 0 are read now (`docs/ui/core.md` → 0).
5. **Under `--verify`**, done after item 1 and before item 2 — the spec's head gives the surface
   and the scope —, read the spec file and the folder of pictures beside it
   (`docs/engine/steps.md` → 5 → „Under `--spec`"); a file this skill did not write — no
   state list, no acceptance criteria — ends the run with one line naming what it lacks.

Then the run follows the files of „The files a run reads", from step 0 of
`docs/engine/steps.md` on.

## The files a run reads

In this order, each adding to the steps of the files before it under the same step
numbers:

1. **This skill**, at step 0, and **`docs/engine/steps.md`**, the steps it adds to.
2. **`docs/ui/core.md`** — what every product-UI run does.
3. **`docs/ui/whole-surface.md`**, on a whole-surface run and on a second shell.
4. **`docs/ui/shell.md`**, on a second shell.
5. **The surface's „Design-run instructions"** (`PRODUCT.md` → „Design-run
   instructions"), read at step 0 and held through the run: a bullet outside a step
   heading binds the whole run, a rule under a `###` heading naming a step (`### 3 —
   Diagnose` …) is part of that step and is read with it, by whoever reads the step, and
   a file the section names is read where it says. A `PRODUCT.md` without the section
   adds nothing.

## Where a product-UI run stops

Only at the stops `docs/ui/core.md` → „Where a product-UI run stops" lists; the run stops
nowhere else.

## The end of a run

Every run that built ends as `docs/engine/steps.md` → 7 says: its work committed on the
worktree's branch (step 1 entered the worktree), the report naming that branch beside the
preview link — the dev server's URL, `surfaces.<s>.url`, serving the result — and the
run never merges: the owner merges the branch with the project's own workflow. Under `auto` the report goes to the caller with the branch and its commits and no
preview link (`docs/engine/steps.md` → „Unattended runs (`auto`)"). The
report's last line is the lessons line (`docs/engine/steps.md` → 7 → „The lessons
line"). The learnings are step 8's: when the owner says the work is done, the run starts
`/design-harness:design-lessons <s>`, which files the session's lessons
(`docs/engine/steps.md` → 8). A `--spec` run's report leads with the spec's path and
names the command that verifies its build; a `--verify` run's carries its fix list
(`docs/engine/steps.md` → 7 → „Under `--spec` and `--verify`").
