# Product

<!-- design-harness:product-schema 1 -->

## Users

Freelance translators, signed in, billing the month's jobs: six to twelve agencies
each, per source word, at the end of the month. Two roles:

- **A translator** works in their own workspace: the invoices, the clients and their
  rates, a new invoice made from a job's source files.
- **A team owner** runs a small agency's team of translators. From the team view
  (`/team`) they open a translator's workspace and correct an invoice there, invite a
  translator, and see every workspace's unsent invoices in one list. A translator may
  belong to more than one team.

## Product Purpose

The invoice screen bills a job in a minute: the word count, the rate, the date.

## Operating Context

Used at a desk, at the end of the month, in one sitting; on a phone only to see whether
an invoice was paid.

## Usage figures

How much a user enters and how often: the numbers a design run weighs a screen's work
by. A figure names no customer and leaves test accounts out.

- A translator starting out adds the agencies they work for: six to twelve clients,
  each with its rate per word (owner, 2026-12-01).
- At the end of the month a translator bills twenty to sixty jobs, one invoice per
  agency (owner, 2026-12-01).

## Brand Commitments

### Perception checks

- The month's open work — drafts, unsent invoices — is seen before anything else.
- Money is shown as plainly as a bank statement: amounts aligned right, one currency
  format.

## Product Principles

- One record, one place: a client's rate and minimum fee are edited on the client's page
  and nowhere else.
- Nothing is sent before the translator has seen the invoice as the agency will.

## What binds every design direction

The word count is never hidden behind a click.

## The craft bar

- https://linear.app/ — dense lists that stay calm.

## Design-run instructions

Rules every design run on the app follows, beyond the plugin's procedure.

- The app's mechanics — its routes, its tokens, how it is installed and checked — are
  in `app/CLAUDE.md`; every run reads it at step 0.
- Writing in the interface follows `app/docs/components.md` → „Writing in the
  interface".
- A support reply shown in the app follows `docs/support-replies.md` → „How a reply is
  written"; read it before judging any screen that shows one.
- **A second area: the team view** (`/team`). A team owner works in it, in place of a
  translator's sidebar: the team's own navigation over its translators' workspaces.

### 2 — Capture

- The everyday state is captured as the demo account, `demo@example.com`; the zero
  state on the empty account, `empty@example.com`, which a run may write to and sets
  back. Their passwords are in the session's environment as `WORDBILL_DEMO_PASSWORD`
  and `WORDBILL_EMPTY_PASSWORD`.
- Walks that finish a task run on two throwaway accounts the project makes fresh before
  each run and removes after: `walk-before@example.com` before the build and
  `walk-after@example.com` after it (their passwords `WORDBILL_WALK_BEFORE_PASSWORD` and
  `WORDBILL_WALK_AFTER_PASSWORD`). Each is made with the same records: two clients,
  Harbour Legal ($0.12 a word, a $45 minimum fee) and Quill & Co ($0.09 a word, a $30
  minimum fee), and for each a draft invoice and a sent one dated this month. Their clients have `example.com`
  addresses only, so what a walk sends reaches no one.
- The team view (`/team`) is captured as `owner@example.com` (its password
  `WORDBILL_OWNER_PASSWORD`), the owner of a team of two translators' workspaces, the
  demo account's among them. Other trees sign in as it too: it is used read-only.
- A new member's first use of the team view is captured as `invited@example.com` (its
  password `WORDBILL_INVITED_PASSWORD`), a translator invited to the owner's team who
  has not yet accepted the team's terms. The terms are never accepted on it.
- A whole-surface run's sample: the invoice list (`/invoices`, where a translator
  lands), a client's page (`/clients/42`), the new-invoice flow's first step
  (`/invoices/new`), the rate modal (a client's page → „Change rate") and the settings
  (`/settings`).

### 3 — Diagnose

- Assessment A reads `app/docs/components.md` → „Writing in the interface", and nothing
  more of it.

### 4 — Print the recommendation

- A line that states a billing fact — a minimum fee, the date an invoice carries, what
  counts as a word — rests on the product facts (`docs/product-facts.md`).

### 5 — Build

- The implementer reads `app/docs/components.md` in full. The app's tokens are in
  `app/src/tokens.css`.
