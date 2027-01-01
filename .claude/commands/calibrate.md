---
description: A blind comparison of the whole plugin with one plain sentence, on three invented products, run when the owner asks for it or says yes to the offer a landing makes
argument-hint: "[commit of the plugin to compare: GitHub's main by default]"
---

# Calibrate

Find out whether the plugin still makes better homepages than somebody gets who types one plain
sentence. Three invented products get two homepages each, one by the plugin's own steps and one
from that sentence, and the owner picks the better of each pair without knowing which is which.
What it is for, and what follows from its result, is in
`plugins/design-harness/docs/maintaining.md` → „The plugin is compared with a plain sentence after
a batch of changes". It compares no change with the text before it: that is `/trial`.

**Only the owner starts one:** they type this command, ask for it in so many words, or say yes where
`/land` offers it. Before anything runs, tell them in one line what it takes: about $30, up to 18
pictures on their image key, an hour or more in which the computer stays awake, then a quarter of an
hour of theirs to judge six pages.

Everything that must be the same each time (the products, the sentence, the number of pictures, how
the pages are hidden) is in `plugins/design-harness/tests/calibrate.mjs`, whose header
says what each step does. Change none of it for one run: its result would compare with no other.

1. **The machine.** `plugins/design-harness/bin/design-harness doctor`. It needs `claude` signed in,
   `playwright-cli` and the image key; where one is missing, stop and say which. A cloud session
   usually has neither the sign-in nor the key: where it can start a session on the owner's own
   machine, in their clone of this repository, that session runs this command; else the owner types
   it there.
2. **Prepare.** After a landing's offer, wait until its pull request has merged. Then, with nothing
   uncommitted in the tree, `git fetch origin main` and start a branch from `origin/main` (a cloud
   session starts its own branch afresh there), so that the result of step 7 lands by itself, and run
   `npm ci` in `plugins/design-harness/`. The plugin compared is GitHub's `main`, or the commit of
   `main` in `$ARGUMENTS`; a branch's own commit is not on `main` once it has landed, and the next
   offer could not be counted from it:

   ```
   node plugins/design-harness/tests/calibrate.mjs prepare [--commit <commit>]
   ```

   It prints the folder it made, `<folder>` below.
3. **Make the six pages**, in one background command (the Bash `timeout` `7200000`). On a Mac, start
   it with `caffeinate -i`, so that the computer stays awake:

   ```
   node plugins/design-harness/tests/calibrate.mjs run <folder>
   ```

   It takes the model and the effort of the last comparison; give `--model` and `--effort` only where
   the owner's own runs have moved to others, and say so with the result. Where a page is not done,
   run the same command once more: it makes only that one. Where that fails too, stop and tell the
   owner why.
4. **Hide which is which:** `calibrate.mjs blind <folder>`. What it says the copying broke is mended
   in `tests/standalonePage.mjs`, and the command run again: it keeps the letters. What is broken on
   a page itself stays, and is said with the question, by product and letter.

   **Until the owner has picked, open neither `<folder>/.pages.json` nor `<folder>/.key.json`, nor
   anything in the six pages' folders**, save what a page that is not done needs, and say nothing of
   how any page looks or what might have made it.
5. **Show them**, as `.claude/commands/trial.md` → item 4 says for a page that is served, and for a
   cloud session: the folder is `<folder>/blind`, its page `index.html`. Ask for the computer's
   screen, not a phone. Then one `AskUserQuestion`, a question for each product in the order of the
   page („Driftlatch: which homepage is better?"), each with the options „Page A", „Page B", „No
   difference" and „Both are bad". The message before it says that the letters are mixed on purpose,
   that links to other pages of these sites lead nowhere, and that a few words on why are welcome.
6. **Reveal**, with their answers in that order (`same` for „No difference", `bad` for „Both are
   bad") and, where they gave one, the reason in their own words:

   ```
   node plugins/design-harness/tests/calibrate.mjs reveal <folder> --picks <A|B|same|bad>,<…>,<…> [--why "<their words>"]
   ```

   Tell them, in plain words: which side each page they picked was, what follows from it as the
   command says, and how easily luck alone gives such a result. The plugin's side also takes more
   time and money for a page than the sentence does, and a real run makes three homepages to choose
   from, with more pictures each.
7. **Keep the result.** `reveal` added it to `calibration/log.json`, which the next offer is counted
   from: land it with `/land`. Where the plain sentence was clearly better, go on to what to take out
   of the homepages' text, and propose it to the owner. Delete nothing in `<folder>` before they
   have said that they are done with the pages.
