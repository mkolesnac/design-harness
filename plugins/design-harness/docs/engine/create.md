# A creation — a new site and a new README, built in one go

Read by `/design-harness:create` (`skills/create/SKILL.md`), from its step 0 to its end.
A creation builds what a project does not have yet — a marketing site, the repository's
README, or both — from nothing to a branch the owner merges. It sets the project up
where it is not, then runs the design runs a new site and a new README take, one after
another, on one worktree and one branch. The owner is asked where only they can answer
or choose: setup's questions, the README's opening picture where its run draws two, which
argument sells the product, which of three looks, the pictures a run draws alternatives
for, and, once the homepage is built, whether to settle on its look and build the other
pages. The other pages are built without a question: the argument and the look they
follow are already the owner's picks.

A creation is long, and outlives sessions: it is a saved run (`docs/engine/saved-run.md`),
and each run it starts is a part of it (there, „An unfinished run" → „A part of a
creation"). Its own notes, `run.md` in its folder, hold everything a later session needs
to go on: what is being created, each step's result, the pages still to build, and what
each part returned.

**It never merges, never pushes, and has no unattended mode.** Its steps after setup start runs with
the Skill tool and the runs follow their own procedures, save what this doc changes for a
part of a creation.

## What a creation makes

- **A site**, where the project has no marketing site, or where its only one is still the
  starter page setup makes (`setup/scaffold/`), read in this order, the first that
  fails deciding: the first line of its `IDENTITY.md` (`surfaces.<s>.records.identity`)
  reads `look: exploring`, its „Built so far" names nothing built in a look, and its page
  folder (`surfaces.<s>.pagesDir`) holds that one page alone. A site with any other page, or with a look built,
  is not created again: the creation says so in one line and names
  `/design-harness:improve <s> review the whole design`, which improves it, and
  `/design-harness:improve <s>`, which brings it up to date.
- **A README**, where the project root holds no README file (`defaults.readme.file`, its
  case ignored). A README that exists is not created again: the creation says so in one
  line and names `/design-harness:improve <readme surface> review the whole design` and
  `/design-harness:improve <readme surface>`, as for a site (`readme` where no such
  surface is set up yet: the run sets it up first).

The owner's words after the command narrow it: `site` or `readme` as the first word, or words
that ask for the site alone or the README alone („just the website"), make only that one.
`app` as the first word, or words that ask for the product's app to be made, end the
creation with one line: it makes no app; once the app's code exists, `/design-harness:improve app`
sets it up and works on its design. Every other word is about the
product, and goes to setup as the owner's brief (below, „1 — Setup"). Where nothing is
left to make, the creation says so in one line, naming the command for each surface, and
ends before anything is saved.

## 0 — An unfinished creation, and the start

1. **An unfinished creation.** `docs/engine/saved-run.md` → „An unfinished run", with
   `--command create`: every unfinished creation is what the command is about. A creation
   that goes on reads its `run.md` whole and goes on at its first step not finished; the
   owner's words typed now are read as a correction of what is being made, where they name
   it, and are otherwise noted in `run.md` as the owner's words for the step they came in.
2. **What is made**, by „What a creation makes" (above), read from `design-harness config
   show` where it passes; where it fails (no settings file, a version-1 one, one out of
   date), from the project root and the surfaces
   `design-harness setup --dry-run --json` would write, a folder it finds for a site read
   by its pages as above. It is read again once setup has run (1), from the settings
   setup wrote: a site setup found that holds pages of its own is not made, and the
   creation says so in one line.
3. **Start saving**: `design-harness run start --command create --scratch <the session's
   scratchpad> --words-file <the owner's words, written to a file>`. Its `run.md` opens
   with `## The request` and then `## 0 — The start`, which names what is made and why,
   and is saved as „0 — The start". One line tells the owner what will be made and in
   what order, that a word from them changes it (setup's questions come first), and that
   the work can be stopped at any time and gone on with by typing the command again. What
   is made is not asked: the command is the owner's word for it. A word of the owner's that
   leaves one out („no README") before its step starts drops it, noted in `run.md`; one
   that leaves nothing ends the creation, its record closed.

## 1 — Setup

Where `design-harness config show` fails, or names no surface for something being made
(a site, a `readme` surface), or warns „no records for" one, setup runs first, in this
session: `docs/engine/setup.md`, from its start to its end, the owner's words its brief where
they say anything of the product. What it covers, and what differs in a creation's:
there, „What a setup covers".

**A setup this creation started and did not finish** (`design-harness run list --part-of <the
creation's id>` names it) is gone on with first, whatever `config show` names
(`docs/engine/saved-run.md` → „Going on with a run"): to its end, its commit included, since the
next step's worktree starts from that commit.

A correction the owner sends, at any point of the creation, to a line setup's report lists
as „Drafted for you" or „Drafted from the code" is written as `docs/engine/setup.md` → „Step 5 — Check,
report and commit" says, in the creation's worktree once it exists, and committed on its branch, so the
runs after it read the corrected records.

Where everything being made is set up already and no such setup is left, setup does not run.
The step is saved as „1 — Setup", its section naming the surfaces set up, the open lines
setup's report gave, and what the owner corrected in its found list.

## 2 — The worktree

The creation's worktree is entered now, from the commit setup made (`docs/engine/steps.md`
→ 1 → „Isolation", items 1–3, the worktree named `create`, `create-2` where that name is
taken), and saved at once with `design-harness run save --entered-tree`. Every run the
creation starts after this works in it, and its branch is the one the owner merges. Saved
as „2 — The worktree".

## 3 — The README

Where a README is being made: the Skill tool, `design-harness:improve <the readme
surface> review the whole design`, which is no note (`skills/improve/SKILL.md` → „A sync, or
a design run"). The run writes the README from the records (`docs/readme/run.md` →
„The scope": a README that does not exist yet), as a part (below, „A part's start and
end"), asking only at its own stops (`docs/readme/core.md` → „Where a README run stops").
The README is made first because it is short and asks little, so the owner has one
finished result early. Saved as „3 — The README", its section naming the commits, what the
report says to publish first and the report's open items.

## 4 — The homepage

Where a site is being made: the Skill tool, `design-harness:improve <s> review the whole
design`, which is no note — a whole-site run on a site whose look is exploring (`docs/site/run.md` → „The routing
table": the look route, the structure pass first). As a part, it differs from such a run
started by the owner only where this doc says:

- **The site's structure is not asked.** The structure agent's first-ranked structure is
  taken: a new site has no public URL to lose and no visitor used to its pages, so a
  wrong page set costs a later run, not a visitor. The run prints the site map it takes,
  and the report lists it (`docs/site/whole-site.md` → „Where a site run stops"). A word
  of the owner's about which pages the site has, given before the argument agent is
  resumed with the pick, is taken as the answer to the stop.
- **Every other stop is asked** as its doc says: the arguments, as text; the language
  sheet; the first screens where `docs/site/core.md` asks them; the redrawn pictures; a
  new set of photographs; after the build.
- **Its end** (below, „A part's start and end"): no settle question and no lessons.

When it has reported, the creation writes into its own `run.md`, under „4 — The
homepage": the argument and the look the owner picked, the preview link, the structure
taken, what the report says to publish before the site goes live, each capability the owner
left out at the arguments question (`docs/site/page.md` → 3 → „The material" → „Nothing is
left out without asking"), and **the page queue** (`docs/site/whole-site.md` → 4 → „The page
queue") as the report gave it, each entry its page and its note — the queue is in no other record, and
step 6 builds from it. Saved as „4 — The homepage".

## 5 — The homepage question

Asked by the creation itself, once step 4 has reported and the owner has the preview
link — the settle question for the look (`docs/site/settle.md` → „The question"), asked
here, in the creation, in place of at the end. One `AskUserQuestion` call, one question:
„Your homepage is built in the look you picked: <the preview link>. Settle on this look
and build the other pages in it?", the pages named after it in plain words. Its options:

- **„Settle and build the rest (Recommended)"** — „The look is kept for every page from
  now on. Claude writes and lays out each other page itself, in this look and on the
  message you picked; you look at them all at the end." Where the queue holds no page,
  the option is „Settle on this look (Recommended)", its description the first sentence
  alone.
- **„Show me three other looks"** — „New designs for the homepage, beside the one built
  now, which stays one to compare."
- **„Stop here"** — „The homepage stays on its branch, the look not settled; nothing more
  is built. `/design-harness:improve <s>`, followed by what you want, goes on from it later."

What each does:

- **Settle** — the look is settled as `docs/site/settle.md` → „What „Settle" writes"
  says for the look, in the creation's worktree, committed on its branch; saved as „5 —
  The homepage question", then step 6.
- **Show me three other looks** — the Skill tool, `design-harness:improve <s>/<the
  homepage, defaults.indexPage>`, no note, as a part: the look route on the homepage, its
  three new directions drawn beside the built candidate (`docs/site/run.md` → „Two
  modes" → `look: exploring`). Its stops are asked; its end is a part's. A capability the
  owner left out at an earlier arguments question of this creation stays out of its
  arguments and its pictures, and is not asked about again. When it has
  reported, the creation writes into its `run.md`, under „5 — The homepage question:
  other looks <n>" (<n> counting from 1), the argument and the look the owner picked there,
  its preview link, its commits, what its report says to publish first and every capability
  left out so far, which stand in for step 4's from then on, and saves it by
  that name. Where that run built nothing, what stood
  before it stands, with any capability left out there added, and the section says so. Then
  this question again, with the preview of the look that stands. The queue stays as step 4 wrote it.
- **Stop here** — `IDENTITY.md` records what was built as the current candidate, as
  „Keep exploring" does (`docs/site/settle.md` → „What „Keep exploring" leaves"),
  committed on the branch; then 7, with no page built.

A word of the owner's typed instead, under „Other" or in the conversation, is read as a
correction of the homepage before anything is settled: it is made on the branch as a
correction after a run's build is (`docs/engine/steps.md` → 6, item 4), and the question
is asked again.

## 6 — The other pages

Once the look is settled, each entry of the page queue, in its order: the Skill tool,
`design-harness:improve <s>/<page> auto`, as a part. The entry's note goes after the page
where the queue gives one; an entry written while the look was exploring („keep the
current look and rework this page's body") is run as the settled look reads it, with no note: a
page rework in the settled look (`docs/site/whole-site.md` → 4 → „The page queue": once
the look is settled, each page whose own mode is exploring with no note). A fix run the
queue puts first keeps its note.

Under `auto` the run takes its recommended answer at each stop — the argument, the
composition, the first screens, the pictures — and returns what only the owner can decide
as decision-stop items (`docs/engine/steps.md` → „Unattended runs (`auto`)"); it works in
the creation's worktree and ends with its record closed. A capability the owner left out at
the homepage's arguments question (4 or 5, above) is left out of these pages too: that was the
owner's answer. After each, the creation writes
into its `run.md`, under „6 — Page: <page>", what the run built, what it chose at each
stop with the runner-up it passed over, its decision-stop items and its after-captures,
and saves the step by that name. One line tells the owner which page is done and which
is next, and that the work can be stopped and the branch merged as it stands.

A page the run left unbuilt — a decision-stop item it could not settle, a check that
failed — stays unbuilt, is named in the creation's report with the reason, and the next
page goes on.

## 7 — The report

When the last page is done, the creation stopped at „Stop here", or, where no site is
being made, step 3 has reported:

- **Exactly one link first**: the preview, the site's dev server in the creation's
  worktree, serving every page built („Your new site: …") — checked first, and started
  again where it does not answer, as `docs/engine/steps.md` → 1 → „The surface's dev
  server" says, the report naming its port, how to stop it, when it stops by itself and the
  command that starts it again (`docs/engine/steps.md` → 7 → „The branch and the preview
  link"); a creation that made only the
  README links the README as `docs/readme/core.md` → 7 does.
- **What to publish before the branch is merged**, right under the link: each capability a
  page or the README states that the published version lacks, as the parts named them.
- **What was made**, page by page: the page, what it argues in one line, and for a page
  built without a question, what the run chose and the runner-up; the README, where one
  was made.
- **What the owner may want to change**: every decision-stop item, every page left
  unbuilt with its reason, every finding the parts left open, a capability left out of the
  site that the README states, the setup's open lines
  that a page now shows as a gap (`docs/site/records.md` → „Trust is content").
- **The branch** and its commits, which the owner merges with the project's own
  workflow; the creation never merges. Then the line: „Once you say the work is done, I
  ask which lessons to file" — with „whether to keep these pages' layouts as they are,
  and" before „which lessons" only where the owner settled the look at step 5 („The end",
  item 2).

Saved as „7 — Report": from then on, the creation is no longer offered as unfinished.

## The end

What the owner asks for after the report — a line, a picture, a section — is made on the
branch as a correction after a run's build (`docs/engine/steps.md` → 6, item 4). When the
owner says the work is done:

1. **The lessons**: `/design-harness:lessons` (the Skill tool), once, with no surface
   named, so the README's lessons are filed beside the site's (`docs/engine/steps.md` →
   8).
2. **The pages' layouts** — where the owner settled the look at step 5, for every page
   built, the homepage among them: one
   `AskUserQuestion` call, one question, the settle question for each page built
   (`docs/site/settle.md` → „The question" → „A page"), asked once for all of them as
   one list. The message before it numbers the pages; the question repeats the list and
   reads „Keep these pages' layouts as they are from now on? To leave some open, type
   their numbers under Other." — „Keep them all (Recommended)" („A later run improves
   each page within its layout; a new layout takes your word for it"), then „Leave them
   all open" („A later run on a page with no note proposes new layouts for it"). Numbers
   typed under „Other" leave those pages open and settle the rest. Each settled page is
   written as `docs/site/settle.md` → „What „Settle" writes" says, committed on the
   branch.
3. `design-harness run finish`: the creation's record goes, with any part still saved;
   the branch stays.

## A part's start and end

Each run the creation starts — setup and every design run — is a part of it, and differs
from the same run started by the owner only here:

- **Its start.** It starts saving with `--part-of <the creation's id>`
  (`docs/engine/saved-run.md` → „Saving as the run goes"), and asks nothing about
  unfinished work: where the creation goes on, an unfinished part of the same request is
  gone on with, any other part thrown away (`docs/engine/saved-run.md` → „An unfinished
  run" → „A part of a creation").
- **Its worktree** is the creation's (`docs/engine/steps.md` → 1 → „Isolation": the
  session already sits in one); setup, which enters none, runs before it exists. A part
  never removes it and never offers to.
- **Its dev server.** Where an earlier part left the site's server running, the part works
  on that one: a framework's dev server can refuse a second start in one folder (Astro's
  does). Each `design-harness config show --surface <s> --port auto` of the part is then
  run with `--port <the port of the preview link the creation's run.md names>` in its
  place, so step 1 finds the server answering (`docs/engine/steps.md` → 1 → „The surface's
  dev server"); where it no longer answers, the part starts it on that port. A server a
  part found running is not its own to stop, under `auto` neither.
- **Its links.** A design run on the site follows the site's links as every site run does,
  save that a link to a page of the queue not built yet stands as it is, listed in its
  report as waiting for its page (`docs/site/core.md` → 6 → „The site's every link is
  followed").
- **Its end.** A design run that is a part reports as its procedure says, but for the
  lessons line and any question the procedure asks at a run's end (the site's settle
  question): the creation asks those once, for the whole. A part not under `auto` leaves
  its server running for the creation's next question; one under `auto` stops a
  server it started itself, as every unattended run does, and the creation starts it again
  where its report finds none. It then closes its record (`design-harness run finish`) at
  once, not when the owner says the work is done: what it found is in the creation's
  notes, and the creation goes on. Under `auto` it closes it right before its report, as
  any unattended run does.
