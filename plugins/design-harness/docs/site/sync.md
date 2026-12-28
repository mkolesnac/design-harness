# The catch-up — the site brought back in step with the app

The app goes on changing after the site is built: a capability is added, works differently, or
goes, often in sessions whose owner never hears of it. The catch-up finds what changed, and brings
the product facts and every page that states them up to date in one pass. What changed is read
from the app's code and never asked of the owner.

**When it runs.** As the first half of `/design-harness:improve-site` typed alone, before the
review of the pages, and alone where the note tells news of the product („the yearly price is now
$130", „the export is gone") (`docs/site/improve.md` → „What the owner typed").

**It draws nothing and scores nothing**, and keeps every page's look, composition and argument: it
changes sentences, takes out what is no longer true, and adds a line where a section takes one as
built. What has to be drawn (a picture that shows the app as it no longer is, a section for a new
capability) it hands to `docs/site/improve.md` → „What the catch-up leaves to draw".

**It asks two questions at most**, both about taking something away (Step 4). Everything else it
does and reports.

Every value is read from `design-harness config show --surface <s>`. „The app" is the code under
the roots of the project's `ui` surfaces (`surfaces.<u>.root`, from `config show` run without
`--surface`). `docs/engine/steps.md` → „Who does what" holds here, and so do the site's
„Design-run instructions" (there, 0 → „The surface's own rules"): a rule under `### 2 — Capture`
at Steps 2 and 7, under `### 5 — Build` at Step 6, under `### 3 — Diagnose` only the detector
checks it switches off, at Step 6's two detector runs, under `### 6 — Verify` at Step 7 where the
part it names was touched, under `### 7 — Report` in the report. The everyday section of the
site's `CLAUDE.md` is passed over. `docs/site/facts.md` is read before Step 1.

## Step 0 — Is there anything to do, and where

