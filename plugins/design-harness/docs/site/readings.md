# The site's blind readings and the craft bar

Read by the agent that prepares a reading — the capture agent on today's page, a page's first
screens and the built page; the directions agent on the coded pair's pieces; the picture agent
on its own piece — for the sections its prompt names, and by Assessment A for the section tests.
The orchestrator reads „Every picture of the app is read blind", „Every section is read blind,
whole", „Every section's picture is seen at once" and „Judged against the calibration gallery, not counted" once, before the first reading
whose answers it acts on; when each reading runs and what follows from it is `docs/site/core.md`
→ 3 → „The readings, and who acts on them". `<s>` is the run's surface.

## How a reading is made

A blind reader judges what a visitor sees, because a reviewer who has read a brief or a spec
fills in what a visitor cannot. Each is a separate call of `design-harness blind-read --question
<name>`, which reads no CLAUDE.md and no file but its pictures: it has not seen the brief, the
first screens, the spec, a component's header comment, the product facts, the page's words or
another reader's answer. The agent that captured the pictures prepares them; the orchestrator
runs the reading, but where a passage gives it to the directions agent.

- **Each picture reaches the reader as its own file at its own size**, never shrunk onto a
  sheet, where a reader judges the shrinking and the cut edges instead of the finish.
- **Names and paths say nothing:** the files are copied under neutral names, in a folder of the
  reading's own whose path names no page, section, site or side, and any key is kept outside it.
- **A crop is opened before a reader sees it:** it shows a whole object, no edge cutting through
  a heading, a phone, a card, a picture or a logo; a cut crop is taken again once, or left out.

## Every picture of the app is read blind

One call per crop (`--question piece`): the piece cropped alone from the screenshot. As if
looking for a few seconds, the reader writes in one sentence what it shows and why it helps the
visitor, and whether the piece looks like a real app piece, a designed graphic of one (a
pictured document or message included), or a card of text (`PRODUCT.md`'s pictures' rules).

**A piece fails** when the reader cannot say what it shows; names a thing but not why it helps
(but for a section's picture its three readers have seen at once, whose heading says why);
notices first something other than its brief's first look; names lettering in it it cannot read
(the small lines of a thing made of text aside: `docs/site/graphics.md` → „How much a screen
asks the visitor to read"); names something in it that stands in for content (grey bars, an empty
card or frame, a sample picture, filler words: the same passage); says that it looks like a
placeholder, a ready-made template or something made by AI, naming what in it does; calls it only
a card of text; or, while the product is not open yet and nothing of it is at hand
(`docs/site/graphics.md` → „Every picture of the app starts as a brief" → „The screen"), calls it
a real app piece. This reading judges whether a piece is understood and is the real thing, not how
much it holds: a redraw that adds to a piece to answer it is put beside the craft bar's pictures
again.

**The hero's picture, with its headline** (`--question headline`): a separate reader gets the
hero's first screen alone. Where its picture is a picture of the app, it says whether the
picture shows the headline's claim happening or, where the headline names the visitor's problem,
that problem or what ends it; a piece that reads on its own but shows another claim (a list of
clients beside a headline about getting paid), or only part of it, fails. A hero led by a
photograph, an illustration or an atmosphere claims nothing about the product; the reader says,
in its own words, whether it suits the headline and the site's visitor (`PRODUCT.md`'s Users).

An interactive element's readings are information (`docs/site/interactive.md` → „On the page").
A picture of the visitor's world, a field drawn in code and a seam between two grounds are no
pictures of the app and get none.

## Every section is read blind, whole

A picture read alone says nothing about what lies between the pieces of a section — how they are
arranged, which caption belongs to which picture, whether each block connects to the rest — so
each section is also read as one, whatever the spec or a header comment says its composition
should be: a layout described in a record is no evidence that it reads.

