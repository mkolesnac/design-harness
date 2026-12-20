# Proposing directions

How a design run proposes directions inside a look it keeps, and draws them. The
directions lead reads it: of a site's page rework once the look is settled
(`docs/site/page.md` → 3 → „C"), of an app screen's rework (`docs/ui/core.md` → 3 →
„Rework"), of a new app screen (`docs/ui/new-screen.md`) and of a whole-app run
(`docs/ui/whole-surface.md`). The site's picture agents read „Drawing a direction" for
their comps (`docs/site/core.md` → 2b and 3), and a structural change's brief is written
by „The brief" (`docs/engine/steps.md` → 5 → „Then route", Route B). This doc is the method only. What a direction
may look like is each surface's own, in its principles, which the deal prints:
`docs/ui/operate.md`, `docs/site/persuade.md`, `docs/readme/read.md`. `PRODUCT.md` and the
standing decisions it records outrank every rule here they contradict.

Derived from Impeccable (github.com/pbakaus/impeccable, skill 4.8.0, Apache-2.0): its
guides `new-work.md`, `shape.md` and `visualize.md` and its three mode guides
`mode-operate.md`, `mode-persuade.md` and `mode-read.md`, rewritten as the plugin's own
text, the parts no run used left out (its decision page, its comp-led build, its agents,
its workshop for a new look, its interview). A project's „Design-run instructions" that
cite one of those files, or a passage of one, mean the section that took it over:
new-work's sections 1 and 3, its roll and its build paths, shape's brief and visualize's
comp discipline are this doc's; a mode guide's „Directions" and „Comps" are the
„Directions" and „Drawing" of `docs/ui/operate.md` (Operate), `docs/site/persuade.md`
(Persuade and Experience) or `docs/readme/read.md` (Read). A cited passage that neither
this doc nor those files kept binds nothing.

## What a run starts from

The lead first reads `DESIGN.md`, the code that draws the surface, its tokens, components
and assets.

