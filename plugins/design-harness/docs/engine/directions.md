# Drawing a comp

How a comp is drawn, the picture a picture agent makes before the piece
(`docs/site/graphics.md`), and how what is built is held against it. `PRODUCT.md` and the standing
decisions it records outrank every rule here they contradict.

Derived from Impeccable (github.com/pbakaus/impeccable, skill 4.8.0, Apache-2.0): its guides
`new-work.md`, `shape.md` and `visualize.md`, rewritten as the plugin's own text, the parts no run
uses left out. A project's „Design-run instructions" that cite one of them, or its
`mode-persuade.md`, or the plugin's own `docs/site/persuade.md`, mean what took it over: the comp
discipline here, and what a page holds to in `docs/site/page.md`. A cited passage that neither doc
kept binds nothing.

## The comp check

Where a comp precedes the build, whoever the procedure names puts the drawn screen or the build
beside it and names, section by section, what the comp dared that the drawn screen did not: its
scale, its staging, its strongest move. A comp is a test of a direction, not a measured
specification: the screen's text, its responsiveness, accessibility, semantics and states are the
build's. A drawn screen translates its comp into working code and never recomposes it; keeping the
colours while redrawing the arrangement is a second direction.

## Drawing a direction

A comp, made with `design-harness generate-image`, is drawn this way: at the judging viewport, with
real content, in the look it is for: a drawing adds no type voice, palette or motif its direction
did not name.

- **The prompt** is short, 150 to 300 words, and carries only what the image model cannot know:
  the model draws what the prompt names and stops deciding whatever it pins down, so a prompt that
  specifies everything gets back a template. It opens with the kind of page it is for the product,
  by name, drawn edge to edge with crisp readable text and no browser window, device or desk
  around it. Then the product and the visitor's job in plain words, with the real content that
  answers it: names, numbers with units, the offer, any claim at its honest certainty, and the
  next action by name. Then what leads this direction, and the parts the screen holds in reading
  order, a phrase each. Then the frame in one line: the product's mark and name, its navigation
  and the far edge, so the picture is a finished screen and never a fragment; a page with no
  navigation says so rather than have one invented. Sizes, positions, colours and component
  styling stay out, save a colour, a face or a brand element the owner or the records pinned: that
  is content, and is stated. Nor does it list what the screen must not hold, but what the owner,
  the records or the procedure rule out: any other exclusion is the drawer's taste, which the
  image model obeys everywhere.
- **The look comes from a picture wherever one exists.** Once the site has a page in its look, a
  capture of one goes in as the reference (`--ref`), since a look described in words drifts where a
  picture does not. The prompt adds one sentence on what it contributes and nothing more about
  style. The sentence also says what the reference does not give: its own content and arrangement. A
  banner, a hero or a card lifted from it is the reference leaking, not fidelity. Without one, the
  look goes in two to four sentences: the ground and the main colours with what each does, the type
  voices, and the one thing that makes it recognisable; no prompt lists colours past the main few or
  describes components one by one.
- **The subject is in it.** Before a render is accepted, the agent points at the subject: a render
  that shows the setting and nothing of the subject fails however faithful its atmosphere, and is
  rendered again with the subject's content named.
- **It is judged as the shipped screen.** The visitor's job, and what kind of page it is, read
  from the picture alone, with no caption. A render with no working parts, or that reads as a
  photograph with some text on it, is no comp: it is rendered again with the visitor's job as the
  prompt's spine.
- **Depth, not performance.** An image model spreads a direction over every region unless told
  otherwise: the direction enters through one dominant move and the material, type and spacing
  that support it, and the other regions hold still and keep their content at real reading size. A
  second element competing with the lead at the same scale is the picture shouting: it is rendered
  again keeping the strongest move and quieting the rest.
- **Code or picture.** What a region of a comp is decides how it is built, never what feels
  buildable. A figure, a product object, any illustration with perspective, shading or drawing
  skill, and any texture by name (brushed metal, a film grain over a gradient; the grain, dots or
  dither of a field drawn in code under the type is that field's own, `docs/site/look.md` →
  „its texture") is a picture and ships as one, made from the comp's region as
  `docs/site/graphics.md` → „A generated picture of the app" makes plates: the region's crop is the
  reference the picture is generated from, never the shipped picture itself. Text, controls, chrome,
  diagrams with countable elements, flat shape systems, a field set in characters, dots or light,
  and anything that must move, scale or respond are drawn in code, and a comp's text and controls
  are never made into a picture. Writing CSS for a painted finish, or a many-point `clip-path` for a
  torn edge, quietly deletes the picked design. A region the build leaves out is named in the
  report, never flattened in silence.
