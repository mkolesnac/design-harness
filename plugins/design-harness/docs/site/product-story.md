# The site procedure — the product story

Read by a site run where a direction, a composition's card or a note gives a page a
product story: by the directions agent and the builder of a direction's live first screen
(`docs/site/look.md` → 3 → „B. The language"), by the agent that draws a composition's
screens (`docs/site/page.md` → 3 → „C"), by the implementer of a build that places one
(„On the page") and by the capture agent at step 6. It adds to `docs/site/core.md` and
`docs/site/pictures.md` at the places they name it, and replaces no sentence of either;
paths written `docs/…` are under the plugin root.

A **product story** is a picture of the app (`docs/site/core.md` → 3 → „Every picture of
the app starts as a brief") that plays, in the page's own code, a few moments of one task
the product does, from what starts it to its result, and then loops: a request arrives,
the product works on it, a person approves, the result lands. It is the app at work, which
is to software what footage is to a product with a place, a thing or people
(`docs/site/pictures.md` → „Video sections" → „When a run proposes one"), drawn as a
designed piece, true to the app in what it claims and free in how it looks (`PRODUCT.md`'s
pictures' rules). It is a graphic built in the page with its motion (`docs/site/core.md`
→ 3 → „Graphics built in the page, and their motion"), filmed and judged as that passage
says, with what this doc adds. It answers nothing but its pause button, so it is no
interactive element (`docs/site/interactive.md`); a section that carries one is not one an
interaction maker takes, unless a note asks for an element there
(`docs/site/interactive.md` → „3. The place").

## When it fits

All four hold:

- **The product is software**, its app or its output seen on a screen.
- **What the page claims happens over time:** something comes in and something comes out,
  or work passes between people or tools, so that one still shows only its end. A claim
  that is one number, one document or one list is a still's.
- **Something of the app is at hand** to draw it from: a `ui` surface, or the app's
  screens or what it makes in the project's files or given by the owner
  (`docs/site/core.md` → 3 → „Every picture of the app starts as a brief" → „The screen").
  While the product is not open yet and nothing of it is at hand, it does not fit: a
  working screen is what that passage rules out there.
- **Nothing rules it out:** no note of the owner's („keep it still", „no animation") and
  no rule of the site's `PRODUCT.md` or „Design-run instructions" against motion or
  against showing the app at work.

Where it fits:

- **On the look route, one direction of the three leads with one** in its hero
  (`docs/site/look.md` → 3a, „what it leads with"), its story written from the direction's
  own idea, and the other two lead as their ideas choose, a second product story among
  them where it is that direction's own idea, never one copied from the first. It moves,
  so it is never the round's quiet one. Where the owner's note asks for less („too loud",
  „busy"), or where a new round's or a redrawn pair's brief carries the owner's words
  against it, no direction is made to take one. A pair redrawn for the owner's change keeps
  its lead unless the change is to it.
- **On a page rework,** a composition's card may give its hero or one section a product
  story („What carries each section's finish is on the card", `docs/site/page.md` → 3 →
  „C"); none is made to.
- **A note that asks for one** („show the app at work", „animate the hero's app") is the
  owner's word for it on any run that draws a first screen: it is built in the section the
  note names, else in the hero, though no direction or card proposed it; where the page
  already carries one, the note's takes its place. Where it does not
  fit for want of something of the app at hand, or of a claim that happens over time, the
  report says which and the section keeps its still.
- **One a page.** A page carries one product story, as it carries one authored moment
  (`docs/engine/refuse.md` → „Motion"), and no other piece in its viewport loops beside it.

## The story

Written into the picture's brief beside its look at a glance, as its „The story" lines,
before its first screen is drawn:

- **The task:** one capability of the product facts (`surfaces.<s>.records.facts`), from
  what starts it to the result the hero's or the section's claim promises, in the
  visitor's words. Where the facts name a moment (`docs/site/core.md` → 3 → „Every picture
  of the app starts as a brief" → „The claim"), the story ends on it.
- **The scenes:** three or four, each a state of the app — a screen or the part of it that
  matters, a message, a document it makes — by the name the app gives it, each with its
  own „The screen" and „The records" lines as the brief has them: the app's strings, read
  from its code, and records an account of the app could hold (the demo account's where
  the project has a `ui` surface). From one scene to the next exactly one thing happens,
  its cause shown with it: a row arrives, a panel the product fills slides in, a status
  changes, a person's avatar or a pointer presses the one control that moves the task on.
  A tool or a service appears only where the product really works with it (the product
  facts say so), by its own mark; an invented customer's matter never leads a scene
  (`docs/site/look.md` → 3a → „An invented example never leads the page").
- **The end:** the last scene is the result, shown and not told — the paid invoice, the
  merged change, the answer sent. It is also the still: what the frame shows before the
  script runs, without it, for a visitor who asked for less motion or to save data, in the
  generated render of a language pair, on every sheet and in every blind reading of a
  still („The check").
- **The timing:** each scene stays until its new words can be read, about 1.5 s and
  0.3 s for each word that appears; each change takes 300 to 500 ms with a natural
  deceleration (`docs/engine/fixes.md` → „Animate" → „Timing"); the last scene stays
  longest, 3 s at the least; the whole loop runs 8 to 20 s. The loop starts again with the
  first scene fading in over the last, never by playing the story backwards.
- **The words** of every scene are copy, checked as a designed piece's are
  (`docs/site/core.md` → 3 → „The words inside a designed piece are copy"): one section of
  the copy file per scene, the story's task as its `>` note. The story carries no caption
  and no step labels of its own; the section's heading and lead say what it proves.

## The finish

It is drawn as finished as the craft bar's ambition says its sites' pictures are
(`docs/site/look.md` → 3a → „A direction's pictures show the thing itself"), in the
direction's, the card's or the settled look's means, and read before it is admired: a
visitor who watches one loop can say what the product did. Clarity comes first, so the
hero around it keeps the plain layout its direction or card gives it, and the story adds
nothing to the page but its frame:

- **The app's parts, redrawn:** its panels, rows and messages in the page's faces and
  palette, no app chrome (`docs/site/core.md` → 3 → „Every picture of the app starts as a
  brief" → „The chrome"); the words a scene rests on at 14 px or more, at the piece
  scale's floor in `DESIGN.md` where that is larger.
- **One panel in focus.** Each scene shows one part of the app large enough to read,
  the part in play; what the earlier scenes showed steps back or leaves. Nothing stands
  beside it that the visitor must work out: no icon, chip or line that is not the app's
  own, and a person or a tool taking part appears only where the task cannot be told
  without them, as the app itself shows them (an avatar, a sender's name).
- **What decorates it** is the look's own ground and light: a ground of colour or light
  behind the frame, the frame's depth (a shadow, a fine border), in the page's palette
  (`IDENTITY.md`'s palette), as a designed piece's decoration is (`docs/site/core.md` → 3
  → „Every picture of the app starts as a brief" → „The staging"). Its depth and colour
  reach the direction's or the card's amount through these, never through more pieces.
- **One frame:** its size is set once, by an `aspect-ratio`, and every scene plays inside
  it, so nothing on the page moves when a scene changes; it stays in its section, never
  across the window's full width.
- **At the phone width** it is cut down, never shrunk: one panel a scene, fewer people and
  tools around it, its words still at their floor.

## How it is built

In HTML and CSS, SVG where a mark is drawn, with no new package, no video file and no
generated picture but an illustration inside it as a designed piece may carry one. The
scenes are played by CSS animations or the Web Animations API on one shared length, never
by timers in a script, so a filmstrip can hold and step them
(`design-harness mock-shots --help`) and the pause stops them all:

```html
<div class="product-story">
  <div class="product-story-frame" role="img" aria-label="…" style="aspect-ratio: 16 / 10">
    <div class="product-story-scene" data-scene="1" aria-hidden="true">…</div>
    <div class="product-story-scene" data-scene="2" aria-hidden="true">…</div>
    <div class="product-story-scene product-story-end" data-scene="3" aria-hidden="true">…</div>
  </div>
  <button class="product-story-pause" type="button" aria-pressed="false"
          data-pause="…" data-play="…">…</button>
</div>
```

```css
.product-story { position: relative; --story-length: 14s; }
.product-story-frame { display: grid; overflow: hidden; }
.product-story-scene { grid-area: 1 / 1; opacity: 0; }
.product-story-end { opacity: 1; }
.product-story-pause { display: none; }
.product-story.is-live .product-story-pause { display: block; }
.product-story.is-live .product-story-scene {
  animation: var(--scene-keyframes) var(--story-length) infinite;
}
@media (prefers-reduced-motion: reduce) {
  .product-story-scene { animation: none !important; }
}
```

```js
const still = matchMedia('(prefers-reduced-motion: reduce)').matches || navigator.connection?.saveData
for (const story of document.querySelectorAll('.product-story')) {
  if (still) continue
  const button = story.querySelector('.product-story-pause')
  let held = false
  let seen = false
  const run = () => {
    for (const a of story.getAnimations({ subtree: true })) {
      if (seen && !held && !document.hidden) a.play()
      else a.pause()
    }
  }
  story.classList.add('is-live')
  new IntersectionObserver(([entry]) => { seen = entry.isIntersecting; run() }).observe(story)
  document.addEventListener('visibilitychange', run)
  button.addEventListener('click', () => {
    held = !held
    run()
    button.setAttribute('aria-pressed', String(held))
    button.textContent = held ? button.dataset.play : button.dataset.pause
  })
}
```

Each scene's `--scene-keyframes` names its own `@keyframes`, which show it for its share
of the loop and hide it for the rest, the end scene's showing it last and longest. The
script is the site's own, inline or its framework's island, written in its language. The
markup holds every scene's words, so a failed script hides nothing and shows the end.

- **It plays only while in view** and while the page is in front, and never for a visitor
  who asked for less motion or to save data, who sees the end scene.
- **The pause button is always there** while it plays, since it moves for longer than five
  seconds beside the page's words (WCAG 2.2.2), as a video section's is
  (`docs/site/pictures.md` → „Video sections" → „The pause button is always there"): a
  real `<button>` in a corner of the frame its scenes leave free, outside the `role="img"`
  part, its words „pause" and „play" in `surfaces.<s>.language`, at least 44 px square,
  reached by the keyboard with a visible focus, and holding the text floor against the
  lightest pixel under it.
- **It is one picture to a screen reader:** the frame's `aria-label` says in one sentence
  what the story shows, from its start to its result, in the page's language; the scenes
  are `aria-hidden`.
- **It costs the page little:** its markup and styles only, so the loading checks at step 6
  hold as for any section (`docs/site/core.md` → 6); a scene's picture is prepared as any
  of the site's generated pictures is.

## The check

Wherever it is built — a direction's live first screen, a coded pair, a composition's drawn
screens, a first screen at C, the built page — the agent that built it, or at step 6 the
capture agent, checks it before it is shown or reported:

1. **Filmed whole:** as `docs/site/core.md` → 3 → „Graphics built in the page, and their
   motion" films a motion that plays as the page loads, its filmstrip spanning one whole
   loop: `--frames` the loop's length over the interval, plus one, at most 60, with
   `--frame-interval` set to fit (400 ms for a loop of up to 20 s), and its one line naming
   what moves, what starts it and what it tells. The frames must show every scene whole and
   its words readable in at least one frame, one change at a time, and the end scene
   standing.
2. **Still for less motion:** the same command with `--reduced-motion` must say „stands
   still", its frames showing the end scene whole.
3. **The pause:** `design-harness app-shots --surface <s> --signed-out --base <url> --states
   <file> --out <dir>/pause` with steps that reach the pause button by the keyboard and
   press it, two `shot` steps a `{ "wait": 1500 }` apart, which must be alike, then press it
   again, and a `report` step after each press for its label, which must change.
4. **As a still:** the end scene, cropped to the frame, stands for the piece in every reading
   of a still — the blind picture reader, the craft-bar readings and the section readings
   (`docs/site/core.md` → 3 → „Beside the craft bar", „The built page is checked as a whole
   page, too") — and its motion is judged from its filmstrip alone.

In a mock or a live first screen, one that fails 1 to 3 is rebuilt once, then dropped,
its section given its end scene as a still and the report saying why (on a live first
screen, its column's caption: the direction is then shown as still); on the built page a
failure is a miss of the fix rounds (`docs/engine/steps.md` → 6, item 4).

## On the page

- **The spec** lists it as one of the motions its screen carries (`docs/site/core.md` → 5
  → „The spec"), by the line its builder returned, with its scenes, its loop's length, its
  end scene as what stands under reduced motion, and the check above as an acceptance
  criterion.
- **The build.** The implementer builds it as the mock has it, in the site's own code, its
  component's header comment opening on the words „Product story", then its brief's task,
  scenes and records as a picture's provenance is (`docs/site/pictures.md` →
  „Provenance"), so a later run knows it as the page's one product story and reads its
  scenes from there.
- **The report** names it in a line or two: the task it plays, its scenes, where their
  screens and records came from, with the link to the page where the owner can watch it.
