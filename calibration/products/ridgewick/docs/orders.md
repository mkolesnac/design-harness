# Orders, payments and printing

What happens between "Buy" and a poster on someone's wall, and what to do
when it goes wrong.

## Statuses

```
pending ──► paid ──► ready                                    (files)
                └──► sent_to_lab ──► in_production ──► shipped (print)

Side exits: refunded (any time), lab_rejected, failed
```

| Status | Meaning | Who moves it |
|---|---|---|
| `pending` | Checkout session created, not paid. Deleted after 2 days. | checkout route |
| `paid` | Stripe confirmed payment. Render job queued. | Stripe webhook |
| `ready` | Files rendered (digital orders). | worker |
| `sent_to_lab` | Files rendered, lab accepted the order (prints). | worker |
| `in_production` | Lab started printing. | lab webhook |
| `shipped` | Handed to the carrier; `tracking_url` set, customer emailed. | lab webhook |
| `refunded` | Fully refunded in Stripe. Download links stop working. | Stripe webhook |
| `lab_rejected` | Lab refused the order (address, file). Needs a person. | worker or lab webhook |
| `failed` | Lab cancelled it. Needs a person. | lab webhook |

Lab events that arrive late or twice never move an order backwards.

## Prices

The source of truth is `src/orders/pricing.ts`. The README and
[support.md](support.md) repeat the numbers; change all three together. An
order keeps the amounts it was created with.

| | Metric (EUR, VAT included) | Inch (USD, sales tax added) |
|---|---|---|
| Files only | €12 | $13 |
| Print, small | 30×40 cm €29 | 12×16 in $32 |
| Print, medium | 50×70 cm €44 | 18×24 in $48 |
| Print, large | 70×100 cm €64 | 24×36 in $69 |

Shipping per print: €6 to EU countries, €9 to the UK, Switzerland and
Norway, $8 to the US, $12 to Canada. Metric sizes only ship to Europe, inch
sizes only to the US and Canada.

There are no discount codes, gift cards, bulk prices or rush options. If
anyone asks for one, the answer is no, not "not yet".

## Payment (Stripe)

- Stripe Checkout, card and the wallets Stripe turns on by default. We
  never see card details.
- Stripe Tax calculates VAT (we are registered for the EU One-Stop-Shop)
  and US sales tax. Registrations are in the Stripe dashboard under
  Tax → Registrations; Stripe emails us when a new US state crosses a
  threshold, and whoever reads it registers within the month.
- Tax IDs can be entered at checkout, and every payment creates a Stripe
  invoice, which is what businesses need for their books.
- Webhook endpoint: `https://ridgewick.app/webhooks/stripe`, events
  `checkout.session.completed`, `checkout.session.async_payment_succeeded`,
  `charge.refunded`. Stripe retries failed deliveries for three days, so a
  short outage loses nothing.

## The print lab

One partner, one API, two production sites: Germany for metric sizes, the
US for inch sizes. Contract, our cost price list and the account manager's
contact are in the shared drive under "Print lab".

- Product: matte 200 g/m² poster paper, unframed, rolled in a tube. It is
  the only product we sell.
- The worker sends the PDF as a presigned URL valid for 7 days, with our
  order id as the idempotency key, so a retried job never creates a second
  print.
- Production is 2–4 working days. Delivery after that: 2–5 working days in
  the EU, 4–8 to the UK, Switzerland and Norway, 3–6 in the US, 5–10 to
  Canada.
- Import VAT or fees for the UK, Switzerland, Norway and Canada are charged
  by the carrier on delivery. We cannot collect them at checkout. The
  checkout page and the README say so.
- Lab webhook endpoint: `https://ridgewick.app/webhooks/print-lab`, signed
  with HMAC-SHA256 in `X-Lab-Signature`.

## When something goes wrong

### An order is stuck on `paid`

The render job failed or the worker is down.

```sql
select id, kind, size_id, paid_at from orders
 where status = 'paid' and paid_at < now() - interval '30 minutes';

select name, state, retry_count, output from pgboss.job
 where name = 'render-order' and data->>'orderId' = '<order id>';
```

If the job is `failed`, read `output`, fix the cause, then queue it again
from the render box:

```sh
cd /opt/ridgewick && node --env-file=/etc/ridgewick/env --input-type=module -e "
import PgBoss from 'pg-boss';
const boss = new PgBoss(process.env.DATABASE_URL);
await boss.start();
await boss.send('render-order', { orderId: '<order id>' });
await boss.stop();"
```

### `lab_rejected` or `failed`

`lab_note` says why. The usual causes:

- **Address the lab cannot deliver to** (missing house number, PO box for a
  courier). Email the customer, get a corrected address, then create the
  order by hand in the lab dashboard with our order id as the reference,
  and set `status = 'sent_to_lab'` and `lab_order_id` in our database.
- **File fetch failed** (the presigned URL expired because the lab was
  down for over a week). Re-queue the render job; a new URL is made.

Email the customer either way within two working days, even if only to say
we are on it.

### Damaged, misprinted or lost prints

- Damaged or misprinted: ask for a photo. If it arrives within 30 days of
  delivery, create a replacement in the lab dashboard ("Reorder as
  replacement"). It costs the customer nothing; the lab credits us for
  their own faults.
- Lost: wait 10 working days after shipping for the EU, 15 elsewhere, then
  reprint as above. Tell the lab so they claim from the carrier.
- A typo the customer made: not a fault. Offer a second print at our cost
  price (the "Print lab" price list), paid by a Stripe payment link.

### Refunds

Refund in the Stripe dashboard. The webhook sets `refunded` and the order
page stops showing download links.

- Files only: refund on request within 14 days of purchase, no questions.
- Prints: we reprint rather than refund for damage, misprints and loss. If
  the customer would rather have their money back, refund. Once a print is
  `in_production`, the lab has charged us; we still refund if it is our
  fault or the lab's.
- A print that has not reached `in_production` can be cancelled in the lab
  dashboard first, then refunded in full.

Partial refunds (e.g. shipping only) leave the status as it is.
