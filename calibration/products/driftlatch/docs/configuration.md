# Configuration

Driftlatch reads `driftlatch.toml` from the current directory, or the file
given with `--config`. Every key is optional. Unknown keys are an error,
because a typo that silently does nothing is worse.

```toml
# Postgres major version you deploy to: 13 to 17. Default 13.
postgres_version = 16

# Where migrations are, when no paths are given on the command line.
# Subdirectories are included. Default ".".
migrations = "db/migrations"

# plain, golang-migrate, flyway or dbmate. Default: detected.
format = "dbmate"

# Skip files with this version or older: they are already deployed.
baseline = "20260101000000"

# For format = "plain": does your runner wrap each file in a transaction?
# Default true.
plain_transaction = true

# Value used by the DL009 fix. Default "3s".
lock_timeout = "3s"

# Set to true if your migration runner already sets lock_timeout on its
# connection, so DL009 never fires. Default false.
assume_lock_timeout = false

# Lowest severity that makes `check` exit 1: error, warning or never.
# Default "error".
fail_on = "error"

# Stats snapshot written by `driftlatch stats`. Default ".driftlatch/stats.json".
stats = ".driftlatch/stats.json"

[busy]
rows = 1_000_000          # at least this many live rows
size = "1GB"              # or this big, including indexes and TOAST
writes_per_minute = 600   # or this many inserts, updates and deletes a minute
tables = ["public.orders", "public.events"]    # always busy
ignore = ["public.countries"]                  # never busy

[rules]
DL004 = "warning"   # off, warning or on
DL012 = "off"
```

Command line flags override the file: `--pg` for `postgres_version`,
`--fail-on` for `fail_on`.

## Busy tables

Driftlatch cannot tell from a migration whether `orders` has 40 rows or 400
million. It decides what is busy in this order:

1. Tables in `busy.ignore` are quiet. Findings on them are warnings.
2. Tables in `busy.tables` are busy. Findings on them are errors.
3. Tables in the stats snapshot are busy if they pass any one of the `rows`,
   `size` or `writes_per_minute` thresholds, and quiet otherwise.
4. Any other table is treated as busy.

Rule 4 means that with no snapshot and no lists, every finding on an
existing table is an error. That is on purpose: a false alarm costs you a
comment, and a missed one can cost you an outage.

Names are `schema.table`. A name without a schema is taken to be in
`public`.

### Taking a snapshot

```sh
driftlatch stats --dsn "$REPLICA_URL" -o .driftlatch/stats.json
```

or set `DRIFTLATCH_DSN` instead of `--dsn`. This:

- connects with `default_transaction_read_only=on`,
  `statement_timeout=10s` and `application_name=driftlatch stats`;
- reads `pg_stat_user_tables`, `pg_stat_user_indexes`, `pg_class` and
  `pg_total_relation_size()`, and no table data. Row counts are the planner's
  estimate (`pg_class.reltuples`), not a `count(*)`;
- samples write counters twice, 60 seconds apart (`--sample 0` skips write
  rates; `--sample 5m` for a steadier number);
- writes table names, row estimates, sizes, writes per minute, partitioned
  tables and which index belongs to which table.

Any role that can connect can read these views.

Point it at the primary if you can. On a physical read replica, sizes and
row estimates are correct, because they come from the replicated catalog.
Write counters are not replicated, though, so every table shows 0 writes
per minute. If you can only use a replica, rely on `rows` and `size`, and
list tables that are small but written to constantly in `busy.tables`.

Commit the file so CI uses it without database access. It contains table and
index names but no data. If your table names are themselves sensitive, keep
the file out of the repository and use `busy.tables` instead. `check` warns
when the snapshot is more than 90 days old.

## Rules

`[rules]` takes a rule ID and one of:

- `off`: the rule does not run;
- `warning`: findings are capped at warning, so they show but do not fail
  the check (unless `fail_on = "warning"`);
- `on`: the default.

To let one statement through instead of a whole rule, use a
`driftlatch:ignore` comment with a reason (see [rules](rules.md)).

## Migration tools and transactions

Some fixes need a statement to run outside a transaction (`CONCURRENTLY`), or
after the statements before it have committed (`VALIDATE CONSTRAINT`).
Whether that is possible depends on how your tool sends the file to
Postgres.

| Tool             | Detected by                          | How the file runs                           | What `fix` can do |
|------------------|--------------------------------------|---------------------------------------------|-------------------|
| golang-migrate   | `*.up.sql` / `*.down.sql` names      | one query string: a single statement runs alone, several share one implicit transaction | nothing extra; a `CONCURRENTLY` statement must be alone in its file |
| Flyway           | `V1__name.sql`, `R__name.sql` names  | in a transaction, unless `V1__name.sql.conf` has `executeInTransaction=false`, or every statement must run outside one | writes the `.conf` file |
| dbmate           | a `-- migrate:up` line               | in a transaction, unless the up line has `transaction:false` (then like golang-migrate) | adds `transaction:false` when the statement is alone |
| plain            | anything else                        | in a transaction if `plain_transaction = true` (default), else one statement at a time | nothing extra |

Only `*.up.sql` files are read for golang-migrate, only the `migrate:up`
section for dbmate, and only `V` and `R` scripts for Flyway. Flyway undo
scripts (`U`) are skipped. Files are checked in version order. Versions are
compared number by number, so Flyway's `V2` comes before `V10`. Repeatable
scripts come last.

When the tool cannot do what the fix needs, `fix` writes the rewrite anyway,
puts a `-- driftlatch:` comment above each statement that needs moving, and
exits 4. Driftlatch does not create migration files itself, because it
cannot know your numbering scheme or what has already been deployed.

## Environment variables

| Variable                 | Used by                | Meaning |
|--------------------------|------------------------|---------|
| `DRIFTLATCH_DSN`         | `stats`                | connection string |
| `DRIFTLATCH_LICENSE_KEY` | `comment`, `license`   | Team license key; takes precedence over the installed key |
| `GITHUB_TOKEN`, `GITHUB_REPOSITORY`, `GITHUB_EVENT_PATH`, `GITHUB_API_URL` | `comment` | set by GitHub Actions |
