# The site's blind readings and the craft bar

Read by the agent that prepares a reading — the capture agent on today's page, a page's first
screens and an improve run's built page; the picture agent on its own piece — for the sections its
prompt names, and by Assessment A for the section tests. The orchestrator reads „Every picture of
the app is read blind", „Every section is read blind, whole" and „Judged against the calibration
gallery, not counted" once, before the first reading whose answers it acts on; when each reading
runs and what follows from it is `docs/site/core.md` → 3 → „The readings, and who acts on them".
`<s>` is the run's surface.

## How a reading is made

A blind reader judges what a visitor sees, because a reviewer who has read a brief or a spec
fills in what a visitor cannot. Each is a separate call of `design-harness blind-read --question
<name>`, which reads no CLAUDE.md and no file but its pictures: it has not seen the brief, the
first screens, the spec, a component's header comment, the product facts, the page's words (but
a product result's heading and lead, where a reading below names them) or another reader's answer.
The agent that captured the pictures prepares them; the orchestrator runs the reading.

- **Each picture reaches the reader as its own file at its own size**, never shrunk onto a
  sheet, where a reader judges the shrinking and the cut edges instead of the finish.
- **Names and paths say nothing:** the files are copied under neutral names, in a folder of the
  reading's own whose path names no page, section, site or side, and any key is kept outside it.
- **A crop is opened before a reader sees it:** it shows a whole object, no edge cutting through
  a heading, a phone, a card, a picture or a logo; a cut crop is taken again once, or left out.

## Every picture of the app is read blind

One call per crop (`--question piece`): the piece cropped alone from the screenshot, a result of the product with its section's heading and lead. As if
looking for a few seconds, the reader writes in one sentence what it shows and why it helps the
visitor, and whether the piece looks like a real app piece, a designed graphic of one (a
pictured document or message included), or a card of text (`PRODUCT.md`'s pictures' rules).

**A piece fails** when the reader cannot say what it shows; names a thing but not why it helps;
notices first something other than its brief's first look; names lettering in it it cannot read
(the small lines of a thing made of text aside: `docs/site/graphics.md` → „How much a screen
asks the visitor to read"); names something in it that stands in for content (grey bars, an empty
card or frame, a sample picture, filler words: the same passage); says that it looks like a
placeholder, a ready-made template or something made by AI, naming what in it does; calls it only
a card of text; or, while the product is not open yet and nothing of it is at hand
(`docs/site/graphics.md` → „Every picture of the app starts as a brief" → „The screen"), calls it
a real app piece. This reading judges whether a piece is understood and is the real thing, not
how much it holds.

An interactive element's readings are information (`docs/site/interactive.md` → „On the page").
A picture of the visitor's world, a field drawn in code and a seam between two sections are no
pictures of the app and get none.

## Every section is read blind, whole

A picture read alone says nothing about what lies between the pieces of a section — how they are
arranged, which caption belongs to which picture, whether each block connects to the rest — so
each section is also read as one, whatever the spec or a header comment says its composition
should be: a layout described in a record is no evidence that it reads.

**The crop:** the section alone at the judging width (on a page with a part the scroll drives,
with `--reduced-motion`), from its heading to its last element, any seam with its neighbour left
out (cut with `design-harness crop`), its words, pictures, captions and links together, at the size a visitor reads it
(`design-harness mock-shots --element` on the section selector the stylesheet's role index names; on a mock, the mock's own section element,
named in its file), whole rather than as a strip of the full-page capture or a judging-viewport
screen.

**The reader** (`--question section`, one per crop), as the site's visitor seeing the product
for the first time (the section reader's paragraph of `surfaces.<s>.records.reader`), looking
for ten seconds, answers the eight items of its question file, which the tests below rest on.

**A section fails** when

- the first thing the reader notices is neither its heading nor what carries it (a picture, a
  number, a quote, a display line);
- what it took in those three seconds is not what the section tells the visitor, so that its
  lead or body must be read for the point;
- it cannot say what the section tells the visitor;
- it proves something its heading and lead do not say and that has no heading of its own (a second
  and a third proof standing under the first one's heading), but for what a section that simply
  shows proves by the thing its heading names (`docs/site/page.md` → 3 → „A section may simply
  show");
- a block stands apart: the reader cannot connect it to the heading and lead or to another block
  (a second picture with nothing leading to it, a caption far from what it explains);
- a picture has a caption or a label that says what it is, whose it is or which of several (the name of who said a quote, beside their
  photograph, and the word that calls an interactive element's data a sample, aside): the line goes, and another arrangement is taken (`docs/site/graphics.md` → „Every picture of the app starts
  as a brief" → „The arrangement");
- the reader cannot say what the things in a picture are to each other, or only words told them (the
  words of an app's own screen aside): the cure is the same;
- a picture in it shows a page, a screen, an advertisement or another thing made for another
  business, and going by the pictures alone the reader has the company selling what that business
  sells, or calls it `another's`, whatever the words say (the row of customers named aside; one of a
  run of unlike businesses' examples is read with the others of the run in the picture, and the run
  answers; one on a page whose other pictures show what this company does is no failure);
- a picture in it only says its heading again, in a bubble, a badge, a note or a scene, and the
  reader names nothing else in it;
- a picture in it looks to the reader like a placeholder, a ready-made template or
  something made by AI, and the reader names what in it does;
- the idea of the picture that carries it is `stock`, or the main thing its heading promises is
  `missing` from it or `something else` stands there;
- it asks for a lot of reading, the words in its pictures counted (`docs/site/graphics.md` →
  „How much a screen asks the visitor to read").

A detail inside a picture of the app the reader cannot explain is the picture reader's, and what
stands as atmosphere — a photograph, a painting, a gradient, a field or footage under a hero's or a
section's words or under a piece, a tile of mood — is the look's: it is no block standing apart, it
promises nothing, and the reader's words on it are information. A picture of the visitor's own world
set beside the words, to be looked at for itself, is read as any other: it is no block standing
apart, though it shows nothing of the product, and it fails where its idea is stock or it
misses the heading.

**A picture with a stock idea, or one that misses its heading, is not mended**, dimmed, cropped or
cleared of words: the redraw takes another picture, of another thing, or none, the section then
standing as words on no such picture (`docs/site/page.md` → 3 → „Each section makes its point to a
visitor who skims"). A picture of the app, or one taken for another business's, is arranged anew
from its brief so that it shows what the reader missed (the product's part in it:
`docs/site/graphics.md` → „Whose it is must be seen"), and gives way likewise where it fails again.
Where the picture has an idea of its own and it is the heading that says something else, the heading
is changed to what the section shows, on the copy path, and the picture stays.

The eye's path is evidence for these, not a test of its own: a path that turns from text to picture and
back is how a two-column section is read. How plain or how bold a composition is stays the direction's:
the reading judges whether each block connects, the section is understood and its words are few
enough to be read, not how few things it holds.

## Judged against the calibration gallery, not counted

The calibration gallery (`surfaces.<s>.records.calibration`) holds pictures: the craft bar's, a
look the owner kept, and what they turned down, each in the verdict
folder that names the reaction (`defaults.calibration.verdictFolders` names the usual ones),
with a line on why (its `README.md`). They say how much a page carries, and are never a layout
to describe.

**The reading.** The agent that captured the candidates saves them under neutral names in a
folder named candidates inside the reading's folder (`design-harness mock-shots` with `--out`
there, the mock pages named neutrally) and names the files. The orchestrator starts
`design-harness blind-read --question gallery --out-dir <the reading's folder> "gallery=<the
candidates>,<the gallery's pictures>"`, every path written out: the candidates' files, then the
gallery's pictures where they lie in the repo, every folder but `anchors/`. The reader says where
each candidate sits — too quiet, right, too loud — which reference it is closest to in how much it
carries, what kind of company made it, in a few words of its own, and whether it reads as a finished
product site. A reading that fails leaves its candidates unplaced, printed so, and redraws nothing.

- **The craft bar's pictures not cut yet:** where the gallery's `README.md` says so
  (`docs/site/setup.md` → S5), the crops of the run's craft-bar snapshot, each
  `<site>/crops/<nn>.png` and never its frames, stand for `references/`, given by their paths in
  the snapshot; a gallery that lacks only them is not empty.
- **An empty gallery** — no picture in any verdict folder — skips the reading, and the report
  says so.
- **What an answer is printed as** is the project's gallery rules' (its „Design-run
  instructions" under step 3); without them, it is printed as given.

**A first screen the reader places too quiet, or calls a wireframe, a generated template or a
dashboard, is below the floor** and is drawn again once, by the agent that drew it, keeping its
copy and the look, before it goes on. Not one only too quiet where the owner's note („too loud",
„busy") or a `calm` tone (`PRODUCT.md` → Positioning) asks for less, nor where „The craft bar" is
empty, or where a screen drawn without the picture maker is only called unfinished. Every other
screen goes on as drawn, its place and the reader's reason printed.

**A section of words alone placed so in an improve run gets no picture**: it is drawn again in type,
space and ground alone, larger or drawn together with the section beside it, or its point goes to a
neighbour (`docs/site/page.md` → 3 → „Each section makes its point to a visitor who skims").

## The craft bar, looked at

The craft bar is the reference sites of `PRODUCT.md` → „The craft bar" (`config show` prints
them as `surfaces.<s>.craftBar`). The capture agent takes them into the run's craft-bar snapshot
(below, „The craft-bar store"), only the parts the run reads and the store lacks. A capture of a
site goes to no image generator. With „The craft bar" absent or empty the run looks at none:
every part below is skipped, and step 4 says so.

- **The homepage** (`home/`), top to bottom: `design-harness mock-shots --surface <s> --base
  <site> --pages / --viewports <the judging viewport> --slices --dismiss-consent` (a site whose
  capture does not settle is captured in a named `playwright-cli` session instead).
  `--dismiss-consent` closes a cookie or consent dialog by its refusal, else its acceptance,
  else its close button, hides what is left, and prints what it did; one it leaves is hidden
  with `--css` on its root element, the selector read from the page, never guessed. What closed
  it goes into the snapshot folder's `notes.md` with any slice that stayed covered; the agent
  opens one slice of each site to see that none covers the page, taking a covered site again
  once, then writes `home/done.md`. A site still covered is read from its uncovered slices and
  its cut-out pictures, and step 4 names it.
- **A site of the plugin's list that no longer serves** is replaced, where its bullet names that
  list: it cannot be captured either way, or it has plainly been made over into something poor
  (stock pictures, half built, hard to use; no sale or season's dress). The agent takes the next that suits, as
  `docs/site/setup.md` → S1 → topic 6 says, none the section names or named, puts its bullet in the
  old one's place in `PRODUCT.md`, deletes the old site's folder in the snapshot, runs `snapshot`
  again with the parts it was asked for, and `crops` too where the gallery's `references/` holds the
  old site's, and captures what it lists. Twice at most for one place, which then stays empty, its
  bullet taken out. Where the gallery's `references/` holds the old site's crops, they and their
  lines in its `README.md` give way to the new site's, cut for it. Where the run has a worktree, it
  commits those files alone. An ambition written before it stands. The report says in a line which
  site went, why, and what took its place. A site the owner named is never replaced, nor one an
  earlier setup searched for.
- **Its product pictures and designed graphics** (`crops/<nn>.png`): every one the slices show,
  cropped whole with `design-harness crop`. A graphic its slice shows caught in motion (half
  drawn, partly lit, between two states) is also filmed: its selector, one that matches it
  alone, read in a named `playwright-cli` session of the agent's own, run from the tree's root
  (`docs/engine/steps.md` → 2 → „The browser"); then, from the tree's root, `design-harness
  mock-shots <scratchpad>/craft-bar-work/<site> --surface <s> --base https://<site> --pages /
  --viewports <the judging viewport> --dismiss-consent --element crop<nn>=<its selector>
  --frames 8 --out <scratchpad>/craft-bar-work/<site>/frames` (`<site>` the name of the site's
  folder in the snapshot), and only its frames, the files ending `-f01.png` … `-f08.png`, copied
  into the snapshot folder's `<site>/crops/frames/`, made first with `mkdir -p`. One that plays
  once as it enters the view shows finished in its slice and is not filmed. `crops/done.md` is
  written once every one is cut, saying how many were cut and how many filmed — none, for a site
  that shows none.
- **Its type and density** (`type.md`), measured, not judged by eye: on its homepage at the
  judging viewport and at the owner's width (the first of `surfaces.<s>.viewports.owner`; the
  judging one alone where that list is empty), `design-harness measure --surface <s> --base
  <site> --pages / --select h1 --select h2 --select h3 --select p --props
  font-size,font-weight,line-height` gives the headline, a section heading, a card's title, the
  body and the lead, and one card's or panel's inner padding is read from its box and its first
  line's: one small table per site, with the steps between the levels (headline to section
  heading, section heading to card title) as ratios — the proportion a page's hierarchy rests
  on, which a thumbnail hides. The numbers inform; they never set the page's scale, which is its
  own.

**What a page takes from them** is how much — how strong the sites' colour is, how much depth they
carry, how finished their pictures are —, in the run's own words, and never what a page is
made of (`docs/site/page.md` → 3).

**They are a floor, never an excuse.** A screen that looks unfinished, ready-made or dressed up as
an object, or is hard to use, fails where a reader or a review finds it so, as that reading's own
passage says and with its exceptions, though it holds beside every site of the craft bar; and no
finding is answered by pointing at one. What a direction may take: `docs/site/look.md` → 3a → „The
craft bar sets how much, never what". What any other page's builder takes from it:
`docs/site/page.md` → 5.

## The craft bar's ambition

For the homepage job alone, which renders directions: the directions agent opens no capture or crop
of the craft bar's sites until the language is set, and learns from this file how far to go and
nothing of what any site looks like. `design-harness craft-bar ambition
<scratchpad>/craft-bar-ambition.md --surface <s>` writes it from notes on each site: topic by topic
what the sites' heroes lead with, their colour, their grounds, their depth, their pictures and how
those stand, what moves, and their type; then the sizes across the sites; last, the quietest site in
amounts alone, the floor of a quiet direction and, where less is asked for, of every one
(`docs/site/look.md` → 3a → „The craft bar sets how much, never what"). The directions agent reads
all of it for how much the sites carry, never for what to take, and what moves on them for how well
it moves, never for how much a direction must.

**The notes on a site of the plugin's list ship with it**, so where every site is one the file is
there at once and no direction waits for a capture. A site that is not has its notes written once
per capture, for every run on this computer: the command writes nothing, names each such site and
exits 3. Before anything else the capture agent then takes that site's `home`, `crops` with their
filmstrips and `type`, writes `ambition.md` into its folder of the snapshot, runs `craft-bar save`,
and the command again, which says what a file lacks. A site that cannot be captured is left out with
`--without <site>`; with none left there is no ambition. The file:

- **Its head**, between two lines of `---`, a line each: `taken:` the day; `colour:` how strong the
  site's colour is, 1 (next to none) to 10 (saturated fields nearly everywhere); `headline:`,
  `section:`, `card:`, `body:` the usual size of each level in px, one number, from `type.md`.
- **Then nine headings (`## …`), a paragraph under each:** `What the hero leads with` (the product,
  a photograph, an illustration, a gradient, a field drawn in code, type alone); `Colour` (how
  strong, where it stands, what it comes from); `Grounds` (light or dark, how sections are told
  apart); `Depth`; `Pictures` (how much of the page, of what, how finished); `How the pictures
  stand` (how large beside their section, framed, tilted or bare, on what ground); `Motion` (what
  moves and what it tells); `Type` (sizes, weights, line heights, density); `Amounts` (how strong
  the colour, how much depth, how many pictures and how finished, never what they come from, what
  moves or how).
- **It names no site, no colour, no typeface and no move the site is known by.**

## The craft-bar store

The captures are kept between runs, since the sites change far more slowly than runs come:
`design-harness craft-bar` keeps one capture per site per day in
`~/.cache/design-harness/craft-bar/`, for every project on the computer. The store keeps captures,
crops, tables and the notes on a site, and no run's reading of them.

- **Start with** `design-harness craft-bar snapshot <scratchpad>/craft-bar --need <parts>`, the
  parts this run reads: `home` on every run that reviews or draws a page; `crops` where it renders
  directions, or where the gallery's `README.md` says the craft bar's pictures are not cut yet, or
  where it builds a motion judged beside the craft bar's moving pieces (`docs/site/graphics.md` →
  „How a motion is filmed"); `type` where an improve run renders first screens or builds, or where a
  site's notes are to be written. That copies each site's capture under
  `defaults.craftBar.maxAgeDays` days old into a folder per site and prints what each still lacks,
  exiting 3 while anything is (a list to take, not a failure).
- **Take only that,** into those folders as the section above says (`--dismiss-consent`, and any
  `--css` the snapshot prints, reused), then run `design-harness craft-bar save` on
  the same folder, which writes what was taken back to the store.
- **A later step that needs a part the snapshot lacks** calls `snapshot` again with that part
  and `save` after. Every step reads the craft bar from the snapshot alone, so what the
  diagnosis read is what step 6 reads whatever another run saves meanwhile.
- **Too few crops** (`defaults.craftBar.minCrops` from `defaults.craftBar.minCropSites` sites), once
  no site has crops left to take: `snapshot` lists each site whose crops came from the store to cut
  every product picture its slices show again, once per capture, its `crops/done.md` deleted and its
  `crops/frames` emptied first, each graphic caught in motion filmed again and `done.md` written
  last. A crop left out as cut is deleted from the snapshot, and `save` drops it from the store.
- **Where the user's notes say a craft-bar site has changed,** its first `snapshot` takes it
  afresh (`--refresh <site>`).
