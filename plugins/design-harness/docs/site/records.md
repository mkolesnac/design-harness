# The site's records, and the rules its code keeps

What a marketing site's records hold, which record holds which kind of thing, and the
rules every build keeps in the site's code. The implementer reads it on every build
(`docs/site/core.md` → 5 → „The implementer"); setup writes a new
site's records from it („What a new site's records hold", below). The records follow
the layout of `docs/settings.md` → „The records", under the surface's records folder
(any record elsewhere named in `surfaces.<s>.recordPaths`), and `design-harness config
show --surface <s>` prints each one's path: `PRODUCT.md` (`surfaces.<s>.records.product`)
with its sections „The craft bar" and „Design-run instructions", `DESIGN.md`
(`surfaces.<s>.records.design`), `IDENTITY.md` (`surfaces.<s>.records.identity`), the
product facts (`surfaces.<s>.records.facts`), the audience records, the calibration
gallery, the copy examples and the image styles. Paths written `docs/…` are under the
plugin root.

## Four places, each holding one kind of thing

- **`DESIGN.md` describes the look as built, by kind, and names no code.** It says what
  a page kind, a surface kind, a picture kind, a type role and a colour role does today
  and what it leaves out — today's look, the palette, the pictures, motion — so a fix
  inside the look stays consistent and every description stays true when the site is
  recomposed. It binds no design direction and no redrawn picture. It names no route,
  path, class, custom property or component. Its tokens stand in its frontmatter in
  the DESIGN.md format (`docs/engine/setup.md` → „`DESIGN.md`") and change with the
  stylesheet's token block.
- **The composition is read from the code.** What is on a page, in which order, on which
  measure and with which copy is the page's header comment (or its layout's, for pages
  built on one layout); how a shared component is used is that component's header
  comment. A refactor edits them in the same change, and they go with the page.
  `DESIGN.md` describes each page kind's job and today's composition by kind, and the
  screenshot checks (`docs/site/verification.md`) point at the header comments; the
  exact order, measure, sizes and copy are the header comment's.
- **The class vocabulary is the role index** — the comment at the head of the
  component layer of the site's stylesheet, one line per role naming its classes. The
  same file is the token layer; its comments document every value and how it was
  measured.
- **`PRODUCT.md` → „Design-run instructions" and the files it names hold the
  mechanics** — how the site loads, builds, tests and is served, how the product's mark
  is drawn, where its pictures and their records live, its scratch pages, and which
  writer holds each code contract: written in the section, or in a file of the project's
  own it names (the site's own `CLAUDE.md`, say). They may name files, routes,
  components and classes, and every one must exist, or be a folder that is made when its
  first file is written (a new site's served pictures, their sources records, its image
  styles): a refactor that moves a file fixes the sentence naming it.

**Adding a class, a token or a contract means updating the role index** (and, where a
mechanic changed, the writer's header comment, and „Design-run instructions" — or the
file they name — when a writer is added or goes), **never `DESIGN.md`.** `DESIGN.md` changes only when a rule changes,
and then the rule is written by kind; its frontmatter tokens change with the
stylesheet's token block. A build that changes the look rewrites `DESIGN.md`, a
component's header comment and every record „Design-run instructions" name as
describing what is built, as descriptions of what now ships (`docs/site/core.md` → „What the site
adds to the shared steps" → 5).

**The owner's reactions to a design never become rules.** `PRODUCT.md` holds no rule
about composition — layout, kinds of module, grounds, palette, type or kinds of
picture. When the owner rejects a design, the rejection is about that design, not a ban
on the parts it was made of: the same parts may work in another composition. A run
records the owner's reactions in its own spec, where they bind that run only, and as
pictures in the calibration gallery (`surfaces.<s>.records.calibration`,
`docs/engine/steps.md` → 5 →
„The owner's reactions stay in the run"). A new standing rule enters `PRODUCT.md` only
when the owner explicitly asks for one — or answers „Write it" to one
`/design-harness:lessons` proposes (`docs/engine/steps.md` → 8) —, in the
owner's words.

## `PRODUCT.md`

The product schema (marker `<!-- design-harness:product-schema 1 -->`; a `PRODUCT.md` set up
by an earlier version carries `<!-- impeccable:product-schema 1 -->`, from Impeccable's format
the schema was derived from, and is read the same): the product
truth a design run on the site is judged against. It points to the product facts for
what the product does and to `DESIGN.md` for the look, and copies the detail of
neither. Its sections:

- **What this file binds, and what it never holds** — as above; and that it does not fix
  the site's pages: which pages exist is today's site, which a whole-site run's structure
  pass may change (`docs/site/whole-site.md`).
- **What binds every design direction** — the one list every other record points to,
  copied whole into each direction's brief. Its slots:
  - the audience truths (Users, below);
  - the owner's standing rules — the few things the owner has fixed, each dated and in
    the owner's words (a logo, a theme, a wording that is never paraphrased);
  - the honesty rules (Capabilities and Constraints, Voice, the pictures' rules, and
    what the product facts say a page may not promise);
  - the perception checks (below);
  - the item of the „Refuse" list no brief earns back, where the owner holds
    one, carried here so every brief, comp prompt and design review meets it;
  - the identity's fixed core, once the look is settled (`IDENTITY.md` → „Fixed and
    open"; while the look is explored it binds nothing).

  Everything else about the look is a direction's to choose.
- **Users** — the visitor: who they are, what moves them and what does not, how they
  arrive (search terms, a sales call, a colleague's link) and what each arrival already
  knows, how they read (seconds before scrolling, before trusting), why they buy, why
  they say no, and **what they must come to believe, in order**, by the end of the first
  screen and the first scroll, and at the page's close where they decide. The outcome a
  design is ranked by is named here (`docs/site/core.md` → 3 → Assessment A).
- **Product Purpose** — the site's job, ranked, and **the one-subject rule**: a page is
  about its product and the trust in the company behind it; every section passes one
  test — does it make the visitor more likely to trust the company or to understand what
  the product does for them? — and is cut if neither, however good it is on its own. A
  free tool, a feed or an article index lives on its own page and in the navigation.
- **Positioning** — what the product is sold as; today's homepage argument as one
  candidate while the homepage is explored; what holds for every argument.
- **Operating Context** — what the site is built with (the mechanics: „Design-run
  instructions", below), and any part a visitor works in rather than reads (a tool, a
  form), judged as walked (`design-harness site-walks`).
- **Capabilities and Constraints** — the site's language (`surfaces.<s>.language`); the
  product's stage, pointing to the product facts' „Stage" line (below, „A product not
  open yet"); never claim what
  the app does not do (the product facts' „never does"); one writer per fact (below);
  which numbers a page may print (the price, dates, the facts' checkable numbers, a number
  the product's own docs state); and
  **who runs the site** — the operator's details as setup found them and the owner
  confirmed, or as the owner gave them (the legal
  name, registration, address and e-mail a visitor or the market's law needs), with
  what the owner has decided the site never shows. They are a fact the site states, not
  proof: written once (below, „One writer per trust fact"), set where a visitor looks
  for them (the footer, or a page of their own), present or missing in the site
  inventory (`docs/site/core.md` → 2b, item 3), and never a proof of an argument, a
  section of their own on the homepage or a line in its first screen. A company's age
  proves nothing: no founding year or „years in business" is a proof. A `PRODUCT.md`
  written before this line existed holds them as the first item of „Trust is content",
  „The company, stated", which is read as this line.

  **A product not open yet** is one whose „Stage" line says early access or a waitlist —
  a visitor can ask to use it and cannot start alone —, or, in a file written earlier,
  being built or an idea. Its site reads as any product's site does:
  - **The present tense, everywhere.** A page says what the product does, never what it
    will do, and has no line saying that it is still being built, not finished or not
    available yet. A benefit or a capability the facts word as planned („you will …") is
    said in the present.
  - **The button tells the visitor where things stand.** It asks for the outcome
    „Users" names („a convinced visitor asks for early access", joins the waitlist), with
    nothing near it that says the door is open already (a licence, „open source", „free"), and no line beside it or elsewhere says that a
    visitor can start, install, sign up or buy today; a close that names the thing to begin
    with („Start with the job you just finished") says no such thing, its button asking for
    access.
  - **What stays true:** the page claims only what the facts name as a capability, and
    never a customer, a testimonial or a number the product does not have.
  - **Its pictures** show a real screen or result of the product wherever there is one
    (`docs/site/core.md` → 3 → „Every picture of the app starts as a brief" → „The
    screen").
- **Brand Commitments** — three words the visitor must come away believing; what the
  owner has fixed about the look itself, dated; and the subsections below.
- **Perception checks** any composition passes — what the visitor must be able to see,
  never how a page achieves it:
  - **A section is seen to be one before it is read:** shrink the whole page to a
    thumbnail, and the sections can be counted and the count matches the page's — the
    gap between two sections larger than any gap inside one („Outer gaps larger than
    inner ones", below).
  - **A ground is measured against what it sits on**, as text is against its ground: a
    panel, a band or a field differs from its parent by its floor (1.3 : 1 is the
    plugin's starting value), at its lightest point where it carries a gradient, checked
    by number (`docs/site/verification.md` → „Grounds and text, measured"); judged with
    every ground flattened to its parent, a boundary that disappears was never there. An
    object meets a ground's edge inside it, flush with it, or across it by a step the eye
    cannot miss, judged at the owner's width, where a sliver is widest.
  - **The page reads as one system:** one palette a visitor could say the meaning of,
    one type pairing through every section.
  - **Not text-heavy:** one idea per module, said in a heading and a line or two, and in fewer
    words the further down the page; a subject that needs more words gets its own page.
  - Small text at its accessibility floor on its ground (4.5 : 1).
- **Trust is content** — proof a visitor can check, four slots, each present or absent
  (`docs/site/core.md` → 2b, item 3):
  1. **Proof from peers** — named, consented testimonials, specific (what it was like
     before, what changed), each with the person's photograph where the owner gave one, and
     customers who agreed to be named (with their logos where
     the owner gave them), never invented (below, „Testimonials are real or
     unpublished"). Held, it has a place in every new homepage argument (`docs/site/page.md` →
     3 → „Proof from peers always has a place").
  2. **A public record of expertise** — things the company has demonstrably done, shown
     as a record with dates, never as a claim.
  3. **Accountability in writing** — the guarantee in the owner's wording and the price
     as a plain fact, each stated once on a page, where the visitor decides (a free plan or
     trial is also said in the note beside the hero's button: `docs/site/page.md` → 3 → „The
     promise first, said plainly").
  4. **A human path** — a way to reach a person, and what it promises.

  **A missing slot is an item to collect, not a place to design.** The run's report
  names it (collect testimonials, publish a dated record, write the guarantee, open a
  way to reach a person) as an open item for the owner; the page is designed with the
  proof that exists, and no argument, composition or build keeps a section, a place or
  sample content for proof the company does not hold. A proof the company holds but the
  page does not show (a real testimonial left off) is a finding. Who runs the site is a fact, not one
  of these slots („Capabilities and Constraints", above).
- **Voice** — the interface's copy rules the site adopts, and on top of them its
  discipline: active voice, things named by what the visitor controls; the hero's
  headline, read alone, tells a stranger in a few seconds what they get, in three to eight
  everyday words that name the concrete thing, and never opens on a problem or on what does
  not work; a section's heading is one claim of two to eight words that makes sense read
  alone: a thing the visitor gets or, where the section is about the problem, what goes wrong,
  said whole, which may take two short sentences; a lead says what the visitor gets in one or
  two short sentences, never how the product works; every line is written for someone who has
  never heard of the product, is not technical and gives the page a few seconds, in everyday
  words, one idea to a sentence, nothing hung on at its end; the page speaks to the visitor
  directly and may name the problem bluntly, and leaves out their evenings, moods and
  embarrassment, pleading, jokes and chat; a line is true where an ordinary customer gets what
  it says, and carries no condition, no exception and no word on what the product may leave
  undone; a claim stands without a footnote; no sentence threatens (a problem the visitor has
  today is no threat, a harm that awaits them without the product is one); no number but the
  price, a date or one a visitor could check. Then **every line says something**: every
  section rests on a fact of the product facts or on a slot of „Trust is content" the company
  holds, and a section whose fact is „Open — needs the owner" is an open slot, never filled
  with a stand-in; and **the substance test** on every heading, lead and caption, current and
  proposed — a line fails if it is
  1. **vague** — it names no thing the product does, and nothing in a slot of „Trust is
     content" the company holds;
  2. **unbacked** — its specifics are neither in the product facts nor in a slot of
     „Trust is content" the company holds, or the facts' „never does" rules it out;
  3. **nothing new** — the visitor learns nothing they did not know;
  4. **swappable** — it would stand unchanged on a competitor's site;
  5. **a repeat** — it restates the heading above it or the line before it;
  6. **inside** — it explains how the product works, or what the customer does on the way, to
     a visitor who has not used it, where it should say what they have at the end.

  **A line that names the visitor's problem or the result they get** is not vague for
  naming no part of the product, nor unbacked for saying it more plainly and more
  confidently than the product
  facts do, nor nothing new for being what the visitor already knows, nor swappable for being true of a
  competitor's product too. It fails where it
  rests on no frustration, belief, objection or benefit of the facts, where it is not true
  of this visitor's product or work or not what they want, or where it would open the site of another
  kind of product unchanged; and the line beside it names what the product does about it.

  A failing line is quoted with its replacement, or „cut — nothing needs to say this".
  Concrete is not longer: the substance goes into the nouns, not into more sentences. A
  picture that claims something shows a fact the page states.
- **Pictures — what a picture may show and claim.** The rules bind truth, never style:
  - **One glance:** a picture is understood in one glance, without reading; the first
    screen is won by its picture, a confident display line, a number or a quote, never
    by paragraphs, and a section needs no picture to be seen. Every kind of picture is
    open, in any style.
  - **The forms** a picture of the app may take — a designed piece, a generated picture
    of the app's output, and, where the project has a `ui` surface, a composed capture
    (`docs/site/app-pictures.md`) — and what the owner fixes about showing the app.
  - **The standalone test:** a piece of the app makes sense on its own — cropped from
    the page with the section's heading and lead covered, a stranger can still say in
    one sentence what it shows and why it helps; the reading is written down for every
    candidate by a reader who has seen neither its maker's brief nor the page's words, and
    one that names a thing but not why it helps fails (`docs/site/core.md` → 3 → „The
    built page is checked as a whole page, too").
  - **True to the app in what it claims, free in how it looks:** every label and state is
    one the app shows today; a designed piece may simplify, restyle and decorate in the
    page's palette. While the product is not open yet („Capabilities and Constraints",
    above) and nothing of it is at hand,
    every label and state is one the facts name, and a picture of the app shows the
    outcome the visitor gets, never a working screen (`docs/site/core.md` → 3 →
    „Every picture of the app starts as a brief" → „The screen").
  - **No insider words:** everything a piece shows is said in words a visitor who has
    never opened the app understands at once — no term of the trade's regulation or
    jargon, no name only someone inside the app knows; where the app's own label is one,
    a designed piece says the same thing in everyday words.
  - **A person** in a picture is never presented as a customer or a colleague unless
    they are one and consented.
  - **Moving pictures as stills first:** a generated moving picture is proposed as its
    still and its clip made only on the owner's word, save the loop of a hero's depth
    picture and of a video section, which a run makes (`docs/engine/steps.md` → 4 → „What
    the run decides itself" → „A generated moving picture is built as its still";
    `docs/site/pictures.md` → „Depth pictures", „Video sections"). A `PRODUCT.md` that
    still has this line word for word as setups wrote it before, without either loop or
    without the video section's, is read the same; one the owner
    worded binds as worded;
    motion built in the page's own code is part of the design.
  - **Footage shows the real thing:** a video section's loop is the owner's own footage of
    the product's place, things or people, or, for software, the app itself at work,
    recorded from it (the owner's recording or an app reel) where „The forms" let the app be
    shown so; a stock or a generated loop shows a general scene, or a software product's
    visitors' own world with the app shown on the same ground, is never presented as theirs
    or a customer's, and never stands for software (`docs/site/pictures.md` → „Video
    sections", „App reels"). A `PRODUCT.md` that still has this line word for word as
    setups wrote it before, without the visitors' world, is read the same; one the owner
    worded binds as worded.
- **Evidence on Hand** — what proof exists today, and what is absent (real testimonials,
  counts), so no run invents it.
- **Product Principles** — the few the site is built on.
- **Accessibility & Inclusion** — **the accessibility floor**: who reads the site and
  on what (older laptops in bright rooms, phones), the body text's generous floor, small
  text at 4.5 : 1, and every surface working at the phone width.
- **The craft bar** — the sites this one's craft is held to, one URL per bullet, each
  with who picked it and when, and the owner's reason where the owner gave one
  (`- https://example.com/ (picked by the owner, <date>)`): the one list of them
  (`design-harness config show` prints it as `surfaces.<s>.craftBar`), read by
  `design-harness craft-bar`, the run's look at the craft bar (`docs/site/core.md` → 3),
  the section lists (`docs/site/core.md` → 2b, item 7) and the register of a run's
  arguments (`docs/site/page.md` → 3 → „The register"). Empty, the run looks at no
  craft bar and says so.
- **Design-run instructions** — the project's own rules every design run of the site
  follows beyond this procedure: a rule that binds the whole run as a bullet, a rule
  that binds one step under a `###` heading naming the step (`### 3 — Diagnose`). The
  engine reads it at step 0 and holds it through the run (`docs/engine/steps.md` → 0);
  it holds the site's mechanics or names the files that do („Four places", above), and
  the other files of the project a run must read. Written by the owner, and by
  `/design-harness:lessons` (`docs/engine/steps.md` → 8) when a lesson of the
  session is a project-specific procedural rule the owner approves.

**A `PRODUCT.md` or product facts written earlier.** Setup once wrote rules
into these files that this one has replaced. A run reads them as this file states them now,
changes nothing in the project's file for it, and says so in the prompt of every agent it
hands the file to:

- „every capability is planned", „a page says what the product will do, never that it
  does", and a picture's „while the product facts' „Stage" line says an idea or being
  built" — as „A product not open yet" (above, „Capabilities and Constraints");
- in Voice, „the hero's headline names what the visitor gets …, in one plain clause", „a
  section's heading says one thing the visitor gets" and „no sentence threatens", „tells a stranger
  which problem the product solves or what they get, in one sentence of three to ten everyday
  words", with the substance test's six items standing alone, „the how only where it is the
  proof", a section's „the problem" and „it explains how the app behaves to a visitor who has
  not seen it" — as „Voice" and the substance test above;
- in the perception checks, „a subject that needs more words gets its own module or its own
  page" — as: it gets its own page;
- in Positioning, „it rests on the benefits of the product facts in their ranking" and „it starts
  from a problem the visitor has today" — as: it promises the one finished thing the visitor
  comes for, answers what bothers them today after it, and rests on the facts' benefits;
- in Capabilities and Constraints, „no other number" after the checkable numbers — as: and
  none the product's own docs do not state.

A rule the owner wrote in their own words, or dated as theirs, stands as written.

## `IDENTITY.md`

The look the site is built in, and the mode the procedure reads it in.

**Line 1 is the look's mode**: `look: exploring` or `look: settled <date>`, with the
owner's words and the date on the line under it once settled. The modes form one
machine: a new site starts `exploring`; every look built while exploring is a candidate;
the owner settles it only when asked at the end of a run that built a candidate
(`docs/site/settle.md`'s question, asked by the run), or by picking it at the language sheet of a
creation, which settles it once the homepage is built (`docs/engine/create.md` → 5); either writes `look:
settled <date>`; only the owner's call for a new design language, or their having a creation replace the site
(`docs/engine/create.md` → 2b), writes `exploring`
again (`docs/site/run.md` → „Two modes"). What each mode lets a run do: `docs/site/run.md` → „Two modes".

**Pages** — once the look is settled, each page has a mode of its own for what stands
above the fixed core, `composition: exploring` or `composition: settled <date>`, one row
per page in a table (page, path, mode); pages that share one body template (one page
file or body layout rendering several URLs) share one row, pages that share only the
frame's layout keep a row each, and a page with no row is `composition: exploring`. Which pages exist is not part of the
identity: a whole-site run's structure pick updates the table — a page that goes loses
its row, and a page it adds, a page another is merged into, or a homepage whose share of
the product it changes is `composition: exploring` until the owner settles it, split out
of a shared row where only it changes. A change to the navigation alone reaches every
page as a frame change and sets no row back.

**Fixed and open** — the identity's two layers:

- **Fixed** — what every page uses as it stands once the look is settled, dated with the
  owner's words each time the owner narrows or widens it (a logo, the faces, an action
  colour, the canvas, a capture rule).
- **Open** — today's values and examples, not a closed list: the rest of the palette,
  the type's weights and scale, shape and depth, every page's composition, the
  atmosphere, the grounds, the app's stagings, the graphic language and the picture
  style. A page may use them as they are or bring new ones; a new treatment is named in
  the run's report with its one job and judged blind beside the craft bar
  (`docs/site/core.md` → 3 → „The identity's open layer"), and once the owner keeps it,
  it is added as one more example. The site keeps one identity: a new colour keeps its
  one job on every page that carries it, and a value every page shares changes on its
  shared token. How much of the open layer a page carries is set by the calibration
  gallery's pictures, not by counts.
- **What it does not set** — the arrangement, crops and words any page shows the
  identity in.
- **Built so far** — which pages are built in the look, one line per page (pages that
  share one body template share one), each saying whether it carries the look whole —
  its body as well as its frame and head — or its frame and head alone.

Then the look itself by part, each with what is fixed and what is today's: its palette
(each colour with its value, its one job and its measured contrast,
`design-harness contrast`), its type, shape and depth, grounds and atmosphere, the
look's examples of composition, motion, the app's capture rule and stagings (where
the project has a `ui` surface, its band: `docs/site/app-pictures.md` → „The capture
band"), and its graphic language and pictures. On a brand-new site it is a stub: line 1
`look: exploring` and an empty Pages section.

## `DESIGN.md`

The look as built, by kind, in the DESIGN.md format (`docs/engine/setup.md` →
„`DESIGN.md`") — optional on a brand-new
site, written by the first build that builds a look. Each named rule says how today's
look does it; a picture of the app, a composition or a treatment the owner picks is
built as picked, and the rule is rewritten from it once built. Every site's `DESIGN.md`
records these, whatever its look:

- **One measure.** One measure on every page: the header's edges, every block's content
  and the footer share its two edges. The root size is fixed at every width, so the page
  does not scale with the window: on a wide window the content stays on the measure and
  the canvas, or a video section's ground (`docs/site/pictures.md` → „Video sections"),
  shows at each side; a ground, a band, a field, a colour block or a picture bled to the
  edges may run to the window's edges, what stands on it keeps to the measure. Measured with `design-harness measure --hold` at
  the wide viewports (`docs/site/verification.md` → „Wide windows").
- **Outer gaps larger than inner ones.** The gap between two blocks is clearly larger
  than any gap inside one, so the sections can be counted on the thumbnail (the
  perception check, above).
- **Reduced motion.** Under the reduced-motion preference every duration and delay is
  zeroed, so whatever moves reads correctly as its final frame (an interactive element on its
  item chosen at rest: `docs/site/interactive.md` → „The maker" → „4. How it behaves"; a video section or a clip
  stands as its poster: `docs/site/pictures.md` → „Video sections"), and nothing waits to be
  scrolled to before it shows.
- **Text measured at the lightest point.** Every text is measured against the ground it
  stands on at the ground's lightest point, and every ground against what it sits on, by
  number (`docs/site/verification.md` → „Grounds and text, measured").

## The code's rules

Kept by every build, and stated where the site's „Design-run instructions" keep its
mechanics, for the site's own sessions:

- **The glyph subset gates a new typeface.** Many characterful faces ship a basic Latin
  subset only. Before a face is chosen, confirm it carries the language preset's
  `glyphSubset` (`lib/languages/<language>.mjs`, with the letters it lists as
  `requiredGlyphs`) — for a face from the Fontsource catalogue,
  `https://api.fontsource.org/v1/fonts/<font-id>`, whose `subsets` must include it.
- **The framework's notes.** How the rules below apply in the site's framework — how
  its stylesheet locks the palette, how an interactive island and a component are
  styled, how a scratch page stays out of the build — are the framework preset's
  `notes` (`lib/frameworks/<framework>.mjs`, printed by `design-harness config show
  --surface <s>` as `surfaces.<s>.frameworkPreset.notes`); the mechanics
  setup writes copy them, and the implementer reads them with
  this section. A preset with no notes (`none`) leaves the rules as written here.
- **A locked palette.** Where the stylesheet's token block clears the CSS framework's
  built-in palette (the scaffold setup writes does; how, and its
  symptom: the preset's notes), only the declared tokens exist. A new colour is a
  token, documented in its comment; a new class goes on its role's line in the role
  index.
- **Islands carry no scoped styles.** An interactive island (the framework preset's
  `islandTag` wraps it in the served page) is styled through the stylesheet's component
  classes plus colour-free layout utilities, never a framework-scoped style of its own. A
  component styles its own layout in its scoped style block, reading every value through
  the stylesheet's custom properties, and never redefines a shared class; a parent that
  restyles a child component's element does it from its own scoped block, reaching the
  element as the framework allows (the preset's notes say how).
- **Authoring U+00A0.** A non-breaking space the language preset's `nbspRules` call for
  is the U+00A0 character itself in a component's string property, never `&nbsp;`,
  which a property escapes and prints as text. The Write and Edit tools turn U+00A0 into
  a plain space, so it is written as the `\u00a0` escape inside a script expression, and
  after any full-file rewrite `design-harness nbsp-diff` lists every changed file that
  lost one.
- **One writer per trust fact.** A fact that copy depends on — every trust fact among
  them: who runs the site, the guarantee, the price, the quotes, the customers named, a dated record — has one
  module that writes it and one component that sets it, and no page types it. The
  writer's header comment says what reads it, what must change with it and which test
  holds it. A page states the price and the guarantee once, the note of a free start beside
  the hero's button aside.
- **Testimonials are real or unpublished.** A testimonial is real, named and consented,
  or it is not published: a fabricated review presented as genuine misleads the visitor
  and breaks the law in most markets. A customer named or a logo shown is real and
  consented too, or not shown. Pages read quotes and customers only through their one
  writer. No sample quote or logo stands in for one the company does not hold, not even
  for design work: a site that shows sample quotes under a development flag is designed and judged
  without them (`docs/site/core.md` → 1), and the run's report names the flag and its
  samples to remove.
- **The served public folder** is served verbatim: `docs/site/pictures.md` → „Records
  beside, never in, the served folder".
- **Scratch pages** — a page of every piece of the app at its widths, a page of a
  shared content kind in every placing (the real quotes, say), a page of the shared
  blocks — exist for design work only: kept out of routing, served by a dev-only route
  while the dev server runs, and emitted by no build. Never link them; a new scratch page
  is one more path in that route.
- **Screenshot every visual change before landing**, with the dispatcher's capture
  tools, or `playwright-cli` in a named session where none takes the shot
  (`docs/engine/steps.md` → 2 → „The browser"), against the tree's dev server
  (`surfaces.<s>.url`); what to read in the
  picture, at which widths and with which tools: `docs/site/verification.md`.

## What a new site's records hold

Setup (`docs/site/setup.md`) writes, for a site that has none (its templates are
`setup/templates/`):

- **`PRODUCT.md`** with the sections of „`PRODUCT.md`" above, filled from the owner's
  interview; a slot the interview leaves open is an „Open — needs the owner" line, never
  a stand-in. Of the market, the interview asks nothing. Who arrives,
  what each visitor does today, what frustrates them about it, why they say no, how
  they arrive, what the product is sold as and the benefits are taken from the brief, else
  drafted, who arrives among the answers the owner checks in one list, each draft marked „(drafted by Claude, <date>)" here, in the product facts
  and on the persona cards alike — a guess that is not the owner's word, which a run
  builds on, a refresh of the facts asks about, and the owner's restating or confirming
  unmarks. Several answers to one of them are a bullet each. No
  fact is ever proposed. „Capabilities and Constraints" points to the product facts'
  „Stage" line, which says what a visitor can do today and so what the page's button asks
  for; a page speaks of the product in the present tense whatever it says.
- **`IDENTITY.md`** as a stub: line 1 `look: exploring`, an empty Pages section, and
  „Fixed and open" with nothing fixed.
- **`DESIGN.md`**: none until the first build of a look writes it.
- **The mechanics** in the four places' convention (above), in `PRODUCT.md` →
  „Design-run instructions" or a file of the site's own it names: how the site loads,
  builds, tests and is served; how the product's mark is drawn in a build and in a mock;
  where its pictures and their sources records live; its writers and their contracts;
  its scratch pages; the code's rules (above) as they apply to its framework, the
  framework preset's notes copied in; and that every visual change is screenshot before
  it is committed.
- **The everyday section** of the site's `CLAUDE.md`, for the project's sessions outside
  a design run: the records they keep to, and that a new page and new copy are design
  runs, save what a change in the app calls for, which is a sync's, `/design-harness:improve`
  with no request (`docs/settings.md` → „The everyday section of a surface's `CLAUDE.md`").
- **The product facts** (`product-facts.md`, a „Stage" line under its stamp), the persona cards
  (`audience/personas.md`), the blind readers' paragraphs (`audience/reader.md`), the
  calibration gallery (`calibration/`: its `README.md` and verdict folders with
  `references/` for the craft bar's cut-out pictures, which a creation's setup leaves to the
  first design run that draws new looks: `docs/site/setup.md` → S5), each where the records layout
  puts it. No `copy-examples/` and no `image-styles/` folder: the copy examples are
  filled before the copy path's first evaluator run in the language (`docs/site/core.md`
  → 3 → „A language without examples"), and a style is added when a run earns one; then `design-harness setup`
  writes the settings file. Every record, setting and default, with who writes it and
  which step reads it: `docs/settings.md`.
