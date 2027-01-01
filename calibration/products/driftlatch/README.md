# Driftlatch

Driftlatch reads your Postgres migrations before they are deployed and tells
you which statements would lock a busy table. Where a safe version exists, it
writes it. It is a command line tool and a CI check. It does not connect to
your database when it checks, and it never runs your migrations.

```
$ driftlatch check db/migrations
db/migrations/20261214093000_orders_status.sql:3  DL001  error  public.orders
  CREATE INDEX takes a SHARE lock on public.orders and blocks INSERT, UPDATE and DELETE until the index is built.

db/migrations/20261214093000_orders_status.sql:5  DL007  error  public.orders
  SET NOT NULL on public.orders.status scans the whole table for NULLs while holding an ACCESS EXCLUSIVE lock.

fix: driftlatch fix db/migrations/20261214093000_orders_status.sql

2 errors, 0 warnings in 1 file (3 statements).
```

Current release: **1.6.2** (December 2026). Changes are in [CHANGELOG.md](CHANGELOG.md).

## What it checks

| Rule  | Catches                                                              | Fix written |
|-------|----------------------------------------------------------------------|-------------|
| DL001 | `CREATE INDEX` without `CONCURRENTLY`                                | yes         |
| DL002 | `DROP INDEX` without `CONCURRENTLY`                                  | yes         |
| DL003 | `ADD COLUMN` that rewrites the table (volatile default, serial, stored generated, identity) | partly: the backfill is yours |
| DL004 | `ALTER COLUMN ... TYPE`                                              | no, steps only |
| DL005 | `ADD FOREIGN KEY` without `NOT VALID`                                | yes         |
| DL006 | `ADD CHECK` without `NOT VALID`                                      | yes         |
| DL007 | `SET NOT NULL`                                                       | yes         |
| DL008 | `ADD UNIQUE` / `ADD PRIMARY KEY` without `USING INDEX`               | yes         |
| DL009 | A strong lock taken with no `lock_timeout` set                       | yes         |
| DL010 | `REINDEX` without `CONCURRENTLY`                                     | yes         |
| DL011 | A `CONCURRENTLY` statement in a file that runs in a transaction       | yes, when the migration tool allows it |
| DL012 | `DO` blocks and `CALL`, which Driftlatch cannot see into             | no          |
| DL013 | `DETACH PARTITION` without `CONCURRENTLY` (Postgres 14+)             | yes         |

Each rule, with the lock it takes and the rewrite, is in
[docs/rules.md](docs/rules.md). `driftlatch explain DL005` prints a summary.

