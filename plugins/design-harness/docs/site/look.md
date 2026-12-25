# The site procedure — the look

Read by a creation's `homepage` job after `docs/engine/steps.md`, `docs/site/core.md`,
`docs/site/structure.md` and `docs/site/page.md`. It holds how the new site's look is found: three
design directions, each a design language of its own, rendered on the homepage's hero and one
feature section, and the one the owner picks built in code. What the homepage argues, its first
screens after the look, its build and its report are `docs/site/page.md`'s. It joins the steps of
those files under the same numbers.

## Where a site run stops

- **The language sheet** (3 → „B. The language"): „Which look should your site have?", asked in one
  call with the page's message (`docs/site/page.md` → „Where a site run stops"), the directions
  drawn in the argument the run took. One option per direction, the one that suits the product's
  buyers best first and marked „(Recommended)", never one a reading still places below the floor,
  while another is not so (a pair redrawn for the owner's change, or two combined, is never passed
  over for a reading). The question's text says that the pictures are still, that each option's
  description names what will move or why nothing does, that a look with a working screen, where one
  has one, is best tried at its link in the message, and that all other motion is built once a look
  is picked. Picking a direction as it stands ends this stop, and it is the site's look from then
  on.

  Under „Other" the owner combines two, names what to change, or turns all three down. A direction
  picked with a change, or two combined, comes back as its pair redrawn to their words, at a
  quieter and a richer step where these are about strength („too much", „more life"); all three
  turned down bring a new round of three, their reason in its brief. Either is asked the same way,
  the redrawn pairs as the options, alone, a message picked in the first call standing. The stop
  is asked at most three times in all: a third „Other" answer is drawn as the owner words it and
  taken as the look, and nothing further is asked about it. Nothing beyond the two screens is
  drawn before then.

## 3 — Diagnose

- **B. The language, on two screens.** Three design directions, each a complete language (3a),
  rendered as the same two screens at full size: the hero and one feature section, the one of the
  argument whose picture shows its point without being read (never one whose picture is made of text
  while another section's is not; where none has a picture, the first not about the problem), each
  one screen at the judging viewport (`design-harness generate-image --size 1536x864 --quality
  high`, into the scratchpad). All three carry the same copy in the site's language
  (`surfaces.<s>.language`) — the hero and that section of the argument the run took
  (`docs/site/page.md` → 3 → „Taken before it is picked, an argument is mended alone") — so among
  the three the language is the one thing that differs. The pairs stand beside nothing: the starter
  page is no design, and the sheet has no „Today" column.
  - **The directions agent** starts once the craft bar's ambition is written (where the craft bar
    has sites) and the run has taken an argument, beside that argument's round
    (`docs/site/page.md` → 3 → „The picked argument's round"; a deputy starts it in two steps:
    `docs/engine/deputy.md` → „The rest"), and is told that a round is on its lines. It writes its
    three cards and the brief of each screen's picture, where it has one, from the argument's file as it stands, then
    hands back. Once the round is done it is resumed with the file: it reads the lines again,
    mends whatever in a card or a brief rested on a line that changed or was left out, and only
    then writes the prompts and renders, so no prompt holds a line the round may still change. It
    returns the three cards, each pair's renders, what the readings below found, each direction it
    wrote again or replaced, and what is still wrong in a render. It is resumed to build the
    picked pair in code, then to plan the homepage whole and make its comps, while its last
    completion notice reports under ~250k `subagent_tokens`; past that a fresh one takes over with
    its first prompt, the picked card, the pair's folder, the
    homepage's plan once it is written, the owner's words at the pick and the passages it was given for the pair, and is the one resumed from then on.
  - **The directions agent's brief holds what is settled, and no taste of the run's own.** It names
    what to read: this file, `docs/engine/directions.md` → „The comp check", „A working sketch" and
    „Drawing a direction", `docs/site/persuade.md` → „Drawing", `docs/site/page.md`'s and the
    graphics' passages for this stage (`docs/site/graphics.md`), the site's records, the calibration
    gallery as `docs/site/readings.md` → „Judged against the calibration gallery, not counted" has
    it read, less its `references/`, the craft bar's ambition (3a; until the look is picked, never
    the craft bar's captures or crops), where they stand for `references/`, the paths of the
    craft-bar snapshot's crops, passed to `blind-read` and never opened, the snapshot's folder,
    opened only once the look is picked, and, where the project has a `ui` surface, its server's URL
    (`docs/site/app-pictures.md` → „Its server"). It gives what the run has settled:
    - the taken argument, the two screens' copy, and what each screen's picture claims (while the
      argument's round runs, as its file stands);
    - the header's items and what the homepage carries, those of the site's structure
      (`docs/site/structure.md`);
    - the owner's words about the look, and what they said of the site as a whole.

    With them go the rules every agent prompt carries, what to return, the detector's `--rules-off`
    list, the judging and the wide viewports, and each fact another passage has this agent told, such
    as a component's rulings, as history (`docs/engine/steps.md` → 3 → „Assessment A"), a capability
    the owner left out (`docs/site/page.md` → 3 → „Nothing is left out without asking"), or that the
    site has no recorded look. A fact the agent needs is never held back; what stays out is the
    run's own view of how the looks should come out: no look to avoid, no idea, scene or comparison
    to look for in the copy, and no reason the site has to stand out, such as that it must not look
    ordinary, generated or like others of its kind. The plugin's passages are read where they stand,
    as `docs/site/core.md` → 3 → „Passages a project overrides" says: the brief names them and adds
    no words of its own to them.
  - **Each prompt carries** what the product is in one paragraph (the product facts → „In one
    paragraph"), the two screens' copy, on the hero the header's items, the direction's language
    as 3a writes it, and the brief of each screen's picture, where it has one (`docs/site/page.md`
    → 3 → „A picture of the app on a language pair"), with the few words of it that are set to be
    read, the rest of the picture there to be seen (`docs/site/graphics.md` → „How much a screen
    asks the visitor to read"), and no more of the run's taste than the brief does. **A prompt
    rules out only what the owner's words, the site's records or this procedure rule out.** A
    line of the directions agent's own that excludes a gradient, a glow, light, people, colour or
    motion is its taste, and pushes all three towards the same bare page. **No gallery picture
    goes in as a reference, and no prompt describes one, its modules or its stagings**: a
    direction described from a kept arrangement returns that arrangement. A third-party capture
    never goes to an image generator.
  - **Each render is opened and held to these rules** by the directions agent:
    - 3a → „A direction's pictures are understood at once": an image model stages a thing its prompt
      did not;
    - `docs/site/graphics.md` → „One place to look";
    - 3a → „Three sites at a glance", the three heroes set side by side: a hero that reads as
      another direction's page is made again with its ground, palette and texture named in its
      prompt;
    - 3a → „Loud colour never tires the eye", with `design-harness glare` on every render and
      running text by eye: a render that tires, or whose running text stands on a loud ground, is
      made again with what rests the eye and the quiet ground of its text named in its prompt (a
      loud ground the owner's words or `PRODUCT.md` → „What binds every design direction" pin stays,
      its running text moved onto a quiet panel);
    - its picture's brief (`docs/site/graphics.md` → „Every picture of the app starts as a
      brief"): an image model letters rows, findings and labels of its own in place of the
      records. A word the model garbled is not read for its spelling. A picture that shows the
      product doing what it does not is a broken rule like the others.

    What 3a → „A direction's pictures are understood at once" leaves the direction's own — how large
    the thing is, its crop, a tilt, an overlap, a shadow, a glow or a reflection, the colour or the
    gradient it stands on — is never a fault under that passage, though the prompt asked for
    another, unless the owner's words asked for that other — save the app drawn as a small card,
    which is rendered again: a render that dares one its prompt did not name has drawn the
    direction's look, the owner picks it as drawn, and the coded pair, the first screens and the
    build keep it.

    A render that breaks a rule where the owner's words did not ask for it is made once more, its
    prompt put right. No screen is rendered more than twice in one language for a broken rule, one
    whose app came out as a small card included; a render one of the readings below asks for is
    counted apart. One that still
    breaks a rule goes on the sheet with what the built page will show in its place leading its
    caption („Built, it differs: …"), which the directions agent returns beside the render, and
    the option's description in the question says it too, in plain words, so the owner picks
    knowing what the build will not keep: the owner picks the look, not its fault. Where that pair
    is picked, it is put right when the pair is built in code, and what the render shows wrong is
    from then on neither the reference a picture is made from (`--ref`) nor the target a screen is
    checked against, unless the owner's words ask to keep it.
  - **A working screen** is made for each of a direction's two screens whose idea a still leaves out
    (`docs/engine/directions.md` → „A working sketch"), before the readings, by the directions
    agent, from its render (without the picture maker, its HTML sketch): the HTML and CSS „Then the
    pair is built in code" (below) asks for, that idea's motion whole, any footage in it had as „Its
    motion" there says, judged by what its card says it adds and beside no craft-bar piece, and the
    defect check, and none of that passage's other steps. It returns each with what to try there in
    a line. Where the render is made again, it is mended to match. One whose motion still fails is
    replaced as 3a says, or not linked: the render is read and shown, its caption saying that motion
    did not work, and another direction is recommended while one passes. The run uses each before it
    recommends one, each link in the message before the question with its line. They stand in one
    folder, served until the stop ends (`docs/engine/deputy.md` → „A server"): `design-harness
    static-server <the folder> --port <a free port>`, waited for with `curl -sI --retry 20
    --retry-delay 1 --retry-connrefused http://localhost:<port>/<a page>`. A picked direction's is
    where that screen of its coded pair starts, finished as that passage says.
  - **Then each render is read for how much it asks the visitor to read**, before the reading below.
    The directions agent runs `design-harness blind-read --question section --out-dir
    <scratchpad>/reading "a=<a render>" "b=<a render>" …`, one label per render (a working screen's
    two shots in its render's place), the labels' key in `<scratchpad>/reading-key.md`. A screen the
    reader says asks for a lot, or whose first three seconds give it nothing of the screen's point,
    gets a new staging of its picture for the same claim, with fewer words at reading size, and is
    rendered again in the same language, once; the settled copy is never cut for it, and a screen
    that asks for a lot only for its heading and lead is neither rendered again nor below the floor:
    the reader's words go with the return, and so do its answers on what the picture shows of the
    heading and what it looks like, which redraw nothing here, but a thing in an unusual staging the
    reader cannot make sense of: it is rendered again, shown plainly. It is then read again, in the
    next numbered folder, its key numbered with it. One that still asks for a lot is below the floor
    (next).
  - **Then the pairs are read against the calibration gallery** by the reader
    `docs/site/readings.md` → „Judged against the calibration gallery, not counted" gives,
    which the directions agent starts the same way: each direction's hero and feature render
    copied into `<scratchpad>/gallery/candidates/`, the key in
    `<scratchpad>/gallery-candidates.md`, and `design-harness blind-read --question gallery
    --out-dir <scratchpad>/gallery "gallery=<every candidate>,<the gallery's pictures>"`, the
    gallery's pictures as that passage lists them, `references/` (or the snapshot's crops that
    stand for it) included, passed by their paths and never opened.
    - **Below the floor** (3a → „The craft bar sets how much, never what") is a direction either of
      whose renders the reader places too quiet, or calls unfinished (a wireframe, a generated
      template or a dashboard; „nostalgic" and „analogue" name a style, no fault but where the
      owner's words, or the gallery picture the reader names closest, turn it down), or that still
      asks for a lot of reading, the round's quiet one like the others.
    - **It is written again once**, with less to read where that was the fault, with more finish
      where it is called unfinished, else with more colour, depth or finish, or a stronger command
      of its type or space, whichever serves its idea, up to the craft bar's ambition, by its own
      means, its colour as 3a → „Loud colour never tires the eye" says, still a visual world of its
      own beside the other two (3a → „Three sites at a glance"), and never towards the gallery
      picture the reader names closest; and both its screens are rendered again. The renders made
      again are read once more, alone, for reading and against the same gallery, in folders numbered
      on.
    - **A direction still below the floor is replaced, not shown:** the directions agent writes a
      new one from another idea of how this page sells to this audience, still a visual world of
      its own beside the other two, and not the failed one with a part changed; its card and both
      its screens are made, held to the rules above and read as the first three were, and it is
      written again once where a reading asks for it. A round replaces at most two directions, a
      replacement that fails in its turn counted. Past that, a direction below the floor goes on
      the sheet with the reader's words in its caption.
    - **What it does not redraw.** One placed right or too loud, and not called unfinished, goes
      on the sheet as drawn; one too loud that `glare` marks too is opened, and made once more,
      calmer, only where it tires. Where less is asked for (3a → „The craft bar sets how much, never
      what"), or „The craft bar" is empty, a pair placed too quiet is not below the floor.
  - **What holds for both readings.** A reading that fails, or a gallery with nothing in it,
    redraws nothing, and the sheet says so. A new round's pairs are read like the first three. A
    pair redrawn for the owner's change, or two combined, is read too, but neither written again
    nor replaced for it, since the owner asked for it: the readers' words go in its caption. A
    language set by the stop's last answer is not read. The orchestrator takes from the return
    which directions its recommendation must pass over.
  - **Without the picture maker** (`docs/site/graphics.md` → „Without image generation") the pairs
    are HTML sketches, and the sheet says so. The directions agent writes each direction's two
    into `<scratchpad>/sketches/<n>/` as `hero.html` and `feature.html`, with every file they load
    beside them (`<n>` counting on across the stop's rounds; a direction sketched again takes the
    next number), gives them the defect check (below) before the readings, and screenshots both
    from their server. What the check left wrong and the colours it deepened go into the pair's
    caption. None is below the floor for being called unfinished, a sketch standing in for a
    finish it cannot show.
  - **One sheet** (`docs/engine/steps.md` → 4 → „A choice between pictures is made on one sheet"),
    made once the readings are back: the three pairs side by side, a column per direction under its
    name, its one sentence the run's read of it, where it moves (3a, „where it moves") as its card
    says, or why it stays still, and what it does in a wide window. The one marked recommended is
    the run's own read, after the readings, of the one that suits this product's buyers best (3a →
    „How far the three go"), not the directions agent's pick before anything was drawn, its reason
    in that option's description.
  - **Then the pair is built in code**, by the directions agent, resumed with the owner's words. But
    for a working screen, nothing moves before the pick. HTML and CSS in the scratchpad, every file
    it loads linked by a path relative to its page, in the direction's real faces and colours (each
    colour its sketches' check deepened at that deeper step), any picture of the app made from the
    same brief in its form, with data an account of the app could hold in it (the demo account the
    owner named for the captures, where the project has a `ui` surface). **It translates the renders
    and never recomposes them**: the builder holds its screenshots beside them as
    `docs/engine/directions.md` → „The comp check" says, closes what a render dared that the page
    did not where it can, puts right what the directions agent returned as still wrong, and returns
    the rest. The hero's words and its picture hold together (3a → „its composition and spacing"): a
    field that runs under both is calmed where the words need it, or set under one panel that holds
    both. A piece's words pass the copy checks before it is filmed or its picture rendered
    (`docs/site/copy.md` → „The words inside a designed piece are copy").
    - **Its motion** is built here, whole: what its card's „where it moves" names moving and
      answering the visitor. Where the hero opens into the next section, that section's first
      screen stands behind it, its heading, lead and the picture the opening carries. A hero led by
      a painting, an illustration or a photograph of the visitor's world is built in the form its
      card names (`docs/site/pictures.md` → „Depth pictures"). Footage is placed as
      `docs/site/pictures.md` → „Video sections" says, that passage, „App reels" and „Photographs"
      → „A stock photograph" given to the agent for it: the owner's footage, else, for software
      where the footage is its app at work, an app reel recorded and composed there, else a stock
      clip, else a loop generated there, cut with `design-harness footage`, else its still. Every
      motion is filmed and judged as `docs/site/graphics.md` → „Graphics built in the page, and
      their motion" says, a field by the atmosphere its direction names, a seam between two sections
      by what its card says it adds; one that fails is rebuilt once, then dropped, or built plain
      where its section there says so, and named so on the pair's sheet.
    - **The defect check**, before anything is filmed (below).
    - **Its type is measured** at the judging width and at the owner's (the first of
      `surfaces.<s>.viewports.owner`; the judging width alone where that list is empty) as the
      craft bar's was. While the product is not open yet and nothing of it is at hand
      (`docs/site/graphics.md` → „The screen"), each picture of the app is also read blind on its
      own (`design-harness blind-read --question piece`, one call per crop): one the reader calls
      a real app piece, or says holds a stand-in or looks like a placeholder, a template or
      something made by AI, is redrawn once from its brief, and one still so read is marked.
    - **The coded pair's sheet** holds both screens at both widths and at the widest wide viewport,
      and what is still wrong; it is linked in a message and not asked, with each motion named in
      one line (what moves, what starts it and what it tells the visitor) beside a link the owner
      can open where it plays, and the headline's and the body's size at the owner's width beside
      the craft bar's. The run goes on to C without a stop, and the homepage's build carries the
      same files.
  - **The defect check — the coded pair is checked before it is filmed**, and a sketch before it
    is read: the slips that sink a direction for its build and not its idea. Its sizes, colours
    and spacing are not set to the card's: the builder's reading of its render stands. The builder
    starts `design-harness static-server <the pages' folder>` in the background, stopped once the
    folder is done with, and runs `design-harness measure <the folder> --pages <its pages>
    --viewports <the judging viewport> --census --overflow`; the detector in one call,
    `design-harness detect-overlay --base <the server's address> --pages </each page> --viewports
    <the judging viewport> --out <scratchpad>/pair-checks/<n>`, with the `--rules-off` list as
    `docs/engine/steps.md` → 3 → „Assessment B — detector and browser evidence" builds it;
    `design-harness glare` on a shot of each screen taken from that server, never the detector's,
    whose overlay skews it; and `design-harness measure <the folder> --pages <its pages>
    --viewports <the wide viewport> --hold`. It then puts right:
    - each face the census says is not loaded or not served, served from the page's folder or its
      font service;
    - text below the contrast floors (`design-harness contrast` on each text colour the census shows
      against the fill it sits on, or against the picture under it, the header's links and buttons
      too, at the judging and the wide viewports and in the shorter window of each, as
      `docs/site/verification.md` → „Grounds and text, measured" says; the detector's contrast reads
      name the pairs of flat fills), deepened as 3a → „Measured before it is built" says;
    - a page that scrolls sideways, and anything the screen holds that the judging viewport cuts
      off, save the things of a row its card runs past the window's edges;
    - loud colour that fails 3a → „Loud colour never tires the eye": the ground under running text
      taken to a quiet step of its own hue, deeper or paler, or a quiet panel set under it (the one
      element the check adds), and a loud fill that tires, where its render did not, brought back to
      what rested the eye there. A loud ground the owner's words or `PRODUCT.md` pin stays, its
      running text set on a quiet panel;
    - a screen that takes a wide window another way than its card says, or carries a mark of
      `--hold`'s the card does not mean (`docs/site/verification.md` → „Wide windows"), mended by
      the card's own way, the judging viewport's screen left as it was;
    - each detector finding that is a reading the page fails (contrast, size, overflow). A finding
      that faults only a treatment the card names being there, and no reading, is the direction's
      look and stays; one on a treatment the card neither names nor its render shows, or on an
      item the project bans, is taken off the page (`docs/site/core.md` → 3 → „The „Refuse" list
      on this site").

    The check moves no element to another place in the layout at the judging viewport. It is run
    once more after the fixes, where it made any, its output into the next folder; each fix and
    what is still wrong are named in the return, and nothing is fixed a third time.
  - **A round turned down.** The owner's words go into the next round's brief, and a picture they
    name or supply — the sheet they turned down, where their words judge it — into the calibration
    gallery before the directions are written, filed by the capture agent: under the verdict
    folder that names the reaction (`defaults.calibration.verdictFolders`: `too-quiet/` for dull
    or flat, `too-loud/` for loud or busy, else a folder named as `docs/engine/steps.md` → 8 →
    „Where each learning goes" names one), each region the words are about cut with
    `design-harness crop <sheet> <out> --rect x,y,w,h`, with a row in the gallery's `README.md`
    giving their words.

- **The homepage is planned whole before its sections are drawn.** Once the look is picked and the
  taken argument's round is done, the directions agent writes three plans of the whole page into
  `<scratchpad>/page-plan.md`. Each has a row per section, in the argument's order: its ground, what
  carries it, what is seen in that before a word is read, how large it stands, how it gives way to
  the next section (`docs/site/graphics.md` → „Where two sections meet"), and what of it moves or
  answers the visitor, with what that adds, or why, for this product, it stands still. All three
  keep the look (its type, palette, material and components) and the pair's two screens as picked;
  they differ in how it is staged and, where that is open, in what the page stands on.
  - **The page brings something new on its way down.** A visitor who scrolls past without reading
    sees where one thing ends and the next begins, and meets something new: in how a thing is shown,
    its size, the type, the space or the ground. Neighbours are staged differently: the
    same arrangement mirrored, or with another picture in it, is not new, save in a run of like
    things shown alike on purpose.
  - **One ground from the hero to the close and a ground that turns are equal choices.** Whatever
    the look's card says, at least one plan takes each, save where the owner's words, `PRODUCT.md`
    or a pair on two grounds settle it. Each plan says in a line why its choice suits this visitor;
    a reason any product could give is none. A ground turns where the page's subject does (as from
    the problem to what ends it), never by turns for its own sake: between light and dark, or to
    another tone of the palette (3a → „Loud colour never tires the eye"). A plan on one ground
    names what here carries it: its type, scale, pictures or space.
  - **What the visitor can do** is looked for in every section whose material, examples counted,
    holds more than a still shows; a part named here passes the removal test.
  - **It still suits who buys.** Each plan is held against `PRODUCT.md` → Users and Positioning: a
    page off its tone, or that seems to sell another thing, is no plan.
  - **The one taken** carries the argument best to a visitor who only scrolls, never the plainest
    for being safest nor the boldest for being bold. The return names it, and in a line each what
    the other two did. The build's closing phase sets the page's thumbnail beside its plan: a turn,
    a seam or a part the plan names and the page lacks is put in, and a turn it does not name taken
    out, before the page is read.
- **The homepage's comps.** The coded pair stands as the comps of the hero and the feature section
  and is read with the others; where another argument was picked, each is comped anew in its words,
  the coded screen as `--ref`. What a render shows wrong („Built, it differs", above) is no target.
  The same agent comps every other section from the plan (`docs/site/page.md` → 3 → „C"). At step 5
  the first phase takes the coded pair's CSS into the site's stylesheet and its two screens into
  their sections. Whatever is changed later on those two sections keeps the render's scale, staging
  and strongest move, unless the staging itself is what fails, and moves only what its reader's or
  check's words name.

## 3a — A design language per direction

Each of a round's three directions (3 → „B. The language") is a complete design language of its own,
and none is another direction with one part swapped. The directions differ where a design is decided
— in composition and in what leads the page: two whose hero, or whose feature section, shares a
layout and a lead and differs in face and colour are one direction, and the second is rewritten
before anything is rendered. No lead, layout, colour, effect or motion is ruled out for its kind,
one nothing here names included: what this procedure says of one is how it is made well and what it
must add.

**How far the three go is the product's to say.** `PRODUCT.md` → Positioning says how close a look
stays to what this product's buyers know, and in what tone (missing, it is judged as
`docs/site/setup.md` → S1 → topic 6 says, and reported). Unless the owner's words ask otherwise,
`close`: two of the three stand on arrangements those buyers know from well-made sites, and one goes
further; `own`: two go their own way, and one stays close. A known arrangement is never a fault: its
words, pictures, type and colours make it this product's. All three keep the tone, and in each a
visitor finds the offer, the menu and the button at sight, reads without waiting, and keeps the
scroll their own.

**One of the three is led by what happens in it, or by what the visitor does there**, so that the
owner has one to try; the run need not recommend it. Each one's lead is found as
`docs/site/graphics.md` → „How a form is chosen" says. A design that would tell as much standing
still, with some motion laid on it, is not that one: at rest its hero says what the page is about,
and what then happens tells what no still of it could. Its hero has a working screen (3 → „A working
screen"). Where that still fails, or the readings replace the direction, another led so takes its
place, once. The rule falls away where the owner's words or `PRODUCT.md` rule motion out. The other
two move or stand still as their ideas ask.

**Three sites at a glance.** The three also differ in the visual world a visitor sees before reading
a word: the ground (light or dark, warm or cool), the palette and its temperature, the type's voice,
and what the colour comes from (a flat fill, a gradient or light, a field drawn in code, a
photograph, a rendered object). Two that share the ground's tone and the palette's temperature are
one visual world however their layouts, faces or colour sources differ, and the second is rewritten
before anything is rendered; the type's voice and what the colour comes from tell the three apart further. At most two of the three are clean and flat: at least one
carries a texture of its own (its card's „its texture", below), chosen for its idea, save where the
owner's words or `PRODUCT.md` → „What binds every design direction" rule textures out, or where
neither generator's key is set: a texture then stands only in a field drawn in code
(`docs/site/graphics.md` → „Without image generation"), no direction is written to lead with one for
this rule, and a direction without one is drawn clean and flat. No ground is a default: a warm
off-white or cream ground under dark type, the one a writer and an image model reach for unasked, is
at most one direction's, chosen for its idea, save where the owner's words or `PRODUCT.md` → „What
binds every design direction" pin a ground or a colour, which every direction then carries; an
action colour Brand Commitments names is each direction's default, which one may depart from as „its
palette" says (below), and pins nothing here. The rewrite above then looks only at what they leave
open: a pinned ground fixes its tone, and a pinned colour fixes the palette's temperature only where
the pin names one. Where one of the two is left open, two directions at most share it, and those two
differ in the type's voice and what the colour comes from; where neither is left open, all three
differ in those two. The starter page's tokens set no direction's ground or palette either, and the
colours of the thing a picture shows (a white page, a paper invoice) are the thing's own, never the
page's ground or palette.

**The craft bar is the measure of a direction, never its source.** `PRODUCT.md` → „The craft bar"
says how finished and how committed a direction must be; what it looks like is its own. No direction
is modelled on a craft-bar site, and none takes one site's look with its content swapped: its
palette, its faces, its lead and the move it is known by together. A direction may share any one of
these with a site. So while the directions are written and rendered, until the language is set at
the sheet (a direction picked as it stands, or the stop's last answer, once drawn), the directions
agent sees no picture of the craft bar's sites: it may read which sites they are and the owner's
reasons for them in `PRODUCT.md`, the craft bar's ambition (`docs/site/readings.md` → „The craft
bar's ambition"), which names no site, colour or face, but never their captures, their crops or the
gallery's `references/`. Once the language is set, the coded pair and C read the craft bar as their
own passages say. Each direction is as committed as those sites are — one visual world carried
through its two screens, more than an accent on a neutral template — and what makes it a language is
that its parts are visually compatible and read as one polished site. Type and palette follow from
each direction's own idea of how this page sells to this audience, drawn from the product, what it
makes and who it is for; two directions may share a face, one hue or what their colour comes from,
never the ground's tone and the palette's temperature together („Three sites at a glance").

**The craft bar sets how much, never what.** The craft bar's ambition counts how strong its sites'
colour is, how much depth they carry and how finished their pictures are, and a direction carries as
much as the sites do, read as a whole: that is the floor its card is written to. Colour and depth
are weighed together: a flat design whose colour, type or space commands the screen is not under it
for having no depth, nor a deep one for little colour; finish is never traded for either. Type or
space commands where it is what a visitor would remember of the screen, shaped by this direction's
own idea, which the card says: size alone, or room left empty, that any product's page could have,
is no command. The kinds the ambition counts (a gradient, rendered light, a photograph, a live
picture of the product) measure that amount and nothing else: a direction reaches it by the means
its own idea chooses, and is never written to take a kind, a lead or an arrangement because the
sites use it. One direction of the three at most stands at the bar's quiet end, less colour, where
its own idea is a quiet one; it is never quieter than the bar's quietest site, and its card says
that it is the quiet one. Colour that stands in a direction's pictures is its colour: a white page
with black type round large pictures full of colour is as strong as they are, and not the quiet one
for its plain ground. Quiet is an amount of colour, never of finish: the gallery reading holds it to
the same floor as the other two (3 → „Then the pairs are read against the calibration gallery").
Where a second direction would stand there, it is rewritten before anything is rendered, save in the
two cases below. Each card says in one line how its colour, its depth, its pictures, or its type and
space, reach that amount. Where the owner's words („too loud", „busy") or a `calm` tone ask for
less, the floor is the bar's quietest site, or its finish alone where that is bold: any direction
may stand at the quiet end, and none is the round's quiet one. With „The craft bar" empty there is
no ambition: the floor is the one visual world above, and none is the quiet one. No direction is
read as quiet for standing still.

**Loud colour never tires the eye.** Loud colour is strong colour that glows, a vivid blue, an
orange or a lime at full strength (OKLCH chroma 0.13 or more at lightness 0.40 or more), and never a
deep dark of a hue nor a pale or muted tint. It may be an accent, a band or the whole screen. It
fails where it tires: the eye finds no rest and a visitor wants to look away, as from one flat vivid
colour, edge to edge, under small type. What rests the eye on a screen full of it is the direction's
to find: light and dark within it, depth, a picture, large type, a calm part. Running text — more
than two lines: a lead, a list, a card's body — sits on a quiet ground, a tinted neutral, a deep
dark, or a pale or muted tone of any hue; a loud one carries a headline, a short label or a button,
and `design-harness contrast` marks it `running text ✗`. `design-harness glare` measures a screen's
share, pictures counted. Its `look again` (over half) is no fault: the screen is opened at full
size, and the return says what rests the eye there, or it is calmed. A loud ground the owner's words
or `PRODUCT.md` → „What binds every design direction" pin is carried as pinned, its running text set
on a quiet panel.

A direction is written one sentence per part, and the parts hold together as one system:

- **its type** — the faces and their roles, the scale from the headline down, with the craft bar's
  ambition's measured sizes as reference where there are any, and how headings, leads and labels
  differ;
- **its palette** — the colours the direction chooses, each with its job named on the card; where
  `PRODUCT.md` → Brand Commitments names an action colour the owner has fixed for the product, it
  is the default, and a direction that departs from it says so;
- **its grounds** — what the page stands on and how its sections are told apart; every ground clears
  1.3 : 1 against its parent (`PRODUCT.md`'s perception checks); how one section gives way to the
  next, and why (`docs/site/graphics.md` → „Where two sections meet"); where a ground is loud, what
  rests the eye on it, and which quiet ground carries the running text („Loud colour never tires the
  eye");
- **its texture** — the surface its pictures and grounds carry, seen close up: clean and flat, a
  film grain or noise over a gradient or a photograph, soft focus, paper, gloss or glass, or
  another its idea asks for; chosen, like every part, for the direction's own idea of this
  audience, and carried by every atmosphere and photograph it generates and by the grounds its
  card names, so the page reads as one material. A named texture ships as a picture
  (`docs/engine/directions.md` → „Drawing a direction" → „Code or picture"), never as a filter
  laid over the built page; drawn in code, it lives in a field (its dots or dither,
  `docs/site/graphics.md` → „A field drawn in code") and in a seam between two sections, and any
  other ground the card names carries it as a picture. It
  is the texture of the direction's atmosphere and of its photographs' style, and a piece's own
  surface and motion's filters are no part of it: a picture of the product, or of what the product
  makes, keeps its words and states sharp („A direction's pictures are understood at once"), so a
  grain may lie over a generated one, never over a capture, and a soft focus over none (what a
  motion does to a piece on its way is the motion's: `docs/site/graphics.md` → „Motion of any other
  kind"). It lives in the pictures, so it earns nothing on the „Refuse" list: a blur or a glass on
  the built page is a component's, named on the card with its own why (`docs/site/core.md` → 3 →
  „The „Refuse" list on this site");
- **its composition and spacing** — the grid, the measure, the space between and inside sections,
  and where a large element breaks the column. The hero's layout is the direction's own choice — a
  centred stack, the words beside the picture, or another — read as `PRODUCT.md`'s perception checks
  say. **What a wide window does to it is chosen as well:** a monitor may be three times as wide as
  the judging viewport, its window short. The page may stay its size in the middle, on more ground;
  grow, its space and pictures first, its headline less, the text that is read hardly; spread to an
  inset from the window's edges, its parts wider or further apart; or take another way, one section
  unlike the next. A wider window gives a section room, never more to read, and no page looks like a
  small one zoomed in. None is the usual one: the card thinks two unlike ways through on its two
  screens at 3840 px and names the one taken, up to which width, and what this content gains by it
  over the other; a gain any page could name is none. Either way a screen stays one composition
  there (`docs/site/verification.md` → „Wide windows"). The hero is one composed whole, its words
  and its picture on one ground, or on several whose meeting is itself designed (a light and a dark
  half, one running into the other), never on a scrim or a panel under the words alone that fades
  out before a picture set beside them and leaves field showing between;
- **what it leads with** — the product, a photograph, footage (a muted loop that may fill the
  window; of what, and from where: `docs/site/pictures.md` → „Video sections", „App reels"), an
  illustration, a gradient or atmosphere under the type, a field the page draws in code under the
  type (a gradient set in characters, dots or a dither, or light from a shader, that drifts), or
  type alone — and how that returns down the page; where seeing the app is the proof, how the app is
  shown. A field's material (characters, dots, light) suits a direction whose visitors would take
  its world as their own (`PRODUCT.md` → Users). A field of characters is a picture made of glyphs,
  never the type's voice nor gradient text; where its glyphs are monospace, the why its card gives
  earns it on the „Refuse" list's monospace item (`docs/site/core.md` → 3 → „The „Refuse" list on
  this site"). A painting, an illustration or a photograph of the visitor's world that leads the
  hero takes a form chosen for it (`docs/site/pictures.md` → „Depth pictures");
- **its header** — the one frame every page shares, arranged from the direction's own idea of the
  page: what the bar is (its surface on the canvas and how it meets the hero, each link and button
  read on whatever the hero brings under it), which doors it holds and where, the main door among
  them, the way into the product (`PRODUCT.md` → Positioning), and how it changes once the page
  scrolls;
- **its components** — the few panels, cards, buttons, labels and lists every section is built
  from;
- **where it moves, and what answers the visitor** — what moves as the page loads, what as a section
  comes into view, what as the page scrolls, and what answers the pointer, a press or a drag, each
  with what it adds. Any form is open, and made as `docs/site/graphics.md` → „Graphics built in the
  page, and their motion" says. **Moving and standing still are both chosen**, neither by default:
  for each of its two screens the card says what of this product a visitor would get from movement
  or use that a still cannot give, and why the screen then moves or stands still. A reason that
  would suit any product („calm", „clear") is none. A part is named only where it adds to the story
  the page or its section tells (the product at work, a result arriving, what changed, a hero
  field's marks opening onto what the product makes of them), to the use of the page, or to the
  screen's composition (a seam that carries the hero's material down the page); the mood it sets is
  no reason on its own, nor that the craft bar's sites move. A field's slow drift and a depth
  picture's loop, pointer's answer and slight shift as it scrolls away are their lead's own life and
  come with it, its reason the card's for the lead. **Each belongs to the scene:** it moves or opens
  what the screen holds, or joins to it what makes the two tell, or compose, what neither does
  alone, never a thing put there only to have something move. **The removal test:** each part is
  weighed against the page without it; where the page would tell the same, read as easily and hold
  together as well, the part is left out. A part named here that answers the visitor is built with
  the direction, not later as an interactive element. But for the one led by movement, no direction
  that gives its reason is rewritten to move. Proved in code (3 → „B. The language"); a direction
  that leads with footage is drawn as its poster frame on the pairs, and the coded pair plays it.

**A direction's pictures are understood at once.** Where one shows the product, or what the product
makes, a stranger sees in a few seconds what the thing is and what it has to do with this product.
That is the test, not how ordinary the setting is: it may stand as its user sees it, in a place or a
material it never has, or beside something that stands for an idea. An unusual staging tells
something of the product that the plain thing does not, which the card says. It fails where the
staging is seen before the product, or a visitor has to work out what the thing is or why it is
there. It is drawn finished, as the craft bar's ambition says its sites' pictures are: a page, a
report or a screen the product makes is a designed one, with its colours, its type and its pictures,
never grey boxes, a wireframe or a blur standing in for it. The rest stays the direction's own: how
large the thing is, its crop, a tilt, an overlap, a shadow, a glow or a reflection, the colour or
the gradient it stands on. A thing that is physical may lie where such a thing lies, and a
photograph or an illustration of the visitor's own world is as open a lead as any.

**The design never waits for material.** A direction leads with whatever serves it best, whether or
not the owner has it at hand: something real that may be shown goes to the image model as a
reference, and an example is described in the prompt as the finished thing it is
(`docs/site/graphics.md` → „Every picture of the app starts as a brief" → „What is real in it").

Beside those two rules, which hold though `PRODUCT.md` leaves the rest of the look to the
direction, what every direction keeps is listed once, in `PRODUCT.md` → „What binds every design
direction": the audience truths, the owner's standing rules, the honesty rules and the perception
checks. Each direction's card carries that list whole, copied from the file, never retyped from
memory or from this one; its item on the identity's fixed core binds nothing here, since the site
has none yet, and the card says so. A prompt written from the card carries the two rules above,
less what the owner's words ask for against them (the card says so), and those of the list's a
picture can break, in their own words — the product's mark aside, since a comp's logo is a
placeholder. Within those, a direction is judged only by how well its page sells to the audience
(`PRODUCT.md` → Users) — a gradient, a large visualization or purposeful motion is modern design,
and an art piece fails that test, not a rule.

- **Measured before it is built:** every text-on-ground pair of the picked direction with
  `design-harness contrast '#fg' '#bg' …`. A ground under 1.3 : 1 against what it sits on is
  darkened or given an edge, and a colour that carries small text only below 4.5 : 1 gets a deeper
  step for it, and a ground `contrast` marks `running text ✗` carries no running text („Loud
  colour never tires the eye").
- **Recorded when the homepage is built:** the build writes the look into `IDENTITY.md` as the
  site's: the faces, the canvas and the action colour as its fixed core, the rest of the palette
  with each colour's job and measured ratios, the shape and depth, the grounds, the texture, the
  motion, the stagings and the picture style as examples of what stays open („Fixed and open"),
  under one line saying that the owner picked it at `/design-harness:create-site`, `<today>`, with
  any words they typed with the pick; and the pages that carry it in „Built so far". The generated
  pictures' style, where the look carries any, goes into the image styles
  (`surfaces.<s>.records.imageStyles`; `docs/site/pictures.md` → „Styles"), and the
  built page into the calibration gallery's `approved/` folder, a row in its
  `README.md`, committed as `docs/site/core.md` → 7 → „What the run files after the build's
  commit" says.
