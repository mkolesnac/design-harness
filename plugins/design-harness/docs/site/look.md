# The site procedure — the look

Read by a creation's `homepage` job after `docs/engine/steps.md`, `docs/site/core.md`,
`docs/site/structure.md` and `docs/site/page.md`. It holds how the new site's look is found: three
homepages, each of an idea of its own (`docs/site/page.md` → 3) in a design language of its own,
built in the site's code, of which the owner picks one. What a page is and how it is written, its
build after the pick and its report are `docs/site/page.md`'s. It joins the steps of those files
under the same numbers.

## Where a site run stops

- **The homepage** (3 → „B. Three homepages, built"): „Which homepage should your site have?", one
  question for the page and its look together. One option per homepage, by its name, the one that
  would make this product's visitors want it most first and marked „(Recommended)". The question's
  text says that each is best chosen at its link in the message, that the one picked is checked and
  finished afterwards, that the examples in it are made up and can be replaced, and each capability
  that is not published yet (`docs/site/page.md` → 3 → „Nothing is left out without asking"). Picking
  one as it stands ends this stop, and its look is the site's from then on.

  Under „Other" the owner combines two, names what to change, or turns all three down. A page picked
  with a change, or two combined, is changed by its builder, in the page itself, and shown again
  with the question, at a quieter and a richer step where their words are about strength („too
  much", „more life"); what they correct or strike goes as `docs/site/page.md` → 3 → „What the
  owner's words change" says. All three turned down bring a new round of three, their reason in the
  brief. The stop is asked at most three times in all: a third „Other" answer is built as the owner
  words it and taken, and nothing further is asked about it.

## 3 — Diagnose

- **B. Three homepages, built.** The owner chooses between three whole homepages, each of an idea of
  its own in a complete language of its own (3a), standing in the site's own code, to be scrolled and
  used. No text is settled before them, no screen of them is drawn and approved first, and no reader
  is started on them before the pick.
  - **The directions agent** starts once the site's structure is taken and the craft bar's ambition
    is written (where the craft bar has sites). It finds the ideas and takes three
    (`docs/site/page.md` → 3), then gives each a direction in `<scratchpad>/directions.md`, a few
    lines and no more: the page's name; its idea; what it must leave this visitor believing; the
    visual world it stands in, in a sentence (3a → „Three sites at a glance"); and what happens in
    it or what the visitor does there, or why nothing does. It writes no line of the page. One at
    least, the one led by movement or use (3a → „One of the three"), starts straight in code, since
    a still undersells it; each of the others gets a picture first. Once the pictures are there it
    adds each page's **outline**: a line for each part, saying what the part is for and how what is
    in it stands. A picture-led page's is read off its picture; the other's is the agent's own, from
    its idea and from how the pages it looked at work. The three outlines are set side by side and
    held to *unlike the others* and to „Each part does a job of its own" (`docs/site/page.md` → 3);
    one that fails is laid out again, a picture-led one from another picture of the same prompt.
  - **Its brief holds what is settled, and no taste of the run's own.** It names what to read: this
    file's 3 → „B" and 3a, `docs/site/page.md` → 3 to its „C", the site's records, the calibration
    gallery less its `references/` (`docs/site/readings.md` → „Judged against the calibration
    gallery, not counted"), and the craft bar's ambition, never the craft bar's captures or crops.
    It gives what `docs/site/page.md` → 3 → „The page is thought of whole, before any part of it" has
    it given, the owner's words about the look and the site, and each fact another passage has it
    told. What stays out is the run's own view of how the pages should come out: no look to avoid, no
    idea, scene or comparison, and no reason the site has to stand out, such as that it must not
    look ordinary, generated or like others of its kind. The builders' briefs (below) are held to the
    same.
  - **One picture of the whole homepage, loosely briefed.** The directions agent makes them at the
    same time with `design-harness generate-image --size 1024x1536 --quality high`, into the
    scratchpad. The prompt says what the product is (the product facts → „In one paragraph"), who
    comes, the page's idea, what it must leave them believing and the visual world, and that it is
    one whole website homepage from top to bottom, edge to edge, and finished. How the page is laid
    out, what stands where and how things are shown is left to the image model, which may find what
    Claude would not have written. So the prompt gives no layout, no sections and no lines to
    letter; it rules out only what the owner's words, the site's records or this procedure rule out;
    and neither a gallery picture nor a third-party capture goes in or is described. It is opened,
    and made again once only where it is broken, shows something other than a website, or has lost
    the page's idea, or where its outline fails (above).
  - **Three builders, started in one message**, one for each homepage. Each is given its direction,
    its picture where it has one, the product facts, `PRODUCT.md`, the persona cards, the
    navigation's items, `docs/site/page.md` → 3 to its „C", 3a below, `docs/site/graphics.md`, what of
    `docs/site/pictures.md` its pictures need, the craft bar's ambition, the site's mechanics
    („Design-run instructions") and, where the project has a `ui` surface, how to capture the app
    (`docs/site/app-pictures.md`); and is told nothing of the other two but their visual worlds.
    - **It starts from the picture and may go beyond it.** The picture gives the composition and the
      strongest move. Its letters are no guide to size, since a whole page drawn on one small sheet
      has a poster's. It is no target, nobody compares the page with it, and its lettering means
      nothing. Where the idea is better told by real width, by movement or by use, the builder tells
      it so; it never makes the page plainer because the code would be longer.
    - **It writes the page as it builds it**, words and what is seen together (`docs/site/page.md` →
      3 → „Then the page is written from top to bottom"). Before it builds, it writes down the
      page's parts and holds them to the tests of „Each one taken passes four tests" there, but for
      *unlike the others*, to which the outlines were held. The navigation's items and the facts are
      given so that nothing on the page contradicts them, never as its sections.
    - **It lays the page out before it dresses it**, plain, by its outline: what stands together
      there stays together, and what a visitor could not follow is put in order (`docs/site/page.md`
      → 3 → „Each one taken passes four tests"). The look goes onto that layout and undoes none of
      it.
    - **It builds it whole, in the site's own code**, from the header to the footer: a page of its
      own at `/<name>` under `surfaces.<s>.pagesDir`, its components, its styles and its pictures in
      folders of that name, and no file that is shared or another builder's changed. The faces and
      colours are real, every section is finished, the pictures on the page are made
      (`docs/site/graphics.md` → „What is real in it"), all of them in one message, their words held
      by the builder to the product facts and to words any visitor knows, since the copy checks wait
      for the pick, and what moves or answers the visitor does. It holds at the judging, the phone
      and the wide viewports. A link to a page not built yet stands.
    - **It looks at its page once and mends it once**: window by window at the judging viewport, at
      the first of the wide ones and on the phone, each window's answer to *easy to follow* written
      in a line, each picture and each thing that moves or is used tried, and what the defect check
      (below) names put right. Nothing is polished beyond that: the one round of checks comes after
      the pick.
    - **It writes the look down** before it looks at its page, and brings it in line after, in
      `<scratchpad>/look-<name>.md`, the page's **card**: 3a's parts, a sentence or two each, as
      built, with the values used (faces, sizes, colours with their jobs, spacing), what happens in
      a wide window, where it moves; then the page's idea and, for each section, what is seen there;
      and two runners-up of its headline.
  - **The run looks at the three pages before the owner does**, captured window by window at the
    judging viewport and at the first of the wide ones, and opens each in the browser, where it also
    scrolls with the pointer resting on the page. For each window it writes what a stranger would
    say they are looking at, where they would look first, what is cut off there or lies over
    something else, and what could go unmissed. It captures the three whole once more in grey, with
    `design-harness mock-shots --css
    '*{color:#777!important;background:#fff!important;box-shadow:none!important;text-shadow:none!important}img,video,canvas,svg{filter:brightness(0)
    opacity(.35)!important}'`, sets them side by side, and says of each how its first screen is
    arranged and how it goes on from part to part. It writes the other tests' answers for each page
    as built into `page-ideas.md` (`docs/site/page.md` → 3), section by section: its heading, whose
    example it shows, and what a stranger who sees it with its words covered would say is sold
    there. A page goes back to its builder once, with what is wrong in plain words, where a window
    needs explaining or holds what fails *easy to follow*, or the answers fail another test, and the
    builder then changes what the sections are and show, not their headings; where the grey captures
    show two laid out alike, or one page's neighbours built alike, save in a run `docs/site/page.md`
    → 3 → „Each part does a job of its own" allows; where a line is untrue (`docs/site/page.md` → 3
    → „True, and not hedged"); or where something is broken or unfinished. What is still wrong after
    that is named in its option's description. The three pages are then committed together.
  - **One sheet** (`docs/engine/steps.md` → 4 → „A choice between pictures is made on one sheet"): a
    column per homepage under its name, its first screen and then the whole page, its idea in one
    sentence, what moves or can be used there, or why nothing does. The message before the question
    links the sheet and each page at its address on the site's server, with what to try there in a
    line: the owner chooses by the pages, and the sheet is for finding them again. The one marked
    recommended is the run's own read of the one that would make this product's visitors want it most.
  - **What the pick hands on:** the picked homepage as a committed page of the site's own code, whole,
    with its final text and its pictures; its card, `look-<name>.md`; and the names of the other two,
    whose pages and folders leave the site with the first commit after the pick.
  - **Without the picture maker** (`docs/site/graphics.md` → „Without image generation") all three
    start straight in code, and the message says so.
  - **Then the look is built straight in the site**, never first on a page of its own. The picked
    pair's renders stand as the comps of their two sections; the homepage's build makes both in its
    first phase (`docs/site/page.md` → 5). The run goes on to the homepage's plan (below) without a
    stop and without a message of its own.
  - **A screen built from its render**, a working screen before the pick or a section in the site
    after it, has the direction's real faces and colours (each colour its sketches' check deepened
    at that deeper step), and any picture of the app made from the same brief in its form, with data
    an account of the app could hold in it (the demo account the owner named for the captures, where
    the project has a `ui` surface). **It translates the render and never recomposes it**: the
    builder holds its screenshots beside it as `docs/engine/directions.md` → „The comp check" says,
    closes what the render dared that the page did not, and puts right what the directions agent
    returned as still wrong in it. The hero's words and its picture hold together (3a → „its
    composition and spacing"): a field that runs under both is calmed where the words need it, or
    set under one panel that holds both. A piece's words pass the copy checks before its picture is
    rendered (`docs/site/copy.md` → „The words inside a designed piece are copy").

    **Its motion** is built with it, whole: what its card's „where it moves" names moving and
    answering the visitor, made and checked as `docs/site/graphics.md` → „Graphics built in the
    page, and their motion" says. A hero led by a painting, an illustration or a photograph of the
    visitor's world is built in the form its card names (`docs/site/pictures.md` → „Depth
    pictures"). Footage is placed as `docs/site/pictures.md` → „Video sections" says, that passage,
    „App reels" and „Photographs" → „A stock photograph" given to the agent for it: the owner's
    footage, else, for software where the footage is its app at work, an app reel recorded and
    composed there, else a stock clip, else a loop generated there, cut with `design-harness
    footage`, else its still.
  - **The defect check**, of each homepage before the owner sees it: the slips that sink a direction
    for its build and not its idea. Its sizes, colours and spacing are not set to the card's: the
    builder's reading of its render stands. The builder runs, on the site's server, `design-harness
    measure --base <its address> --pages </the page> --viewports <the judging viewport> --census
    --overflow`; the detector in one call, `design-harness detect-overlay --base <the server's
    address> --pages </each page> --viewports <the judging viewport> --out
    <scratchpad>/screen-checks/<n>`, with the `--rules-off` list as `docs/engine/steps.md` → 3 →
    „Assessment B — detector and browser evidence" builds it; `design-harness glare` on a shot of
    each screen taken from that server, never the detector's, whose overlay skews it; and
    `design-harness measure --base <its address> --pages </the page> --viewports <the judging
    viewport> --hold`. It then puts right:
    - each face the census says is not loaded or not served, served from the page's folder or its
      font service;
    - text below the contrast floors (`design-harness contrast` on each text colour the census shows
      against the fill it sits on, or against the picture under it, the header's links and buttons
      too, at the judging and the wide viewports and in the shorter window of each, as
      `docs/site/verification.md` → „Grounds and text, measured" says; the detector's contrast reads
      name the pairs of flat fills), deepened as 3a → „Measured before it is built" says;
    - a page that scrolls sideways, and anything cut at the window's side, or covered, that its look
      does not crop or cover on purpose;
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

- **The homepage is planned whole before its sections are drawn.** Once the owner has picked and the
  page's last reading is done, the directions agent writes three plans of the whole page into
  `<scratchpad>/page-plan.md`. Each has a row per section, in the page's order: its ground, what
  carries it, as the page's file says, what is seen in that before a word is read, how large it stands, how it gives way to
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
  - **The one taken** carries the page's idea best to a visitor who only scrolls, never the plainest
    for being safest nor the boldest for being bold. The return names it, and in a line each what
    the other two did. The build's closing phase sets the page's thumbnail beside its plan: a turn,
    a seam or a part the plan names and the page lacks is put in, and a turn it does not name taken
    out, before the page is read.
- **The homepage's comps.** The picked renders stand as the comps of the hero and the feature
  section, read before the pick and not again; where another argument was picked, each is comped
  anew in its words, its render as `--ref`, and read with the others. What a render shows wrong
  („Built, it differs", above) is no target. The same agent comps every other section from the plan
  (`docs/site/page.md` → 3 → „C"). Whatever is changed later on those two sections keeps the
  render's scale, staging and strongest move, unless the staging itself is what fails, and moves
  only what its reader's or check's words name.

## 3a — A design language per direction

Each of a round's three directions (3 → „B. Three homepages, built") is a complete design language of its own,
and none is another direction with one part swapped. The directions differ where a design is decided
— in what the page is made of (`docs/site/page.md` → 3), in composition and in what leads it: two
whose hero, or whose body, shares a layout and a lead and differs in face and colour are one
direction, and the second is thought again before anything is drawn or built. No lead, layout, colour, effect or motion is ruled out for its kind,
one nothing here names included: what this procedure says of one is how it is made well and what it
must add.

**How far the three go is the product's to say.** `PRODUCT.md` → Positioning says how close a look
stays to what this product's buyers know, and in what tone (missing, it is judged as
`docs/site/setup.md` → S1 → topic 6 says, and reported). Unless the owner's words ask otherwise,
`close`: two of the three stand on arrangements those buyers know from well-made sites, and one goes
further; `own`: two go their own way, and one stays close. A known arrangement is never a fault: its
words, pictures, type and colours make it this product's. However far a look goes, the page is as
easy to use as the plainest one: all three keep the tone, and in each a visitor finds the offer, the
menu and the button at sight, reads without waiting, keeps the scroll their own, and is never asked
to work out the layout (`docs/site/page.md` → 3 → „Each one taken passes four tests").

**One of the three is led by what happens in it, or by what the visitor does there**, so that the
owner has one to try; the run need not recommend it. Each one's lead is found as
`docs/site/graphics.md` → „How a form is chosen" says. A design that would tell as much standing
still, with some motion laid on it, is not that one: at rest its hero says what the page is about,
and what then happens tells what no still of it could. It starts
straight in code (3 → „B. Three homepages, built"). The rule falls away where the owner's words or `PRODUCT.md` rule motion out. The other
two move or stand still as their ideas ask.

**Three sites at a glance.** The three also differ in the visual world a visitor sees before reading
a word: the ground (light or dark, warm or cool), the palette and its temperature, the type's voice,
and what the colour comes from (a flat fill, a gradient or light, a field drawn in code, a
photograph, a rendered object). Two that share the ground's tone and the palette's temperature are
one visual world however their layouts, faces or colour sources differ, and the second is rewritten
before anything is drawn. At most two of the three are clean and flat: at least one carries a
texture of its own in its pictures, grounds, light or a field (its card's „its texture", below),
chosen for its idea, save where the owner's words or `PRODUCT.md` → „What binds every design
direction" rule textures out, or where neither generator's key is set: a texture then stands only in
a field drawn in code (`docs/site/graphics.md` → „Without image generation"), no direction is
written to lead with one for this rule, and a direction without one is drawn clean and flat. No
ground is a default: a warm off-white or cream ground under dark type, the one a writer and an image
model reach for unasked, is at most one direction's, chosen for its idea, save where the owner's
words or `PRODUCT.md` → „What binds every design direction" pin a ground or a colour, which every
direction then carries; an action colour Brand Commitments names is each direction's default, which
one may depart from as „its palette" says (below), and pins nothing here. The rewrite above then
looks only at what they leave open, and two directions at most share that; those alike in ground and
palette differ in the type's voice and what the colour comes from. The starter page's tokens set no
direction's ground or palette either, and the colours of the thing a picture shows are the thing's
own, never the page's.

**The craft bar is the measure of a direction, never its source.** `PRODUCT.md` → „The craft bar"
says how finished and how committed a direction must be; what it looks like is its own. No direction
is modelled on a craft-bar site, and none takes one site's look with its content swapped: its
palette, its faces, its lead and the move it is known by together. A direction may share any one of
these with a site. So while the directions are written and the homepages built, until the owner has
picked (a direction picked as it stands, or the stop's last answer, once drawn), the directions
agent sees no picture of the craft bar's sites: it may read which sites they are and the owner's
reasons for them in `PRODUCT.md`, the craft bar's ambition (`docs/site/readings.md` → „The craft
bar's ambition"), which names no site, colour or face, but never their captures, their crops or the
gallery's `references/`. Once the language is set, C reads the craft bar as their own passages say.
Each direction is as committed as those sites are — one visual world carried through its two
screens, more than an accent on a neutral template — and its parts read as one polished site. Type
and palette follow from each direction's own idea of how this page sells to this audience, drawn
from the product, what it makes and who it is for.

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
for its plain ground. Quiet is an amount of colour, never of finish. Where a second direction would
stand there, it is rewritten before anything is drawn, save in the two cases below. Each card
says in one line how its colour, its depth, its pictures, or its type and space, reach that amount.
Where the owner's words („too loud", „busy") or a `calm` tone ask for less, the floor is the bar's
quietest site, or its finish alone where that is bold: any direction may stand at the quiet end, and
none is the round's quiet one. With „The craft bar" empty there is no ambition: the floor is the one
visual world above, and none is the quiet one. No direction is read as quiet for standing still.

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
  ambition's measured sizes as the most each level takes where there are any, and how headings,
  leads and labels differ. A headline leaves the first screen room for what it stands with, and a
  heading further down is plainly smaller than it: a screen of large letters shouts. Letters that
  are themselves what a part shows are its picture, and are sized as one;
- **its palette** — the colours the direction chooses, each with its job named on the card; where
  `PRODUCT.md` → Brand Commitments names an action colour the owner has fixed for the product, it
  is the default, and a direction that departs from it says so;
- **its grounds** — what the page stands on and how its sections are told apart; every ground clears
  1.3 : 1 against its parent (`PRODUCT.md`'s perception checks); how one section gives way to the
  next, and why (`docs/site/graphics.md` → „Where two sections meet"); where a ground is loud, what
  rests the eye on it, and which quiet ground carries the running text („Loud colour never tires the
  eye");
- **its texture** — the surface its pictures and grounds carry, seen close up: clean and flat, a
  film grain or noise over a gradient or a photograph, soft focus, gloss or glass, or another its
  idea asks for; chosen, like every part, for the direction's own idea of this audience, and carried
  by every atmosphere and photograph it generates and by the grounds its card names, so the page
  reads as one piece. A named texture ships as a picture (`docs/engine/directions.md` → „Drawing a
  direction" → „Code or picture"), never as a filter laid over the built page; drawn in code, it
  lives in a field (its dots or dither, `docs/site/graphics.md` → „A field drawn in code") and in a
  seam between two sections, and any other ground the card names carries it as a picture. It is the
  texture of the direction's atmosphere and of its photographs' style, and a piece's own surface and
  motion's filters are no part of it: a picture of the product, or of what the product makes, keeps
  its words and states sharp („A direction's pictures are understood at once"), so a grain may lie
  over a generated one, never over a capture, and a soft focus over none (what a motion does to a
  piece on its way is the motion's: `docs/site/graphics.md` → „Motion of any other kind"). A blur or
  a glass on the built page is a component's, named on the card with its own why
  (`docs/site/core.md` → 3 → „The „Refuse" list on this site");
- **its composition and spacing** — the grid, the measure, the space between and inside sections,
  and where a large element breaks the column. The hero's layout is the direction's own choice — a
  centred stack, the words beside the picture, or another — read as `PRODUCT.md`'s perception checks
  say. **What a wide window does to it is chosen as well:** a monitor may be three times as wide as
  the judging viewport, its window short. The page may stay its size in the middle, on more ground;
  spread to an inset from the window's edges, its parts wider or further apart; give its pictures
  more room, while a window still holds each whole; or take another way, one section unlike the
  next. Its letters keep the judging viewport's size on every way, the headline's too, at most a
  tenth larger: a wider window gives a section room, never larger letters, save those that are the
  picture or stand in one, nor more to read, and no page looks like a small one zoomed in. None is
  the usual one: the card thinks two unlike ways through on its two screens at 3840 px and names the
  one taken, up to which width, and what this content gains by it over the other; a gain any page
  could name is none. Either way a screen stays one composition there (`docs/site/verification.md` →
  „Wide windows"). The hero is one composed whole, its words and its picture on one ground, or on
  several whose meeting is itself designed (a light and a dark half, one running into the other),
  never on a scrim or a panel under the words alone that fades out before a picture set beside them
  and leaves field showing between;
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
  together as well, the part is left out. **Nothing runs unasked while the visitor scrolls:** what
  they look at travels with the page, at its speed, save what its card has move by itself or with
  the scroll (`docs/site/graphics.md` → „Motion of any other kind"). A thing the page brings under a
  resting pointer may light or lift a little, never start scrolling or playing; one the visitor
  moves the pointer onto may play, where its card says what that adds; a thing longer than its frame
  is moved by a control the visitor presses or pulls. A part named here that answers the visitor is
  built with the direction, never added later. But for the one led by movement, no direction that
  gives its reason is rewritten to move. A direction that leads with footage is drawn as its poster
  frame on the pairs, and the build plays it.

**A direction's pictures are understood at once.** Where one shows the product, or what the product
makes, a stranger sees in a few seconds what the thing is and what it has to do with this product.
That is the test, not how ordinary the setting is: it may stand as its user sees it, in a place or a
material it never has, or beside something that stands for an idea. An unusual staging tells
something of the product that the plain thing does not, which the card says. It fails where the
staging is seen before the product, or a visitor has to work out what the thing is, why it is there
or what a mark on it means. It is drawn finished, as the craft bar's ambition says its sites'
pictures are: a page, a report or a screen the product makes is a designed one, with its colours,
its type and its pictures, never grey boxes, a wireframe or a blur standing in for it. The rest
stays the direction's own: how large the thing is, its crop, a tilt, an overlap, a shadow, a glow or
a reflection, the colour or the gradient it stands on. A photograph or an illustration of the
visitor's own world is as open a lead as any.

**A page is not dressed up as a thing.** Its ground, its frames and its controls are a website's.
Made to look like a real object (a folder, an open book, a clipboard) round the page's own content,
they are a costume where the object only repeats what the product deals in. The card sets the same
content beside it with no object, as well made, and names what a visitor learns or does only through
the object; where plain sections, tabs or rows would tell it too, or it is a mood or a likeness, the
object goes. An object pictured as itself (what the product makes, a photograph's subject) is no
costume.

**The design never waits for material.** A direction leads with whatever serves it best, whether or
not the owner has it at hand: something real that may be shown goes to the image model as a
reference, and an example is described in the prompt as the finished thing it is
(`docs/site/graphics.md` → „Every picture of the app starts as a brief" → „What is real in it").

Beside those three rules, what every direction keeps is listed once, in `PRODUCT.md` → „What binds
every design direction": the audience truths, the owner's standing rules, the honesty rules and the
perception checks. Each direction's card carries that list whole, copied from the file; its item on
the identity's fixed core binds nothing here, since the site has none yet, and the card says so. A
picture's prompt carries the three rules above, less what the owner's words ask for against them
(the card says so), and those of the list's a picture can break, in their own words — the product's
mark aside, since a comp's logo is a placeholder. Within those, a direction is judged only by how
well its page sells to the audience (`PRODUCT.md` → Users) — a gradient, a large visualization or
purposeful motion is modern design, and an art piece fails that test, not a rule.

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
  (`surfaces.<s>.records.imageStyles`; `docs/site/pictures.md` → „Styles").
