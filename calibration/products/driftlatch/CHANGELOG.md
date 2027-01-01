# Changelog

Versions follow semver. Rule IDs and exit codes count as public interface:
changing what an ID means, or renumbering an exit code, is a major version.

## 1.6.2 (2026-12-09)

- Fixed: `--since` missed migration files that were renamed on the branch.
  It now uses `git diff --diff-filter=AMR`.
- Fixed: `fix --write` on dbmate files with CRLF line endings dropped the
  `migrate:down` section.

## 1.6.1 (2026-11-18)

- Fixed: GitHub annotations cut off messages that contained `%`.
- Fixed: DL002 reported `public.` twice for schema-qualified index names.

## 1.6.0 (2026-10-27)

- Added DL013 detach-partition-blocking. The fix needs `postgres_version` 14 or newer.
- `driftlatch stats` now records partitioned tables. DL001 on a partitioned
  parent gives the per-partition steps instead of a `CONCURRENTLY` rewrite
  that Postgres would reject.
- The action verifies the downloaded binary against `SHA256SUMS`.

## 1.5.0 (2026-08-04)

- Parser moved to pg_query_go v6 (Postgres 17 grammar).
- Removed Postgres 12 as a target; the lowest `postgres_version` is now 13.
  Configs that say 12 fail with a message saying so.
- Added `plain_transaction` for plain SQL runners that do not wrap files in
  a transaction.
- Unknown keys in `driftlatch.toml` are now an error instead of being ignored.

## 1.4.0 (2026-05-12)

- Added `driftlatch comment` and Team license keys. Nothing that was free
  before 1.4.0 needs a key.
- Added `driftlatch license` and `driftlatch license install`.

## 1.3.0 (2026-02-16)

- Flyway: reads `executeInTransaction=false` from script `.conf` files, and
  knows that Flyway runs a script outside a transaction when every statement
  in it requires that. `fix` writes the `.conf` file when needed.
- `fix --diff`.

## 1.2.0 (2025-11-03)

- `driftlatch stats` samples write counters twice (`--sample`, default 60s)
  and records writes per minute. New `busy.writes_per_minute` threshold.
- `check` warns when the snapshot is more than 90 days old.

## 1.1.0 (2025-08-19)

- dbmate support, including `transaction:false`.
- Added DL012 opaque-statement for `DO` blocks and `CALL`.

## 1.0.0 (2025-06-02)

- Rule IDs DL001 to DL011 and exit codes 0 to 4 are now stable.
- Added DL010 reindex-blocking and DL011 concurrently-in-transaction.
- `driftlatch:ignore` comments require a reason.

## 0.3.0 (2025-03-24)

- Added DL008 unique-constraint-blocking and DL009 missing-lock-timeout.
- GitHub Action.

## 0.2.0 (2025-02-17)

- `--since` and `baseline`.
- JSON output.

## 0.1.0 (2025-01-20)

- First release: `check` and `fix` for plain SQL and golang-migrate files,
  rules DL001 to DL007.
