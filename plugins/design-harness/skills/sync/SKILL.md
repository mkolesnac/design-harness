---
name: sync
description: "Use to bring a project's marketing site back in step with its app (design-harness), with nothing to specify: it finds what changed in the app's code since the site was last checked, takes out or corrects what is no longer true on every page, adds a new feature where it strengthens what a page already argues, and updates the product facts, all on one branch the owner merges. Started by the owner, or when they ask whether the site is still up to date with the product, say that it mentions a feature that is gone or misses new ones, or ask to update the site after a release without naming one change. Not for a design problem, a named change to one page or a new page: those are /design-harness:improve's."
argument-hint: "[<surface>] [auto]"
---

# /design-harness:sync

Bring the marketing site back in step with the app. The owner types this command alone,
once the app has moved on: what changed, what of it matters to a visitor and where the
site says it are found by the run, in the code and on the pages. It asks only what
neither can answer, in one call (an app whose code is in another repository takes one more,
for what changed, and a sync that was cut short one first, whether to go on with it), and it
leaves a branch for the owner to merge.

**Where things are.** This skill belongs to the `design-harness` plugin, whose root is
`${CLAUDE_PLUGIN_ROOT}`; every `docs/…` and `skills/…` path in this file and in the docs
it names is under that root (`design-harness docs path site/sync` prints the procedure's
absolute path). Every setting and record is named by its path in the output of
`design-harness config show`. Every tool is called as `design-harness <tool>`, with
`--surface <s>` where it takes one.

## Arguments

`[<surface>] [auto]` — none is needed.

- **None** — every marketing site of the project, one after another.
- **`<surface>`** — that site alone.
- **`auto`**, as the last word — an unattended caller: nothing is asked, and what only the
  owner can decide is returned as a decision-stop item (`docs/engine/steps.md` →
  „Unattended runs (`auto`)").

Any other words are what the owner has noticed („the export is gone"): each is one more
change to look for at Step 1 and to answer in the report, never a limit on what is read,
and the run then goes on even where git shows no change.

## Step 0 — the settings and the sites

From the project root:

1. **Check the settings** as `skills/improve/SKILL.md` → „Step 0 — the settings, the
   surface and the route", item 1, says.
2. **An unfinished sync.** Read `docs/engine/saved-run.md`, which a sync follows from here to
   its end, and take its „An unfinished run": where an earlier sync was cut short, the owner
   is asked whether to go on with it, before anything else. One that goes on takes what the
   owner typed now as rows more of Step 1, each taken through the steps already finished
   on its own, what those steps had settled standing as it is.
3. **The sites** are the surfaces of kind `site` in that output. A first word that names
   another kind of surface, or a project with no site, ends the run with one line: there
   is no site to bring up to date, and `/design-harness:init` sets one up.

## The files a run reads

1. **This skill** and **`docs/engine/saved-run.md`**, at step 0.
2. **`docs/site/sync.md`** — the procedure, followed from its Step 0 to its end for each
   site.
3. **`docs/engine/steps.md`** → „Who does what", 0, 1, 5 and 7, and **`docs/site/facts.md`**,
   before its Step 1.
4. **`docs/site/core.md`** → 1 → „The dev server", before its Step 2; **`docs/site/run.md`** →
   „The scope", for a design run's page, **`docs/site/core.md`** → 3 → „The copy path", and **`docs/site/records.md`** → „The
   code's rules", before its Step 5; **the site's „Design-run instructions"** once that
   procedure's Step 0 has entered the worktree.
