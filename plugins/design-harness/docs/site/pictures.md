# Pictures on the site — making, recording and placing them

The general method behind every picture a marketing site carries: the code and records
behind each kind, and the steps that make one. The implementer reads it on a build that
makes or places a picture (`docs/site/core.md` → 5 → „The implementer"), and a picture
agent reads it before it makes a candidate. Paths written `docs/…` are under the plugin
root; the site's own paths — where its pieces, its served public folder and its sources
records live — are what the site's `PRODUCT.md` → „Design-run instructions" say, or a
file they name; where they say nothing, the served public folder is the framework's
(`public/` in the surface's root, `surfaces.<s>.root`) and the sources records live in
`sources/<kind>/` beside it.

What a picture of the app may be and claim is the site's `PRODUCT.md` (its pictures'
rules); how the look stages one, its `IDENTITY.md`; how each kind looks today, its
`DESIGN.md` (its pictures); which picture a page holds, the page's and its components'
header comments (`docs/site/records.md` → „Four places, each holding one kind of
thing"). Pictures of the app's own screens, captured: `docs/site/app-pictures.md`,
where the project has a `ui` surface.

## Where the pieces live

A picture of the app is a designed piece built in the page's own code — CSS and SVG —
with no image file but the composed captures (`docs/site/app-pictures.md`), the
photographs and the generated pictures of the app's output. Each piece is composed from
the classes the stylesheet's role index names for pieces, and each is drawn from a
written brief (`docs/site/core.md` → 3 → „Every picture of the app starts as a brief"),
kept as its provenance comment (below). The stagings' classes — a photograph panel or
tile, an inset ground, a halo, a lit panel, whatever the look stages pieces with — stand
on their lines of the role index. A new piece comes through a design run and is looked
at on a scratch page at every width before it is placed (`docs/site/records.md` →
„Scratch pages").

## Styles

Every generated picture belongs to a **style**: a file `<style>.json` in the image
styles (`surfaces.<s>.records.imageStyles`) — the style prompt, its rules, its palette, the default engine and
aspect — with its reference images in `<style>/refs/` beside it. `design-harness image
styles` lists them; `design-harness image generate <style> "<subject>"` makes a picture
in one. One style serves every generated picture of one kind on the site, so a later
picture matches the first.

- **A new kind of picture starts its own style** — a painting, an illustration, a kind
  of photograph, a generated picture of the app's output — when a candidate round earns
  it. A direction may bring a style of its own through a design run.
- **A scratch style** is a style file outside the image styles, given to any command by
  its path instead of a name (`design-harness image generate /abs/scratch/<name>.json
  "…"`), its reference images in a folder of the same name beside it
  (`/abs/scratch/<name>/refs/`), the layout the styles folder uses, so `adopt` and
  `train` work on it too. A run keeps it in its scratchpad until the owner picks what it
  made; committing it is copying its file and its folder of reference images into the
  image styles with `cp` (`cp -R` for the folder), both paths written out (`docs/engine/steps.md` → „Who does
  what"). A run
  falls back to one when a direction proposes paintings and has no comp to make them
  from (no image generation for comps), or when a picture agent makes the site's first
  photograph (`docs/site/core.md` → 3 → „A generated picture on the page"); without the image tool's key it makes none
  (both: `docs/site/core.md` → „Build paths" → „Without image generation").
- **A style recorded from finished pictures.** A direction's pictures are usually made
  from its comp with the picture maker (`design-harness generate-image`), not with the
  image tool. When such a direction ships, its style is
  recorded anyway: a style file written from the pictures' prompts and the brief's
  pictures rule, with the approved pictures as its reference images (PNG, through
  `design-harness image adopt <style> <picture.png>`). From then on later pictures in
  that style, and their motion, are made with `design-harness image` and match them.
- **A consistent set.** Generate three or four candidates for the first subject; judge
  each on the page where it will stand — dropped into its slot and screenshot at the
  judging viewport, never as a bare file — against the style's rules and palette and
  for every detail of the subject being plausible; a person approves before anything is
  committed under the served folder; then `adopt` the approved picture and `train` the
  style, so later subjects match it. A set made without that drifts: every prompt gets a
  different illustrator. A picture agent's photograph in a section whose first screen
  the run does not draw is made as `docs/site/core.md` → 3 → „A generated picture on the
  page" says — at most two renders, the site's first photograph in a scratch style
  included — and is not such a set: the picture the owner picks at „A new set of
  photographs" is adopted into the style when the build writes it into the image styles
  (`docs/site/core.md` → 5 → „The spec"), and the style is trained by the run that makes
  its next subject.
- **A style out of use** stays in the image styles with its reference images, so it
  can be read or taken up again; its pictures' records stay in the history of the
  sources record.

**Reference images.** A reference image teaches everything in it, faults included: a
lamp or a glow in the reference comes back in every scene until the reference is
replaced, so when a set is regenerated for a fault, the reference is regenerated and
swapped first. A capture of another site never goes to an image generator as a
reference (`docs/site/core.md` → 3 → „Before the directions or the compositions").

**Never embed a prompt in a file under the served folder:** the prompt and the
provenance live in the sources record, and anything embedded in a served file ships at a
public URL.

## Captures of the app

Only where the project has a `ui` surface (`docs/site/app-pictures.md` → „The capture
command"). A capture is taken from the demo account alone — the account the owner names
when the run first needs a capture, signed in with the surface's saved sign-in
(`design-harness login <u>`, `docs/engine/steps.md` → 2 → „Signing in") — never from a
test account: a test account's names and seeded rows must not reach a piece. The screen
is filled with real records entered through the app's interface rather than data
invented in the database, and no state is
staged suspiciously perfect — five of six done reads as a real morning, six of six as a
mockup. The capture is the reference for a designed piece's labels and states; the
piece chooses its rows and states for the one beat it shows (`PRODUCT.md`'s pictures'
rules), with the same caution.

## Provenance

A comment above each piece's markup names the app screen it abstracts and what it was
checked against — the capture's shot, or the app's source strings, or, where nothing of
the app is at hand, the product facts (`docs/site/core.md` → 3 → „Every picture of the
app starts as a brief" → „The screen"). Whenever that screen
changes, every name, description and state in the piece is checked again against a new
capture or the strings: a piece never updates itself. Decoration and staging take no
entry; a mark laid on any form that carries a state or a label the app does not draw (a
wash across rows, a ring and a tag on one row) is named there. A generated picture's
provenance comment, on the component that places it, starts from its brief and points
to its sources record.

## Clips

A clip is a generated picture's own motion loop, inside the picture's frame — made with
`design-harness image animate <style> <still.png> "<what moves>" --brief <brief.json>`
and finished with `design-harness image finish`, then a masked clip composited back onto
the picture with `design-harness composite-masked`, so only what moves changes and the
rest stays the still's own pixels. The picture's file is its poster and its
reduced-motion still. It reaches a page only in the design run's order: the still
approved first, then the clip, made only on the owner's word, since a clip is paid for (a
hero's depth picture's loop and a video section's generated loop excepted: below, „Depth
pictures", „Video sections")
(`docs/engine/steps.md` → 4 → „What the run decides itself" → „A generated moving
picture is built as its still"; `defaults.images.clipCap` clips per brief at most).

It is placed as a video section's loop is (below, „Video sections" → „Placed with no
autoplay attribute"), inside the picture's own frame: the same markup, the frame as its
wrapper in place of the section and carrying its class `video-ground` (the script finds
the loops by it) and keeping the picture's size, its still's `aspect-ratio` set on it,
since the loop and the still stand absolute inside it; one cut and no `<source media>`; the
same script, so
it plays only while in view and never for a visitor who asked for less motion or to save
data, and the same pause button, since it loops beside the page's words for longer than
five seconds (below, „The pause button is always there").

The poster and the reduced-motion still are the same picture prepared with
`design-harness prepare-web`. A clip's two video files stay together under about
600 KB. A clip is decoration, so it is `aria-hidden` and the page's words carry the
meaning.

Motion built in the page's own code (a CSS or SVG animation) is not a clip: it ships with
the page, reads as its final frame under reduced motion (an interactive element on its item chosen at
rest: `docs/site/interactive.md` → „The maker" → „4. How it behaves"), and is judged from its frames,
filmed as `docs/site/core.md` → 3 → „Graphics built in the page, and their motion" says.

## Depth pictures

A generated picture of the visitor's world — a painting, an illustration or a photograph —
that leads a hero on a first screen the run draws (`docs/site/core.md` → 3 → „A generated
picture on the page") is drawn with depth: the page draws it in a `<canvas>`, each part
shifted by how near it is, so that as the pointer crosses the hero its near parts move more
than its far ones, as a view does when the head moves; and it plays its scene's own motion,
a loop the run makes. It is the lead itself seen in depth, not an effect laid over the page,
which is why it alone may follow the pointer. A picture of the app, or of what the product
makes, is never one: its words and states stay sharp and still (`docs/site/look.md` → 3a →
„A direction's pictures show the thing itself"). Nor is a picture further down the page,
which stays a still or a clip in its frame (above, „Clips") save where a hero that opens
into the next section carries it into its place there (`docs/site/core.md` → 3 →
„Graphics built in the page, and their motion"), nor the hero's picture in a
run that draws no first screen, which keeps it as it stands. Both its map and its loop need
`imageKeys.FAL_KEY`: without it the hero carries its picture as a still
(`docs/site/core.md` → „Build paths" → „Without image generation"), and the report says
what the key would add.

- **Its loop** is made in the run, the owner's word not asked: one of the two generated
  moving pictures `docs/engine/steps.md` → 4 → „What the run decides itself" → „A generated
  moving picture is built as its still" leaves to the run (the other a video section's
  generated loop, below, „Video sections"), at about US$1.12 a clip.
  `design-harness image animate <style> <still.png> "<what moves>" --brief <brief.json>
  --natural-pace --model kling-pro --duration 10 --out <the run's folder>/<name>.loop`, in
  the picture's style, or a scratch style written from its brief where it has none (above,
  „Styles"); the brief's `approved` names where the still was taken (the stop, the
  recommendation, or a direction's live first screen before the pick). The tool keeps the
  camera still and adds nothing, and the loop ends on its still; `--natural-pace` lets what
  moves keep its own pace, where a clip in a picture's frame moves only enough to be noticed
  on a second look. „<what moves>" names only what moves in that scene by itself: water
  flowing, mist or cloud drifting, smoke rising, leaves stirring, a light flickering, a
  moored boat rocking on the water. Nothing crosses the picture or appears in it; nothing
  moves that looks right only where a model gets its physics right (a figure walking or
  rowing, a bird in flight, a vehicle on its way); and the loop tells no story and shows no
  symbol (a light travelling from one place to another, a thing carried across), which a
  visitor reads as motion for its own sake. The loop is judged from the frame sheet
  `animate` writes: the picture's style kept, nothing melting, morphing or added, the calm
  stretch under the words still calm. One that fails is made once more, within
  `defaults.images.clipCap`; a second failure leaves the hero drawn with depth on its still
  alone, and the report says so, with nothing taken back to the owner. The loop is then cut
  whole with `design-harness footage <the run's folder>/<name>.loop/01.mp4 <outBase> --fade 0`
  (the second clip's `02.mp4` where the first failed), a wide and a tall cut under their budgets, like a video
  section's (below, „Video sections" → „Prepared with"),
  and the words over it are measured on its frames (below, „Words over the loop are
  measured on every frame"). It is made once for each picture, where the picture is first
  built in code (a direction's live first screen, else the coded pair, else the built page),
  and carried from there; a picture redrawn after that (a new round, a combined pair, the
  owner's change) is drawn with depth on its still, and gets its loop only once it is picked.
- **Its depth map** is made from what the canvas draws: the wide cut's poster
  (`<outBase>.wide.poster.webp`), whose frame the loop's wide cut keeps pixel for pixel, or,
  with no loop, the still prepared with `design-harness prepare-web`. `design-harness depth
  <that picture> --out <the run's folder>/<name>.depth.png` writes it, near light and far
  dark, each near edge grown so a near thing's rim moves with it, for cents, without
  asking. It is looked at beside the picture; where the tool prints its ✗ and the map reads
  near and far wrongly (the sky near, a figure far), the hero carries its picture with no
  depth (the loop as a video section's ground, else the still), and the report says so.
- **The pointer's answer** is the one answer of a direction that follows the pointer
  (`docs/site/look.md` → 3a → „where it moves, and what answers the visitor"): the nearest
  part shifts about 1.4% of the picture's width across the pointer's whole range (20 px
  at 1440 where the picture spans the hero's width), the farthest hardly at all; it follows the hand with a soft lag, settling within
  about 0.7 s, and comes back to the centre when the pointer leaves the window; scrolling
  the hero away adds a slight shift. Only the picture moves: the words, the buttons and the
  header stand still on it. A visitor without a hovering pointer (a phone, a tablet), or on
  a window taller than it is wide, sees the loop as a video section's ground, with no
  answer to a touch; one who asked for less motion or to save data sees the still, and no
  loop is downloaded. It draws only while the hero is in view and the tab is shown: each new
  frame of the loop, and every display frame while it eases. The loop moves for longer than
  five seconds beside the page's words, so it keeps the pause button (below, „The pause
  button is always there").
- **Placed** so, the loop's cuts, their wide poster and the map copied into the served
  folder (a hero with no loop leaves the `<source>` lines and the button out, its `<img>`
  the still prepared with `prepare-web`):

  ```html
  <section class="depth-ground">
    <img class="depth-ground-still" src="…/hero.wide.poster.webp" alt="" data-depth="…/hero.depth.png" />
    <video class="depth-ground-loop" muted loop playsinline preload="none" aria-hidden="true">
      <source src="…/hero.tall.webm" type="video/webm" media="(orientation: portrait)" />
      <source src="…/hero.tall.mp4" type="video/mp4" media="(orientation: portrait)" />
      <source src="…/hero.wide.webm" type="video/webm" />
      <source src="…/hero.wide.mp4" type="video/mp4" />
    </video>
    <canvas class="depth-ground-canvas" aria-hidden="true"></canvas>
    <button class="depth-ground-pause" type="button" aria-pressed="false"
            data-pause="…" data-play="…">…</button>
    <!-- the section's words, positioned above the canvas -->
  </section>
  ```

  ```css
  .depth-ground { position: relative; overflow: hidden; }
  .depth-ground-still, .depth-ground-loop, .depth-ground-canvas { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
  .depth-ground-loop, .depth-ground-canvas, .depth-ground-pause { display: none; }
  .depth-ground.is-video .depth-ground-loop, .depth-ground.is-depth .depth-ground-canvas { display: block; }
  .depth-ground.is-live .depth-ground-pause { display: block; }
  @media (prefers-reduced-motion: reduce) {
    .depth-ground-loop, .depth-ground-canvas, .depth-ground-pause { display: none !important; }
  }
  ```

  ```js
const DEPTH_SHIFT = 0.014; // the nearest part's shift across the pointer's whole range, as a share of the picture's width
const still = matchMedia('(prefers-reduced-motion: reduce)').matches || navigator.connection?.saveData;
// A hovering pointer on a landscape window: the wide cut, which the map was made from, is the one playing.
const fine = matchMedia('(hover: hover) and (pointer: fine) and (orientation: landscape)').matches;
for (const section of document.querySelectorAll('.depth-ground')) {
  if (still) continue; // the still stands, and no loop is downloaded
  const picture = section.querySelector('.depth-ground-still');
  const video = section.querySelector('.depth-ground-loop source') ? section.querySelector('.depth-ground-loop') : null; // none where no loop was made
  const canvas = section.querySelector('.depth-ground-canvas');
  const button = section.querySelector('.depth-ground-pause');
  const gl = fine ? canvas.getContext('webgl') : null;
  if (!gl && !video) continue;
  let held = false;
  let inView = false;
  section.classList.add(gl ? 'is-depth' : 'is-video');
  if (video) section.classList.add('is-live');
  const play = () => { if (video) inView && !held && !document.hidden ? video.play().catch(() => {}) : video.pause(); };
  const redraw = gl ? drawWithDepth(gl, section, canvas, picture, video) : () => {};
  new IntersectionObserver(([entry]) => { inView = entry.isIntersecting; play(); redraw(); }).observe(section);
  document.addEventListener('visibilitychange', () => { play(); redraw(); });
  button?.addEventListener('click', () => {
    held = !held;
    play();
    button.setAttribute('aria-pressed', String(held));
    button.textContent = held ? button.dataset.play : button.dataset.pause;
  });
}

function drawWithDepth(gl, section, canvas, picture, video) {
  const shader = (type, text) => { const s = gl.createShader(type); gl.shaderSource(s, text); gl.compileShader(s); return s; };
  const program = gl.createProgram();
  gl.attachShader(program, shader(gl.VERTEX_SHADER, 'attribute vec2 p; varying vec2 uv; void main() { uv = vec2(p.x, -p.y) * 0.5 + 0.5; gl_Position = vec4(p, 0.0, 1.0); }'));
  gl.attachShader(program, shader(gl.FRAGMENT_SHADER, `precision highp float;
    uniform sampler2D pic; uniform sampler2D depth; uniform vec2 cover; uniform vec2 offset; varying vec2 uv;
    void main() {
      vec2 at = (uv - 0.5) * cover + 0.5;
      float near = texture2D(depth, at).r;
      gl_FragColor = texture2D(pic, at + offset * near);
    }`));
  gl.linkProgram(program);
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const texture = (unit, name) => {
    const t = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, t);
    for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    gl.uniform1i(gl.getUniformLocation(program, name), unit);
    return t;
  };
  const picTexture = texture(0, 'pic');
  const depthTexture = texture(1, 'depth');
  const cover = gl.getUniformLocation(program, 'cover');
  const offset = gl.getUniformLocation(program, 'offset');
  const depthMap = new Image();
  let ready = false;
  depthMap.src = picture.dataset.depth;
  Promise.all([depthMap.decode(), picture.decode()]).then(() => {
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, depthTexture);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, depthMap);
    ready = true;
    resize();
  }).catch(() => { // no depth: the loop plays plain where there is one, else the still stands
    section.classList.remove('is-depth');
    if (video) section.classList.add('is-video');
  });

  const target = { x: 0, y: 0 };
  const at = { x: 0, y: 0 };
  let frameTime = -1;
  let last = 0;
  let pending = 0;
  addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    const r = section.getBoundingClientRect();
    target.x = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width) * 2 - 1));
    target.y = Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height) * 2 - 1));
    redraw();
  });
  document.documentElement.addEventListener('pointerleave', () => { target.x = 0; target.y = 0; redraw(); });
  addEventListener('scroll', redraw, { passive: true });

  function resize() {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    canvas.width = Math.round(canvas.clientWidth * dpr);
    canvas.height = Math.round(canvas.clientHeight * dpr);
    gl.viewport(0, 0, canvas.width, canvas.height);
    const pictureAspect = picture.naturalWidth / picture.naturalHeight || 1.5;
    const canvasAspect = canvas.width / canvas.height;
    const fit = 1 - DEPTH_SHIFT; // enough overscale that no edge ever shows
    gl.uniform2f(cover, (canvasAspect < pictureAspect ? canvasAspect / pictureAspect : 1) * fit, (canvasAspect < pictureAspect ? 1 : pictureAspect / canvasAspect) * fit);
    redraw();
  }
  new ResizeObserver(resize).observe(canvas);

  function draw(now) {
    pending = 0;
    if (!ready || document.hidden) return;
    const r = section.getBoundingClientRect();
    if (r.bottom <= 0 || r.top >= innerHeight) return;
    const dt = last ? Math.min(0.1, (now - last) / 1000) : 0;
    last = now;
    const scroll = Math.max(-1, Math.min(0, r.top / r.height));
    const ease = 1 - Math.exp(-5 * dt); // the picture follows the hand, settling within about 0.7 s
    at.x += (target.x - at.x) * ease;
    at.y += (target.y + scroll - at.y) * ease;
    const easing = Math.abs(target.x - at.x) + Math.abs(target.y + scroll - at.y) > 0.002;
    const playing = Boolean(video) && video.readyState >= 2 && !video.paused;
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, picTexture);
    if (playing && video.currentTime !== frameTime) {
      frameTime = video.currentTime;
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, video);
    } else if (frameTime < 0) {
      frameTime = 0;
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, picture);
    }
    gl.uniform2f(offset, (at.x * DEPTH_SHIFT) / 2, (at.y * DEPTH_SHIFT) / 4);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    if (!easing) last = 0;
    if (easing || playing) pending = playing && !easing ? setTimeout(() => requestAnimationFrame(draw), 33) : requestAnimationFrame(draw);
  }
  function redraw() { if (!pending) pending = requestAnimationFrame(draw); }
  return redraw;
}
  ```

  The script is the site's own, inline or its framework's island, written in its
  language, its numbers kept: plain WebGL, no new package. The still stands under the
  canvas until the first frame is drawn, and without the script it stands alone.
- **Checked** at the judging viewport with `design-harness mock-shots <dir> --pages <the
  page> --element ".depth-ground" --sweep` and judged from its three shots beside the
  still: the near parts shifted and the far ones hardly (the loop plays on through the
  shots, so they differ by its own motion too); no edge of the picture showing; no near
  edge smeared over what lies behind it past a thin seam (a wider one is answered with
  `depth --soften` raised, never with a larger shift). Then once more with `--element
  ".depth-ground" --frames 4 --reduced-motion`, where it stands still. Its loop is checked
  on the built page as a video section's is (`docs/site/core.md` → 6 → „A video section, or
  a clip, is checked on the built page"): the pause button by the keyboard, no loop loaded
  under less motion.
- **It is no motion of the spec's list** (`docs/site/core.md` → 5 → „The spec"), as a
  video section's loop is not, and is judged by these checks, not beside the craft bar's
  moving pieces. A direction it leads moves, so it is never the round's quiet one, save
  where the ambition counts nothing moving and the quiet one is told by its colour and
  depth alone (`docs/site/look.md` → 3a → „The craft bar sets how much, never what").
- **It is decoration:** `aria-hidden`, and the section's words carry its meaning.

## Video sections

A video section is a section whose ground is a muted loop of footage, its words laid over
it or beside it: a hero, or a band further down the page. It and a hero's depth picture
(above, „Depth pictures") are the moving pictures on a site that may fill the window's full
width, beside what is drawn in code across it (a hero's field and its opening into the
next section, a seam between two grounds: `docs/site/core.md` → 3 → „Graphics built in the
page, and their motion"); a clip stays in its picture's frame and an
interactive element in its frame in the page's column (`docs/site/interactive.md`).

- **When a run proposes one.** Where the product has a real place, thing or people a
  visitor would want to see moving — where it is made, grown, served or used, the
  thing itself in use, the people who do the work — and footage of it is at hand or can
  honestly be had (below). A direction may lead with it as with a photograph
  (`docs/site/look.md` → 3a, „what it leads with"), and a composition's card may give a
  section it as its ground (`docs/site/page.md` → 3 → „C", „What carries each section's
  finish is on the card"); no stop asks for it, and it is judged with the rest of the
  direction or the composition. A product that is software has two subjects worth seeing
  move. One is the app at work, its literal footage: the owner's own recording of the app,
  else an app reel recorded from its `ui` surface (below, „App reels"), each where
  `PRODUCT.md`'s pictures' rules let the app be shown so. The other is its visitors' own
  world: the place where they do the work the product serves, their desk, their counter,
  their tools, the people at that work, as a photograph of the visitor's world may show it
  (`docs/site/look.md` → 3a, „A direction's pictures show the thing itself"), from a stock
  or a generated loop (below, 2 and 3). A run proposes a video section for it on the same
  terms as for any product, and never a scenery loop: a landscape, a sky or a street says
  nothing of the visitors' work. A screen whose ground is the visitors' world still shows
  the app on it, as a panel or a piece of the app on that ground, where seeing the app is
  the proof (`docs/site/look.md` → 3a, „what it leads with"): the loop sets the scene and
  never stands for the product.
- **Where the footage comes from, in this order.**
  1. **The owner's own** — a file the run's note names, one in the repository (the served
     folder, the sources record of the site's footage), or one the site's „Design-run
     instructions" name. It is the real thing and costs nothing, so a run uses it without
     asking.
  2. **A stock clip of a general scene** — water, a street, a kitchen, a field, or, for
     software, its visitors' world — under the
     stock photograph's rule (below, „Photographs" → „A stock photograph"): a candidate that
     earned its place on a rendered screenshot, fetched under its licence, its source,
     author and licence recorded, credited where the licence asks. It is found and
     fetched so, and cut with the footage tool, when a direction's live first screen, the coded pair or the first screen that carries it is
     built, its poster standing in that screen, so the owner sees the clip on that screen's
     sheet and it is picked with the first screen that carries it, as a photograph a first
     screen carries is (`docs/site/core.md` → 5 → „A new set of photographs"). A video
     section is proposed only on a screen the run draws, so a section the run does not draw
     keeps the ground it has: what it stands on is layout, left to a run that draws it
     (`docs/site/core.md` → 2b, item 6).
  3. **A generated loop of a general scene**, or, for software, of its visitors' world —
     its still made first, as a photograph in the site's photograph style (below,
     „Photographs"), and its loop made in the run, the owner's word not asked, as a depth
     picture's is (above, „Depth pictures"; `docs/engine/steps.md` → 4 → „What the run
     decides itself" → „A generated moving picture is built as its still"), when the screen
     that carries it is built: `design-harness image animate <style> <still.png> "<what
     moves>" --brief <brief.json> --natural-pace --no-loop --model kling-pro --duration 15
     --out <the run's folder>/<name>.loop`, the better render, since the loop fills the
     window, the brief's `approved` naming where the still was taken, as for a depth
     picture. It is made with no end frame: a video section's calm scene told to end on its still
     came back frozen in trials, where one left to end freely moved at a glance. It is made once for each still, where the screen
     that carries it is first built in code, and carried from there; the owner sees it
     on that screen's sheet and picks it with that screen, as item 2 says of a
     stock clip. „<what moves>" names only what moves in that scene by itself, as „Depth pictures"
     → „Its loop" says (steam rising, a curtain stirring, light and leaf shadows shifting,
     rain running down a window), so a visitor sees it move at first glance and nothing in
     it is made up. The footage tool closes the clip `animate` wrote (its `NN.mp4`) into a
     loop with `--find-loop --length 9` (below, „Prepared with"), since a scene may change
     once and stay changed (a curtain blown in). Where the cut's frame sheet shows the
     clip melting, morphing or adding a thing, or the tool calls the cut a still, the clip
     is made once more within
     `defaults.images.clipCap`; a second failure leaves the section on its still, and the
     report says so, with nothing taken back to the owner.

  A stock or a generated loop shows a general scene, or a software product's visitors'
  world, and is never presented as the product's own place, things or people, nor as a
  customer's: no line, caption or heading beside it says it is theirs. Where the product has a real subject and none of these is at hand, the section
  is built with a photograph as its ground (without the image key, on the ground
  `docs/site/core.md` → „Build paths" names), and the report's „Content to make"
  (`docs/site/core.md` → 7) names the footage to film: what it shows, held still and level,
  in landscape, ten to thirty seconds with nothing cut in it.

  For a product that is software, footage of the app is the owner's own recording of the
  app, else an app reel (below, „App reels"), made where a stock clip would be found, its
  poster standing in the same screens; footage of its visitors' world is the second or
  the third. Where a section's card asks for the app at work and neither can be had (no
  `ui` surface, no saved sign-in, the app not running), the section takes no video ground:
  its picture is a composed capture or a designed piece, and „Content to make" names the
  recording to make (the task, at the app's own window size), never scenery to film.
- **Prepared with `design-harness footage <source> <outBase> [--start <s>] [--length <s>]
  [--fade <s>] [--find-loop] [--focus x,y] [--tall-focus x,y]`**: a loop of eight to
  twenty seconds from a stretch with no cut in it, calm enough under the section's words, closed into a
  loop with no jump (for footage that does not loop by itself, a stock clip, the
  owner's or a generated clip, `--find-loop --length 9` takes the stretch whose end blends into its start most
  cleanly, a loop of eight to twenty seconds once the one-second fade is laid over it), as a wide cut for a desktop window and a tall cut for a phone held upright, each a
  silent WebM and MP4 under its budget (`defaults.video.wideKB`, `defaults.video.tallKB`),
  each with its first frame as its poster and reduced-motion still. The run judges each cut
  by the frame sheet and the numbers the tool prints; a warning is answered with another
  stretch or a smaller cut, never passed over, and the tool's exit 2 (a file over its
  budget) with a shorter `--length` or a smaller cut (after `--find-loop`, its found
  `--start` with a shorter `--length`, no less than nine seconds, and no `--find-loop`;
  where the stretch found is nine already, a smaller cut). `<outBase>` lies in the run's
  folder in the scratchpad (the one `design-harness run resume` restores), where the cut is made when a direction's live first screen, the coded pair or the first screen that carries it
  is built, and where the frame sheet, the frames and the tool's JSON stay for step 6
  (`docs/site/core.md` → 6); the build copies each cut's WebM, MP4 and poster into the
  served folder with `cp`, both paths written out (`docs/engine/steps.md` → „Who does
  what"), and nothing else of it. The source, the stretch, the command and, for stock, the licence go into the sources
  record of the site's footage, a record of its own kind (below, „Records beside, never in,
  the served folder"). The source itself is not committed.
- **Placed with no autoplay attribute**, so a visitor who asked for less motion, or to save
  data, downloads no more than its posters:

  ```html
  <section class="video-ground">
    <video class="video-ground-loop" muted loop playsinline preload="none"
           poster="…/hero.wide.poster.webp" aria-hidden="true">
      <source src="…/hero.tall.webm" type="video/webm" media="(orientation: portrait)" />
      <source src="…/hero.tall.mp4" type="video/mp4" media="(orientation: portrait)" />
      <source src="…/hero.wide.webm" type="video/webm" />
      <source src="…/hero.wide.mp4" type="video/mp4" />
    </video>
    <picture class="video-ground-still">
      <source srcset="…/hero.tall.poster.webp" media="(orientation: portrait)" />
      <img src="…/hero.wide.poster.webp" alt="" />
    </picture>
    <button class="video-ground-pause" type="button" aria-pressed="false"
            data-pause="…" data-play="…">…</button>
    <!-- the section's words -->
  </section>
  ```

  ```css
  .video-ground { position: relative; overflow: hidden; }
  .video-ground-loop, .video-ground-still img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
  .video-ground-still, .video-ground-pause { display: none; }
  .video-ground.is-live .video-ground-pause { display: block; }
  .video-ground.is-still .video-ground-loop { display: none; }
  .video-ground.is-still .video-ground-still { display: block; }
  @media (prefers-reduced-motion: reduce) {
    .video-ground-loop { display: none; }
    .video-ground-still { display: block; }
  }
  ```

  ```js
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches || navigator.connection?.saveData
  for (const section of document.querySelectorAll('.video-ground')) {
    if (still) { section.classList.add('is-still'); continue }
    const video = section.querySelector('video')
    const button = section.querySelector('.video-ground-pause')
    let held = false
    section.classList.add('is-live')
    new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !held) video.play().catch(() => {})
      else video.pause()
    }).observe(section)
    button.addEventListener('click', () => {
      held = !held
      if (held) video.pause()
      else video.play().catch(() => {})
      button.setAttribute('aria-pressed', String(held))
      button.textContent = held ? button.dataset.play : button.dataset.pause
    })
  }
  ```

  The script is the site's own, inline or its framework's island, written in its
  language. It plays the loop only while the section is in view and only for a visitor
  who has not asked for less motion or to save data; one who asked sees the still (in its
  tall cut on a phone held upright). Without the script the poster stands.
- **The pause button is always there** while the loop plays, since it moves for longer
  than five seconds beside the page's words (WCAG 2.2.2): a real `<button>` in a corner
  the words leave free, its words „pause" and „play" in `surfaces.<s>.language`, at least
  44 px square, reached by the keyboard with a visible focus, and holding the text floor
  against the lightest pixel under it.
- **Words over the loop are measured on every frame**, not on the poster alone: they hold
  their floor at the lightest pixel under them on each of the eight whole frames the tool
  writes per cut, as `docs/site/verification.md` → „Grounds and text, measured" says; a
  frame that breaks it is answered with a darker stretch, a fixed exposure in the
  stylesheet as for a photograph (below), or a scrim under the words.
- **The loop is decoration:** `aria-hidden`, no sound, no caption, and the section's words
  carry its meaning.
- **It is no motion of the spec's list** (`docs/site/core.md` → 5 → „The spec"): its still
  under reduced motion is its poster, the loop's first frame, not a final frame, and it is
  checked on the built page as `docs/site/core.md` → 6 → „A video section, or a clip, is
  checked on the built page" says, not filmed.

## App reels

An app reel is the footage of a product that is software: a short task played in the
real app, recorded frame by frame from its `ui` surface, then set in a window on a ground,
zoomed onto what each moment is about and cross-faded moment to moment
(`design-harness app-reel`). It is a composed capture in motion: taken from the demo
account as „Captures of the app" says, its records real and entered through the app, and
it reaches a page only where a composed capture or a recording may
(`docs/site/app-pictures.md` → „In the build"). It is footage in every other respect: a
video section's ground or a hero's picture, cut, placed, paused and checked as „Video
sections" says.

- **The task** is one the product facts name, the one the section's words are about,
  played as a user does it: three to five shots, one moment each (the list, the record
  opened, the field filled, the result), eight to twenty seconds in all. A shot that would
  leave its page (a form sent, a link followed) ends there, and the next shot starts on
  the page it reaches: a page that changes inside a shot reads as a cut, which the footage
  tool warns of. Each shot's zoom ends on what its moment is about; the whole window is
  shown once, at the start, so the visitor sees what app it is.
- **The script** is a JSON file in the run's folder: the shots with their routes, the
  setup that brings a screen to where its shot starts (played at full speed, not
  recorded), the steps the shot plays, and the zoom of each; the ground, the window's
  frame and the words' treatment (`design-harness app-reel --help` gives its form). A step
  that saves data saves it in the demo account as a real record it keeps, as a capture's
  records are entered; a shot recorded again later works on a fresh record, or its setup
  removes the one it made before. The frame's `inset` leaves room for the widest and the
  tallest crop the section's ground makes of the reel (`object-fit: cover`), so the
  window's edges stay in view.
- **Its scale** is set by its zooms, not by the capture band (`docs/site/app-pictures.md`
  → „The capture band"), which is a still capture's: at the whole window the app's words
  are small, and each shot's zoom ends close enough that what its moment is about reads at
  the app's own size or larger in the wide cut.
- **Only the surroundings are styled.** The ground is the direction's or the page's own
  (its colour, its gradient, its light, the same CSS), the window's radius, shadow and
  border are the look's; the screens are the app as it draws them, with nothing drawn on,
  added or invented, and no generated frame between them.
- **Its words.** `"text": "keep"` where the words on screen pass the plain-words rule
  (`PRODUCT.md`'s pictures' rules) and the reel stands beside the section's words;
  `"text": "soft"` where they do not, or where the section's words are laid over the reel:
  every word on the screens becomes a smudge of its own colour, so the screen reads as the
  app and only the section's words are read.
- **Made in three commands**, in the run's folder in the scratchpad, where the footage tool
  would make a stock clip's cut: `design-harness app-reel record <script> --out <dir>
  --surface <u>`, `design-harness app-reel compose <script> --out <dir>`, the two frame
  sheets it writes looked at (a shot that shows the wrong screen or an empty state is
  scripted again), then `design-harness footage <dir>/reel.wide.mp4 <outBase>
  --tall-source <dir>/reel.tall.mp4 --fade 1`, its cuts judged and placed as „Video
  sections" says; cut again under a budget, it takes `--tall-source` again. The script, the
  commands and the demo account's name (never its sign-in) go into the sources record of
  the site's footage; the script is kept beside it, so a later run records it again when
  the app changes. A run saved to be picked up later keeps the script and the reel's
  `reel.*.mp4`, `reel.*.frames.jpg` and `reel.json` with the cuts.

## Photographs

A generated photograph — a ground, a tile, a panel's picture — is made in the site's
photograph style (a style of the image styles, its approved pictures its reference
images) and recorded in the sources record of the site's photographs with its prompt,
engine and cut. A new photograph in the style takes the style's reference images, is
judged on a screenshot of the page that shows it, and is approved on that screenshot;
a new set is the owner's to pick (`docs/site/core.md` → 5 → „A new set of
photographs").

- **Prepared from the whole render, never cropped:** the page frames it (CSS
  `object-position`), so one render serves every crop a page asks of it. It is prepared
  with `design-harness prepare-web <render.png> <out.webp> --no-whiten` as WebP under
  120 KB (`--quality` lowered for a file over it), with no JPEG fallback, and set as a
  plain decorative `<img>` (empty `alt`) under `DESIGN.md`'s picture rules. Nobody
  pictured is presented as a customer, and none is captioned or named.
- **Neighbours differ:** two neighbouring blocks or cards show different photographs, or
  one photograph in different crops.
- **The exposure is part of the picture.** A photograph that stands as a ground is set at
  a fixed exposure in the stylesheet's rule for its panel, so its lightest point holds
  the ground's floor against what it sits on (`PRODUCT.md`'s perception checks), and the
  words laid over it hold their floor at the lightest pixel under them. A new or
  re-cropped one is checked on the built page as `docs/site/verification.md` → „Grounds
  and text, measured" says.

**A generated picture of the app's output** — a document on paper, a message on a phone,
made as `docs/site/core.md` → „Build paths" says — is a cutout prepared from its picked
render, never rendered again: `design-harness prepare-web <render.png> <out.webp>
--no-whiten --width <twice its CSS width on the page> --alpha-quality 80 --alpha-floor
<N>`, under 120 KB. Lossless alpha is most of a soft-edged cutout's bytes, and 80 keeps
its edges clean; `--alpha-floor` clears every pixel fainter than N, the faint haze or the
painted transparency checkerboard a generated cutout can carry round its object, which
shows on a dark ground (raise it until the haze is gone on the built page; 160 is a
common value). It is recorded in the same sources record as the photographs, with its
lettering's list and its check, and its words laid over it in HTML stay HTML.

**A stock photograph** goes in only under the same rule — a candidate that earned its
slot on a rendered screenshot. It is found and fetched under the licence's terms and the
project's own editorial rules („Design-run instructions" name its tooling, where it has
one); a kept photograph's original, at least 2000 px wide, is downloaded from its
photo page. It is committed under the served folder as WebP under 300 KB with a JPEG
fallback, credited where the licence requires, with its source, author and licence
recorded in the photographs' sources record beside the generated ones. A testimonial's
consented photograph is the one place a recognisable customer's face may appear.

## Records beside, never in, the served folder

The site's served public folder is served verbatim, a `README` included. A note about an
asset — its source render, its prompt, its licence, its lettering's check, a capture's
shot and cut — goes in a sources record (`SOURCES.md`) in a folder per kind of asset
outside the served folder, where the site's „Design-run instructions" say those records
live (else `sources/<kind>/` in the surface's root), never in a file beside the asset. A record per kind: the generated pictures and
photographs, the captures, the footage of video sections, an illustration's own kind.
