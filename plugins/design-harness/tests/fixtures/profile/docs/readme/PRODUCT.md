# The README of the Wordbill repository

What the repository's `README.md` is for, who reads it and what they must be able to do
after reading it. A README run (`/design-harness:improve readme` with a
request) judges and rewrites the README against this file.

## Who reads the README

A developer joining Wordbill's team, or a contractor hired for a few weeks, who opens the
repository from the link in their first-day message. They know web development, git and
Node; they do not know the product, the two packages or why the app has a host name of
its own per worktree.

## What they must be able to do after reading

1. Say in a sentence what Wordbill is and which package is which: the marketing site
   and the signed-in app.
2. Run the site and the app on their machine and see each one in the browser.
3. Know where to look next: the package's own `CLAUDE.md`, the product facts.

## What the project is, in one sentence

Wordbill is invoicing for freelance translators: it counts the words of each source
file, applies the client's per-word rate and minimum fee, and sends a dated invoice.

## What may be claimed

- Only what the code does today: the product facts, `docs/product-facts.md`.
- The test accounts are handed out by the team: the README never prints one.

## Voice

Plain and direct, second person, short sentences. Commands in code blocks, each one
copyable as it stands.

## Pictures

- The top picture shows the app's invoice list, captured from the app as the demo
  account, `demo@example.com`, never a mock.
- One diagram: the two packages and how a visitor moves from the site into the app.

## Design-run instructions

- The README stays one file: what a newcomer does not need on the first day goes into a
  fold (`<details>`) at the end, never into another file.
