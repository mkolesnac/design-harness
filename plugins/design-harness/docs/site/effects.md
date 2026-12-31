# Making what moves on a homepage

Read by the builder of a new site's homepage (`docs/site/create.md` → 4): only the part on something
it has decided to use.

## A field or a scene drawn live in code

A gradient, light, a picture made of characters or dots, or a scene in depth, behind the words or
beside them.

- A `<canvas aria-hidden="true">`, in plain script or WebGL, no new package. The section's ground is
  set in CSS too, so the words stand on it if the canvas never draws.
- Drawn at the window's size, pixel ratio capped at 2, at most 30 frames a second, save what the
  scroll moves in it, which is drawn in the same frame. The loop stops while the canvas is out of
  view or the tab is hidden.
- Characters are measured after the fonts have loaded, drawn once into a sprite sheet and placed
  from it with `drawImage`: `fillText` for each of them in each frame is too slow on a large window.
- A scene has one thing the eye goes to first, light that agrees throughout, and the page's palette
  in it. Its edge is meant: cropped by the window, faded into the ground, or framed as the page
  frames its pictures.
- It is there within a second or two and moves slowly from then on, with no jump where its loop
  starts again, and is calm under the words and the menu, whose contrast is checked at the moment it
  is lowest.
- That a scene moves is seen at the first look: two pictures a second apart differ plainly, with no
  searching. A few small parts that glow or sway where they are leave it a still picture. Then the
  words keep the eye: what moves goes evenly and gently, as its weight would have it go, with no
  jolt and no flicker, which pictures a fifth of a second apart, over five seconds, show. Both are
  judged by the scene's own clock, since a machine without a graphics chip draws it slower. In a
  generated picture the movement is mostly in what is drawn over it, in layers of their own: the
  picture itself bent far enough to be seen looks like rubber.
- With reduced motion it draws one whole frame, once.

## Sections that melt into one another

- The change has room, in the two sections' padding: an eighth of the window's height or more, for a
  gradient half of it. No line of text stands in it and no picture is cut by it, save one that makes
  the seam. It reads as one section giving way to the next, never as a strip laid between them.
- A gradient is interpolated in OKLCH (`linear-gradient(in oklch, …)`) or has its stops set by eye,
  so that it passes through no grey or muddy tone and shows no step.
- A texture, a pattern or a picture of the one section may run on into the other and thin out there.
  Marks that dissolve are drawn in a canvas no larger than the band.
- One that moves is driven by the scroll, eases to its position within about half a second, rests
  while the page rests and draws only while in view.
- Without script and with reduced motion it stands still, finished.

## A first screen that opens into the next section

- Both stand in one `position: sticky` stage, in a wrapper taller than the window by one and a half
  to three screens. No script takes over or smooths the scroll, and one turn of the wheel never
  carries the visitor through it.
- At rest the first screen fills the window and is whole, its words clear of the opening, unless it
  is made of them.
- The opening widens evenly over nearly the whole hold, by transforms, a growing `clip-path`, a mask
  or the field's own canvas, and what is drawn eases toward the scroll position.
- The first screen's words stay whole until the opening comes near them, and are gone before it
  reaches them; where they are what opens, they part whole letters at a time. No frame is empty. By
  85 % of the hold the next section stands whole and still.
- Without script and with reduced motion nothing is held: two ordinary sections. It works on a
  phone.

## A recording of the app

- The file is served from the page's own folder, in a `<video muted loop playsinline
  preload="none">` with its poster, and plays only while in view. On a phone it is the phone's
  recording, else a part of the screen that can be read there. With reduced motion and without
  script the poster stands in its place, as a picture: without script a `<noscript>` style hides the
  video and shows it, since a browser lays its own player over a video.
- It belongs to the page: its corners, edge and shadow, or how it fills its part from edge to edge,
  are the page's finish, and it is never shown wider than its file. A browser window or a device is
  drawn round it only where that tells a stranger something the recording alone does not, such as
  where the app is used.
- It is large enough that what changes in it is followed at a glance, and nothing else in the window
  draws the eye from it while that happens.

## Anything else that moves

- **All of it:** its first frame is a finished picture, and so is what stands without script and
  with reduced motion. It is moved by transforms, or drawn in a canvas with the pixel ratio capped
  at 2, with no new package, and only while in view. What the visitor looks at is sharp: a bend, a
  blur or a tilt lies on what arrives, leaves or steps back for something else to be looked at; a
  thing whose surface, fall or depth is what is shown may bend, turn or tilt, by itself or with the
  visitor's hand. A picture meant to be soft stays soft.
- **What plays by itself** starts within half a second of coming into view. A step is led from one
  state to the next, eased, over 0.5 to 1.6 s, never switched; the next follows after 2 to 3 s, and
  a loop of steps is over in about ten seconds. A resting pointer may show more of it, but does not
  stop it; a press, a touch or the keyboard does, and from then on it answers the visitor. Where
  several pictures in one part play, each for a point of its own, they move so little that the eye
  can stay with one, or take turns: the first starts at once, and the others wait as finished
  pictures.
- **What answers the pointer** begins to within a fifth of a second, and when the pointer leaves it
  eases back or rests at what was last pointed at. Pointing moves neither the thing out from under
  the pointer nor anything outside its own group. What it shows or leads to, the keyboard's focus
  shows too. What a visitor on a phone would miss without it stands there from the start or comes
  with a tap.
- **What the scroll changes** leaves the scroll to the visitor. Where it goes through states, they
  are two to four, each clear at a glance, about a screen of scroll for each where the page holds
  it. A change is spread over 300 px of scroll or more, and the state stands whole and still between
  changes.
- **What the visitor moves or tries** follows the hand at once and stays where it was left. It shows
  at rest that it can be used: a neighbour cut by the edge, the pointer's shape, a handle. The page
  still scrolls over it, and arrow keys and named buttons do the same. It never competes with the
  page's main button. On a phone each target is at least 24 px.
