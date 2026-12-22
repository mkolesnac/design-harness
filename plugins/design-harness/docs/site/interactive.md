# The site procedure — interactive elements

Read by a site run at step 5, before the spec is written (`docs/site/core.md` → 5 →
„Interactive elements"), by the agent this doc starts, and by the implementer of a build
that places an element („On the page"). It says when a section of a page gets something the
visitor can use, how it is found and made, and what it must pass to stand in place of the
section as a still.

An **interactive element** is a part of a section that answers what the visitor does with
it: the pointer moving over it, a press, a drag, a choice. A page's ordinary controls are
none — a link, a button, a menu, a form, a fold, the tabs a drawn screen is laid out in;
nor is a tool the visitor works through to a result of their own (a question flow, an
estimate), which is walked as a sequence and whose pictures are marked and redrawn as any other
(`docs/site/core.md` → 2 → „The interactive parts are sequences") — and neither is motion that plays by itself and answers nothing, or that a direction's or a composition's card named (`docs/site/core.md` → 3 → „Graphics built in the
page, and their motion").

**It is worth what is in it.** An element starts from something the product really has to
show, never from an idea for an effect. Where the product has nothing a buyer would lean in
to read, the page gets none, and that is an ordinary result; a weak one is the worst.

## When it runs

Once the run's first screens are settled — answered at their stop, or taken on
recommendation (`docs/site/core.md` → „Where a site run stops" → „The first screens") —
and before the spec is written, for the sections those screens draw and the run builds, on
the page the run is on; another page's head, or the homepage's hero, drawn to show the frame
is none of them. Nothing is asked: the run decides, and the report says what it decided and
why. The same holds under `auto`, under `--spec` (what is built here is a mock, not the page)
and in a creation. A whole-site run takes each page whose sections it draws in turn.

- **A run that draws no first screen, or builds none of them,** skips it, save for a note
  that asks for one.
- **A note that asks for one** („let people try the two prices", „make it more interactive")
  is the owner's word for it, on any run. The maker (below) is told the note: whether is
  settled, what and how are its to find, in the section the note names or, where it names
  none, in any section of the page (on a whole-site run that names no page, of the
  homepage). It stays though its glance reading fails, though its maker would not ship it and
  though the orchestrator finds it weaker than the still, the report saying so. Three things
  still end it, the report naming which: no true material for it, a metaphor, a miss of the
  check that its maker could not mend; and a run left with nothing to build by that ends as one does after the redrawn
  pictures (`docs/site/core.md` → „Where a site run stops" → „The redrawn pictures"). „Keep
  today's page", answered later than the note, holds for it too: nothing is made, and the
  report says with which note the element can be had alone.
- **A note, or a rule of the site's `PRODUCT.md`, against it** („keep it still", „no
  animation") skips it for what it names.
- **A queued page that builds nothing in this run but the frame**
  (`docs/site/whole-site.md` → 4 → „The page queue") gets none in this run: a note that asks for one there is
  an entry of its own, right after that page's, a run with that note, the report saying so.
- **An element already on the page,** known by its component's header comment, which opens on
  „Interactive element" („On the page" → „The build"), is the page's one: the maker is told of it, and makes a second only as „The place" (below) allows, or where a note
  asks for one in another section: that limit does not hold a note, and the earlier element
  stays. It is not marked to redraw for a blind reading alone (`docs/site/core.md` → 2b, item 6), and a run
  that redraws its section reads that as a note asking for one there, today's element and its
  material handed to the maker.
- **A word of the owner's while it runs** that has a screen redone, or today's page or
  section kept, drops what was made from that screen; a redone section may be taken again.

## The still

What an element replaces, and stands down for, is **the still**: the section as the run would
build it without the element. That is its picked screen; else the candidate picked for its
picture, in its mock (a stop still open for that picture is asked first); else today's
section, which the capture agent saves with `design-harness page-mock`, the lines the copy
path changed and the fixes the run builds in that section put in. Before the maker starts,
the agent that drew the mock makes it hold at the phone width where it does not — every
section whole, nothing scrolling sideways — and the capture agent takes the page at the
judging and the phone width, with today's page for the sections the mock leaves out.

## The maker

One fresh agent a page, the **interaction maker**. It finds the material, the form and the
section, and builds the element: the one who knows the material chooses the form. It is given
this doc; the sections it may take (those the run draws and builds; the one a note names; any,
where a note names none); the stills' mock with its captures; the product facts, `PRODUCT.md` and the persona
cards; the page's argument; the briefs of the pictures its sections carry; the look the
screens were drawn in (the mock's stylesheet, with the picked direction's or composition's
card where there is one, else with `DESIGN.md` and `IDENTITY.md`); the craft bar's slices of
the run's snapshot (where „The craft bar" names no site, none: it judges its drawing without
them and says so in its return); and where the product's material may be: what the product
facts' „Read from" line names, or the owner's answer where this run asked for it and the build
has yet to write it (`docs/site/page.md` → 3 → „The material") — a file, a folder, or a link, cloned as `docs/site/setup.md` →
S1 → topic 1 clones one where the run has not yet —, of it the README, the docs and
what these show or link (a picture, an example, a sample of what the product puts out), never
its code; this
repository's README, docs, examples and saved output where they are of the
product, and, with a `ui`
surface, its routes, its data and the captures the run holds of it.

### 1. The material, before any idea

It lists what the product REALLY has to show: its own screens and what it puts out (a report,
a message, a file, a result), real inputs, the states of one thing over time, the many things
it handles. It opens the files and the pictures, and notes of each what a buyer learns from
it, how many real items it holds and how it looks.

It keeps the one a buyer would lean in to read. That holds at least five real items, or two
or more states of one thing with plain differences, and each item tells the buyer something
about what they would get. If nothing does, the answer is none, with the list as its reason.
Where a note asks for one, neither the count nor the pull decides: only material that is not
true, or none at all, makes the answer none.

- **Never a metaphor, never a sample brand.** Nothing stands for something else. A picture
  that has to be worked out is useless, and a made-up shop or a symbol inside it is worked out.
  (The invented clients of a demo account are the app's own data, not a brand.)
- **True:** what it shows rests on the product facts and, where it shows the app, on the app's
  screen, each state, label and amount checked as a picture's brief is (`docs/site/core.md` → 3
  → „Every picture of the app starts as a brief"). Sample data follows from what the product
  does, is consistent with itself, and is called a sample where it could be taken for a claim.

### 2. The form follows the shape of the material

It first says in one sentence what shape the material has and what about it a buyer should
grasp: that there are so many, that it goes by itself in that order, that this sits there, that
this much becomes that much, that this spot has this fault. Then the form that shows that. A
form that hides the shape is wrong, however tidy it is.

| The material is | The buyer should grasp | Forms that show it |
|---|---|---|
| many alike things, each with its own state | how many, all looked after, each one real | a field or grid of small marks, all in view at once; the one under the pointer lights and says in a short label who it is and what is happening to it |
| steps in time, or one thing on its way | what happens when, with nobody touching it | a track or a day laid out; the visitor moves along it and the one scene changes with it |
| things that have a place | where, and what is next to what | a plan, a map, a cross-section, with its places to point at |
| an amount that depends on another | how one drives the other | a curve or a bar read off by the pointer |
| parts that go into something | what comes from where | the thing itself, its parts lit with their source |
| a few items, each needing its own line | what exactly each one says, in a line | a list whose chosen row shows its detail; tabs over one panel |

The last row is the safe one, and the commonest mistake: taken for material of another shape,
it turns a thousand things into five rows. The table is no closed list. Before it decides, the
maker sketches **two forms of different kinds** at real size with the real material, and keeps
the one that makes the buyer grasp its sentence with the words covered. It then reads the
craft bar's slices for how well-made sites draw such a thing: line, size, dimness, label,
spacing. A mark in a field is one server, one file, one order, drawn as such, never a dot
standing for an idea. The drawing may be handsome — depth, an angle, fine lines, light on the
one thing in use — and it is still the product's things under the product's names.

### 3. The place

Among the sections it may take, the one whose heading the material proves; the element takes the place of its picture. The
heading and the lead stay word for word, but for a lead that only repeats what the element now
shows, which goes as `docs/site/page.md` → 3 → „Each section makes its point to a visitor
who skims" says (in a pictures-only run, to the report instead), the cut named in the spec and printed in the report beside the element („On the
page" → „The report"), the lead taking no copy path since it only leaves
(`docs/site/page.md` → 3 → „Each section makes its point to a visitor who skims"). Nothing else in that section moves by itself. One
element a page, and a second only where another section has material of its own and of another
shape; each is then made, checked and named as the first is.

### 4. How it behaves

Limits, which the check measures where it can:

- **One frame, inside the page's column,** never the window's full width. Nothing leaves the
  frame, and nothing grows over a neighbour.
- **Finished at rest.** One item is already chosen, lit or labelled, so it reads as a whole
  picture before anyone touches it and shows that it answers, and so does every moment of its
  loop, where it plays. It needs no instruction.
- **It plays by itself only what its material does by itself,** and only while it is unused.
  Where the material has its own events (things changing state, one thing on its way), the
  element may play them, in their own order and at a pace that can be followed: the material's
  events and nothing else, no drift, glow or pulse added to look alive. Material with no events
  of its own plays nothing. A visitor always knows which mode it is in: a press, a touch or the
  keyboard's focus arriving stops it at once on what it shows, and from then it answers the visitor alone;
  it plays again no sooner than 3 s after the pointer has left the frame or the focus has gone,
  or, while it stays in view, 3 s after a scroll. A pointer passing over it or resting on it
  never stops it: the frame is wide, a pointer is on it as often by chance as by choice, and an
  element that halts under the pointer reads as broken; a page scrolled under a still pointer
  changes nothing either. It plays only while in view, and it begins at once: a visitor scrolling past gives
  it a second or two, so its first step comes within half a second of its coming into view,
  each time it comes into view again too, whatever press or touch held it, or a focus that has gone since,
  before (never its pause control, which holds it until pressed again), and the next every 2
  to 3 s. Where it plays, it stands, until its first step, on the start of what it plays,
  itself a finished moment (above), so the first step begins the story; the item chosen at
  rest is the one it stands on where it does not play, and the one the glance and the
  check's picture without script show. A pause control in its frame, a named button that Tab reaches,
  stops it until pressed again. Under reduced motion, with data saving asked for or with no
  script it stands still and whole, on the item chosen at rest (above), not at the start.
- **A step it plays by itself is told, not switched.** A use answers quickly (below), but a
  step of its loop that only switches, the next item lit and the last one dark in a fifth
  of a second, reads as a slideshow and looks cheap. What carries the step travels: the line,
  the marker or the highlight moves from the last item to the next over 600 to 1000 ms, eased
  in and out; the item it reaches lights as it arrives, the one it leaves dims as it sets off;
  the detail cross-fades, the old one out before the new one in, so the whole step is over
  in about 1.2 s. A loop that comes back to its start draws back or fades, never jumps. Its
  step is built in CSS or the Web Animations API, so the check can time it, save where the
  element is drawn in a canvas: then a step is filmed by the capture agent at „The check" item 2 (`design-harness mock-shots
  <a folder in the scratchpad> --surface <s> --base <the mock's URL; on the built page, the
  dev server's> --pages <the page's path: / on the mock> --element <its frame's selector>
  --frames 18 --frame-interval 100`, which covers its first 1.7 s, long enough for a first step
  that begins half a second in and travels a second) and timed off its frames, 100 ms apart,
  the step counted from the first frame in which the marker has left its item to the first in
  which it rests on the next; where no frame shows it at rest on the next, the step is named
  not timed in the capture agent's return and the report says so.
- **A pointer crossing it by accident startles nobody.** It tints a row or lights the one small
  mark beneath it, or reads off the point beside it. What changes the content is a press, a
  drag, or the arrow keys.
- **What a use changes is the detail, in place,** in 120 to 220 ms, a fade or a slide of at most 8 px.
  One use changes a few per cent of the window, and so does a step of its loop.
- **Quiet.** It is never the brightest or most contrasted thing on the page: a light screenshot
  on a dark page is toned to it or redrawn in its colours. One accent, on the chosen item and
  what it points at.
- **A label stands in room kept free for it,** beside or above the marks, joined by a fine line
  where it is not next to its mark; it covers no neighbour.
- **A finger can use it.** On a phone each target is at least 24 px each way: fewer marks a
  row, the marks in groups, or the nearest mark taken with a control to step on. What does not
  fit a phone is cut down for it, not shrunk, and every state the check plays can be reached
  there too.

### 5. The finish

**It tells one point, in two to four states.** A state is what the element plays by itself or
what `states.json` lists (6), not an item of its material: where the material holds more items
or stages, they stay in view, reached by use, and what is played or listed is grouped into the
two to four that carry the section's point. A visitor gives it the few seconds the section
gets and a few more only where it holds them, so a material with more stages is grouped into
the few that carry the section's point, never played one by one: each state read at a glance,
from what lights and a label of a word or three, its detail one short line, never a paragraph
or a second column of text per state. The whole loop is over in about ten seconds.

The material is cut down until every word earns its place: the few items a buyer cares about,
in plain words, a finding reworded only to lose jargon, never to claim more. Of a screen, the
part that matters, large enough to read; no text under 14 px, none faked as bars. **Where the
material has an outcome — a fault and its repair, a before and an after — the outcome is shown,
not only told.** One grid, two sizes of type, three greys, one accent. Its new words go
through the copy checks as a designed piece's do (`docs/site/core.md` → 3 → „The words inside a
designed piece are copy"): the maker writes their file, the words of every state in it and those
only a screen reader says, and runs the evaluator before its last round.

### 6. Made, and looked at hard

It copies the still's mock to `<scratchpad>/interactive/<page>-<section>/` and builds there, in HTML,
CSS, SVG, canvas and plain script alone: no new package, no new generated picture. It writes
`states.json` beside it, the two to four most telling states, each with how a keyboard
visitor reaches it (`design-harness interaction-check --help`), and serves the folder with
`design-harness static-server` (in the background, stopped before it returns).

Then at least four rounds: `interaction-check` run, the element opened at rest and in each
state at the judging, the wide and the phone viewport, and each time the same four questions.
Does a stranger see in three seconds what it is and what the product does? Would a careful
studio ship it? Does it hold beside the craft bar's, where there are any? What is the one weakest thing? That is
mended. If after that the maker would not put it on its own product's page, it says so, and
the still stays.

**It returns** the material it listed and the one it kept, the shape in its one sentence, the
two sketches and why one won, the mock with `states.json`, **the section's and the frame's CSS
selectors**, and its pause control's where it plays, the copy file with the evaluator's answer, the lead it cut under „3. The place", word for
word, where it cut one, what the check printed, and the weakest
thing left, with no praise; or none, with its reason. Beyond a note that asks for one, it is
not told that the owner likes such elements, or of a site that has them.

## The check

In this order, the maker resumed at most once for the words and once for the rest:

1. **The words.** The argument agent, resumed (on a run that started none, a fresh one given
   the argument, the product facts and `PRODUCT.md`), checks the copy file as it does a designed
   piece's; the maker rewords what fails, once. A string still failing is printed in the report
   beside the element.
2. **Use and calm.** The capture agent, resumed, serves the mock and runs `design-harness
   interaction-check --surface <s> --url <the mock> --section <its section's selector> --frame
   <its frame's> --states <its states.json> --out <scratchpad>/interactive/<page>-<section>-check`,
   with `--pause <its pause control's>` where it plays. Exit 3 is a miss. Where its steps are
   drawn in a canvas, it also films one step and times it, as „4. How it behaves" says.
3. **The glance.** The element on its item chosen at rest (the check's picture without script,
   `noscript-0-rest.png`, or a capture with `--reduced-motion`), cropped by the capture agent to its frame with some of
   the page's ground around it, is read blind as any piece is
   (`design-harness blind-read --question piece`; `docs/site/core.md` → 3 → „The built page is
   checked as a whole page, too"), by three readers. It fails where two cannot say what it shows or why it
   helps, or, while the product is not open yet and nothing of it is at hand
   (`docs/site/core.md` → 3 → „Every picture of the app starts as a brief" → „The screen"), where
   one calls it a real app piece. The readers say whether it is understood, never whether it is
   worth having.

   What 2 missed, why 3 failed and what all three stumbled over go to the maker together, once.
   Then 2 is run again into a new folder, and 3 by three fresh readers where it had failed or the
   element at rest has changed; words the mend added go through 1. An
   element that misses or fails once more is dropped, and the still stays.
4. **The orchestrator opens it**, at rest, in two of its states and without script
   (`noscript-0-rest.png`, which must stand whole), beside the still. It drops
   an element that is a metaphor, is not whole without script, hides its material's shape, or is weaker than the still it
   would replace, and says so in the report.

## On the page

- **The spec.** An element that stays is its section's target in place of the still: named
  with its mock, its `states.json`, its selectors and the still it replaces, and the lead it
  cut, where it cut one. Its check is an acceptance criterion.
  A motion of the picture it replaces leaves the spec's list of motions. Under `--spec` these go
  beside the spec with its other pictures, and with them the check's own pictures, which need
  no server to be looked at later.
- **The build.** The implementer builds it as the mock has it, in the site's own code, its
  component's header comment opening on the words „Interactive element", then the material's
  source as a picture's provenance is (`docs/site/pictures.md` → „Provenance"), and returns a `states.json` and the section's
  and the frame's selectors, with its pause control's where it plays, all the built page's.
- **Step 6.** Wherever step 6 sets the built page against a section's picked screen, or a
  piece against its pick, the element's mock stands for both; the piece has no place beside
  the craft bar from a pick, so the one it gets is information. The capture agent runs
  `interaction-check` on the built page with what the implementer returned (under `--verify` it
  first writes that for the built page, from the spec's), and where its steps are drawn in a
  canvas, films one step on the built page and times it, as „4. How it behaves" says; a miss
  is a miss of the fix rounds
  (`docs/engine/steps.md` → 6, item 4; under `--verify`, a line of the fix list). The after-run of Assessment A gets its pictures beside
  the mock's, and what the page lost of the mock is one too. The blind readings of the
  element, as a piece and, in the hero, with its headline (`docs/site/core.md` → 3 → „Beside the
  craft bar"), are information, printed in the report, and redraw nothing: its mock's glance has
  judged it. An element that
  still misses one of those two, its use or its mock, after the fix rounds does not ship: the implementer builds the still in its place as one
  last step outside the rounds, the surface's checks are run and the section is captured
  again, and what that shows is reported, not fixed (in a creation of a site, fixed:
  `docs/engine/create.md` → „No flaw is left for the owner").
- **The report** says in a line or two what the element is, the material it shows and where
  that came from, with the link to the page where the owner can try it (the check's pictures
  where the report carries no link), the lead it cut, where it cut one, and the weakest thing
  left; or, in one line, why the page
  has none — where the run was to remake one that shows what is gone and today's stays, first
  that the page still shows it, and what is untrue in it.
