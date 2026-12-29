<!-- design-harness:site -->
# The Wordbill website

Made by `/design-harness:create-site`. This folder holds all of it, and shares nothing with any
other website here. Read this before changing it.

- **Run it**, from the project's root: `npm --prefix site ci` once, then
  `npm --prefix site run dev`. `npm --prefix site run build` writes the pages to publish
  to `site/dist/`.
- **Where things are**: the pages in `src/pages/`, the frame they share in
  `src/layouts/Base.astro`, the colours, type and shared styles in `src/styles/global.css`.

## The pages

- `/` — a translation job is billed in a minute, per source word.
- `/pricing/` — two plans, one price each, and nothing hidden. The plans are written once, in
  `src/data/plans.ts`.
- `/estimate/` — three questions show what invoicing costs a translator each month.

## The product

As it was on 2026-12-01, from `docs/product-facts.md`:

- Invoicing for freelance translators: it counts the words of each source file (`.docx`, `.xliff`,
  `.txt`), applies the client's per-word rate and minimum fee, and sends a dated invoice with the word
  count attached. It translates nothing.
- $12 a month, or $120 a year.
- A visitor can start a trial today, after the estimate or from the header.

## Examples to replace

- The invoice on the homepage: the client and the job on it are made up.

## Changing it

- Keep the look it has: its colours, type and spacing come from the stylesheet, and a part another
  page has already is used again.
- Say only what „The product" here or the owner says: no invented price, number, customer or quote.
- What this file says stays true: a price, a page or an example that changes is changed here too.
- Look at what you changed on a laptop, a large monitor and a phone (1366 × 768, 1920 × 1080,
  390 × 844), and run the build.
