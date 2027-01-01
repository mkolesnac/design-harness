# The last pass — a finished page's small faults, mended once

How the small faults of a new page are mended, once it stands checked and can be used: one look at
the whole page and one round of fixes. Read by the session that makes a new site, before it reports
(`docs/site/create.md` → 8).
The agent that makes the pass reads „One look, one round of fixes" alone.

Derived from Impeccable (github.com/pbakaus/impeccable, skill 4.8.0, Apache-2.0): its checks on a
finished page, chosen and rewritten as the plugin's own text.

## After the report

The owner has the whole site, merged, and uses it while this goes on. Nothing is asked.

1. **The report says so.** Its last line: „I'm now going over every page once more for
   small faults, such as a gap or an edge that is slightly off. It takes about ten minutes. You can
   use the site meanwhile, though the preview may reload by itself, and I merge the fixes when they
   are done." The report is saved with `design-harness run save --step "8 — Report" --goes-on`,
   which keeps the computer awake until the next step is saved.
2. **One agent per page built**, all started in one message, once `design-harness page-text` has
   printed every page's words into a folder. Each gets the section below, its page's address on the
   running server, the page's files, and the site's `CLAUDE.md`. It changes only files no other
   page uses. The homepage's agent alone changes what pages share (the header, the footer, the
   stylesheet, a shared component); the others name a fault they find there. None commits.
3. **Once all are back**, the faults named in shared parts go to the homepage's agent, resumed once,
   which looks at every page its fixes reach.
4. **One check:** the words printed again are the same, no page scrolls sideways (`design-harness
   measure --site <site> --base <the server's address> --pages <every page> --overflow --sweep
   320-1920:8`), and the site's build passes. Where one fails, the files that made it fail go back
   to how they were reported. Nothing is mended a second time.
5. **Committed in one commit, and merged** (`design-harness run merge`). Where the
   owner changed a file meanwhile and the merge stops at it, theirs stands: the pass's changes to
   that file are taken back, and the merge is made once more.
6. **One message to the owner:** in a sentence or two what is better now, on which pages, and that
   it is merged or why not, or that nothing needed mending. A fault that was left is named in
   `run.md` alone. Saved as „9 — The last pass".

**What the owner writes meanwhile** is taken up once the pass is merged and made on top of it, so
their word is the last one. A word that stops the work is followed as `docs/site/create.md` → „The
end" says, save that the pass's uncommitted edits are undone.

## One look, one round of fixes

The page is finished and its idea is settled. Look at it on screen as a visitor would, find what is
unfinished in it, and fix that, once.

**Stays exactly as it is:** the idea, the sections and their order, how each is laid out, what every
picture shows, what moves, the words, the typefaces, how surfaces, borders and corners are made, and
the colours of the look, save that a text colour too weak to read takes a deeper or paler step of
itself, or the tint named below, and that a picture and what hides part of it by accident are moved
apart. Make no new picture, and add no section, effect, decoration or motion. A fault that only a
change to one of these would solve is left, and named in your return.
**What is meant is no fault**, though a line below would call it one: whatever a visitor would take
as intended. What the page shows decides that, never a name or a remark in its code.

**Look for** what slipped:

- **Spacing** — tight inside a group, generous between groups; a heading stands nearer to what it
  heads than to what comes before it; the same job has the same gap.
- **Alignment** — two edges near each other are exactly in line or clearly apart; things that stand
  side by side as equals share a size and a baseline.
- **Contrast** — body text at least 4.5:1, large text and controls 3:1, over a picture too. Grey
  text that looks washed out on a coloured ground takes a tint of the ground or of the main text.
- **Text** — heading, text and label are told apart at once, by size, weight or colour; texts that
  do the same job have one size, and sizes that are nearly alike become one; nothing meant to be
  read is under 13 px, save in the picture of an example or of a product's screen; running text has
  at most 75 characters a line; no heading breaks badly or leaves a word alone by accident.
- **Pictures** — what a picture is there to show can be made out at its size, and nothing a visitor
  would want whole is cropped, covered, blurred or squeezed. Where something lies over part of a
  picture and it looks like a slip, as when what stands next to a row of pictures runs over one of
  them and not the others, the two are moved apart at every width; moving only a small part out from
  under it leaves the fault.
- **Small parts** — icons in one style and weight; buttons and links with a hover and a visible
  keyboard focus; nothing that runs over its edge or into its neighbour so that either is harder to
  read or use.

Work in one go, at 1366 × 768, 1920 × 1080 and 390 × 844: look at every window, write down the
faults a visitor would notice, fix them together, then look once more at what you changed and mend
only what your own fixes broke or missed. A part that is right is left alone.
