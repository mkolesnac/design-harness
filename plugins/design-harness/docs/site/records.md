# The site's records, and the rules its code keeps

What a marketing site's records hold, and the rules every build keeps in the site's code. The
implementer reads it on every build. `design-harness config show --surface <s>` prints each
record's path (`surfaces.<s>.records.…`: `product` is `PRODUCT.md`, `design` `DESIGN.md`,
`identity` `IDENTITY.md`, `facts` the product facts, `calibration` the calibration gallery), in
the layout of `docs/settings.md` → „The records". Paths written `docs/…` are under the plugin
root.

## Four places, each holding one kind of thing

- **`DESIGN.md` describes the look as built, by kind, and names no code.** It says what a page
  kind, a surface kind, a picture kind, a type role and a colour role does today and what it
  leaves out, so a fix inside the look stays consistent and every description stays true when a
  page is recomposed. It binds no design direction and no redrawn picture, and names no route,
  path, class, custom property or component. Its tokens stand in its frontmatter in the DESIGN.md
  format (`docs/engine/setup.md` → „`DESIGN.md`").
- **The composition is read from the code.** What is on a page, in which order, on which measure
  and with which copy is the page's header comment (or its layout's, for pages built on one
  layout); how a shared component is used is that component's header comment. A refactor edits
  them in the same change, and they go with the page.
- **The class vocabulary is the role index** — the comment at the head of the component layer of
  the site's stylesheet, one line per role naming its classes. The same file is the token layer;
  its comments document every value and how it was measured.
- **`PRODUCT.md` → „Design-run instructions" and the files it names hold the mechanics** — how the
  site loads, builds, tests and is served, how the product's mark is drawn, where its pictures and
  their records live, its scratch pages, and which writer holds each code contract. Every file,
  route, component and class they name must exist (a folder made with its first file aside): a
  refactor that moves one fixes the sentence naming it.

**Adding a class, a token or a contract means updating the role index** (and, where a mechanic
changed, the writer's header comment, and „Design-run instructions", or the file they name, when a
writer is added or goes), **never `DESIGN.md`**, which changes only when a rule changes, and then
by kind; its frontmatter tokens change with the stylesheet's token block. A build that changes the
look rewrites `DESIGN.md`, a component's header comment and every record „Design-run instructions"
name as describing what is built, as descriptions of what now ships.

**The owner's reactions to a design never become rules.** `PRODUCT.md` holds no rule about
composition — layout, kinds of module, grounds, palette, type or kinds of picture. When the owner
rejects a design, the rejection is about that design, not a ban on the parts it was made of. It is
recorded in the run's own spec, where it binds that run only (`docs/engine/steps.md` → 5 → „The
owner's reactions stay in the run"), and as pictures in the calibration gallery. A new standing
rule enters `PRODUCT.md` only when the owner explicitly asks for one, or answers „Write it" to one
`/design-harness:lessons` proposes, in the owner's words.

## `PRODUCT.md`

The product truth a design run on the site is judged against (marker `<!--
design-harness:product-schema 1 -->`; one set up by an earlier version may carry `<!--
impeccable:product-schema 1 -->` and is read the same). It points to the product facts for what
the product does and to `DESIGN.md` for the look, and copies the detail of neither. A line a setup
had no answer for is left out, not listed as open, a trust slot aside, which is written absent. Its
sections:

- **What this file binds, and what it never holds** — as above; which pages exist is today's site,
  not fixed here.
- **What binds every design direction** — the one list every other record points to, copied whole
  into each direction's brief. Its slots:
  - the audience truths (Users, below);
  - the owner's standing rules — the few things the owner has fixed, each dated and in the owner's
    words (a logo, a theme, a wording that is never paraphrased);
  - the honesty rules (Capabilities and Constraints, Voice, the pictures' rules, and what the
    product facts say a page may not promise);
  - the perception checks (below);
  - the item of the „Refuse" list no brief earns back, where the owner holds one, carried here so
    every brief, comp prompt and design review meets it;
  - the identity's fixed core (`IDENTITY.md` → „Fixed and open"), once a build has written it.

  Else the look is a direction's to choose, as far and in the tone „Positioning" says.
