---
name: site-settle
description: "Use at the end of a marketing-site design session (design-harness), or when the owner asks for it, to ask the owner whether to settle the site's look after a run that built a new candidate look, or a page's composition after a page rework on a page still being explored — and to write what the answer settles in the site's records and calibration gallery. Never asked in an unattended (auto) run."
argument-hint: "[<surface>] [look | <page>…] [auto]"
---

# /design-harness:site-settle

The settle question of the marketing-site procedure: whether the look a design session
built is the site's look from now on, or a page's composition the page's — and what each
answer writes. It is asked once, after the session's corrections to the build and never
earlier in a run: by the site run itself at its end, or by the owner starting this skill
(below, „Who asks it, and when").

**Where things are.** This skill belongs to the `design-harness` plugin, whose root is
`${CLAUDE_PLUGIN_ROOT}`; every `docs/…` and `skills/…` path in this file is under that
root (`design-harness docs path <name>` prints a doc's absolute path). The settings'
values are the calling run's step-0 `design-harness config show` output (rerun in its
worktree). Started on its own by the owner, it first checks the settings as
`skills/site-improve/SKILL.md` → „Step 0 — the settings and the three inputs", item 1,
says (`design-harness config check`; where the file is missing, version 1 or stale,
`design-harness setup --dry-run --json`, one question per surface, then
`design-harness setup --yes --set …`), then runs `design-harness config show --surface
<s>` itself. Every tool is called as `design-harness <tool>`, with `--surface <s>` where
it takes one (`docs/engine/steps.md` → 2).

## Arguments

`[<surface>] [look | <page>…] [auto]` — the surface (the settings' one surface of kind
`site` where none is named), and what the session did: `look` for a session that built a
new candidate look, a page name (a file name under `surfaces.<s>.pagesDir`,
`defaults.indexPage` the homepage) for each page the session
ran a page rework on. With neither, the skill reads what the session's site runs did
from their reports in the conversation. `auto` last: an unattended caller (below).

## When it is asked

- **The look.** When the session ran a site run that built a new candidate look — a
  design language the owner picked on its two screens (`/design-harness:site-look`) —
  rather than fixes or a build on the current candidate, and the first line of the
  site's `IDENTITY.md` (`surfaces.<s>.records.identity`) reads `look: exploring` as the
  run's tree has it at the run's end — the owner's „new design language" written back
  at step 5 included (the skills' „Two modes").
- **A page.** When the look was already settled before this session and the session ran
  a page rework on a page whose line in `IDENTITY.md` → „Pages" reads `composition:
  exploring` as the run's tree has it at the run's end — a settled line a page rework
  wrote back at step 5 included (`skills/site-improve/SKILL.md` → „Two modes" → „A
  page's own mode") — and it built a whole-page composition the owner picked, or ended
  on „Keep today's page" at the compositions stop or the first-screens stop. A
  whole-site session asks once per
  page it ran a page rework on. A settle that has just settled the look asks no page
  question: every page then starts as `composition: exploring`.
- **Not asked** by a session that built no new candidate look and ran no page rework on
  a page whose line reads exploring at the run's end —
  fixes, a picture, a section, a build on the current candidate, a page kept settled —
  that ran on another surface, or — for the look — whose site is already
  `look: settled`.

## Who asks it, and when

- **The run asks it itself, at its end**: when the owner says the work is done
  (`docs/engine/steps.md` → 8), after any corrections to the build and the learnings
  step 8 files then (`/design-harness:design-lessons`), before the owner merges the
  run's branch. The run's report (step 7) ends, after the branch, the preview link and
  the lessons line, with one line saying the question comes then, so the owner answers
  after any
  corrections to the build. The run reads this skill and asks its question; nothing else
  asks it in the run's place.
- **The owner may start it**, by name, after a session whose run ended before the owner
  said the work was done: it reads what the session's site runs did from their reports
  (or its arguments) and asks as below, in the tree of the run's branch.
- **Never under `auto`.** An unattended run asks nothing and writes nothing here: its
  report to the caller returns the question as a decision-stop item
  (`docs/engine/steps.md` → „Unattended runs (`auto`)") — the question, its two options,
  „Keep exploring" as the recommendation, and the rule that only the owner settles the
  look or a page.

## The question

One `AskUserQuestion` call, with exactly two options. „Keep exploring …" comes first and
carries the mark „(Recommended)", unless the owner has said in their own words — not by
a pick at a stop — that they want this look or this page kept as it stands: then
„Settle …" comes first, carries the mark, and quotes those words in its description. A
„Keep today's page" picked at the compositions or first-screens stop keeps the page for
that run and is not such a word. Both keep the work: never offer „throw it away" here —
the owner has said the work is done. Either way the work stays committed on the run's
branch, which the owner merges with the project's own workflow; the run never merges.

**The look:**

- **„Keep exploring — keep it as a candidate"** — the work is kept; the first line stays
  `look: exploring`, `IDENTITY.md` records what was built as the current candidate
  (`docs/site/look.md` → 3a → „Recorded when the owner has a candidate built"), and the
  next whole-site run renders new variants.
- **„Settle on this look"** — the work is kept, and from then on its fixed core
  (`IDENTITY.md` → „Fixed and open") binds every page and site runs render no new design
  language; each page's argument and composition keep a mode of their own, every page
  starting as `composition: exploring` (`skills/site-improve/SKILL.md` → „Two modes" →
  „A page's own mode").

**A page** — the question names the page, or the pages that share its line:

- **„Keep exploring this page"** — the work is kept; the line stays `composition:
  exploring`, and the next run on the page with no note draws new compositions.
- **„Settle this page"** — the work is kept, and from then on a run on the page improves
  it within this composition and argument (the built one, or today's where the owner
  kept it); a new composition takes the owner's „new composition" for it.

## What „Settle" writes

In the run's tree, as a commit on the run's branch after the work (or alone on that
branch where the run built nothing), so the answer is merged with the work:

- **„Settle on this look":** set the first line of `IDENTITY.md` to
  `look: settled <today>` and put the owner's answer under it as the owner's words
  („Settle on this look", plus any note they typed); reword the file's „current
  candidate" passages to say the look is settled, its fixed-core values now the fixed
  core and its other treatments its examples (`docs/site/look.md` → 3a); set every row
  of „Pages" to `composition: exploring`, since a page settled under an earlier look is
  open again under this one; move this
  look's pictures from the calibration gallery's `liked/` folder
  (`surfaces.<s>.records.calibration`) into its `approved/` folder, and their rows in the
  gallery's `README.md` under „approved/". The mode is stated in one place, the identity
  record's first line: grep the site's `PRODUCT.md` (`surfaces.<s>.records.product`),
  `DESIGN.md` (`surfaces.<s>.records.design`), the files its „Design-run instructions"
  name, the gallery's `README.md` and the site's source
  (`surfaces.<s>.srcGlob`: the pages' header comments, the stylesheet's head comment)
  for „explor" and „candidate", and reword any sentence that says the look is still
  being chosen as a fact of today.
- **„Settle this page":** set that row's mode in `IDENTITY.md` → „Pages" to
  `composition: settled <today>` and add the owner's answer as the owner's words in the
  row (plus any note they typed); move the built composition's pictures from the
  gallery's `liked/` into its `approved/` folder, with their rows in its `README.md`.
  Pages that share one row settle together.

**The product facts' ranking.** Where the settled homepage orders the benefits
differently from the product facts' ranking (`surfaces.<s>.records.facts` → „Ranking"),
the answer writes nothing to the facts: the report names the difference in one line and
`/design-harness:site-facts`, which the owner starts to bring the order there with their
yes. No run starts it.

## What „Keep exploring" leaves

Nothing changes beyond what the build already recorded: the line stays as it was
(`look: exploring`, or the page's `composition: exploring`), the candidate stays
recorded as `docs/site/look.md` → 3a → „Recorded when the owner has a candidate built"
says, and its pictures stay in `liked/`. Merging the run's branch alone settles
nothing.
