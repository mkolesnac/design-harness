# The site procedure — the whole site

Read by a site run whose argument names the surface alone (`<surface>`, no page) — a
whole-site run — after `docs/engine/steps.md`, `docs/site/core.md` and the route doc or
docs `docs/site/run.md` → „The files a run reads" names for the run. It holds only what a run on the
whole site adds to a run on one page: the sample of pages and its captures, the walks of
the interactive surfaces, the site-scale inventory, the structure pass and its stop, the
judgement of the sampled pages as one set, the verdict tiers and the page queue. Each
block opens with a line naming the route it joins — the page route
(`docs/site/page.md`, with `docs/site/look.md` on a run that explores the look), the
maintain route (`docs/site/maintain.md`) or both — and the step. It adds a case or a
step to those files under the same step numbers and section names, and changes no
sentence of any of them.

## The whole site (`<surface>` alone)

One picture of the whole site, so a redesign sets the site's direction once; the page
runs it queues then build on it. The judging context is the site's `PRODUCT.md`, with
its `DESIGN.md` — named by the context (`design-harness context`) and read by path — as the incumbent
look.

## Where a site run stops

Joins the stops of both routes, in step 3.

- **The site's structure** — on a whole-site run whose structure pass runs (below, „The
  structure pass"), asked as soon as the structure agent and Assessment A have both
  returned and before the argument agent is resumed with the hooks, so the arguments are
  written for the homepage the picked structure gives. The message before it prints
  today's structure and each proposed one as an indented site map (the navigation, every
  page, what the homepage carries), with what each gains the visitor, each URL that goes
  with its 301 target, and what it costs. One call, one question, „Which site
  structure?": one option per structure (two or three), named by what changes in a few
  words, the one the run recommends first and marked „(Recommended)", then „Keep today's
  structure" — which comes first and carries the mark instead where the run recommends
  no change. A change, a combination or a new round the owner asks for under „Other" (a
  finding Assessment A printed beside the structures among them) goes back to the
  structure agent, resumed with it, and comes back as the same question: a changed or
  combined structure in place of the ones it came from, a new round's two or three in
  place of all, still at most three beside „Keep today's structure", the one the run
  recommends first and marked. The stop is asked at most three times: a third „Other"
  answer is built as the owner words it, the structure agent resumed once more to write
  its 301s and costs, and nothing further is asked about it. The pick is the owner's
  word for every page it changes (`IDENTITY.md` → „Pages"). A kept structure builds
  nothing for it. Under `auto` today's structure is kept, the run goes on in it, and a
  recommended change is listed in the report as a decision-stop item, since a page that
  goes takes a public URL with it. **In a creation's whole-site run**
  (`docs/engine/create.md` → 4) the stop is not asked: a new site has no public URL to
  lose, so the structure agent's first-ranked structure is taken as the pick, its site
  map printed in the stop's place and named in the report; a word of the owner's about the
  site's pages, given before the argument agent is resumed with the pick, is taken as the
  answer the stop would have had. Where the creation replaces a site, whose pages have addresses
  to lose, the stop is asked as above.

## 2 — Capture

Joins step 2 of every whole-site run, on both routes.

- **Sample instead of a surface — one page per frame the site has.** The sample is
  the homepage (`defaults.samplePages`) and one page of each frame the site has (a page
  of each kind built on a shared layout, the price page, the trust pages, one
  article, every interactive tool) — plus the header, navigation and footer as they
  appear on any of them. A kind served by one route for many pages (an article, a tag)
  is sampled by an instance picked from the site's live routes at run time. Capture each
  at the viewports of `surfaces.<s>.viewports.default` and `surfaces.<s>.viewports.wide`
  — the first screen, a full scroll and viewport-height slices — with one command:
  `design-harness mock-shots <scratchpad> --surface <s> --base <dev server URL> --pages
  <each sampled page's path but an interactive surface's> --viewports <those viewports>
  --slices`; then the first screens again with the logo hidden, for Assessment A's
  logo-covered question (3), with a second call into a folder of their own:
  `design-harness mock-shots <scratchpad>/logo-covered --surface <s> --base <dev server
  URL> --pages <the same paths, an interactive surface's left out: it is never captured at
  rest> --viewports <the judging viewport> --css "<the logo's
  selector>{visibility:hidden!important}"` (the selector the stylesheet's role index
  names for the product's mark) — not taken on a placeholder page (`docs/site/core.md` →
  3 → „Assessment A"), nor on a new site's starter page: there is
  no design to judge, and the capture list says so in one line; and the first screen of any page
  whose hero or stage grows with the window at the owner's width as well (the first of
  `surfaces.<s>.viewports.owner`; none where that list is empty). The sample serves the
  look and the words; which pages the site has is judged from every page, by the
  structure pass (below).
- **An interactive surface in the sample is walked, never captured at rest**: each part
  the plugin's walker finds and walks — a question flow from its first question through
  every screen to the result, a form to the point of sending, never sent, each twice
  (the first option at every choice, then the last) — each screen at the judging and
  the phone viewport, in one command: `design-harness site-walks --surface <s> --base
  <dev server URL> --out <scratchpad>/walks --pages <the sample's pages>` (a form's
  sent state: `docs/site/core.md` → 2 → „The interactive parts are sequences"). A cover captured at
  rest is not a judgement of the tool behind it (`PRODUCT.md` → Operating Context). Such
  a page is captured by its walk alone: its walk's first screen stands for its first
  screen in the sample and in the site map (below, „The structure pass" → „The site
  map"); Assessment B's detector run over the sample (`design-harness detect-overlay`,
  the shared step 3) is no capture and takes it at rest, its walked-only pieces not overlaid
  (`docs/engine/assessments.md` → „Assessment B — detector and browser evidence"). Its section crops for
  Assessment A (`docs/site/core.md` → 2b, item 6) are its walk's screens at the judging
  viewport, each the part in one of its states, never a `mock-shots` capture at rest;
  a picture of the app on it shown only in a walked state is captured as that item
  says. Those screens are states of one part, not sections, so they are not put beside
  the craft bar's sections (`docs/site/core.md` → 3 → „Each section beside the craft
  bar"), at the diagnosis or at step 6: its page's set holds its other sections and its
  page's line counts those, and a page whose only section is the walked part gets no
  set and no page line. The print and the report name the walked part as not placed,
  and a page with nothing else to place is named so in that same line. What the walker could not get through is named not walked, with its reason, as
  `docs/site/core.md` → 2 says. Each walked surface also gets the shared steps'
  page-level methods (`docs/engine/methods.md`): its states are checked against the state
  catalogue (the shared step 2), and Assessment A runs the cognitive walkthrough (the
  shared step 3) on its job over the walked screens. The static pages in the sample get neither.

## 2b — The site inventory

Joins step 2b of every whole-site run, on both routes.

- **The page inventory runs at site scale** (`docs/site/core.md` → 2b). Step 2d is
  skipped as well as 2c, since the sample already holds one page per frame (2 → „Sample
  instead of a surface"), and step 2b's site inventory is answered for the site as a
  whole: where each item of the trust list that exists lives, and who runs the site,
  and whether a visitor reaches each from the navigation; each trust item `PRODUCT.md`
  writes absent named for the content to make, never given a page or a place of its own, and who runs the
  site, where it is missing, for the report's facts the site does not show
  (`docs/site/core.md` → 7); the doors each sampled page ends on, in order of commitment.
6. **A picture agent per page** (`docs/site/core.md` → 2b, item 6). On a whole-site run,
   each page holding a marked picture gets a picture agent of its own, one after another
   — save on a run that renders directions (the look exploring, with no note or a
   judgement of the look) or reworks the homepage as a page rework (with no note, or one
   about the site as a whole, while the homepage's own mode is exploring, or on a
   structure pick that changes what the homepage carries and that the owner does not
   undo with „Keep today's page": `docs/site/run.md` → „Two modes" → „On a whole-site
   run" → „The mode decides", „The owner's structure pick"), where a marked picture on another page
   goes into that page's queue entry instead (4 → „The page queue"). A whole-site run
   whose note asks for fixes, or names a kind of picture, does neither, so each of its
   pages holding a marked picture keeps a picture agent of its own. The homepage's own
   marked pictures follow `docs/site/core.md` → 2b, item 6, as on a run on one page.

## The structure pass — which pages the site has, and what each carries

Joins steps 2 and 3 of the whole-site runs named here, on both routes; its stop is „The
site's structure" (above, „Where a site run stops"), and what it builds is the
structural tier (4 → „Verdict, three tiers").

It runs on every whole-site run except one whose note is about the look alone („too
loud", „too dull") or asks for a change inside one part of the site (a kind of picture,
one section); that run keeps today's pages and skips it. A note may name a page and
still call for it („the homepage is thin and the site has too many levels"). Where it
runs, the hooks agent (`docs/site/page.md` → 3 → „Hooks", a file such a run reads from
step 0: `docs/site/run.md` → „The files a run reads") starts beside
Assessment A, once the material agent has returned (there, „The material"), whatever the homepage's own mode, since a pick may make the homepage a
page rework; where the homepage is settled and the pick leaves what it carries as it
was, the hooks go unused with what was gathered for them — a drafted frustration and the
material's selling points are neither printed nor written into the facts; a „Read from"
line the run asked for still is —, and the report says so in one line.

- **The site map.** The capture agent reads every page's words and first screen beside
  the sample's captures, and the craft-bar sites' page sets from the header and footer
  of their homepages, taken as `docs/site/core.md` → 2b, item 7 takes them, on a
  whole-site run too; the inventory agent (step 2b), its prompt carrying the site's
  rules under `### 2 — Capture`, adds what reaches each URL from outside the site, from
  the code. Every route under `surfaces.<s>.pagesDir` that serves
  a page — not an endpoint that serves data, a feed, robots rules or a share image, and
  not a scratch page (`docs/site/records.md` → „Scratch pages"); a dynamic route (an
  article, a tag) is one kind, with one instance read. For each page: its words,
  headings and links in rendered order (`design-harness page-text --surface <s> --base
  <dev server URL> --pages <every one> --out <scratchpad>/sitemap` — an interactive
  page's words past its first screen taken from its walk), its first screen at the
  judging viewport (`design-harness mock-shots`, first screen only; an interactive
  page's as 2 → „An interactive surface in the sample is walked" says), its height at
  the judging
  width, how many clicks it lies from the homepage, and every page that links to it.
  Beside each URL, what reaches it from outside the site: links to it from the places
  the site's `PRODUCT.md` → „Design-run instructions" name as sending visitors to it
  (the product's code, its e-mails, the project's other surfaces, a map of the old
  site's redirects — a search of each for the page's path), the links an interactive
  part of the site shares (the address a result or a state is given to send or copy, read by the inventory agent from the part's code — a walk records screens, not addresses), and search where the run holds data on it — where it holds
  none, it says so and reads the page's search value from what it is about (a named
  topic, a free tool and a reference entry are searched for; a page listing other pages
  is not). Where „Design-run instructions" name no such places, the outside arrivals
  are the shared links and search alone, and the site map says so. And each craft-bar site's page set, read from
  the header and footer of its homepage in the craft bar's captures (`docs/site/core.md`
  → 2b, item 7): how many pages it splits its product across, and whether its homepage
  carries the product or sends the visitor elsewhere for it.
- **The structure agent**, isolated, started with Assessment A (on a site that is only its
  starter page, where none runs, once the site map is back: `docs/site/core.md` → 3 → „A
  site that is only its starter page is not reviewed at the diagnosis"), seeing none of the other
  agents' output and none of the user's notes. Prompt: `PRODUCT.md` (Users, Product
  Purpose with the one-subject rule, Positioning, „Trust is content" and „Capabilities
  and Constraints" → „Who runs the site"), the product facts
  (`surfaces.<s>.records.facts`: the benefits and their ranking, what the visitor has today and
  believes), the site map with each URL's outside arrivals, the craft-bar sites' page
  sets, and `docs/engine/methods.md` → „The way around" (its navigation patterns,
  taxonomy, labels and wayfinding). Today's pages are one
  structure among those it weighs, not a starting point to adjust. It asks of every
  page: does a visitor arrive at it on their own — from a search, an e-mail, a shared
  link, or a navigation label naming a question they have; does it carry something the
  visitor needs that only this page carries; does it pass the one-subject rule. A
  structure is built from the proof the company holds: a trust slot `PRODUCT.md` marks
  absent gets no page and no navigation item of its own, and a page whose only content
  would be proof the company lacks is not proposed (`docs/site/records.md` → „Trust is
  content"); who runs the site may have a page of its own, set where a visitor looks for
  it, never as a proof. A page that only lists other pages earns its place where visitors arrive at it or where it
  compares what no single page can. And of the site as a whole: how many pages the
  site's visitor (`PRODUCT.md` → Users) opens before meeting the argument's leading
  proofs; whether the homepage carries them or sends the visitor elsewhere for them;
  whether the pages split the product the way the visitor thinks of their own work or
  the way the app is built; whether pages that share one layout differ in what they
  prove.
- **It returns** today's structure as a site map (the navigation, every page with its
  depth, what it carries and what reaches it from outside), its findings, and two or
  three structures for the site, ranked by the outcome `PRODUCT.md` names. They differ
  in what the homepage carries and how many pages the product is split across, not in
  their labels alone. Each is a site map — the navigation's items, every page that
  exists, what the homepage carries and what goes to a page of its own — with every URL
  that goes and its 301 target, the code tied to a page that goes or moves (the site's
  „Design-run instructions", or the file they name for the mechanics, name each writer
  of a fact the site states, `docs/site/records.md` → „One writer per trust fact", and the
  writer's header comment what it ties to a page — a link an interactive part shares, a
  page head another file writes — with the tests that hold them), what the visitor gains
  and what it costs (`docs/site/core.md` → 3 → Assessment A, „A structural proposal").
  Today's structure is ranked with them and comes first only where each alternative
  gains the visitor less than it costs.
- **A note about structure is answered at the stop** as the shared step 0 says (a note
  outranks a finding it conflicts with): where the agent ranks today's structure first
  against such a note, the stop recommends the strongest structure that answers the note
  and says in one line why the agent ranked otherwise; where none of its structures
  answers the note, the agent is resumed once with the note before the stop.
- **The owner picks** at „The site's structure" (above, „Where a site run stops"),
  before the argument agent writes its several arguments. The pick is the structural
  tier (4 → „Verdict, three tiers"); it goes to the argument agent, to the homepage's
  directions or compositions as what the homepage carries and the header's items, and to the
  build. A pick changes what the
  homepage carries where its site map's homepage line differs from today's structure's;
  what such a pick makes of the homepage in this run is `docs/site/run.md` →
  „Two modes" → „On a whole-site run" → „The owner's structure pick". From the pick on, the homepage is argued
  and drawn in the picked structure, and where a composition draws another page's head
  (`docs/site/page.md` → 3 → „C" → „The picked composition is drawn"), it is the head of
  a page the pick keeps. Everything else the pick does is applied when the structure is
  built:
  - a page it removes, or merges into another, gets no queue entry, its page file is
    removed with `git rm` by the phase's implementer, the brief naming the file and the
    command, its path written out (`docs/engine/steps.md` → „Who does
    what"), and its changed lines
    leave the build; its readers' marks go to the queue entry of the page its content
    goes to, or, where that is the homepage being reworked or the content goes nowhere,
    are named in the report. At step 6 the orchestrator's state list names its states
    removed: its URL is read in their place — a status, not a page (`docs/engine/steps.md`
    → „Who does what") — and answers with the 301 to the target the picked structure
    gave it, a URL that does not being a miss; Assessment B's run at step 6 leaves its
    path out of `--pages`; its P1 and P2 findings are checked on the
    page its content went to, or named gone with the page where the content went nowhere;
  - a page it adds, or another is merged into (the homepage aside, reworked in this
    run), is built in the frame of the nearest page kind, carrying the content of the
    pages it replaces — its new head, lead and navigation label through the copy path
    (`docs/site/core.md` → 3 → „The copy path") — and joins the queue as a page rework. At step 6 the orchestrator's
    state list adds it where step 2's does not hold it, whole at the judging and the phone
    viewport, with no before state, so the checks of every built page (`docs/site/core.md` →
    6) read it too, and Assessment B's run at step 6 takes its path in `--pages`, as the
    implementer's detector run takes it among the pages it built. Of what they find on it,
    this run mends a certain slip, a link it broke and a loading target it missed;
    everything else, a detector finding and the body still to build included, is no miss,
    exempt as `docs/engine/steps.md` → 5 and 6 say (the plan's brief tells the implementer
    so, and it names each such finding with its rule and page), and goes into its queue entry, save in a fix or a picture this run built on the
    page itself (4 → „The page queue"), which is judged as on any page;
  - its new lines — each navigation label it adds or rewords, and the head, lead and
    label of a page it adds or merges into another — go through the copy path once,
    together, when the argument agent is resumed with the hooks and the pick
    (`docs/site/page.md` → 3 → „Several arguments on a rework") — or, where the hooks go
    unused, when it is resumed with the pick alone, right after the structure stop —, so
    step 4 prints them;
  - once the look is settled (`docs/site/records.md` → „`IDENTITY.md`" → „Pages"), each
    page line in `IDENTITY.md` → „Pages" is written at step 5 with the build, as
    `docs/site/page.md` → „Two modes" → „A settled page made a page rework" says for a
    page the structure changes.

## 3 — Diagnose

Joins step 3 → Assessment A of every whole-site run, on both routes.

- **Assessment A's structural proposals** (`docs/site/core.md` → 3 → Assessment A, „A
  structural proposal"). On a whole-site run whose structure pass runs, the page set is
  that pass's (above, „The structure pass") and A returns no structural tier: a
  wayfinding or labelling finding of its own that would change pages (the shared step
  3) is printed at the structure stop beside the structures, for the owner to name under
  „Other".
- **Assessment A judges the set as one picture**, besides its own return
  (`docs/engine/assessments.md`): with the logo covered, would a visitor take it for an established
  company or for one of the many look-alike products in its category? A table, one row per sampled
  page: what the eye lands on first, the ground, the picture and whether it reads in one
  glance, whether the page would stop a visitor and make them want to look further, and
  the door it ends on. An interactive surface gets a second row, judged for the job
  `PRODUCT.md` → Operating Context gives it.

Joins step 3 → „Argument and copy" of every whole-site run, on both routes.

- **The argument and copy agent works at site scale** (`docs/site/core.md` → 3 →
  „Argument and copy"): the homepage's argument, and every heading, lead and caption on
  the sampled pages as one table (page, lines in rendered order, „kept", or the failure
  the line has with the writer's replacement and runners-up, or „cut"), plus the cold
  read for each page's visitor sources. Lines are kept by default there too. On a run
  whose note names only pictures no writer starts: the table names each failure alone,
  and the lines go to the report as a copy run (`docs/site/maintain.md` → 3 → „What the
  owner's words change").

Joins step 3 of a whole-site rework, on the page route, through stage C to the build.

- **A whole-site rework's stages** run in the order `docs/site/page.md` → 3 → „Three
  stages" gives, the structure first, on the homepage: while the look is exploring, the
  directions are rendered on the homepage's hero and one feature section
  (`docs/site/look.md` → 3 → „B. The language"); the first screens are the homepage's,
  one per section — once settled, the composition the owner picked from the roll's comps
  (`docs/site/page.md` → 3 → „C") — and the page is built from the picked screens: the
  full homepage at the judging and the phone width, and another page's head where
  `docs/site/look.md` → „Two modes" and `docs/site/page.md` → 3 → „C" → „The picked
  composition is drawn" draw one.

## 4 — The recommendation

Both blocks join step 4 of every whole-site run, on both routes; the site-wide and
structural tiers are built at step 5.

- **Verdict, three tiers.** A **site-wide tier**: the identity (the settled look, or the
  candidate being built), the picked first screens and each change they are made of,
  each with its blast radius (every page on that frame, the site's designed pieces, and
  whatever else mirrors the site's tokens, as its „Design-run instructions" name it — a
  share image, say) — built through step 5 on the sample and carried to every other page's
  frame and head in the same session, so the site does not land in two looks
  (`docs/site/look.md` → „Two modes"), with the picked first screens as the target
  (`docs/site/core.md` → 5). A **structural tier**: the structure the owner picked at
  „The site's structure" — the navigation, pages merged, added or removed, what the
  homepage carries versus a page of its own — with its 301s, the code tied to each page
  that goes (its page file removed with `git rm`, its path written out, the brief naming
  the file and the command, which the plan gives to the phase that removes it: `docs/engine/steps.md` → „Who
  does what"), and `IDENTITY.md`'s page table. With a structure picked, this tier and the
  site-wide tier are built through one plan (the shared step 5 → „Any structural
  proposal ticked"), so the homepage drawn for the new structure and its 301s land
  together, and the plan's brief names `docs/site/core.md` → 5 for the implementer's
  reading and the surface's checks run after each phase, or each group of phases built side
  by side (`surfaces.<s>.checks`: the shared step 5); „Keep today's structure" leaves this tier empty and the site-wide tier is
  built as before. A **content tier**: the homepage's argument as settled, the
  claims the product facts do not back, the filler with its replacements, the open slots
  with their questions for the owner, and the content to make across the sampled pages
  (`docs/site/core.md` → 4), ranked by how much of the argument each item would carry.
- **The page queue**, after the three tiers: the pages that still need their own run
  once the direction lands — in the structure the build carries, so a page it removes
  leaves the queue and a page it adds or merges into another joins it as a page rework
  — ranked, handed to the user as `/design-harness:improve <surface>/<page>`
  commands — while exploring, each carrying a note that builds on the candidate („keep
  the current look and rework this page's body"); once the look is settled, each page
  whose own mode is exploring with no note, so it runs as a page rework in the picked
  composition's frame (today's frame where the owner kept today's page), and each
  settled page only with a note naming what the run found there. An interactive surface
  whose walk failed its job heads the queue as a fix run with a note naming the failure,
  followed, where its own mode is exploring, by its no-note page rework. A note that asks for something to use on
  a queued page that builds nothing in this run but the frame is an entry of its own, right
  after that page's; on any other page the run reaches it is made in this run
  (`docs/site/interactive.md` → „When it runs"). A structure
  pick that makes a settled homepage a page rework (`docs/site/run.md` →
  „Two modes" → „On a whole-site run" → „The owner's structure pick") makes the run a homepage page rework from
  the pick on, so its other sampled pages go to this queue by their own mode, as
  `docs/site/run.md` → „Two modes" → „On a whole-site run" → „The mode decides" says of such a run,
  and are not improved within today's compositions in this run — unless the owner keeps
  today's page at the homepage's compositions or first-screens stop, whose consequence
  for the other sampled pages that same passage („The owner's structure pick") states.
  On a run that renders directions or reworks the homepage as a page rework (2b, item 6,
  above), a page sent to this queue builds nothing in this run but the frame
  (`docs/site/page.md` → „Two modes"), the certain slips the proofreader finds on it at
  step 6 (`docs/site/core.md` → 6 → „Every built page is proofread"), the links the run
  broke on it (there, „The site's every link is followed"), and its shared link's picture
  taken again (there, „What stands for each page outside the site is checked") — and, on a page the structure
  pick adds or merges another into, what „Everything else the pick does" (above) says —: its changed lines and fixes go into its queue
  entry, with no copy-fit pass (`docs/site/core.md` → 3 → „The copy-fit pass"). On any
  other whole-site run — its note asking for fixes or naming a part of the site, or its
  homepage settled with no pick that changes it — what the run does is built in this
  run on every sampled page it reaches, and an exploring page's queue entry is its
  no-note page rework, to run after it; Assessment A's recompose marks on such a page go
  into that entry and draw no first screen in this run. Which marked pictures go into a page's entry: 2b,
  item 6 (above).
