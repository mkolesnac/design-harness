# The site brought back in step with the app

The app goes on changing after the site is built: a capability is added, works
differently, or goes, often in sessions whose owner never hears of it. This procedure
finds what changed, and brings the product facts and every page that states them up to
date in one pass, on one branch. The owner types `/design-harness:improve` and nothing
after it: where the app's code is in the project, what changed is read from it and never
asked of them.

**Its output is a branch** holding the facts, the pages and the records they take with
them, merged into the owner's branch when it reports (`docs/engine/steps.md` → 7 → „The
merge"): unlike a refresh of the facts (`docs/site/facts.md`), which asks before it writes, a
sync shows its changes as a finished result, which the owner corrects by asking, or undoes by
reverting its commits. What no code can
decide — whether a new capability gets a place of its own on a page, a page or a customer's
quote that goes, a picture or an interactive element to make again — is asked (Step 4).

**It is no design run.** It draws nothing, scores nothing and keeps every page's look,
composition and argument: it changes sentences, takes out what is no longer true, and
adds a line where a section takes one as built. Anything larger is a design
run, which it starts for the owner with the note written (Step 8).

**Where it is read.** By a sync (`docs/engine/sync.md`), once `/design-harness:improve` has
checked the settings and the sites are known; every step below is taken for one site `<s>`,
and each further site is taken after it, in the same worktree. Every value is read from
`design-harness config show --surface <s>`. „The app" is the code under the roots of the
project's `ui` surfaces (`surfaces.<u>.root`, from `config show` run without
`--surface`). What `docs/engine/steps.md` → „Who does what" says of agents — the three
rules every prompt carries, the two worktree rules, the short return, the wait on their
notices — holds here, and so does its 0 → „The surface's own rules": the site's
„Design-run instructions" bind the whole sync, a rule under `### 2 — Capture` at Steps 2
and 7, under `### 5 — Build` at Step 6, under `### 3 — Diagnose` only the detector checks
it switches off, at Step 6's two detector runs, under `### 6 — Verify` at Step 7 where the part it
names was touched, under `### 7 — Report` at Step 8; a rule under any other step binds no
step here. The everyday section of the site's `CLAUDE.md`, which sends new copy to a design
run, is passed over, as a design run passes over it.

## Step 0 — Is there anything to do, and where

Run `design-harness sync-check --surface <s> --json` and read the site's row. Its `branch`
is the project's default branch, by the remote's copy (`origin/…`) where the clone's own is
only behind it, and `commit` that branch's commit: **what is on it is what the
site is held to**, released yet or not; work on another branch is not looked at. Its `from` is what the pages on
that branch were last checked against, and where Step 1 starts reading. By its `status`:

- **`in-step`** — say in one line that nothing in the app changed since `last.date`, and
  end: no worktree, no question.
- **`behind`** — the same, and say that the copy of the project this session sits in (its
  worktree, where it sits in one) lacks the product facts last brought up to date on
  `branch`, which has to be brought into it before a design run.
- **`no-facts`** — say in one line that the site has no product facts on the default branch to
  check against, name `/design-harness:improve <s> refresh the facts`, and end.
