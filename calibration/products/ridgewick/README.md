# Ridgewick

Ridgewick turns the GPS recording of a run, ride or hike into a map
poster. You upload a GPX, TCX or FIT file, pick one of eight poster styles,
set the title and size, and either download print-ready files or order a
printed poster that is shipped to you.

It runs at **https://ridgewick.app**. There is no account to create and no
app to install. This repository is the whole product: the web app, the
render worker that makes the posters, and the docs the three of us work
from.

- [Using Ridgewick](#using-ridgewick): start, styles, prices, limits, what
  it does not do, your data, help
- [Working on Ridgewick](#working-on-ridgewick): run it locally, the docs,
  where to ask

---

## Using Ridgewick

### Start

1. **Export your activity** as GPX, TCX or FIT from the app or device that
   recorded it. Most have "Export GPX" or "Export original" on the activity
   page. Ridgewick does not connect to any fitness app; you upload the file.
2. **Go to https://ridgewick.app** and upload it. Several files (up to 10)
   make one poster, for example the days of a multi-day hike.
3. **Choose a style, size and orientation**, and type a title and subtitle.
   Press "Save and update preview" to see the result. The preview is free
   and watermarked.
4. **Check the privacy trim.** By default the first and last 200 m of each
   track are left off the poster so it does not show where you live. You
   can set 0 to 2000 m at each end.
5. **Buy files or a print.** You pay by card on Stripe's checkout page. We
   email you a link to your order; the files are usually ready within a few
   minutes.

Keep the address of the poster page. Anyone who has it can change the
poster until it is bought, and it is the only way back to an unbought
poster.

### Styles

| Style | What is on the map |
|---|---|
| Linework | Roads and paths in fine grey lines, track in black |
| Contour | Elevation contours only, no roads |
| Topo | Woods, water, contours and roads |
| Night | Roads and water on a dark background, bright track |
| Blueprint | Roads and water in pale lines on blue, monospaced text |
| Ink | Everything in black on white, hairline roads, serif title |
| Paper | Roads and water in soft browns on off-white |
| Track only | Just the line, no map |

Every style comes out the same at every size: line widths and text scale
with the paper. The area shown is framed around your tracks automatically;
you cannot pan or zoom the map.

Under the title, the poster can show the date, distance and elevation gain
(in km and m, or miles and feet), or nothing. The numbers come from your
file and are measured over the whole recording, including the trimmed
ends.

### Prices

| | Metric sizes, EUR, VAT included | Inch sizes, USD, sales tax added |
|---|---|---|
| Preview | free, watermarked | free, watermarked |
| Files (PDF and PNG) | €12 | $13 |
| Print, small | 30 × 40 cm: €29 | 12 × 16 in: $32 |
| Print, medium | 50 × 70 cm: €44 | 18 × 24 in: $48 |
| Print, large | 70 × 100 cm: €64 | 24 × 36 in: $69 |

Every print includes the files. Shipping is per print:

| To | Shipping | Prints from |
|---|---|---|
| EU countries | €6 | Germany |
| United Kingdom, Switzerland, Norway | €9 | Germany |
| United States | $8 | United States |
| Canada | $12 | United States |

Metric sizes ship to Europe only and inch sizes to the US and Canada only.
For the UK, Switzerland, Norway and Canada, the carrier may charge import
VAT or fees on delivery; we cannot collect them at checkout.

Prints are matte 200 g/m² paper, unframed, rolled in a tube. Printing takes
2–4 working days, then delivery takes 2–5 working days in the EU, 4–8 to
the UK, Switzerland and Norway, 3–6 in the US and 5–10 to Canada.

**What the files are:**

- **PDF**: vector, at the exact paper size, fonts embedded, no bleed or
  crop marks. Use this to print anywhere, at any size with the same
  proportions.
- **PNG**: 300 dpi up to 50 × 70 cm and 18 × 24 in; about 214 dpi at
  70 × 100 cm and 240 dpi at 24 × 36 in (capped at 50 megapixels). The
  file has no DPI setting stored, so some programs show it as very large.

**Refunds and reprints:** files are refunded on request within 14 days.
A print that arrives damaged or misprinted is reprinted free if you send a
photo within 30 days of delivery; a lost print is reprinted after 10
working days in the EU or 15 elsewhere. Typos you made in the title are not
a fault, but we can print a second copy at our cost.

There are no discount codes, gift cards, bulk prices or express options.

### Limits

| | |
|---|---|
| File formats | GPX 1.0 and 1.1 (tracks and routes), TCX, FIT |
| File size | 25 MB per file |
| Tracks per poster | 1 to 10 |
| Shortest track | 500 m |
| Largest area | 300 km across, all tracks together |
| Title / subtitle | 40 / 60 characters, one line each |
| Privacy trim | 0 to 2000 m at the start and at the end, default 200 m |
| Changing text after buying | title and subtitle, for 7 days |
| Changing anything else after buying | not possible |
| Download links | for 1 year after purchase |

### What Ridgewick does not do

- It does not connect to Strava, Garmin Connect or any other service, and
  it does not record anything. You bring a file.
- It does not plan or draw routes. A planned route exported as GPX works;
  there is no way to draw one by hand.
- It does not let you edit points, move the map, or zoom in on part of a
  track. The only edit is the trim at each end.
- It does not print place names, street names, peaks or any labels on the
  map. The only text is your title, subtitle, stats line and the map data
  attribution.
- It offers no custom colours, fonts, photos or icons. The eight styles are
  the choice.
- It sells one paper, unframed, in six sizes. No frames, canvas, other
  papers or other sizes.
- It ships only to the countries listed above.
- It does not accept KML, GeoJSON, IGC or screenshots.
- It cannot draw tracks that cross the 180° line of longitude.
- There is no phone app and no account. It works in any browser, with or
  without JavaScript.

### Your data

- Files you upload and the posters you make are stored in the EU (Germany).
- If you buy nothing, your upload and poster are deleted 30 days after
  upload. You can delete them sooner from the poster page.
- If you buy, they are kept for 1 year after your last purchase so you can
  download again, then deleted along with your email address and shipping
  address. The amount, tax, country and date of the order stay in our
  accounts, and Stripe keeps its payment records, as tax law requires.
- We keep a simplified copy of your track without timestamps to draw the
  poster. The privacy trim is applied when the poster is drawn; the file you
  uploaded still contains the whole track until it is deleted.
- For prints, the print lab receives the PDF, your name, shipping address
  and email address (for delivery notifications from the carrier).
- The app sets no cookies and has no analytics or advertising trackers.
- To delete a bought poster or everything we hold about you, email
  support. We do it within 30 days.

### Help

**support@ridgewick.app**, Monday to Friday. We reply within two working
days; print problems and payments go first.

Please include:

- the link to your order (`https://ridgewick.app/o/...`) or your poster
  (`https://ridgewick.app/p/...`), and
- for upload problems, the file itself and the message you saw.

Lost the link to your order? Use "Email me my links" on the home page with
the email address you paid with.

---

## Working on Ridgewick

### Quick start

You need Node 20, Docker, the `pmtiles` CLI and the Stripe CLI.

```sh
npm ci
cp .env.example .env
# start Postgres, MinIO and Mailpit, create the bucket, cut a map extract:
# see docs/development.md for the exact commands
npm run db:migrate
npm run dev          # http://localhost:3000
npm run dev:worker   # in a second terminal
npm test
```

### How it fits together

- **Web** (`src/server.ts`): Fastify serving plain HTML forms. Uploads are
  parsed, checked and simplified on the spot; previews are rendered on
  demand and cached.
- **Worker** (`src/jobs/render-worker.ts`): renders the full-size PDF and
  PNG for paid orders, sends prints to the lab, emails customers, and runs
  the nightly cleanup. Jobs go through pg-boss in Postgres.
- **Rendering** (`src/render/`): Web Mercator framing, vector tiles read
  from PMTiles files (OpenStreetMap basemap, Copernicus DEM contours), one
  SVG per poster, exported with resvg and pdfkit.
- **Storage**: Postgres for posters, tracks and orders; S3-compatible object
  storage for uploads, previews and order files.
- **Payments and printing**: Stripe Checkout with Stripe Tax; one print
  partner with sites in Germany and the US.

### Docs

| | |
|---|---|
| [docs/development.md](docs/development.md) | Local setup, map extracts, test payments and prints, conventions |
| [docs/rendering.md](docs/rendering.md) | The pipeline from file to PDF, map data, styles, how to change rendering safely |
| [docs/orders.md](docs/orders.md) | Order statuses, Stripe, the print lab, stuck orders, reprints and refunds |
| [docs/operations.md](docs/operations.md) | Servers, deploys, backups, monitoring, incidents, map data refresh, data requests |
| [docs/support.md](docs/support.md) | How we answer support email, and the answers |

### Where to ask

- The team chat, for anything. Questions about a customer go in the
  support thread, not in direct messages, so the next person can find them.
- Issues in this repository, for bugs and work we have agreed to do.
- The print lab's account manager (contact in the shared drive under
  "Print lab") for anything about paper, production or delivery.

### Licence and credits

Proprietary; all rights reserved. Not for redistribution.

Map data © OpenStreetMap contributors, available under the Open Database
Licence. Contours produced using Copernicus WorldDEM-30 © DLR e.V.
2010-2014 and © Airbus Defence and Space GmbH 2014-2018 provided under
COPERNICUS by the European Union and ESA; all rights reserved. Basemap tiles
built with Protomaps. Fonts in `assets/fonts` (IBM Plex Sans, IBM Plex Mono,
Source Serif 4) are under the SIL Open Font License.
