# The product facts, and how they are kept

The product facts (`surfaces.<s>.records.facts`, `product-facts.md`) are what every page of the
site is written from: what the product does, its price, what it never does, its benefits and their
ranking, the numbers a page may state. Setup writes the file (`docs/site/setup.md`), and the
catch-up brings it up to date together with the pages that state it (`docs/site/sync.md`); both
follow this file. Sessions working on the product never edit the facts: each would draw its own
line between a feature and a detail, so the file would bloat and still go stale.

Every other run reads the facts as they stand and reports their staleness. What one adds to them
with its build is only what it found them to lack before it argued a page: a visitor's
frustration, and the selling points the product's own docs hold (`docs/site/page.md` → 3 → „The
material").

**The code the facts are checked against** is the roots of the project's surfaces of kind `ui`
(`surfaces.<u>.root` of each — the product's own code), read from `design-harness config show` run
without `--surface`. A project with none has the product's code elsewhere, and the stamp is the
owner's dated word.

## What changed

Read the stamp at the top of the facts with `defaults.facts.stampPattern`: its `date` group, and
its `sha` group where the stamp names a commit. From the commit to start at (the catch-up's
`from.sha`, else the stamp's) make two lists, and never the whole diff, which on a busy app is
more than one reader can hold:

```
git log --no-merges --date=short --format='%h %ad %s' <sha>..HEAD -- <the root of each ui surface>
git diff --name-status --find-renames <sha> HEAD -- <the root of each ui surface>
```

A folder that reaches no customer (docs, tests, tooling) is left out of the second with
`':(exclude)<folder>'`. **The lists say where to look; only the code says what is true.** No form
is asked of the project's commit messages: good ones save reading, poor ones cost more of it.

- **What is opened.** Each file among those a customer's experience can come from (a route, a
  screen, a component, its strings, a message or a document the app sends, a plan, a price or a
  limit, a switch that turns a feature on) that was added, deleted or renamed, whatever the
  commits say; and each such file of a commit whose subject says that what a customer can do
  changed, or says too little to judge („wip", „address review"): `git show --name-status
  <commit>` names a commit's files. The rest is set aside.
- **How far it is read.** The diff of those files alone (`git diff <sha> HEAD -- <files>`), and
  the code behind them where that does not settle it, as far as it takes to say what a customer
  can do now and could not before, or the reverse.
- **Every change is confirmed in the code as it is now**, its route or its label looked for and
  found, or for one removed not found: a subject or a diff says what was done on its day, and a
  later commit may have undone it.

No stamp, or a sha the log cannot resolve, means a full re-read: every section of the file is
unverified and checked against the code.

**Where the facts hold a „Read from" line**, what it names is read too (as `docs/site/page.md` → 3
→ „The material" reads it), and a capability it states that the facts lack, or state otherwise, is
a change, its file beside it.

## Only what a visitor would notice

Put every change through one test: **would it change what a visitor believes about the product, or
what a page may say?** A change passes when it is one of these:

- a capability a customer did not have before, or one removed;
- a change to how an existing capability works that a page states (an export's contents, what a
  message says, a deadline the product counts);
- a renamed label that the file quotes;
- a changed count among the checkable numbers;
- a change to the plans or the price;
- a change of what a visitor can do today (the „Stage" line under the stamp): they can start using
  the product, where they could only ask for access or join a waitlist, or the reverse;
- a frustration of a visitor's that the owner gives, as a voice digest's report names it
  (`docs/site/voice.md` → „Step 4 — Report").

It fails, and is dropped without a line, when it is a refactor, a bug fix, a performance or test
change, a copy tweak inside the product that the file does not quote, a design run on a product
screen, a migration with no new capability, a change to which customers see a screen or to how a
screen is laid out, or a change to internal tools or tooling. A sentence of the file such a change
makes false is still corrected, by removing the mechanics rather than restating them.

**For a new capability, read its plan for the why.** A commit says what changed, not why a
customer needed it, and the why is what makes a benefit's outcome. Look for the project's written
plan or design note of the change: a file the commit adds or changes under the folder where the
project keeps them, one that landed in a nearby commit, or a search of that folder for a term from
the commit subject. From it take only the problem the customer had and what they did before. A
plan is a historical record: every fact taken from one is confirmed in the code before it reaches
the file, and a plan's scope, phases, and anything it deferred or excluded are never read as what
the product does. Where no plan is found, the why is drafted from the commit and the code alone,
and the report says so.

## What the file already says is checked

- **Every quoted label and every cited path** in the file: search the code under the `ui`
  surfaces' roots for each label the file quotes as the product's own, and check each path it
  cites exists. A label assembled from parts is an expected miss — confirm it by reading its
  source. A renamed label gets its new wording; a moved path its new home.
- **A capability the code lacks** goes, save while the product is not open yet
  (`docs/site/records.md` → „A product not open yet") and no commit took it out: the facts may
  then name it before its code is written, so it stays, and the report asks whether it is still
  coming. Whether a commit took it out is searched for, since the lists above open too little to
  show it: `git log --oneline -S'<term>' -- <the root of each ui surface>` for each term its code
  would hold (a label the facts quote, its route, its name in the code's language) lists the
  commits that added or removed that term, and one whose diff deletes what let a customer do it
  took it out. None found means none did.
- **The checkable numbers**, recounted by hand from the code against the file's „Checkable
  numbers"; a number that cannot be counted from here is named in the report as unverified, never
  kept silently. No command of the project's is run to count them. With no `ui` surface, each
  number has the source the file gives it.

## How a line is written

- **One bullet per capability**, in its section, in the file's register: what the product does,
  with the product's real label in the site's language (`surfaces.<s>.language`), and a source
  path where the file cites them.
- **A moment only when it makes a benefit concrete.**
- **No implementation detail** beyond the source path: no step ids, columns or components.
- **No product mechanics a visitor never sees on a page:** which customers a screen appears for or
  what stays hidden until when, how a screen is laid out (tabs, drawers, a pager, the order of its
  sections), and how one screen leads to another. Real labels, what a feature does, and the screen
  a moment happens on stay.
- **Never a word about build state.** A feature is described as what the product does, in the
  present tense, whatever the „Stage" line says. The file never says unfinished, coming, behind a
  flag or in testing, so no page can repeat it.
- **The „Stage" line** under the stamp says what a visitor can do today, for the whole product
  (`docs/site/records.md` → „A product not open yet"). It is written only on the owner's word:
  „Stage: launched, `<date>`.", „Stage: early access, `<date>`. A visitor asks for access and cannot
  start alone yet." or „Stage: waitlist, `<date>`. A visitor leaves their address and cannot start
  alone yet."
- **The „May be shown" line** names the real things the product made that a picture of the site may
  show, each with its path or address, in the form `docs/site/setup.md` → „S2 — The records" gives.
  A thing is added to it only on the owner's word. A file without one is an older one: a run then shows what
  the project's own files hold of them. „What the product makes in a run", in an older line, names nothing.
- **A guess keeps its mark**: „(drafted by Claude, `<date>`)", or „(proposed, picked by the owner,
  `<date>`)" in an older file, stays until the owner restates the line, names it as confirmed, or a
  voice digest confirms it; then the mark goes.
- **Benefits and their ranking change only with the owner's word**, save a benefit left with
  nothing behind it, which goes, and one that would be untrue, which is corrected. A new benefit
  or a re-ranking the run finds worth having is proposed in the report.
- **A removed capability is removed everywhere it is stated:** its bullet, every benefit and
  moment that names it, and the checkable numbers.
- **An open slot stays open** until the owner fills it: a line under „Open — needs the owner"
  leaves that list only with the owner's text in its place, save a visitor's frustration (below).

## A visitor with no frustration

Where „What the visitor has today, and what they believe" says what a visitor does today and holds
no complaint of theirs about it, the line is drafted by setup, or by a run about to argue a page,
from that visitor's own lines and the file's paragraph: **what is wrong with the result today's
way leaves them with, as the people it is for see it, and what that costs them** (the client
queries the invoice and pays late), before the effort it takes (the hours, the rounds, not knowing
what is wrong), given after it where today's way plainly costs it. What the visitor does, told
without a complaint, is today's way and no frustration: a file that says only that they go round
after round and settle has none yet, and one that says they are tired of the rounds has one. It is
said as they would say it to a colleague, never a judgement of another product's quality and no
number the file does not hold, ending „(drafted by Claude, `<date>`)".

It goes after what the visitor does today, in the form the section's other lines take, or in the
place of an Open line there, which leaves the „Open" list with nothing in its place but „None."
where it was the last. The file's opening is brought in line with it: what it says of the mark
„(drafted by Claude, `<date>`)", or, in a file that says nothing of it, a sentence added there,
reads that the line is a guess of Claude's, drafted by setup or a later run, which a page builds
on and which is not the owner's word. A frustration the file gives, in whatever words, is left as
it is; and where the section does not say what a visitor does today, nothing is drafted for them.
A frustration the owner gives goes in in their words, with no mark, beside any the file gives and
in place of a draft of Claude's it corrects.

## The stamp

Once the changed lines are in the file:

- **The stamp moves** to today's date, in the form `defaults.facts.stampPattern` matches: with a
  `ui` surface, the commit the check covered (`Verified against the code: <date>, at commit
  <sha>.`), also where the check found nothing to change in the facts but the pages change; with
  none, the owner's dated word (`Verified by the owner: <date>.`), and only where the owner has
  said what holds. Check that the new line matches the pattern and carries the `sha` group where
  there is a `ui` surface.
- **The line of each site** under the stamp („Site `<s>` checked against these facts: …") says what
  that site's pages were checked against: only the catch-up of that site moves it.
- **The labels, paths and numbers are checked once more** (above); every checkable number must
  hold.

## No file yet

Where there is no file at `surfaces.<s>.records.facts`, it is written, and the checks above start
from it:

- **From `setup/templates/product-facts.template.md`**, every slot filled in the form
  `docs/site/setup.md` → „S2 — The records" gives it. In place of setup's interview it rests on
  the site's `PRODUCT.md`, the persona cards, what the owner said (a fact they state is written as
  the owner's word) and, where there is a `ui` surface, its code: what a customer can do, with the
  product's own labels. It never rests on the site's pages, which may be what is out of date.
- **The paragraph** is written from `PRODUCT.md` and the code: what the product is, what it does
  and for whom.
- **What is a judgement about selling** — what a visitor does today, what frustrates them, why
  they say no, the benefits — is taken as `PRODUCT.md`, a card or the owner states it, with the
  mark it carries there or none. Only what none of them states is drafted, as setup drafts it, and
  marked „(drafted by Claude, `<date>`)".
- **The „May be shown" line** is left out, unless the owner said what may be shown: a creation asks
  for it where it is missing (`docs/engine/create.md` → „2 — Setup").
- **A fact none of these holds is left open, never asked and never guessed**: the price, what a
  visitor can do today (the „Stage" line), what the product never does, each a line under „Open —
  needs the owner".
- **The report** says that the file is new, and lists its drafted and its open lines for the owner
  to correct or fill.

## The ranking of the homepage

Where the facts' „Ranking" holds no line for the homepage, the creation that builds the homepage
writes it from the page as built, in the form `docs/site/page.md` → 5 gives; once it is there,
only the owner's word changes it.
