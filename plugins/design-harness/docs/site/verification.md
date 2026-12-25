# Checking a visual change on the site

Every visual change to the site is screenshot before it lands (`docs/site/records.md` →
„Screenshot every visual change before landing"); a site run's step 6 does it with its
readers and measures (`docs/site/core.md` → 6). This file says what to read in the
picture and how to take it. Paths written `docs/…` are under the plugin root; values —
the viewports, the dev server, the language, the framework — are the settings' and the
plugin's defaults, resolved with `design-harness config show --surface <s>`.

## What to read in the picture

**Read the picture for, on any design** — these hold whatever the composition:

- **The standing rules:** every item of the site's `PRODUCT.md` → „What binds every design
  direction" that a picture can show, read on the picture — what the owner fixed about the look,
  the item of the „Refuse" list that „What binds every design direction" carries as no brief's
  to earn, where it carries one (`docs/engine/refuse.md` → „Earning an item"), the identity's
  fixed core; and every item of the „Refuse" list the site's „Design-run instructions" ban,
  which no brief earns either (the same passage).
- **Sections and text:** the sections countable on the whole page shrunk to a thumbnail, the
  count matching the page's header comment — checked in the state `docs/site/core.md` → 1 → „The
  dev server" names; every ground and every text at its floor, measured (below, „Grounds and
  text, measured"); no horizontal scroll at any width from 320 to 1920 (`design-harness measure
  --overflow --sweep 320-1920:8`).
- **Wide windows:** every page holds its composition on a wide window: `design-harness measure
  --surface <s> --base <url> --pages <the pages> --hold --viewports <the viewports of
  surfaces.<s>.viewports.wide>` prints `holds ✓` for each, the content on one centred measure
  that a wider window only sets more ground beside (`docs/site/records.md` → „One measure"). A
  ground, a band, a field, a colour block or a picture bled to the edges stands outside it, and a
  row wider than the window shows more of itself, its things their size. A page marked `✗` where
  the build changed what it names is a miss of the fix rounds (`docs/engine/steps.md` → 6, item 4),
  the elements it names put on the measure, a fix of how the page is laid out and not a change to
  its look; one already `✗` before the build is reported. With `surfaces.<s>.viewports.wide` empty
  the check is skipped, and the report says so.
- **Lightness and colour vision:** the page's captures at the judging viewport seen through
  `design-harness vision <png>...` (in lightness alone, and as the two red–green deficiencies see
  them): what leads, the button and each state a piece shows (a selected tab, a status, a chart's
  series) still read and are told apart in every view; a ground's edge against what it sits on is
  „Sections and text"'s, held to its floor as on any build. One that only hue carries is fixed where
  the run itself drew the thing, and otherwise reported with the view that shows it
  (`docs/site/core.md` → 6, which runs this check and the next two) — on a page made whole a miss of
  the fix rounds, as are the misses of the next two (`docs/engine/create.md` → „No flaw is left for
  the owner").
- **Strong colours:** text and a thin line on a strong colour (OKLCH chroma 0.10 or more) are
  never a second strong hue, whose edge flickers whatever the ratio, and two strong fields that
  meet side by side clear the ground floor against each other, so they differ in lightness and
  not in hue alone — the colour pairs the build added or set on a new ground measured with
  `design-harness contrast` (`docs/site/core.md` → 6). A text or thin-line pair marked `hues ✗`,
  and two strong fields side by side under the floor, are reported with the line `contrast`
  printed, as above. A field that sits on another is not this bullet's: „Sections and text"
  holds every ground to its floor against what it sits on, as on any build.
- **Loud colour:** on each screen of each capture at the judging viewport, loud colour covers at
  most half of it, and no running text (more than two lines) sits on a loud ground
  (`docs/site/look.md` → 3a → „Loud colour is spent, never spread") — the captures read with
  `design-harness glare`, the text pairs with `design-harness contrast`'s `running text` mark
  (`docs/site/core.md` → 6). A screen marked ✗, and a text pair of running text marked `running
  text ✗`, are reported with the line the tool printed, as above. A loud ground the owner's
  words or `PRODUCT.md` pin, or the identity's fixed core holds, is not this bullet's miss;
  running text on it is.
- **Where two sections meet:** each seam is checked as `docs/site/graphics.md` → „Where two sections
  meet" says, from its three captures or its film.
- **Parts the scroll drives or the visitor moves:** a hero that opens into the next section, its
  stage filmed with `--scroll-frames 8` at each of the surface's viewports, prints a hold of between
  `1.50` and `3.00 screens` and no `(STALLS)` (a `(not judged: …)` in its place is no miss, and is
  named in the report), and `held for 0 px` and `still at rest` with `--reduced-motion`, its first
  frame at every width the hero filling the window, its words whole, any picture in an opening
  readable, its opening widening by similar steps from frame to frame and never across hero words it
  is not made of, its next section whole in every frame taken between 0.85 of the hold and its end
  (`docs/site/graphics.md` → „A hero that opens into the next section"); any other part the scroll
  changes, and a part the visitor moves, as „Motion of any other kind" there checks it. One that
  misses where the build made it is a miss of the fix rounds (`docs/engine/steps.md` → 6, item 4).
- **Pictures of the app:** labels readable at every width, no ellipsis or clipped text (a row's
  neighbour cut by the window's edge aside); cropped alone (a result of the product, with its
  section's heading and lead), the piece still makes sense; a document drawn is its template's text
  with the demo account's data, no placeholder, no row invented, and a real one or an example stands unchanged.
  Composed captures at their band: `docs/site/app-pictures.md` → „The scale, measured".
- **Generated pictures:** no lettering but the short words lying in the scene that the picture's
  sources record lists, each read letter by letter on the render (`docs/site/graphics.md` → „A
  generated picture of the app"); no person presented as a customer, a colleague or a real
  customer's business.
- **A depth picture** (`docs/site/pictures.md` → „Depth pictures"): its three shots as the
  pointer crosses it and its film under reduced motion, judged as that section's
  „Checked" says.
- **The page's language** (`surfaces.<s>.language`) everywhere: nothing in another language; every
  letter the language preset lists among its diacritics drawn on every label (the face
  carries the preset's `glyphSubset`, `docs/site/records.md` → „The glyph subset gates a
  new typeface"); non-breaking spaces where the preset's `nbspRules` put them
  (`design-harness nbsp-diff` after a full-file rewrite); the language's longest words
  checked at every width.
- **What the site's `PRODUCT.md` → „Design-run instructions" add under step 6** —
  checks of the project's own (a tool's result inside the first screen, a build check of
  its own) — read with the rest.

**Read the picture for today's look** — these describe the site as built; a build that changes
one rewrites its record with it, and a page's composition or a redrawn picture is not held to
them:

- **Each page and block against its header comment** — the page's, its layout's and
  each block's component: what it holds, in which order, its sizes, insets, gaps and
  ground ratios, and how it stacks on a phone, measured with `design-harness measure`
  at the judging viewport, at each of `surfaces.<s>.viewports.owner` and at the phone
  viewport.
- **One frame on every page:** the faces at their roles (`DESIGN.md`'s typography); the
  same canvas, header and footer on the page measure; the header's logo and button on
  the same edges as every block below, at the judging width, the owner's widths and the
  wide widths (`docs/site/records.md` → „One measure").
- **The pieces:** nothing under the floor `DESIGN.md` sets for a piece's words but the
  words inside a generated picture, which scale with it; each cropped alone still says
  what it shows, and each holds up beside the pieces it shares the page with, one
  finish; a piece laid across a tile's or a card's edge whole, its box clear of the edge.
- **Colour:** no colour outside the tokens (`docs/site/records.md` → „A locked
  palette"); each colour at the one job `IDENTITY.md`'s palette gives it.

## Grounds and text, measured

Every ground — a panel, a band, a field, a photograph — holds its floor against what it sits on at
its lightest point, and every text its floor at the pixel under it that it contrasts least with (the
lightest, under white; the floors are `PRODUCT.md`'s perception checks, its accessibility floor for
small text): measured, never judged by eye, with `design-harness lightest-pixel --surface <s> <png>
<x> <y> <w> <h> [refHex] --stats --grid N` on the ground's region — the objects on it hidden through
`design-harness mock-shots --css`, a panel's rounded corners left out of the region — and
`design-harness contrast` on the colour pairs. A photograph's exposure (`docs/site/pictures.md` →
„Photographs") is checked so on the built page, and the white text laid over it at the lightest
pixel under that text. Words laid over a video section's loop, and what is drawn over it to be read,
are measured so on the built page, once for each of the eight whole frames `design-harness footage`
wrote for each cut (`<outBase>.<cut>.frames/`): the section captured with its loop hidden and that
frame shown as its still (`design-harness mock-shots --css`, the still's image pointed at the frame,
which is copied beside the poster for the capture and deleted after it), so the stylesheet's
exposure and any scrim lie over it as a visitor sees them; the one of the eight they contrast least
with is the reading (`docs/site/pictures.md` → „Video sections").

**On a picture, a film or a field drawn in code, everything read or pressed is measured, whichever
part of the page it belongs to:** the section's words, and the header's name, links and buttons
where the header stands on it, at the top and, where the header stays as the page scrolls, over each
section it crosses, down its whole height under each link. The capture hides their words
(`color:transparent`, so a button keeps its fill; a logo or an icon `visibility:hidden`) and is the
first screen, a `--slices` one, or an `--element` one with `--keep-fixed`, else it drops a fixed
header; `--stats` with the words' colour as `refHex` prints the pixel they contrast least with. A
picture that fills its box is cropped anew at every window size, so a bright thing beside a link in
one window lies under it in another: they are measured at every viewport of the surface, the owner's
and the wide ones too, and at each again in a window 150 px less tall, as a browser with its bars
open leaves (in an `--out` of its own: captures are named by width alone). One that fails is mended
so that it holds in any window, not in the one measured: by how the picture is composed, anchored or
exposed, by the text's place or colour, or by a ground of its own.

## How to take the screenshots

- **Take every screenshot with the dispatcher's capture tools**, called with `--surface
  <s>` (`docs/engine/steps.md` → 2 → „The browser"): `design-harness mock-shots` at the
  judging viewport before judging layout, at the wide viewports
  (`surfaces.<s>.viewports.wide`) for any surface that does not fill its container, at
  the owner's width (`surfaces.<s>.viewports.owner`) for any stage that grows with the
  window, and at the phone viewport for wrapping; `design-harness site-walks` for an
  interactive part. A look none of them takes is made in a named `playwright-cli`
  session of your own, `resize`d to the judging viewport first. When a head changes,
  measure its title block against its object column at the judging and the wide width
  with `design-harness measure --surface <s>`.
- **Judge every page in the state the site is designed for** — the dev server as
  `docs/site/core.md` → 1 → „The dev server" says: the proof the company holds, with a
  flag that shows sample proof off, or its samples judged as absent.
- **Every piece of the app** is looked at on its scratch page at its widths
  (`docs/site/records.md` → „Scratch pages"), then cropped alone from the page that
  shows it (does it make sense with the section's words covered?) and beside the pieces
  nearest to it on the page (one frame, so one finish); the shared blocks on theirs.
- **A framework's dev toolbar** at the foot of a dev-server capture is not the page:
  `design-harness mock-shots`, `design-harness site-walks` and the other capture tools,
  called with `--surface <s>` (`docs/engine/steps.md` → 2), hide it on every capture
  with the framework preset's `devToolbarCss`; a `playwright-cli` session of your own
  still shows it, and it is not judged there.
- **Scroll through a page before a full-page capture** (`docs/site/core.md` → 2): a piece that
  animates into view shows its rewound start until it has been in view, and a capture taken before
  it plays is not a bug. A page with a part the scroll drives is captured whole with
  `--reduced-motion` (the same passage).
- **A component's edited style that does not reach the page** (the browser's injected
  style still shows the old rules while a direct fetch of the stylesheet is current):
  `touch` the component to re-trigger hot reload before judging the screenshot; a new
  browser session alone does not clear it.
- **Spot-checks of computed style**, where a picture cannot settle it, with `design-harness
  measure --surface <s> --select <selector> --props <properties>`, never a hand-written
  `getComputedStyle` script: the faces on
  every read element and every UI element at the roles `DESIGN.md` gives them; the
  weights of the headline, the section headings and the display figures a page's header
  comment names; body at its floor and labels no smaller than theirs; the language's
  longest words against the headline's size cap; no colour outside the declared tokens
  — where the palette is locked, an off-system class emits no CSS, so a *missing*
  background is the symptom.
