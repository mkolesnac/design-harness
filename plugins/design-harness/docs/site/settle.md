# The settle question

The settle question of the marketing-site procedure: whether the look a design session
built is the site's look from now on, or a page's composition the page's — and what each
answer writes. It is asked once, after the session's corrections to the build and never
earlier in a run: by the site run itself at its end, or when the owner asks for it — in
a creation, by the creation, at the points it names (below, „Who asks it, and when").

**Where it is read.** By a site run at its end, or by a creation (below, „Who asks it, and when"), whose
settings' values are its step-0 `design-harness config show` output (rerun in its
worktree); and by `/design-harness:improve` when the owner's note asks to settle
(`skills/improve/SKILL.md` → „Step 0", item 4), which has checked the settings and
picked the site, and then runs `design-harness config show --surface <s>` itself. Every
tool is called as `design-harness <tool>`, with `--surface <s>` where it takes one
(`docs/engine/steps.md` → 2).

## What the owner's note names

`settle [look | <page>…]` — what the session did: `look` for a session that built a new
candidate look, a page name (a file name under `surfaces.<s>.pagesDir`,
`defaults.indexPage` the homepage) for each page the session ran a page rework on. With
neither, the run reads what the session's site runs did from their reports in the
conversation. `auto` last: an unattended caller (below).

## When it is asked

- **The look.** When the session ran a site run that built a new candidate look — a
  design language the owner picked on its two screens (the look route,
  `docs/site/run.md` → „The routing table") —
  rather than fixes or a build on the current candidate, and the first line of the
  site's `IDENTITY.md` (`surfaces.<s>.records.identity`) reads `look: exploring` as the
  run's tree has it at the run's end — the owner's „new design language" written back
  at step 5 included (`docs/site/run.md` → „The owner's „new design language"").
- **A page.** When the look was already settled before this session and the session ran
  a page rework on a page whose line in `IDENTITY.md` → „Pages" reads `composition:
  exploring` as the run's tree has it at the run's end — a settled line a page rework
  wrote back at step 5 included (`docs/site/run.md` → „Two modes" → „A
  page's own mode") — and it built a whole-page composition the owner picked, or ended
  on „Keep today's page" at the compositions stop or the first-screens stop. A
  whole-site session asks once per
  page it ran a page rework on. A settle that has just settled the look asks no page
  question: every page then starts as `composition: exploring`.
- **In a creation**, apart from these conditions: the look is not asked but settled by the
  creation once its homepage is built; every page it built is asked once the owner says
  the work is done — the homepage, built as the
  look's candidate, and each page whose composition its run took on recommendation —
  as `docs/engine/create.md` → 5 and „The end" say.
- **Not asked** by a session that built no new candidate look and ran no page rework on
  a page whose line reads exploring at the run's end —
  fixes, a picture, a section, a build on the current candidate, a page kept settled —
  that ran on another surface, or — for the look — whose site is already
  `look: settled` as the run's tree has it at the run's end.

## Who asks it, and when

- **The run asks it itself, at its end**: when the owner says the work is done
  (`docs/engine/steps.md` → 8), after any corrections to the build and the learnings
  step 8 files then (`/design-harness:lessons`), before the owner merges the
  run's branch. The run's report (step 7) ends, after the branch, the preview link and
  the lessons line, with one line saying the question comes then, so the owner answers
  after any
  corrections to the build. The run reads this doc and asks its question; nothing else
  asks it in the run's place, save in a creation (below).
- **The owner may ask for it** — `/design-harness:improve <s> settle`, or the same words
  to a session — after a session whose run ended before the owner said the work was
  done: the run reads what the session's site runs did from their reports (or the note)
  and asks as below, in the tree of the run's branch.
- **In a creation** (`docs/engine/create.md`) neither the creation nor the runs it starts
  asks the look's question: the creation settles the look itself once the homepage is
  built, the owner having picked it at the language sheet, and writes what „Settle on this
  look" writes (there, 5); a later word of the owner's asking for other looks reopens it.
  The creation asks each page's question once the owner says the work is done, for every
  page built, in one question (there, „The end"). Each answer writes what this doc says it
  writes.
- **Never under `auto`.** An unattended run asks nothing and writes nothing here: its
  report to the caller returns the question as a decision-stop item
  (`docs/engine/steps.md` → „Unattended runs (`auto`)") — the question, its two options,
  „Keep exploring" as the recommendation, and the rule that only the owner settles the
  look or a page. A part of a creation returns none: its creation asks the question.

## The question

One `AskUserQuestion` call, with exactly two options — save in a creation, whose questions
`docs/engine/create.md` words, with its own options and marks (5 and „The end"): there the
owner has just seen the look or the pages built on their own picks, and the creation goes
on only once the look is settled. „Keep exploring …" comes first and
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
  starting as `composition: exploring` (`docs/site/run.md` → „Two modes" →
  „A page's own mode").

**A page** — the question names the page, or the pages that share its line:

- **„Keep exploring this page"** — the work is kept; the line stays `composition:
  exploring`, and the next run on the page with no note draws new compositions.
- **„Settle this page"** — the work is kept, and from then on a run on the page improves
  it within this composition and argument (the built one, or today's where the owner
  kept it); a new composition takes the owner's „new composition" for it.

## What „Settle" writes

In the run's tree, as a commit on the run's branch after the work (or alone on that
branch where the run built nothing), so the answer is merged with the work — written by
one background agent, the records with Edit and the pictures moved with `git mv`, each
path written out. Where the report has already ended, the run then says in one line
the branch and that commit, for the owner to merge:

- **„Settle on this look":** set the first line of `IDENTITY.md` to
  `look: settled <today>` and put the owner's answer under it as the owner's words
  („Settle on this look", plus any note they typed); reword the file's „current
  candidate" passages to say the look is settled, its fixed-core values now the fixed
  core and its other treatments its examples (`docs/site/look.md` → 3a); set every row
  of „Pages" to `composition: exploring`, since a page settled under an earlier look is
  open again under this one; move (`git mv`) this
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
  `composition: settled <today>` (a page with no row there, `composition: exploring` until
  now, is given one, its page and its path as „Pages" lays a row out) and add the owner's answer as the owner's words in the
  row (plus any note they typed); move (`git mv`) the built composition's pictures from the
  gallery's `liked/` into its `approved/` folder, with their rows in its `README.md`.
  Pages that share one row settle together.

**The product facts' ranking.** On „Settle this page" for the homepage
(`defaults.indexPage`), or „Settle on this look" by a run that built the homepage, the
product facts' „Ranking" (`surfaces.<s>.records.facts`) is read for the homepage's line
(`- index: …`). The homepage's order is the order in which the page first states each
benefit, read from the hero's headline and lead down through its sections, by its number in
the facts; a headline that promises the finished thing and states no one benefit is passed
over, a benefit the page never states is left out, and is no difference.
- **None set** (the section says „None yet", or names other pages only): the same agent
  writes it in that order, `- index: B<n>, B<n>, … (from the homepage the owner
  settled, <today>)` on „Settle this page", or `(from the homepage built in the look
  the owner settled, <today>)` on „Settle on this look", any „None yet" sentence
  removed. Beside what a run found the facts to lack before its arguments, and a drafted
  frustration the owner corrected or struck there (`docs/site/page.md` → 5), this is the one edit a design run makes to the facts: the settle answer is the
  owner's yes to that order, or to the homepage built in the look it settles, and the
  stamp does not move.
- **Set, and the settled homepage orders the benefits differently:** the answer writes
  nothing to the facts: the run names the difference in one line after the answer,
  beside the branch and the commit (above), with `/design-harness:improve <s> refresh
  the facts`, which the owner starts to bring the order there with their yes. No run
  starts it.

## What „Keep exploring" leaves

Nothing changes beyond what the build already recorded: the line stays as it was
(`look: exploring`, or the page's `composition: exploring`), the candidate stays
recorded as `docs/site/look.md` → 3a → „Recorded when the owner has a candidate built"
says, and its pictures stay in `liked/`. Merging the run's branch alone settles
nothing. Where the run built and committed nothing on its branch, it then offers in one
line to remove its worktree (`ExitWorktree`).
