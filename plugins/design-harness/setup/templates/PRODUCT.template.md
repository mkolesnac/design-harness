# Product

<!-- design-harness:product-schema 1 -->

The product truth every design run on {{productName}}'s site is judged against. It
points to the product facts (`{{paths.factsFile}}`) for what the product does and to
`DESIGN.md` for the look, and copies the detail of neither.

## Platform

web

## Stack

{{stack}}

## What this file binds, and what it never holds

This file binds what a visitor must believe, what the site may claim, and how its words
and pictures stay honest. It holds no rule about composition — layout, kinds of module,
grounds, palette, type or kinds of picture: the look is `DESIGN.md`'s and
`IDENTITY.md`'s. The owner's reactions to a design never become rules here; a new
standing rule enters this file only when the owner asks for one, in the owner's words.
It does not fix the site's pages either: which pages exist is today's site.

## What binds every design direction

The one list every other record points to, copied whole into each direction's brief.

- **The audience truths** — „Users", below.
- **The owner's standing rules** — {{standingRules}}
- **The honesty rules** — „Capabilities and Constraints", „Voice" and „Pictures — what
  a picture may show and claim", below, and the product facts' „What the product never
  does".
- **The perception checks** — below.
- **The item of the „Refuse" list no brief earns back** — {{refuseItem}}
- **The identity's fixed core** — `IDENTITY.md` → „Fixed and open"; nothing until the
  site's look is built.

Else the look is a direction's to choose, as far and in the tone „Positioning", below, says.

## Users

- **Who they are:** {{users.who}}
- **What moves them, and what does not:** {{users.moves}}
- **How they arrive, and what each arrival already knows:** {{users.arrive}}
- **How they read:** {{users.read}}
- **Why they buy:** {{users.whyBuy}}
- **Why they say no:** {{users.whyNo}}
- **What they must come to believe, in order** — by the end of the first screen, by the
  end of the first scroll, and at the page's close where they decide:
  {{users.beliefs}}
- **The outcome a design is ranked by:** {{users.outcome}}

The persona cards (`{{paths.personasFile}}`) are a lens, not evidence. A line marked
„(proposed, picked by the owner, `<date>`)", an older setup's mark, is a guess the owner chose from the proposals
that setup made: a run treats it as the owner's word, and the voice digest,
once there is one, may overturn it. A line marked „(drafted by Claude, `<date>`)" is a
guess design-harness's setup wrote without asking: a run builds on it, but it is not the
owner's word, and the voice digest may overturn it.

## Product Purpose

- **The site's job, ranked:** {{purpose.siteJob}}
- **The one-subject rule.** A page is about its product and the trust in the company
  behind it. Every section passes one test — does it make the visitor more likely to
  trust the company or to understand what the product does for them? — and is cut if
  neither, however good it is on its own. A free tool, a feed or an article index lives
  on its own page and in the navigation.

## Positioning

- **What the product is sold as:** {{positioning.soldAs}}
- **How far the look goes from the usual:** {{positioning.reach}}
- **Today's homepage argument:** {{positioning.today}}
- **What holds for every argument:** it promises the one finished thing the visitor comes for,
  answers what bothers them today after it, rests on the benefits of the product facts, and promises nothing their „What the product never
  does" rules out.

## Operating Context

- **Built with:** {{stack}} The mechanics — how the site loads, builds, tests and is
  served — are `{{paths.instructions}}`'s, which „Design-run instructions" (below)
  names.
- **Parts a visitor works in rather than reads** (a tool, a form): {{workedIn}} One that
  exists is walked with `design-harness site-walks` and judged as walked.

## Capabilities and Constraints

- **The site's language:** {{languageLine}}
- **The product's stage:** {{stage}}
- **Never claim what the product does not do:** the product facts' „What the product
  never does".
- **One writer per fact:** a fact that copy depends on has one module that writes it
  and one component that sets it; no page types it.
- **The numbers a page may print:** the price, dates, the product facts' „Checkable
  numbers", and a number the product's own docs state; no other number.
- **Who runs the site:** {{operator}} A fact the site states once, where a visitor
  looks for it (the footer, or a page of its own); never a proof, a homepage section or
  a line of the first screen, and no founding year or „years in business" stands as
  one.

