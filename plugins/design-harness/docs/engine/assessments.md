# The assessments

How a design run judges a surface and finishes what it builds: the two assessments of
the diagnosis, what each returns, the synthesis, the score and its record, severity, and
the two passes a builder makes on its own work, the craft floor and polish. The steps
say when each runs, who runs it and what it is handed (`docs/engine/steps.md` → 3, 5
and 6); a surface's procedure adds to a return or leaves a part out (a README runs no
Assessment B, and a site's page built whole gets Assessment A alone, at step 6:
`docs/site/core.md` → 3). Each section is read by whoever the step that uses it hands it to,
and „Assessment A — design review" comes with „The score", „Severity", „Heuristics",
„Cognitive load" and „Personas". `PRODUCT.md` and the standing decisions it records outrank
every rule here they contradict, and a page is looked at only as „Who does what" says
(`docs/engine/steps.md` → „Who does what").

Derived from Impeccable (github.com/pbakaus/impeccable, skill 4.8.0, Apache-2.0): its
guides `critique.md`, `polish.md` and the „Verify" half of `craft-floor.md`, rewritten as
the plugin's own text. What the procedure does in their place (the questions, the
report, the browser, the hand-over to polish) is the procedure's; what no run reaches
(native platforms, desktop apps, a single-context fallback, command suggestions, an
ignore file) is left out. Its „Refuse" list is `docs/engine/refuse.md`.

## The two assessments

- **Both run at the diagnosis, each an isolated background agent**; step 6 runs A alone.
  Neither sees the other's output or the owner's notes; B may start first, and A never sees
  what B found. No finding reaches the owner before the synthesis.
- **A skipped detector fails the diagnosis**, unless the detector fails to load or
  crashes after a real attempt: then B reports it unavailable and the run goes on.

## Assessment A — design review

A design director's review. It judges what the captures and inventories the orchestrator
hands it show, which stand in for a live inspection of its own (`docs/engine/steps.md` →
3 says the one state it may capture), and reads the relevant source files behind them to
locate a fault. It weighs:

- **Design specificity** — do its words, pictures and visual language, read together, belong to this
  product? A usual arrangement that suits it is no fault.
- **The whole design** — hierarchy, information architecture, emotional fit,
  discoverability, composition, type, colour, accessibility, states, copy, edge cases.
- **Cognitive load** — by „Cognitive load": the checklist's failures, and each decision
  point with more than four visible options.
- **The emotional journey** — the peak and the end, the valleys, reassurance at the
  high-stakes moments.
- **The heuristics** — each of the ten scored 0–4 by „Heuristics", or n/a as „The score"
  allows.
- **The personas** — two or three, by „Personas".

**Its return**, in this order, after what the step that starts it puts first:

1. **The specificity verdict** — its own, unanchored: the whole's coherence, structural
   sameness, choices made without this product in mind (a usual one is none where you can say why it
   suits), missed chances for the product's character.
