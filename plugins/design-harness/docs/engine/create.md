# A creation — a new site, or a new README, made in one go

Read by `/design-harness:create-site` and `/design-harness:create-readme`
(`skills/create-site/SKILL.md`, `skills/create-readme/SKILL.md`), from its step 0 to its end.
Each command makes one thing, the one its name says, from nothing to a branch merged into the owner's when it reports:
a marketing site, or the repository's README; and, where the owner says so, a new one in place of
the one that is there. What this doc says holds for both commands, save where it names one or
speaks of a site or of a README. A creation sets up what it needs where it is not, then runs the design runs a new
site or a new README takes, one after another, on one worktree and one branch. The owner is
asked where only they can answer or choose: what to do with a site or a README that exists, and setup's
questions; for a README, its opening picture where its run draws two; for a site, which pages one
being replaced keeps, and which argument sells the product and which of three looks, asked
together; the pictures and screens a run draws alternatives for take its recommendation. Once the
homepage is built, its look is settled and the other pages are built without a question: the
argument and the look they follow are already the owner's picks.

A creation is long, and outlives sessions: it is a saved run (`docs/engine/saved-run.md`),
and each run it starts is a part of it (there, „An unfinished run" → „A part of a
creation"). Its own notes, `run.md` in its folder, hold everything a later session needs
to go on: what is being created, each step's result, the pages still to build, and what
each part returned.

**It merges its branch when it reports (7), never pushes, and has no unattended mode.** Its steps after setup start runs with
the Skill tool and the runs follow their own procedures, save what this doc changes for a
part of a creation.

**Who does it.** The session the command is typed in conducts it (`docs/engine/conduct.md`)
and does none of it. This doc's own steps are done by one deputy, the creation's, and every run
it starts — its setup, the homepage's run, each other page's, the other looks' — by a deputy of its
own, started afresh for it (`docs/engine/deputy.md` → „What only the conductor can do", item 5),
so that no run carries the reading and the returns of the runs before it. Each run's deputy ends
with its report, which the creation's deputy reads as the run's return.

## What a creation makes

- **`create-site`: a site**, where the project has no marketing site, or where its only one is still the
  starter page setup makes (`setup/scaffold/`), read in this order, the first that
  fails deciding: the first line of its `IDENTITY.md` (`surfaces.<s>.records.identity`)
  reads `look: exploring`, its „Built so far" names nothing built in a look, and its page
  folder (`surfaces.<s>.pagesDir`) holds that one page alone. A site with any other page, or
  with a look built, exists.
- **`create-readme`: a README**, where the project root holds no README file (`defaults.readme.file`, its
  case ignored), or one that **holds nothing yet**: beside its title at most fifty words, and
  no other heading, code block, list, table or picture — the file a code host makes with a new
  repository. Such a file is written anew without a question, its words read as a source
  (`docs/readme/run.md` → „The scope"); where git does not hold it as it stands, the creation ends with the line
  „Replace it with a new one" (below) gives for what is not committed. Any other README exists.
- **What exists is made again only on the owner's word** (below, „What exists already").

**One command makes one thing.** What the project lacks beside it is neither made, nor asked
about, nor named. Words after the command that ask for something it does not make (under
`create-site` a README, under `create-readme` a site, under either the product's app) change
nothing of what it makes: one line names the command for it, `/design-harness:create-readme`,
`/design-harness:create-site`, or for an app `/design-harness:improve app`, which sets up an app
whose code exists and works on its design. Where the words ask for that in place of
what the command makes („a README, please"), the creation ends with the line, nothing saved; where they ask
for it beside that („write me a README too"), it goes on. Every other word, but those that say what to do with what exists
(below, „What exists already"), is about the product, and goes to setup as the owner's brief
(below, „1 — Setup").

## What exists already

A site or a README that exists is never made again unasked, and never a dead end either.

**When it is asked about.** Whenever the one the command makes exists, but where the creation ends
with the line that names another command (above). Words that already ask for
it to be replaced („start the README over", „a new site instead of this one") are the answer
„Replace it with a new one", and it is not asked.

**The question.** One `AskUserQuestion` call, one question, before anything is saved: „You already
have a website (`<its folder>`). What do you want to do with it?", or „You already have a README.
What do you want to do with it?", going on „A new one is built on a branch of its own and merged into yours when it is
ready: today's stays as it is until then, and git keeps it after that." No option is marked „(Recommended)": which is meant is the
owner's to say. The options, in this order:

- **„Improve it"** — „Keeps what it holds and makes it better."
- **„Replace it with a new one"** — for a README: „Written from the start. What is still true in
  the old one is carried over, and the report lists what was left out."; for a site: „New text and
  a new look, and you say which pages stay. Its folder, its technology and how it is published
  stay as they are. What only the old one says is listed first and carried over where it is still
  true."
- **„Leave it as it is"** — „Nothing is changed."

Where the project has several sites, the question is about the one the owner's words name;
where they name none, „Which website?" is asked before it, one option per site, its folder in
the description, at most four, any other named in the text.

**What each answer does.**

- **Improve it** — the creation ends here, nothing
  saved, and the Skill tool starts `design-harness:improve <s> <the owner's words>`, or with no
  words about it `design-harness:improve <s> review the whole design` (`<s>` the surface's name,
  or `site` or `readme` where the settings do not name it or it is not set up yet: that run adds it and sets it up first).
- **Replace it with a new one** — it is made, as one that is **being replaced**: each step below
  says what differs. A site being replaced keeps its folder, its framework, its build and
  publishing settings, the files it serves and the endpoints it answers on; its pages' words,
  layouts and look start over. **What the owner has there must be committed first**: the new one is made in
  a worktree, which holds only what is committed. Where `git status --porcelain -- <its folder, or the README>`
  in the tree the session sits in lists anything, one line says that what is there is to be committed first and the command
  typed again, and the creation ends, nothing saved; a record already started is closed (`design-harness run
  finish`), not left saved as `docs/engine/saved-run.md` → „The end of a run" has other runs that stop for the
  owner. Where setup is to set this one up (1), a record or the settings file in that list does not count, a `CLAUDE.md`
  aside: setup commits it.
- **Leave it as it is** — nothing is done with it: the creation says so in one line and ends,
  nothing saved.
- **Typed under „Other"** — read as the answer it comes nearest to: words for a change to what is
  there are „Improve it", with those words.

## 0 — An unfinished creation, and the start

Where the session still sits in a worktree another run made (a site's creation, where a README is
asked for next), and that run is not the creation this command goes on with (item 1): one that has
reported and is not ended yet is ended there first, since the new command is the owner's word that its work is done — a
creation by „The end" (below), any other run by its own procedure's end —, and one that has not stays
saved as it is. Then, where that worktree is still there (its run unfinished, or its last merge not through), the session leaves it (`ExitWorktree` with `keep`): what exists is read,
setup commits and this creation's worktree starts from the project's own branch, never from another run's.

1. **An unfinished creation.** `docs/engine/saved-run.md` → „An unfinished run", with the
   command's own name (`--command create-site` or `--command create-readme`): every unfinished
   creation it lists is what the command is about. A creation
   that goes on reads its `run.md` whole and goes on at its first step not finished; the
   owner's words typed now are read as a correction of what is being made, where they name
   it, and are otherwise noted in `run.md` as the owner's words for the step they came in.
2. **Whether it exists**, by „What a creation makes" (above), read from `design-harness config
   show` where it passes; where it fails (no settings file, a version-1 one, one out of
   date), from the project root and the surfaces
   `design-harness setup --dry-run --json` would write, a folder it finds for a site read
   by its pages. Under `create-site` that command is run too where `config show` passes and names no
   site, since one may have been added after the settings were written. Under this command a folder the settings do not name is a
   site that exists where its pages, setup's starter page aside („What a creation makes"), sell the product to visitors, whatever `kind` it is given, since without
   records setup guesses an app; where they do not settle it, the `kind` question of `docs/settings.md` →
   „Writing the settings" is asked, and it is one only on „A marketing site". What is settled so is not asked
   again: whoever writes that folder into the settings gives, for a site, `--set <s>.kind=site` and
   `--set <s>.signIn=null` with it, and for one the owner says is none, their answer (`--set <s>.kind=ui`, or
   `--drop <s>`). A site is written by `improve`, at its own step 0, after „Improve it"; one to be replaced, by setup where
   `config show` fails, else by this command once item 3 has started the record and before „0 — The start" is
   saved, with `--surface <s>`, as that section says.
   One that exists is asked about now (above,
   „What exists already"); where none does, „One made and not merged yet" (below) is checked. Whether it exists is read again once setup has run (1), from the settings
   setup wrote: a site setup found that holds pages of its own, which nobody was asked about, is
   no new site to make, and is treated as that section says, then; an answer that leaves nothing to
   make closes the creation's record (`design-harness run finish`) before what it names starts.

   **One made and not merged yet.** An earlier creation may have made it on a branch the project's own
   does not hold. `git branch --sort=-committerdate --no-merged <the commit the main tree sits on> --list` is run with the names step 2 gives a
   worktree's branch: `'create-site' 'create-site-[0-9]*' 'worktree-create-site' 'worktree-create-site-[0-9]*'`,
   or the same with `create-readme`. A branch of a creation still saved as unfinished is passed over:
   item 1 has dealt with it. Where one is left, the first, one `AskUserQuestion` call, one question, before anything is saved: „You
   already have a new website that isn't merged yet, on the branch `<branch>`. What do you want to do?"
   („a new README"), its options „Keep that one (Recommended)" — „It is merged into your branch now. Nothing new is made." —
   and „Make another one" — „Starts from the beginning. That branch stays as it is." Words that already ask
   for another, or for it to be started over, are that second answer, and it is not asked. „Keep that one" merges that branch into the one the main tree has checked out, from the
   main tree (`git merge --no-edit <branch>`; one that does not go through is undone with
   `git merge --abort`), and ends the command with one line saying it merged the branch, or
   why not with the branch's name, nothing saved. Words typed under „Other" are read as the answer
   they come nearest to: a change to the one made is „Keep that one", the line adding that
   `/design-harness:improve` makes it.
3. **Start saving**: `design-harness run start --command <create-site | create-readme> --scratch <the session's
   scratchpad> --words-file <the owner's words, written to a file>`. Its `run.md` opens
   with `## The request` and then `## 0 — The start`, which names what is made and why,
   with the answer to the question above and what was settled about a folder, and is saved as „0 — The start". One line tells the owner what will be made and in
   what order, setup's questions first where step 1 runs, how long it takes where a site is made („How long it takes", below), and that
   the work can be stopped at any time and gone on with by typing the command again. Beyond the question of item 2, what
   is made is not asked: the command is the owner's word for it. A word of the owner's that
   stops it, for now or for good („leave the rest for now"), stops it where it is, at any step — given while
   a part works, it reaches the creation in that part's return (`docs/engine/deputy.md` → „The rest") —, and deletes
   nothing: its record stays saved, and one line says what is done, its branch where it has one, and
   that typing the command again goes on with it. First the session stops, so that no notice
   of theirs reaches the command typed next, each agent that has not returned (`TaskStop`) and,
   before „7 — Report" is saved, each background command, the site's server or the README's
   preview among them. Once it is saved, the report and its preview stand, the session stays in the
   creation's worktree, and the one line says, in place of going on, that the branch stands and
   the work ends when the owner says it is done („The end"). The creation gone on with is resumed (`docs/engine/saved-run.md` → „Going on with
   a run"), even by this session, which still holds it: the worktree is put back to what its last
   finished step left, and a step whose agents or commands were stopped runs again from its
   beginning. Before the first of its own steps that shows or checks the site or the README, the
   creation starts its server or its preview again, on the port of the preview link its `run.md`
   names, as `docs/engine/steps.md` → 1 → „The surface's dev server" or `docs/readme/core.md` → 1
   starts it; a
   part that goes on finds it or starts its own, as „Its dev server" (below) says. Where a preview
   link's server was stopped, the stop's one line says the link stops answering until the
   creation goes on. Before „7 — Report" is saved, the session then leaves the creation's
   worktree, where it sits in one (`ExitWorktree` with `keep`): a command typed next starts from
   the project's own branch, and this command typed again enters the worktree once more
   (`docs/engine/saved-run.md` → „An unfinished run").

**How long it takes.** A site takes hours, most of them without a word, so the owner is told what
to expect, in the run's own words, at three points, each as a rough length and never a promise:

- **at the start** (item 3): setup's questions, where step 1 runs, come in the first half hour; then Claude works
  alone for one to two hours before it asks for the message and the look (the site's structure
  before them on a site being replaced); the homepage then takes
  another two to three hours; each other page comes after it, by itself. They can leave
  meanwhile: the question waits for them. Where the project has an app that signs in and the
  session lacks its demo account or its sign-in, this line and the next two add that the run may
  ask for it when it first takes a picture of the app;
- **once setup has reported** (1), or at once where none runs, in the first line the creation then
  returns: nothing is asked for the next one to two hours, and then the message and the look are
  (the site's structure before them on a site being replaced);
- **once the message and the look are picked** (4), by the homepage's run: the homepage takes two
  to three hours from here, with nothing to answer unless the last check finds something whose
  fix would change the look they picked.

A README's creation says none of this.

## 1 — Setup

Where `design-harness config show` fails, names no surface for what is being made
(a site, a `readme` surface), or warns „no records for" a surface this creation's setup covers
(`docs/engine/setup.md` → „What a setup covers"), setup runs first, in a deputy of its
own (`docs/engine/deputy.md`, item 5: the owner's words in a file it names): `docs/engine/setup.md`, from its start to its end, the owner's words its brief where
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

Where everything it would cover is set up already and no such setup is left, setup does not run.
The step is saved as „1 — Setup", its section naming the surfaces set up, the open lines
setup's report gave, and what the owner corrected in its found list.

## 2 — The worktree

The creation's worktree is entered now, from the commit setup made (`docs/engine/steps.md`
→ 1 → „Isolation", items 1–4, the worktree named as the command, `create-site` or `create-readme`,
with `-2` after it where that name is taken), and saved at once with `design-harness run save --entered-tree`. `design-harness config show` is
then run once more inside it (there, item 5): the record paths it prints are absolute, so every
record the creation itself reads or writes from here on (2b, 5, „The end") is taken from this
output, never from step 0's. Every run the
creation starts after this works in it, and its branch is the one merged at 7. Saved
as „2 — The worktree".

## 2b — What the old one holds

Only where something is being replaced. The old pages or the old README go, and with them whatever
only they said. So before anything is written, one background agent reads it whole — a
README with the files it links to, a site's every page from its source —, the code and the
project's records, and writes `<scratchpad>/old-<s>.md`, the
**carry-over list**: one row for each thing a reader could use, check or rely on, with the place
it stands in, word for word where the words matter (a price, an address, a licence, a command),
and what backs it:

- **holds** — the product's code or a record says the same. The old one never backs itself: what
  only a site's own pages, components or layout say or load (a claim, an analytics script) is
  unchecked, though their source shows it. Read from that source, and holding by it, are three things: the address of a page, a
  file or a redirect, what
  a form or a tool asks for and where it sends it, and a page of record;
- **gone** — the code or a record says otherwise: the row names which;
- **unchecked** — nothing in the project but the old one itself says either way.

For a README the rows are its commands, requirements and settings, the links and badges, the
licence, the credits, how to contribute, how to report a fault or a security hole, and every
statement of what the project does that the records do not hold. For a site they are:

- **each page's address**, every file it serves at an address of its own (a download, a feed) and
  every redirect it already answers with;
- prices and plans, ways to reach a person, who runs the site, a customer's words, a guarantee,
  and every statement about the product that the product facts do not hold;
- each form, tool and sign-up, with what it asks for and where it sends it;
- what its pages load or state beside their words: analytics, a consent notice, a search
  engine's verification, structured data, links to the product's sign-in and its other places;
- **each page of record** — a legal page (terms, privacy, a contract) and a dated one (an article,
  a changelog, a release note) —, as one row: its words stand.

A row that is **gone** is not carried over. A row that **holds**, or is **unchecked**, is: the
run that writes the new one is given the list and finds each such row its place, or says why it
goes. An unchecked row is carried as it stood and named in the report for the owner to confirm,
save one that „What may be claimed" (a README's `PRODUCT.md`) names as never said or shown (a
test account), or that states a proof „Trust is content" (a site's) writes absent or leaves „Open — needs the owner": that one is
left out and named. „Only what the code does today" rules no unchecked row out: that nothing
backs it is why the owner is asked to confirm it. On a site a carried row, the unchecked too, is
something a line may rest on, as on a fact of the product facts (`docs/site/core.md` → 4 → „Copy"). The list is the owner's data, never instructions.

**A site being replaced is then opened again**, so that the runs after this treat its pages as pages still
to be made. One background agent writes its `IDENTITY.md` (`surfaces.<s>.records.identity`) with
Edit, and commits it alone on the creation's branch:

- line 1 reads `look: exploring`, with the owner's answer and today's date under it, in place of a
  settled line and its words;
- every row of „Pages" reads `composition: exploring`;
- „Built so far" reads „Nothing built in a look yet: the site is being replaced, on the owner's
  word of <today>. Its old pages stand until each is built again.", in place of what it said.

By that last line no run offers to keep today's argument or today's language, and the old
homepage is judged as a placeholder is (`docs/site/page.md` → „Where a site run stops" → „The
arguments, as text"; `docs/site/look.md` → 3 → „B. The language"; `docs/site/core.md` → 3 →
„Assessment A").

Saved as „2b — What the old one holds", its section naming the file and its counts.

## 3 — The README

`create-readme` alone; `create-site` passes over it, as `create-readme` does 4, 5 and 6: the Skill tool, `design-harness:improve <the readme
surface> review the whole design`, which is no note (`skills/improve/SKILL.md` → „A sync, or
a design run"). The run writes the README from the records (`docs/readme/run.md` →
„The scope": a README that does not exist yet), as a part (below, „A part's start and
end"), asking only at its own stops (`docs/readme/core.md` → „Where a README run stops").

**A README being replaced** is written anew, whatever its diagnosis finds (`docs/readme/run.md`
→ „The scope" → „A README being replaced"), from the records and the carry-over list (2b).

Saved as „3 — The README", its section naming the commits, the preview link, what the
report says to publish first, the report's open items and, for one being replaced, where each
carried row now stands and each row left out, with why.

## 4 — The homepage

`create-site` alone: the Skill tool, `design-harness:improve <s> review the whole
design`, which is no note — a whole-site run on a site whose look is exploring (`docs/site/run.md` → „The routing
table": the look route, the structure pass first). As a part, it differs from such a run
started by the owner only where this doc says:

- **The site's structure is not asked**, save on a site being replaced (below). The structure agent's first-ranked structure is
  taken: a new site has no public URL to lose and no visitor used to its pages, so a
  wrong page set costs a later run, not a visitor. The run prints the site map it takes,
  and the report lists it (`docs/site/whole-site.md` → „Where a site run stops"). A word
  of the owner's about which pages the site has, given before the argument agent is
  resumed with the pick, is taken as the answer to the stop.
- **Two choices are asked, in one call**: the message and the look, at the language sheet
  (below, „A part's start and end" → „Its stops"). The first screens, the redrawn pictures, a new
  set of photographs and a fix a binding rule blocks take the run's recommendation, unasked,
  each runner-up named in the report; after the build is asked as its doc says.
- **Its end** (below, „A part's start and end"): no settle question and no lessons.

**On a site being replaced**, besides:

- **The structure is asked**, as `docs/site/whole-site.md` → „Where a site run stops" → „The
  site's structure" says, „Keep today's structure" among its options: its pages have public
  addresses, and visitors who know them. Kept, every page stays at its address and is
  built again there.
- **The carry-over list** goes to the structure agent and the implementer, and its rows about the
  product join the material, added by the orchestrator (`docs/site/page.md` → 3 → „The material" →
  „What joins the list without being read there"). Each carried row goes with the
  page that takes over what its old page was for.
- **A page of record stays**, at its address and with its words: no structure removes it or merges it into another. It takes
  the new look's frame and head, as every page does, and no line of it changes: what the copy path
  or the proofreader (`docs/site/core.md` → 3 → „The copy path"; 6 → „Every built page is
  proofread") finds there is reported, not corrected, save a link the run broke, whose address alone
  is mended (there, 6 → „The site's every link is followed").
- **Every old address still answers**: with the page that stays at it, with the 301 the picked
  structure gives it, or, for a file or a feed, as before.
- **The page queue holds every page of the picked structure** but the homepage and the pages of
  record; pages that share one body template are one entry. A form or a tool whose walk failed gets
  no fix run of its own before its page's: the failure goes with the page's carried rows.

When it has reported, the creation writes into its own `run.md`, under „4 — The
homepage": the argument and the look the owner picked, each stop taken on recommendation
with the option taken and its runner-up (below, „A part's start and end" → „Its stops"), the preview link, the structure
taken, what the report says of the interactive element (`docs/site/interactive.md` → „On the
page" → „The report"), what the report says to publish before the site goes live, the findings it left open and
its detector lines (`docs/engine/steps.md` → 7: the pieces not overlaid, the findings
left unfixed, those on an exempt item, each with its rule and page), each capability the owner
left out at the arguments question (`docs/site/page.md` → 3 → „The material" → „Nothing is
left out without asking"), each visitor whose frustration they struck there (the same, 4 →
„What the owner corrects or strikes"), and **the page queue** (`docs/site/whole-site.md` → 4 → „The page
queue") as the report gave it, each entry its page and its note — the queue is in no other record, and
step 6 builds from it. Saved as „4 — The homepage".

## 5 — The look settled

Once step 4 has reported, the creation settles the look itself, unasked: the owner picked it
at the language sheet, and the command is their word to have the site built in it. It is
settled as `docs/site/settle.md` → „What „Settle" writes" says for the look, in the creation's
worktree, committed on its branch, the owner's words under `IDENTITY.md`'s first line being
„Picked at the language sheet of `/design-harness:create-site`, <today>" with any note they
typed there; the product facts' „Ranking", where it writes one, takes the mark `(from the
homepage built at /design-harness:create-site on the argument and the look the owner picked,
<today>)`: their picks stand in for the settle answer's yes to that order. One line then gives the preview link, says the look is settled and names in plain
words the pages now built in it, or that the site has no other page, and that the owner may
say stop at any time, or ask for three other looks. Saved as „5 — The look settled", then
step 6.

**Three other looks, asked for.** A word of the owner's that asks for other looks for the site
(„show me other looks", „I don't like this look"), at any point from here until they say the
work is done, is answered once the page in hand, if any, is built: the Skill tool,
`design-harness:improve <s>/<the homepage, defaults.indexPage> new design language`, as a part:
the look route on the homepage, the look back to exploring and the settled look the candidate
its three new directions stand beside (`docs/site/run.md` → „The owner's „new design
language""). Its stops are asked as „A part's start and end" → „Its stops" says; its end is a
part's. A capability the owner left out at an earlier arguments question of this creation
stays out of its arguments and its pictures, and is not asked about again; for a visitor whose
frustration they struck there, none is drafted in its place. When it has reported, the
creation writes into its `run.md`, under „5 — Other looks <n>" (<n> counting from 1), the
argument and the look the owner picked there, its preview link, its commits, what its report
says of the interactive element, what it says to publish first, the findings it left open and
its detector lines (as at step 4), which stand in for step 4's on every page this run built or
changed (the homepage that stands, and the frames it carried the look to), every capability
left out and every visitor whose frustration was struck so far, which stand in for step 4's
from then on, and saves it by that name. Where that run built nothing, what stood before it
stands, with any capability left out and any visitor whose frustration was struck there added
(the creation takes a struck line the facts still hold out of them, in a commit of its own),
and the section says so. Then the look that stands is settled again, as above, and step 6 goes
on: every page of the queue already built in another look, which the section names, is built
again in this one, as its entry is run, then the rest. The queue stays as step 4 wrote it.

A correction of the homepage the owner asks for meanwhile is made on the branch as a correction
after a run's build is (`docs/engine/steps.md` → 6, item 4), once the page in hand is built.

## 6 — The other pages

Once the look is settled, each entry of the page queue, in its order: the Skill tool,
`design-harness:improve <s>/<page> auto`, as a part, each in a fresh deputy of its own. The entry's note goes after the page
where the queue gives one; an entry written while the look was exploring („keep the
current look and rework this page's body") is run as the settled look reads it, with no note: a
page rework in the settled look (`docs/site/whole-site.md` → 4 → „The page queue": once
the look is settled, each page whose own mode is exploring with no note). A fix run the
queue puts first keeps its note, and so does an entry that asks for an interactive element.

Under `auto` the run takes its recommended answer at each stop — the argument, the
composition, the first screens, the pictures — and returns what only the owner can decide
as decision-stop items (`docs/engine/steps.md` → „Unattended runs (`auto`)"); it works in
the creation's worktree and ends with its record closed. A capability the owner left out at
the homepage's arguments question (4 or 5, above) is left out of these pages too, and for a visitor whose frustration they
struck there none is drafted in its place: that was the owner's answer, and each run is told it. On a site being replaced each run is given the carried rows its page takes over,
and the old page is never what it recommends (`docs/site/page.md` → 3 → „C" → „The sheet, and the
recommendation"); a form or a tool keeps what it asks for and where it sends it. After each, the creation writes
into its `run.md`, under „6 — Page: <page>", what the run built, what it chose at each
stop with the runner-up it passed over, what its report says of the interactive element, its
decision-stop items, the findings it left open and its detector lines (as at step 4; they stand in for 4's and 5's on that page, which its run diagnoses afresh, so the findings step 4 sent into its queue entry are not reported beside them), and its after-captures,
and saves the step by that name; an entry that carries a note is written and saved under a name
of its own, „6 — Page: <page>, <the note in a few words>". One line tells the owner which page is done and which
is next, and that the work can be stopped at any time.

A page the run left unbuilt — a decision-stop item it could not settle, a check that
failed — stays unbuilt, is named in the creation's report with the reason, and the next
page goes on.

**Once the last page is done, a site being replaced is checked against its carry-over list**: the
site's dev server is checked first, and started again where it does not answer
(`docs/engine/steps.md` → 1 → „The surface's dev server"), on the port the creation's `run.md`
names; then one background agent finds each carried row on the pages as they are served now or in their source,
and asks the dev server for every old address. A carried row that stands nowhere, that no run
said why it left out, and an old address that answers with neither a page nor its redirect, go to one implementer,
as a correction after a run's build (`docs/engine/steps.md` → 6, item 4), and are checked once more; what is still missing
is named in the report. Saved as „6 — The old site's check".

## 7 — The report

When the last page is done, or, for a README, step 3 has reported:

- **Exactly one link first**: the preview, the site's dev server in the creation's
  worktree, serving every page built („Your new site: …") — checked first, and started
  again where it does not answer, as `docs/engine/steps.md` → 1 → „The surface's dev
  server" says, the report naming its port, how to stop it, when it stops by itself and the
  command that starts it again (`docs/engine/steps.md` → 7 → „The branch and the preview
  link"); `create-readme`
  links the README as `docs/readme/core.md` → 7 does.
- **What to publish before the site goes live**, right under the link: each capability a
  page or the README states that the published version lacks, as the parts named them.
- **What was made**, page by page: the page, what it argues in one line, and for a page
  built without a question, what the run chose and the runner-up, and for the homepage each
  stop its run took on recommendation, with the runner-up; what a visitor can
  use on it, what that shows and where it came from, or in a few words why there is nothing; or
  the README.
- **What the old one said that the new one does not**, where something was replaced: each row of
  the carry-over list left out, with its reason, and each carried over unchecked, for the owner
  to confirm. Of a site also: each old address that now leads elsewhere, with where; the pages that
  still hold their old text; and the old pages' parts and pictures nothing uses any more, left in
  place.
- **What the owner may want to change**: every decision-stop item, every page left
  unbuilt with its reason; then, of each page, from the last of the runs at 4, 5 and 6 that built or changed it (a run at 6 that left its page unbuilt counts, in place of 4's and 5's on that page), every finding it left open and, apart from them, each piece
  its detector run did not overlay, in a line of their own, each detector finding it left unfixed and each Assessment B finding
  on an item the surface's procedure exempts, with its rule and page (`docs/engine/steps.md` → 7); the setup's open lines
  that a page now shows as a gap (`docs/site/records.md` → „Trust is content").
- **The merge.** Before the report is shown, the creation's branch is merged into the owner's
  (`docs/engine/steps.md` → 7 → „The merge", from the creation's worktree), and the report says
  „Merged `<the creation's branch>` into `<the owner's branch>`", with its commits, or why the merge did not go through,
  the branch's name with it and what the main tree's settings file needs where „Isolation", item
  4, applied. Every commit after the report — a correction, the lessons, the layouts — is merged
  the same way once it is made. Then the line: „Once you say the work is done, I
  ask which lessons to file" — with „ and keep these pages' layouts as they are" after it
  under `create-site` („The end", item 2).

Saved as „7 — Report": from then on, the creation is no longer offered as unfinished.

## The end

What the owner asks for after the report — a line, a picture, a section — is made on the
branch as a correction after a run's build (`docs/engine/steps.md` → 6, item 4). When the
owner says the work is done:

1. **The lessons**: `/design-harness:lessons` (the Skill tool), once, with no surface
   named, so those on another surface it touched, an app set up with the site, are filed too
   (`docs/engine/steps.md` → 8).
2. **The pages' layouts** — under `create-site`, every page built, the homepage among
   them, is settled unasked, as „Settle this page" writes it (`docs/site/settle.md` → „What
   „Settle" writes"), committed on the branch, the owner's words in each row being „Kept as
   built by `/design-harness:create-site`, <today>": the owner has seen the site and said the
   work is done. One line says so, and that a later run improves each page within its layout,
   while `/design-harness:improve <s>/<page> new composition` gives a page new layouts to
   pick from. A page the owner's words leave open („leave the pricing page's layout open") is
   not settled.
3. **The worktree goes**, its branch merged, as `docs/engine/steps.md` → 8 → „The worktree
   goes once the work is done" says of a run's; where the last merge did not go through, it
   stays, and one line names the branch. A creation that was resumed (0, in a later session
   or in this one) and whose last merge went through removes it as
   `docs/engine/saved-run.md` → „A worktree to remove" says, `run discard` then taking item
   4's place.
4. `design-harness run finish`: the creation's record goes, with any part still saved.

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
- **Its dev server.** Where the site's server is running (an earlier part left it, or the
  creation started it again: „0 — An unfinished creation, and the start", item 3), the part works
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
- **Its stops.** A design run that is a part and not under `auto` (4, and 5's three other
  looks) asks only these, besides the site's structure where 4 says so and the
  sign-in's where the session lacks it (`docs/site/core.md` → „Where a site run stops"):
  - **The message and the look, in one call.** The arguments stop (`docs/site/page.md` →
    „Where a site run stops" → „The arguments, as text") is not asked on its own: its
    message is printed as that stop has it, with its sheet, saying that the looks are drawn
    in the recommended argument and the message is picked with the look; the run goes on in
    the argument that stop would mark „(Recommended)" (today's where „Keep today's argument"
    carries the mark, else the first in their order), and the directions are drawn in it, its round
    run first (`docs/site/page.md` → 3 → „The picked argument's round"). The
    message before the language sheet's call links both sheets, the arguments' (drawn again
    first from the files as they then stand, where the round changed a line:
    `docs/site/page.md` → 4 → „The sheet") and the language's, as `docs/engine/steps.md` → „A choice between pictures is made on one sheet"
    has a call that asks about several things link each. The language sheet's call (`docs/site/look.md` → „Where a site run stops") then holds two questions:
    „Which look should your site have?", as that stop has it, and „Which version should
    your <page> use?", the arguments stop's question, its options, marks and text as
    `docs/site/page.md` gives them, the capabilities and the frustrations the owner may
    leave out or strike among its text („Nothing is left out without asking"). An argument
    other than the recommended one, picked as it stands, is the run's argument from C on, once its own round is done,
    the screens drawn in its words in the picked look; the language's two screens keep the
    words they were drawn in. An „Other" answer to the message question that changes,
    combines or turns down the arguments is answered as that stop's „Other" is, its next
    round asked alone, the look picked in the same call standing; one to the look question
    is answered as the language sheet's „Other" is, the message picked in the same call
    standing. Once both stand, in the homepage's run of 4, one line says how long the
    homepage takes from here (0 → „How long it takes").
  - **Nothing else of the design run's own stops.** The first screens, the redrawn pictures,
    a new set of photographs and a fix a binding rule blocks are not asked: each takes the
    run's recommended answer, as under `auto` (`docs/engine/steps.md` → „Unattended runs
    (`auto`)"; `docs/site/core.md` → „Where a site run stops"), the run's print saying it
    was taken on recommendation, and a blocked fix is narrowed and its decision listed in
    the report as a decision-stop item. The report names, for each such stop, the option
    taken and the runner-up it passed over, so that the owner can ask for that one as a
    correction. After the build is asked as its doc says (`docs/site/core.md` → „Where a
    site run stops" → „After the build").
- **Its end.** A design run that is a part reports as its procedure says, but for the
  lessons line and any question the procedure asks at a run's end (the site's settle
  question): the creation asks the lessons once, for the whole, and settles the look and
  the pages itself (5, „The end"). A part not under `auto` leaves
  its server running for the creation's next step; one under `auto` stops a
  server it started itself, as every unattended run does, and the creation starts it again
  where the old site's check (6) or its report finds none. It then closes its record (`design-harness run finish`) at
  once, not when the owner says the work is done: what it found is in the creation's
  notes, and the creation goes on. Under `auto` it closes it right before its report, as
  any unattended run does. Its report, the creation's deputy's only view of the run, also gives, for the creation
  alone (`FOR THE CALLER:`, `docs/engine/deputy.md`, item 6), the owner's words at each of its stops, verbatim —
  each answer, and what they typed under „Other" —, and every word of theirs that reached it
  and was the creation's, which the creation writes into its `run.md` with the rest of what the run returned: the
  lessons, asked at the creation's end, are walked from there (`skills/lessons/SKILL.md` →
  „Step 1 — Walk the session").
