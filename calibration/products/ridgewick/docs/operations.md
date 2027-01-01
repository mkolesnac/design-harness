# Operations

Where Ridgewick runs, how it gets there, and what to do when it breaks.
There is no on-call rota. Whoever sees an alert first says so in the team
chat and takes it.

## Where things run

All in Hetzner Cloud, Falkenstein (Germany). Everything customer-related
stays in the EU; the US print site only receives the PDF and the shipping
address of inch-size orders.

| Machine | Size | Runs |
|---|---|---|
| `app-1` | CPX31 (4 vCPU, 8 GB) | Caddy (TLS, ridgewick.app), `ridgewick-web` |
| `render-1` | CCX33 (8 dedicated vCPU, 32 GB) | `ridgewick-worker` |
| `db-1` | CPX31, 160 GB volume | Postgres 16 |

Object storage (Hetzner, same region):

| Bucket | Contents | Public |
|---|---|---|
| `ridgewick-prod` | `uploads/`, `previews/`, `orders/` | no, presigned URLs only |
| `ridgewick-mapdata` | basemap and contours `.pmtiles`, `reference/` tracks | no, read with keys |

Email goes out through a transactional SMTP provider from
`orders@ridgewick.app`; the support mailbox is a separate shared inbox.
Credentials for everything are in the "Ridgewick prod" vault.

## Deploying

Merging to `main` deploys. CI runs `npm ci`, `npm run typecheck`,
`npm test`, `npm run build`, then rsyncs `dist/`, `assets/` and
`node_modules/` to both app machines and restarts:

```sh
sudo systemctl restart ridgewick-web      # app-1, a few seconds of 502s
sudo systemctl restart ridgewick-worker   # render-1, waits up to 2 min for a running render
```

Deploys do not run migrations. If your change needs one, run it first:

```sh
ssh db-1 'sudo -u postgres psql ridgewick' < src/db/schema.sql
```

The schema file only ever adds, so running it ahead of the code is safe.

**Rollback**: revert the commit on `main`. CI deploys the revert. Schema
additions stay; the old code ignores them.

Environment lives in `/etc/ridgewick/env` on each machine, read by the
systemd units. Change it there and in the vault at the same time.

## Scheduled work

| When | What | Where |
|---|---|---|
| 03:30 Europe/Berlin | `cleanup` job: expired posters, year-old order data, abandoned checkouts | worker (pg-boss schedule) |
| 02:00 UTC | `pg_dump` to `ridgewick-backups`, kept 30 days | `db-1` cron |
| Sunday | Hetzner snapshot of `db-1`, kept 4 weeks | Hetzner |

Restore test: first Monday of each quarter, restore last night's dump into a
throwaway Postgres and run `select count(*) from orders`. Note the date in
the team chat. If nobody has done it by the 10th, the next person to read
this does.

## Monitoring

- An external uptime check calls `https://ridgewick.app/healthz` every
  minute and emails all three of us after two failures.
- Logs: `journalctl -u ridgewick-web` and `journalctl -u ridgewick-worker`.
  JSON lines; `jq` is installed on both machines.
- The worker logs `lab refused order` and the web process logs `print lab
  did not accept order` at error level. A daily log check on `render-1`
  emails us if either appears.
- Queue health:

  ```sql
  select name, state, count(*) from pgboss.job
   where created_on > now() - interval '1 day' group by 1, 2 order by 1, 2;
  ```

## When things break

**Site down.** Check `systemctl status ridgewick-web` and Caddy on `app-1`,
then Postgres on `db-1`. The web process exits if it cannot reach Postgres
at start; systemd restarts it every 5 seconds.

**Renders failing or the worker was OOM-killed.** `dmesg | grep -i oom` on
`render-1`. Two 70×100 renders at once need about 2.5 GB; something else is
wrong if 32 GB runs out. Lower `RENDER_CONCURRENCY` to 1 while you find out.
Failed jobs retry five times with backoff; after that, re-queue them (see
[orders.md](orders.md#an-order-is-stuck-on-paid)).

**Stripe webhooks failing.** The Stripe dashboard shows the failing event
and the response. Stripe retries for three days, so fix the cause and let
it catch up, or press "Resend" on the events.

**Print lab API down.** Jobs retry with backoff for about an hour and then
fail. When the lab is back, re-queue failed `render-order` jobs for orders
in `paid` with `kind = 'print'`.

**Object storage down.** Uploads, previews and downloads fail with the
generic error page. Nothing to do but wait and tell people who write in.

## Map data refresh

Quarterly (first week of January, April, July, October):

1. Pick the latest daily build listed at `https://build.protomaps.com/`.
2. Copy it to `ridgewick-mapdata/basemap-YYYYMMDD.pmtiles` (from a machine
   in the same region; it is about 120 GB).
3. On your machine, point `BASEMAP_PMTILES_URL` at it and render the
   reference set. Compare with the previous build; look for missing layers
   or renamed `kind` values, which is what broke in the 2026-04 refresh.
4. Change `BASEMAP_PMTILES_URL` on both machines, restart, bump
   `RENDER_VERSION` so previews pick up the new roads.
5. Keep the previous file for 90 days, then delete it.

Re-made files of old orders (after a text edit) use the new map. We accept
that a road built since may appear.

## Data requests

People can delete an unbought poster themselves. For anything else (a
bought poster, "delete everything about me", a copy of their data), we
answer within 30 days; aim for a week.

Find everything for an email address:

```sql
select o.id, o.poster_id, o.kind, o.status, o.paid_at from orders o
 where lower(o.email) = lower('<address>');
```

To delete: remove `uploads/<poster_id>/`, `previews/<poster_id>/` and
`orders/<order_id>/` from `ridgewick-prod`, then

```sql
update orders set email = null, shipping_address = null where poster_id = '<poster_id>';
delete from posters where id = '<poster_id>';
```

Order rows (amount, tax, country, date) stay for the accounts, and Stripe
keeps its own payment records as the law requires. Say so in the reply.