2. **The heuristic table** — number, heuristic, score, key issue; the total over the
   applicable maximum, with its band („The score").
3. **Cognitive load** — the failed checklist items, their count and rating, the
   overloaded decision points.
4. **The emotional journey.**
5. **The overall impression** — what works, what does not, the single biggest
   opportunity.
6. **What works** — two or three things, each with why it works.
7. **Priority issues** — the three to five that matter most, in order, each with its
   severity („Severity"): what it is, why it matters to the user, and the concrete fix.
8. **Persona red flags** — per persona, the exact elements and interactions that fail
   them; never a description of the persona.
9. **Minor observations.**
10. **Questions to consider** — provocative questions that might open a better solution
    („What would a confident version of this look like?").

**Its voice:** direct and specific („the submit button", never „some elements"); what
is wrong and why it matters to the user; a concrete fix, never „consider exploring …";
ranked without mercy, since where everything matters nothing does; criticism not
softened.

## Assessment B — detector and browser evidence

- **The detector:** `design-harness detect-overlay` as `docs/engine/steps.md` → 3 runs it, on three
  to five representative pages of a target that has several. It loads the plugin's copy of
  Impeccable's in-page detector into each rendered page and reads its findings, then draws them as
  an overlay for its screenshots. Its screenshots are the evidence, linked by path; nothing is
  presented in a browser, and no tab is said to be open for the owner. The rules
  `defaults.detector.off` names are off, and on a `ui` surface those `defaults.detector.offOnUi`
  names too (`docs/settings.md`). A detector that fails to load is reported as „detector
  unavailable".
- **Its return:** the findings with their counts, rule names and the elements they sit
  on (page and viewport); the contrast reads that did not pass; the false positives it
  sees; each page or step skipped or failed, with its concrete reason. B reads each page at
  rest and with one sign-in, so a piece a page shows only once walked to it (a result, an
  opened part), or only to another account (an empty account's zero state), is never
  overlaid: the synthesis reads B's silence on such a piece as not looked at, never as
  clean.

At step 3 the orchestrator reuses B's findings, and runs the detector again only where B failed,
was cut short, or left out the counts, rule names or locations.

## The synthesis

The orchestrator weaves A and B into one diagnosis, never one after the other: where the
review and the detector agree, what only the detector caught, which detector findings are
false positives, the findings summed up with their counts and the elements they sit on;
where the detector failed, it says no detector evidence is available. Then the owner's
notes are taken (step 0) and the before score is recorded („The score" → „Its record").

The owner is asked nothing the run can settle itself. Findings are ranked by the outcome
`PRODUCT.md` names; how much is taken on is the run's recommendation (`docs/engine/steps.md`
→ 4), within the scope step 0 set, every note answered as step 0 says; a constraint is a binding
rule, and a fix one blocks is asked as `docs/engine/steps.md` → 3 → „A P1 or P2 finding
whose recommended fix a binding rule blocks" says; an assumption made in place of a
question is listed for step 4's print. Each finding is mapped to its fix by
`docs/engine/steps.md` → 3 → „Decide what the change needs".

## The score

The score is the design health score, Assessment A's alone. **The heuristic table** carries the ten
heuristics of „Heuristics", each scored 0–4 with its key issue, and the total over the applicable
maximum: four times the number of heuristics scored, /40 when all ten apply, /32 when two are n/a;
never /40 over a partial set. A 4 means genuinely excellent; most real interfaces score 20–32 of 40.

### What may be n/a

On a `site` surface heuristics 7 (flexibility and efficiency) and 10 (help and
documentation) may be n/a. On any surface, a README's included, a heuristic that
genuinely cannot apply to it may be n/a. Nothing else is: on a `ui` surface the ten are
scored, save that clause. An n/a carries a one-line reason in its score cell.

### The bands

| Band | Of 40 | Share | What it means |
|---|---|---|---|
| Excellent | 36–40 | 90 % and up | minor polish only |
| Good | 28–35 | 70 % and up | weak areas to address on a solid base |
| Acceptable | 20–27 | 50 % and up | significant improvements needed before users are happy |
| Poor | 12–19 | 30 % and up | a major overhaul; the core experience is broken |
| Critical | 0–11 | below 30 % | unusable as it stands; a redesign |

Under a maximum below 40 the band is read from the share: 24/32 is 75 %, Good.

### Its record

The orchestrator stores the before score at step 3 and the after score at step 6, under one
target string at both: the scoped page's path on the dev server (`/pricing/`; the homepage
as `index`); where the run scoped the whole surface, or a part with no path of its own (a
drawer, a modal), the surface's name (`surfaces.<s>`: `web`, `app`); on a product UI's
second area, its start route (`/team`); for a README, its path. A slug is never written by
hand.

1. `design-harness critique-storage slug "<target>"` checks the target; where
   it exits non-zero, nothing is stored or read this run, and the run goes on.
2. The body goes to a temporary file: the synthesised critique — the heuristic table,
   the specificity verdict, the priority issues, the persona red flags, the minor
   observations and the questions.
3. The write, its metadata as JSON:

   ```
   DESIGN_HARNESS_CRITIQUE_META='{"target":"<the target>","total_score":<n>,"max_score":<n>,"na_heuristics":"<comma-separated numbers, or empty>","p0_count":<n>,"p1_count":<n>}' \
     design-harness critique-storage write "<target>" <body file>
   ```

   `max_score` is the applicable maximum, so a later reading tells a renormalised total
   from a full one.
4. The temporary file is deleted whether the write succeeded or not; a failed deletion
   is one line in the report.

A failure here never stops the run: the error is noted and the run goes on, and the helper's
JSON is never shown to the owner. The records live in the tree the run works in (its
worktree, where it entered one), so the before → after a report prints comes from this run's
own two scores, never from `critique-storage trend`. Where `trend "<target>" 5` is read, a
record without `max_score` counts as 40. No step reads a record back into a build or closes
one.

## Severity

| | Name | What it means | Action |
|---|---|---|---|
| **P0** | Blocking | prevents completing the task | a showstopper, fixed first |
| **P1** | Major | significant difficulty or confusion | fixed before release |
| **P2** | Minor | an annoyance with a workaround | fixed in the next pass |
| **P3** | Polish | no real effect on the user | fixed if time allows |

Unsure between two levels: would a user contact support about it? If so, it is at least
P1. What a run does with each level is the procedure's.

## Heuristics

Nielsen's ten usability heuristics, each scored 0–4. A 4 means genuinely excellent, not
„good enough".

### 1. Visibility of system status

Users are kept informed by timely feedback. Check for: loading indicators during async
operations; confirmation of actions (save, submit, delete); progress through steps;
the current place in the navigation (breadcrumbs, active states); form validation
inline, not only on submit.

0 no feedback, the user guesses what happened · 1 rare: most actions show no response ·
2 partial: some states shown, major gaps · 3 good: most operations give clear feedback,
minor gaps · 4 every action confirms, progress always visible.

### 2. Match between system and the real world

The user's language and real-world conventions, information in a natural, logical order.
Check for: familiar terms, no unexplained jargon; the order users expect; recognisable
icons and metaphors; the language of the audience's domain; a natural reading flow.

0 pure technical jargon, alien to users · 1 mostly confusing, needs domain expertise ·
2 mixed: some plain language, some jargon leaks through · 3 mostly natural, an
occasional term needs context · 4 the user's language, fluently, throughout.

### 3. User control and freedom

A clear emergency exit from an unwanted state, without a long dialogue. Check for: undo
and redo; cancel on forms and modals; a clear way back to safety (home, previous); an
easy clearing of filters, search and selections; an escape from long or multi-step
processes.

0 users are trapped, no way out without reloading · 1 exits hard to find · 2 main flows
have an exit, edge cases do not · 3 users can exit and undo most actions · 4 undo,
cancel, back and escape everywhere.

### 4. Consistency and standards

Users never wonder whether different words, situations or actions mean the same. Check
for: one term for one thing throughout; the same action giving the same result
everywhere; platform conventions; visual consistency (colour, type, spacing,
components); consistent interaction (the same gesture, the same behaviour).

0 inconsistent everywhere, like products stitched together · 1 many inconsistencies,
similar things look or behave differently · 2 main flows match, details diverge ·
3 mostly consistent, an occasional deviation, nothing confusing · 4 a cohesive system,
predictable behaviour.

### 5. Error prevention

A design that prevents a problem beats a good error message. Check for: confirmation
before destructive actions (delete, overwrite); constraints against invalid input (date
pickers, dropdowns); smart defaults; labels that prevent misunderstanding; autosave and
draft recovery.

0 errors easy to make, no guardrails · 1 few safeguards, most inputs unchecked ·
2 common errors caught, edge cases slip · 3 most error paths blocked in advance ·
4 errors nearly impossible, by smart constraints.

### 6. Recognition rather than recall

Little to remember: objects, actions and options visible or easy to retrieve. Check for:
visible options, not buried in hidden menus; help in context (tooltips, inline hints);
recent items and history; autocomplete and suggestions; labels on icons, no icon-only
navigation.

0 heavy memorising of paths and commands · 1 mostly recall, many hidden features, few
cues · 2 main actions visible, secondary features hidden · 3 most things discoverable,
few memory demands · 4 everything discoverable, nothing to memorise.

### 7. Flexibility and efficiency of use

Accelerators, unseen by novices, speed up experts. Check for: keyboard shortcuts for
common actions; customisable elements; recent items and favourites; bulk and batch
actions; power features that do not complicate the basics.

0 one rigid path, no shortcuts or alternatives · 1 few alternatives to the main path ·
2 basic keyboard support, limited bulk actions · 3 keyboard navigation and some
customisation · 4 many paths, power features, customisable.

### 8. Aesthetic and minimalist design

No irrelevant or rarely needed information; every element serves a purpose. Check for:
only what is needed visible at each step; a clear hierarchy directing attention;
purposeful colour and emphasis; no decorative clutter competing for attention; focused,
uncluttered layouts.

0 overwhelming, everything competes equally · 1 cluttered, hard to find what matters ·
2 main content clear, the periphery noisy · 3 focused, minor visual noise · 4 every
element earns its pixel.

### 9. Help users recognise, diagnose and recover from errors

Error messages in plain language that name the problem precisely and suggest a way out.
Check for: no error codes for users; the specific problem („Email is missing @", not
„Invalid input"); an actionable recovery; the error shown beside its source; handling
that does not block or wipe the form.

0 cryptic: codes, jargon or no message · 1 vague: „Something went wrong", no guidance ·
2 names the problem, not the fix · 3 names the problem and offers next steps · 4
pinpoints it, suggests the fix, keeps the user's work.

### 10. Help and documentation

Even where the system works without it, help is easy to find, task-focused and concise.
Check for: searchable help; help in context (tooltips, inline hints, guided tours);
organisation by task, not by feature; concise, scannable content; access without leaving
the current context.

0 no help anywhere · 1 help exists but is hard to find or irrelevant · 2 a FAQ or docs,
not in context · 3 searchable, mostly task-focused · 4 the right help at the right
moment.

## Cognitive load

The mental effort a screen asks for: overloaded users err, tire and leave.

- **Intrinsic** — the task's own complexity, structured, never removable: discrete
  steps, scaffolding (templates, defaults, examples), progressive disclosure, related
  decisions grouped.
- **Extraneous** — effort the design adds, removed without mercy: navigation that needs
  a mental map, labels that make users guess, clutter competing for attention,
  inconsistent patterns that block learning, needless steps between intent and result.
- **Germane** — effort spent understanding, which leads to mastery, supported:
  complexity revealed gradually, consistent patterns that reward learning, feedback that
  confirms understanding, onboarding that teaches by doing rather than by walls of text.

**The checklist**, each item passed or failed:

- **Single focus** — the primary task can be done without competing elements.
- **Chunking** — information in digestible groups of four items or fewer.
- **Grouping** — related items visibly together (proximity, borders, a shared ground).
- **Visual hierarchy** — what matters most is clear at once.
- **One thing at a time** — one decision before the next.
- **Minimal choices** — four visible options or fewer at any decision point.
- **Working memory** — nothing from a previous screen must be remembered to act on this
  one.
- **Progressive disclosure** — complexity appears only when it is needed.

0–1 failures: low load, good; 2–3: moderate, to address soon; 4 or more: high, a
critical fix.

**Working memory holds four items or fewer** (Cowan, 2001). At a decision point, count
the options, actions and pieces of information the user must weigh at once: four or
fewer is manageable; 5–7 pushes the limit (group them, or disclose progressively); 8 or
more overloads, and users skip, misclick or abandon. So: one primary action, one or two
secondary, the rest in a menu; five top-level navigation items or fewer, the rest
grouped under clear categories; one reading path through a long article, related links
gathered at its end; four sibling choices or fewer per level of a documentation sidebar;
one decision per screen of a portfolio or gallery index (which piece to open), not
filter, sort and tag controls at once.

**The common violations**, each with its fix:

- **The wall of options** — ten or more choices with no hierarchy → group them, mark the
  recommended one, disclose progressively.
- **The memory bridge** — step 3 needs what step 1 showed → keep it visible, or repeat it
  where it is needed.
- **The hidden navigation** — the user must map where things are → always show where
  they are (breadcrumbs, active states, progress).
- **The jargon barrier** — technical or domain language to translate → plain language,
  an unavoidable term defined in place.
- **The visual noise floor** — everything at one weight → one primary element, two or
  three secondary, the rest muted.
- **The inconsistent pattern** — similar actions work differently in different places →
  one kind of action, one kind of control.
- **The multi-task demand** — reading, deciding and navigating at once → sequence the
  steps.
- **The context switch** — one decision needs several screens, tabs or modals → put what
  it needs in one place.

## Personas

Five archetypes, each exposing failures one reviewer's eye misses. Two or three are
chosen by the table below; for a surface it has no row for (a README, a settings screen),
the two or three whose failures its reader and its primary action meet most, each named
with why. Each walks the primary action, and their red flags are
reported specifically, never as general concerns.

| The surface | Personas | Why |
|---|---|---|
| Landing page, marketing | Jordan, Riley, Casey | first impressions, trust, mobile |
| Dashboard, admin | Alex, Sam | power users, accessibility |
| E-commerce, checkout | Casey, Riley, Jordan | mobile, edge cases, clarity |
| Onboarding flow | Jordan, Casey | confusion, interruption |
| Data-heavy, analytics | Alex, Sam | efficiency, keyboard |
| Form-heavy, wizard | Jordan, Sam, Casey | clarity, accessibility, mobile |

**Alex, the impatient power user.** An expert with similar products: wants efficiency,
hates hand-holding, finds shortcuts or leaves. Skips onboarding and instructions, looks
for keyboard shortcuts at once, tries to bulk-select, batch-edit and automate, is
frustrated by steps that feel needless, abandons what feels slow or patronising.

- Asks: is the core task done in under 60 seconds? Are there shortcuts for common
  actions? Can onboarding be skipped entirely? Do modals close with Esc? Is there a
  power path (shortcuts, bulk actions)?
- Red flags: forced or unskippable onboarding; no keyboard path for primary actions;
  slow animations that cannot be skipped; one item at a time where a batch is natural;
  confirmations for low-risk actions.

**Jordan, the confused first-timer.** Has never used this kind of product: needs
guidance at every step, abandons rather than works it out. Reads every instruction,
hesitates before anything unfamiliar, looks for help constantly, misreads jargon and
abbreviations, takes every label literally.

- Asks: is the first action clear within 5 seconds? Is every icon labelled with text? Is
  there help at the decision points? Does a term assume prior knowledge? Is there a clear
  back or undo at every step?
- Red flags: icon-only navigation; jargon unexplained; no visible help; an unclear next
  step after an action; no confirmation that an action succeeded.

**Sam, who depends on accessibility.** Uses a screen reader (VoiceOver, NVDA) and the
keyboard only; may have low vision, a motor impairment or cognitive differences. Tabs
through the interface in order, relies on ARIA labels and the heading structure, cannot
see hover states or visual-only cues, needs adequate contrast, may zoom to 200 %.

- Asks: can the whole primary flow be done by keyboard? Is every interactive element
  focusable, with a visible focus indicator? Do images have meaningful alt text? Is text
  contrast WCAG AA (4.5:1)? Does the screen reader announce changes of state (loading,
  success, errors)?
- Red flags: click-only interactions; missing or invisible focus; meaning carried by
  colour alone; unlabelled fields or buttons; time limits without an extension; custom
  components that break the screen reader's flow.

**Riley, the deliberate stress tester.** Pushes past the happy path on purpose: edge
cases (empty states, long strings, special characters), unexpected input (emoji,
right-to-left text, very long values), going back, reloading mid-flow, several tabs;
looks for gaps between what the interface promises and what happens, and notes each.

- Asks: what happens at 0 items, 1,000 items, very long text? Do error states recover,
  or leave the interface broken? Is state kept on a reload mid-flow? Does a feature seem
  to work but produce a broken result? How is unexpected input handled (emoji, special
  characters, a paste from a spreadsheet)?
- Red flags: features that seem to work but fail silently or give wrong results; error
  handling that exposes technical detail or leaves the interface broken; empty states
  with nothing useful („No results" and no guidance); work lost on reload or navigation;
  similar interactions behaving differently in different parts.

**Casey, the distracted mobile user.** On a phone, one-handed, on the go, often
interrupted, perhaps on a slow connection. Uses the thumb only and prefers actions at the
bottom of the screen, leaves mid-flow and returns later, switches apps often, has little
attention and patience, types as little as possible and prefers taps and selections.

- Asks: are primary actions in the thumb zone (the lower half)? Is state kept when the
  user leaves and returns? Does it work on a slow connection? Do forms use autocomplete
  and smart defaults? Are touch targets at least 44 × 44 points, or
  the floor the surface's procedure sets for a part of its own (`docs/site/interactive.md` →
  „The maker" → „4. How it behaves")?
- Red flags: important actions at the top of the screen; progress lost on a tab switch
  or an interruption; typing where a selection would do; heavy assets loaded on every
  page; tiny or crowded touch targets.

## The craft floor

The checks the builder of a `site` or `ui` surface runs on what it built (`docs/engine/steps.md` →
5), beside `docs/engine/refuse.md` and its „Craft habits" but on a site's page made whole; a
README's builder runs neither. All are checked together on the result in each look at a render,
never one trip each. The spec's direction and its named deviations outrank a check; the builder's
own habit does not.

- **Contrast** — body and placeholder text at least 4.5:1, large text 3:1.
- **Spacing** — tight within a group, generous between groups, more space above a
  heading than below it, read from the computed values.
- **Edges** — two near each other look exactly lined up or clearly apart. None is placed by
  `100vw`: it counts the scroll bar, which captures hide.
- **Type** — body measure 65–75ch, headings balanced, obvious steps of size and weight.
  The real copy runs at every breakpoint, and what overflows is fixed.
- **States** — hover, disabled, loading, error, empty; real content, working controls, a
  composition that holds at every width, keyboard focus.
- **Copy** — the product's own language; a control names its action; an error names the
  problem and the way out.
- **Coverage** — every requirement of the spec present and found within seconds.

## Polish

The spec's last reference (`docs/engine/steps.md` → 5): the builder's closing pass over what it
built, but on a site's page made whole (`docs/site/last-pass.md`). Where a procedure narrows it (a
piece alone, a README), the procedure's words hold; on a piece alone (`docs/site/graphics.md` → „A
picture redrawn in an improve run") its brief, with the readers' words on that piece, stands for the
spec wherever this section names the spec.

- **Refinement, never a hidden redesign.** It keeps the incumbent look, content,
  behaviour and everything outside the spec's scope. The incumbent is the surface's
  `DESIGN.md`, or the design record the procedure names in its place
  (`docs/site/core.md` → 5 → „The implementer"). Where the concept itself is wrong, the
  builder names it in its return as an open finding and changes nothing else for it.
- **Its backlog is the spec**, the findings as step 4 left them.
  It makes no `critique-storage` call and reads no stored record, which still holds what
  the owner declined or the run narrowed.
- **It asks nothing.** The spec is its quality bar and holds its constraints. The spec's
  copy is verbatim: a claim is changed only where the spec says so, and one the builder
  would change otherwise is named in its return. A system principle the spec does not
  settle the builder settles itself, from the spec, the records and the build around it,
  and names its choice in its return.
- **A detector result is evidence of a defect, never proof of quality**: the render and
  the real path of use are inspected.

### Establish the system

Read `DESIGN.md` (or the record named above) and representative tokens, shared
components, patterns and neighbouring flows; with no formal system, the project's
coherent conventions. Each drift is classed before it is fixed:

- **a missing token** — the system needs a reusable value;
- **a one-off implementation** — a shared component or pattern should replace it;
- **a conceptual mismatch** — the flow, information architecture or hierarchy differs
  from comparable areas of the product;
- **a local defect** — simply incomplete or inconsistent.

The cause is fixed at the narrowest correct level the spec's scope reaches. Where the
spec's scope does not reach what every screen or page shares (the token source, a rule
every screen follows, the stylesheet's base rules), or the procedure keeps it out of the
run (a product UI's screen run, `docs/ui/core.md` → 4 → „A surface-wide
change found on a screen run"), a fix that would change it is built neither there nor
locally: the builder names it in its return as a proposal, which the orchestrator reports
as that passage says, or, where the procedure names none, among the findings left open in
the report (`docs/engine/steps.md` → 7), with the command of the run that would build it.
A shared value the spec itself changes on its token (a site page's, `docs/site/core.md` → 3
→ „The identity's open layer") is the spec's and is built; a drift polish finds in one is
not.

### Gather the evidence

The builder uses the feature itself at the surface's viewports, through the capture
tools its prompt names, and settles whether the path is functionally complete, the known
constraints or deliberately unfinished work, and which states, content lengths, roles
and input methods its users will meet. It presses nothing a capture of its procedure may
not press (on a product UI, `docs/ui/core.md` → 2 → „Reaching a state"; a form's send
control only as `docs/engine/steps.md` → 2 lets a capture press it); a control it may not
press has its states read from the code and named in its return as read, not pressed.
It looks as the account the tree's saved sign-in holds and signs in as no other: on a
product UI, a capture as another account is the orchestrator's (`docs/ui/core.md` → 2 →
„Where and as whom"). A state only another account or role shows (the zero state on the
empty account, a screen another role reaches) is read from the code and named in its
return as read, not seen; step 6 captures it as its account where the run's state list
holds it (`docs/engine/steps.md` → 6, item 1), and the report names it read, not seen,
where the list does not.

### Triage

Functional defects apart from cosmetic ones, fixed in this order:

1. broken or blocked tasks, lost data, misleading state, inaccessible paths;
2. missing loading, empty, error, success, disabled and permission states;
3. flow, hierarchy, responsive and design-system drift;
4. visual and motion inconsistencies;
5. code and asset clean-up.

No corner is perfected while the rest stays below the same bar.

### Polish the whole path

- **Flow and hierarchy** — match neighbouring mental models, terms, disclosure, routing,
  save behaviour and optimistic or pessimistic patterns; make the primary task and the
  current state obvious without flattening every element to one weight; connect arrival,
  transition, empty and recovery paths rather than leaving isolated screens.
- **Layout and type** — align to the project's grid and spacing scale, optically as well
  as mathematically; group related content tightly and separate distinct groups
  generously; keep type of one role consistent; test measure, wrapping, longer
  translations, zoom and font loading; check every viewport of
  `surfaces.<s>.viewports`, not only the current screenshot.
- **Colour, imagery and icons** — semantic tokens and stable colour meanings across
  themes; text, control and focus contrast in every state; one icon family, stroke,
  weight, size and optical alignment; no image layout shift: correct aspect ratios,
  responsive sources, useful alt text.
- **Interaction and state** — every control has its default, hover, focus, active,
  disabled, loading, error and success behaviour; visible keyboard focus, a logical tab
  order, labels, fitting touch targets; motion coherent, interruptible and smooth, never
  added to make polish visible; long, missing, translated and
  permission-limited content checked where the product meets it; an offline or slow state
  is read from the code, never reached by cutting or slowing the network
  (`docs/engine/methods.md` → „The state catalogue").
- **Content and code** — terms, capitals, punctuation and facts consistent; debug
  output, dead code, unused imports, obsolete styles and polish-made duplication removed;
  a custom implementation replaced by the shared component where the system owns the
  pattern; a genuinely reusable value promoted to a token where the spec's scope reaches the token
  source (else named, as „Establish the system" says), never an abstraction made for
  one exception.

### Verify and finish

Walk the whole path again, with mouse, keyboard and touch where they apply, and check: the surface's
viewports (`surfaces.<s>.viewports`: the judging and the phone viewport, and `wide` and `owner`
where they hold any), and every width to 1920 for sideways scroll (`design-harness measure
--surface <s> --overflow --sweep 320-1920:8`); loading, empty, error, success, disabled, long and
missing content; zoom, contrast, focus, semantics and screen-reader names; console errors, read in
its own named `playwright-cli` session (on a signed-in screen, the one `app-shots` left open, as
`docs/engine/steps.md` → 2 says), and image loading and what shifts as a page loads, seen on its
captures (measured only where the procedure measures them, never by a script of the builder's own);
agreement with the incumbent record, neighbouring features and the spec's scope. The builder runs
the detector once, over the changed pages, as its prompt says, never as a second pass of its own; no
other run of it follows, but a fix round's (`docs/engine/steps.md` → 6, item 4), so what it leaves
unfixed it names with why. Real defects are fixed and only narrow, deliberate exceptions documented;
a clean run does not replace looking. The diff is read last, and accidental churn, orphaned code,
redundant values and temporary files go. The work is done when the path is functionally complete and
finished to one standard throughout.