**The crop:** the section alone at the judging width (on a page with a part the scroll drives,
with `--reduced-motion`), from its heading to its last element, its words, pictures, captions
and links together, at the size a visitor reads it (`design-harness mock-shots --element` on the
section selector the stylesheet's role index names; on a mock, the mock's own section element,
named in its file), whole rather than as a strip of the full-page capture or a judging-viewport
screen.

**The reader** (`--question section`, one per crop), as the site's visitor seeing the product
for the first time (the section reader's paragraph of `surfaces.<s>.records.reader`), looking
for ten seconds, writes: first, what it took from the first three seconds, as a visitor who
skims takes it, from the heading and what carries it alone; then the order its eye took, naming
each element it stopped on; in one sentence what the section tells the visitor; each separate
thing the section claims or proves, and for each whether the heading or the lead says it; for
each block of the section — a picture, a caption, a link with its text — what it belongs to: the
heading and lead, or another block; which words it takes to describe which picture; and how much
the section asks it to read, the words in its pictures counted.

**A section fails** when

- the first thing the reader notices is neither its heading nor what carries it (a picture, a
  number, a quote, a display line);
- what it took in those three seconds is not what the section tells the visitor, so that its
  lead or body must be read for the point;
- it cannot say what the section tells the visitor;
- it proves something its heading and lead do not say and that has no heading of its own (a
  second and a third proof standing under the first one's heading);
- a block stands apart: the reader cannot connect it to the heading and lead or to another block
  (a second picture with nothing leading to it, a caption far from what it explains);
- a caption set by one picture describes another, or names an example its picture does not show;
- a picture in it looks to the reader like a placeholder, a ready-made template or something made
  by AI, and the reader names what in it does;
- it asks for a lot of reading, the words in its pictures counted (`docs/site/graphics.md` →
  „How much a screen asks the visitor to read").

A detail inside a picture of the app the reader cannot explain is the picture reader's, and a
photograph used as atmosphere — a ground under a piece, a tile of mood — is the look's; neither
is a block standing apart, and the reader's words on them are information. The eye's path is
evidence for these, not a test of its own: a path that turns from text to picture and back is how
a two-column section is read. How plain or how bold a composition is stays the direction's:
the reading judges whether each block connects, the section is understood and its words are few
enough to be read, not how few things it holds.

## Every section's picture is seen at once

A reader asked what a picture means studies it and finds an answer; a visitor gives it three
seconds and scrolls on. So each section that shows a picture is also read for that alone, before
any other reader reads it: the section's crop (above) goes to **three readers** (`--question
glance`, one label each for the same file), who have no product in mind and name the picture as
they would to a friend, then say whether it fits the heading: `yes`, `after working it out` or
`no`. It need not prove every word of the heading.

**The picture fails** where two of the three say other than `yes`. No label, caption, arrow or
second state is added to answer them, since each is one more thing to work out: the section gets
the other thing its note names (`docs/site/copy.md` → „The argument agent"; in an improve run,
another the agent that drew it names), and three fresh readers read that one before it goes on; so they do where a later
redraw changes what the picture is.
Where that fails too, the picture goes, and the section's point goes where that passage says; in
an improve run it is not built.

Not read so: the hero, whose picture the headline reader judges; a photograph used as atmosphere;
a customer's photograph beside their quote; the row of customers named; an interactive element,
which has its own check (`docs/site/interactive.md` → „The check"); and a section whose content is
what the visitor came to use or to read (a form, a tool, a price table, questions and answers, a
legal text).

## Judged against the calibration gallery, not counted

The calibration gallery (`surfaces.<s>.records.calibration`) holds pictures: the look as built,
the reference sections the owner pointed at, and what the owner turned down, each in the verdict
folder that names the reaction (`defaults.calibration.verdictFolders` names the usual ones),
with a line on why (its `README.md`). They say how much a page carries, and are never a layout
to describe.

**The reading.** The agent that captured the candidates saves them under neutral names in a
folder named candidates inside the reading's folder (`design-harness mock-shots` with `--out`
there, the mock pages named neutrally) and names the files. The orchestrator starts
`design-harness blind-read --question gallery --out-dir <the reading's folder> "gallery=<the
candidates>,<the gallery's pictures>"`, every path written out: the candidates' files, then the
gallery's pictures where they lie in the repo, every folder but `anchors/`, less those left out
below. The reader says where each candidate sits — too quiet, right, too loud — which reference
it is closest to in how much it carries, what kind of company made it, in a few words of its
own, and whether it reads as a finished product site. A reading that fails leaves its candidates
unplaced, printed so, and redraws nothing.

- **Left out,** on a page the run builds whole: the site's own pages in `approved/`, so the page
  is placed by the page it is and not by its distance from them. What the directions agent
  leaves out besides, until the language is set: `docs/site/look.md` → 3a → „The craft bar is
  the measure of a direction, never its source".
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
copy and the look, before it goes on. Not where the owner's note asks for less („too loud",
„busy"), where „The craft bar" is empty, or where a screen drawn without the picture maker is
only called unfinished. Every other screen goes on as drawn, its place and the reader's reason
printed. (A language pair's floor: `docs/site/look.md` → 3 → „Then the pairs are read against
the calibration gallery".)

**A section of words alone placed so gets something to look at**, though the argument named a
line as its carrier, and a quoted line of the section's own is words too (a number, or a
testimonial the company holds, is not): a small graphic built in the page
(`docs/site/graphics.md` → „Graphics built in the page, and their motion") that shows the
section's point at a glance, as the visitor's own doing or as what they end up with, from a fact
of the product facts that bears out what the section's words say: a concrete thing, as
`docs/site/copy.md` → „The argument agent" says, or, where the argument agent could name none, the
figure, date or line of the facts the section rests on, set as a graphic; never labels, outlines
or boxes standing for the idea of it. Larger type, a panel round the words or more light behind
them leaves the section as empty as it was. The graphic holds few words, no more than the
pictures above it hold, and its words go through the copy checks as a piece's do; it shows
another part of the page's example than any other section does and is not the same module as a
neighbour's; and the three readers of „Every section's picture is seen at once" and then the
picture reader read it with the redrawn screens. One not seen at once goes, and the section stands
as its words. The close, which holds its button and what one starts with, a hero
the picked look leads with type alone, a section whose content is what the visitor came to use or
to read (a form, a tool, a price table, questions and answers, a legal text), one whose pictures
were not seen at once (above), and the footer are no such sections.

## Beside the craft bar

How finished our pictures look, and only that. Every picture of the app and every graphic built
in the page — a number on a field, a set of chips, a timeline, a diagram; a field drawn in code,
a seam and a picture of the visitor's world aside — is cropped at the judging viewport (a moving
one as its filmstrip's frames), whole, with the ground it stands on and whatever of it lies past
that ground's edge, and clear of the words beside it, since a crop of one element's box cuts a
piece laid across its ground and the reader names the cut. It is ranked among the craft bar's
product pictures and graphics (the snapshot's crops: „The craft bar, looked at"), each of which
is a picture of a product or a designed graphic rather than a company's customer photographs
alone.

- **The set.** At least `defaults.craftBar.minCrops` craft-bar crops must remain, from at least
  `defaults.craftBar.minCropSites` of the sites; where fewer do, the readings place nothing in
  that set and the report says so. Hidden among them are the **anchors**: four rejected
  pieces, drawn at random from the calibration gallery's `anchors/` folder, the ones the owner
  turned down; where fewer are filed, all of them, and the pictures the plugin ships make up the
  four, so a site's first run is placed too. The agent that cut our crops makes both
  readings' folders in one call of `design-harness blind-set`, once it has opened every crop,
  which copies, shuffles and names every picture and draws the anchors; its key stays outside
  them.
- **Two readings** (`--question rank`), each in an order and under names of its own: every
  picture from the most finished to the least with one line of reason each, any that looks cheap
  or unfinished beside the rest with exactly what makes it so (the ground, the object on it, the
  type, the spacing, the amount of text) or that none does, and for each the single change that
  would most raise it.
- **Trusted or not.** A reading is trusted when every anchor ranks below the median of the craft
  bar's pictures in it. One that is not is taken once more in a new order. Places come from the
  trusted readings alone; where none ends trusted, no place is given, and the print says the
  readers could not be trusted there, naming where the anchors landed. Readings agree with one
  another and with the owner on how the craft bar ranks above the owner's rejected pieces far
  more than on which pieces they name cheap or unfinished.
- **The place, printed.** Each piece of ours gets its place averaged over the trusted readings,
  beside the median of the craft bar's pictures averaged over the same readings: above the
  median it stands among the craft bar's better half, below it, under. It is printed with each
  reading's own place, since the readings disagree by several, the single change each named, the
  reasons for the pictures ranked above it and any cheap-or-unfinished names.

## Each section beside the craft bar

A picture ranked alone says nothing of what lies between the pieces — the section's ground, its
spacing and alignment, its type and the steps between its sizes, how much text it holds — and a
section carried by type, a number or a quote holds no piece at all. So every section of a page
is also put beside the craft bar's sections for how finished it looks, and only for that.

- **The set,** one per page at each point: every section of ours on that page (the section crops
  the section reader reads at that point, whole at the judging width), every craft-bar section
  crop (the snapshot's `section-crops/`, their floor the crops'), and four sections the owner
  has turned down for how finished they look, drawn at random from `anchors/sections/`, or all
  of them where fewer are filed. **With none filed, the readings are not run**, and the print
  says so in one line, naming how a section becomes an anchor. Made with `design-harness
  blind-set --sections`.
- **Two readings** (`--question section-rank`), trusted, taken again or left out as „Beside the
  craft bar" says.
- **The place, printed** as a piece's is. The page gets one line: how many of its sections stand
  above the craft bar's median, of how many. What is compared between two points is above or
  below the median, not the rank. At step 6 a built section's place stands beside its first
  screen's at C, where the run drew it, and beside its own at the diagnosis only where it
  carries exactly the proofs one section of the earlier page carried, under the same heading or
  the one a fix rewrote it to; every other built section — new, joined, split, narrowed — is
  named so, in those words, its places not like-for-like.

## The craft bar, looked at

The craft bar is the reference sites of `PRODUCT.md` → „The craft bar" (`config show` prints
them as `surfaces.<s>.craftBar`). The capture agent takes them into the run's craft-bar snapshot
(below, „The craft-bar store"), only the parts the run reads and the store lacks. A capture of a
site goes to no image generator. With „The craft bar" absent or empty the run looks at none:
every part below is skipped, step 4 says so, and the craft-bar readings place nothing.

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
- **Its section list** (`sections.md`): per section, what carries it (a picture, a number, a
  table, a list, a grid of cards, tabs, a timeline, a comparison, a quote, type alone), its
  parts in order and where its colour comes from (a material, an image, a gradient, a field
  drawn in code, a flat fill), with how much of the page is the calm canvas and the page's
  height at the judging width.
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
- **Its sections, cut whole** (`section-crops/`), where the gallery's `anchors/sections/` holds
  a section: every section its list names, from its heading to its last element, its box read
  with `design-harness measure --surface <s> --base <site> --pages / --select <the section's
  selector, read from the site's markup>` at the judging width, cut with `design-harness crop`
  from the homepage's full-page capture; then `section-crops/done.md`.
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
- **Its page of a kind** (`pages/<kind>/`): `docs/site/page.md` → 2b, item 7.

**What a page takes from them** is how much — how strong the sites' colour is, how much depth
they carry, how finished their pictures are —, in the run's own words, and never one site's
section list as its own. What a direction may take: `docs/site/look.md` → 3a → „The craft bar
sets how much, never what". What a composition may take: `docs/site/page.md` → 3 → „C".

## The craft bar's ambition

For the homepage job alone, which renders directions: the directions agent opens no capture or
crop of the craft bar's sites until the language is set, and learns from this file how far to go
and nothing of what any site looks like. Once the type tables and the crops, with their
filmstrips, are in, the capture agent writes `<scratchpad>/craft-bar-ambition.md`, the bar read
as a whole. It names no site, no colour value, no typeface and no move one site is known by, and
says, counted across the sites: what their heroes lead with (the product, a photograph, an
illustration, a gradient, a field drawn in code, type alone); how strong their colour is, where
it stands (none, an accent, fields, in the pictures) and what it comes from (a material, an
image, a gradient, a field drawn in code, a flat fill); whether their grounds are light or dark
and how their sections are told apart; their depth; how many sections carry a picture of the
product, and how many a number, a quote or type alone, and how finished those pictures are; how
those pictures stand (how large beside their section, framed, tilted or bare, and on what
ground); what moves and what it tells; and the range of their headline, section-heading and body
sizes and of the steps between them, from the type tables. Last, the bar's quietest site read as
a whole, named by no site and in amounts alone, never what they come from, what moves or how:
how strong its colour is, how much depth it carries and how finished its pictures are — the
floor of a round's quiet one and, under a note that asks for less, of every direction
(`docs/site/look.md` → 3a → „The craft bar sets how much, never what"). Every count of kinds
measures how much the sites carry: the directions agent reads it for how much, never for what to
take, and what moves on the sites for how well it moves, never for how much a direction must.

With it, the capture agent copies the likeness reading's references (`docs/site/look.md` → 3 →
„B. The language"): each site's first three slices, `home/index-<width>-s01.png` to `-s03.png`,
or, where its `notes.md` names one of them covered, the first three it does not, into
`<scratchpad>/likeness/references/` as `r1.png`, `r2.png` …, the folder made first with `mkdir
-p`, every path written out, and the site of each into `<scratchpad>/likeness-key.md`, outside
it.

## The craft-bar store

The captures are kept between runs, since the sites change far more slowly than runs come:
`design-harness craft-bar` keeps one capture per site per day, under the main tree's
`.design-harness/craft-bar/`, for every worktree. The store keeps captures, lists, crops and
tables, and no run's reading of them.

- **Start with** `design-harness craft-bar snapshot <scratchpad>/craft-bar --need <parts>`, the
  parts this run reads: `home` and `sections` on every run that reviews or draws a page; `crops`
  where it puts a picture of the app beside the craft bar or renders directions; `section-crops`
  where it puts the page's sections beside the craft bar's; `type` where it renders directions
  or first screens or builds; `page:<kind>` where `docs/site/page.md` → 2b, item 7 takes it.
  That copies each site's capture under `defaults.craftBar.maxAgeDays` days old into a folder
  per site and prints what each still lacks, exiting 3 while anything is (a list to take, not a
  failure).
- **Take only that,** into those folders as the section above says (`--dismiss-consent`, and any
  consent `--css` the printed notes give, reused), then run `design-harness craft-bar save` on
  the same folder, which writes what was taken back to the store.
- **A later step that needs a part the snapshot lacks** calls `snapshot` again with that part
  and `save` after. Every step reads the craft bar from the snapshot alone, so what the
  diagnosis read is what step 6 reads whatever another run saves meanwhile.
- **Crops under the floor** once no site has crops left to take: `snapshot` lists each site
  whose crops came from the store to cut every product picture its slices show again, once per
  capture, its `crops/frames` emptied first and each graphic caught in motion filmed again;
  where they stay under it, the readings place nothing. A crop left out as cut is deleted from
  the snapshot, and `save` drops it from the store. The section crops are held to the same
  floor.
- **Where the user's notes say a craft-bar site has changed,** its first `snapshot` takes it
  afresh (`--refresh <site>`).
