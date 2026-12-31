---
description: Run the repository's checks — the tests, the read for project content, a showcase of a new design ability, the rules check — then commit
argument-hint: "[commit message]"
---

# Commit

Commit the work of this session on the branch that is checked out, after the checks
`CLAUDE.md` and `plugins/design-harness/docs/maintaining.md` ask of every commit. This
command never pushes: `/land` pushes the branch and opens its pull request. `$ARGUMENTS`, if present, is
the commit message.

In a git worktree (`git rev-parse --git-dir` differs from `git rev-parse --git-common-dir`)
this commits on the worktree's branch, and the showcase and the rules check of step 4 wait for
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
committing past it. Never commit past a red test because it "looks unrelated". One waits for step
4: `tests/homepage-lock.test.mjs`, which only the owner's judgement turns green (→ „The homepages'
lock"); in a worktree it stays red until `/land` has asked them.

## Step 3 — Project content

The repository is public, and no test knows the words that would name a project the plugin
serves (`CLAUDE.md` → „No project content in the plugin"). Read the staged diff
(`git diff --cached`) for them: a project's name, its domain or its paths, and words
generic in English but a served project's subject — an example, a fixture, a comment or a
test that describes a real project's domain instead of the fixture's invented product
(`tests/fixtures/profile/`, Wordbill). Rewrite any in the fixture's terms. The commit
message is read the same way in step 6.

## Step 4 — A new ability is shown, and a procedure change is checked against its rules

**In a worktree, nothing is shown or checked here.** Say, in the report, whether the change
needs a showcase (below). The commit's message says that the rules check, and the showcase
where one is needed, are done at landing, and names what the owner's next real run is to show,
where the change bears on how whole sites come out. Then go on to the paragraph on tools at the end of
this step.

No commit makes a blind comparison unless the owner asks for one (`.claude/commands/trial.md`);
only a change to the homepages' text has them asked (→ „The homepages' lock").

### The showcase

A change that gives a run something new to design, or a new way to design something, is shown
to the owner as one small example made by the new text, and lands once they are happy with it:
`plugins/design-harness/docs/maintaining.md` → „A new design ability is shown before it lands"
says which changes those are and how the example is made. Read the staged diff against that
passage. A change the owner has already judged in a comparison they asked for (`/trial`), its
text unchanged since, needs none, and neither does one to the homepages' locked text (below).
Where the change needs none, the report says why in a line. Where it bears on how whole sites
come out, shown or not, the report and the commit's message name what the owner's next real run is
to show.

1. Have the example made as the passage says, by one fresh agent, from the text as it stands
   in this tree. Where the machine lacks a tool or an image key it needs
   (`plugins/design-harness/bin/design-harness doctor`), choose an example that needs neither;
   where none would show the ability, say what is missing and ask the owner whether to provide
   it or land the change unshown.
2. Open it for the owner: a picture with `open <png>`, a page served
   (`design-harness static-server <folder>`, in the background, running until they have
   answered) and opened by its address. **In a cloud session** (`CLAUDE_CODE_REMOTE=true`)
   neither a path nor a `localhost` address reaches them: a picture is attached to the message
   that asks, and a page is published as one private page with every file it loads.
3. Ask one question (`AskUserQuestion`, or the session's own way of putting a choice to the
   owner), in words for someone who does not know the plugin's internals: what a site can now
   have, what the example shows, that it is one example and not what every site will look like,
   and where it is open. Its options are „Good, land it", „Something is wrong with it" (what,
   in their words) and „Drop the change".
4. On „Something is wrong with it", mend the instructions as the passage says, never the
   example, and go back to 1. On „Drop the change", it is neither committed nor
   landed: its uncommitted edits are undone, kept as a patch in the scratch folder; one
   already committed on the branch is taken out of it (`git revert`), and the branch's other
   changes go on.

The commit's message carries one line: `Showcase: <what was made>, <n> round(s); the owner:
„<their words>"`, or that none was made, on the owner's word.

The showcase comes before the two checks below, so they read the text the owner's rounds
settled, once. Where what they mend would change the example, it is made and shown again.

### The rules check

Run it as `plugins/design-harness/docs/maintaining.md` → „The dry runs are walked once a week, on
main" → item 1 says, on the staged diff: that item says how the passages are found, who reads them
and what is asked. Fix and stage what that item says to fix, and have the fix checked the same way,
by a fresh agent on the whole staged diff. Its notes are judged now by step 7's agent and bar, and
the owner is asked once which of the kept ones this change takes, each as a commit of its own; what
is taken is checked as the change was.

### The design-rule test

Where the staged diff adds or changes a rule on what a design must be, may be or may not be, one
more fresh `general-purpose` agent (`model: opus`, `effort: medium`) tests it, beside the rules
check. It is given the diff, the passages it changed as they now stand, and
`plugins/design-harness/docs/maintaining.md` → „A design rule is tested both ways" with the bullets
before and after it, and it reads for itself the older passages a design meets on its way; never
what the owner said, the samples, or what this session thinks of the rule. It returns, for each
such rule, one of three:

- **Fine**, with the three unlike designs that can all follow it, the two ideas it joined and the
  passages that pair was followed through (or why nothing joins), and what makes the page drawn
  without a thought fail it;
- **Too narrow**, with a good design it shuts out, alone or joined, or the one form it forces,
  quoted, or the older passage that shuts it out;
- **Too loose**, with the generic page that follows it, and what the text lacks.

A rule called too narrow or too loose is mended as that passage says, and both checks run again on
the mended text, at most twice. What still fails then is put to the owner, both readings in plain
words. A rule the plugin's owner asked for in so many words stands however narrow it is, its commit
message quoting them; it is still named in the report. In a worktree the test waits for the landing,
as the rules check does, and `/land` and `/walk` run it wherever they run that check.

### The homepages' lock

Once the two checks above have settled the text, `node
plugins/design-harness/tests/homepage-lock.mjs status` names the passages new homepages are made from
that changed since the owner last judged them (`plugins/design-harness/docs/maintaining.md` → „The
homepages' text is locked"). Where it names none, go on. A change nobody meant to make there is put
back. For the rest, ask one question, in words for someone who does not know the plugin's internals:
what the homepages' instructions would now say that they did not, or no longer say, whether that adds
a limit, how long a comparison would take and how many pictures it would make. Its options:

- „Compare first (Recommended)": `/trial`, kind `look`, whose three versions the owner judges blind.
  Passed, `homepage-lock.mjs renew --trial <its folder>`. Failed, they say what becomes of the change,
  as `/trial` asks them.
- „Land it without a comparison".
- „Put the text back".

Where they say that it lands without a comparison, or though it failed one, `homepage-lock.mjs renew
--owner "<their words>"`, copied from their answer, never written for them. The renewed lock is
committed with the change, the line it printed in the commit's message. It is renewed for no other
reason: not for a wording that changes nothing, and not to turn a test green. An answer covers the
text it was given for: changed again after it, the text is asked about again.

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
  (what went wrong, what a run found), what changed, the showcase's line, and what the
  owner's next real run is to show, where step 4 asks for them;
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
tests' result (and any flaky test, by name), the showcase: what
was shown and what the owner said, or why none was needed (in a worktree:
whether `/land` will make one), and step 5's outcome:
whether the guide needed a change, the diagrams rendered, and the fresh reader's findings.
Where the change bears on how whole sites come out, what the owner's next real run is to show.
Then the follow-ups as step 7 judged them: the kept ones, offered to do now, and the
dropped ones, one line each with the reason.
