# The fixes

How a builder makes each kind of local fix: the words, the layout, the type, what goes,
a quieter or a bolder part, colour, other sizes and inputs, resilience, first use, motion,
delight and speed. Step 3 maps each finding to the fix that builds it, and the spec names
the fixes to follow for each change, always ending with `docs/engine/assessments.md` →
„Polish" (`docs/engine/steps.md` → 3 → „Decide what the change needs", and 5). This doc
is the method only. `PRODUCT.md`, the standing decisions it records, the spec's named
deviations and the surface's procedure outrank every rule here they contradict.

Each fix gives its method, then, where the kind of surface changes it, what it means **on
app screens** (an app's working screens, where the user came to get a job done:
`docs/ui/operate.md`) and **on marketing pages** (a site's pages, which persuade:
`docs/site/persuade.md`). A README takes the app screens' line where a fix gives one
(`docs/readme/read.md`). „Bolder" is the site's alone; step 3 never maps an app's or a
README's finding to it.

**The builder asks nothing.** The run's diagnosis found the problem and the spec names it,
with the surface's purpose, its audience and what stays: the builder starts from there, and
does not diagnose the surface again. What the spec leaves open the builder answers from
`PRODUCT.md`, `DESIGN.md` and the code, and reports each assumption. A decision only the
owner can make (a factual or legal claim, a new term of the product's, evidence the
product lacks) is left out of the build and listed, as step 5 says. A fix keeps the
surface's look: it changes what the spec names inside it, and adds a colour, a face, a
radius, a shadow or a component only as a deviation the spec names. **Each fix's „Check"
is answered with rendered or source evidence**, a capture, a measurement or a file and
line, never a bare yes; the evidence comes through the tools „Who does what" names
(`docs/engine/steps.md`), which are what a run has of „real devices" and „the browser". A
network state (offline, slow) is read from the code, never reached by cutting or slowing
the network, and is named untested (`docs/engine/assessments.md` → „The craft floor").

Derived from Impeccable (github.com/pbakaus/impeccable, skill 4.8.0, Apache-2.0): its
playbooks `clarify.md`, `layout.md`, `typeset.md`, `distill.md`, `quieter.md`,
`bolder.md`, `colorize.md`, `adapt.md`, `harden.md`, `onboard.md`, `animate.md`,
`delight.md` and `optimize.md`, rewritten as the plugin's own text, one section each under
the same name. Left out: their questions to the user, their own diagnosis passes and
detector runs (the run's step 3 diagnosed, and the builder runs the detector once over
the pages the build changed where its procedure has it run, the last one alone where builders follow each other: step 5), native platforms, live mode, the hand-over to a polish command, and
tutorial code a builder already knows. A project's „Design-run instructions" that cite one
of those files mean the section here of the same name.

## Clarify

The words of the interface, rewritten so the user understands what happened, what matters
and what to do next. Facts, the product's terms and its voice are kept.

- **Read the whole path**, not single strings: what a user reads before and after this
  line. Fix ambiguous nouns and verbs, jargon and assumed knowledge, vague labels and
  states, missing consequences or recovery, terms or capitals used two ways, headings and
  intros that repeat each other, text that breaks at real widths or in translation, and a
  tone that ignores stress, risk or urgency.
- **One message order per state:** the one fact the user needs now, the action next, the
  context that changes the decision, the tone the moment needs. Each idea is said once; an
  intro under a heading that already says it adds something or goes.
- **Actions:** a specific verb and object where the outcome is not obvious; a label says
  what will happen, not the gesture. One noun and one verb per concept across the
  product. A destructive action names its object and consequence; undo beats a
  confirmation where recovery is safe, and a confirmation names the action on its message
  and its button, never „Yes", „OK" or „Submit".
- **Forms:** persistent labels (a placeholder is an example); format and eligibility
  stated before submitting; why a thing is asked only where it is not obvious; required and
  optional marked one way. Validation says what needs attention and how to fix it, next to
  the field, announced to assistive technology, never blaming the user.
- **Errors:** what failed, why where it is known and useful, how to recover or what
  remains. No internal code as the message, and no cause or fix the system cannot know.
  Privacy, payment, deletion, lost access and blocked work are treated seriously: warmth,
  never jokes.
- **Loading, empty, success:** loading names the real operation and, where the wait is
  meaningful, sets an honest expectation; progress is determinate where it is known, and
  never invented. An empty state tells first use, no results, filters, no permission and
  failure apart, and offers the next useful action. Success confirms the outcome, briefly
  where it is routine, and names what comes next only where that changes what the user
  should do.
- **Help text** answers the question the control raises instead of restating it; uncommon
  detail goes behind a disclosure. A link's text makes sense alone; an icon-only control
  has an accessible name, and every accessible name holds the visible label and says the
  outcome.
- **Language:** voice constant, tone fitted to the moment; plain words that keep the terms
  the audience knows. Whole translatable messages, never concatenated fragments, with
  variables and numbers structured so a translator can reorder them; room for longer
  translations; alt text that carries the picture's information (empty for decoration);
  nothing carried by punctuation, colour or an icon alone. No synonyms for variety; where
  terms drift across the product, a short glossary is kept.

**Check:** understood without inside knowledge; actionable at every error, empty state and
decision; facts and terms right and consistent; scannable at the target widths and at
200% zoom; long names, plurals, dynamic values and longer translations hold; accessible
names and announced changes match; the tone fits the consequence. The copy is as short as
it can be without losing meaning or recovery.

## Layout

Turns the product's priorities into reading order, grouping, rhythm and usable space,
inside the look the surface has.

- **What it acts on:** the reading order (blur the screen: the primary element, the
  secondary, then the groups, in that order), grouping by proximity rather than boxes,
  rhythm, a structure that fits the content (cards and columns only for things that are
  truly alike), density, and what reflows, wraps, scrolls or stays fixed at each width,
  with the focus order agreeing with the visual order.
- **Name the spatial plan first:** the primary path, what belongs together and what
  separates, what leads and what supports, the density and spacing rhythm, and how the
  structure changes across containers, widths, inputs and extreme content. Then the
  simplest structure that expresses it, with spacing and container roles named by purpose.
- **Apply:** group by meaning, proximity before a container; rhythm from deliberate
  contrast between tight and generous gaps, never one value everywhere; the documented
  spacing scale, not one-off values (a 4-unit base gives the middle steps an 8-only scale
  misses); hierarchy from the product's priorities, never the framework's defaults;
  responsive changes that are structural (reorder, collapse, reflow); container-aware
  components where one component lives in several places; `gap` for siblings' rhythm where
  it says the relationship more directly than margins;
  touch targets usable even where their mark is small; distinct content visibly distinct
  without making every group a component of its own; depth only where it clarifies state
  or hierarchy; optical corrections only after looking at the render. Repetition serves
  recognition and breaks only where content or priority changes. Spacing, overflow,
  stacking and container behaviour the detector cannot judge are looked at: a clean run
  proves no hierarchy or rhythm.

**On app screens:** a predictable structure, stable density and a navigable order are
themselves the affordance. **On marketing pages:** a composition may be asymmetric, fluid
or deliberately disruptive where the page's direction earns it.

**Check:** the blurred screen still shows primary, secondary and groups in order; the path
is clear at every size; related things group and unrelated ones do not blur together;
spacing has rhythm; density fits how often and how hard the task is; long text, empty
states, translations, zoom and dynamic content keep the structure; keyboard, touch and
screen-reader order match the visual order; the detector's run over the changed pages, where
this builder runs it, has nothing unexplained.

## Typeset

Type carries information, hierarchy and voice. It is improved inside the surface's look:
the faces `DESIGN.md` confirms are kept and used better.

- **What it acts on:** whether each face, weight and role is needed and fits; whether
  heading, body, label, metadata and data are told apart at a glance (two sizes or weights
  too close to do different jobs); a deliberate role scale used identically everywhere;
  measure, leading, paragraph rhythm and tracking for the actual face and language; long
  headings, longer translations, zoom, narrow containers and fallback fonts; what is
  loaded and how.
- **Name the system first:** the roles the interface needs, the contrast between them, the
  measure and density, which faces and weights are authoritative, and the constraints. The
  fewest roles and families that make the hierarchy unmistakable, with size, weight, space
  and tone working together; role names say purpose, not values.
- **Apply:** body text readable and zoomable, 16px (1rem) the web body floor unless a
  dense role or a user setting justifies less; body prose at the craft floor's measure,
  65–75 characters (`docs/engine/assessments.md` → „The craft floor"), leading growing
  with the measure; light text on dark grounds a little more leading and tracking and, where
  the face needs it, one weight heavier; leading tuned to the face, width and language, not
  one ratio; repeated roles identical; tabular, numeric and code features where the content
  wants them; only used fonts and weights loaded, with metric-compatible fallbacks and no
  invisible text; browser zoom and the user's text settings respected; paragraphs marked by
  space or by an indent, rarely both, which double-marks the boundary. Dynamic or arbitrary
  font values the detector cannot read are looked at: a clean run is a floor, not good
  typography. No type decorative at the cost of reading, and no second
  family without a job only it can do.
- **Line breaks** (after Matthew Butterick's *Practical Typography*; where his numbers
  differ, these stand): `text-wrap: balance` on headings and short centred blocks,
  `text-wrap: pretty` on body text, which pulls a word down beside a lone last word but
  does not fill the last line: a two-word tail is fine; in a column too narrow for either,
  edit the copy or widen the column; a heading broken by hand only between phrases, and
  checked at every width it renders at, since a hard break that lands mid-line on a phone
  is worse than the default wrap. An uneven break that carries meaning (a headline landing on one
  word) is deliberate and rare, set on that element; the detector's `straggler` and
  `unbalanced-heading` findings are advisory for that reason, and the report says which
  breaks are meant.

**On app screens:** stability, scanability and measure come first; one well-tuned family
and a fixed role scale are often right, and dense screens stay spatially predictable.
**On marketing pages:** display type may carry the voice, with decisive contrast and a
scale that responds to the space where the composition gains from it.

**Check:** the roles are recognisable without reading the words; long text stays
comfortable at every width and language; the type belongs to the product's look; loading
causes no reflow or invisible text; zoom, text scaling, focus and contrast still work; the
detector's run over the changed pages, where this builder runs it, has nothing unexplained.

## Distill

Strips a design to what earns its place: redundant elements, repeated information,
decorative noise, cosmetic complexity. Removing obstacles, not features.

- **Start from the one goal** of the surface (the spec's „one thing the user should do
  there"): what is necessary to reach it, what can wait behind a clear entry point, what can
  be combined.
- **Information:** secondary actions and repeated information removed; complexity behind
  clear entry points (a disclosure, a step); similar actions merged; one primary action, few
  secondary ones, the rest tertiary or hidden; nothing said twice.
- **Visual:** one or two colours plus neutrals, one family, three or four sizes and two
  or three weights, within what `DESIGN.md` owns; borders, shadows and grounds that serve no
  hierarchy or function removed; nesting flattened, never a card in a card, and no card
  where spacing and alignment do the job; one spacing scale.
- **Layout and interaction:** a linear flow where a complex grid adds nothing; the width
  used generously rather than split into many columns; secondary content inline or behind
  an entry point instead of a sidebar; one alignment; room to breathe, nothing packed
  tight; fewer choices, smart defaults,
  editing in place over a modal flow where it works, a step removed where the flow allows,
  one obvious next action.
- **Copy:** filler, marketing fluff and hedging cut, never meaning; active voice; plain
  language; short paragraphs, lists and clear headings to scan; headings that do not
  restate the intro; said once.
- **Code:** dead styles and components removed, trees flattened, similar styles merged,
  variants consolidated to the few that cover most uses.
- **Never removed:** what the task needs, accessibility (labels, names), the information a
  decision needs, all hierarchy, clarity (mystery is not minimalism), or the complexity a
  complex domain really has. What was removed is reported, with why and where it can
  still be reached, if anywhere.

**Check:** the goal is reached faster and with less thought; every necessary function is
still reachable; what matters most is obvious; it loads no slower.

## Quieter

Lowers the intensity of a surface that is too loud, without losing its point of view. Quiet
is not generic: grey text on white, one sans at one weight and a grid of identical cards is
quiet without intent.

- **Find the sources:** saturation, extreme contrasts, too many heavy elements competing,
  too much or too dramatic motion, too many decorations, everything large. Keep what works
  and the core message.
- **Colour:** saturation down (roughly to 70–85%), muted tones, fewer colours, neutrals
  dominant with colour as the accent (about a tenth of the surface), high contrast only
  where it matters, tinted greys, and never grey text on a colour (a darker shade of that
  colour, or transparency, instead).
- **Weight:** very few elements stay bold; lighter weights (900 to 600, 700 to 500) and
  smaller sizes where it helps, hierarchy from weight, size
  and space rather than colour and boldness, more space, thinner or fewer lines.
- **Simplify:** decorative gradients, shadows, patterns, textures, blurs and glows that
  serve nothing removed; extreme radii and layering reduced.
- **Motion:** shorter distances (10–20px, not 40), gentler easing (an exponential ease-out,
  never bounce or elastic),
  decorative animation removed, functional feedback kept.
- **Composition:** smaller jumps between sizes, rogue elements back on the grid, spacing
  evened into one rhythm.
- **Never:** everything the same size or weight, all colour gone, the character gone, an
  affordance lost, or nothing left to anchor the eye.

**On app screens:** quieter means less noise, fewer background accents, flatter cards, less
colour and motion: the tool disappears further into the task. **On marketing pages:** a
more restrained palette, more space and more air around the type; the drama is reduced,
not eliminated, and the page keeps its point of view.

**Check:** the task is as easy as before; it still has character; long reading is easier;
the point of view survived the cuts.

## Bolder

**Marketing pages only.** Raises one named part of a page to the conviction the rest of the
page already has, without rebuilding anything else. The reflex answer, more effects, is the
opposite of bold. A „bolder" said while a page's directions are being chosen is the
directions' bolder register (`docs/engine/directions.md`), not this fix.

- **The scope is the named part.** Its neighbours, the page's idea and the system stay as
  they are.
- **Why it reads flat:** usually it opts out of moves its neighbours already make (the
  display type at full strength, the devices that carry meaning, the signature motif, the
  density and pace). Bring it up to that level in the system's own vocabulary: the same
  brand, more sure of itself.
- **Commit, then quiet:** one decisive move made completely, and everything around it
  quieted so it reads; if everything got louder, the section got flatter. It reads as a peak
  in the scroll, a change of density or pace.
- **Content stays true:** its claims are kept unless the spec replaces them; evidence it
  needs and the product lacks is left out and listed.
- **The skeleton test:** with the words stripped out, the structure alone still says what
  the section is and why it matters; one that works only once the words return is bold in
  its text size, not its design. A place for a picture names its job, its anchor and its
  evidence, not a decorative photo, and is filled with what the subject really has.

**Check:** everything outside the named part is unchanged; nothing new in colour, face or
system was added unasked; whatever drives an action still works the same; the section is
unmistakably the same brand.

## Colorize

Colour as hierarchy, meaning and atmosphere, within the brand and semantic conventions the
surface has confirmed: never a new look under the name of colour.

- **Read first:** `DESIGN.md`, the tokens, the themes and representative states: which
  colours are brand commitments, the current roles, where grey hides hierarchy or state,
  contrast failures, colour-only codes, light and dark and chart needs.
- **A strategy, then roles:** the temperature, the dominant relationship, the contrast range
  and the dose, from the brief and the look, never a fixed percentage. Roles, not swatches:
  canvas and raised surfaces, primary and secondary text, action, focus and selection,
  borders, success, warning, error and information, and data series where needed. The
  project's own colour format where it has one, else OKLCH for a new web ramp. A hue
  chosen from the product's meaning, never a category's default.
- **Apply:** the strongest colour owns a deliberate region or role, not scattered accents;
  the primary action's colour is never spent on decoration; neutrals tinted only where the
  brand's hue makes the surface cohere (neutral grey is valid); secondary text on a colour
  derived from that colour, never a washed-out grey; semantic meanings consistent,
  following the domain's and platform's conventions; dark mode composed, its elevation and
  contrast designed, never an inversion; semantic tokens over primitives where the project
  has tokens, so a theme remaps roles.
- **Contrast:** computed pairs at WCAG AA, body text 4.5:1, large text 3:1, controls, icons
  and focus rings 3:1, in every state, over images, in both themes, with colour-vision
  deficiencies simulated. Colour is never the only code: text, a shape, an icon, a position
  or a lightness step carries it too, and in data a label, a pattern or a change of chroma. Ramps vary lightness and drop chroma near white and
  black; explicit colours over stacked translucent ones, whose contrast depends on what lies
  below.

**On app screens:** colour encodes action, selection, status, wayfinding and reading
hierarchy, and an accent's force comes from its rarity. **On marketing pages:** colour may
carry the voice and own large regions where the page's look calls for it.

**Check:** every colour has a stable role or a stated purpose in the look; attention lands
on the intended action, content or state; the palette holds in quiet, dense, interactive,
error and empty states; each theme is composed; contrast and non-colour cues pass; the
result is recognisably this product.

## Adapt

Makes a design work in another context (a size, an input, a medium) by rethinking it for
that context, not by scaling it.

- **Name the source and the target:** what the design assumed (a large screen, a mouse, a
  fast connection) and what the target has (device, input, size, orientation, connection,
  how it is used, what its users expect); then what will not fit, will not work (hover on
  touch, small targets) or does not belong there.
- **Narrow screens:** one column, stacked, full-width parts; navigation reduced to a
  drawer or a bottom bar, with context kept (a sticky header, breadcrumbs, a way back);
  controls within the thumb's reach, bottom sheets over dropdowns, swipes where a list or a
  carousel calls for them; touch targets at least 44×44px with room between them and
  visible touch feedback, nothing that needs hover; primary content first and the rest
  disclosed; shorter text, at least 16px.
- **Medium widths:** two columns, a side panel or drawer, list and detail, forms in two
  columns where it helps, adapting to orientation; touch and pointer both, 44px targets in
  a denser layout than a phone's; navigation compact but visible.
- **Wide screens:** the space used (several columns, the navigation visible, panels side by
  side, navigation with its labels) within a maximum width; hover for extra information,
  keyboard shortcuts, context menus, drag and multi-select where they help, touch still
  working; more shown at once.
- **E-mail:** at most 600px wide, one column, inline styles and table layout for the mail
  clients; large obvious buttons, no hover, deep links to the app for anything complex.
- **Print:** breaks at logical points; navigation and controls removed; black and white or
  little colour, margins for binding; full URLs and hidden sections expanded; page
  numbers, a header with the page title and the date; charts made to print.
- **Implement:** breakpoints where the content breaks (often around 640, 768 and 1024px),
  mobile first with `min-width` queries; grid, flex, container queries and `clamp()`; the
  input detected by `pointer` and `hover` queries, never by width; safe-area insets with
  `viewport-fit=cover`; responsive images with `srcset` and `sizes`, and `<picture>` where
  the crop changes; a table that becomes cards on narrow screens where its rows read as
  records; core content first, enhancement and off-screen content loaded later;
  `display: none` used sparingly, since it still downloads.
- **Never:** core functions hidden on small screens, a different information architecture
  per size, a platform's expectations broken, landscape or the medium widths forgotten,
  device detection in place of feature detection, every device assumed fast, the desktop
  included.
- **Custom controls** (sliders, drag surfaces, scrolling strips): each in scope is used, not
  only looked at: tapped, then dragged to the end with the target input; a swipe across it
  along the page's scroll axis scrolls the page and a drag along its own axis moves it. Use
  them with `design-harness interaction-check` or `playwright-cli`'s touch input. A capture
  or a resized viewport proves layout, never a gesture.

**Check:** every width the surface supports, from 320px to very wide, both orientations and
the input methods; a slow connection read from the code. Say what produced the evidence (an
emulated viewport, synthesized touch, which engine: Chromium is not Safari) and name what
stayed untested; an unreachable device is a reported gap, not a blocker.

## Harden

Makes the interface hold up under the inputs, errors, languages and connections real users
bring, not only perfect data.

- **Extreme content:** very long and very short text, emoji, accents, right-to-left text,
  large numbers, thousands of items, no data. Long text truncates with an ellipsis, clamps
  to a few lines or wraps (`overflow-wrap`), as the content needs; flex and grid children
  get `min-width: 0` (grid children `min-height: 0` too) so they can shrink, long words
  hyphenate or break; containers grow with their text; text at 200% zoom
  holds; 16px the floor for body text and form inputs (iOS zooms a focused input under it),
  14px only for truly secondary text.
- **Languages:** 30–40% more room for translations and no fixed widths on text; logical
  properties (`margin-inline-start`) for right-to-left; UTF-8 everywhere; dates, numbers,
  currencies, calendars and digits formatted by `Intl` for the locale; plurals through the
  i18n library, never an English „s". In Arabic-script languages the zero-width non-joiner
  is kept, never normalised away; Persian and Arabic forms of Yeh and Kaf are stored as
  typed and matched as equal in search and validation; locale digits and the Solar Hijri or
  Hijri calendar where the users expect them.
- **Errors:** network failures, timeouts and each API status handled for what it means
  (invalid input, signed out, forbidden, not found, rate limited, server error): a clear
  message, what happened and a way to retry or get help, and an offline mode where the
  product has one; form errors inline, specific, suggesting the fix, the user's input kept,
  and submitting never blocked without need; one failing part never blocks the whole
  interface; core content works without scripts, with polyfills or fallbacks found by
  feature detection, never browser detection, in the browsers the product supports.
- **Edge states:** empty lists and results with a next action; loading that says what loads,
  with an estimate for long operations; pagination or virtual scrolling, with search or
  filters, for large sets and long option lists; double submission prevented, races
  handled, optimistic updates rolled back on failure, conflicting edits resolved; no
  permission to view or edit explained; a read-only mode.
- **Interrupted gestures** on custom controls: a second pointer mid-drag never takes over the
  first; a cancelled gesture, lost capture, a release outside the control or a lost window
  focus clears the drag; the next tap or drag works without a reload.
- **Input:** constraints stated and enforced in the field (required, format, length) and
  always again on the server; inputs sanitised; rate limits.
- **Accessibility:** semantic HTML; everything works by keyboard in a logical order, focus
  managed in overlays, skip links on long pages; accessible names, descriptive alt text and
  live regions for changes; nothing told by colour alone; Windows high-contrast mode usable.
- **Resilience:** skeletons, progressive images and optimistic updates on slow connections,
  offline support where the product has it; listeners, timers, subscriptions and requests
  cleaned up; scroll and search handlers throttled or debounced.
- **Tests:** where the project has them, edge cases and error paths get unit and
  integration tests, critical paths end-to-end tests, and a confirmed gesture fix a
  behavioural test where the runner can drive input; visual and accessibility tests where
  the project runs them.

**Check:** a 100-character name, emoji in every field, right-to-left and CJK text, a thousand
items, submit pressed ten times, a drag interrupted each way then repeated, every error
forced, every list emptied, the whole path by keyboard alone and its screen-reader names.
A press, an error or an empty state is reached only where the procedure lets a capture
reach it (`docs/engine/steps.md` → 2); the rest, and the network states, are read from the
code and named untested. For gestures, say what produced the
evidence and what stayed untested.

## Onboard

Gets users to first value fast. Its job is to reach the moment that proves the product worth
their time, not to teach everything.

- **The aim:** the spec names the first value, the user's experience and what they must learn;
  the least they need to succeed, and the one action that shows it worked.
- **Principles:** show with the real product, not a separate tutorial mode; one thing at a time;
  skippable where it can be, never blocking the product; the important concepts first and the
  rest at the moment they are needed; concise, never patronising.
- **First run:** a welcome that says what the product is and what comes next, honestly sized,
  with a skip; setup that asks the minimum, says why it asks, and defaults well; one to three
  core concepts, done rather than read, with progress shown; a first real success, from a
  template or example where that helps, acknowledged without fuss, with the next step.
- **Empty states** are onboarding: what will be here (a description, with an illustration, an
  icon or a picture of the filled state, not text on a blank page), why it matters, how to
  start (the action, and a template where one exists), help in context. Each kind has its
  own treatment: first use stresses the value and offers a template; cleared by the user is
  a light touch, easy to fill again; no results suggests another query or clearing the
  filters; no permission says why and how to get access; failure says what happened and
  offers a retry.
- **Discovery:** hints at the point of use, the first time, pointing at the element,
  dismissable for good; new features marked and shown with why they matter, tried at once;
  complexity unlocked as it is needed.
- **Help in the product:** help links where a feature is complex (a `?` beside it, „Learn
  more" in a hint), a reference of keyboard shortcuts and their hints where they are used
  (`⌘K` on the search box), searchable help where the product has it.
- **Tours and tutorials** only where the interface is complex, changed a lot or needs domain
  knowledge: three to seven short steps on the real interface, the element in focus and the
  rest dimmed, the user pressing the real buttons on sample data, each step a task of the
  workflow („Create a project", not „This is the project button"), skippable and
  replayable. A practice area with sample data where the stakes are high, with a clear
  goal, steps, a check that it was done and an end. An overlay traps focus, has a backdrop
  and closes on Escape.
- **Never:** a long forced sequence before the product, the same hint again after it was
  dismissed, the interface blocked during a tour, the first-run sequence shown again to a
  returning user, a hidden skip. Seen and dismissed states are stored.

**Check:** a new user reaches the first value quickly, understands what they did and takes the
next step; nothing stands between a returning user and their work.

## Animate

Motion that explains a state, a relationship or a hierarchy, or one authored moment the
surface has earned. Motion that only decorates is left out.

- **Find the job:** the existing motion language, the states and the devices first; then only
  the places where motion acknowledges an action, makes a change of state or place legible,
  keeps continuity through navigation or a layout change, directs attention at a moment that
  matters, or carries the surface's look. A static area is not animated because it exists.
- **Plan it first:** the focal moment, if any, from this product (a generic fade-and-rise,
  hover lift, parallax or scroll reveal is no plan); the changes that need continuity; the
  controls that need feedback; which effects are expensive and how often they run.
- **Material by meaning:** shared-element, FLIP and view transitions for continuity; bounded
  blur, light or shadow for focus and depth; masks and clips for reveals; colour, gradient,
  texture, distortion or a shader where the look and the runtime support it (transform and
  opacity are the reliable base, not the whole palette); the smallest change that makes cause and result clear
  for feedback. One strong idea, not stacked techniques. A list may stagger in as a list, its
  total delay capped; scrolled sections are not lists.
- **Timing:** 100–150ms for feedback, 150–300ms for a state change, 300–500ms for a layout,
  overlay or view change, 500–800ms only for an authored focal entrance. Exits faster than
  entrances; a natural deceleration such as `cubic-bezier(0.16, 1, 0.3, 1)`, never bounce or
  elastic by reflex. Long feedback reads as lag.
- **Build:** CSS transitions and keyframes for state and bounded sequences; the Web
  Animations API (or the project's motion library where it runs on CSS or the Web
  Animations API) for interruption and sequencing; view
  transitions where continuity is the point; scroll-driven motion only where the scroll
  relationship means something, with a fallback (on a site, only what `docs/site/core.md`
  → 3 → „Graphics built in the page, and their motion" names: a seam between two grounds,
  and a hero that opens into the next section, held for one and a half to two screens of
  scroll, both drawing what eases toward the scroll position; and
  the slight shift of a hero's depth picture as it scrolls away, `docs/site/pictures.md` →
  „Depth pictures"),
  the page always scrolling at the visitor's own pace, never taken over by a script or a
  smooth-scrolling package; no new dependency for what the stack can
  do. Content is visible in its default state, so a failed script hides nothing; layout
  properties are not animated casually (transforms instead); expensive effects bounded to
  small regions (on a site, a hero's field drawn in code with its opening into the next
  section, or its depth picture, and a seam between two grounds excepted:
  `docs/site/core.md` → 3 → „Graphics built in the page, and their motion"; and a video
  section's loop, `docs/site/pictures.md` → „Video sections"); `will-change` only during a known animation; measured, not assumed fast.
- **Control:** autoplay and sound follow the user's settings; a loop that is not essential
  stops when it is off screen or hidden. **Under reduced motion nothing animates:** every
  motion shows its end state at once, the state it tells still shown
  (`docs/engine/steps.md` → 4, „Motion built in code").

**On app screens:** motion only explains a change of state, gives feedback and keeps
continuity; routine transitions are fast, and nobody waits through a page-load sequence.
**On marketing pages:** motion may carry the voice; one rehearsed focal sequence beats
repeated section reveals.

**Check:** the focal motion is this surface's own; every other motion explains feedback, state
or a relationship; interrupting and repeating it behave; desktop, touch and keyboard paths
work; under reduced motion nothing moves and no state is lost; expensive effects stay smooth;
removing any motion would lose meaning or authored character, not only decoration.

## Delight

Makes the experience memorable at the moments that earn it: the product's character shown
through a useful interaction, a humane response or an unexpectedly considered detail, never a
layer of generic whimsy.

- **Find the moment:** from the product's voice, how often the thing is used and how the user
  feels there: effort worth acknowledging, a wait that can inform, a first use that can
  orient, an error that needs empathy, an interaction whose response can express the brand, a
  capability worth discovering. An ordinary click gets no celebration.
- **One thesis:** a sentence on what the user should feel and why it belongs to this product,
  then the smallest means that delivers it, taken from the product's own mechanism and look:
  a response to a meaningful action, product language that clarifies and carries the voice,
  a recognisable transition, an illustration or detail from the product's world, a discovery
  that reveals real use.
- **By moment:** success matched to effort and consequence (a major milestone may expand, a
  routine save simply feels certain); waiting shows true progress, never fake work or a delay staged for a flourish;
  empty and first use make the next action clear before adding personality; an error leads
  with the problem and the recovery, with no joke about money, privacy, loss or blocked work;
  a repeated interaction still satisfies the hundredth time, any variation coherent and
  predictable enough to trust; discovery never hides what is required.
- **Never:** delaying or hiding the task, overriding conventions or accessibility, an
  unrequested claim, sound without consent, something mandatory or tiring on repeat, an asset
  or a dependency out of proportion. Motion follows „Animate"; loops stop when hidden; screen
  readers, keyboard, touch, translation and cultural context are respected; the intensity
  follows the frequency and the consequence.

**On app screens:** delight is concentrated at first use, completion, recovery and mastery;
reliability carries everything else. **On marketing pages:** personality may run through the
voice, the composition, motion and discovery, provided the product stays the focus.

**Check:** no neighbouring product could use the moment unchanged; it helps understanding,
confidence, motivation or recovery; the interface is as fast and clear without it; it does not
wear on repeat; muted, keyboard, screen-reader, touch and translated paths work.

## Optimize

Speed as a feature: the real bottleneck of this surface is found, fixed and measured. What is
not slow is not optimised.

- **Measured, not assumed**, as a phone on a slow connection sees it, never a fast desktop:
  the largest contentful paint (under 2.5s), the cumulative layout shift (under 0.1) and
  what is downloaded are measured only on a site's built pages, by `design-harness
  load-speed` where the procedure runs it (`docs/site/core.md`); everywhere else, and for
  the interaction to next paint (under 200ms) and the frame rate (16ms a frame), the
  bottleneck is read from the code and named unmeasured, never measured by a script of
  the builder's own.
- **Loading:** images in modern formats, sized to their display, compressed (80–85%
  quality), lazy below the fold and never above it, with dimensions or an `aspect-ratio`
  set; scripts split by route and component, unused code and dependencies removed, heavy
  parts loaded on demand; unused CSS removed and the critical part first; system fonts
  where they serve, else fonts subset, few weights, preloaded where critical, with
  `font-display: swap` or `optional`; non-critical resources deferred, likely next pages
  prefetched; server rendering, caching and a CDN where the project has them.
- **Interaction:** long tasks broken up, heavy computation off the main thread (a worker),
  less script run, non-critical script deferred.
- **Rendering:** reads and writes to the layout batched, never interleaved; `contain` and
  `content-visibility` for independent regions and long lists; a smaller, flatter DOM;
  virtual scrolling for very long lists; re-renders reduced and expensive values memoised
  where the framework calls for it.
- **Motion:** CSS animation where it can, transforms and opacity first, blur, filters and
  shadows bounded to small areas; `requestAnimationFrame` for script animation; scroll
  handlers throttled, or an IntersectionObserver; no long script while something animates.
- **Network:** fewer requests (sprites, small critical assets inlined, unused third-party
  scripts removed); paginated APIs that send only what is needed; compression and caching;
  lighter loading on a slow connection where the product adapts to it.
- **Layout shift:** nothing injected above content already shown; space reserved for embeds.
- **Never:** accessibility or a function traded for speed, `will-change` everywhere,
  micro-optimisation before the biggest bottleneck.

**Check:** the numbers moved on the same measurement; nothing regressed; it feels faster.
