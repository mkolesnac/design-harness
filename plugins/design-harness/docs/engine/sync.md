# A sync — what exists, brought back in step with the product

Read by `/design-harness:improve` where its arguments ask for nothing
or tell news of the product (`skills/improve/SKILL.md` → „A sync, or a design run"), from
there to its end. The app
goes on changing after the site and the README are written. The owner types the command
alone, once the app has moved on: what changed, what of it matters to a visitor or a
newcomer and where the site and the README say it are found by the run, in the code and on
the pages. It asks only what neither can answer, in one call for each site and none for a
README (an app whose code is in another repository takes one more, for what changed, and a
sync that was cut short one first, whether to go on with it; a site or a README named that is made and not set up yet has its setup's questions first, `docs/engine/setup.md`), and it leaves its work on one branch,
merged into the owner's when it reports (`docs/engine/steps.md` → 7 → „The merge").

**It is no design run**: it draws nothing and scores nothing, and of `docs/engine/steps.md`
it follows only what it names.

## What a sync covers

- **No surface named** — every marketing site of the project that is made and set up, one after
  another, then every README that is (the surfaces of kind `readme`).
- **A site or a README named** — that one alone, where it is made, set up first where it is not yet
  (`skills/improve/SKILL.md` → „A surface not set up yet"); by a plain word (`site`, `readme`), every one
  of that kind.
- **News of the product** („the export is gone") is one more change to look for at Step 1 and
  to answer in the report, never a limit on what is read or which pages change, and the run
  goes on even where git shows no change. „What the owner typed" below and in
  `docs/site/sync.md` is this news; a command with no request types none.
- **`auto`**, as the last word — an unattended caller: nothing is asked, and what only the
  owner can decide is returned as a decision-stop item (`docs/engine/steps.md` →
  „Unattended runs (`auto`)").

**What it leaves out is said in one line**, before it starts: a site or a README
still to be made (`skills/improve/SKILL.md` → „A sync, or a design run"), naming the
command that makes it (`/design-harness:create-site`, `/design-harness:create-readme`);
one that is there and not set up yet, where no surface was named, naming
`/design-harness:improve <s>`, which sets it up first;
and, where no surface was named, each `ui` surface, since a sync does not check an app's
screens, naming `/design-harness:improve <u>`, the run that judges the whole app.

The settings are checked, the surfaces known and an unfinished sync asked about before this
doc is read (`skills/improve/SKILL.md` → „Step 0", items 1 and 2). A project with no
site and no README that is made and set up (`skills/improve/SKILL.md` → „A sync, or a design run")
has nothing to sync, and neither has news that names only a site or a README still to be made:
where news of the product brought the run here, it says so in one line, naming
`/design-harness:create-site` or `/design-harness:create-readme` for what is still to be made,
and ends.

## The order

The sites first, each through `docs/site/sync.md` from its Step 0 to its Step 7; then each
README, through `docs/readme/sync.md`; then the end, once. All of it works in one worktree,
which the first part that has something to do enters, and on one branch. A part that ends at
its Step 0 with one line (nothing changed, no product facts, an update that waits) ends that
part alone: the next goes on. **One waiting branch can hold several parts.** Every part's
`sync-check` row is read before the first begins: where one part goes on from `waiting`, every
other part this sync covers whose row names the same branch goes on too, whatever its
`commits`, since this sync's branch replaces the whole of that one. Where that branch also
holds the update of a part this sync does not cover, the report says so. The sites come first because their product facts are what the
README's features are checked against.

**The end** is `docs/site/sync.md` → „Step 8 — Record, report, and what comes next", for the
whole sync: one report, the sites' parts before the README's; one branch; „nothing to
change" only where no part committed anything; the everyday sections `config show` warns of,
written in a commit of their own before the report where a part did
(`docs/engine/steps.md` → 5 → „The everyday sections"); and the design runs the owner asked for, after
the report. **Where no site's part changed anything** (each ended at its Step 0, or had nothing to
change), a server a site's part started is stopped, and that step is taken for the README as it
is for a site: the branch is the one its change is on, the worktree goes where it changed
nothing either, the sync is saved as „8 — Report" and its record closed as that step says;
and the report's link is the README as GitHub shows it, `design-harness md-preview --serve` started as `docs/readme/core.md` → 1 says, its port the one `design-harness config show --surface <r> --port auto`, run in the sync's worktree, prints as `port`;
where it cannot be shown (exit 3, the GitHub CLI signed out, or any other failure of it or of
the wait), the sync does not stop and offers no removal of the worktree, and the report says
why in place of the link. Under `auto`, and where the README did not change either, no preview
is started and the report carries no link. **Where every part ended at its Step 0**, their
lines are all the sync says: no preview, no report, no worktree, nothing recorded; a saved run
it had begun is closed (`design-harness run finish`).

## The files a sync reads

1. **`skills/improve/SKILL.md`**, **this doc** and **`docs/engine/saved-run.md`**, at the
   start.
2. **`docs/site/sync.md`** — the procedure, followed from its Step 0 to its Step 7 for each
   site, its Step 8 once, at the end.
3. **`docs/engine/steps.md`** → „Who does what", 0, 1, 3 → „Assessment B —
   detector and browser evidence" (for the detector's `--rules-off` list), 5 and 7, and **`docs/site/facts.md`**,
   before its Step 1.
4. **`docs/site/core.md`** → 1 → „The dev server", before its Step 2; **`docs/site/run.md`** →
   „The scope", for a design run's page, **`docs/site/core.md`** → 3 → „The copy path", and
   **`docs/site/records.md`** → „The code's rules", before its Step 5; core's 3 → „The
   „Refuse" list on this site" and the site's `IDENTITY.md`, before its Step 6, for the
   detector findings the site's procedure exempts; core's 6 → „What stands
   for each page outside the site is checked", before its Step 7, where a page's tags name a
   `share/` picture; **the site's
   „Design-run instructions"** once that procedure's Step 0 has entered the worktree.
5. **`docs/readme/sync.md`**, for a README, with **`docs/readme/core.md`** → its opening, 1,
   2b and 5 → „The pictures", and the README's `PRODUCT.md` and „Design-run instructions".