- **Users** — the visitor: who they are, what moves them and what does not, how they arrive
  (search terms, a sales call, a colleague's link) and what each arrival already knows, how they
  read (seconds before scrolling, before trusting), why they buy, why they say no, and **what they
  must come to believe, in order**, by the end of the first screen and the first scroll, and at
  the page's close where they decide. The outcome a design is ranked by is named here
  (`docs/site/core.md` → 3 → Assessment A).
- **Product Purpose** — the site's job, ranked, and **the one-subject rule**: a page is about its
  product and the trust in the company behind it; every section passes one test — does it make the
  visitor more likely to trust the company or to understand what the product does for them? — and
  is cut if neither, however good it is on its own. A free tool, a feed or an article index lives
  on its own page and in the navigation.
- **Positioning** — what the product is sold as, how far the look goes from what its buyers know
  (`close` or `own`, the tone, and why), and what holds for every page.
- **Operating Context** — what the site is built with (the mechanics: „Design-run instructions",
  below), and any part a visitor works in rather than reads (a tool, a form), judged as walked
  (`design-harness site-walks`).
- **Capabilities and Constraints** — the site's language (`surfaces.<s>.language`); the product's
  stage, pointing to the product facts' „Stage" line; never claim what the app does not do (the
  product facts' „never does"); which numbers a page may print (the price, dates, the facts'
  checkable numbers, a number the product's own docs state); and **who runs the site** — the
  operator's details as setup found them and the owner confirmed, or as the owner gave them (the
  legal name, registration, address and e-mail a visitor or the market's law needs), with what the
  owner has decided the site never shows. They are a fact the site states, not proof: written
  once, set where a visitor looks for them (the footer, or a page of their own), and never a proof
  of an argument, a section of their own on the homepage or a line in its first screen. A
  company's age proves nothing: no founding year or „years in business" is a proof. An older
  `PRODUCT.md` holds them as the first item of „Trust is content", „The company, stated".

  **A product not open yet** is one whose „Stage" line says early access or a waitlist — a visitor
  can ask to use it and cannot start alone —, or, in an older file, being built or an idea. Its
  site reads as any product's site does:
  - **The present tense, everywhere.** A page says what the product does, never what it will do,
    and has no line saying that it is still being built, not finished or not available yet. A
    benefit or a capability the facts word as planned („you will …") is said in the present.
  - **The button tells the visitor where things stand.** It asks for the outcome „Users" names („a
    convinced visitor asks for early access", joins the waitlist), with nothing near it that says
    the door is open already (a licence, „open source", „free"), and no line beside it or
    elsewhere says that a visitor can start, install, sign up or buy today; a close that names the
    thing to begin with („Start with the job you just finished") says no such thing, its button
    asking for access.
  - **What stays true:** the page claims only what the facts name as a capability, and never a
    customer, a testimonial or a number the product does not have.
  - **Its pictures** show a real screen or result of the product wherever there is one that
    may be shown, and else an example (`docs/site/graphics.md` → „What is real in it").
- **Brand Commitments** — three words the visitor must come away believing; what the owner has
  fixed about the look itself, dated; and the subsections below.
- **Perception checks** any composition passes — what the visitor must be able to see, never how a
  page achieves it:
  - **A section is seen to be one before it is read:** shrink the whole page to a thumbnail, and
    the sections can be counted and the count matches the page's — the gap between two sections
    larger than any gap inside one.
  - **A ground is measured against what it sits on**, as text is against its ground: a panel, a
    band or a field differs from its parent by its floor (1.3 : 1 is the plugin's starting value),
    at its lightest point where it carries a gradient, checked by number (below); judged with
    every ground flattened to its parent, a boundary that disappears was never there. An object
    meets a ground's edge inside it, flush with it, or across it by a step the eye cannot miss,
    judged at the owner's width, where a sliver is widest.
  - **The page reads as one system:** one palette a visitor could say the meaning of, one type
    pairing through every section.
  - **Not text-heavy:** one idea per module, said in a heading and a line or two, and in fewer
    words further down, save a section that wins attention back; a longer subject gets its own page.
  - Small text at its accessibility floor on its ground (4.5 : 1).
- **Trust is content** — proof a visitor can check, four slots, each present or absent
  (`docs/site/core.md` → 2b, item 3):
  1. **Proof from peers** — named, consented testimonials, specific (what it was like before, what
     changed), each with the person's photograph where the owner gave one, and customers who
     agreed to be named (with their logos where the owner gave them), never invented (below,
     „Testimonials are real or unpublished"). Held, it has a place in every new homepage
     (`docs/site/page.md` → 3 → „Proof from peers always has a place").
  2. **A public record of expertise** — things the company has demonstrably done, shown as a
     record with dates, never as a claim.
  3. **Accountability in writing** — the guarantee in the owner's wording and the price as a plain
     fact, each stated once on a page, where the visitor decides (a free plan or trial is also
     said in the note beside the hero's button: `docs/site/page.md` → 3 → „How a line is
     said").
  4. **A human path** — a way to reach a person, and what it promises.

  **A missing slot is an item to collect, not a place to design.** The run's report names it
  (collect testimonials, publish a dated record, write the guarantee, open a way to reach a
  person) as an open item for the owner; the page is designed with the proof that exists, and no
  argument, composition or build keeps a section, a place or sample content for proof the company
  does not hold. A proof the company holds but the page does not show is a finding. Who runs the
  site is a fact, not one of these slots.
- **Voice** — the interface's copy rules the site adopts, and on top of them its discipline:
  active voice, things named by what the visitor controls; the hero's headline, read alone, tells
  a stranger in a few seconds what they get, in three to eight everyday words that name the
  concrete thing, and never opens on a problem or on what does not work; a section's heading is
  one claim of two to eight words that makes sense read alone: a thing the visitor gets or, where
  the section is about the problem, what goes wrong, said whole, which may take two short sentences,
  or, over a thing that is itself the proof once seen, its plain name, which the substance test lets
  stand; a lead says what the visitor gets in one or two short sentences, never how the product
  works; every line is written for someone who has never heard of the product, is not technical and
  gives the page a few seconds, in everyday words, one idea to a sentence, nothing hung on at its
  end; the page speaks to the visitor directly and may name the problem bluntly, and leaves out
  their evenings, moods and embarrassment, pleading, jokes and chat; a line is true where an
  ordinary customer gets what it says, and carries no condition, no exception and no word on what
  the product may leave undone; a claim stands without a footnote; no sentence threatens (a problem
  the visitor has today is no threat, a harm that awaits them without the product is one); no number
  but the price, a date or one a visitor could check. Then **every line says something**: every
  section rests on a fact of the product facts or on a slot of „Trust is content" the company holds,
  and a section whose fact is „Open — needs the owner" is an open slot, never filled with a
  stand-in; and **the substance test** on every heading, lead and caption, current and proposed — a
  line fails if it is
  1. **vague** — it names no thing the product does, and nothing in a slot of „Trust is content"
     the company holds;
  2. **unbacked** — its specifics are neither in the product facts nor in a slot of „Trust is
     content" the company holds, or the facts' „never does" rules it out;
  3. **nothing new** — the visitor learns nothing they did not know;
  4. **swappable** — it would stand unchanged on a competitor's site;
  5. **a repeat** — it restates the heading above it or the line before it;
  6. **inside** — it explains how the product works, or what the customer does on the way, to a
     visitor who has not used it, where it should say what they have at the end.

  **A line that names the visitor's problem or the result they get** is not vague for naming no
  part of the product, nor unbacked for saying it more plainly and more confidently than the
  product facts do, nor nothing new for being what the visitor already knows, nor swappable for
  being true of a competitor's product too. It fails where it rests on no frustration, belief,
  objection or benefit of the facts, where it is not true of this visitor's product or work or not
  what they want, or where it would open the site of another kind of product unchanged; and the
  line beside it names what the product does about it.

  A failing line is quoted with its replacement, or „cut — nothing needs to say this". Concrete is
  not longer: the substance goes into the nouns, not into more sentences. A picture that claims
  something shows a fact the page states.
- **Pictures — what a picture may show and claim.** The rules bind truth, never style:
  - **One glance:** a picture is understood in one glance, without reading; the first screen is
    won by its picture, a confident display line, a number or a quote, never by paragraphs, and a picture of the product shows the product in use or what it makes, real or an example the run makes, and
    never the heading over again (`docs/site/graphics.md` → „What is real
    in it"; `docs/site/copy.md` → „The argument agent"). Every kind of picture is open, in any style.
  - **The forms** a picture of the app may take — a designed piece, a generated picture of the
    app's output, and, where the project has a `ui` surface, a composed capture
    (`docs/site/app-pictures.md`), beside a real thing the product made, shown as itself where the
    product facts' „May be shown" line names it, and an example where there is none — and what the owner fixes about showing the app.
  - **The standalone test:** a piece of the app makes sense on its own — cropped from the page
    with the section's heading and lead covered (a result of the product is read with them), a stranger can still say in one sentence what it
    shows and why it helps; the reading is written down by a reader who has seen neither its
    maker's brief nor, but for that heading and lead, the page's words, and one that names a thing but not why it helps fails
    (`docs/site/readings.md` → „Every picture of the app is read blind").
  - **True to the app in what it claims, free in how it looks:** every label and state is one the
    app shows today; a designed piece may simplify, restyle and decorate in the page's palette.
    While the product is not open yet and nothing of it is at hand, every label and state is one
    the facts name, and a picture of the app shows the outcome the visitor gets, never a working
    screen (`docs/site/graphics.md` → „Every picture of the app starts as a brief" → „The
    screen").
  - **No insider words:** everything a piece shows is said in words a visitor who has never opened
    the app understands at once — no term of the trade's regulation or jargon, no name only
    someone inside the app knows; where the app's own label is one, a designed piece says the same
    thing in everyday words.
  - **A person** in a picture is never presented as a customer or a colleague unless they are one
    and consented.
  - **Moving pictures as stills first:** a generated moving picture is proposed as its still and
    its clip made only on the owner's word, save the loop of a depth picture and of a video
    section, which a run makes (`docs/site/pictures.md`); motion built in the page's own code is
    part of the design.
  - **Footage shows the real thing:** a video section's loop is the owner's own footage of the
    product's place, things or people, or, for software, the app itself at work, recorded from it
    (the owner's recording or an app reel) where „The forms" let the app be shown so; a stock or a
    generated loop shows a general scene, or a software product's visitors' own world with the app,
    where it may be shown, on or beside it, is never presented as theirs or a customer's, and never
    stands for software.
- **Evidence on Hand** — what proof exists today, and what is absent (real testimonials, counts),
  so no run invents it.
- **Product Principles** — the few the site is built on.
- **Accessibility & Inclusion** — **the accessibility floor**: who reads the site and on what
  (older laptops, phones), the body text's generous floor, small text at 4.5 : 1, and every
  surface working at the phone width.
- **The craft bar** — the sites this one's craft is held to, one URL per bullet, each with who
  picked it and when, or that it is from the plugin's list and why it suits, and the owner's reason
  where the owner gave one (`- https://example.com/ (picked by the owner, <date>)`). Empty, the run
  looks at no craft bar and says so.
- **Design-run instructions** — the project's own rules every design run of the site follows
  beyond this procedure: a rule that binds the whole run as a bullet, one that binds a step under
  a `###` heading naming it (`### 3 — Diagnose`); the site's mechanics or the files that hold
  them; and any other file of the project a run must read. Written by the owner, and by
  `/design-harness:lessons` when the owner approves a rule it proposes.

**A `PRODUCT.md` or product facts written earlier.** Setup once wrote rules into these files that
this one has replaced. A run reads them as this file states them now, changes nothing in the
project's file, and tells every agent it hands the file to:

- „every capability is planned", „a page says what the product will do, never that it does", and a
  picture's „while the product facts' „Stage" line says an idea or being built" — as „A product
  not open yet" (above, „Capabilities and Constraints");
- in Voice, „the hero's headline names what the visitor gets …, in one plain clause" or „tells a
  stranger which problem the product solves …", „a section's heading says one thing the visitor
  gets", „… is one claim …" with no word of a thing shown and „no sentence threatens", and in the
  substance test its six items standing alone, „the how only where it is the proof", a section's
  „the problem" and „it explains how the app behaves …" — as „Voice" and the substance test above;
- in the perception checks, „Not text-heavy" in other words — as above;
- in Positioning, „What holds for every argument" with what follows it, „it rests on the benefits of
  the product facts in their ranking" and „it starts from a problem the visitor has today" — as: the
  page makes the visitor want what they come for, and promises nothing the facts' „What the product
  never does" rules out;
- in Capabilities and Constraints, „no other number" after the checkable numbers — as: and none
  the product's own docs do not state;
- in the pictures' rules, „a section needs no picture to be seen" — as „One glance" above; „a real
  screen or result of the product is shown wherever there is one" — as: one that may be shown
  (`docs/site/graphics.md` → „What is real in it"); and „an abstract shape" among the pictures of
  the visitor's world — as: a photograph or an illustration;
- in the pictures' rules, „Moving pictures as stills first" without the two loops, and „Footage
  shows the real thing" without the visitors' own world — as those lines above; and „The standalone
  test" without the exception for a real thing the product made — as above;
- there too, „No invented company's website", „only where there is something real to show" and
  „nothing real to show is words" — as: what is missing is made as an example.

A rule the owner wrote in their own words, or dated as theirs, stands as written.

## `IDENTITY.md`

The look the site is built in: it binds every page from the homepage's build on. In a file an
earlier version wrote, a first line `look: …` and each `composition: …` are passed over.

- **Pages** — which pages the site has, one row each in a table: the page, its path, what it
  argues. Pages that share one body template (one page file or body layout rendering several URLs)
  share a row; pages that share only the frame's layout keep a row each. A page that is taken down
  loses its row.
- **Fixed and open** — the identity's two layers:
  - **Fixed** — what every page uses as it stands, dated, with the owner's words where they
    narrowed or widened it (a logo, the faces, an action colour, the canvas, a capture rule).
  - **Open** — today's values and examples, not a closed list: the rest of the palette, the type's
    weights and scale, shape and depth, the atmosphere, the grounds, what moves and how sections
    meet, the app's stagings, the graphic language and the picture style. A page may use them as
    they are or bring new ones; a new treatment is named in the run's report with its one job and
    read blind like everything else (`docs/site/core.md` → 3 → „The identity's open layer"), and
    once the owner keeps it, it is added as one more example. The site keeps one identity: a new
    colour keeps its one job on every page that carries it, and a value every page shares changes on
    its shared token. How much of the open layer a page carries is set by the calibration gallery's
    pictures, not by counts.
  - **What it does not set** — the arrangement, crops and words any page shows the identity in.
- **Built so far** — which pages are built in the look, one line per page (pages that share one
  body template share one), each saying whether it carries the look whole or on its frame and head
  alone.

Then the look by part, each with what is fixed and what is today's: its palette (each colour with
its value, its one job and its measured contrast, `design-harness contrast`), its type, shape and
depth, grounds and atmosphere, the look's examples of composition, motion, the app's capture rule
and stagings (`docs/site/app-pictures.md` → „The capture band"), and its graphic language and
pictures.

## `DESIGN.md`

The look as built, by kind, written by a creation's homepage build. Each named rule says how
today's look does it; a picture, a composition or a treatment a run builds is built as drawn, and
the rule is rewritten from it. Every site's `DESIGN.md` records these, whatever its look:

- **One measure.** On every page the header's edges, every block's content and the footer share two
  edges, which a ground, a picture or a row may run past; a part the look sets otherwise is named.
  What a wider window does to them, and up to which width, is the look's (`docs/site/look.md` → 3a →
  „its composition and spacing"). A page that grows does so past the judging width: its space and
  pictures (a capture within its band) with the window, by its height too; its running text and
  buttons, `clamp()`ed in `rem`, to about 1.3 times their size. One that spreads keeps its inset,
  its running text a measure.
- **Outer gaps larger than inner ones.** The gap between two blocks is clearly larger than any gap
  inside one, so the sections can be counted on the thumbnail.
- **Reduced motion.** Under the reduced-motion preference every duration and delay is zeroed, so
  whatever moves reads correctly as its final frame (an interactive element on its item chosen at
  rest, a video section or a clip as its poster), and nothing waits to be scrolled to before it
  shows.
- **Text measured where it reads worst.** Every text is measured against the ground it stands on at
  the point it contrasts least with, and every ground at its lightest against what it sits on, by
  number (`docs/site/verification.md` → „Grounds and text, measured").

## The code's rules

Kept by every build, and stated where the site keeps its mechanics, for the site's own sessions:

- **The glyph subset gates a new typeface.** Many characterful faces ship a basic Latin subset
  only. Before a face is chosen, confirm it carries the language preset's `glyphSubset`
  (`lib/languages/<language>.mjs`) — for a face from the Fontsource catalogue,
  `https://api.fontsource.org/v1/fonts/<font-id>`, whose `subsets` must include it.
- **The framework's notes.** How the rules below apply in the site's framework is in its preset's
  `notes` (`lib/frameworks/<framework>.mjs`, printed by `design-harness config show --surface <s>`
  as `surfaces.<s>.frameworkPreset.notes`), which the implementer reads with this section. A
  preset with no notes (`none`) leaves the rules as written here.
- **A locked palette.** Where the stylesheet's token block clears the CSS framework's built-in
  palette, only the declared tokens exist. A new colour is a token, documented in its comment; a
  new class goes on its role's line in the role index.
- **Islands carry no scoped styles.** An interactive island (the framework preset's `islandTag`
  wraps it in the served page) is styled through the stylesheet's component classes plus
  colour-free layout utilities, never a framework-scoped style of its own. A component styles its
  own layout in its scoped style block, reading every value through the stylesheet's custom
  properties, and never redefines a shared class; a parent that restyles a child component's
  element does it from its own scoped block, reaching the element as the framework allows.
- **Authoring U+00A0.** A non-breaking space the language preset's `nbspRules` call for is the
  U+00A0 character itself in a component's string property, never `&nbsp;`, which a property
  escapes and prints as text. The Write and Edit tools turn U+00A0 into a plain space, so it is
  written as the `\u00a0` escape inside a script expression, and after any full-file rewrite
  `design-harness nbsp-diff` lists every changed file that lost one.
- **One writer per trust fact.** A fact that copy depends on — every trust fact among them: who
  runs the site, the guarantee, the price, the quotes, the customers named, a dated record — has
  one module that writes it and one component that sets it, and no page types it. The writer's
  header comment says what reads it, what must change with it and which test holds it. A page
  states the price and the guarantee once, the note of a free start beside the hero's button
  aside.
- **Testimonials are real or unpublished.** A testimonial is real, named and consented, or it is
  not published: a fabricated review presented as genuine misleads the visitor and breaks the law
  in most markets. A customer named or a logo shown is real and consented too, or not shown. Pages
  read quotes and customers only through their one writer. No sample quote or logo stands in for
  one the company does not hold, not even for design work (`docs/site/core.md` → 1).
- **The served public folder** is served verbatim: `docs/site/pictures.md` → „Records beside,
  never in, the served folder".
- **Scratch pages** — a page of every piece of the app at its widths, a page of a shared content
  kind in every placing, a page of the shared blocks — exist for design work only: kept out of
  routing, served by a dev-only route while the dev server runs, emitted by no build and never
  linked. A new one is one more path in that route.
- **Screenshot every visual change before landing**, against the tree's dev server; what to read
  in the picture, at which widths and with which tools: `docs/site/verification.md`.

## What a new site's records hold

Setup writes them (`docs/site/setup.md` → „S2 — The records"); the homepage's build writes
`IDENTITY.md`, a stub until then, and `DESIGN.md`. **The mechanics** stand in `PRODUCT.md` →
„Design-run instructions" or a file of the site's own it names: how the site loads, builds, tests
and is served; how the product's mark is drawn in a build and in a mock; where its pictures and
their sources records live; its writers and their contracts; its scratch pages; and the code's
rules (above) as they apply to its framework, the framework preset's notes copied in.