## Brand Commitments

- **Three words the visitor must come away believing:** {{brand.threeWords}}
- **What the owner has fixed about the look:** {{brand.lookFixed}}
- **The craft bar:** the sites in „The craft bar", below, for their finish.

### Perception checks

What the visitor must be able to see, never how a page achieves it:

- **A section is seen to be one before it is read:** shrink the whole page to a
  thumbnail, and the sections can be counted and the count matches the page's — the
  gap between two sections larger than any gap inside one.
- **A ground is measured against what it sits on**, as text is against its ground: a
  panel, a band or a field differs from its parent by its floor (1.3 : 1), at its
  lightest point where it carries a gradient, checked by number; judged with every
  ground flattened to its parent, a boundary that disappears was never there. An object
  meets a ground's edge inside it, flush with it, or across it by a step the eye cannot
  miss, judged at the owner's width, where a sliver is widest.
- **The page reads as one system:** one palette a visitor could say the meaning of, one
  type pairing through every section.
- **Not text-heavy:** one idea per module, said in a heading and a line or two, and in fewer
  words further down, save a section that wins attention back; a longer subject gets its own page.
- Small text at its accessibility floor on its ground (4.5 : 1).

### Trust is content

Proof a visitor can check, four slots, each present or absent. A missing slot is an
item for the owner to collect, named in a run's report; the page is designed with the
proof that exists and keeps no section, place or sample for what does not.

1. **Proof from peers** — {{trust.peers}} Testimonials and customers named are real,
   named and consented, or unpublished; no sample quote or logo stands in for one.
