# Maintaining the plugin

## Changing the procedure

The procedure is the skill every run starts in (`skills/improve/SKILL.md`), the engine
(`docs/engine/steps.md`), the site docs (`docs/site/*.md`), the product-UI docs
(`docs/ui/*.md`), the lessons skill (`skills/lessons/SKILL.md`), the sync
(`docs/engine/sync.md`, `docs/site/sync.md`, `docs/readme/sync.md`), the two create skills
(`skills/create-site/SKILL.md` and `skills/create-readme/SKILL.md`, with `docs/engine/create.md`), the setup (`docs/engine/setup.md`, with `docs/site/setup.md`,
`docs/ui/setup.md` and `docs/readme/setup.md`) and what it
writes (`setup/templates/`, `setup/scaffold/`); a consuming project adds
its records (`PRODUCT.md` with its „Design-run instructions", `IDENTITY.md`, `DESIGN.md`
and the rest of the layout, `docs/settings.md` → „The records"), and `design-harness
setup` writes its settings file. Text of
this kind swings between two corners: rules written against a dull set of directions
produce a loud one, and rules written against a loud set produce a dull one. So:

- **A reaction to one run is recorded as pictures in the project's gallery, never as a
  plugin rule.** A sheet the owner rejects and supplies or names goes into that
  project's calibration gallery (the record `calibration`,
  `surfaces.<s>.records.calibration`), under the verdict folder that names the reaction (too quiet, too loud, too
  analogue, wireframe-like …), with the owner's words in the gallery's `README.md`
  (`docs/site/look.md` → 3 → „B. The language"); what the owner kept to see goes into
  `liked/` (`docs/site/look.md` → 3a → „Recorded when the owner has a candidate built"),
  and a settled look's pictures into `approved/` (`docs/site/settle.md` → „What
  „Settle" writes"). A standing rule is written only when the owner asks for one in so
  many words — or answers „Write it" to one `/design-harness:lessons` proposes
  (`docs/engine/steps.md` → 8) —, and then into that project's records — its `PRODUCT.md`, in the owner's
  words and credited, or its „Design-run instructions" under the step it binds — never
  into the plugin. The plugin changes for a gap in the method that holds for any product's site
  (the rule „No project content in the plugin" of the repository's `CLAUDE.md`), never
  for one owner's taste.
- **A change to what a run draws is tried before it is called done**, against the text
  it replaces, so a swing, or a change that gains nothing, is caught in minutes rather
  than after a full run. One sheet of the new text shows only that nothing looks broken:
  two draws of the image model differ more than most changes do, and a generated
  picture's finish flatters any text. So the stage is run on both texts, on the same
  input, and the owner judges the two blind. A change of the plugin's own is tried at
  commit (`.claude/commands/commit.md` → step 4 → „The trial"), or in a worktree at
  landing (`.claude/commands/land.md` → step 4), before its dry runs; a fix made after
  the trial, by the rules agent or a walk, that alters what a run draws sends the change
  back to the trial. A change made for a consuming project's owner is tried on a clone of
  that project (`--project`), used as committed: its `IDENTITY.md` is already in the mode
  the stage needs, or the trial waits until it is. That owner judges it. A change of the
  plugin's own, made because of what a run wrote or drew for one real project, may be
  tried the same way.
  - **The arms.** `node tests/trial.mjs prepare --kind <kind> --base <commit> --intent
    <intent> --out <folder>` copies the plugin twice, as the base has it (`HEAD` for a
    staged change, `main` for a branch) and as the working tree has it at that moment,
    unstaged edits included, and makes two samples of each arm, the base and the change. An
    edit made after that reaches no sample: the trial is prepared again, in a new folder.
    Copies and samples have numbers for names, and no history beside them: the name of a
    worktree or a folder can tell a sample the rule under trial. Each sample is a scratch
    git repository holding a copy of `tests/fixtures/profile/`, set up by its arm's own `bin/design-harness setup`, with the web and the app surface
    served by its arm's `static-server` over `tests/fixtures/site/`, `IDENTITY.md` in the
    mode the stage needs (`look: exploring` for stage B and the arguments;
    `look: settled <date>` with the homepage's line `composition: exploring` for a page
    rework), and the product facts' stamp at the scratch commit. Both arms' projects hold
    the same `PRODUCT.md`, so a change to the Voice rules reaches no sample by itself:
    before any sample runs, the rules in „Voice" of each sample's `PRODUCT.md`
    (`site/PRODUCT.md` in the fixture) are written as its own arm's
    `setup/templates/PRODUCT.template.md` states them, the project's own words there
    kept, and committed in the scratch project.
  - **The intent** is stated before anything runs. A change meant to improve the output
    (`improves`) passes only when the owner picks its arm and calls it good enough to use
    as it is: the better of two bad arms has not solved the problem the change was for. A
    change that closes a gap and must do no harm (`no-harm`) passes unless the owner picks
    the base, and where the better arm was called only less bad the verdict says so. Both
    arms bad fails either.
  - **One input.** What the stage takes from the stages before it is written once into
    the trial's `input/input.md` and handed whole to every sample, the files it names
    (captures, a mock, a snapshot of a reference site) put beside it in `input/`, which is
    where a sample may read, and what the kind's entry leaves to this trial (the first
    screens alone, the number of files) said in it too: stage B's argument; stage
    C's picked language and argument; a picture's brief; for `interactive`, the homepage's
    settled screens as one HTML mock, drawn once by a fresh agent as the base's text has C
    draw a page, with the picked direction's card, the argument they make and where the
    product's material may be; for `sections`, the homepage's
    captures, taken once and named by their paths; for `arguments`, the homepage's site
    inventory and captures, taken once and named by their paths, the page's strings in
    rendered order, and the run's note or that there is none; for `ui`, the rework's
    request; for `readme`, the README rework's new outline and its first screen's words
    as step 4 would print them.
  - **One clean session per sample**, never an agent of the session that made the change:
    an agent started from this repository is given its `CLAUDE.md` and the maintainer's
    saved notes, the owner's taste among them, so both arms would follow the rule under
    trial, where a run in a consuming project knows neither. `trial.mjs run <folder> --model
    <the session's model>` starts them all at once, each a `claude` session in its scratch
    project with no settings, notes, plugins or MCP servers, given its copy of the plugin,
    the input and its kind's entry below, with the rules every sample keeps
    (`tests/trialLib.mjs` → `samplePrompt`). It follows that copy's text for the stage, and
    takes the recommended option wherever the stage would ask the owner (as `auto`
    does). It writes what the owner is to judge into the sample's `sheet/` folder, its
    files named so that their sorted order is the order of its kind's entry, and the
    craft-bar places the stage's readings gave, or that they gave none, into the
    sample's `places.md`, beside `sheet/`. It returns „done" and nothing about what it
    made. The session that made the change reads no sample's output before the owner has
    judged: `run` prints how each one ended, its minutes and its cost. Run again, it starts
    only those that did not finish, each in a fresh session and a cleared folder, what the
    first left kept under `failed/`; one that fails twice ends the trial, and the owner is
    told why.
  - **The owner judges blind.** `trial.mjs blind <folder>` copies the arms' `sheet/`
    folders under the labels X and Y in a random order and keeps the key in a file. Texts
    it also sets side by side on one page, `blind/compare.html`, which is what the owner is
    shown; live pages that page shows one at a time, with a button for each version, sample
    and width, the folder `blind/` served with `design-harness static-server`. The owner sees
    both and answers two questions: which is better („X is better", „Y is better", „No
    difference" or „Both are bad"), and whether the better one is „Good enough" or „Only less
    bad", an answer used only where they picked a side. `trial.mjs reveal <folder> --pick
    <X|Y> --bar <good|less-bad>`, or `--pick <same|bad>` alone, records the answers, then
    prints the key, the verdict and the line the commit message carries. A piece the owner
    turns down in a trial for how finished it looks is filed into the trial anchors,
    `~/.cache/design-harness/trial/anchors/`, never into the repository.
  - **A score beside the pick**, once the trial anchors hold four pieces: `prepare`
    copies them into each scratch project's gallery `anchors/`, so the stage's own
    craft-bar readings place each arm's pieces (`docs/site/core.md` → 3 → „Beside the
    craft bar"), and each sample's `places.md` is read after `reveal`. With fewer, the
    readings place nothing, and the report says so.
  - **What each kind runs and judges**, in the order a sample's `sheet/` holds it:
    - `look`, a change that alters what a direction must be or keep, or how a sheet is
      judged or filtered before the owner sees it: stage B alone (`docs/site/look.md` →
      3 → „B. The language"), the coded pair of the direction the sample recommends
      first, its three generated pairs after it. The coded pairs are what the owner
      judges; the generated pairs stand beside them. Where the change is to where a
      direction moves or what its motion must be, the coded pair's motion is judged too:
      after each pair that moves stands one sheet of its films' frames, a film a column
      in the order they play, the reduced-motion ones left out (`design-harness
      option-sheet`), and the question tells the owner that those sheets show motion.
    - `page`, a change to what a settled page rework's compositions must be or keep:
      that stage alone, the roll's three comps of the homepage (`docs/site/page.md` → 3
      → „C"). A change to how the picked composition is comped or drawn is tried on one
      card from such a roll, its comps and then its drawn screens.
    - `picture`, a change to what a picture agent's candidates must be or keep: one
      picture of the homepage, its candidates with their comps (`docs/site/core.md` →
      2b, item 6).
    - `interactive`, a change to what makes a page get an interactive element, or to how it
      is found, made or checked (`docs/site/interactive.md`, `design-harness
      interaction-check`): that step alone, on the input's screens, from the still to the
      orchestrator's look. Its `sheet/` holds one file, `page.html`, the whole page with its
      styles, scripts and pictures inside it: the element in its section, every other as the
      input has it, and the input's page unchanged where there is none or the arm's text has no
      such step. Its `places.md` holds the material listed, the form and why, and what the check
      printed. The owner uses the pages live, and the question names the section that differs and
      says it may answer the pointer or a press: one changed section in a long page is passed
      over otherwise. It is tried on a product with something to show, the fixture or another
      whose facts are written for it, since the right answer elsewhere is none. It needs no
      image key. Each sample returns, beside „done", the heading of the section it changed or
      that it changed none, and nothing else of what it made: the session gives the owner the
      headings without saying whose they are.
    - `sections`, a change to the section reader (`docs/site/core.md` → 3 → „Every
      section is read blind, whole") or to Assessment A's section or header verdicts:
      every sample reads the input's captures, and its `sheet/` holds one text file, its
      verdicts per section and the header's. The owner judges blind which arm's verdicts
      are right.
    - `arguments`, a change to how a site run's several arguments are written, checked,
      ranked or compared before the owner picks one (`docs/site/page.md` → 3 → „Hooks",
      „Several arguments on a rework", „A. The argument, as text"; `docs/site/core.md` →
      3 → „Argument and copy", „The copy path"), or to the rules a page's lines answer to
      (`PRODUCT.md` → Voice, as `docs/site/records.md` and
      `setup/templates/PRODUCT.template.md` state it): that stage alone, from the
      hooks to the arguments step 4 would show the owner, stopping before the argument
      question and drawing no sheet of them. The sample follows its arm's text for whatever that text says happens
      before the arguments are written and before they are shown (checks, readers,
      rankings). Its `sheet/` holds one text file, `arguments.md`: each argument in the
      order its arm would offer them, the recommended one marked, and for each only what
      a visitor would read — the headline ranked first, its two runners-up, the hero's
      lead, then every section's heading and lead in order, and the button's words.
      „Keep today's argument", where the arm would offer it, stands in its place as that
      one line, marked where it is the recommended one. No argument's name or what it promises, no hook,
      no evidence, no reader's answer, no reason for the ranking and no line about the
      run: any of them could tell the owner which arm wrote it. The owner judges blind
      which arm's arguments would sell the product better. Nothing is drawn, so the trial
      needs no image key, and its `places.md` says that no readings were given.
      **Where the change is to what a headline or the hero's lead says, first screens come
      first:** a trial in a folder of its own, prepared the same way, whose samples write only
      each argument's headline, runners-up, lead and button, by their arm's text, with no
      reader and no check. The owner judges it blind like any other. Only where the change
      passes it, by the same rule („The intent" above), are the whole pages written and tried;
      the first screens' verdict never stands in for that trial's.
    - `ui`, a change to what a product-UI run's directions must be or keep, or to how
      the set is compared before the owner sees it (`docs/ui/core.md` → 3 → „Rework"):
      the fixture's invoice list (`/invoices/`, signed in through `/login/`) alone, as
      far as the comparison sheet (`option-sheet`), that sheet first and the
      directions' captures after it, and, where the change is to where a direction moves
      or what its motion must be, after each direction that moves one sheet of its films'
      frames, as `look` has them. A change to `docs/ui/new-screen.md`'s directions is
      tried the same way, on one new screen briefed beside the invoice list. A run's
      built screens are code, which the build's checks and the finish reviewer already
      judge, so they take no trial.
    - `readme`, a change to what a README run draws: the rework's directions of the
      first screen and how the recommended one is picked (`docs/readme/core.md` → 3 →
      „Rework"), or what its pictures must be or keep (→ 5 → „The pictures";
      `design-harness readme-pictures`): the fixture's README, its `PRODUCT.md` →
      „Pictures" naming no top picture (`prepare` drops that bullet, so the rework
      renders two directions), as far as the direction question, that question's sheet
      first (the two first screens and today's at the judging viewport, light and dark) and each
      direction's top picture, light then dark, after it. The README's built text is
      checked by `doc-rules`, the facts check and the 30-second reader at the run's step
      6, so it takes no trial.

  The commit message carries the line `reveal` prints (the kind, the intent, the
  samples, the owner's answers and the verdict) and, beside it, each arm's places or that
  none were given. A change that only deletes a superseded passage, repairs a reference
  or moves text needs no trial.
- **A change passes the dry run before it is committed.** The dry runs are walked once,
  at commit (`.claude/commands/commit.md` → step 4), or in a worktree at landing
  („Parallel sessions" below) — never after each edit. An edit to
  the procedure is reported done without them, its report naming the sets the commit
  will walk. The dry runs of `tests/dry-runs/scenarios.md` are walked in its sets,
  one fresh walker per set, in the order below: the `design-harness:dry-run-walker` agent,
  or a general-purpose agent told to read the `brief.md` that `tests/dry-runs/ledger.mjs
  reading` writes (`agents/dry-run-walker.md`'s body, then the set, the plugin root and the
  reading's parts), which does the same. In this repository it is always the latter, the
  body read from the tree being checked: the installed plugin is a pinned release, and its
  walker's instructions lag the tree a change is made in. Each walker reads in full the skills and docs its set's runs follow and the
  fixture project's settings file with every record its set's runs read, walks each run
  step by step citing the passage each step follows, and holds it to every criterion
  common to every set and to its own. It returns a result per run, each failure with the
  passage at fault and a proposed fix, and a few lines a run; it keeps the walk itself, to
  be asked for it (`SendMessage`) where a fix needs the steps around a failure. A walk
  reads a set's twenty or thirty files in full, and a change to a
  file every set reads sends every set back to the start, so the walk is ordered to find
  what is wrong as cheaply as it can. **Only a failure is fixed in the change, and only a
  failure walks a set again.** A failure names the run, the step and what a run following
  the text would do wrong there: stop, guess, contradict a passage, or do something its
  criteria rule out. Two passages that say different things, one of them the change's,
  which no run of the set meets, are held until the round has reported (the first set's: 2 below): fixed with the
  failures where a run failed, since the fix walks the sets again anyway; a follow-up where
  every run passed, and no set walks again for them. Every other finding is a note — wording,
  a clearer reference, a passage that could say more. A careful reader of the procedure always finds
  notes, and nearly always a contradiction some unwalked run could meet, so a
  change that fixed them and walked again would find a fresh set each time and never
  settle: a note is never fixed in the change whose walk found it, but for those found before
  a parallel round (1 and 2 below) or in one where a run failed (3), which are judged and
  offered to the owner once, before the next parallel round starts: taken then, they cost one set's walk at most, where a landing of their own walks every
  set again. Any other is a follow-up, and
  a follow-up is done in the session that found it or not at all: before the change's
  report, one fresh agent judges each against the bar of `.claude/commands/commit.md` →
  „Step 7 — The follow-ups", and the report offers the kept ones to do now, each a
  commit of its own, taken with the next planned change where that walks the same sets, and
  names the dropped ones. A note names nothing a run would get wrong, so
  few pass, and the rounds end. The walk of a change that takes follow-ups judges
  failures only, as every walk does, and the notes it finds are judged in turn. A walker's
  prompt asks for the report its instructions describe, and nothing more:

  1. **The rules the change touches are found before anything is walked.** Name each rule
     of the procedure the change adds to or alters — where a run may stop, what it reads
     of another surface's records, how a question is asked and which option it marks,
     what counts as a note, what `auto`, `--spec` and `--verify` do, what the report
     holds — and search `docs/` and `skills/` for every passage that states it
     (`grep -rn`); a rule stated in several places is edited in all of them, in the same
     pass. Then one fresh `general-purpose` agent is given the diff and only the files
     those searches found, and asked one thing: does any passage now contradict another,
     or still name what the change removed? The contradictions and stale names it finds
     are fixed before the first walker starts; anything else it suggests is a note, judged
     and offered before that walker starts too. It
     reads a handful of files where a walk reads a set.
  2. **One set walks first, alone:** the set whose runs the change is for (the product-UI
     set for a change to `docs/ui/`), else the one `status` names with the most changed
     files. Each failure is fixed, and it is walked again by a fresh walker until it
     passes. Then, where other sets are still to walk, its notes and the contradictions it
     held are judged and offered, once before each parallel round.
  3. **Then every other set `status` names walks, in parallel, on that text.** The
     failures are fixed in the procedure together, once every walker of the round has
     reported, and where there was one the round's notes are judged and offered then. Before any set walks on a fix, here or in 2, 1's agent, started afresh on
     the whole diff, says whether the fix contradicts a passage, and what it finds is
     fixed first: a fix can contradict a passage as the change could, and the agent reads a
     handful of files where a walk reads a set. Then one failing set, the
     one with the most failures, walks again alone until it passes, and only then every
     other set whose reading the fixes changed — another that failed, and any that reads
     a file a fix touched — walks again, in parallel, each by a fresh walker, until every
     run passes.

  The change's report names the sets walked, in their order, their results, and the
  follow-ups as judged: the kept ones, and the dropped ones with their reasons.

  **Which sets a change walks is computed, not looked up.** A set walks when any file it
  reads differs from the text it last passed on: the same text gives the same walk. What
  each set reads is `tests/dry-runs/sets.mjs` — „The sets" of `scenarios.md` as
  paths, of `scenarios.md` itself only the shared part and the set's own runs, so a
  change to one set's runs walks that set alone; `tests/dry-runs/ledger.test.mjs` fails
  where „The sets" names a file its set's list does not hold. The ledger,
  `tests/dry-runs/passed.json`, holds each set's last passing walk — the hash of every
  file it read — and is committed with the change it checked:

  ```
  node tests/dry-runs/ledger.mjs status          # each set: walk or passed, the files changed, its stamp
  node tests/dry-runs/ledger.mjs pass <set> <stamp>
  node tests/dry-runs/ledger.mjs reads <file>...   # the sets a change to these files walks
  node tests/dry-runs/ledger.mjs reconcile         # a conflict on the ledger, after a rebase
  node tests/dry-runs/ledger.mjs lanes <items.json> # /implement's lanes: who builds what, the landing order
  ```

  A set's stamp is taken from `status` when its walker starts and given to `pass` when it
  reports every run passing; `pass` refuses a stamp the set's reading has moved from
  since, and the set is walked again. One judgement stays the walker's caller's: sets 2–4
  consult `docs/settings.md` without reading it whole, so a change to what a setting, a
  record's absence or a default means also walks those of them whose runs have it so
  (each run's state says which), though `status` does not name them.

  A consuming project that changes, outside a run, the lines its records give the
  routing — `IDENTITY.md`'s look and page lines and „Fixed and open", the look in
  `PRODUCT.md`, its „Design-run instructions" — walks the sets of its surfaces' kinds
  (1–4 and 7 for a `site` surface, 5 for a `ui` surface, 6 for a `readme` surface) against its own settings and
  records: the walker is given the project root in place of the fixture's, and reads
  each scenario's pages and screens as that project's of the same kind.
- **Parallel sessions.** Sessions that change the plugin at the same time each work in a
  git worktree of their own, and the main tree only receives what lands. A session started
  in the main tree enters one with `EnterWorktree` (asked to work in a worktree):
  `.claude/settings.json` sets `worktree.baseRef` to `head`, so it branches from the local
  `main`, not from `origin`, and `/land` can leave it again to fast-forward `main`. In
  the shared tree one session's edits are read by another's walkers, and every edit sends
  that walk back to the start. In a worktree `/commit` commits without walking, and `.claude/commands/land.md` lands the
  branch: it rebases onto `main`, runs the tests and the trial of a change to what a run
  draws, walks the sets `ledger.mjs status` names
  on the combined text (this branch's change and every landing before it), records them,
  fast-forwards `main` and removes the worktree. Sessions rebase, test and walk at the
  same time; one session lands at a time: `ledger.mjs claim` takes `main` only once the
  walk has passed, for a last rebase onto what landed meanwhile and the merge, and another
  session's landing waits for its `release`. Under the claim, `status` names only the sets
  the landings brought in by that rebase touched, and only those are walked again. A
  change that touches no set's reading walks nothing; two changes to a file every set
  reads walk every set once each, and the second walks again under the claim the sets the
  first one touched, where the first landed while the second walked. Where two branches' ledgers meet in a conflict,
  `ledger.mjs reconcile` keeps for each set the side that passed on its text now, and
  `status` names the rest.

  A session's agreed proposals, or a change described to it, are built with
  `.claude/commands/implement.md`, which plans a described change as items first and
  builds nothing before the owner approves the items and lanes at its checkpoint. Which of
  them run side by side is fixed by `ledger.mjs lanes`, not judged: items that change the
  same file share a lane, an item goes after the one it builds on, every other item has a
  lane of its own; the session builds the lane with the most files a set reads, agents in
  worktrees build the rest from self-contained briefs; and the lanes land one at a time,
  those walking no set first, then by the fewest sets — two landings at once would send
  each other's walks back to the start.
- **A change replaces text; it does not pile up beside it.** A rule that a new one
  supersedes is deleted in the same edit.
- **What a project may rely on changes only in a major release.** Consuming projects
  call the plugin from their own files by what `docs/settings.md` → „What a project may
  rely on" lists, and that section says what may change when. A change that renames,
  removes or changes the meaning of anything on it is avoided where an addition does the
  job; where it cannot be, it waits for a release whose tag's first number moves, which
  the README's „Upgrading from <N>.x" section describes, each old name beside its new
  one. An addition joins the list in its own commit. `tests/interface.test.mjs` fails
  until the section says what the plugin now is.
- **The owner's guide follows the procedure.** `docs/how-it-works.md` describes the
  plugin in plain terms, with diagrams, for a project's owner and anyone new to the
  plugin. A change that alters what it says — a step, a stop, a route, a record, a
  command, a requirement of the machine — changes it in the same commit. It names no
  section of the procedure, so the walkers never read it; its Mermaid diagrams are
  checked by rendering them before the commit.

## Updating Impeccable and Intent

The plugin carries two third-party skill sets, pinned, so every session and every
consuming project runs the same version, and a new release never changes how a run
behaves halfway through a project. A run never reads a global install
(`~/.claude/skills/impeccable/`): it calls the vendored launcher as
`design-harness impeccable <verb>` and cites reference files as
`skills/impeccable/reference/<file>`.

An update is its own change, never part of a design run. A run whose
`design-harness impeccable context` output carries `UPDATE_AVAILABLE` says so in its
report and carries on with the pinned copy.

### What is pinned

| Folder | Upstream | Version | License |
|---|---|---|---|
| `skills/impeccable/` | github.com/pbakaus/impeccable, the `.claude/skills/impeccable/` folder of the tag | skill 4.8.0 (tag `skill-v4.8.0`), engine 0.1.18 (`scripts/VERSION`) | Apache-2.0: `skills/impeccable/LICENSE` and `NOTICE` |
| `agents/impeccable-finish-reviewer.md`, `agents/impeccable-asset-producer.md` | the same tag's `.claude/agents/` | 4.8.0 | Apache-2.0 (the same `NOTICE` names the change to the asset producer) |
| `skills/evaluate/`, `skills/fortify/`, `skills/journey/`, `skills/organize/` | github.com/ghaida/intent, `skills/<name>/SKILL.md` | 1.7.4 (tag `v1.7.4`) | CC0-1.0: `LICENSE` and `NOTICE` in each folder |

**Impeccable is modified in one place:** its `SKILL.md`'s frontmatter has `user-invocable:
false` where upstream has `true`, under a comment line saying so, so it is no command in the
owner's `/` list: they ask through `/design-harness:improve`. Every other file of
`skills/impeccable/` except `LICENSE` and
`NOTICE` is byte-for-byte upstream's; never edit one. The engine binary is not in the
plugin: the launcher downloads it on first run into `~/.impeccable/bin/<engine version>/`
(or under `IMPECCABLE_HOME`) and refuses it unless its SHA-256 matches
`scripts/engine-checksums.txt`; `design-harness doctor` probes it. Two of its files
carry no license header of their own — `scripts/modern-screenshot.umd.js` (the npm
package modern-screenshot, MIT) and `scripts/live-browser.js` (upstream's own code);
`NOTICE` records what was found for each.

**The two agents are modified in one way only:** where upstream runs the launcher by its
path inside the skill folder (`.claude/skills/impeccable/scripts/impeccable <verb>`), the
plugin's copy runs `design-harness impeccable <verb>`. That touches four commands in
`impeccable-asset-producer.md`, which also carries a frontmatter comment line saying it
was modified; `impeccable-finish-reviewer.md` names no such path and is upstream's file
unchanged. The procedure cites them as `design-harness:impeccable-finish-reviewer` (the
comp-led build's review) and `design-harness:impeccable-asset-producer` (plates).

**Intent: vendored, because its license allows it.** Decided 2026-12-07 by reading the
upstream repository's license (`gh api repos/ghaida/intent/license`, and the `LICENSE`
file at tag `v1.7.4`): CC0 1.0 Universal, a public-domain dedication that permits
copying, modifying and redistributing without conditions. (The skill files themselves
carry no license line, which is why the license was first reported missing; the
repository's `LICENSE` covers them.) The four `SKILL.md` files are upstream's at
`v1.7.4` with two lines of each frontmatter changed: `user-invocable: false` for upstream's
`true`, and `disable-model-invocation: true` added under it. They are no command of the owner's,
never trigger on their own and are read by path, section by
section. `doctor` does not look for them under `~/.claude/skills/`; they ship in the
plugin.

Only these sections of Intent are used:

- `skills/fortify/SKILL.md` → "1. State inventory" and "4. Stress testing prompts"
  (Time stress, User behavior stress): the checklist for the states a design run
  captures;
- `skills/evaluate/SKILL.md` → "2. Cognitive walkthrough": run by Assessment A on a
  surface that is a sequence;
- `skills/journey/SKILL.md` → "1. End-to-end flow mapping" and "10. Journey state
  management", and `skills/organize/SKILL.md` → "3. Labeling systems" and
  "5. Wayfinding design": read by Assessment A when a task crosses surfaces or the
  problem is finding something. A whole-site run's structure pass uses organize's two
  sections across its sample, and gives fortify's catalog and evaluate's walkthrough to
  the surfaces it walks.

The other Intent skills were left out on purpose: they overlap Impeccable's critique,
`clarify`, `harden`, `onboard` and `audit`, or fall outside a design run (research,
metrics, decks, handoff packages, localization, platform ports), and their wide trigger
descriptions would take requests meant for the design procedure. The kept skills still
point at the absent ones (`/articulate`, `/include` …); an agent reading only its named
section never follows those.

### Updating Impeccable

1. Fetch the new release **outside this repository**: clone
   github.com/pbakaus/impeccable at the new `skill-v<version>` tag (its
   `.claude/skills/impeccable/` and `.claude/agents/` folders), or update a global
   install with `npx impeccable update` so `~/.claude/skills/impeccable/` and
   `~/.claude/agents/` hold the new release.
2. Copy the skill over the pinned copy, without the binary and keeping the plugin's two
   notice files:

   ```
   rsync -a --delete --exclude scripts/bin/ --exclude LICENSE --exclude NOTICE \
     <new release>/.claude/skills/impeccable/ plugins/design-harness/skills/impeccable/
   ```

   Put `user-invocable: false` and its comment line back into its `SKILL.md`. Then copy `impeccable-finish-reviewer.md` and `impeccable-asset-producer.md` from the
   release's agents folder into `plugins/design-harness/agents/`, and redo the one
   change: every `.claude/skills/impeccable/scripts/impeccable <verb>` becomes
   `design-harness impeccable <verb>`
   (`grep -n 'skills/impeccable/scripts' plugins/design-harness/agents/*.md` must then
   print nothing), and the frontmatter comment line goes back into each agent that
   changed. Leave every other file as upstream wrote it.
3. Update `skills/impeccable/NOTICE`: the skill and engine versions; upstream's own
   `NOTICE.md` at the new tag (copy any new section that covers a file of the skill);
   `LICENSE`, if upstream's changed; and the two files without a license header —
   check that `scripts/modern-screenshot.umd.js` is still byte-for-byte some release's
   `dist/index.js` of the npm package modern-screenshot (compare SHA-256 against
   `https://cdn.jsdelivr.net/npm/modern-screenshot@<version>/dist/index.js`) and record
   that version and its license, and that `scripts/live-browser.js` still carries no
   third-party code or license marker. A new file without a header gets the same check.
4. Read the diff of `skills/impeccable/reference/` for everything the procedure relies
   on by name, and fix the plugin's docs and skills (`docs/engine/`, `docs/site/`,
   `docs/ui/`) where one moved or changed meaning: critique's Assessments A and B
   and `critique-storage`; new-work's directions, "Comp-led: the comp is a measured
   contract" and "Inspect and finish"; `visualize.md`'s comp rules and plates;
   `craft-floor.md`; the DESIGN.md format in `document.md`; and the launcher verbs
   `context`, `detect`, `generate-image`, `build-phase`, `comp-spec`, `embed-prompt`,
   `doctor` and `live-server` (`design-harness detect-overlay` parses the JSON line
   `live-server --background` prints, stops it with `live-server stop --keep-inject`,
   and calls the injected `detect.js`'s `window.impeccableDetectAsync`).
5. **The `IMAGE:` line contract.** `generate-image` must still print one line per image
   it made, of the form

   ```
   IMAGE: <path> (<size>, <quality>, <model>, …)
   ```

   The OpenAI spend ledger (`<main tree>/.design-harness/openai-usage.jsonl`, read by
   `design-harness openai-usage`) counts images from that line alone:
   `parseImageLines` in `tools/openai-usage/openaiUsageLib.mjs` reads it, and the
   `record-image-generation` hook (`hooks/record-image-generation.mjs`) writes one
   ledger row per line, matching the image to its call's `--out` and `--ref` arguments
   (`readGenerateImageArgs`). A changed format silently stops the count. Generate one
   image with the new binary and check that the line still parses and the hook writes
   its row.
6. Check the new copy runs: from `tests/fixtures/site/`, `design-harness impeccable
   context` (with `IMPECCABLE_HOME` set to an empty folder, it downloads the new engine
   and verifies it against the new `engine-checksums.txt`); `design-harness doctor`
   shows `impeccable` ok; `design-harness detect-overlay` writes its overlays for a
   fixture page served by `design-harness static-server tests/fixtures/site`; and
   `npm test` in `plugins/design-harness/` passes — its no-project-content test reads
   the vendored files too. In a consuming project, run Impeccable's own
   `design-harness impeccable doctor` from a surface's root: it reports drift in
   `DESIGN.md` or `PRODUCT.md` against the new version; let it repair only what it
   marks mechanical, and read the result.
7. Land the update as one commit that names the old and the new version.

### Updating Intent

1. Fetch the new release **outside this repository** (clone github.com/ghaida/intent at
   its tag, or `npx skills add ghaida/intent` in an empty folder). Read its license
   again (`gh api repos/ghaida/intent/license` and `LICENSE` at the tag): if it no
   longer permits redistribution, do not copy the new release; record that here and
   keep the pinned copy, or remove the four folders and have `design-harness doctor`
   check for them under `~/.claude/skills/` with install instructions in this section.
2. Copy `skills/{evaluate,fortify,journey,organize}/SKILL.md` over the pinned copies and
   the release's `LICENSE` into each folder, then set `user-invocable: false` and put
   `disable-model-invocation: true` back under it in each `SKILL.md`, and update the version in each
   folder's `NOTICE`. Leave an installer's `.agents/`, `agent/` and `skills-lock.json`
   out of the plugin.
3. Check that every section named above still exists under the same heading and still
   means the same thing, and fix the plugin's docs that cite it and this file where one
   moved.
4. Run `npm test` in `plugins/design-harness/`, and land the update as one commit that
   names the old and the new version.