First, in the tree the session sits in, `docs/engine/steps.md` → 1 → „What the run works on must
be committed"; and a worktree an earlier design-harness command of this session entered is left
(there, „Isolation"). None is entered yet: „Enter a worktree" (below) says when. Then run
`design-harness sync-check --surface <s> --json` and read the site's row. Its `branch` is the
project's default branch, by the remote's copy (`origin/…`) where the clone's own is only behind
it, and `commit` that branch's commit: **what is on it is what the site is held to**, released yet
or not. Its `from` is what the pages on that branch were last checked against, and where Step 1
starts reading. By its `status`:

- **`in-step`** — nothing in the app changed since `last.date`: the catch-up ends.
- **`behind`** — the same, and the tree this session sits in lacks the product facts last brought
  up to date on `branch`. The run ends with one line: `branch` has to be brought into this tree
  first, and nothing else of the note is done: a page would be built on facts the site no longer
  rests on.
- **`waiting`** — an earlier catch-up's update is on the branch `waiting` and not on the default
  branch yet. Where `commits` is 0 and this session's commit holds that branch (`git merge-base
  --is-ancestor <waiting> HEAD`), this is `in-step`. Otherwise go on: this catch-up starts
  over, reading from `from`, so it finds what that one found, and the report says that its branch
  replaces that one, or, where that branch holds other work too (`git log --oneline
  <commit>..<waiting>` lists more than a catch-up's commits), which of its commits are not in this
  one's.
- **`no-facts`** — the site has no product facts on the default branch. Where this session's
  commit holds them, that commit stands for `commit` and their stamp for `from`. Otherwise they
  are written first, once the worktree is entered (`docs/site/facts.md` → „No file yet"), and the
  app is read whole.
- **`never`, `changed`, `facts`, `aged`** — go on.

Where the owner told news of the product, `in-step`, `behind` and `waiting` go on too: what they
noticed is looked for, whether git shows a change or not.

With `planned` true (the product is not open yet, `docs/site/records.md` → „A product not open
yet") the facts may name a capability before its code is written: one the code lacks, that no
commit took out, stays in the facts and on the pages, and the report asks the owner whether it is
still coming; one found in the code is written as the file writes the others.

**Enter a worktree** as `docs/engine/steps.md` → 1 → „Isolation" says, with `commit` in place of
the commit the session sits on, but where the session's own commit holds changes to the site that
`commit` lacks (`git log --oneline <commit>..HEAD -- <surfaces.<s>.root>` lists any): then the run
starts at the session's commit, as any other run does, so that it works on the site the owner has,
and that commit stands for `commit`. So does the `git rev-parse --short HEAD` of a session that
sat in a worktree before the run began, which works there as it is; the report says so. Where
that tree lacks a commit of `branch` to the facts (`git log --oneline HEAD..<branch> -- <the
facts' path>` lists one), the run ends here with the line of `behind`: `from` is what newer pages
than its own were checked against, and the changes would read backwards. The site's records are
read in the worktree, once it is entered. **The commit checked**, below, is the one the worktree
started at.

## Step 1 — What changed in the app

One background agent reads the app. It is given `from.sha`, the commit checked, the row's
`appRoots` (the app's roots, the sites, the facts and each root's `CLAUDE.md` left out), the
site's product facts and `docs/site/facts.md`, and returns a table.

- **The commits and the changed files say where to look; the code says what changed.** The agent
  makes the two lists of `docs/site/facts.md` → „What changed", from `from.sha` to the commit
  checked over `appRoots`, opens what that section opens and no more, follows it wherever in the
  repository the app calls it, and confirms each change in the code at the commit checked. No row
  rests on a commit's subject alone.
- **Where `from.sha` is null or the repository no longer has it**, the agent reads the app whole:
  every route, what a customer does there, and the plans.
- **Where either is more than it can read**, it returns its rows with the areas of the app it has
  not read, by folder, and the orchestrator starts one further agent for each, as it was started:
  an area is never passed over in silence.
- **The facts' own change counts too:** `git diff <from.sha> <the commit checked> -- <the facts'
  path>`, since they may hold what no page says yet. So does what a „Read from" line of theirs
  names (`docs/site/facts.md` → „What changed").
- **Every label, path and number the facts hold is checked**, as `docs/site/facts.md` → „What the
  file already says is checked" says.
- **Only what a visitor would notice is kept**, by the test of `docs/site/facts.md` → „Only what a
  visitor would notice", with the why of a new capability read from its plan as that section says;
  a renamed label passes where the facts, a page or a picture of the app shows it.
- **Where a record or a doc of the project says otherwise than the code, the code is what is
  true**, and the report names the file.
- **A capability is new only where a customer can reach it:** from the app's navigation or a
  screen they reach, on a plan sold today, with no switch that is off by default, no account of
  the company's own staff, and no placeholder in its place. One that fails is **not available
  yet**: it is named in the report and reaches neither the facts nor a page. One that is only not
  released yet is new all the same: the agent marks each row that the repository's own words (a
  changelog's unreleased part, read for this alone) say is not released, the orchestrator each
  that the owner's words say so of, and the mark changes nothing but the report (Step 8). While
  `planned` is true no row is marked: there is no published version to lack one.

Each row: the capability in a visitor's words; **new**, **changed**, **gone** or **renamed**; the
file and line it rests on; the line of the facts it touches, or none; and for a change, what was
true and what is true now. One that only moved to another screen or file is no row.

**What the owner typed**, news of the product, is a row of its own, whatever the code shows. One
the code cannot show (a price set at a payment provider, a feature switched on from a dashboard)
rests on their word, and Step 3 does not ask about it. It never limits what is read or which pages
change. News that says in so many words that a visitor can now start alone (Step 4, „A change of
what a visitor can do today") makes `planned` false from Step 3 on.

**With no `ui` surface** there is no code to read: the rows are the owner's news and what „Read
from" names, no other claim of the facts is called gone, and the report prints the date of the
owner's word the facts rest on and asks them to say what has changed since, if anything.

## Step 2 — What the site says, on every page

The site's dev server is found or started as `docs/engine/steps.md` → 1 → „The surface's dev
server" says, with any sample proof off as `docs/site/core.md` → 1 says. One background agent,
started beside Step 1's and given none of its work, reads every page: every route under
`surfaces.<s>.pagesDir` that serves one, and every live page of a dynamic route — not a sample.

- **The words** with `design-harness page-text --surface <s> --base <url> --pages <all> --out
  <scratchpad>/pages`: titles, descriptions, headings, text, image descriptions. The later screens
  of an interactive part with `design-harness site-walks` (`docs/site/core.md` → 2). An
  interactive element, known by its component's header comment, which opens on „Interactive
  element", is read in its component: the words of every state, and the material its comment
  names.
- **The pictures of the app**, each by its markup, its image description, its provenance comment
  and its sources record (`docs/site/pictures.md` → „Provenance"), with every label and state it
  shows; a picture whose file alone holds them is opened.
- **It returns every claim about the product**, one row each: the page, the section, the words
  verbatim, the file and line that write them — a shared component or a data module once, with the
  pages that show it — and whether it is a sentence, an item of a list, a picture, an interactive
  element (whichever state says it), a section or a page with no other subject.

**Four kinds of text are read and never reworded**: a customer's words (a testimonial is theirs),
a dated page (an article, a changelog, a release note: true of its day), a legal page (terms,
privacy, a contract), and who runs the site. A row on one is marked so; where a change makes it
untrue, a customer's quote is asked about (Step 4) and the others go to the report.

Then the orchestrator lays the two tables side by side: each change beside every claim that states
it, by its meaning and not by its words alone. A claim no change explains, which the facts do not
hold or their „never does" rules out, joins the changes as **in doubt** — a claim about what the
app does, that is: one about the company or its service (a guarantee, how fast it answers, a
person to reach) is `PRODUCT.md`'s, not the code's, and is no row; one about the plans (what a
price includes, how it is cancelled) that the facts' „Plans and price" does not hold goes to the
report as a question, since only the owner knows.

## Step 3 — A second reader, before anything is called gone

A capability that moved, was renamed or is built another way looks like one that was removed, and
a page that drops a true selling point costs the owner more than one that is a week late. So a
fresh background agent, which has seen neither table, is given the app's roots to start from and
one list: every row marked new, gone, changed or in doubt, and two capabilities no change touched,
whose answer is known to be yes, in no order and with no mark. Each is a plain question: „Can a
customer of this product `<do this>` today?", or, for a changed row, „`<How does this work>` today?",
naming neither the old way nor the new, and saying that „today" is the code as it stands in this
tree, released yet or not. It searches the repository but for what would tell it the answer
expected: the sites' roots, the product facts, the records and the git history. It answers each
from the code: **yes** (or how it works), with the route and how a customer gets there; **no**,
with what it searched for and where; or **unclear**, with why. It gets nothing else but the rules
every prompt carries.

- **Gone** stands only on a **no** and, while `planned` is true, only where a commit took the
  capability out, which the orchestrator searches for as `docs/site/facts.md` → „What the file
  already says is checked" says: one the code never held is no row, nor is a claim of a page the
  facts hold for it, and both go to the report's question. On a yes the row becomes *changed*, or
  no row where the capability does the same as before.
- **New** stands only on a **yes**; **changed** only where the answer describes what the row says
  is true now.
- **In doubt**: a yes lets the page's claim stand, and the facts take it, inside the bullet
  nearest to it where there is one; a no makes it gone, though it may never have been true.
- **Unclear**, or an answer that differs from a changed row, changes nothing, in the facts or on a
  page: it goes to the report with the reason and the pages that state it.

Where either control comes back wrong, the reading is taken once more by another fresh agent;
wrong again, every gone row is unclear. With no `ui` surface the step is skipped: the owner's word
is the fact, and a row in doubt goes to the report.

## Step 4 — What each change does to the site

Decide each row, and print the list — the change, what it rests on, what happens on which page —
before anything is asked or built:

| The change | What the catch-up does |
|---|---|
| **A claim no longer true** | It goes or is corrected, on every page that makes it (save what the next row decides): the smallest true sentence where the rest still holds, else the sentence, the list item or the section out. A heading that rested on it takes the true claim nearest to it. |
| **A page with no other subject than what is gone** | Asked (below), and with it what stands only for that page: its doors on other pages (a button, a navigation entry, a link whose words name what is gone) and a section about nothing but it (a band or a card that leads to it). Taken down, these go with it. Kept, they stay as they are, and the report names them beside the page. |
| **A customer's quote a change made untrue** | Asked (below): it is never reworded. |
| **A capability that works differently, or is renamed** | The words that state the old way are rewritten; a price or a plan in its one writer (`docs/site/records.md` → „The code's rules" → „One writer per trust fact"). The facts' paragraph and benefits change only where they would be untrue. |
| **A change of what a visitor can do today** (the facts' „Stage" line: they can now start alone, or can no longer) | Where the owner's news says it in so many words, the facts take the line as `docs/site/facts.md` → „How a line is written" words it; where the facts' own change (Step 1) already holds it, it stands as written. Every sentence or door of a page that says otherwise is then corrected as a claim no longer true, and `PRODUCT.md` → Users' outcome with them (Step 6). Where only the code shows it, neither the line nor a page changes, and the report asks the owner. News that changes only the terms of a door (a trial that now needs an invitation, a plan withdrawn) is a capability that works differently, and the report asks whether the stage changes with it. |
| **A picture, or an interactive element, that shows what is gone or changed** | Where what is wrong is a word or two set as text in the page's own markup (HTML, or an SVG's text; an element's, in its component), and the rest of it is still true, the words are corrected there. In a section that goes, it goes with it. Otherwise it is left to draw (below). |
| **A new capability a page already claims** | The facts alone: the claim stands. |
| **A new capability that earns a line** | One line (below). |
| **A new capability worth a section** | The facts, and a section left to draw (below). |
| **Any other new capability** | The facts alone. |

**When a new capability earns its line.** It makes a benefit of the facts („The benefits") more
believable, or answers an objection under „What the visitor has today, and what they believe", for
a visitor who has not opened the app, and no page already says as much. „It is new" is not a
reason, and when in doubt it stays in the facts. The line is a sentence in the section's text, an
item of a list, or a question and its answer among the page's questions, in the section that
speaks of that benefit or objection, where the layout takes it as built; where none does, it stays
in the facts. No section takes more than one new line in a catch-up, the strongest first; the rest
are named in the report.

**When it is worth a section.** It solves a problem the site's visitor has before they open the
app and that no benefit of the facts names as worded, or it makes a stronger case than the benefit
a page leads with. At most two in a catch-up, the strongest first. Its page is the one whose
leading benefit it outdoes, and otherwise the homepage (`defaults.indexPage`). What the page is
mainly about stays, and so do the facts' benefits and their ranking: the report proposes the
benefit line the capability would make and its place, for the owner to say yes to.

**What is left to draw** is listed with the page, the section and what is wrong or missing: each
picture or interactive element that shows the app as it no longer is, and each section a
capability is worth. It is drawn once Step 7 is done.

**The two questions**, in one call, only where a row above calls for one:

1. **A page whose subject is gone** — „`<What the page was about>` is no longer in the product. Take
   `<page>` down?": „Take it down, and send its visitors to `<the nearest page>`" first and marked
   „(Recommended)", then „Keep it as it is for now", whose description says that the page goes on
   stating what is untrue. Several such pages are one question that lists them.
2. **A customer's quote that is no longer true** — the quote, its page and what changed in the
   question's text: „Take it off the page" first and marked „(Recommended)", then „Leave it for
   now". Several are one question that lists them.

**Nothing to change** — no row reaches the facts or a page, and nothing is left to draw: Steps 5
to 7 are passed over.

## Step 5 — The words

**The facts first.** The orchestrator writes the facts as they will read after this catch-up into
a copy in the scratchpad (`facts-<s>.md`), which every check below reads as the new facts and the
build puts in place. Their lines follow the rules of `docs/site/facts.md` → „How a line is
written". A benefit left with nothing behind it goes, from „Ranking" too, the others keep their
numbers, and the report says so first. That and the correction of one that would be untrue are the
only changes to the benefits.

**Then the pages' lines.** The notes are Step 4's: for each line that changes, one or two plain
sentences naming the claim and the line of the new facts behind it. A line that only goes takes no
note. From the notes the lines go through the copy path (`docs/site/core.md` → 3 → „The copy
path"), with these agents in place of its own:

- **the writer** (`docs/site/copy.md`), given the changed sections' kept lines with the notes: on a
  heading its three candidates, on every other line one, the language's examples filled first where
  it has none (there, „A language without examples");
- **the facts check**: one fresh agent reads each new line against its note and the new facts, the
  product's „never does" included, told which claims Step 3 left unclear, which a line that
  carried them keeps and which are no mark, and the lines left standing round a cut for a
  reference to what went („both", „the third step", „as above");
- one fix round for every mark, then the evaluator once on the new lines (`docs/site/copy.md` → „The
  copy evaluator"), after which the facts check reads the lines either changed once more; a line
  still untrue is left out, and the old line goes all the same where it was untrue.

## Step 6 — Build

The capture agent first takes every section that will change, at the judging and the phone
viewport (`design-harness mock-shots --surface <s> --element`, an answer that is closed at rest
opened with `--css "details::details-content{content-visibility:visible}"` or the class the site's
own fold uses), and runs the detector over the pages that will change, as the implementer runs it
below, into a folder of its own: the before the implementer reads its own findings against. Then
one implementer, prompted as `docs/engine/steps.md` → 5 → „Then route:" has its Route A builder
prompted but for the references a design build reads (the fixes, the craft floor, „Polish", the
„Refuse" list), since nothing is designed. It is given the list below word for word with the
paragraph after it, that folder, the site's „Design-run instructions" and the files they name,
`docs/site/records.md` → „The code's rules", and, for the findings the site's procedure exempts,
`docs/site/core.md` → „The „Refuse" list on this site" with the site's `IDENTITY.md`:

- **the facts**: Step 5's copy put in place; the stamp moved as `docs/site/facts.md` → „The stamp"
  says, to the commit checked; and under the stamp, or under the „Stage" line where there is one,
  the site's own line, in the form `defaults.facts.sitePattern` matches, in place of an earlier:
  `Site <s> checked against these facts: <today>, at commit <the commit checked>.` (no commit with
  no `ui` surface). Only this site's line moves;
- **the pages**: each change by file and line, the words verbatim, a claim corrected where it is
  written once and not on each page that shows it. A section that goes takes its navigation entry,
  its links and its header comment's line with it. What is left keeps a layout the site already
  has: a row of cards that loses one takes the site's own arrangement for that many;
- **a page taken down** (one that was the main door of the others hands that place to the page the
  redirect names): its file removed with `git rm`, its redirect as the site's „Design-run
  instructions" say redirects are made (else as the site's framework makes them), its doors and
  the sections about nothing but it taken out with their links, the site's other links to it led
  to the page the redirect names, and the page gone from `IDENTITY.md` → „Pages" and „Built so
  far" (a row it shares with other pages stays, for them). On a page Step 2 never rewords, only
  the link changes. The header and the footer stay alike on every page. A link in a page's content
  that would then lead to the page it stands on, or where one beside it leads already, goes, what
  is left arranged as the site has it for that many, or leads to the part of that page that now
  tells what it promised. Only where it was the one way on from there does it take the next step
  of `PRODUCT.md` → Users' outcome that the site has an address for, else the human path of „Trust
  is content" where there is one, its words written at Step 5. The report names each;
- **a quote taken down**: it goes from its one writer and from `PRODUCT.md`'s lines that list it
  (`surfaces.<s>.records.product`: its „Trust is content" slot, and „Evidence on Hand" where it
  lists it), so that no later run puts it back as proof the page omits; a slot it was the only
  proof of is then written absent, in the form setup writes one („absent: no testimonial yet"),
  and „Evidence on Hand", where the file has that section, then names testimonials as absent;
- **a stage the catch-up wrote, or found the facts already hold**: `PRODUCT.md` → Users' outcome,
  the one the button asks for, and Product Purpose's site's job where it states that outcome, each
  worded for the new stage.

Before it commits, it runs the detector over the pages it changed, as `docs/engine/steps.md` → 5
has the Route A builder run it, with the `--rules-off` list of its 3 → „Assessment B — detector
and browser evidence". It fixes only a finding on what its change wrote that the detector's run
before the change did not report on that section, save one the site's procedure exempts or it
reads as a false positive, with why. Every other finding is of the look the section already had:
it is left as it is, and named with its page and rule. It commits the facts, the pages and these
records as one commit on the branch, then runs `surfaces.<s>.checks` and fixes what its change
broke. No record changes beyond these: a line of `PRODUCT.md` (its „Design-run instructions" too) that
a change made untrue is named in the report.

## Step 7 — Check

- **The words**: every page read again as Step 2 read it, an interactive part's later screens too,
  and a fresh agent, given only the new facts and those words, names every claim about what the
  app does that the facts contradict or do not hold. One Step 2 marked as never reworded, one Step
  3 left unclear, and one Step 4 leaves as it is, whatever the reason, is no miss; any other is.
- **The pages**: the changed sections captured again at the same viewports, each beside its before
  on one sheet (`design-harness option-sheet`); a fresh agent names what the change left broken: a
  gap, an orphaned card, a heading over nothing, a line that wraps badly. An interactive element
  the catch-up changed is used once more with `design-harness interaction-check`, its states and
  selectors written from the component, with `--pause <its pause control's>` where it plays and
  `--moves` where its use moves the thing itself; what the change broke is a miss.
- **A page taken down** answers with its redirect.
- **The links**: `design-harness link-check` over every page, as `docs/site/core.md` → 6 → „The
  site's every link is followed" runs it. A link inside the site that the catch-up broke is a
  miss: it is led to where the thing now is (a page taken down: as Step 6 says), or taken out
  where the thing went. On a page Step 2 never rewords, its words stay. Any other broken link is
  named in the report with the pages that hold it.
- **A shared link's picture**: once the fixes are over, the picture of each page whose tags name
  `share/<stem>.jpg` and whose first screen the catch-up changed is taken again and committed, as
  `docs/site/core.md` → 6 → „What stands for each page outside the site is checked" takes it.

A miss goes back to the implementer with the concrete fix, at most twice; what is left is reported
open.

## Step 8 — Record, report, and what comes next

**What comes next** is the drawing the catch-up left, then, where the command was typed alone, the
review of the pages: both `docs/site/improve.md`'s, on this worktree, branch and server. A
review's before state is the site as the catch-up left it.

**Record the end of the catch-up**, whatever it found, before the run's report: `design-harness
sync-check --record --surface <s> --sha <the commit checked>`, with `--branch <the worktree's
branch>` only where this site's facts or pages changed.

**The report's part on the catch-up**, for an owner who has not followed the app's changes, in
plain words. Where nothing changed, it is one line: since when the site is in step, and which
changes were looked at. Otherwise:

1. **what changed on the site and why**: what was taken out or corrected first, with the price, a
   benefit and a page that went at its top, and a customer's quote taken down with the lines of
   `PRODUCT.md` that listed it and a slot of „Trust is content" it left absent; a change of what a
   visitor can do today, with the facts' „Stage" line and `PRODUCT.md` → Users' outcome as each
   now reads; then what was reworded; then what was added. Each with its page, the old and the new
   words, and what changed in the app, or that the site said what the app never did;
2. what went into the product facts alone;
3. **what needs the owner**: first each capability written into the facts or a page that is marked
   as not released yet, with what to publish before the site goes live; a change of what a visitor
   can do today that only the code shows, and a change of a door's terms that may change the
   stage; a benefit proposed for a new capability; while `planned` is true, each capability of the
   facts the code lacks, asking whether it is still coming; each claim left unclear, with the
   reason; each dated page, legal page or line on who runs the site that a change has made untrue;
   each claim about the plans the facts do not hold; each line of a facts file written in this run
   that is drafted or open; a file of the project that says otherwise than the code; what was
   answered „for now"; what the checks left open, and the detector's findings Step 6 left, each
   with its page and rule, and the pieces it did not overlay;
4. new capabilities found that customers cannot reach yet, for the next catch-up.

What the owner answers to it in the session — a line to word differently, a stage confirmed, a
benefit agreed — is made on the branch in a further commit, each changed line through Step 5's
facts check, and merged as that commit is made.

**Where the whole run committed nothing**, its worktree goes as `docs/engine/steps.md` → 8 says,
its commit being the default branch's own.