- **A settled look is kept.** On a site it is the fixed core (`IDENTITY.md` → „Fixed and
  open") once the look is settled; on an app it is `DESIGN.md` and the token source. A
  missing `DESIGN.md` does not erase a coherent look already in the code: that look is
  the one kept, described as it is, never replaced by an invented one.
- **A rework changes what is open inside it.** The product's truth, its content, what it
  does, its constraints and the brand commitments `PRODUCT.md` states are kept whatever
  is open.
- **An addition inherits its surface.** A section, a component, a state or an overlay
  inside a surface takes its look and its composition, and is never an exercise in a
  new look. It settles only its own purpose, content, hierarchy, states and interaction,
  and how it joins what surrounds it. It does not rewrite `DESIGN.md`, save what
  `docs/engine/steps.md` → 5 → „Named deviations" adds.
- **A new look is made only where a surface's procedure opens one:** the site's look
  stage while it is exploring (`docs/site/look.md`), and a whole-app run's surface-wide
  tier (`docs/ui/whole-surface.md`). The product's confirmed assets and the traits people
  recognise it by are kept even then.
- **Today's screen, improved,** where the surface's procedure keeps such a direction, is
  one of the set, beside the others, not a fallback outside it.
- **`DESIGN.md` after a look changes** is rewritten from what was built, once it is
  built, in the format `docs/engine/setup.md` → „`DESIGN.md`" gives; it is never written first
  as a rulebook the build then has to defend.

## How much is open

- **An extension, or a narrow change specified precisely:** no deal and no set of
  directions. The change is shaped directly inside the surface.
- **A whole page or screen whose layout is open inside a settled look:** the deal
  („The deal"). The look stays fixed; the structures differ.
- **A whole-app run:** the deal too, and each direction may also propose a new palette
  and type for the whole app (`docs/ui/whole-surface.md`, `docs/ui/operate.md`).
- **The site's look stage while it is exploring:** no deal. The directions are written
  from the product and the owner picks among them (`docs/site/look.md`).

## The deal

**What it is for.** Left to itself, a run draws its favourite structure every time, and
the owner chooses among variations of one idea. So the lead lists its own five to seven
candidate structures for the page or screen, materially different from each other, each
derived from the content, the task and how the surface's users behave, ordered by how
well each carries the task, its favourite first. The dice then pick which three of them
reach the owner. The run still decides what is on the list, and the owner still chooses.

**Running it.** From `surfaces.<s>.root`, the lead runs `design-harness
concept-seed --scope surface --mode <operate|persuade|read>`, with the mode the
surface's procedure names, and follows what it prints: the three dealt places in its own
ordered list, the lead drawn first; the line that `PRODUCT.md` and `DESIGN.md` bind
every candidate and that the deal brings no new palette, type, material or unfamiliar
control; and the surface's principles as SURFACE RULES, the „Directions" and „Drawing"
sections of `docs/ui/operate.md`, `docs/site/persuade.md` (`experience` reads it too) or
`docs/readme/read.md`. Those rules bind every direction and every drawing of the
surface. A run that reaches directions without the deal (a direction the owner pinned)
reads the surface's file itself. `--scope direction` is refused: the plugin deals no new
looks.

**Every candidate is viable and true before the deal.** A candidate that would show a
figure the product does not store, a claim it cannot make or data the surface lacks is
replaced before the deal, never rescued by it: the honesty rules of `PRODUCT.md` bind
every candidate, the material it demonstrates with included. Each must also work across
the whole surface with the assets, tools and performance the project has.

**A decision the owner or the brief pinned beats the deal, always.** Where a dealt
structure collides with one, the pinned decision is kept and the rest of the structure
follows the deal.

**Re-dealing.** On its own, the run deals again only when every dealt structure fails
the audience or the product on facts it names; taste is never grounds. A new hand is
otherwise the owner's request: `--from <the key or the seed reference> --reroll <n>`, n
counting up from 1, with `--register safer` where the owner asked for the familiar end
or `--register bolder` where they asked for the bolder one. Every structure shown
earlier is out of the new hand.

**What comes back.** The lead returns the seed reference (`seed:` and 16 hex
characters), never the key, with the cards; a set without one was written by hand and is
redone. No label the owner sees carries the deal's indices, its key or its reference.

**The set** is the dealt structures and what the surface's procedure adds in their place
(today's screen, improved; for a new screen, the nearest screen of its kind and one onto
an existing screen), and the run marks one recommended, as `docs/engine/steps.md` → 4
says. Nothing else joins it: no extra card for the run's own favourite and no card of
the category's usual page.

## The category

The best products of the surface's category set the bar for finish, the craft bar
where the surface records one. No rule here asks a direction to look unlike its category; the deal
alone keeps a set from collapsing onto one favourite.

## The build path

The surface's procedure names it, and a surface whose procedure names none is built in
code. An app and a README are built in code: the picked HTML mock is the direction, and
no comp is made of it. A site's comps are the target its drawn first screens are checked
against before they are built (`docs/site/page.md` → „Build paths"). There is no
build-path setting and no toggle, and no build-phase state or plates gate is kept.

**The comp check.** Where a comp precedes the build, whoever the procedure names puts
the drawn screen or the build beside it and names, section by section, what the comp
dared that the drawn screen did not: its scale, its staging, its strongest move. The
passage that runs the check says what is closed and what is reported. A comp is a test
of a direction, not a measured specification: the screen's text, its responsiveness,
accessibility, semantics and states are the build's. A drawn screen translates its comp
into working code and never recomposes it; keeping the colours while redrawing the
arrangement is a second direction.

## Drawing a direction

A direction drawn as a picture (a comp, made with `design-harness
generate-image`) is drawn this way, with the surface's „Drawing" rules, which win where
they differ. It is drawn at the surface's own viewport, with real content, in the look
the run keeps: a drawing adds no type voice, palette or motif its direction did not
name, and a structure the look cannot carry goes back to the candidates while the look
stays.

- **The prompt** is short, 150 to 300 words, and carries only what the image model
  cannot know: the model draws what the prompt names and stops deciding whatever it pins
  down, so a prompt that specifies everything gets back a template. It opens with the
  surface: the kind of screen it is (a desktop web app, a documentation page, a landing
  page, a phone screen at its own size) for the product, by name, drawn edge to edge
  with crisp readable text and no browser window, device or desk around it. Then the
  product and the visitor's job in plain words, with the real content that answers it:
  names, numbers with units, the offer or the state, any claim at its honest certainty,
  and the next action by name. Then what leads this direction, and the parts the screen
  holds in reading order, a phrase each. Then the frame in one line: the product's mark
  and name, its navigation, its utility controls and the far edge, so the picture is a
  finished screen and never a fragment; a page with no navigation says so rather than
  have one invented. Sizes, positions, colours and component styling stay out, save a
  colour, a face or a brand element the owner or the records pinned: that is content,
  and is stated. Nor does it list what the screen must not hold, but what the owner, the
  records or the procedure rule out: any other exclusion is the drawer's taste, and the
  image model obeys it across the whole screen („The subject is in it", below).
- **The look comes from a picture wherever one exists.** A reference picture (`--ref`: a
  capture of the surface's own pages, or what the surface's procedure names) carries the
  look; where the look is settled, a capture of one of the surface's own pages always
  goes in, since a look described in words drifts where a picture does not. The prompt
  adds one sentence on what it contributes and nothing more about
  style; describing the style as well overrides the picture. The sentence also says what
  the reference does not give: its own content and arrangement. A banner, a hero or a
  card lifted from it is the reference leaking, not fidelity. Without a reference, the
  look goes in two to four sentences: the ground and the main colours with what each
  does, the type voices, and the one thing that makes it recognisable; no prompt lists
  colours past the main few or describes components one by one.
- **The subject is in it.** Before a render is accepted, the agent points at the
  subject: a render that shows the setting and nothing of the subject fails however
  faithful its atmosphere, and is rendered again with the subject's content named. An
  exclusion list in the prompt is the usual cause.
- **It is judged as the shipped screen.** The visitor's job reads from the picture
  alone, and so does the kind of page it is (one to act on, to work in, to read), with no
  caption. A render that could hang as a poster, or reads as a photograph with some text
  on it, is no comp: it is rendered again with the visitor's job as the prompt's spine.
- **Depth, not performance.** An image model spreads a direction over every region
  unless told otherwise: the direction enters through one dominant move and the
  material, type and spacing that support it, and the other regions hold still and keep
  their content at real reading size. A second element competing with the lead at the
  same scale is the picture shouting: it is rendered again keeping the strongest move
  and quieting the rest. Busy is louder, not bolder.
- **Enough beyond the opening** is shown to prove the direction can carry the whole
  surface.
- **Code or picture.** What a region of a comp is decides how it is built, never what
  feels buildable. A figure, a product object, machinery, any illustration with
  perspective, shading or drawing skill in it, and any texture by name (cloth, paper
  grain, leather, brushed metal, a film grain over a gradient; the grain, dots or dither of a
  field drawn in code under the type is that field's own, `docs/site/look.md` → 3a → „its texture") is a picture and ships as one, made from the comp's
  region as `docs/site/core.md` → „Build paths" makes plates: the region's crop is the reference the
  picture is generated from, never the shipped picture itself. Text, controls, chrome,
  diagrams with countable elements, flat shape systems, a field set in characters, dots
  or light, and anything that must move, scale or respond are drawn in code, and a comp's text and controls are never made into
  a picture. Writing CSS for a painted finish, or a many-point `clip-path` for a torn
  edge, quietly deletes the picked design; leaving out a region a comp draws as a
  picture is the owner's decision, made when the comp is picked, never a silent
  flattening after it.

## The brief

Where a step asks for the design as a brief, it is the smallest useful one:

1. **Job and audience:** who arrives, their context and need, and the surface's mode
   (operate, persuade, read).
2. **Outcome and proof:** the primary task or action, what success is, the real
   evidence, and what is true of this product alone.
3. **Selected direction:** the look it keeps, its idea of structure and interaction, the
   sequence, the focal moment, and what follows for the build.
4. **Scope and boundaries:** fidelity, breadth, interactivity, the named target, what
   stays untouched, and what it must not become.
5. **States and ranges:** realistic ranges of content and data, and the states that
   matter.
6. **Interaction and layout:** hierarchy, structure, responsiveness, affordances,
   feedback and transitions, as intent, not CSS.
7. **Constraints and open decisions:** platform, delivery, accessibility, localisation,
   reusable components, and the choices a builder must not invent.

Three to five bullets where the task is settled; the full structure only for an
ambiguous, multi-screen or standalone plan. It does not restate the conversation. Nothing
is asked to write it: the run answers from the request and `PRODUCT.md` and lists its
assumptions for step 4's print (`docs/engine/steps.md` → 4).
