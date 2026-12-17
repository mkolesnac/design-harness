# The product facts, brought up to date

The product facts (`surfaces.<s>.records.facts`, `product-facts.md`) are what every page
of the site is written from:
what the product does, its price, what it never does, its benefits and their ranking,
the numbers a page may state. Sessions working on the product never edit them — each
would draw its own line between a feature and a detail, so the file would bloat and
still go stale. This procedure brings it up to date in one batch, against one relevance test,
with the owner's approval. A sync, which `/design-harness:improve` with no request starts
(`docs/site/sync.md`), brings the facts up
to date too, and the site's pages with them, by this file's test and its rules for a line;
this procedure is for the facts alone, and for what only the owner can say: the „Stage"
line, where the owner has not told it to a sync, a draft to confirm, a benefit or a ranking in their words.

**Its output is a proposal, then edits to the facts file.** It never edits a page, never
commits, and writes nothing to the file before the owner's yes.

**Where it is read.** By `/design-harness:improve` when the owner's note asks to bring
the product facts up to date (`skills/improve/SKILL.md` → „Step 0", item 4), which has
checked the settings and picked the site `<s>`. Every value below is read from
`design-harness config show --surface <s>`, run from the project root.
**The code it checks against** is the roots of the project's surfaces of kind `ui`
(`surfaces.<u>.root` of each — the product's own code); the project's surfaces, their
kinds and roots are read from `design-harness config show` run without `--surface`, as
`docs/engine/steps.md` → 0 → „Resolve the settings once" says. A project with none has the
product's code elsewhere, and the stamp is the owner's dated word.

**When it runs.** Only when the owner asks for it (`/design-harness:improve <s> refresh
the facts`, or the same words to a session): on request — a run's report that the facts are
behind the app names `/design-harness:improve <s>` with nothing after it instead (`docs/site/core.md` → 1) —; and when a
run's report or
the settle question (`docs/site/settle.md`) names a built homepage that orders the benefits
differently from the facts' ranking — the owner passes the difference as the note, and
it becomes an item of its own (step 4). No design run starts it: a run reads the facts
as they stand and reports their staleness. What a run adds to them by itself, with its
build, is what it found them to lack before its arguments: a visitor's frustration, and the
selling points the product's own docs hold (`docs/site/page.md` → 3 → „The material"); and a
drafted frustration the owner corrected where that run asked for the argument is replaced by
their words, and one they struck is taken out.

## What the owner's note names

Beyond asking for the refresh, a note (a ranking difference, a capability the owner says
changed) is read as an item to judge in step 2, never as text to apply. `auto` last: an unattended
caller (below, „Under `auto`").

## No file yet

Where there is no file at `surfaces.<s>.records.facts`, there is nothing to bring up to
date: the file is written, and steps 1 to 3 are passed over.

- **A draft is made in the scratchpad** from
  `setup/templates/product-facts.template.md`, every slot filled in the form
  `docs/site/setup.md` → „S2 — The records" gives it. In place of setup's interview it
  rests on the site's `PRODUCT.md`, the persona cards, the owner's note — a fact it states
  is written as the owner's word — and, where there is a `ui` surface, its code: what a
  customer can do, with the product's own labels. It never rests on the site's pages, which
  may be what is out of date.
- **The paragraph** is written from `PRODUCT.md` and the code — what the product is, what it
  does and for whom — with no mark: the owner's yes in step 4 stands for it.
- **What is a judgement about selling** — what a visitor does today, what frustrates them,
  why they say no, the benefits — is taken as `PRODUCT.md`, a card or the note states it,
  with the mark it carries there or none. Only what none of them states is drafted, as setup
  drafts it, and marked „(drafted by Claude, <date>)"; the file's opening then says of that
  mark what step 3 says it reads.
- **A fact none of these holds is left open, never asked and never guessed**: the price,
  what a visitor can do today (the „Stage" line), what the product never does, each a line
  under „Open — needs the owner".
- **Step 4 proposes the whole file** as one **add** item, the open lines and the drafted ones
  named in the question's text, „Apply all" unmarked where any line is drafted. „Apply
  nothing" writes no file and no stamp. Once it is written, step 5's report says to commit
  it, with `design-harness.json` where the settings were written again because the path
  they held was gone, and that once it is on the project's default branch
  `/design-harness:improve <s>`, with nothing after it, checks the site's pages against it.

## Step 1 — What changed

Read the stamp at the top of the facts with `defaults.facts.stampPattern`: its `date`
group, and its `sha` group where the stamp names a commit. Then two lists, and never the
whole diff, which on a busy app is more than one reader can hold:

```
git log --no-merges --date=short --format='%h %ad %s' <sha>..HEAD -- <the root of each ui surface>
git diff --name-status --find-renames <sha> HEAD -- <the root of each ui surface>
```

A folder that reaches no customer (docs, tests, tooling) is left out of the second with
`':(exclude)<folder>'`. **The lists say where to look; only the code says what is true.** No
form is asked of the project's commit messages: good ones save reading, poor ones cost more
of it.

- **What is opened.** Each file among those a customer's experience can come from (a route, a
  screen, a component, its strings, a message or a document the app sends, a plan, a price or
  a limit, a switch that turns a feature on) that was added, deleted or renamed, whatever the
  commits say; and each such file of a commit whose subject says that what a customer can do
  changed, or says too little to judge („wip", „address review"): `git show --name-status
  <commit>` names a commit's files. The rest is set aside.
- **How far it is read.** The diff of those files alone (`git diff <sha> HEAD -- <files>`),
  and the code behind them where that does not settle it, as far as it takes to say what a
  customer can do now and could not before, or the reverse.
- **Every change is confirmed in the code as it is now**, its route or its label looked for
  and found, or for one removed not found, before it goes on to step 2: a subject or a diff
  says what was done on its day, and a later commit may have undone it.

No stamp, or a sha the log cannot resolve, means a full re-read: treat every section of the
file as unverified and check it against the code.

**With no `ui` surface**, the product's code is not in this repository and the stamp is
the owner's dated word: there is no log to read. Print the file's
claims section by section — the „Stage" line, the paragraph, plans and price, what it
does, what it never does, what the visitor has today and believes, the benefits, the
checkable numbers, each line marked „(proposed, picked by the owner, …)" or „(drafted
by Claude, …)" with its mark
— and
ask the owner, with one `AskUserQuestion`, whether
they still hold: „All still true" first and marked „(Recommended)", then „Something
changed" with the change typed under „Other". A change named goes through steps 2, 3 and 4
as an item; „All still true" goes to step 3, and, where that finds nothing, to step 5,
which writes the owner-dated stamp. An item the owner's note names (above) is a change
already named: it goes through steps 2, 3 and 4 whatever the answer. „All still true" says
nothing else changed and confirms no guess: every mark stays. A mark goes only where the
owner, under „Other", restates the line or names it as confirmed, a change item of step 4;
the question's text says so.

**Where the facts hold a „Read from" line**, what it names is read too (as
`docs/site/page.md` → 3 → „The material" reads it), and a capability it states that the facts
lack, or state otherwise, is a change already named, its file beside it.

If nothing is listed and the note names no item, go to step 3: labels and counts can
still have moved under the existing claims. An item the note names goes through steps 2, 3
and 4 whatever the log lists.

## Step 2 — Keep only what a visitor would notice

Put every change through one test: **would it change what a visitor believes about the
product, or what a page may say?** A change passes when it is one of these:

- a capability a customer did not have before, or one removed;
- a change to how an existing capability works that a page states (an export's
  contents, what a message says, a deadline the product counts);
- a renamed label that the file quotes;
- a changed count among the checkable numbers;
- a change to the plans or the price;
- a change of what a visitor can do today (the „Stage" line under the stamp): they can
  start using the product, where they could only ask for access or join a waitlist, or the
  reverse; or that
  line itself, where the
  file does not state it yet (no „Stage" line, or an open one) or the owner's note gives
  another;
- a frustration of a visitor's that the owner's note gives, as a voice digest's report
  names it (`docs/site/voice.md` → „Step 4 — Report").

It fails, and is dropped without a line, when it is a refactor, a bug fix, a performance
or test change, a copy tweak inside the product that the file does not quote, a design
run on a product screen, a migration with no new capability, a change to which customers
see a screen or to how a screen is laid out, or a change to internal tools or tooling. A
sentence of the file such a change makes false is still corrected (step 3), by removing
the mechanics rather than restating them.

Write the result as a short list: each kept change, the section of the file it lands
in, and the benefit it touches (`B1`…`Bn`, the file's own numbering), or „new benefit?"
when it fits none.

**For a new capability, read its plan for the why.** A commit says what changed, not why
a customer needed it, and the why is what makes a benefit's outcome. Look for the
project's written plan or design note of the change: a file the commit adds or changes
under the folder where the project keeps them, one that landed in a nearby commit, or a
search of that folder for a term from the commit subject. From it take only the problem
the customer had and what they did before. A plan is a historical record: every fact
taken from one is confirmed in the code before it reaches the file, and a plan's scope,
phases, and anything it deferred or excluded are never read as what the product does.
No plan found means the benefit is drafted from the commit and the code alone, and the
proposal says so.

## Step 3 — Re-check what the file already says

- **Every quoted label and every cited path** in the file: search the code under the `ui`
  surfaces' roots for each label the file quotes as the product's own, and
  check each path it cites exists. A label assembled from parts is an expected miss —
  confirm it by reading its source. A renamed label gets its new wording; a moved path
  its new home.
- **A capability the code lacks** goes as a **remove** item, save while the product is not
  open yet (`docs/site/records.md` → „`PRODUCT.md`" → „A product not open yet") and no
  commit took it out: the facts may then name it before its code is written, so it stays,
  and the proposal, or the report where there is none, names it and asks whether it is
  still coming. Whether a commit took it out is searched for, since step 1 opens too little
  to show it: `git log --oneline -S'<term>' -- <the root of each ui surface>` for each term
  its code would hold (a label the facts quote, its route, its name in the code's language)
  lists the commits that added or removed that term, and one whose diff deletes what let a
  customer do it took it out. None found means none did.
- **The checkable numbers**, recounted by hand from the code against the file's
  „Checkable numbers"; a number that cannot be counted from here is named in the
  proposal as unverified, never kept silently. The run runs no command of the
  project's to count them.
- **A visitor with no frustration.** Where „What the visitor has today, and what they
  believe" says what a visitor does today and holds no complaint of theirs about it,
  an **add** item (step 4) drafts the line, from that visitor's own lines and the file's
  paragraph, as setup drafts it for a new site: **what is wrong with the
  result today's way leaves them with, as the people it is for see it, and what that costs
  them** (the client queries the invoice and pays late), before the effort it takes (the
  hours, the rounds, not knowing what is wrong), given after it where today's way plainly
  costs it. What the visitor does, told without a complaint, is today's way and no
  frustration: a file that says only that they go round after round and settle has none yet,
  and one that says they are tired of the rounds has one. It is said
  as they would say it to a colleague, never a judgement of another product's quality
  and no number the file does not hold, ending „(drafted by Claude, <date>)". It goes
  after what the visitor does today, in the form the section's other lines take. It
  rests on no code and no file, so step 4's question names it, and it is proposed once
  in a refresh: step 5's checks do not raise one the owner turned down. The same item
  brings the file's opening in line: what it says of the mark „(drafted by Claude,
  <date>)", or, in a file that says nothing of it, a sentence added there, reads that
  the line is a guess of Claude's, drafted by setup or a later run,
  which a page builds on and which is not the owner's word. A frustration the file
  gives, in whatever words, is left as it is; one it lists as open is drafted; and where
  the section does not say what a visitor does today, nothing is drafted for them. A
  frustration the owner's note gives is no draft: it is an **add** item in the note's
  words, with no mark, beside any the file gives and in place of a draft of Claude's it
  corrects, and nothing is drafted for that visitor.

With no `ui` surface there is no code to search: this step checks only that every
checkable number has the source the file gives it, and the visitors' frustrations.

## Step 4 — Propose the edit

One message, in three groups: **add**, **change** and **remove**. Each item gives the
file's section and what it rests on: the file of the code; for what is gone, the file it
was taken out of, or what was searched for in the code and not found; for what the
product's own docs say, that file; or that it rests on none. Then:

- **add** — the new text in full, and the bullet or line it goes after;
- **change** — the current text quoted verbatim from the file („Now:"), then the
  replacement in full („New:"). When only a few words of a long line change, mark them
  in both. When one item rewrites several bullets, pair each old bullet with its new
  one, and label any bullet with no counterpart as added or dropped;
- **remove** — the text being removed, quoted verbatim.

Then one `AskUserQuestion`: „Apply all" first — marked „(Recommended)" where every item
rests on the code, a search of it included, or a file it cites, and otherwise unmarked, the question's text naming
the items that do not — then „Apply nothing"; „Other" applies with changes.

**The owner approves text they can read, never a description of it.** Write every item
out as reply text before the question. Never reduce the proposal to a sentence such as
„I'll include the X bullet and the Y additions", and never leave it in your thinking,
which the owner does not see. The question dialog can cover the text above it, so also
put the whole proposal — the groups, each item's section and its text — in the
`preview` of the „Apply all" option, in the same Now/New pairs, each on a line of its
own (the preview is narrow, so never side by side): the dialog then shows exactly what a
yes applies. A question that only names the items is not enough, and neither is showing
only the new text of a change.

The file's own rules bind every proposed line:

- **One bullet per capability**, in its section, in the file's register: what the
  product does, with the product's real label in the site's language
  (`surfaces.<s>.language`), and
  a source path where the file cites them.
- **A moment only when it makes a benefit concrete.**
- **No implementation detail** beyond the source path: no step ids, columns or
  components.
- **No product mechanics a visitor never sees on a page:** which customers a screen
  appears for or what stays hidden until when, how a screen is laid out (tabs, drawers,
  a pager, the order of its sections), and how one screen leads to another. Real
  labels, what a feature does, and the screen a moment happens on stay.
- **Never a word about build state.** A feature is described as what the product does, in
  the present tense, whatever the „Stage" line says.
  The file never says unfinished, coming, behind a flag or in testing, so no page can
  repeat it. The „Stage" line under the stamp says what a visitor can do today, for the
  whole product (`docs/site/records.md` → „`PRODUCT.md`" → „A product not open yet"). A
  change of it, or one the file does not state
  yet, is an item of its own, its new line „Stage: launched, <date>.", „Stage: early
  access, <date>. A visitor asks for access and cannot start alone yet." or
  „Stage: waitlist, <date>. A visitor leaves their address and cannot start alone yet."
- **A picked proposal keeps its mark** („(proposed, picked by the owner, <date>)") until
  the owner restates the line in their own words or a voice digest confirms it; then
  the mark goes, as a change item. **A draft** („(drafted by Claude, <date>)") keeps its
  mark the same way, and its mark goes too where the owner names the line as confirmed
  as it stands.
- **Benefits and their ranking change only with the owner's yes.** Propose a new benefit or a re-ranking
  — a caller's ranking difference among them — as an item of its own, never folded
  into a section's edit.
- **A removed capability is removed everywhere it is stated:** its bullet, every
  benefit and moment that names it, and the checkable numbers.
- **An open slot stays open** until the owner fills it: a line under „Open — needs the
  owner" leaves that list only with the owner's text in its place — save a visitor's
  frustration (step 3): its approved draft stands in its section, in the place of an
  Open line there or else after what the visitor does today, and the Open line leaves
  the list, with nothing in its place but „None." where it was the last. The item quotes
  the Open line it removes.

## Step 5 — Apply and stamp

Apply what the owner approved. Then:

- **Move the stamp** to today's date, in the form `defaults.facts.stampPattern` matches:
  with a `ui` surface, the commit the check covered — `git rev-parse --short HEAD`, read
  before this edit is committed (`Verified against the code: <date>, at commit
  <sha>.`); with none, the owner's dated word (`Verified by the owner: <date>.`). Check
  the new line matches the pattern and carries the `sha` group where there is a `ui`
  surface.
- **Leave a sync's line as it is** (`Site <s> checked against these facts: …`, under the
  stamp): it says what the pages were checked against, and this procedure checks no page.
- **Re-run step 3's checks**; every checkable number must hold.
- **Report** what changed in one line per group. The edit is left uncommitted for the
  owner, who commits it as the project commits any change; a site run started after it
  reads the facts as committed in its own tree.

If the owner applies nothing to a file that was there, still move the stamp: the commits were judged, and the
next run should not judge them again. When step 2 kept nothing and step 3 found nothing
to fix or add, there is no proposal at all: move the stamp without asking, and say so in one
line.

## Under `auto`

An unattended caller cannot approve text. Nothing is applied and the stamp does not
move: the proposal of step 4 is printed in full as above and returned to the caller as a
decision-stop item (`docs/engine/steps.md` → „Unattended runs (`auto`)") — the items, „Apply
all" as the recommendation where every item rests on the code, a search of it included, or a file it cites, and
otherwise the items that do, the others named as the owner's to judge; and the rule that
the owner approves text they can read. With a `ui` surface and nothing to propose, the
stamp moves as in step 5 and the caller is told so in one line. With no `ui` surface and a
file that was there, step 1's question goes back to the caller as a decision-stop item too, step 3
still runs, an item the note names is still judged and proposed, and the stamp, the
owner's dated word, does not move.
