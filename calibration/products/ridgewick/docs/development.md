# Development

How to run Ridgewick on your own machine, test it, and get a change into
production. If something here is wrong or out of date, fix it in the same
pull request as the thing that made it wrong.

## What you need

- Node 20.11 or later in the 20.x line (`.nvmrc` is not used; `engines` in
  `package.json` is the source of truth). Node 22 is not supported yet,
  because `@resvg/resvg-js` prebuilt binaries for it crashed on the render
  box; try again when we next upgrade.
- Docker, for Postgres 16, MinIO and Mailpit.
- The `pmtiles` command-line tool (`brew install pmtiles` or a release
  binary from the protomaps/go-pmtiles repository).
- The Stripe CLI, logged in to the Ridgewick account in **test mode**.
- Access to the "Ridgewick dev" vault for the print lab sandbox keys.

## First run

```sh
npm ci
cp .env.example .env

docker run -d --name rw-pg -p 5432:5432 \
  -e POSTGRES_PASSWORD=ridgewick -e POSTGRES_DB=ridgewick postgres:16

docker run -d --name rw-minio -p 9000:9000 -p 9001:9001 \
  -e MINIO_ROOT_USER=ridgewick -e MINIO_ROOT_PASSWORD=ridgewick-dev \
  minio/minio server /data --console-address :9001

docker run -d --name rw-mail -p 1025:1025 -p 8025:8025 axllent/mailpit
```

Create the bucket `ridgewick-dev` in the MinIO console at
http://localhost:9001, then:

```sh
npm run db:migrate
```

### Map data

The production basemap is a world extract of about 120 GB and the contours
file about 40 GB. Do not download them. Cut a small region instead; the
Alps around Innsbruck cover most of the test tracks we use:

```sh
mkdir -p data
pmtiles extract https://build.protomaps.com/20261201.pmtiles data/basemap-dev.pmtiles \
  --bbox=10.6,46.8,12.2,47.6 --maxzoom=15
pmtiles extract https://<mapdata bucket URL from the vault>/contours-v3.pmtiles data/contours-dev.pmtiles \
  --bbox=10.6,46.8,12.2,47.6
```

`data/` is in `.gitignore`. Any basemap build date works for development;
production uses the one named in `BASEMAP_PMTILES_URL` (see
[operations.md](operations.md#map-data-refresh)).

Tracks outside your extract render as a line on an empty map. That is not a
bug.

### Payments and prints

```sh
stripe listen --forward-to localhost:3000/webhooks/stripe
```

Copy the `whsec_...` it prints into `STRIPE_WEBHOOK_SECRET` and restart the
web process. Pay with card `4242 4242 4242 4242`, any future date, any CVC.

Keep `PRINT_LAB_SANDBOX=1`. The app refuses to start with `0` outside
production. Sandbox orders are accepted by the lab and never printed, and
the lab does not send webhooks for them. To move a sandbox order along, sign
a fake event yourself:

```sh
body='{"order_id":"<lab id>","external_id":"<our order id>","status":"shipped","tracking_url":"https://example.com/t/1"}'
sig=$(printf '%s' "$body" | openssl dgst -sha256 -hmac "$PRINT_LAB_WEBHOOK_SECRET" -hex | awk '{print $2}')
curl -s localhost:3000/webhooks/print-lab -H 'content-type: application/json' -H "x-lab-signature: $sig" -d "$body"
```

## Running

In two terminals:

```sh
npm run dev          # web on http://localhost:3000
npm run dev:worker   # renders paid orders, runs cleanup
```

Emails show up in Mailpit at http://localhost:8025.

Previews render in the web process. Order files (full-size PDF and PNG)
render in the worker, so if you pay for something and the order page stays
on "Paid", check that the worker is running.

## Tests

```sh
npm test
npm run typecheck
```

Unit tests cover track parsing and the geometry in `src/track/`. Rendering
has no automated tests: the output is a picture, and we check pictures by
looking at them (see [rendering.md](rendering.md#checking-a-rendering-change)).
Routes have no automated tests either; click through upload, edit, pay and
download before you merge anything under `src/routes/`.

If you fix a parsing bug from a real file, add a test with the smallest
piece of that file that shows the bug, written inline like the existing
tests. Never commit someone's actual recording.

## Layout

```
src/
  server.ts            web process: routes, upload limits, error pages
  config.ts            environment and product limits
  deps.ts              database pool, job queue, object storage, mail
  db/schema.sql        the whole schema, append-only
  routes/posters.ts    upload, editor, preview, delete
  routes/orders.ts     checkout, Stripe and print lab webhooks, order page
  track/parse.ts       GPX, TCX and FIT to segments of points
  track/simplify.ts    distance, elevation gain, privacy trim, simplification
  render/project.ts    Web Mercator, framing, tile zoom
  render/tiles.ts      reading vector tiles from PMTiles
  render/styles.ts     the poster styles
  render/poster.ts     poster layout and SVG
  render/export.ts     SVG to PNG and PDF
  orders/pricing.ts    sizes, prices, shipping
  orders/print-lab.ts  print lab API
  jobs/render-worker.ts  order renders and nightly cleanup
  web/pages.ts         the HTML pages
assets/fonts/          the four font families, OFL
test/                  vitest
```

## Conventions

- TypeScript strict, ES modules, no ORM. SQL lives next to the code that
  runs it.
- Schema changes are appended to `src/db/schema.sql` as a new dated block
  that is safe to run twice. Run `npm run db:migrate` on production before
  deploying code that needs the change (deploys do not migrate).
- Anything shown to the person using the app is plain, specific English
  and says what to do next. Errors they can fix are `UserFacingError`.
- The interface is unstyled HTML forms on purpose. Do not add CSS,
  JavaScript or cookies without talking about it first.
- One other person reviews every pull request. Merging to `main` deploys.