A finding is an **error** when the table is busy or Driftlatch does not know
whether it is, and a **warning** when you have told it the table is quiet.
Tables created earlier in the same set of migrations are never flagged.
Telling Driftlatch which tables are busy is described in
[docs/configuration.md](docs/configuration.md#busy-tables).

## What it does not do

- It does not run migrations, and `check` never connects to a database. Only
  `driftlatch stats` connects, and only to read table statistics.
- It reads SQL only. It does not read Rails, Django, Alembic, Prisma, Knex or
  other ORM migration code. Most of them can print the SQL for you, for example
  `python manage.py sqlmigrate app 0042` or `alembic upgrade head --sql`; check
  that output.
- It supports PostgreSQL only: not MySQL, SQLite, or databases that speak the
  Postgres protocol. It is tested against community PostgreSQL.
- It does not know your current schema. It sees the migrations you give it and
  the stats snapshot, nothing else. For example, it cannot tell whether
  `ALTER COLUMN ... TYPE text` is widening a `varchar` (safe) or converting an
  `integer` (a rewrite), so it warns.
- It does not look inside `DO` blocks, functions, procedures or dynamic SQL.
- It does not estimate how long a lock will last. It tells you which lock,
  on which table, and whether that table is busy.
- It does not write backfills or expand-and-contract changes that need
  application code. It tells you the steps.
- It does not create, rename or renumber migration files. When a fix needs a
  statement in its own file, `fix` says so and leaves a comment at that spot.
- It does not follow `search_path`. An unqualified table name means `public`.
- It does not colour its output or send anything anywhere. There is no
  telemetry, no update check and no license server.

## Install

Pre-built binaries are on the
[releases page](https://github.com/driftlatch/driftlatch/releases) for Linux
(amd64, arm64; glibc 2.35 or newer) and macOS 13 or newer (Intel, Apple
silicon). Each release has a `SHA256SUMS` file.

```sh
# macOS or Linux with Homebrew
brew install driftlatch/tap/driftlatch

# or a release tarball
curl -fsSLO https://github.com/driftlatch/driftlatch/releases/download/v1.6.2/driftlatch_1.6.2_linux_amd64.tar.gz
tar -xzf driftlatch_1.6.2_linux_amd64.tar.gz driftlatch
sudo mv driftlatch /usr/local/bin/

# or from source (needs Go 1.23+ and a C compiler)
go install github.com/driftlatch/driftlatch/cmd/driftlatch@v1.6.2
```

There is no Windows binary and no Docker image. On Windows, use WSL. On Alpine
or other musl systems, build from source.

## Start

1. In your repository, point Driftlatch at your migrations:

   ```sh
   driftlatch check db/migrations
   ```

   It detects golang-migrate, Flyway and dbmate from file names and contents,
   and treats anything else as plain SQL files run in filename order.

2. Fix what it found:

   ```sh
   driftlatch fix db/migrations/20261214093000_orders_status.sql          # print the rewrite
   driftlatch fix --diff db/migrations/20261214093000_orders_status.sql   # show it as a diff
   driftlatch fix --write db/migrations/20261214093000_orders_status.sql  # save it
   ```

   `fix` exits with 4 when part of the fix needs doing by hand, such as moving
   a statement into its own migration file. The notes it prints say what.

3. Tell it which tables are busy, so small tables come up as warnings instead
   of errors. Either list them in `driftlatch.toml`:

   ```toml
   migrations = "db/migrations"
   postgres_version = 16

   [busy]
   tables = ["public.orders", "public.events"]
   ```

   or take a snapshot of table sizes and write rates from production and
   commit it. It reads statistics views only, over a read-only session:

   ```sh
   DRIFTLATCH_DSN=postgres://readonly@db.internal/app driftlatch stats -o .driftlatch/stats.json
   ```

   A read replica gives correct sizes but no write rates; see
   [docs/configuration.md](docs/configuration.md#taking-a-snapshot).

4. Only check the migrations a branch adds, so old ones don't fail new work:

   ```sh
   driftlatch check --since origin/main
   ```

   Or set `baseline` in `driftlatch.toml` to the last version already deployed.

5. Add it to CI. See below.

## In CI

GitHub Actions:

```yaml
name: migrations
on:
  pull_request:
    paths: ["db/migrations/**"]

jobs:
  driftlatch:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
        with:
          fetch-depth: 0
      - uses: driftlatch/driftlatch@v1
        with:
          since: origin/${{ github.base_ref }}
```

Findings show up as annotations on the pull request diff. For GitLab CI and
other systems, download the binary and run `driftlatch check`; it exits 1 on
errors. Details, including exit codes and JSON output, are in
[docs/ci.md](docs/ci.md).

## Prices

The command line tool, every rule, every fix and the GitHub Action are free
and open source under Apache-2.0. You need no account and no key.

Team adds `driftlatch comment`, which posts the findings and the rewritten SQL
as one pull request comment on GitHub and keeps it up to date, and email
support with a reply within one business day.

| Plan     | Price                            | Covers                          |
|----------|----------------------------------|---------------------------------|
| Free     | $0                               | everything except `comment`     |
| Team     | $29 a month, or $290 a year      | one organisation, up to 50 private repositories |
| Team 200 | $79 a month, or $790 a year      | one organisation, up to 200 private repositories |

Public repositories and non-commercial projects get Team free. A 30-day trial
key needs no card. Over 200 repositories, purchase orders and contract
questions: email. Payment, refunds and what support covers are in
[docs/plans-and-support.md](docs/plans-and-support.md).

## Limits

- Migration files up to 8 MiB each.
- The parser understands the Postgres 17 grammar. Advice targets Postgres 13
  to 17 (`postgres_version`, default 13). Syntax added in Postgres 18 fails to
  parse. For a Postgres 18 server, set 17.
- Migration tools: golang-migrate, Flyway (SQL migrations), dbmate, and plain
  `.sql` files. Not sqitch, Liquibase, or Flyway Java migrations.
- `driftlatch comment` works with GitHub.com and GitHub Enterprise Server. It
  does not work with GitLab or Bitbucket. It looks for its earlier comment
  among the first 100 comments on a pull request.
- `check` warns when the stats snapshot is more than 90 days old.

## Getting help

- Questions and "is this safe?": [GitHub Discussions](https://github.com/driftlatch/driftlatch/discussions).
- Bugs, wrong advice and missed locks: [GitHub Issues](https://github.com/driftlatch/driftlatch/issues).
  Please include the statement, `driftlatch version` and your `postgres_version`.
  A rewrite that would have caused an outage is the most important kind of bug
  we get. Label it `unsafe-fix` and we look at it first.
- Team support: support@driftlatch.dev, Monday to Friday, 09:00 to 17:00 UTC.
- Security issues: security@driftlatch.dev, not a public issue.

Free users get answers on GitHub when a maintainer has time, usually within a
few days. There is no chat server or phone line.

## Working on Driftlatch

You need Go 1.23 or newer and a C compiler (Xcode command line tools on macOS,
`build-essential` on Debian and Ubuntu). pg_query_go builds libpg_query, the
Postgres parser, with cgo. The first build takes a few minutes.

```sh
make build   # bin/driftlatch
make test
make lint    # go vet and gofmt
```

Layout:

```
cmd/driftlatch/      entry point
internal/cli/        commands and flags; exit codes live here
internal/config/     driftlatch.toml
internal/source/     finding migration files, per-tool quirks, transaction modes
internal/analyze/    parsing and running rules in deploy order
internal/rules/      one file per group of rules
internal/fix/        turning findings into a rewritten file
internal/stats/      snapshots and deciding what is busy
internal/report/     text, json and GitHub annotation output
internal/comment/    pull request comments (Team)
internal/license/    offline license key check (Team)
action.yml           the GitHub Action
```

Adding a rule: pick the next free ID (see [docs/releasing.md](docs/releasing.md)
for the ID rules), add a `describe` and a checker in `internal/rules`, add
cases to `internal/analyze/analyze_test.go` for both the unsafe and the safe
form, and add a section to `docs/rules.md`. A rule that fires on a statement
that is actually safe gets switched off by users, so every rule needs a test
that shows what it does not flag.

Pull requests are welcome. For anything bigger than a bug fix, open an issue
first. We are a small team and would rather talk before you spend a weekend
on it.

## License

Apache-2.0. See [LICENSE](LICENSE).
