---
name: create
description: "Use when the owner of a project wants a marketing site, the repository's README, or both, made from nothing in one go (design-harness): it sets the project up where it is not, writes the README, builds the homepage on the argument and the look the owner picks, then, once the owner settles that look, builds every other page in it by itself, all on one branch the owner merges. Started by the owner, or when they ask to create, make or build a website or a README for a project that has none, or whose site is still the starter page, or to start their site or README over with a new one in its place. Where what they name exists, it asks whether to improve it, replace it or leave it. Not for changing a site or a README that stays: that is /design-harness:improve's. Not for a product's app."
argument-hint: "[site | readme] [note…]"
---

# /design-harness:create

Make what the project does not have yet — a marketing site, the README, or both — in one
command, typed alone; where what the owner names is there already, ask whether to improve it,
replace it or leave it, and do that. It asks only what nobody but the owner can answer or choose, keeps
its progress, so typing it again goes on where it stopped, and leaves one branch for the
owner to merge.

**Where things are.** This skill belongs to the `design-harness` plugin, whose root is
`${CLAUDE_PLUGIN_ROOT}`; every `docs/…` and `skills/…` path in this file and in the docs
it names is under that root (`design-harness docs path engine/create` prints the
procedure's absolute path). Every setting and record is named by its path in the output
of `design-harness config show`. Every tool is called as `design-harness <tool>`, with
`--surface <s>` where it takes one.

## Arguments

`[site | readme] [note…]` — none is needed. `site` or `readme` as the first word, or words
that ask for the site alone or the README alone („just the website"), make only that one;
`app` is none of a creation's; words that say what to do with a site or a README that exists
answer the question about it; every other word is about the product and goes to setup
as the owner's brief (`docs/engine/create.md` → „What a creation makes").

## The files a run reads

1. **This skill** and **`docs/engine/create.md`**, the procedure, from its step 0 to its
   end; **`docs/engine/saved-run.md`**, at its step 0.
2. **`docs/engine/setup.md`**, where the project is not set up for what is made or a setup this creation started is not finished, with the docs it
   names for each kind of surface (`docs/site/setup.md`, `docs/readme/setup.md`,
   `docs/ui/setup.md`).
3. **What each run it starts reads**, by `skills/improve/SKILL.md`.

## Where it stops, and how it ends

At the question whether to go on with an unfinished creation (`docs/engine/saved-run.md`
→ „An unfinished run"), at the question what to do with a site or a README that exists
(`docs/engine/create.md` → „What exists already"), at the questions of the runs it starts (setup's; a design run's
own stops, none in a page built under `auto`), at the homepage question
(`docs/engine/create.md` → 5), and, once the owner says the work is done, at the lessons
and the pages' layouts (`docs/engine/create.md` → „The end"). It ends with its work
committed on its worktree's branch, never merged, the report naming the branch and the
preview link.
