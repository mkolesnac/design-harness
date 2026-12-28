# The „Refuse" list

The category's defaults a builder does not reach for unless the brief, or the look the
build keeps, earns them, the
craft habits that go with them, and two rules of direction. The builder of a `site` or
`ui` surface reads this doc whole, with `docs/engine/assessments.md` → „The craft floor"
(`docs/engine/steps.md` → 5); a README's builder reads neither, and that of a site's page made
whole the floor alone (`docs/site/page.md` → 5). How a site earns an item
is its own rule, `docs/site/core.md` → 3 → „The „Refuse" list on this site".

Derived from Impeccable (github.com/pbakaus/impeccable, skill 4.8.0, Apache-2.0): the
„Refuse" section of its `craft-floor.md`, with that guide's „Motion" check, the taste
in its other checks and its closing line, rewritten as the plugin's own text; the
list's items are kept word for word, save the kicker or eyebrow: Impeccable bans it, and
this list holds it as a default like the rest („Earning an item"). A project's
„Design-run instructions" that cite the „Refuse" list of Impeccable's `craft-floor.md`
mean this list, item for item; ones that ban the eyebrow say so in their own words
(„Earning an item").

## Earning an item

These are the category's defaults, not bans: the brief's own words (the spec, what was
picked for it, its named deviations) and the committed look the build keeps (its incumbent,
`docs/engine/assessments.md` → „Polish") earn any of them, save an item the project bans:
one its „Design-run instructions" ban in so many words, and on a site the item `PRODUCT.md`
→ „What binds every design direction" holds. No brief earns such an item. On a `site`
surface `docs/site/core.md` → 3 → „The „Refuse" list on this site" also says how an item is
earned. Reaching for one where the axis is free means the builder was not deciding; seeing
that means rewriting the element, not softening it.

## Page scaffolds

- Same-size cards of icon plus heading plus text as the page structure. Cards are the lazy
  container; nested cards are always wrong.
- The hero-metric template: big number, small label, supporting stats, accent.
- A kicker or eyebrow above a heading. The heading carries its own weight; without a reason for the
  label, delete it and let the heading speak.
- Section numbers (01 / 02 / 03) unless the sequence itself carries information the reader needs.
- A modal for a task that needs neither interruption nor protected focus.

## Surface habits

- Gradient text. Emphasis comes from weight or size.
- Glass and blur as decoration rather than as a specific effect.
- A colored `border-left` or `border-right` above 1px on cards, list items, callouts, or alerts.
- Hard offset shadows (`box-shadow: 4px 4px 0`) outside a world that is actually neobrutalist. The
  zero-blur block shadow is a costume, not a depth system; a world that did not choose it never
  earns it as a default.
- Sparklines, progress rings, and soft-shadowed rounded rectangles standing in for content.
- Monospace as a costume for "technical" rather than for code, data, or measurement.
- A system display face (Impact, Arial Black, the platform sans) as the display voice of an
  own-world page. Source and self-host a face whose character matches the approved lettering; the
  closest installed font is a failure, not a fallback.
- Unicode glyphs or emoji standing in for an icon system. Icons are drawn, from a real library or
  authored SVG, in one consistent stroke and weight.
- Geometric masks standing in for organic contours. A circle, polygon, or radial-gradient cutout
  approximating a photographic subject's edge is the cheap version of the effect and reads worse
  than omitting it. Derive an alpha matte from the actual image, or produce a cut-out asset.
- Light or dark picked by category. Pick it from the use scene: who, where, under what ambient light.

## Craft habits

Checked with the craft floor, in the same look at the render:

- **Secondary text on a coloured ground** takes a tint of that hue or of the
  foreground, never grey.
- **Depth:** a shadow carries an offset and a soft blur; a coloured halo at zero offset
  is decoration.
- **Display type** at most 6rem at the judging viewport, tracking no tighter than -0.04em.
- **Browser surfaces:** what the page did not draw still carries the design. Text selection, the
  caret, custom scrollbars, focus rings, underline offset and the numerals of tabular data are
  themed from the palette, never left at the browser's defaults; where the spec's scope does not
  reach what every screen or page shares, or the procedure keeps it out of the run, one left at the
  default is named, as `docs/engine/assessments.md` → „Polish" → „Establish the system" says, not
  themed. It is the cheapest sign that a page was built rather than assembled, and the one most
  often skipped.

## Motion

One authored moment, not scattered effects and not one identical entrance on every
section. Exponential ease-out from an already-visible default. Reach past transform and
opacity: blur, backdrop-filter, clip-path, mask and shadow belong to the palette while
they stay smooth. Where a surface's procedure says how its motion goes, its words come
first.

## When torn

The craft floor holds the mechanics; it never picks the direction. With every check
green, spend the page on the committed world, and when torn between refined and
committed, commit.
