---
name: create-site
description: "Makes a new marketing website for your product, in one go, on a branch merged into yours when it reports (design-harness). Use when the owner of a project wants a website made, created, built or started over from nothing: it sets the project up where it is not, builds three homepages, the owner picks one, and every other page is built in that look at the same time. Where a site exists, it asks whether to discard it or stop. Not for changing a site that stays (/design-harness:improve-site), a README (/design-harness:create-readme) or a product's app (/design-harness:create-app)."
argument-hint: "[note…]"
---

# /design-harness:create-site

Make the project's marketing site from nothing: new texts, a new look, new pages. Where there is one
already, ask whether to discard it or to stop. It asks only what nobody but the owner can answer or
choose, saves its progress, so typing it again goes on where it stopped, and builds on one branch,
merged into the owner's when it reports.

**The session this command is typed in does it itself**, with a few agents beside it, and reads one
doc: **`docs/site/create.md`** (`design-harness docs path site/create` prints its path), whole. It
reads no other but the part of one that a line there names.

**Where things are.** This skill belongs to the `design-harness` plugin, whose root is
`${CLAUDE_PLUGIN_ROOT}`; every `docs/…`, `skills/…` and `setup/…` path in this file and in the docs
it names is under that root. Settings and records are named by their path in the output of
`design-harness config show`. Every tool is called as `design-harness <tool>`.

## Arguments

`[note…]` — none is needed. The owner's words are about the product: what it is, where to read about
it, which pages the site is to have, what it is to look like.

## Where it stops, and how it ends

At the few questions at its start, at the choice of three homepages, and, where the owner chose to
sign in to their app themselves, at that. It ends with its work committed on its worktree's branch
and merged into the owner's, the report saying so (or why not, naming the branch) beside the preview
link. The owner can use the site from then on; each page's small faults are mended meanwhile and
merged by themselves.
