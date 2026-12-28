# The site procedure — the look

Read by a creation's `homepage` job, and its 3a and 5 by the builder of every page after it, after
`docs/engine/steps.md`, `docs/site/core.md`, `docs/site/structure.md` and `docs/site/page.md`. It
holds how a new site gets its homepage and its look: three homepages, each designed freely from the
same short request, of which the owner picks one. What happens to the picked one after that and its
report are `docs/site/page.md`'s. It joins the steps of those files under the same numbers.

## Where a site run stops

- **The homepage** (3 → „B. Three homepages, built"): „Which homepage should your site have?", one
  question for the page and its look together. One option per homepage, by its name, the one marked
  „(Recommended)" first. The question's text says that each is best chosen at its link in the
  message, that the one picked keeps its look and its layout while its words are checked and what is
  broken is mended, that the examples in it are made up and can be replaced, and each capability
  that is not published yet (`docs/site/page.md` → 3 → „Nothing is left out without asking").
  Picking one as it stands ends this stop, and its look is the site's from then on.

  Under „Other" the owner combines two, names what to change, or turns all three down. A page picked
  with a change is changed by its builder, in the page itself; two combined, in the page whose
  layout, else whose text, is kept, by its builder, who gets the path of the other. Where their
  words are about strength („too much", „more life"), the page is made at two steps: the quieter in
  the page itself, the richer a page of its own at `/<name>-richer`, with folders of that name. The
  question is then asked again on a new sheet, its options the changed page, or its two steps,
  first, the one nearest the owner's words marked, then the others of its round as they stand; what
  they correct or strike goes as `docs/site/page.md` → 3 → „What the owner's words change" says. All
  three turned down bring three new ones, their reason in the request. The stop is asked at most
  three times in all: a third „Other" answer is built as the owner words it, at one step, and taken,
  and nothing further is asked about it.

## 3 — Diagnose

- **B. Three homepages, built.** The owner chooses between three whole homepages, standing in the
  site's own code, to be scrolled and used. **Nobody tells their builders how a homepage looks.** A
  page designed from a few plain facts and one short request came out better than one designed by
  the rules this procedure had for it, by two of them, or by a goal set for every section. So the
  run gives no idea, look, layout, reference site or list of faults, and the three may turn out
  alike.
  - **The product, described** in `<scratchpad>/product.md`, by the run, once the site's structure
    is taken: about 150 plain words from the product facts, as a customer would tell a friend. What
    they get, and who it is for; the price; how to start, and what they need for it; what it does
    not do; where help is. Nothing says how the product does its work, which reason is the
    strongest, what the page is to show or how it is to look. Every line is held to the facts and to
    „True, and not hedged" (`docs/site/page.md` → 3). Under it, in a line each, only what exists:
    - the site's other pages, with their addresses, for the menu;
    - the customers' quotes, and the customers named, that the first slot of „Trust is content"
      holds, word for word, or that there are none and none may be made up;
    - the logo's file, and what the owner has fixed or ruled out for every page, in their words or
      in `PRODUCT.md` (an action colour, a face, a ground);
    - captures of the app's main screens, by path, three to six, where the project has a `ui`
      surface and setup's answer lets it be photographed (`docs/site/app-pictures.md` → „The capture
      command"), taken before the builders start by an agent of their own; and the real things the
      facts' „May be shown" line names, by path, or that nothing made up may be shown;
    - what the owner asked the homepage to carry or to look like, in their own words.
  - **Three builders, started in one message**, each a `design-harness:homepage-builder` agent (a
    `general-purpose` one where that kind cannot be started). Each prompt is this text, its
    placeholders filled in, then the rules every agent's prompt carries (`docs/engine/steps.md` →
    „Who does what") and its done file's line, and nothing more; the same for all three but for the
    page's name, `home-1`, `home-2` and `home-3` (a later round counts on):

    ```
    Read <scratchpad>/product.md. Design and build the whole homepage for this product, from the
    header to the footer, in <language>. Make it look professional, polished and beautiful, like the
    site of a well-funded software company. It must work on a laptop, a large monitor and a phone.

    Build it in this site's own code (<framework>) as a page of its own at /<name>: <the page's file>,
    with its components, styles and pictures in folders called <name>. The starter page, <its file>,
    shows how a page is written here, never how yours should look: use none of its styles. Change no
    other file, others work beside you. It is served at <url>/<name>. A link to a page that is not
    built yet may stand.

    You may look at your work in a browser (playwright-cli -s=<name>) and improve it. You may generate
    up to 6 images: design-harness generate-image --prompt "<text>" --out <file.png>
    [--size WxH] [--quality low|medium|high] [--background transparent|opaque] [--ref <image>].
    Use no skills, and read no file but these, those product.md names, and your own. Commit nothing.
    When you are done, say in three sentences what you made.
    ```

    Where the picture maker has no key (`docs/site/graphics.md` → „Without image generation"), the
    sentence on images goes, and the message before the question says so. After a round turned down,
    the owner's words stand at the end of the request's first paragraph, quoted.
  - **Before the owner sees them** the run looks only for what is broken. Each page is opened with
    `playwright-cli` at the judging, the phone and the wide viewports, its console and its failed
    requests read, and run through `design-harness measure --base <its address> --pages </the page>
    --viewports <the three> --overflow`. A script error, a missing file, a page that scrolls
    sideways or a part that is not there goes back to its builder, for that alone. No reader and no
    review is started on any, and nothing in how one looks is remarked on or changed. The three are
    then committed together.
  - **Each gets a name** for the question, two to six plain words that say what is seen on it and
    need nothing of the run to be understood, in the language the run speaks with the owner.
  - **One sheet** (`docs/engine/steps.md` → 4 → „A choice between pictures is made on one sheet"): a
    column per homepage under its name, its first screen and then the whole page, and in one
    sentence what its first screen shows and what moves or can be used. The message before the
    question links the sheet and each page at its address on the site's server, with what to try
    there in a line: the owner chooses by the pages, and the sheet is for finding them again. The
    one marked recommended is the one whose first screen tells a stranger soonest, before a word is
    read, what the product does for them.
  - **What the pick hands on:** the picked homepage as a committed page of the site's own code,
    whole, with its text and its pictures, and the names of every other page built for the question,
    which the first commit after the pick takes out (`docs/site/page.md` → 5).
  - **A round turned down.** A picture the owner names or supplies, or the sheet they turned down
    where their words judge it, goes into the calibration gallery, filed by the capture agent: under
    the verdict folder that names the reaction (`defaults.calibration.verdictFolders`: `too-quiet/`
    for dull or flat, `too-loud/` for loud or busy, else a folder named as `docs/engine/steps.md` →
    8 → „Where each learning goes" names one), each region the words are about cut with
    `design-harness crop <sheet> <out> --rect x,y,w,h`, with a row in the gallery's `README.md`
    giving their words.

## 3a — The look, part by part

Used once a homepage is picked, and never shown to its three builders. It says what the **card** of
the picked page writes down (`docs/site/page.md` → 5), and what the builder of every page after it
keeps to. **The card describes the homepage as it stands**: where the page does otherwise than a
rule below asks, the page is right, the card says how it does it, and nothing on it is changed for
that but by the defect check (5). A later page that does the same is as right, but for what that
check mends. „The direction" below is the look the owner picked and, on another page, what that page
brings to it. No lead, layout, colour, effect or motion is ruled out for its kind, one nothing here
names included.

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

The card has a sentence or two for each part, with the values used (faces, sizes, colours with their
jobs, spacing):

- **its type** — the faces and their roles, the scale from the headline down, and how headings,
  leads and labels differ. A headline leaves the first screen room for what it stands with, and a
  heading further down is plainly smaller than it: a screen of large letters shouts. Letters that
  are themselves what a part shows are its picture, and are sized as one;
- **its palette** — the colours the direction chooses, each with its job named on the card; where
  `PRODUCT.md` → Brand Commitments names an action colour the owner has fixed for the product, it
  is the default, and a direction that departs from it says so;
- **its grounds** — what the page stands on and how its sections are told apart: one ground from the
  hero to the close and a ground that turns are equal choices, and one turns where the page's
  subject does, never by turns for its own sake. The card says why the one taken suits this visitor
  and, on one ground, what carries the page in a turn's place (its type, scale, pictures or space);
  every ground clears 1.3 : 1 against its parent (`PRODUCT.md`'s perception checks); how one section
  gives way to the next, and why (`docs/site/graphics.md` → „Where two sections meet"); where a
  ground is loud, what rests the eye on it, and which quiet ground carries the running text („Loud
  colour never tires the eye");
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
  the usual one: the card names the one taken and up to which width, and what a page that leaves the
  homepage's way gains by it. Either way a screen stays one composition there
  (`docs/site/verification.md` → „Wide windows"). The hero is one composed whole, its words and its
  picture on one ground, or on several whose meeting is itself designed (a light and a dark half,
  one running into the other), never on a scrim or a panel under the words alone that fades out
  before a picture set beside them and leaves field showing between;
- **what it leads with** — the product, a photograph, footage (a muted loop that may fill the
  window; of what, and from where: `docs/site/pictures.md` → „Video sections", „App reels"), an
  illustration, a gradient or atmosphere under the type, a field the page draws in code under the
  type (`docs/site/graphics.md` → „A field drawn in code"), or type alone — and how that returns
  down the page; where seeing the app is the proof, how the app is shown. A field of characters is a
  picture made of glyphs, never the type's voice nor gradient text; where its glyphs are monospace,
  the why its card gives earns it on the „Refuse" list's monospace item (`docs/site/core.md` → 3 →
  „The „Refuse" list on this site"). A painting, an illustration or a photograph of the visitor's
  world that leads the hero takes a form chosen for it (`docs/site/pictures.md` → „Depth pictures");
- **its header** — the one frame every page shares, arranged from the direction's own idea of the
  page: what the bar is (its surface on the canvas and how it meets the hero, each link and button
  read on whatever the hero brings under it), which doors it holds and where, the main door among
  them, the way into the product (`PRODUCT.md` → Positioning), and how it changes once the page
  scrolls;
- **its components** — the few panels, cards, buttons, labels and lists every section is built from,
  and how its pictures stand in them or on the bare page, with what that does for them;
- **where it moves, and what answers the visitor** — what moves as the page loads, what as a section
  comes into view, what as the page scrolls, and what answers the pointer, a press or a drag, each
  with what it adds. Any form is open, and made as `docs/site/graphics.md` → „Graphics built in the
  page, and their motion" says. **A part moves, or is used, where that makes the page clearer or
  more appealing to this visitor, and never where it gets in the way** of what they read, look for
  or do; a page may also stand still. One entrance repeated on every section does nothing for them.
  The card says of each what it does for the visitor. **Nothing runs unasked while the visitor
  scrolls:** what they look at travels with the page, at its speed, save what its card has move by
  itself or with the scroll (`docs/site/graphics.md` → „Motion of any other kind"). A thing the page
  brings under a resting pointer may light or lift a little, never start scrolling or playing; one
  the visitor moves the pointer onto may play, where its card says what that adds; a thing longer
  than its frame is moved by a control the visitor presses or pulls.

**A direction's pictures are understood at once** (`docs/site/page.md` → 3 → „Each one taken is easy
to follow"), however unusual the setting: a thing may stand as its user sees it, in a place or a
material it never has, or beside something that stands for an idea. Each is drawn finished: a page,
a report or a screen the product makes is a designed one, with its colours, its type and its
pictures, never grey boxes, a wireframe or a blur standing in for it. The rest stays the direction's
own: how large the thing is, its crop, a tilt, an overlap, a shadow, a glow or a reflection, the
colour or the gradient it stands on. A photograph or an illustration of the visitor's own world is
as open a lead as any.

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

Beside those three rules, what every page after the homepage keeps is listed once, in `PRODUCT.md` →
„What binds every design direction": the audience truths, the owner's standing rules, the honesty
rules and the perception checks.

- **Measured as it is built:** every text-on-ground pair, by the page's builder, with
  `design-harness contrast '#fg' '#bg' …`. A ground under 1.3 : 1 against what it sits on is
  darkened or given an edge, and a colour that carries small text only below 4.5 : 1 gets a deeper
  step for it, and a ground `contrast` marks `running text ✗` carries no running text („Loud colour
  never tires the eye").
- **Recorded when the homepage is built:** the build writes the look into `IDENTITY.md` as the
  site's: the faces, the canvas and the action colour as its fixed core, the rest of the palette
  with each colour's job and measured ratios, the shape and depth, the grounds, the texture, the
  motion, the stagings and the picture style as examples of what stays open („Fixed and open"),
  under one line saying that the owner picked it at `/design-harness:create-site`, `<today>`, with
  any words they typed with the pick; and the pages that carry it in „Built so far". The generated
  pictures' style, where the look carries any, goes into the image styles
  (`surfaces.<s>.records.imageStyles`; `docs/site/pictures.md` → „Styles").

## 5 — How a page after the homepage is built

Read by the builder of any page but the homepage (`docs/site/page.md` → 5), and by the homepage's
implementer for the defect check alone.

- **It writes the page as it builds it**, words and what is seen together (`docs/site/page.md` →
  3 → „Then the page is written from top to bottom"). Before it builds, it writes down the
  page's parts and holds them to „Each one taken is easy to follow" there. The navigation's
  items and the facts are given so that nothing on the page contradicts them, never as its
  sections.
- **It lays the page out before it dresses it**, plain, by its outline: what stands together there
  stays together, and what a visitor could not follow is put in order. The look goes onto that
  layout and undoes none of it. It never makes the page plainer because the code would be longer.
- **It builds it whole, in the site's own code**: every section is finished, the pictures are made
  (`docs/site/graphics.md` → „What is real in it"), all of them in one `generate-image --batch`,
  their words held to the product facts and to words any visitor knows, and what moves or answers
  the visitor does. It holds at the judging, the phone and the wide viewports. A link to a page not
  built yet stands.
- **It finishes its page before it hands it on.** It looks at it window by window at the judging
  viewport, at the first of the wide ones and on the phone, each window's answer to *easy to follow*
  written in a line, tries each picture and each thing that moves or is used, and puts right what
  the defect check (below) names. Then, its card written, it opens the craft bar's captures for the
  first time, those that are in by then, and answers for its own page what the design review will be
  asked (`docs/site/core.md` → 6 → „A page built whole, but the homepage, gets its one design review
  here"): held beside those sites, what makes it look less finished, window by window, and, those
  sites set aside, which window looks unfinished or ready-made or is hard to use, each answer
  written in a line. It mends the gravest first, by its own look's means: the sites say how finished
  a page is, and none of their layouts, leads, colours or faces comes in. Each thing mended is
  looked at beside those like it on the page. It goes round again until it would call nothing left
  serious, three times at most, measures again what it changed after the defect check and puts that
  right, and names in its return what is still serious.
- **The defect check**, of a page as it stands built: the slips of its build. Of the homepage it is
  made once the owner has picked, and none of its fixes changes how a screen is composed. The
  builder runs, on the site's server, `design-harness measure --base <its address> --pages </the
  page> --viewports <the judging viewport> --census --overflow`; the detector in one call,
  `design-harness detect-overlay --base <the server's address> --pages </each page> --viewports <the
  judging viewport> --out <scratchpad>/screen-checks/<n>`, with the `--rules-off` list as
  `docs/engine/steps.md` → 3 → „Assessment B — detector and browser evidence" builds it;
  `design-harness glare` on a shot of each screen taken from that server, never the detector's,
  whose overlay skews it; and `design-harness measure --base <its address> --pages </the page>
  --viewports <the judging viewport> --hold`. It then puts right:
  - each face the census says is not loaded or not served, served from the page's folder or its
    font service;
  - text below the contrast floors (`design-harness contrast` on each text colour the census shows
    against the fill it sits on, or against the picture under it, the header's links and buttons
    too, at the judging and the wide viewports and in the shorter window of each, as
    `docs/site/verification.md` → „Grounds and text, measured" says; the detector's contrast reads
    name the pairs of flat fills), deepened as 3a → „Measured as it is built" says (the homepage's
    to the floors only);
  - a page that scrolls sideways, and anything cut at the window's side, or covered, that its look
    does not crop or cover on purpose;
  - on any page but the homepage, loud colour that fails 3a → „Loud colour never tires the eye": the
    ground under running text taken to a quiet step of its own hue, deeper or paler, or a quiet
    panel set under it (the one element the check adds), and a loud fill that tires calmed. A loud
    ground the owner's words or `PRODUCT.md` pin stays, its running text set on a quiet panel;
  - a screen that takes a wide window another way than its card says, or carries a mark of
    `--hold`'s the card does not mean (`docs/site/verification.md` → „Wide windows"), mended by
    the card's own way, the judging viewport's screen left as it was;
  - each detector finding that is a reading the page fails (contrast, size, overflow). A finding
    that faults only a treatment the card names being there, and no reading, is the look and stays;
    one on a treatment the card does not name, or on an item the project bans, is taken off any page
    but the homepage and its frame (`docs/site/core.md` → 3 → „The „Refuse" list on this site").

    The check moves no element to another place in the layout at the judging viewport. It is run
    once more after the fixes, where it made any, its output into the next folder; each fix and
    what is still wrong are named in the return, and nothing is fixed a third time.
