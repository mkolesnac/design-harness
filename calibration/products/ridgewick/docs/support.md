# Support

How we answer email to support@ridgewick.app. Everything here is what
people are told elsewhere too (README, the app's pages, emails); if you
change a rule, change it there as well.

## The mailbox

- One shared inbox. Whoever is on support that week (the rota is pinned in
  the team chat) answers; everyone else may.
- Monday to Friday. First reply within two working days. Print problems and
  anything about money before everything else.
- Answer in the language they wrote in if one of us speaks it, otherwise in
  English.
- Replies are plain text, signed with your first name and "Ridgewick".
- Never ask for card details, and never send a poster's editor link to an
  address other than the one that paid.

## Finding the order

Most emails from the app include the order link `https://ridgewick.app/o/<token>`.

```sql
-- by order link
select * from orders where access_token = '<token>';
-- by email
select id, kind, size_id, status, paid_at, access_token from orders
 where lower(email) = lower('<address>') order by created_at desc;
-- by poster link (/p/<poster id>?t=...)
select id, kind, status, paid_at from orders where poster_id = '<poster id>';
```

If they have no link and no order, they probably never paid. Their poster
is reachable only through the editor link they were shown; we cannot find a
poster by anything else.

## Common questions

### "My file was rejected"

The message on the page says why. By cause:

- **Not GPX, TCX or FIT** (KML, GeoJSON, IGC, a screenshot): ask them to
  export GPX from their app. Most have "Export GPX" or "Export original" on
  the activity page.
- **Over 25 MB**: usually a FIT or GPX with every sensor reading per second.
  A GPX export from the same app is normally much smaller.
- **No GPS positions**: indoor, treadmill, trainer or pool recordings. There
  is nothing to draw.
- **Under 500 m**, **over 300 km across**, or **crosses the 180° meridian**:
  these are hard limits. For a long trip, a poster of one part is the only
  option.

### "The line jumps / there's a straight line across the map"

We drop `(0, 0)` points and leave gaps wider than 2 km undrawn, but a watch
that loses signal for a shorter stretch draws a straight line between the
last good points. Suggest a higher privacy trim if it is at the start or
end, or editing the file in their recording app before uploading. We do
not edit points for people.

### "The map is empty around my track"

Either the style has no map (Track only) or few roads are mapped in
OpenStreetMap there. Suggest Contour or Topo, which draw terrain. Contours
also vanish on flat ground and water.

### "The distance or climb differs from my watch"

Distance is measured between the recorded points and can differ by a
percent or two. Elevation gain ignores changes under 4 m to filter out
sensor noise, so it is usually lower than the watch says. If they mind,
they can turn the stats line off before buying. We do not let people type
their own numbers.

### "I lost my link"

The "Email me my links" form on the home page sends every paid order for
that address. If it does not arrive, send the order links yourself, to the
paying address only.

### "I want to change the text after buying"

Title and subtitle can be changed from the poster page for 7 days after
the first purchase; the files are made again. Prints already at the lab do
not change. After 7 days, no. If they bought files less than 14 days ago,
offer a refund so they can buy the poster again.

### "Can I change the style, size or track after buying?"

No. For files, refund within 14 days and they buy the new one. For prints,
treat it as a new order.

### "My print arrived damaged / wrong / has not arrived"

See [orders.md](orders.md#damaged-misprinted-or-lost-prints). Damaged or
misprinted with a photo within 30 days: reprint, free. Lost: after 10
working days (EU) or 15 (elsewhere) past shipping, reprint. Their own typo:
second print at our cost price.

### "I was charged import fees"

UK, Switzerland, Norway and Canada only. The carrier collects import VAT
and fees; we cannot include them or refund them. This is on the checkout
page and in the README.

### "Can you ship to …?" / "Can I have it framed / bigger / on canvas?"

No. Metric sizes ship to the EU, UK, Switzerland and Norway; inch sizes to
the US and Canada. One paper, unframed, in the six sizes. If they are in
another country, the files are the answer: they print sharp at any local
print shop from the PDF.

### "The PNG looks huge / is 72 dpi in my program"

The PNG has no DPI tag stored. It is 300 dpi at 50×70 cm and smaller
sizes (less above that; see README). For printing, use the PDF.

### "I need an invoice with VAT"

Every payment creates a Stripe invoice, linked from the receipt email. If
they forgot to enter a VAT ID at checkout, add it to the customer in the
Stripe dashboard and re-issue the invoice.

### "Delete my data"

Unbought posters they can delete themselves from the poster page. Anything
else: follow [operations.md](operations.md#data-requests) and confirm in
the reply what was deleted and what stays for the accounts.

### Discount codes, gift cards, "can you do a cheaper one"

We have none of these. Say so plainly.

## When you don't know

Ask in the team chat before answering. Do not promise features, dates or
exceptions to the rules above without agreeing it there first.
