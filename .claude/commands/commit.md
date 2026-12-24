---
description: Run the repository's checks — the tests, the read for project content, the rules check and the trial a procedure change needs — then commit
argument-hint: "[commit message]"
---

# Commit

Commit the work of this session on the branch that is checked out, after the checks
`CLAUDE.md` and `plugins/design-harness/docs/maintaining.md` ask of every commit. This
command never pushes: `/land` pushes the branch and opens its pull request. `$ARGUMENTS`, if present, is
the commit message.

In a git worktree (`git rev-parse --git-dir` differs from `git rev-parse --git-common-dir`)
this commits on the worktree's branch, and the rules check and the trial of step 4 wait for
`/land`, which runs them once on the text that reaches `main`. No commit walks the dry
runs: a scheduled session walks them on `main` once a week (`.claude/commands/walk.md`). In a worktree, run git as plain,
separate commands: an isolated session refuses a chain, a heredoc or a command
substitution around a git command.

## Step 1 — What is being committed

Run `git status --porcelain` and list the changes grouped by area (a tool, the procedure's
docs, a skill, the fixture, the repository's own files).

Other sessions work in this tree too. A change this session did not make is not committed
with it: say which files look like another session's and leave them out. If this session's
changes span unrelated pieces of work, say so and ask whether to commit them together or
split them.

Stage this session's files by name, never with `git add -A`.

## Step 2 — The tests

```
cd plugins/design-harness && npm test
```

Every test passes. A failure in a file this session did not touch is still a failure: run
the file again once — a failure that does not repeat is named in the report as flaky, with
the test's name; one that repeats is fixed, or named as another session's
(`git status --porcelain <path>`, `git log -3 -- <path>`) and the owner asked before
committing past it. Never commit past a red test because it "looks unrelated".

## Step 3 — Project content

The repository is public, and no test knows the words that would name a project the plugin
serves (`CLAUDE.md` → „No project content in the plugin"). Read the staged diff
(`git diff --cached`) for them: a project's name, its domain or its paths, and words
generic in English but a served project's subject — an example, a fixture, a comment or a
test that describes a real project's domain instead of the fixture's invented product
(`tests/fixtures/profile/`, Wordbill). Rewrite any in the fixture's terms. The commit
message is read the same way in step 6.

## Step 4 — A procedure change is checked against its rules and tried against its base

**In a worktree, nothing is checked or tried here.** Say, in the report, whether the change
needs a trial (below, „Which changes need a trial") and of which kind. The commit's message
says that the rules check and the trial are done at landing. Then go on to the paragraph on
tools at the end of this step.

### The trial

A change to what a run draws is run against the text it replaces, on the same input, and
the owner judges the two blind before the change is committed:
`plugins/design-harness/docs/maintaining.md` → „A change to what a run draws is tried
before it is called done" says how. It is tried after „The rules check" (below), whose fixes
change the text. Where the trial's rework changes the text, the rules check runs again on it.

**Which changes need a trial.** Read the staged diff against that passage's seven kinds:
`look` (what a direction must be or keep, how a sheet is judged or filtered, or how the
picked one is built in code), `page`
(what a new page's compositions must be or keep, or how one is comped or
drawn, or what becomes of a flaw found on a finished page), `picture` (what a picture drawn alone must be or keep), `interactive` (what
makes a page get an interactive element, or how it is found, made or checked), `sections` (the
section reader, Assessment A's section or header verdicts), `arguments` (how a site
run's several arguments are written, checked, ranked or compared before the owner picks
one, or the Voice rules a page's lines answer to) and `readme` (what the two first screens
of a README written whole or its pictures must be or keep, or how the recommended one is
picked). Read every hunk against them where the diff
touches `docs/site/`, `docs/ui/`, `docs/readme/`, `docs/engine/steps.md`,
`tools/questions/`, `setup/templates/PRODUCT.template.md` (its Voice binds a page's
lines), or a tool a run draws or reads with (`blind-read`, `image`, `interaction-check`,
`page-mock`, `mock-shots`, `option-sheet`, `copy-sheet`, `evaluate-copy`, `md-preview`,
`readme-pictures`, `doc-rules`). A change that only deletes a superseded passage, repairs a
reference or moves text needs no trial. Name in the report which kinds the change is. Where it
is none, name the files of that list it touches and why none of the seven applies.

**For each kind the change is:**

1. State the change's intent: `improves` where it is meant to make the output better,
   `no-harm` where it closes a gap and must not make the output worse. Then check the
   machine, `plugins/design-harness/bin/design-harness doctor`. Where it reports a
   missing tool, or a missing image key for a kind that draws (every kind but
   `interactive`, `sections` and `arguments`), stop and say what is missing. Ask the owner with
   `AskUserQuestion` whether to fix it and run the trial, or skip the trial: this is the
   only place the trial is skipped.
2. For `arguments`, where the change is to what a headline or the hero's lead says, run the
   first-screens trial first, as the kind's entry in maintaining.md says. Then prepare the arms
   against `HEAD`:

   ```
   node plugins/design-harness/tests/trial.mjs prepare --kind <kind> --base HEAD --intent <intent>
   ```

   It makes the trial's folder under the scratch folder,
   `~/.cache/design-harness/scratch/trial-<kind>-<UTC date and time>/`, and prints it first: that
   is `<folder>` below. Never give `--out` a folder in or beside the repository
   (`CLAUDE.md` → „Rules" → „A session's scratch goes in one folder").

   Write the stage's input into the trial's `input/input.md`, the files it names beside it
   (maintaining.md's bullet „One input" says what it holds for each kind), once, before any
   sample runs, narrowed to what the change can show in („No larger than its question"
   there): for a page's screens, one to three sections and one redraw, unless the kind's
   entry says otherwise. For a change to the Voice rules, write each arm's rules into its
   samples first („The arms").
3. Run the samples, never as agents of this session, which would hand them the maintainer's
   saved notes (maintaining.md → „One clean session per sample"). In one background command:

   ```
   node plugins/design-harness/tests/trial.mjs run <folder> --model <the model this session runs on> --effort <the effort it runs at>
   ```

   The samples load no settings, so the model and the effort are given: a run of the owner's
   takes both from the session they start it in.

   It ends when every sample has, with a line for each, also kept in `<folder>/run.log`:
   send its output to no file of your own. Read none of their output. Where a
   sample failed, run the same command once more: it starts only that one, afresh.
4. Once every sample is done, run `trial.mjs blind <folder>`. Show the owner
   the two labels side by side: where any sheet holds a live page (`interactive`, or a
   piece that moves in any kind), the page `compare.html`, served (`design-harness static-server
   <folder>/blind`, in the background, running until the owner has picked, its output, where it
   is kept at all, in `<folder>/server.log`) and opened by its address; else, for a
   kind that draws, one sheet per label (`plugins/design-harness/bin/design-harness
   option-sheet`, one option per sample, its files in their numbered order), both opened with
   one `open <png> <png>`; for `sections`
   and `arguments`, the page `blind` prints last, `<folder>/blind/compare.html`, opened
   with `open`. Never open the text files themselves: they land in whichever editor window
   is in front.

   **In a cloud session** (`CLAUDE_CODE_REMOTE=true`) nothing opens on the owner's screen,
   and neither a path nor a `localhost` address reaches them. Hand them the same things
   another way: a page (`compare.html`, live or of texts) is published as one private page
   with every file under `<folder>/blind/` it loads, `compare.html` as the page's
   `index.html` and every other file at its path relative to `blind/` (where the publishing
   tool refuses the folder the trial is in, copy `blind/` into a folder it takes, the repository
   only where it takes no other, publish the copy and remove it at once), and the question gives that page's address; the two
   sheets are attached to the message that asks, or, where the session cannot attach a
   file, published on one private page, X's above Y's.
   Where the publishing tool has the session read a file first, it reads it and says
   nothing about it; the key stays unread, so the session still cannot tell which version
   is the new one. A live page that loads from a host the private page refuses (its
   rules name the hosts) shows that part blank: say so in the question.

   Then ask two questions in one `AskUserQuestion` call, both worded for
   someone who knows the product and not the plugin's internals: „version X" and „version
   Y", and no „arm", „base" or „intent". A cloud session without `AskUserQuestion` asks
   them with its own way of putting a choice to the owner, the same questions and options.
   - The first asks which version is better. It says what was changed and what the two
     versions show, never which of them is the new one, where they are open (the
     browser or the private page: X on the left and Y on the right, or, on `compare.html`'s
     live pages, one at a time with a button for each version) and the full path of what was opened, so the
     owner can open it again: in a cloud session, the private page's address, or that the
     sheets are attached above. For `arguments` it adds that each side holds several proposals
     for the page, judged together, drawn as the same wireframe so that only the words differ (or,
     where `blind` said a text could not be drawn, that the page shows the texts alone). Its options are „X is better", „Y is better", „No difference"
     and „Both are bad".
   - The second asks whether the better one is good enough to use as it is, or only less bad
     than the other: „X is better" alone passes for „solved" where X is the better of two bad
     versions. Its options are „Good enough" and „Only less bad". It says that after „No
     difference" or „Both are bad" either answer will do, since it is then not used.

5. Run `trial.mjs reveal <folder> --pick <X|Y> --bar <good|less-bad>`, or after „No
   difference" or „Both are bad" `trial.mjs reveal <folder> --pick <same|bad>` with no
   `--bar`. Tell the owner the key and the verdict (of an `interactive` trial, each sample's
   `notes.md` too). A change that fails is reworked and tried again in a new folder, or
   dropped. So is an `improves` change that won and was called only less bad: the problem it
   was for is not solved. That one alone may land all the same, as the better text, where the
   owner says so.

The commit's message carries the line `reveal` printed (the kind, the intent, the samples, the
owner's answers and the verdict). Where an `improves` change called only less bad lands on the
owner's word, the message says that the problem it was for is still open. If the owner chose
to skip at item 1, the message says which trial was not made, on the owner's word.

### The rules check

Find every passage that states a rule the change touches and edit them together
(`plugins/design-harness/docs/maintaining.md` → „The dry runs are walked once a week, on
main" → item 1 says how to find them). Then have one fresh `general-purpose` agent
(`model: opus`, `effort: medium`: it reads a handful of files), given the staged diff and
only those files, say whether any passage contradicts another or still names what the
change removed. Fix and stage the contradictions and stale names it finds, and have the fix
checked the same way, by a fresh agent on the whole staged diff. What else it suggests is a
note. The notes are judged now by step 7's agent and bar, and the owner is asked once which
of the kept ones this change takes, each as a commit of its own; what is taken is checked as
the change was.

### The design-rule test

Where the staged diff adds or changes a rule on what a design must be, may be or may not be, one
more fresh `general-purpose` agent (`model: opus`, `effort: medium`) tests it, beside the rules
check. It is given the diff, the passages it changed as they now stand, and
`plugins/design-harness/docs/maintaining.md` → „A design rule is tested both ways" with the bullet
before it; never what the owner said, the samples, or what this session thinks of the rule. It
returns, for each such rule, one of three:

- **Fine**, with the three unlike designs that can all follow it, and what makes the page drawn
  without a thought fail it;
- **Too narrow**, with a good design it shuts out or the one form it forces, quoted;
- **Too loose**, with the generic page that follows it, and what the text lacks.

A rule called too narrow or too loose is mended as that passage says, and both checks run again on
the mended text, at most twice. What still fails then is put to the owner, both readings in plain
words. A rule the owner asked for in so many words stands however narrow it is, its commit message
quoting them; it is still named in the report. In a worktree the test waits for the landing, as the
rules check does, and `/land` and `/walk` run it wherever they run that check (in the week's walk,
with nobody to ask, a rule that still fails is left as it was before the fix, and the pull request
says so).

The dry runs are not walked here, and `tests/dry-runs/passed.json` and
`tests/dry-runs/walks/` are not changed: the week's walk on `main` walks every set the
week's changes moved (`.claude/commands/walk.md`).

A new or changed tool under `plugins/design-harness/tools/` has been run against
`tests/fixtures/site/` in this session (`CLAUDE.md` → „Tests per tool"); if it has not, run
it now.

## Step 5 — The docs for people

The docs written for people rather than for runs are listed in
`plugins/design-harness/tests/reader-docs.test.mjs` (`CLAUDE.md` → „Writing docs for
people"). Step 2's tests already checked their mechanical rules; this step checks what a
test cannot.

1. **The guide follows the procedure.** Where the staged diff changes the procedure (the
   docs under `plugins/design-harness/docs/engine/`, `docs/site/`, `docs/ui/`,
   `docs/settings.md`, or the skills), read `plugins/design-harness/docs/how-it-works.md`
   against it. Wherever the guide now says something untrue (a stage, a stop, a route, a
   record, a command, what the machine needs), change it and stage the change with this
   commit. Say in the report whether the guide needed a change.
2. **Diagrams are looked at.** Where a staged reader-facing doc holds a changed Mermaid
   diagram, render it:

   ```
   node plugins/design-harness/tests/render-mermaid.mjs <the doc>
   ```

   Every diagram must render, and each picture it saves (light and dark theme) is looked
   at against „Writing docs for people". A fix is made, staged and rendered again.
3. **A new or rewritten reader-facing doc gets a fresh reader.** Where the commit adds
   such a doc, or rewrites a whole section of one, one fresh `general-purpose` agent
   (`model: sonnet`: it stands in for a newcomer, and needs no more) reads only that doc, with no access to the repository. It answers the questions a newcomer
   would ask of it and names every term it met unexplained, everything it had to guess,
   and every place it got lost. Each finding is fixed in the doc and staged.

## Step 6 — Commit

The message, unless `$ARGUMENTS` gives one, follows this repository's history
(`git log -5 --format=%B`):

- a subject that is one sentence saying what changed, in the plugin's terms — a tool's
  change may open with the tool's name and a colon;
- for anything beyond a small fix, a body of short paragraphs: why the change was needed
  (what went wrong, what a run found), what changed, the trial's line with the
  owner's blind pick and verdict (step 4);
- no trailer of its own; a trailer the session's own instructions add (an attribution
  line, a session link) is kept.

Pass the message through a file (`git commit -F <file in the scratchpad>`) so its quotes
and line breaks survive.

Read the message for project content as step 3 says. A hit is fixed with
`git commit --amend`: the commit is not pushed yet.

## Step 7 — The follow-ups

A follow-up is anything this session would propose doing next: a note from step 4's rules
agent or from the week's walk (`.claude/commands/walk.md`), something noticed while making the change, a gap the change leaves. It
is done in this session, while the problem is in hand, or not at all: nothing is saved for
later. The session that proposed a follow-up is a poor judge of it, so when there is any,
one fresh `general-purpose` agent (`model: sonnet`) judges them before the report. It is given the list
(each item as proposed, with the passage or file it concerns), the commit's diff and this
step's bar; it reads and searches the repository to answer, and changes no file.

An item is kept only if it passes every test:

1. **Not already there.** Search `docs/`, `skills/`, `agents/`, `lib/`, `tools/`, the
   tests and `.claude/commands/` for the handles the item implies — a heading, a rule's
   wording, a tool or test name. A passage, check or tool that already does it is a drop,
   cited `path:line`. Assume it exists until a search comes up empty.
2. **Something goes wrong without it.** Name what: a run (a dry-run scenario, or a design
   run of a kind the procedure serves), the step, and what it would do wrong there — stop,
   guess, contradict a passage, break a rule; or what a tool, a test or one of these
   commands lets through. A walk's note names nothing of the kind by definition: it
   passes only where the agent finds the failure the walk missed. A contradiction no run met
   passes where a run the procedure serves would meet it.
3. **Someone would notice.** A project's owner gets a different result — a better design,
   a question fewer or fairer, one wrong stop less — or the maintainer gets a check that
   catches what slipped through. A tidier passage is not enough.
4. **No new question for the owner** that the code, the repository or the records could
   answer (`CLAUDE.md` → „The owner runs skills, Claude runs commands").
5. **Any product.** It holds for any product's site or UI, not only for the project that
   prompted it (`CLAUDE.md` → „No project content in the plugin").
6. **Worth its words.** What it adds to text every run reads, and the sets
   `ledger.mjs status` would owe the next week's walk, cost less than what it fixes.

A strong pass never offsets a fail, and when torn the agent drops. An item may be
reshaped into a narrower one that passes; a reshape that only names its limit is a drop.
The agent returns one verdict per item — keep or drop, the test failed, and the evidence:
a `path:line`, or the handles it searched — and no item of its own. Everything dropped is
a normal outcome.

Step 8 offers the kept items, to do now, and names each dropped one in a line with its
reason, for the owner to bring back. A kept item the owner takes is its own commit (or,
several at once, `/implement`); its follow-ups are judged here in turn. Few notes pass
test 2, so the rounds end.

## Step 8 — Report

A few lines: the commit (hash and subject), what was left out as another session's, the
tests' result (and any flaky test, by name), the trial: its
kind, intent, the owner's blind pick and verdict, or why no trial was needed (in a worktree:
whether `/land` will run one), and step 5's outcome:
whether the guide needed a change, the diagrams rendered, and the fresh reader's findings.
Then the follow-ups as step 7 judged them: the kept ones, offered to do now, and the
dropped ones, one line each with the reason.
