# The last pass — a finished page's small faults, mended once

How the small faults of a page made whole are mended, once it stands checked and can be used: one
look at the whole page and one round of fixes. Read by a creation's deputy before it reports a new
site (`docs/engine/create.md` → 8) and by an improve run that made a page (`docs/site/page.md` → 6).
The agent that makes the pass reads „One look, one round of fixes" alone.

Derived from Impeccable (github.com/pbakaus/impeccable, skill 4.8.0, Apache-2.0): its checks on a
finished page, chosen and rewritten as the plugin's own text.

## In a creation, after the report

The owner has the whole site, merged, and uses it while this goes on. Nothing is asked.

1. **The report says so.** After its lessons line: „I'm now going over every page once more for
   small faults, such as a gap or an edge that is slightly off. It takes about ten minutes. You can
   use the site meanwhile, though the preview may reload by itself, and I merge the fixes when they
   are done." The report is saved with `design-harness run save --step "7 — Report" --goes-on`,
   which keeps the computer awake until the next step is saved, then returned with `NEXT: go on`.
2. **One agent per page built**, all started in one message, once `design-harness page-text` has
   printed every page's words into a folder. Each gets the section below, its page's address on the
   running server, the page's files, its card where that is still there, the P3 issues its review
   left (`run.md`), `IDENTITY.md` for the look, and what every implementer is bound by
   (`docs/engine/steps.md` → „Who does what"). It changes only files no other page uses. The
   homepage's agent alone changes what pages share (the header, the footer, the stylesheet, a shared
   component), with the line `DESIGN.md` has of a value it changes; the others name a fault they
   find there. None commits.
3. **Once all are back**, the faults named in shared parts go to the homepage's agent, resumed once,
   which looks at every page its fixes reach.
4. **One check:** the words printed again are the same, no page scrolls sideways (`design-harness
   measure --surface <s> --base <the server's address> --pages <every page> --overflow --sweep
   320-1920:8`), and the surface's checks pass. Where one fails, the files that made it fail go back
   to how they were reported. Nothing is mended a second time. The shared link's picture of a page
   whose first screen changed is taken again (`docs/site/core.md` → 6 → „What stands for each page
   outside the site is checked").
5. **Committed in one commit, and merged** (`docs/engine/steps.md` → 7 → „The merge"). Where the
   owner changed a file meanwhile and the merge stops at it, theirs stands: the pass's changes to
   that file are taken back, and the merge is made once more.
6. **One message to the owner:** in a sentence or two what is better now, on which pages, and that
   it is merged or why not, or that nothing needed mending. A fault that was left is named in
   `run.md` alone. Saved as „8 — The last pass".

**What the owner writes meanwhile** is taken up once the pass is merged and made on top of it, so
their word is the last one. A word that stops the work is followed as `docs/engine/create.md` → 0
says, save that the pass's uncommitted edits are undone.

## In an improve run that made a page

The page's builder, resumed, makes the pass on that page once, after its one round
(`docs/site/page.md` → 6), with the P3 issues its review left, commits it and runs the surface's
checks again. A fault in a part other pages share is named in the report, not mended.

## One look, one round of fixes

The page is finished and its idea is settled. Look at it on screen as a visitor would, find what is
unfinished in it, and fix that, once.

**Stays exactly as it is:** the idea, the sections and their order, how each is laid out, what every
picture shows, what moves, the words, the typefaces and the colours of the look, save that a text
colour too weak to read takes a deeper or paler step of itself, or the tint named below. Make no new
picture, and add no section, effect, decoration or motion. A fault that only a change to one of
these would solve is left, and named in your return. **What is meant is no fault**, though a line
below would call it one: what the page's card names, and whatever a visitor would take as intended.

**Look for** what slipped:

- **Spacing** — tight inside a group, generous between groups; a heading stands nearer to what it
  heads than to what comes before it; the same job has the same gap.
- **Alignment** — two edges near each other are exactly in line or clearly apart; things that stand
  side by side as equals share a size and a baseline.
- **Contrast** — body text at least 4.5:1, large text and controls 3:1, over a picture too. Grey
  text that looks washed out on a coloured ground takes a tint of the ground or of the main text.
- **Text** — heading, text and label are told apart at once, by size, weight or colour; nothing
  meant to be read is too small; running text has at most 75 characters a line; no heading breaks
  badly or leaves a word alone by accident.
- **Pictures** — what a picture is there to show can be made out at its size, and nothing a visitor
  would want whole is cropped, covered, blurred or squeezed.
- **Small parts** — icons in one style and weight; buttons and links with a hover and a visible
  keyboard focus; nothing that runs over its edge or into its neighbour so that either is harder to
  read or use.

Work in one go, at the judging viewport, the first of the wide ones and the phone's: look at every
window, write down the faults a visitor would notice, fix them together, then look once more at what
you changed and mend only what your own fixes broke or missed. A part that is right is left alone.
