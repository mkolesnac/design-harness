# Improving a site

Read by every run of `/design-harness:improve-site`, with `docs/engine/improve.md` and before the rest.
It adds to the steps of `docs/engine/steps.md` and `docs/site/core.md`, under their numbers. It
says how a run finds its pages, what it may change on them, how the whole site is judged, and how
each larger piece of work (a section, a picture, a missing proof, a missing page) is made: once,
in the look the site has.

## What may change, and what never does

- **Open to a run:** every word that states or sells (a heading, a lead, a caption, a label),
  every picture, every section and how it is composed, every fix the diagnosis asks for
  (`docs/engine/fixes.md`), and what the identity leaves open (`docs/site/core.md` → 3 → „The
  identity's open layer").
- **The look stays.** `IDENTITY.md` → „Fixed and open" → the fixed core binds every page and every
  redrawn piece. A note that judges the look of a page („cold", „crowded") is answered in the open
  layer.
- **The page's argument stays**: what it leaves the visitor believing, and its proofs in their
  order. A run makes that case better: a proof that is missing is added, one that is no longer
  true goes, a line that says nothing is replaced.
- **The page's composition as a whole stays**: its sections in their order and what each is for.
  Single sections are redrawn, never the page.

What a run finds against the argument or the composition as a whole is reported with its evidence,
left open, and so is a structural proposal (a page merged, moved or removed, a navigation item
added or taken out: `docs/site/core.md` → 0), with what the visitor gains and what it costs, save
one the owner's note asks for.

## What the owner typed

Step 0, after `docs/engine/improve.md` has the surface:

- **Nothing** — the catch-up, then the review of the whole site (below).
- **News of the product** („the yearly price is now $130", „the export is gone") — the catch-up
  alone (`docs/site/sync.md`), the news a row of its table. A fact only the owner can give (a
  stage, a benefit, a ranking, a draft confirmed) is such news.
- **The whole site** („review the whole site", „the site looks tired") — the review without the
  catch-up.
- **A page** — by its name, its path or its words („pricing", „the pricing page", `web/pricing`):
  its file under `surfaces.<s>.pagesDir`, `defaults.indexPage` being the homepage. With nothing
  more, or a judgement of the page as a whole („doesn't convince"), the run reviews that page.
- **A part of a page** — a section, a line, a picture, a kind of picture („the price card's text
  is too small"). Where the note names no page, the run finds it from the site's navigation and
  `surfaces.<s>.pagesDir`, and says which it chose; a judgement that names no page or part
  („dull", „too loud") is about the homepage.
- **A page the site does not have** („add a pricing page") — „A page that does not exist yet"
  (below).
- **A page to take down** — as `docs/site/sync.md` → Step 6 → „a page taken down" says, its visitors
  sent to the nearest page, or to the one the note names: that step's bullet, its capture, its
  commit and what it has the report name; the new words of a link that leads elsewhere through Step
  5, against the facts as they stand; then Step 7's checks of the pages, of a page taken down and of
  the links. Nothing is read of the app and no check is recorded: the note's reason („we no longer
  do it") is no news of its own, and a line of the product facts that still names the thing is
  reported, with `/design-harness:improve-site` typed alone.
- **Exports of what customers said**, by path — `docs/site/voice.md`.

A note that holds several is done in this order: exports, news, pages to take down, pages and
parts, new pages.

**What a note widens.** A note that names a part of a page has the page diagnosed whole, so that
the part is judged in its place, and builds what it asks and nothing beside it, save a certain
slip of language and what the run itself broke. Every other finding is printed and reported
open. A page reviewed, with or without a note that judges it, gets every fix its diagnosis
finds, within „What may change" (above).

## Typed alone: the catch-up, then the review

One worktree, one branch, one report. `docs/site/sync.md` is followed from its Step 0 to its Step
7; what it leaves to draw is drawn as below; the review follows, on the site as the catch-up left
it. The review takes from the catch-up the dev server and the words of every page (its Step 7),
and enters a worktree of its own only where the catch-up, having nothing to do, entered none.
Where the catch-up had nothing to build, the review takes the words of the pages it needs itself.
Where the review draws a section or a picture the catch-up left to draw, it is drawn once, for
both. The report opens with what the review built and the score, then the catch-up's part (there,
Step 8), then what needs the owner, in one list.

### What the catch-up leaves to draw

- **A picture or an interactive element that shows the app as it no longer is** — redrawn as „A
  picture, redrawn once" or „An interactive element" (below) says. Where the new one fails too,
  the old one cannot stay, since it shows what is not true: the section stands on its words, and
  the report says so.
- **A section for a new capability** — „What is missing is added" (below), on the page the
  catch-up names.

On the catch-up alone these are its only drawing: `docs/site/core.md` is read for them, and its
steps 3 to 6 are taken for these sections alone, with no review of the page and no score: step
6's Assessment A judges the drawn sections alone and reads the page's words for slips of
language.

## The whole site, reviewed

The steps are those of a run on one page, taken for a sample of the site at once.

**2 — The sample is one page per frame the site has**: the homepage (`defaults.samplePages`) and
one page of each kind built on a shared layout (the price page, the trust pages, one article,
every interactive tool), with the header, navigation and footer as they appear on any of them. A
kind served by one route for many pages is sampled by an instance picked from the site's live
routes. One command captures them at the viewports of `surfaces.<s>.viewports.default` and
`surfaces.<s>.viewports.wide`: `design-harness mock-shots <scratchpad> --surface <s> --base <dev
server URL> --pages <each sampled page's path but an interactive surface's> --viewports <those
viewports> --slices`. Then:

- the first screens once more with the logo hidden, into a folder of their own: `design-harness
  mock-shots <scratchpad>/logo-covered --surface <s> --base <dev server URL> --pages <the same
  paths> --viewports <the judging viewport> --css "<the logo's
  selector>{visibility:hidden!important}"` (the selector the stylesheet's role index names for the
  product's mark);
- the first screen of any page whose hero or stage grows with the window at the owner's width as
  well (the first of `surfaces.<s>.viewports.owner`; none where that list is empty).

**An interactive surface is walked, never captured at rest**: a cover captured at rest is no
judgement of the tool behind it. `design-harness site-walks --surface <s> --base <dev server URL>
--out <scratchpad>/walks --pages <the sample's pages>` walks each question flow from its first
question to the result and each form to the point of sending, each twice, at the judging and the
phone viewport. The walk's first screen stands for the page's first screen; its screens at the
judging viewport are the page's section crops. Its states are checked against the state catalogue
(`docs/engine/methods.md` → „The state catalogue"), and Assessment A runs the cognitive
walkthrough (there) on its job, as `PRODUCT.md` → Operating Context gives it. What the walker
could not get through is named not walked.

**2b — The inventory is the site's**, its siblings (2d) aside, since the sample already holds one
page per frame: where each item of the trust list that exists lives, and who runs the site, and
whether a visitor reaches each from the navigation; each trust item `PRODUCT.md` writes absent
named for the content to make, never given a place; the doors each sampled page ends on, in order
of commitment.

**3 — Assessment A judges the pages as one set**, besides its own return: with the logo covered,
would a visitor take the site for an established company's or for something unfinished or
ready-made? A table, one row per sampled page: what the eye lands on first, the ground, the picture
and whether it reads in one glance, whether the page would stop a visitor and make them want to look
further, and the door it ends on; an interactive surface gets a second row, judged for its job.
Differences between pages that should be one system (two buttons, two heads, a colour with two jobs)
are findings of the set.

**3 — The argument and copy agent works across the sample**: the homepage's argument, and every
heading, lead and caption on the sampled pages as one table (page, lines in rendered order,
„kept", or the failure the line has with the writer's replacement and runners-up, or „cut"), with
the cold read for each page's visitor sources. Lines are kept by default.

**4 — What is built, and how far it reaches.** Every finding on a sampled page is built in this
run. A fix to a token, a shared class, a component or the frame is built once, for every page that
uses it, and step 4 states its reach: the pages on that frame, the site's designed pieces, and
whatever else mirrors the site's tokens, as its „Design-run instructions" name it (a share image,
say). So the site never stands in two looks. Pages are built homepage first, as
`docs/engine/steps.md` → 5 slices them. **6** looks at every sampled page again, and at one page
more of each frame the run changed. The report names the pages outside the sample as not reviewed
one by one, with `/design-harness:improve-site <page>` for one the owner wants looked at.

## What the diagnosis has built

What `docs/site/core.md` → 3 returns, and what an improve run does with it, once the run is one
that builds it („What a note widens", above):

- **A section marked „fix"** — its page-local fixes are built.
- **A section marked „recompose"** — „A section, redrawn once" (below).
- **The page-level finding** (more than half of the body is one pattern) — printed with the two
  lists and reported open. The sections of the pattern that Assessment A marks to recompose are
  the ones drawn, each arranged as the others are not.
- **The header** — „fix" is built where the run reviews the whole site or the note names the
  header, since every page shares it; „rework" is drawn there as a section is (below), and counts
  as one. In a run on one page both are reported.
- **The changed lines** — those the note names and, on a page the run reviews, those a FAIL or a
  reader's flag marks; the
  report lists the ones the owner did not ask for. A run whose note names only pictures changes no
  heading or lead: what the copy path finds against the page's lines is reported.
- **A marked picture** — „A picture, redrawn once" (below). A note that names a kind of picture
  („the pictures of the app") names each picture of that kind on the pages it names, or on every
  page the run reads where it names none, and marks to redraw those the diagnosis fails (a
  reader, or a finding of Assessment A against the piece); the report names the others. A note
  that asks for all of them in so many words, or names the photographs as a kind, marks them all.
- **A section that no longer earns its place** — „What goes" (below).

Where nothing is worth changing, „good as it is" is the result, and the report says so.

## A section, redrawn once

For a section Assessment A marks to recompose, at most **three in a run**, the first in A's order,
and for every section whose note asks for another layout (how its pictures stand and what they
stand on count as layout). The marks past three go to the report with A's words and the note that
has each drawn (`/design-harness:improve-site <page>: redraw the <section> section`).

One version is drawn at C (`docs/site/core.md` → 3 → „C. The page's first screens"), once the copy
path is done, with A's words or the owner's on what is wrong. It stands in the page's order, and its
arrangement differs from its neighbours'. Its pictures are drawn in it. The readers read it blind,
it is mended once from all their words together (a picture with a stock idea, or one that misses its
heading, replaced or dropped, one of the app first drawn again from its brief:
`docs/site/readings.md` → „A section fails"), and they read it once more („The readings, and who
acts on them", there).

**It is built where they pass it; where one still fails it, today's section stays**, its
page-local fixes built, and the report shows the version that was not kept with the readers'
words. A picture marked in a section that stays is then redrawn alone (below).

**On the built page** a redrawn section or picture that is still a miss after step 6's fix rounds
is taken back: the implementer restores what stood there before the run drew it, and the report
says so.

## What is missing is added

- **A line** the diagnosis or the note asks for (an objection unanswered, a promise the page never
  states) goes through the copy path into the section that speaks of it, where the layout takes it
  as built.
- **A proof the company holds and the page omits** (a real testimonial, a dated record, the
  guarantee, the price: `docs/site/records.md` → „Trust is content") goes where the page's
  argument needs it: into the section whose claim it proves, else into a section of its own.
- **A section** — for such a proof, for a capability the catch-up found worth one, or because the
  owner's note asks for it — is argued, written and drawn as one: a message note
  (`docs/site/copy.md` → „The argument agent" → „A message note per section") placed where the
  page's case has room for it, before the close, and then „A section, redrawn once" (above),
  outside its limit of three. Where it fails, the page stays without it, and the report says so.

Nothing is added that no fact of the product facts and no trust slot backs: it goes to the
report's content to make (`docs/site/core.md` → 4), and the page keeps no place for it.

## What goes

A section, a line or a picture goes where it is untrue (the catch-up's work on a run typed alone),
where it repeats a proof another section carries better, where it is about neither the product nor
the trust in the company behind it (`PRODUCT.md` → Product Purpose → the one-subject rule), or
where the note asks. A section takes its navigation entry, its links and its header comment's line
with it, and the sections round the gap are still told apart. What the page's
argument rests on goes only where it is untrue. The report names each with the reason.

## A picture, redrawn once

For a marked picture of the app, or a marked photograph, in a section the run does not draw. The
picture agent makes one version of it, which is read blind, mended once from the readers' words (a
photograph with a stock idea, or one that misses its heading, made of another thing, a picture of
the app drawn again from its brief: `docs/site/readings.md` → „A section fails") and read again
(`docs/site/core.md` → 3 → „A picture marked to redraw"). **Passing, it is built; failing again,
today's picture stays**, and the report shows the version not kept with the reader's words. Today's
cannot stay where it claims what is not true (`PRODUCT.md`'s pictures: true to the app, a person,
footage) or shows what the app no longer does: then the section stands on its words. One that is
true and only shows its heading's point weakly stays. The report shows each new picture beside the
one it replaced.

**Photographs** marked as a set are made as one set, one of each, and each is judged in its own
section; one that fails twice leaves today's in its place, so a set is built whole or in part, and
the report says which.

## An interactive element

Made where the note asks for one („let people try the two prices"), in the section it names, or on
the homepage where it names no page, and redrawn where the note or the catch-up marks the one
there: `docs/site/interactive.md`. A run whose note asks for none adds none, save in a section it
draws.

## A page that does not exist yet

The owner's note is its brief. Nothing is asked: every choice the procedure leaves the owner is
taken as recommended.

- **It is made as a new site's pages are**, from a short request and nothing more:
  `docs/site/create.md` → „6 — The other pages", read once step 0 finds the page missing, for this
  one page beside the homepage as it is. First the run writes the two files the request names:
  `<scratchpad>/product.md`, from the product facts, by `docs/site/describe.md`, and
  `<scratchpad>/pages.md`, what this page is for, the owner's words, and the facts it needs beyond
  that. None of steps 2 to 6 is taken for it.
- **It needs something to say.** Where the product facts and the trust slots hold too little for
  it (a price list with no price, customers' stories with no customer), it is not built, and the
  report names what the owner has to give for it. A page whose only content would be proof the
  company lacks is not made (`docs/site/records.md` → „Trust is content").
- **It is joined to the site** by its builder, resumed once the page stands: its navigation entry
  where a visitor would look for it, a door from each page whose argument it carries further, in the
  form that page's doors have (most simply a line with its link), the sitemap where the site keeps
  one by hand, and its row in `IDENTITY.md` → „Pages" and „Built so far". What another page now says
  at length that belongs on it is reported, not moved.
- **It is checked once and mended once**, as `docs/site/create.md` → „7 — One check, one round"
  says, on this page and the doors to it, with one difference: the marks go to its builder, resumed,
  which has just joined the page to the site and makes its last pass too, and to no fresh agent. What
  the check finds elsewhere is reported. How commands are grouped into calls is, for the check's tools
  and for the builder, as that section and the builder's own instructions say, in a worktree too: what
  the rules of `docs/engine/steps.md` → „Who does what" say of it is left out of their prompts. Then it
  gets its last pass (`docs/site/last-pass.md`).

## 7 — The report

`docs/site/core.md` → 7 with `docs/engine/steps.md` → 7. For a site's improve run it also names:
each section and picture drawn, before beside after on one sheet; each that was drawn and not
kept, and why; each marked section past the three, with the note that has it drawn; the findings
against the argument, the composition and the site's structure, left open; and the pages not
reviewed.
