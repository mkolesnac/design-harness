# Product

<!-- design-harness:product-schema 1 -->

## Users

Freelance translators who bill agencies per source word.

- **How they arrive:** a search for „invoice per word" (knows the chore, not the
  product); a colleague's link (knows a translator uses it); the estimate's shared result
  link (knows their own month's numbers).
- **Why they say no:** „my spreadsheet already does it."
- **The outcome a design is ranked by:** a sceptical translator starting the estimate,
  then a trial.

## Product Purpose

Bill a translation job in a minute.

**The one-subject rule:** a page is about Wordbill and the trust in the company behind
it; a section that neither makes the visitor trust the company nor understand what
Wordbill does for them is cut. The estimate lives on its own page and in the navigation.

## Positioning

Invoicing built for per-word billing, sold to freelance translators who bill agencies.
The way into the product, and the header's main door: the estimate, then a trial.
How far the look goes from the usual: close, plain and friendly. A translator comes to see whether
it saves the evening's invoicing, on a page they can use at sight. Seeing their own kind of job
billed wins them; anything they must wait for or play with first puts them off.

## Operating Context

Built with Astro (the mechanics: `site/CLAUDE.md`). The estimate is a part a visitor
works in rather than reads: its job is to give a translator their month's invoicing time
in three questions and a result worth sending to themselves, judged as walked.

## Capabilities and Constraints

- **The site's language:** English (`en`), market `us`.
- **Who runs the site:** Wordbill Ltd, 12 Example Street, Exampletown; written once.

## Brand Commitments

### Perception checks

- A section is seen to be one before it is read: on the page's thumbnail the sections
  can be counted.
- Every ground differs from what it sits on by 1.3 : 1 at least; small text 4.5 : 1.
- One palette, one type pairing through every section.
- Not text-heavy: one idea per module.

### Trust is content

1. **Proof from peers** — absent: no testimonial yet.
2. **A public record of expertise** — absent.
3. **Accountability in writing** — the price as a plain fact on the pricing page; no
   guarantee yet.
4. **A human path** — help@wordbill.example, answered within a working day.

### Voice

Plain, specific, a little dry.

### Pictures — what a picture may show and claim

Only screens the product really has.

## What binds every design direction

The invoice is the hero.

## The craft bar

The sites whose craft this one is held to, one per line with who picked it and when, and
the owner's reason where the owner gave one.

- https://stripe.com/ (picked by the owner, 2026-10-14) — every section says one thing, and the pictures are of the product.
- https://linear.app/ (picked by the owner, 2026-10-14) — the type does the work; the grounds stay quiet.
- https://mercury.com/ (picked by the owner, 2026-11-02)

## Design-run instructions

Rules every design run on this site follows, beyond the plugin's procedure.

- The site's mechanics — how it is installed, served, built and checked, where pictures
  and their records live, scratch pages, redirects, how the product's mark is set — are
  in `site/CLAUDE.md`; every run reads it at step 0, and the implementer reads it in full.
- A picture of the invoice shows it as the app's invoice screen has it — its fields,
  labels and states (the `app` surface's `/invoices`, its code
  `app/src/routes/invoices.html`) — never an invented one.

### 2 — Capture

- Visitors reach the site from the app's sign-in page (`app/src/routes/login.html`) and
  from the support replies (`docs/support-replies.md`): a new site's structure
  searches both for links to each page.

### 3 — Diagnose

Read the invoice screen (the `app` surface's `/invoices`, its code
`app/src/routes/invoices.html`) before judging any page that pictures it.

### 5 — Build

- A price a page shows is read from `site/src/data/plans.ts`, never typed into the page.

### 6 — Verify

- The estimate is walked again on the built site at the phone width, and its result's
  invoice preview (`.estimate-result__preview`) must show whole, not cut by the screen's
  edge.

### 7 — Report

- Name every page whose price or plan line the build touched, for the owner to hold
  against the product facts' „Plans and price".
