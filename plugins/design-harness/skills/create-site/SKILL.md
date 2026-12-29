---
name: create-site
description: "Makes a new marketing website for your product, in one go, on a branch merged into yours when it reports (design-harness). Use when the owner of a project wants a website made, created, built or started over from nothing, or another one beside those there are: it builds three homepages, the owner picks one, and every other page is built in that look at the same time. Every run makes a separate site in a folder of its own and leaves the others alone. Not for changing a website that exists, which is asked for in plain words, a README (/design-harness:create-readme) or a product's app (/design-harness:create-app)."
argument-hint: "[note…]"
---

# /design-harness:create-site

Make a marketing site for the project from nothing: new texts, a new look, new pages, in a folder of
its own. Typed again, it makes another beside it, and nothing passes from one to the other. It asks
only what nobody but the owner can answer or choose, and saves its progress, so a run that was cut
short can be gone on with.

**The session this command is typed in does it itself**, with a few agents beside it, and reads one
doc: **`docs/site/create.md`** (`design-harness docs path site/create` prints its path), whole.

**Where things are.** This skill belongs to the `design-harness` plugin, whose root is
`${CLAUDE_PLUGIN_ROOT}`; every `docs/…`, `skills/…` and `setup/…` path in this file and in the docs
it names is under that root. Every tool is called as `design-harness <tool>`.

## Arguments

`[note…]` — none is needed. The owner's words are about the product: what it is, where to read about
it, which pages the site is to have, what it is to look like.

## Where it stops, and how it ends

At the few questions at its start, at the choice of three homepages, and, where the owner chose to
sign in to their app themselves, at that. It ends with its work committed on its worktree's branch
and merged into the owner's. The owner can use the site from then on, while each page's small faults
are mended.