- **`waiting`** — an earlier sync's branch is not merged. With `commits` 0, merge it
  as `docs/engine/create.md` → 0, item 2 merges a branch kept („Keep that one"), say in one
  line that it is merged, or why not with the branch's name, and end; under `auto` nothing is
  merged (`docs/engine/steps.md` → 7 → „The merge"): the sync goes on as below, and its report
  to the caller says that its branch replaces the waiting one, which is left unmerged for the
  owner. Otherwise go on: this sync starts from the default branch again, reading from `from`, so
  it finds what that one found, and the report says that its branch replaces that one.
- **`never`, `changed`, `facts`, `aged`** — go on.

Where the owner told news of the product, `in-step`, `behind` and `waiting` go on too: what
they noticed is looked for, whether git shows a change or not.

With `planned` true (the product is not open yet, `docs/site/records.md` → „`PRODUCT.md`"
→ „A product not open yet") the facts may name a capability before its code is written:
one the code lacks, that no commit took out, stays in the facts and on the pages (Step 3),
and the report asks the owner whether it is still coming (Step 8); one found in the
code is written as the file writes the others. The report then says that once a visitor
can start using the product, `/design-harness:improve <s> refresh the facts` brings the „Stage"
line up to date, unless this sync wrote it from the owner's news (Step 4).

**Start saving** as `docs/engine/saved-run.md` → „Saving as the run goes" says, before the
worktree (`--command sync`, the scope every site and README the sync covers, by name), and save after
every step from here on, each named with its site or README where the sync covers more than
one („3 — web: …", „3 — readme: …").

**Enter a worktree** as `docs/engine/steps.md` → 1 → „Isolation" says, named
`sync-<s>` (`sync-<s>-2`, and so on, where that name is taken as that passage tests it), with `commit` in place of the commit the session sits on. A session that sat in a
worktree before the sync began works there as it is, unless that is an earlier sync's worktree, and
its `git rev-parse --short HEAD` then stands for `commit`: the report says so. Where that
tree lacks a commit of `branch` to the facts (`git log --oneline HEAD..<branch> --
<the facts' path>` lists one), this site's part ends here in one line instead, as a part that ends at its
Step 0 does (`docs/engine/sync.md` → „The order"; where every part ended so, its „The end"
closes the record): `branch` has to be
brought into this worktree first, since `from` is what newer pages than its own were
checked against, and the changes would read backwards. The site's
„Design-run instructions" and every other record are read in the worktree, once it is
entered: the session's own tree may be older than `commit`. **The commit
checked**, below, is the one the first site's worktree started at, and every further site
keeps it.

## Step 1 — What changed in the app

One background agent reads the app. It is given `from.sha`, the commit checked, the
row's `appRoots` (the app's roots, the sites, the facts and each root's `CLAUDE.md` left out), the site's product
facts and `docs/site/facts.md`, and returns a table.

- **The commits and the changed files say where to look; the code says what changed.** The
  agent makes the two lists of `docs/site/facts.md` → „Step 1 — What changed", from
  `from.sha` to the commit checked over `appRoots`, opens what that step opens and no more,
  follows it wherever in the repository the app calls it, and confirms each change in the
  code at the commit checked. It never reads the whole diff, and no row rests on a commit's
  subject alone.
- **Where `from.sha` is null or the repository no longer has it**, the agent reads the app
  whole: every route, what a customer does there, and the plans.
- **Where either is more than it can read**, it returns its rows with the areas of the app it
  has not read, by folder, and the orchestrator starts one further agent for each, as it was
  started: an area is never passed over in silence.
- **The facts' own change counts too:** `git diff <from.sha> <the commit checked> --
  <the facts' path>`, since a refresh may have brought in what no page says yet.
- **Every label, path and number the facts hold is checked**, as `docs/site/facts.md` →
  „Step 3 — Re-check what the file already says" says; its item on a visitor's
  frustration is passed over, and no draft is written here.
- **Only what a visitor would notice is kept**, by the test of `docs/site/facts.md` →
  „Step 2 — Keep only what a visitor would notice", with the why of a new capability read
  from its plan as that step says; a renamed label passes where the facts, a page or a
  picture of the app shows it. A change of what a visitor can do today passes in either
  direction; a „Stage" line the facts do not state yet is no row of a sync's, which writes
  it only from the owner's news (Step 4): a refresh of the facts writes it
  (`docs/site/facts.md`).
- **Where a record or a doc of the project says otherwise than the code, the code is what is
  true**, and the report names the file.
- **A capability is new only where a customer can reach it:** from the app's navigation or
  a screen they reach, on a plan sold today, with no switch that is off by default, no
  account of the company's own staff, and no placeholder in its place. One that fails is
  **not available yet**: it is named in the report and reaches neither the facts nor a
  page. One that is only not released yet is new all the same: the agent marks each row that
  the repository's own words (a changelog's unreleased part, read for this alone) say is not
  released, the orchestrator each that the owner's words say so of, and the mark changes
  nothing but the report (Step 8). While `planned` is true no row is marked: there is no
  published version to lack one.

Each row: the capability in a visitor's words; **new**, **changed**, **gone** or
**renamed**; the file and line it rests on; the line of the facts it touches, or none; and
for a change, what was true and what is true now. A capability that moved to another
screen or file and does the same is no row.

**What the owner typed**, news of the product, is a row of its own, whatever the code shows. One
the code cannot show (a price set at a payment provider, a feature switched on from a
dashboard) rests on their word, and Step 3 does not ask about it. News that says in so many
words that a visitor can now start alone (Step 4, „A change of what a visitor can do
today") makes `planned` false for this sync from Step 3 on.

**With no `ui` surface** there is no code to read: the step is the question of
`docs/site/facts.md` → „Step 1 — What changed" → „With no `ui` surface", its claims
printed and asked as it says, and each change the owner names is a row resting on their
word. Under `auto` that question is a decision-stop item and the sync goes on with the
facts as they are.

## Step 2 — What the site says, on every page

The site's dev server is found or started as `docs/engine/steps.md` → 1 → „The surface's
dev server" says, with any sample proof off as `docs/site/core.md` → 1 → „The dev server"
says. One background agent, started beside Step 1's and given none of its
work, reads every page: every route under `surfaces.<s>.pagesDir` that serves one, and
every live page of a dynamic route — not a sample.

- **The words** with `design-harness page-text --surface <s> --base <url> --pages <all>
  --out <scratchpad>/pages`: titles, descriptions, headings, text, image descriptions. The
  later screens of an interactive part with `design-harness site-walks`
  (`docs/site/core.md` → 2 → „The interactive parts are sequences"). An interactive element, known
  by its component's header comment, which opens on „Interactive element", is read in its
  component: the words of every state, and the material its comment names.
- **The pictures of the app**, each by its markup, its image description, its provenance
  comment and its sources record (`docs/site/pictures.md` → „Provenance"), with every
  label and state it shows; a picture whose file alone holds them is opened.
- **It returns every claim about the product**, one row each: the page, the section, the
  words verbatim, the file and line that write them — a shared component or a data module
  once, with the pages that show it — and whether it is a sentence, an item of a list, a
  picture, an interactive element (whichever state says it), a section or a page with no other
  subject.

**Four kinds of text are read and never reworded**: a customer's words (a testimonial is
theirs), a dated page (an article, a changelog, a release note: true of its day), a legal
page (terms, privacy, a contract), and who runs the site. A row on one is marked so; where a
change makes it untrue, a customer's quote is asked about (Step 4) and the others go to the
report.

Then the orchestrator lays the two tables side by side: each change beside every claim
that states it, by its meaning and not by its words alone. A claim no change explains,
which the facts do not hold or their „never does" rules out, joins the changes as **in
doubt** — a claim about what the app does, that is: one about the company or its service (a
guarantee, how fast it answers, a person to reach) is `PRODUCT.md`'s („Trust is content",
„Capabilities and Constraints"), not the code's, and is no row; one about the plans (what a
price includes, how it is cancelled) that the facts' „Plans and price" does not hold goes to
the report as a question, since only the owner knows.

## Step 3 — A second reader, before anything is called gone

A capability that moved, was renamed or is built another way looks like one that was
removed, and a page that drops a true selling point costs the owner more than one that is
a week late. So a fresh background agent, which has seen neither table, is given the
app's roots to start from and one list: every row marked new, gone, changed or in doubt,
and two capabilities no change touched, whose answer is known to be yes, in no order and
with no mark. Each is a plain question: „Can a customer of this product <do this> today?",
or, for a changed row, „<How does this work> today?", naming neither the old way nor the
new, and saying that „today" is the code as it stands in this tree, released yet or not. It searches the repository but for what would tell it the answer expected: the sites'
roots, the product facts, the records and the git history. It answers each from the code:
**yes** (or how it works), with the route and how a customer gets there; **no**, with what
it searched for and where; or **unclear**, with why. Beside the rules every prompt carries
it gets nothing else.

- **Gone** stands only on a **no** and, while `planned` is true, only where a commit took the
  capability out, which the orchestrator searches for as `docs/site/facts.md` → „Step 3 —
  Re-check what the file already says" → „A capability the code lacks" says, up to the commit
  checked: one the code never held is no row, nor is a claim of a
  page the facts hold for it, and both go to the report's question. On a yes the row becomes *changed*, or no row where
  the capability does the same as before.
- **New** stands only on a **yes**; **changed** only where the answer describes what the
  row says is true now.
- **In doubt**: a yes lets the page's claim stand, and the facts take it, inside the bullet
  nearest to it where there is one; a no makes it gone, though it may never have been true.
- **Unclear**, or an answer that differs from a changed row, changes nothing, in the facts
  or on a page: it goes to the report with the reason and the pages that state it.

Where either control comes back wrong, the reading is taken once more by another fresh
agent; wrong again, every **gone** row is unclear. With no `ui` surface the step is
skipped: the owner's word is the fact, and a row in doubt goes to the report.

## Step 4 — What each change does to the site

Decide each row, and print the list — the change, what it rests on, what happens on which
page — before anything is asked or built:

| The change | What the sync does |
|---|---|
| **A claim no longer true** | It goes or is corrected, on every page that makes it (save a page whose subject is gone, a door to it and a section about nothing but it, all of which the next row decides): the smallest true sentence where the rest still holds, else the sentence, the list item or the section out. A heading that rested on it takes the true claim nearest to it. |
| **A page with no other subject than what is gone** | Asked (below). Its doors on other pages (a button, a navigation entry, a link whose words name what is gone): where it is taken down, each is taken out with its link (on a page Step 2 never rewords, only its link is led), and any other link to it is led as Step 7 → „The links" says; while it stays, they stay as they are, and so does a section about nothing but the page (a band or a card that leads to it, its heading and lead with it), and the report names them beside the page; where it is taken down, such a section goes whole (on a page Step 2 never rewords, only its link is led). |
| **A customer's quote a change made untrue** | Asked (below): it is never reworded. |
| **A capability that works differently, or is renamed** | The words that state the old way are rewritten; a price or a plan in its one writer (`docs/site/records.md` → „The code's rules" → „One writer per trust fact"). The facts' paragraph and benefits change only where they would be untrue. |
| **A change of what a visitor can do today** (the facts' „Stage" line: they can now start alone, or can no longer) | Where the owner's news says it in so many words — that a visitor can now start alone, or now only asks for access or joins a waitlist —, the facts take the line as `docs/site/facts.md` → „Step 4 — Propose the edit" words it, resting on their word; where the facts' own change (Step 1) already holds it, it stands as written; where only the code shows it, the line is not written. Where the line is written or already held, every sentence or door of a page that says otherwise is corrected as a claim no longer true, and `PRODUCT.md` → Users' outcome with them (Step 6); where it is not, the pages are left too, and the report names the change with `/design-harness:improve <s> refresh the facts`. News that changes only the terms of a door (a trial that now needs an invitation, a plan withdrawn) and says neither is a capability that works differently: its words are corrected as that row says, no „Stage" line is written, and the report names the stage it may change with `/design-harness:improve <s> refresh the facts`. |
| **A picture, or an interactive element, that shows what is gone or changed** | Where what is wrong is a word or two set as text in the page's own markup (HTML, or an SVG's text; an element's, in its component), and the rest of it is still true, the words are corrected there. Otherwise asked (below). In a section that goes, it goes with it. |
| **A new capability a page already claims** | The facts alone: the claim stands. |
| **A new capability that earns a line** | One line (below). |
| **A new capability worth more than a line** | Asked (below). |
| **Any other new capability** | The facts alone. |

**When a new capability earns its line.** It makes a benefit of the facts („The benefits")
more believable, or answers an objection under „What the visitor has today, and what they
believe", for a visitor who has not opened the app, and no page already says as much. „It
is new" is not a reason, and when in doubt it stays in the facts. The line is a sentence in
the section's text, an item of a list, or a question and its answer among the page's
questions, in the section that speaks of that benefit or objection, where the layout takes
it as built; where none does, it stays in the facts. No section takes more than one new line
in a sync, the strongest first; the rest are named in the report.

**When it is worth more than a line.** It solves a problem the site's visitor has before they
open the app and that no benefit of the facts names as worded, or it makes a stronger case
than the benefit a page leads with. At most two in a sync, the strongest first. The page to
redesign is the one whose leading benefit it outdoes, and otherwise the homepage
(`defaults.indexPage`).

**One call, at most four questions**, only where a row above calls for one; a sync with
none asks nothing. In this order, a question that does not fit going to the report:

1. **A page whose subject is gone** — „<What the page was about> is no longer in the
   product. Take <page> down?": „Take it down, and send its visitors to <the nearest
   page>" first and marked „(Recommended)", then „Keep it as it is for now", whose
   description says that the page goes on stating what is no longer true. Several such
   pages are one question that lists them.
2. **A customer's quote that is no longer true** — the quote, its page and what changed in
   the question's text: „Take it off the page" first and marked „(Recommended)", then „Leave
   it for now". Several are one question that lists them.
3. **Pictures that show the app as it no longer is** — one question that lists each with
   its page and what is wrong in it: „Redraw them next" first and marked „(Recommended)",
   its description saying that a design run starts after this one and shows candidates to
   pick from (an interactive element it makes again by itself, with none to pick); then „Leave them for now".
4. **A new capability worth more than a line**, a question each — „<Capability, in a
   visitor's words>: redesign <page> to give it a place of its own?", the text giving the benefit line the
   facts would take and its place in the facts' list of benefits (before the first benefit it makes a stronger
   case than, but never before the list's first; else last): „Redesign the page next", its description saying that it
   is a full design run with choices of its own and, on the homepage, that the headline stays
   about what the product is mainly for, and „Not now", its description saying what
   the sync does with it instead: its line, with the words' place, where it earns one, else
   the facts alone. „Redesign" comes first and is marked „(Recommended)" where the
   capability answers what most frustrates the site's first visitor; otherwise „Not now"
   does.

An answer under „Other" is done where it is one of the rows above and otherwise becomes
the note of the design run it asks for. „Redesign the page next" is the owner's yes to the
benefit and its place; without it, no benefit is added and no ranking changes.

**Under `auto`** nothing is asked and none of the four is done: each is a decision-stop
item with the recommendation, and everything else is built.

**Nothing to change** — no row reaches the facts or a page, and no question was answered
with work: Steps 5 to 7 are passed over and this site's part is done. The sync goes on with
its next part (`docs/engine/sync.md` → „The order"); Step 8 comes once, after the last.

## Step 5 — The words

**The facts first.** The orchestrator writes the facts as they will read after this sync
into a copy in the scratchpad (`facts-<s>.md`), which every check below reads as the new
facts and the build puts in place. Their lines follow the rules of `docs/site/facts.md` →
„Step 4 — Propose the edit" — one bullet per capability, no implementation detail, no word
about build state, a removed capability removed everywhere it is stated, a mark kept until
the owner's word lifts it. A benefit left with nothing behind it goes, the others keep their
numbers, and the report says so first; it goes from „Ranking" too. That and the correction
of one that would be untrue are the only changes to the benefits that rest on the merge.
A benefit the owner's „Redesign the page next" adds (Step 4, question 4) takes the next
free number, `B<n>`, and stands in „The benefits" at the place the question gave it,
every other benefit keeping its number. The sync gives it no entry in „Ranking": what
settling the homepage does with that section is `docs/site/settle.md` → „The product
facts' ranking".

**Then the pages' lines.** The notes are Step 4's: for each line that changes, one or two
plain sentences naming the claim and the line of the new facts behind it. A line that only
goes takes no note. From the notes the lines go through `docs/site/core.md` → 3 → „The copy
path", with these agents in place of its own:

- **the writer** as written, given the changed sections' kept lines with the notes: on a
  heading its three candidates, on every other line one, each through the copy evaluator as
  that passage says, the language's examples filled first where it has none (3 → „A language
  without examples");
- **the facts check**: one fresh agent reads each new line against its note and the new
  facts, the product's „never does" included, and the lines left standing round a cut for
  a reference to what went („both", „the third step", „as above");
- one fix round for every mark, after which the facts check reads the lines it changed once
  more; a line still untrue is left out, and the old line goes all the same where it was
  untrue.

## Step 6 — Build

The capture agent first takes every section that will change, at the judging and the phone
viewport (`design-harness mock-shots --surface <s> --element`, an answer that is closed at
rest opened with `--css "details::details-content{content-visibility:visible}"` or the
class the site's own fold uses), and runs the detector over the pages that will change, as
the implementer runs it below, into a folder of its own: its findings are the before the
implementer reads its own against. Then one implementer, given
the list below word for word, the paragraph „Before it commits" below it, which takes the place of
the Route A prompt's rule on which detector findings it fixes and which it leaves, and the
folder the capture agent's detector run wrote, the site's „Design-run instructions" and the files they
name, `docs/site/core.md` → 3 → „The „Refuse" list on this site" with the site's `IDENTITY.md`
(the findings the site's procedure exempts, the look as picked among them), as `docs/engine/steps.md` → 5 → „Then route:" has its Route A builder prompted, but
for the references a design build reads (the fixes, `docs/engine/assessments.md` →
„The craft floor" and „Polish", `docs/engine/refuse.md`), since nothing is designed:

- **the facts**: Step 5's copy put in place; the stamp moved as
  `docs/site/facts.md` → „Step 5 — Apply and stamp" says, to the commit checked; and under
  the stamp, or under the „Stage" line where there is one, the site's own line, in the form
  `defaults.facts.sitePattern` matches, in place of an earlier one: `Site <s> checked
  against these facts: <today>, at commit <the commit checked>.` (no commit with no `ui`
  surface). Only this site's line moves. An opening of the file that says no session but a
  refresh edits it says that a sync does too;
- **the pages**: each change by file and line, the words verbatim, a claim corrected where
  it is written once and not on each page that shows it. A section that goes takes its
  navigation entry, its links and its header comment's line with it. What is left keeps a
  layout the site already has: a row of cards that loses one takes the site's own
  arrangement for that many;
- **a page taken down**: its file removed with `git rm`, its redirect as the site's
  „Design-run instructions" say redirects are made (else as the site's framework makes
  them), a door to it whose words name what is gone taken out with its link (on a page Step 2
  never rewords, only its link led), a section about nothing but it (Step 4: a band or a
  card that leads to it, its heading and lead with it) taken out whole (on a page Step 2 never
  rewords, only its link led), and the site's other links to it rewritten, the page gone from `IDENTITY.md` → „Pages" and
  „Built so far" (a row it shares with other pages stays, for them);
- **a quote taken down**: it goes from its one writer and from `PRODUCT.md`'s lines that list
  it (`surfaces.<s>.records.product`: its „Trust is content" slot, and „Evidence on Hand"
  where it lists it), so that no later run puts it back as proof the page omits; a slot it
  was the only proof of is then written absent, in the form setup writes one („absent: no
  testimonial yet"), and „Evidence on Hand", where the file has that section, then names
  testimonials as absent; a file without it is given none;
- **a stage the sync wrote, or found the facts already hold** (Step 4, „A change of what a
  visitor can do today"): `PRODUCT.md`
  → Users' outcome, the one the button asks for, and Product Purpose's site's job where it
  states that outcome, each worded for the new stage.

Before it commits, it runs the detector over the pages it changed, as `docs/engine/steps.md`
→ 5 has the Route A builder run it, with the `--rules-off` list built as `docs/engine/steps.md` → 3 → „Assessment
B — detector and browser evidence" builds it. It fixes only a finding on what its change
wrote (a line, an item, a link, a word in a picture) that the detector's run before the change
did not report on that section, save one the site's procedure exempts or it reads as a false positive, with why; a finding that run reported too is of the look the section
already had, and is left as it is, since
nothing is designed, and is named for the report with every other one it leaves, each with
its page and rule.

It commits the facts, the pages and these records as one commit on the branch, then runs
`surfaces.<s>.checks` and fixes what its change broke. No record changes beyond these.

## Step 7 — Check

- **The words**: every page read again as Step 2 read it, an interactive part's later screens
  too, and a fresh agent, given only the new facts and those words, names every claim about
  what the app does that the facts contradict or do not hold. One Step 2 marked as never
  reworded, one Step 3 left unclear, and one Step 4 does not change in this sync, whatever
  the reason (an answer „for now", a picture or a page a design run takes next, a door to a
  page Step 4 leaves standing or a section Step 4 keeps with it, a question that did not
  fit, a decision-stop item under `auto`, a change of what a visitor can do today that only
  the code shows), is no miss; any other is.
- **The pages**: the changed sections captured again at the same viewports, each beside its
  before on one sheet (`design-harness option-sheet`); a fresh agent names what the change
  left broken: a gap, an orphaned card, a heading over nothing, a line that wraps badly. The
  orchestrator looks at the sheet itself. An interactive element the sync changed is used once
  more with `design-harness interaction-check`, its states and selectors written from the
  component, with `--pause <its pause control's>` where it plays; what the change broke is a miss of this step.
- **A page taken down** answers with its redirect.
- **The links**: the capture agent runs `design-harness link-check --surface <s> --base
  <url> --start /,<every page of Step 2 still standing>` on the sync's dev server, with
  `--own-host <the site's domain>` where no page states a canonical link and the site's
  configuration or records give the domain. A link inside the site that the sync broke is a
  miss: its commit adds or changes the link, or takes away or renames what it leads to — a
  page, a section, a heading whose id the framework makes from its words. It is led to where
  the thing now is (a page taken down: the page its redirect names), or taken out where the
  thing went. This holds on every page, one Step 2 never rewords or Step 4 leaves as it is
  included: there only the link changes, and its words stay. An id a script adds is opened
  in the browser before it is called broken. Any other broken link is named in the report
  with the pages that hold it, and left. After a fix the command is run once more.
- **A shared link's picture**: once the fixes are over, the picture of each page whose tags
  name `share/<stem>.jpg` and whose first screen the sync changed is taken again and
  committed, as `docs/site/core.md` → 6 → „What stands for each page outside the site is
  checked" takes it.

A miss goes back to the implementer with the concrete fix, at most twice; what is left is
reported open.

## Step 8 — Record, report, and what comes next

**Record the end of the sync** for each site whose part went past Step 0, whatever it found:
`design-harness sync-check --record --surface <s> --sha <the commit checked>`, with `--branch
<the worktree's branch>` only where this site's facts or pages changed (a README's part
records itself, `docs/readme/sync.md` → „Step 5 — Record and report").

**Nothing to change.** Where the sync entered the worktree itself and committed nothing
for any site or README (`docs/engine/sync.md` → „The order"), it stops its server, checks that `git status --porcelain` prints nothing and
`git rev-parse --short HEAD` is still the commit checked, and removes the worktree
(`ExitWorktree` with `remove` and `discard_changes`, asking nobody: the tool refuses over
commits that are the default branch's own, none the sync's; where the check finds anything,
it keeps the worktree, saying so), then says in two or three lines that the site is in step, which changes it looked at, anything left
unclear, each change of what a visitor can do today that only the code shows and each
change of a door's terms that may change the stage (Step 4), with
`/design-harness:improve <s> refresh the facts`, and, while `planned` is true, each
capability the code lacks, asking whether it is still coming.

**The report**, for an owner who has not followed the app's changes, in plain words:

1. the preview link, then one sentence on what the sync did;
2. **what changed on the site and why**: what was taken out or corrected, first, with the
   price, a benefit and a page that went at its top, and a customer's quote taken down with
   the lines of `PRODUCT.md` that listed it, and a slot of „Trust is content" it left absent;
   a change of what a visitor can do today it wrote, or found the facts already hold (Step 4),
   with the facts' „Stage" line and
   `PRODUCT.md` → Users' outcome as each now reads; then what was reworded; then what was
   added. Each with its page, the old and the new words, and what changed in the app, or that
   the site said what the app, as far as its code shows, never did;
3. what went into the product facts alone;
4. **what needs the owner**: first each capability this sync wrote into the facts or a page
   that is marked as not released yet, with what to publish before the site goes live;
   each change of what a visitor can do today that only the code shows (Step 4), and each
   change of a door's terms that may change the stage, with
   `/design-harness:improve <s> refresh the facts`;
   while `planned` is true, each capability of the facts the code
   lacks, asking whether it is still coming; each claim left unclear, with the reason; each dated page, legal
   page or line on who runs the site that a change has made untrue; each claim about the
   plans the facts do not hold; a file of the project that says otherwise than the code; what
   was asked and answered „for now", what was not asked for want of room; what the checks left
   open, and the detector's findings Step 6 left, each with its page and rule, and the pieces it did not overlay, each with its page;
5. new capabilities found that customers cannot reach yet, for the next sync;
6. that the facts, the pages and the records they changed are merged into the owner's branch together
   („Merged `<the sync's branch>` into `<the owner's branch>`", or why not and the branch's name: the sync merges as
   `docs/engine/steps.md` → 7 → „The merge" says, before the report is shown), and the server's
   stop as `docs/engine/steps.md` → 7 → „The branch and the preview link" says. Then its „The
   lessons line".

What the owner answers to the report in the session — a line to word differently, a question
that had found no room — is made on the branch in a further commit, each changed line through
Step 5's facts check, and merged as that commit is made.

Under `auto` the report goes to the caller, with the branch, its commits, the
decision-stop items, the detector's findings Step 6 left, each with its page and rule, and the pieces it did not overlay, each with its page, and no preview link; the server is stopped.

**Then the design runs the owner asked for**, one after another, each on this worktree and
branch, each merging its own commits when it reports. The sync's server is left running for its preview
link (one for each site, where it took several), and each design run works on its own
site's, since a framework's dev server can refuse a second start in one folder (Astro's
does): each `design-harness config show --surface <s> --port auto` of the run is run with
`--port <the port of the sync's server for that site>` in its place, so its step 1 finds
the server answering (`docs/engine/steps.md` → 1 → „The surface's dev server"). The run
checks it before each step that needs it, as that passage says of a server it started, and
where it no longer answers, at step 1 or later, starts it on that port. That server is not
a design run's to stop, one it started again included, since the sync's preview link points
at it, and its report names how to stop it as the sync's did. The report says which run
starts next, and that the owner can stop it: what is there is merged already, and each run
merges its own commits when it reports. Each is started with
the Skill tool,
`design-harness:improve`, one per page, every picture of that page in one note, the pictures' runs before the redesigns, and a page that
is redesigned has its pictures named in that run's note. `<page>` is the page's name as
`docs/site/run.md` → „The scope" gives it (`defaults.indexPage` the homepage):

- **pictures**: `<s>/<page> the picture of <what> in <section> shows the app as it no
  longer is (<what changed>): redraw it`, „the interactive element" in place of „the picture"
  for one;
- **a page that gives a capability its place**, the look still exploring (`IDENTITY.md`, line 1):
  `<s>/<page> build on the current look and rework this page so that it carries
  <capability>: <its line in the facts>`; the look settled: `<s>/<page> new composition:
  the page carries <capability>: <its line in the facts>`.

**A sync cut short among them** still has them to start: before the first, the step is saved
as „8 — Record", its section of `run.md` holding the report's text and the runs to start,
and each that has ended is saved in turn („8 — Design run: <page>"). Only then, or at once
where there is none, is it saved as „8 — Report", once for all the sites, and its record
closed as `docs/engine/saved-run.md` → „The end of a run" says: where nothing was changed,
once the worktree is removed. From the first design run on, every `save` and `finish` of
the sync names its id (`design-harness run save --id <the sync's id> --step …`,
`design-harness run finish <the sync's id>`), since a design run still open is the run this
session took up last (`docs/engine/saved-run.md` → „Saving as the run goes").

From there the design run follows its own procedure, with its own stops and report. One that
ends building nothing never offers to remove the worktree: the sync removes it itself.
**The sync's worktree goes once the work is done**, where the sync entered it itself
and it or a design run it started committed something: after the owner says so, following the sync's report or the last
design run it started, it is removed as `docs/engine/steps.md` → 8 → „The worktree goes
once the work is done" says, with the same exceptions.