2. **A public record of expertise** — {{trust.record}}
3. **Accountability in writing** — {{trust.accountability}} The price is stated as a
   plain fact, once, where the visitor decides (the product facts' „Plans and price"); a free
   plan or trial is also said in a short note beside the hero's button.
4. **A human path** — {{trust.humanPath}}

### Voice

The interface's copy rules the site adopts, and on top of them its discipline: active
voice, things named by what the visitor controls; the hero's headline, read alone, tells a
stranger in a few seconds what they get, in three to eight everyday words that name the
concrete thing, and never opens on a problem or on what does not work; a section's heading is one claim
of two to eight words that makes sense read alone: a thing the visitor gets or, where the
section is about the problem, what goes wrong, said whole, which may take two short sentences, or,
over a thing that is itself the proof once seen, its plain name, which the substance test lets
stand; a lead says what the visitor gets in one or two short sentences, never how the product works;
every line is written for someone who has never heard of the product, is not technical and gives the
page a few seconds, in everyday words, one idea to a sentence, nothing hung on at its end; the page
speaks to the visitor directly and may name the problem bluntly, and leaves out their evenings,
moods and embarrassment, pleading, jokes and chat; a line is true where an ordinary customer gets
what it says, and carries no condition, no exception and no word on what the product may leave
undone; a claim stands without a footnote; no sentence threatens (a problem the visitor has today is
no threat, a harm that awaits them without the product is one); no number but the price, a date or
one a visitor could check. {{voice.owner}}

**Every line says something.** Every section rests on a fact of the product facts or on a
slot of „Trust is content" the company holds, and a section whose fact is „Open — needs the owner" is an open slot, never filled with a
stand-in. **The substance test**, on every heading, lead and caption, current and
proposed — a line fails if it is:

1. **vague** — it names no thing the product does, and nothing in a slot of „Trust is
   content" the company holds;
2. **unbacked** — its specifics are neither in the product facts nor in a slot of „Trust
   is content" the company holds, or the facts' „never does" rules it out;
3. **nothing new** — the visitor learns nothing they did not know;
4. **swappable** — it would stand unchanged on a competitor's site;
5. **a repeat** — it restates the heading above it or the line before it;
6. **inside** — it explains how the product works, or what the customer does on the way, to a
   visitor who has not used it, where it should say what they have at the end.

**A line that names the visitor's problem or the result they get** is not vague for naming
no part of the product, nor unbacked for saying it more plainly and more confidently than
the product facts do, nor nothing new for being what the visitor already knows, nor swappable for being true of a
competitor's product too. It fails
where it rests on no frustration, belief, objection or benefit of the facts, where it is
not true of this visitor's product or work or not what they want, or where it would open the site of another kind of product
unchanged; and the line beside it names what the product does about it.

A failing line is quoted with its replacement, or „cut — nothing needs to say this".
Concrete is not longer: the substance goes into the nouns, not into more sentences. A
picture that claims something shows a fact the page states.

### Pictures — what a picture may show and claim

The rules bind truth, never style.

- **One glance:** a picture is understood in one glance, without reading; the first
  screen is won by its picture, a confident display line, a number or a quote, never by
  paragraphs. A picture of the product shows the product in use or what it makes: something
  real that may be shown, else an example made for the site, true to the product facts and never
  presented as a customer's. A heading or lead says once that a result shown is what the product
  makes. It shows what the words cannot, never the
  heading over again.
  Every kind of picture is open, in any style.
- **The forms** a picture of the product may take: a designed piece, or a generated
  picture of the product's output{{captureForm}}, beside a real thing the product made, shown
  as itself where the product facts' „May be shown" line names it, and an example where there is none. What the owner fixes about
  showing the product: {{picturesOwnerFixed}}
- **The standalone test:** a piece of the product makes sense on its own — cropped from
  the page with the section's heading and lead covered (a result of the product is read with them), a stranger can still say in one
  sentence what it shows and why it helps.
- **True to the product in what it claims, free in how it looks:** every label and state
  is one the product shows today; a designed piece may simplify, restyle and decorate in
  the page's palette. A real screen of the product, or a result of it that the product
  facts' „May be shown" line names, is shown wherever there is one, before the product is
  open to everyone too. While the product facts' „Stage" line says early access or a
  waitlist and there is none that may be shown, every label and state is one the
  facts name, and a
  picture of the product shows the outcome the visitor gets — the finished document,
  the number, the message received — never a working screen, so nothing in it reads as
  a screenshot of a product in use. Where a picture of the product would claim more
  than the facts say, the picture is of the visitor's world or the outcome instead: a
  photograph or an illustration.
- **The arrangement speaks:** how the things in a picture stand shows what they are to each
  other; one that needs a caption to be understood is arranged another way.
- **No insider words:** everything a piece shows is said in words a visitor who has
  never opened the product understands at once; where the product's own label is jargon,
  a designed piece says the same thing in everyday words.
- **A person** in a picture is never presented as a customer or a colleague unless they
  are one and consented.
- **Moving pictures as stills first:** a generated moving picture is proposed as its still, and its
  clip made only on the owner's word, save the loop of a depth picture and of a video section,
  which a run makes; motion built in the page's own code is part of the design.
- **Footage shows the real thing:** a section whose ground is a looping video shows the owner's own
  footage of the product's place, things or people, or, for software, the app itself at work,
  recorded from it where „The forms" let the app be shown so; a stock or a generated loop shows a
  general scene, or a software product's visitors' own world with the app, where it may be shown, on
  or beside it, and is never presented as theirs or a customer's, and never stands for software.

## Evidence on Hand

{{evidence}}

## Product Principles

{{principles}}

## Accessibility & Inclusion

- **Who reads the site, and on what:** {{access.who}}
- **The accessibility floor:** the body text at a generous floor, small text at 4.5 : 1
  on its ground, and every surface working at the phone width.

## The craft bar

The sites whose craft this one is held to, one per bullet, each with who picked it and
when, or that it is from the plugin's list and why it suits, and the owner's reason where the owner gave one.
The one list of them: `design-harness craft-bar` captures these and no others.

{{craftBar}}

## Design-run instructions

Rules every design run on this site follows, beyond the plugin's procedure: a rule that
binds the whole run as a bullet here, a rule that binds one step under a `###` heading
naming the step (`### 3 — Diagnose`).

- The site's mechanics — how it is installed, served, built and checked, how the
  product's mark is drawn, where its pictures and their records live, its scratch pages
  and its writers — are `{{paths.instructions}}`'s: every run reads it at step 0, and
  the implementer reads it in full.
