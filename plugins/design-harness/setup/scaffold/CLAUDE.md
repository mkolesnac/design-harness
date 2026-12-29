<!-- design-harness:site -->
# The {{productName}} website

Made by `/design-harness:create-site`. This folder holds all of it, and shares nothing with any
other website here. Read this before changing it.

- **Run it**, from the project's root: `npm --prefix {{folder}} ci` once, then
  `npm --prefix {{folder}} run dev`. `npm --prefix {{folder}} run build` writes the pages to publish
  to `{{folder}}/dist/`.
- **Where things are**: the pages in `src/pages/`, the frame they share in
  `src/layouts/Base.astro`, the colours, type and shared styles in `src/styles/global.css`.

## Changing it

- Keep the look it has: its colours, type and spacing come from the stylesheet, and a part another
  page has already is used again.
- Say only what „The product" here or the owner says: no invented price, number, customer or quote.
- What this file says stays true: a price, a page or an example that changes is changed here too.
- Look at what you changed on a laptop, a large monitor and a phone (1366 × 768, 1920 × 1080,
  390 × 844), and run the build.
