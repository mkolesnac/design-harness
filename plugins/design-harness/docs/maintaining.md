# Maintaining the plugin

## Changing the procedure

The procedure is the skills a run starts in (`skills/improve-site/`, `improve-app/`,
`improve-readme/`, `create-site/`, `create-app/`, `create-readme/`, `lessons/`), the engine's docs
(`docs/engine/*.md`: `improve.md` and `create.md` for the two kinds of command, `steps.md` for the
steps both take), the site's (`docs/site/*.md`), the app's (`docs/ui/*.md`), the README's
(`docs/readme/*.md`), the setup (`docs/engine/setup.md`, with `docs/site/setup.md`,
`docs/ui/setup.md` and `docs/readme/setup.md`) and what it writes (`setup/templates/`,
`setup/scaffold/`); a consuming project adds its records (`PRODUCT.md` with its „Design-run
instructions", `IDENTITY.md`, `DESIGN.md` and the rest of the layout, `docs/settings.md` → „The
records"), and `design-harness setup` writes its settings file. Text of this kind swings between two
corners: rules written against a dull set of directions produce a loud one, and rules written
against a loud set produce a dull one. So:

- **A reaction to one run is recorded as pictures in the project's gallery, never as a
  plugin rule.** A sheet the owner rejects and supplies or names goes into that
  project's calibration gallery (the record `calibration`,
  `surfaces.<s>.records.calibration`), under the verdict folder that names the reaction (too quiet, too loud, too
  analogue, wireframe-like …), with the owner's words in the gallery's `README.md`
  (`docs/site/look.md` → 3 → „B. The language"); the pictures of what was
  built in the look the owner picked go into `approved/` (`docs/site/look.md` → 3a → „Recorded when
  the homepage is built"). A standing rule is written only when the owner asks for one in so
  many words — or answers „Write it" to one `/design-harness:lessons` proposes
  (`docs/engine/steps.md` → 8) —, and then into that project's records — its `PRODUCT.md`, in the owner's
  words and credited, or its „Design-run instructions" under the step it binds — never
  into the plugin. The plugin changes for a gap in the method that holds for any product's site
  (the rule „No project content in the plugin" of the repository's `CLAUDE.md`), never
  for one owner's taste.
- **What the owner says about a design is sorted before any of it becomes text.** This is the
  plugin's own owner, while the plugin is being changed; a project's owner's reaction to a run goes
  where the bullet above says. It is about the idea (what the page should do for its visitor), about
  how one sample was made (an edge that looked dirty, a motion that stuttered), or about that
  product alone. Only the idea becomes a rule, in terms wide enough for forms nobody has shown yet.
  What was wrong with a sample becomes a limit on how such a thing is made, never a verdict on its
  kind; what fits one product stays with that product. Then:
  - **An example stays an example.** A form the owner names, or a sample they approve, shows what
    the idea can look like. It is written as one of several, and its measures and colours as how to
    build that form once it is chosen.
  - **A kind of design is required or banned only in the owner's own words**, which the commit
    message quotes. „I like this" and „this one is ugly" are no such words, and neither is a wish
    for more choice: that asks for other forms to be weighed, not for one of them on every page.
  - **A showcase turned down, or a comparison lost, drops its text, not the idea.** The report
    names what on the page the owner turned down, and that is what is mended.
- **A design rule is tested both ways** before it lands: a text that says what a page, a picture, a
  screen or a motion must be, may be or may not be.
  - **Too narrow?** Name three products with little in common, and for each a good design, the three
    unlike one another. The rule passes where all three can follow it. It fails where it forces one
    form on them, names one as the usual one, or shuts out a good design for its kind. Then, where
    the rule bears on a form that can be joined to another, join to one of the three an idea of
    another kind that the procedure already knows, where the two tell more than either alone, and
    follow the pair through the older passages it meets as well as the changed ones, with the
    questions of „A concept the owner names" below. The rule fails where it shuts the pair out. An
    older passage that does is mended in the same change, since no later diff would show it, unless
    it is a limit that holds for any design or was asked for by the owner in so many words (the
    commit that wrote it quotes them).
  - **Too loose?** Picture the page a model draws when it is told nothing: the plain, tidy one that
    would suit any product. The rule fails where that page follows it without a thought spent. A
    rule may let a plain design win, but not unweighed: it says what is looked at first, what makes
    a choice wrong, and where the reason is written.

  A rule that fails the first is widened to its idea, with what it held kept as an example; one
  that fails the second is given what makes that page fail, never a form to use instead. A limit
  that holds for any design (a text's contrast, a page that stutters, a claim that is untrue) is
  narrow on purpose, and passes. Who runs the test: `.claude/commands/commit.md` → step 4 → „The
  design-rule test".
- **A concept the owner names is followed through the whole run**, whether they ask if a run could
  make a site like one they like, or ask that runs consider an idea from now on. „No rule forbids
  it" is no answer: a design passes many steps on its way to a page, and any of them can lose it.
  First the idea is taken from the example, as the bullets above say: what it does for its visitor,
  which parts make it, and how they are joined. The site itself is named in the answer, never in the
  repository or a commit message. Then every step that kind of design passes is read as it stands,
  whatever the age of a passage (for a site, from the looks proposed in `docs/site/look.md` and
  `docs/engine/directions.md` through the page's card, the readers' questions,
  `docs/engine/refuse.md` and the build of that form, to the records the next page starts from),
  with these questions:
  - **Thought of?** Does anything lead a run that was told nothing to weigh such an idea?
  - **Shown as it is?** Do the card, the comp and the working sketch show what makes it good before
    anything is picked, a motion moving and its parts together, or does it stand there as a plain
    still?
  - **Judged fairly?** Would a reader's question, a floor, a check or a „Refuse" entry turn it down
    for its kind, not for how it was made? A rule that does so only when read to the letter counts
    too.
  - **Built whole?** Can it be made with the tools, the budgets and the build rules there are, alone
    and joined to the other forms?
  - **Kept open?** Does what the first page records leave it open to the next pages?
  - **Left free?** Does any passage tie it to a kind of product, or make it the usual choice?

  The owner is told in plain words where the idea would be lost and by which rule, which of those
  are limits that hold for any design, and what a real run did with such an idea where one is at
  hand. Reading shows what stands in its way, never that a run would choose it: the answer says so.
  Either is answered before anything is changed. What is then agreed rewrites the passages that lose
  the idea; one more name on a list of forms mends none of them.
- **The list of reference sites** (`defaults.craftBar.collection`) changes only on the owner's word:
  each site is looked at whole in a browser, used as a visitor would at both widths (what is sold is
  clear in seconds, the text reads, the page scrolls as others do, the menu and the button work),
  captured with the plugin's own command, and shown to them with what makes it excellent and what is
  weak in it. The list stays varied in what it sells and in how it looks, at least three of each
  tone and of each reach; only the addresses are kept, never
  another company's pictures.
- **What a change is checked by follows from what it does.** Every change passes the tests, a
  change to the procedure the rules check (1 below), and a design rule the test above. Beyond
  that:
  - **Something new to design**, or a new way to design something: a showcase (the next bullet),
    unless the owner has already judged the change in a comparison they asked for.
  - **Anything else** (speed, cost, a trim, wording, the order of the steps, a check or a reader, a
    rule made stricter, looser or clearer) lands with nothing drawn.
  - **How whole sites come out** is judged on the owner's own runs of the plugin on a real
    project, which show what no sample of a section does: how long a run takes, whether the page
    says whose product it is. A change that bears on it names, in its commit message and its
    report, what the next such run is to show. What a run shows to be wrong is mended, or the
    change is taken back by a commit that reverts it, landed like any other.

  Until 2026-12-25 every change to what a run draws was tried blind against the text it
  replaced. The comparisons kept some worse texts out, but they held a change back for hours before the
  plugin could be used on a real project, often ended without a difference, had one or two
  samples a side, and showed none of the faults the first whole run did. The price of doing
  without is that a change which makes designs slightly worse is noticed only in a real run.
- **A new design ability is shown before it lands.** It is a kind of picture, motion, element,
  look or screen, or a way of making one, that the text before the change would not have led a run
  to. One example made by the new text is shown to the owner, who says what is wrong with it; that is how
  a flaw nobody could foresee in the text is caught (an animation that imitates physics badly).
  Where it is unclear whether a change is one, ask whether the owner, looking at one small
  example, would have something new in it to judge; where not, no showcase.
  - **Small, and quick.** The example is the least the ability can be seen in: one picture, one
    section or one first screen, at one width, playing where it moves; never a whole page, and none of the run's stages
    before it. Aim at a quarter of an hour. What takes more than half an hour is too large:
    show less.
  - **For a product it suits:** the fixture's (`tests/fixtures/profile/`), or another invented one
    where the fixture gives the ability nothing to do. For a change a real project prompted, it may
    be that project's, in a clone of it.
  - **Made by the text alone.** One fresh `general-purpose` agent, on the session's model, makes it in
    a folder of its own under the scratch folder
    (`~/.cache/design-harness/scratch/showcase-<slug>/`). Its prompt gives the passages to follow,
    by path in the tree the change is in, the product's facts, what to make and where, and
    that it looks at the result once and mends what is broken. It is not told what the owner said,
    what the session hopes to see or any idea for the design: whatever has to be added there is
    missing from the text. Such an agent is still given this repository's `CLAUDE.md` and the
    maintainer's saved notes, which a run in a consuming project never sees. A comparison cannot
    have that („One clean session per sample" below); a showcase takes it, to be quick and to work
    in a cloud session, so its prompt says to go by the passages alone.
  - **The instructions are mended, never the example.** What the owner says is sorted as above, the
    text changed, and a fresh agent makes the same example again from the changed text. A retouched
    example shows what the session can do, not what a run will. It goes on until the owner is
    happy or drops the change. A flaw in how the example was made is mended in the text too, as a
    limit on how such a thing is made, since another run could repeat it. Only what is wrong
    for the example's product alone changes no text: the session says so, and makes the example
    again.

  How the owner is shown it and asked, and the line the commit message carries:
  `.claude/commands/commit.md` → step 4 → „The showcase". The week's walk has no owner to show
  anything to, so it adds no design ability.
- **A blind comparison is made only when the owner asks for one**, with
  `.claude/commands/trial.md`: a change to what a run draws against the text it replaces, the stage
  run on both texts, on the same input, and the owner judging the two blind. It answers which of two texts
  draws better, where a showcase says only what one draws: two draws of the image
  model differ more than most changes do, and a generated picture's finish flatters any
  text. A change made for a consuming project's owner is compared on a clone of
  that project (`--project`), used as committed, and that owner judges it. A change of the
  plugin's own, made because of what a run wrote or drew for one real project, may be
  compared the same way.
  - **The arms.** `node tests/trial.mjs prepare --kind <kind> --base <commit> --intent
    <intent>` makes the trial's folder under the scratch folder,
    `~/.cache/design-harness/scratch/trial-<kind>-<YYYY-MM-DD-hh-mm-ss, UTC>/` (`--out` names
    another, never in or beside the repository: `CLAUDE.md` → „Rules"), and copies the
    plugin twice, as the base has it (`HEAD` for a
    change not yet committed, the commit it left `main` at for a branch's) and as the working tree has it at that moment,
    unstaged edits included, and makes the samples of each arm, the base and the change: two
    of each, or one for `look`, the costliest, whose one sample already shows each arm's
    text on three directions (`--samples`
    sets another number). An
    edit made after that reaches no sample: the trial is prepared again, in a new folder.
    Copies and samples have numbers for names, and no history beside them: the name of a
    worktree or a folder can tell a sample the rule under trial. Each sample is a scratch
    git repository holding a copy of `tests/fixtures/profile/`, set up by its arm's own `bin/design-harness setup`, with the web and the app surface
    served by its arm's `static-server` over `tests/fixtures/site/`, for `look` and `arguments` with
    no look built yet (an empty `IDENTITY.md`, no `DESIGN.md`), and the product facts' stamp at the scratch commit. Both arms' projects hold
    the same `PRODUCT.md`, so a change to the Voice rules reaches no sample by itself:
    before any sample runs, the rules in „Voice" of each sample's `PRODUCT.md`
    (`site/PRODUCT.md` in the fixture) are written as its own arm's
    `setup/templates/PRODUCT.template.md` states them, the project's own words there
    kept, and committed in the scratch project. With `--project`, the project's craft-bar
    store (`<main tree>/.design-harness/craft-bar/`, which no clone carries) is copied into
    each sample's project, so a sample captures only what the store lacks or holds too old
    (`docs/site/readings.md` → „The craft-bar store") and spends its time on the stage.
  - **The intent** is stated before anything runs. A change meant to improve the output
    (`improves`) passes only when the owner picks its arm and calls it good enough to use
    as it is: the better of two bad arms has not solved the problem the change was for. A
    change that closes a gap and must do no harm (`no-harm`) passes unless the owner picks
    the base, and where the better arm was called only less bad the verdict says so. Both
    arms bad fails either.
  - **One input.** What the stage takes from the stages before it is written once into the trial's
    `input/input.md` and handed whole to every sample, the files it names (captures, a mock, a
    snapshot of a reference site) put beside it in `input/`, which is where a sample may read, and
    what the kind's entry leaves to this trial (the first screens alone, the number of files) said
    in it too: stage B's argument (for a change to how the picked direction is built in code, that
    direction's card and generated pair too); stage C's picked language and argument, and what the
    `page` entry has the input name; a picture's brief; for `interactive`, the homepage, drawn once
    by a fresh agent as the base's text has it and saved with `page-mock`, with the picked
    direction's card, the argument they make and where the product's material may be; for
    `sections`, the homepage's captures, taken once and named by their paths; for `arguments`, the
    homepage's site inventory and captures, taken once and named by their paths, the page's strings
    in rendered order, and the run's note or that there is none; for `readme`, the README's new
    outline and its first screen's words as step 4 would print them.
  - **No larger than its question.** A trial lasts as long as its slowest sample, and most of a
    sample's time goes into drawing: of six samples that each drew or redrew a homepage, in
    30 to 90 minutes, about 30% went into the first drawing, 30% into redraws and 3% into
    the blind readers. So the input narrows the stage to what the change bears on, by the
    kind's entry below: the few sections it can show in, everything the change leaves alone
    made once, by a fresh agent as the base's text has it, and put in the input (the comps,
    the pictures, the screens as first drawn), and no round after the one the entry gives. The samples stay two per arm where the kind
    has two: they run side by side, so the second costs money and little time.
  - **One clean session per sample**, never an agent of the session that made the change:
    an agent started from this repository is given its `CLAUDE.md` and the maintainer's
    saved notes, the owner's taste among them, so both arms would follow the rule under
    trial, where a run in a consuming project knows neither. `trial.mjs run <folder> --model
    <the session's model> --effort <the effort it runs at>` starts them all at once, each a
    `claude` session in its scratch project with no settings, notes, plugins or MCP servers,
    on that model and at that effort, as the owner's own run would be (loading no settings, it
    would otherwise take the model's default effort, not the owner's), given its copy of the plugin,
    the input and its kind's entry below, with the rules every sample keeps
    (`tests/trialLib.mjs` → `samplePrompt`). It follows that copy's text for the stage, and
    takes the recommended option wherever the stage would ask the owner. It writes what the owner is to judge into the sample's `sheet/` folder, its
    files named so that their sorted order is the order of its kind's entry. It returns „done" and
    nothing about what it made. The session that made the change reads no sample's output before the
    owner has judged: `run` prints how each one ended, its minutes and its cost. Run again, it
    starts only those that did not finish, each in a fresh session and a cleared folder, what the
    first left kept under `failed/`; one that fails twice ends the trial, and the owner is told why.
  - **The owner judges blind.** `trial.mjs blind <folder>` copies the arms' `sheet/`
    folders under the labels X and Y in a random order and keeps the key in a file. Texts
    it also sets side by side on one page, `blind/compare.html`, which is what the owner is
    shown; for `arguments` it draws each argument as a wireframe of its page, the same one for
    X and Y, with each section level with the other's. A piece that moves (a motion built in the page, a clip, a video section's loop),
    in any kind, is judged playing, never from pictures of its frames: the sample puts it in
    its `sheet/` as a live page: the page its kind's entry names, where it names one, else a
    folder holding the `index.html` that plays it and every file that page loads, in its place in the entry's order (`tests/trialLib.mjs` →
    `samplePrompt`). Where any sheet holds a live page, an `interactive` page included,
    `compare.html` shows each sheet's entries one at a time, pages live and pictures as
    pictures, with a button for each version, sample, entry and width, the folder `blind/`
    served with `design-harness static-server`. In a cloud session, where neither a path nor a
    served address reaches the owner, the page is published as a private page and the sheets are attached to the
    message that asks (`.claude/commands/trial.md`, item 4). The owner sees
    both and answers two questions: which is better („X is better", „Y is better", „No
    difference" or „Both are bad"), and whether the better one is „Good enough" or „Only less
    bad", an answer used only where they picked a side. `trial.mjs reveal <folder> --pick
    <X|Y> --bar <good|less-bad>`, or `--pick <same|bad>` alone, records the answers, then
    prints the key, the verdict and the line the commit message carries.
  - **What each kind runs and judges**, in the order a sample's `sheet/` holds it:
    - `look`, a change that alters what a direction must be or keep, or how a sheet is
      judged or filtered before the owner sees it, or how the picked direction is built in
      code: stage B alone (`docs/site/look.md` → 3 → „B. The language"), from the
      directions' brief to the language sheet the owner would pick from, and no further: no
      pick, no second round, no coded pair. Where this entry narrows the stage, it holds over
      the arm's text. What the owner judges is what they would pick from, so each direction
      is drawn on its hero alone, its feature section neither written nor rendered, and every
      reading of the renders the arm's text makes before the sheet reads the heroes alone. Its
      `sheet/` holds one entry per direction, the recommended one first: the live first screen
      the arm's text builds for that direction before the sheet, where it builds one (the
      coded pair is not one), else its generated hero, never both, and no feature section,
      coded screen or sheet of them combined. The question tells the owner which entries move.
      A change to what becomes of a direction the readings fault before the sheet is tried
      from a round already drawn and read, since a fresh round may hold no such direction: the
      input holds that round's three cards, its pairs with how often each screen was rendered
      and why, and its readings, and the stage runs from those readings to the sheet, its
      feature screens included and no live first screen built. A change to what a direction's
      feature screen must be, or to how much its screens ask to be read, is tried on a fresh
      round with its feature screens included, again with no live first screen. For both, the
      `sheet/` holds each direction's hero and then its feature screen, as pictures, the
      recommended direction first. A change to how the picked direction is built in code
      (`docs/site/look.md` → 3 → „Then the pair is built in code"), or to where a direction
      moves or what its motion must be where the base's text first builds the motion there, is
      tried on one direction instead: its card and its generated pair, drawn once by a fresh
      agent as the base's text has B draw them, in the input, and that build alone, up to the
      coded pair's sheet, its readings and measures made as the arm's text says and no message
      sent. Its `sheet/` holds the coded hero and then the coded feature section at the
      judging width, each a live page where the direction moves.
    - `page`, a change to what the compositions of a page made in the site's look must be or
      keep: that stage alone, for the page the input names, by the arm's own way of dealing and
      comping it (`docs/site/page.md` → 3 → „C"). Where the change is also to how such a page
      comes by its argument, the stage starts at its arguments instead, the material and the
      hooks in the input. A change to how a composition is comped or drawn is tried on one card,
      its comps and then its drawn screens.

      Where the change is only to how it is drawn, the card, with its pictures' briefs, and
      its comps are in the input: they are not made again, and the `sheet/` holds the drawn
      screens alone.

      **Where the samples draw a page's screens, they draw few and redraw once,** and this
      holds over the arm's text. The input names the one to three sections the change can
      show in, with their lines, and no other is drawn. The whole page is drawn only where
      the change is to what holds it together (its order, how its sections meet or differ,
      its header), and the input says so. The readings and checks the arm's text has of a
      drawn screen are all taken of the first drawing, together, and answered in one redraw;
      no comparison with today's page is made. After the redraw only the measured checks run
      again, what they find broken is mended, and the sample ends. The exception is a change
      to a redraw or to a reading made after one: it starts from the screens as first drawn,
      with the readings taken before that point, all in the input, which also says which
      rounds and readings are run, and those are run in place of the above.

      A change to what becomes of a flaw the checks find on a finished page draws no roll and is
      tried on one built page known to have some: its source, its picked screens, its argument
      and look are the input, given as a page a creation has just built, and step 6 alone runs
      on it, with its fix round and what follows it, which the input says. Its `sheet/`
      holds the page as it then stands, as a live page.

      **A change to the way a page is made** (its stages, what is drawn when, how many rounds it
      takes) is tried whole, on one page, one sample per arm (`--samples 1`): from the taken
      argument to the end of step 6, with every reading, round and commit the arm's own text has,
      made in the scratch project, and this holds over what is said above of few sections and one
      redraw. The input gives the argument, the material and the notes of the pages before it, and
      the project stands as the page before it left it. The `sheet/` holds the page as built, as a
      live page's folder, and nothing else. It takes as long as making a page, both arms side by side;
      `run`'s minutes per sample are part of the result, and the owner hears them only once they have
      judged.
    - `picture`, a change to what a picture drawn alone must be or keep: one picture of the
      homepage, redrawn from its brief (`docs/site/graphics.md`).
    - `interactive`, a change to what makes a page get an interactive element, or to how it
      is found, made or checked (`docs/site/interactive.md`, `design-harness
      interaction-check`): that step alone, on the input's screens, from the still to the
      orchestrator's look. Its `sheet/` holds one file, `page.html`, the whole page with its
      styles, scripts and pictures inside it, its live page where the element moves too: the element in its section, every other as the
      input has it, and the input's page unchanged where there is none or the arm's text has no
      such step. Its `notes.md`, beside `sheet/`, holds the material listed, the form and why,
      and what the check printed. The owner uses the pages live, and the question names the
      section that differs and says it may answer the pointer or a press and may play by itself:
      one changed section in a long page is passed over otherwise. It is tried on a product with
      something to show, the fixture or another whose facts are written for it, since the right
      answer elsewhere is none. It needs no image key. Each sample returns, beside „done", the
      heading of the section it changed or that it changed none, and nothing else of what it
      made: the session gives the owner the headings without saying whose they are.
    - `sections`, a change to the section reader (`docs/site/readings.md` → „Every
      section is read blind, whole") or to Assessment A's section or header verdicts:
      every sample reads the input's captures, and its `sheet/` holds one text file, its
      verdicts per section and the header's. The owner judges blind which arm's verdicts
      are right.
    - `arguments`, a change to how a site run's several arguments are written, checked,
      ranked or compared before the owner picks one (`docs/site/page.md` → 3 → „Hooks",
      „Several arguments"; `docs/site/copy.md` → „The argument agent"; `docs/site/core.md` →
      3 → „The copy path"), or to the rules a page's lines answer to
      (`PRODUCT.md` → Voice, as `docs/site/records.md` and
      `setup/templates/PRODUCT.template.md` state it): that stage alone, from the
      hooks to the arguments step 4 would show the owner, stopping before the argument
      question and drawing no sheet of them. The sample follows its arm's text for whatever that text says happens
      before the arguments are written and before they are shown (checks, readers,
      rankings). Its `sheet/` holds one text file, `arguments.md`: each argument in the
      order its arm would offer them, the recommended one marked, and for each only what
      a visitor would read — the headline ranked first, its two runners-up, the hero's
      lead, then every section's heading and lead in order (under the heading of one that simply
      shows, what is seen in it, in brackets), the button's words, and the line under
      the button and the command to copy where the page has them.
      The file is Markdown in this form, which the owner's page of wireframes is drawn from:
      `## Version <n>` opens each argument, with ` (Recommended)` after it on the recommended
      one; each section, the hero first and the closing one last, opens with its heading (the
      hero's its headline) alone on a line in bold, `**…**`; under the hero's comes
      `Other headlines: <one> / <other>`; every other line a visitor reads stands under its
      own section's heading, in the page's order, as a paragraph of its own, unwrapped, a button's as `Button: <its words>`, a command to copy in backticks.
      No argument's name or what it promises, no hook,
      no evidence, no reader's answer, no reason for the ranking and no line about the
      run: any of them could tell the owner which arm wrote it. The owner judges blind
      which arm's arguments would sell the product better. No sample draws a picture, so the trial
      needs no image key. **Where the change is to what a headline or the hero's lead says, first
      screens come first:** a trial in a folder of its own, prepared the same way, whose samples
      write only each argument's headline, runners-up, lead and button, by their arm's text, with
      no reader and no check. The owner judges it blind like any other. Only where the change
      passes it, by the same rule („The intent" above), are the whole pages written and tried; the
      first screens' verdict never stands in for that trial's.
    - `readme`, a change to what a README run draws: the two first screens of a README written
      whole and how the recommended one is picked (`docs/readme/core.md` → 3 → „The top
      picture"), or what its pictures must be or keep (→ 5 → „The pictures"; `design-harness
      readme-pictures`): the fixture's README, its `PRODUCT.md` → „Pictures" naming no top
      picture (`prepare` drops that bullet, so two are drawn), as far as the question which of
      them, that question's sheet first (both at the judging viewport, light and dark) and each
      one's top picture, light then dark, after it. The README's built text is
      checked by `doc-rules`, the facts check and the 30-second reader at the run's step
      6, so it takes no trial.

  The commit message carries the line `reveal` prints (the kind, the intent, the samples, the
  owner's answers and the verdict), or, for a change already on `main`, the report does.
- **The dry runs are walked once a week, on main.** No change is walked when it is
  committed or landed: `/commit` and `/land` run the tests, the rules check (1 below) and
  the showcase of a new design ability, and leave `tests/dry-runs/passed.json` and
  `tests/dry-runs/walks/` as they are. Once a week a scheduled cloud session runs
  `.claude/commands/walk.md` on GitHub's `main`: it walks every set `ledger.mjs status`
  names there, so the week's changes are walked together and each set once, fixes what
  failed, and lands the ledger, the walks and the fixes as one pull request that merges
  itself. Walked at each change, the dry runs cost a round per fix, and every fix moved
  the text and started another round (one stage took about ten rounds, two hours); walked
  weekly, they cost one round a week, however many changes landed. The price is that a
  failure a change brings stays on `main` until the week's walk finds it. The dry runs of
  `tests/dry-runs/scenarios.md` are walked in its sets, one fresh walker per set: the
  `design-harness:dry-run-walker` agent, or a general-purpose agent on Opus at medium
  effort told to read the `brief.md` that `tests/dry-runs/ledger.mjs reading` writes
  (`agents/dry-run-walker.md`'s body, then the set, the plugin root and the reading's
  parts), which does the same and asks besides for the block of passages the ledger
  records (below). In this repository it is always the latter, the body read from the tree
  being checked: the installed plugin is a pinned release, and its walker's instructions
  lag the tree a change is made in. Each walker reads in full the skills and docs its
  set's runs follow and the fixture project's settings file with every record its set's
  runs read, walks each run step by step citing the passage each step follows, and holds
  it to every criterion common to every set and to its own. It returns a result per run,
  each failure with the passage at fault and a proposed fix, and a few lines a run; it
  keeps the walk itself, to be asked for it (`SendMessage`) where a fix needs the steps
  around a failure. **Only a failure is fixed by the walk, and no set walks again in the
  same week.** A failure names the run, the step and what a run following the text would
  do wrong there: stop, guess, contradict a passage, or do something its criteria rule
  out. Two passages that say different things, which no run of the set meets, are fixed
  with the failures where a run of the round failed, and are a follow-up where every run
  passed. Every other finding is a note — wording, a clearer reference, a passage that
  could say more. A careful reader of the procedure always finds notes, and nearly always
  a contradiction some unwalked run could meet, so a walk that fixed them and walked again
  would find a fresh set each time and never settle. A note is a follow-up: one fresh
  agent judges each against the bar of `.claude/commands/commit.md` → „Step 7 — The
  follow-ups", the kept ones are made in the week's pull request, each a commit of its
  own, and the dropped ones are named in it. A fix and a follow-up are walked the week
  after, with whatever else landed. A walker's prompt asks for the report its instructions
  describe and the block of passages below it, and nothing more:

  1. **The rules a change touches are checked when it is committed.** Name each rule
     of the procedure the change adds to or alters — where a run may stop, what it reads
     of another surface's records, how a question is asked and which option it marks,
     what counts as a note, what a creation decides unasked, what the report
     holds — and search `docs/` and `skills/` for every passage that states it
     (`grep -rn`); a rule stated in several places is edited in all of them, in the same
     pass. Then one fresh `general-purpose` agent (Opus at medium effort) is given the diff and only the files
     those searches found, and asked one thing: does any passage now contradict another,
     or still name what the change removed? The contradictions and stale names it finds
     are fixed before the change is committed (in a worktree, before it is landed), and
     every landing runs it again on the combined text; anything else it suggests is a
     note, judged and offered to the owner then (in the week's walk, judged and made or
     dropped, with nobody asked). It reads
     a handful of files where a walk reads a set, and it is the only check of what a
     change means until the week's walk.
  2. **The week's walk walks every set `status` names, in parallel, on `main`'s text.**
     Each set that reports every run passing is recorded at once, before anything is
     fixed. The failures are fixed in the procedure together, once every walker has
     reported, and 1's agent, started afresh on the fixes, says whether a fix contradicts
     a passage; what it finds is fixed first. No set walks again that week: the sets the
     fixes touched, and the sets that failed, are owed, and `status` names them to the
     next week's walk.

  The week's pull request names the sets walked, their results, the fixes, and the
  follow-ups as judged: the kept ones, and the dropped ones with their reasons.

  **Which sets the week's walk walks is computed, not looked up.** A set walks when what it
  rests on differs from the text it last passed on: every file it reads, or, once it has
  passed with its passages, only the passages its runs rest on (below). The same text
  gives the same walk. What
  each set reads is `tests/dry-runs/sets.mjs` — „The sets" of `scenarios.md` as
  paths, of `scenarios.md` itself only the shared part and the set's own runs, so a
  change to one set's runs walks that set alone; `tests/dry-runs/ledger.test.mjs` fails
  where „The sets" names a file its set's list does not hold. The ledger,
  `tests/dry-runs/passed.json`, holds each set's last passing walk — the hash of every
  file it read — and is committed by the week's walk:

  ```
  node tests/dry-runs/ledger.mjs status          # each set: walk (or the runs to walk) or passed, what changed, its stamp
  node tests/dry-runs/ledger.mjs pass <set> <stamp> --cites <report>   # the walker's report, or - for stdin
  node tests/dry-runs/ledger.mjs reads <file>...   # the sets a change to these files owes the week's walk
  node tests/dry-runs/ledger.mjs reconcile         # a conflict on the ledger, after a rebase
  node tests/dry-runs/ledger.mjs lanes <items.json> # /implement's lanes: who builds what, the landing order
  node tests/dry-runs/ledger.mjs walked <set> --tokens <n> --tools <n> --ms <n> [--runs <ids>] --result pass|fail   # a walk's cost, logged
  node tests/dry-runs/ledger.mjs usage [--since <date>]   # the walks' cost, per set and per day
  ```

  A set's stamp is taken from `status` when its walker starts and given to `pass` when it
  reports every run passing; `pass` refuses a stamp the set's reading has moved from
  since, and the set is walked again. One judgement stays the walker's caller's: sets 2–6
  consult `docs/settings.md` without reading it whole, so a week whose changes alter what a setting, a
  record's absence or a default means also walks those of them whose runs have it so
  (each run's state says which), though `status` does not name them until those runs have
  passed with the passages they cite.

  **Which runs of a set walk is computed too, once the set has passed with its passages.**
  A walker lists below its report the passages each run rests on, in the block marked
  `cited` that its brief asks for, and `pass <set> <stamp> --cites <report>` records them
  (`tests/dry-runs/passages.mjs`): of the procedure's markdown, the `##` section that holds
  each heading or bold label cited, with the file's opening and its list of sections; of
  `scenarios.md`, the shared part, the set's own text, the run and the runs it names;
  every other file whole. Of a set whose files changed, `status` then names only the runs
  that rest on a passage that moved, and none where no run does. Every run walks where a
  file the set reads came or went, a file counted whole changed (the fixture, a tool), or
  the shared part or the set's own text did. The runs named are walked by one fresh
  walker, given the set's whole reading and the runs (`reading <set> --runs <ids>`), and
  recorded as a pass of the set, the other runs keeping their passages; `pass` refuses a
  run that was to walk and lists no passage of the procedure. A change to a passage no run
  cites walks nothing: what it contradicts is item 1's agent's to find, which reads the
  diff and every passage stating the rules it touches when the change is committed. A set the
  ledger holds without passages walks whole, as every set did before, until a pass
  records them.

  **What the walks cost is logged, walk by walk.** Every walker's report, a failing one
  and a resumed one's included, is logged by `walked` with what the `Agent` tool reported
  with it: its tokens, its tool calls and its time, beside the runs it walked and the size
  of the set's reading and its stamp. Each walk is a file of its own under
  `tests/dry-runs/walks/`, committed with `passed.json` by the week's walk, so two walks
  never touch the same file. No set reads the folder: a walk's file walks
  nothing. `usage` sums the files per set and per day. The sets were renumbered
  on 2026-12-23, so a set's figures are read with `--since 2026-12-24`. A change meant to make the walks cheaper (a set's reading cut, runs moved between
  sets, finer passages) is judged by these figures, before and after, not by estimate.

  A consuming project that changes, outside a run, what its records tell a run
  (`IDENTITY.md` → „Fixed and open", its „Design-run instructions") walks the sets of its
  surfaces' kinds (1–4 for a `site` surface, 5 for a `ui` surface, 6 for a `readme` surface) against its own settings and
  records: the walker is given the project root in place of the fixture's, and reads
  each scenario's pages and screens as that project's of the same kind.
- **Parallel sessions.** Every change reaches `main` through a pull request on GitHub,
  from a cloud session or a maintainer's own clone alike, and nobody pushes `main`: the
  sessions of one machine and the sessions of another meet only there. Sessions that
  change the plugin at the same time on one machine each work in a git worktree of their
  own. A session started in the main tree enters one with `EnterWorktree` (asked to work
  in a worktree): `.claude/settings.json` sets `worktree.baseRef` to `head`, so it
  branches from the session's own commit. In the shared tree one session's edits reach
  another's tests and commits. In a worktree `/commit` commits without the rules check or
  the showcase, and `.claude/commands/land.md` lands the branch: it rebases onto GitHub's
  `main` (`origin/main`), runs the tests, the rules check and the showcase of a new
  design ability on the combined text (this branch's change and every merge before
  it), pushes the branch and opens its pull request with auto-merge on. It walks no dry
  run: the week's walk does („The dry runs are walked once a week, on main" above). The
  tests run again on GitHub (`.github/workflows/test.yml`), and GitHub rebases the pull
  request onto `main` once they pass, after whatever merged meanwhile. Two pull requests
  that changed the same lines conflict: the second stops,
  `.github/workflows/conflicts.yml` comments on it, and `/land` run again rebases it and
  resolves the conflict. Only the week's walk changes `passed.json`; where its pull
  request meets another change to the ledger in a conflict, `ledger.mjs reconcile` keeps
  for each set the side that passed on its text now, and `status` names the rest to the
  next week's walk. Once the pull request has merged,
  `/land` run again removes the branch and its worktree.

  A session's agreed proposals, or a change described to it, are built with
  `.claude/commands/implement.md`, which plans a described change as items first and
  builds nothing before the owner approves the items and lanes at its checkpoint. Which of
  them run side by side is fixed by `ledger.mjs lanes`, not judged: items that change the
  same file share a lane, an item goes after the one it builds on, every other item has a
  lane of its own; the session builds the lane with the most files a set reads, agents in
  worktrees build the rest from self-contained briefs; and the lanes land one at a time
  into the session's own branch (`/land --into`), in the order `lanes` prints — never two
  at a time, since each rebases onto the ones before it — and the branch is opened as one
  pull request.
- **A change replaces text; it does not pile up beside it.** A rule that a new one
  supersedes is deleted in the same edit.
- **What a project may rely on changes only in a major release.** Consuming projects
  call the plugin from their own files by what `docs/settings.md` → „What a project may
  rely on" lists, and that section says what may change when. A change that renames,
  removes or changes the meaning of anything on it is avoided where an addition does the
  job; where it cannot be, it waits for a release whose tag's first number moves, which
  the README's „Upgrading from `<N>`.x" section describes, each old name beside its new
  one. An addition joins the list in its own commit. `tests/interface.test.mjs` fails
  until the section says what the plugin now is.
- **The owner's guide follows the procedure.** `docs/how-it-works.md` describes the
  plugin in plain terms, with diagrams, for a project's owner and anyone new to the
  plugin. A change that alters what it says — a step, a stop, a route, a record, a
  command, a requirement of the machine — changes it in the same commit. It names no
  section of the procedure, so the walkers never read it; its Mermaid diagrams are
  checked by rendering them before the commit.

## Impeccable's detector

The plugin carries one third-party file its runs use, pinned, so every session and every
consuming project runs the same version, and a new release never changes how a run
behaves halfway through a project: Impeccable's in-page detector,
`tools/detect-overlay/detect.js` (engine 0.1.18, Apache-2.0: `LICENSE-APACHE` and
`NOTICE` at the plugin's root). Nothing else of Impeccable is carried, run, downloaded
or read: no skill, guide, launcher or engine, no `~/.claude/skills/impeccable/` and no
`.impeccable/` folder.

**The file is carried unchanged.** `design-harness detect-overlay` loads it into each
page with `window.__IMPECCABLE_CONFIG__` set first (`autoScan: false`, `disabledRules`:
`defaults.detector.off`, on a `ui` surface with `defaults.detector.offOnUi`, or the list
`--rules-off` gives) and the page's `data-impeccable-extension="true"`, since the
engine's core drops `disabledRules` only in its extension mode (the attribute
was missing until 2026-12-18, so no rule was switched off before then), reads
`window.impeccableDetectAsync()` and `window.impeccableGetLastVisualContrastAnalyses()`
on the page as it is, and only then draws the overlay with `window.impeccableScan()`
for its screenshot, so the overlay's labels are never judged as the page's text. Never
edit the file: what the plugin changes, it changes in that config or in the tool.

**The jobs are the plugin's own.** `design-harness context`, `concept-seed`,
`critique-storage` and `generate-image` run in the plugin's Node code, ported from the
engine 0.1.18's source (Apache-2.0; each file's header names its source and what
changed, with the shared project resolution in `lib/target/`). They follow no new
release. Their state is the plugin's: the deal's ledger in `.design-harness/questions/`
and the critiques in `.design-harness/critique/` of the folder each runs in, the seed
salt in `~/.cache/design-harness/seed-salt`. Up to 4.x the plugin carried Impeccable's
launcher, which downloaded the engine for detection (`detect`, `live-server`), and the
jobs kept Impeccable's folders; 5.0.0 removed both.

An update of the detector is its own change, never part of a design run.

**Intent is no longer vendored.** Its four skills (`evaluate`, `fortify`, `journey`,
`organize`, github.com/ghaida/intent at `v1.7.4`, CC0-1.0) were copied into the plugin
until 2026-12-17, when the sections the runs used were rewritten as the plugin's own
text, `docs/engine/methods.md`, and the copies removed. CC0 asks for nothing; that doc
and the README name the source all the same. The methods are the plugin's to change
like any other procedure text; a new Intent release is not followed.

**Impeccable's critique, craft floor and polish are no longer vendored.** On 2026-12-18
those three guides were rewritten as the plugin's own text, `docs/engine/assessments.md`
and `docs/engine/refuse.md` (each names its source), and the copies removed. They are
the plugin's to change like any other procedure text.

**Impeccable's new-work, shape, visualize and the three mode guides are no longer
vendored.** On 2026-12-18 the parts the runs read were rewritten as the plugin's own
text, `docs/engine/directions.md`, `docs/site/persuade.md` and `docs/ui/core.md` → „An app's
screens", the rest left out, and the copies removed. `directions.md` names its source.

**Impeccable's fix playbooks and its DESIGN.md guide are no longer vendored.** On
2026-12-18 the thirteen playbooks the builder followed (`clarify`, `layout`, `typeset`,
`distill`, `quieter`, `bolder`, `colorize`, `adapt`, `harden`, `onboard`, `animate`,
`delight`, `optimize`) were rewritten as the plugin's own text, `docs/engine/fixes.md`, a
section each, and `document.md` as `docs/engine/setup.md` → „`DESIGN.md`"; their questions,
diagnosis passes, native and live-mode parts left out, and the copies removed. Both name
their source.

### Updating the detector

1. Get the new release's `detect.js` **outside this repository**: from
   github.com/pbakaus/impeccable at the new `engine-v<version>` tag, the file the
   engine's live server serves as `/detect.js` (its header reads „Anti-Pattern Browser
   Detector for Impeccable" and „GENERATED"). Run the engine there, never through the
   plugin.
2. Replace `tools/detect-overlay/detect.js` with it, byte for byte.
3. Read the release's changes for what the tool relies on by name: the config keys
   (`autoScan`, `disabledRules`, the extension mode that makes the core honour them), the functions on `window` (`impeccableDetectAsync`,
   `impeccableGetLastVisualContrastAnalyses`, `impeccableScan`), the shape of a finding
   (`selector`, `findings[].type`, `severity`, `advisory`, `detail`) and the rule ids
   `defaults.detector.off` and `offOnUi` name; fix `tools/detect-overlay/` and the docs
   where one moved, and read the rule list for a new rule that, like `ai-color-palette`,
   calls a look AI-made by its colours or treatments rather than a defect, or that is as
   noisy on an app's screens.
4. Update `NOTICE`: the engine version; upstream's own `NOTICE.md` at the new tag (copy
   any new section that covers the file); `LICENSE-APACHE`, if upstream's changed.
5. **The `IMAGE:` line contract** is the plugin's own, and no release moves it. The
   plugin's `generate-image` (`tools/generate-image/generate-image.mjs`) prints one line
   per image it made, of the form

   ```
   IMAGE: <path> (<size>, <quality>, <model>, …)
   ```

   The OpenAI spend ledger (`<main tree>/.design-harness/openai-usage.jsonl`, read by
   `design-harness openai-usage`) counts images from that line alone:
   `parseImageLines` in `tools/openai-usage/openaiUsageLib.mjs` reads it, and the
   `record-image-generation` hook (`hooks/record-image-generation.mjs`) writes one
   ledger row per line, matching the image to its call's `--out` and `--ref` arguments
   (`readGenerateImageArgs`). A changed format silently stops the count, so a change to
   that line is made with the hook, and `tools/generate-image/generate-image.test.mjs`
   pins it.
6. Check the new file runs: `design-harness detect-overlay` writes its findings and
   overlays for the fixture's pages served by `design-harness static-server
   tests/fixtures/site`, and `npm test` in `plugins/design-harness/` passes. The new file
   is read for project content as `/commit` step 3 says.
7. Land the update as one commit that names the old and the new version.
