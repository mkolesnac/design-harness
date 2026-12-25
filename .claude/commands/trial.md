---
description: A blind comparison of a change to what a run draws against the text it replaces, made only when the owner asks for one
argument-hint: "[what to compare: the change in hand by default]"
---

# Trial

Run a change to what a run draws against the text it replaces, on the same input, and have the
owner judge the two blind. **Only the owner starts one:** they type this command or ask for a
comparison in so many words. No other command makes one, waits for one or proposes one as a
condition of landing; a change is otherwise checked as
`plugins/design-harness/docs/maintaining.md` → „What a change is checked by follows from what it
does" says. `$ARGUMENTS`, if present, says what to compare; without it, the change this session
has in hand.

How the two sides are made and what each kind runs and judges is in
`plugins/design-harness/docs/maintaining.md` → „A blind comparison is made only when the owner
asks for one". Before anything runs, tell the owner in one line about how long it will take (a
sample that draws a page has taken 30 to 90 minutes, and the sides run at the same time).

**Which kind the change is.** Read its diff against that passage's seven kinds:
`look` (what a direction must be or keep, how a sheet is judged or filtered, or how the
picked one is built in code), `page`
(what a new page's compositions must be or keep, or how one is comped or
drawn, or what becomes of a flaw found on a finished page), `picture` (what a picture drawn alone must be or keep), `interactive` (what
makes a page get an interactive element, or how it is found, made or checked), `sections` (the
section reader, Assessment A's section or header verdicts), `arguments` (how a site
run's several arguments are written, checked, ranked or compared before the owner picks
one, or the Voice rules a page's lines answer to) and `readme` (what the two first screens
of a README written whole or its pictures must be or keep, or how the recommended one is
picked). Where it is none
of them, say so: the script has nothing to run it on, and a showcase
(`.claude/commands/commit.md` → „The showcase") is what can be offered.

**For each kind the change is:**

1. State the change's intent: `improves` where it is meant to make the output better,
   `no-harm` where it closes a gap and must not make the output worse. Then check the
   machine, `plugins/design-harness/bin/design-harness doctor`. Where it reports a
   missing tool, or a missing image key for a kind that draws (every kind but
   `interactive`, `sections` and `arguments`), stop and say what is missing. Ask the owner with
   `AskUserQuestion` whether to fix it and make the comparison, or do without.
2. For `arguments`, where the change is to what a headline or the hero's lead says, run the
   first-screens trial first, as the kind's entry in maintaining.md says. Then prepare the arms
   against the text the change replaces: `HEAD` for a change not yet committed, the commit it left
   `main` at for a branch's (`git merge-base origin/main HEAD`), the commit before it for one that has landed (from a tree that holds the
   change and nothing newer that moves the same text):

   ```
   node plugins/design-harness/tests/trial.mjs prepare --kind <kind> --base <commit> --intent <intent>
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
   `notes.md` too). Where the change fails, an `improves` change that won and was called only
   less bad included (the problem it was for is not solved), ask the owner what becomes of it:
   rework it, land it as it is, or drop it. A reworked change is compared again, in a new
   folder, only where they ask for that too.

The message of the commit the comparison was made for carries the line `reveal` printed (the kind, the
intent, the samples, the owner's answers and the verdict); for a change already on `main`, the
report does. Where a change that failed lands on the owner's word, the
message says so, and that the problem it was for is still open. A comparison stands in for the
showcase of the same change (`/commit` step 4). Rework that changes the text goes through
`/commit`'s checks like any other change.
