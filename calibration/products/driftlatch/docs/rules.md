# Rules

Each rule has an ID that never changes meaning, a name, the lock the unsafe
statement takes, and the rewrite `driftlatch fix` writes.

How severity works for every rule except DL011 and DL012:

- **error** if the table is busy, or Driftlatch does not know (see
  [configuration](configuration.md#busy-tables));
- **warning** if the table is listed in `busy.ignore`, or the stats snapshot
  shows it under every threshold;
- **not reported** if the table was created earlier in the same run, because
  nothing can be using it yet.

Lock names are the ones in the Postgres documentation, "Explicit Locking",
table-level lock modes. The short version: `ACCESS EXCLUSIVE` blocks
everything, including `SELECT`. `SHARE` and `SHARE ROW EXCLUSIVE` block
`INSERT`, `UPDATE` and `DELETE`. `SHARE UPDATE EXCLUSIVE` lets reads and
writes carry on.

To switch a rule off or cap it at warning, see
[configuration](configuration.md#rules). To let one statement through, put
a comment directly above it:

```sql
-- driftlatch:ignore DL001 reason: lookup table, under 300 rows in every environment
CREATE INDEX countries_name_idx ON countries (name);
```

A comment without `reason:` is ignored, and the finding still shows.

---

## DL001 create-index-blocking

**Lock:** `SHARE` on the table, for as long as the index build takes.

```sql
CREATE INDEX orders_created_at_idx ON orders (created_at);
```

**Fix:**

```sql
CREATE INDEX CONCURRENTLY orders_created_at_idx ON orders (created_at);
```

`CONCURRENTLY` cannot run inside a transaction, so the statement may have to
be alone in its file (see [transactions](configuration.md#migration-tools-and-transactions)).
A concurrent build that fails leaves an `INVALID` index. Drop it with
`DROP INDEX CONCURRENTLY` before retrying.

On a partitioned table, Postgres does not allow `CONCURRENTLY`. If the stats
snapshot knows the table is partitioned, the fix is these steps instead of
a rewrite: `CREATE INDEX ... ON ONLY parent`, then for each partition
`CREATE INDEX CONCURRENTLY` and `ALTER INDEX parent_idx ATTACH PARTITION
partition_idx`.

## DL002 drop-index-blocking

**Lock:** `ACCESS EXCLUSIVE` on the table. The drop itself is fast. The wait
for running queries to finish is what hurts.

**Fix:** one `DROP INDEX CONCURRENTLY` per index, because `CONCURRENTLY` drops
one index per statement. `IF EXISTS` is kept. `CASCADE` is not supported with
`CONCURRENTLY`, so a `CASCADE` drop gets steps only.

Driftlatch finds the index's table in the stats snapshot. Without a snapshot
it does not know the table, and reports an error.

## DL003 add-column-rewrite

**Lock:** `ACCESS EXCLUSIVE`, for the whole table rewrite.

Since Postgres 11, `ADD COLUMN ... DEFAULT <constant>` does not rewrite the
table. These still do:

- a volatile default, such as `gen_random_uuid()`, `random()`,
  `clock_timestamp()` or any function Driftlatch does not know to be stable
  or immutable;
- `serial`, `bigserial` and `smallserial`, whose default is `nextval()`;
- `GENERATED ALWAYS AS (...) STORED`;
- `GENERATED ... AS IDENTITY`.

`now()`, `CURRENT_TIMESTAMP`, literals and casts of literals are fine.

**Fix**, for a volatile default:

```sql
ALTER TABLE orders ADD COLUMN token uuid;
ALTER TABLE orders ALTER COLUMN token SET DEFAULT gen_random_uuid();
```

New rows get the default. Existing rows are `NULL` until you backfill them in
batches, outside the migration, until the statement updates 0 rows:

```sql
UPDATE orders SET token = DEFAULT
 WHERE ctid IN (SELECT ctid FROM orders WHERE token IS NULL LIMIT 5000);
```

If the column was `NOT NULL`, add that after the backfill (DL007). Serial,
generated and identity columns get steps only.

## DL004 alter-column-type

**Lock:** `ACCESS EXCLUSIVE`. The table and its indexes are rewritten unless
the old and new types are binary-coercible.

Driftlatch cannot see the current type. When the new type is `text`,
`varchar`, `numeric` or `citext` and there is no `USING`, it might be a
catalog-only change (`varchar(50)` to `varchar(200)`, `varchar` to `text`), so
the finding is at most a warning. If that is what you are doing, add a
`driftlatch:ignore DL004` comment that says so.

**Fix:** none. The safe way is expand and contract: add a column with the new
type, write to both from the application, backfill, move reads, drop the old
column. That needs application changes, so Driftlatch only lists the steps.

## DL005 foreign-key-validated

**Lock:** `SHARE ROW EXCLUSIVE` on both the table and the referenced table,
while every existing row is checked.

**Fix:**

```sql
ALTER TABLE orders ADD CONSTRAINT orders_customer_id_fkey
  FOREIGN KEY (customer_id) REFERENCES customers (id) NOT VALID;
-- new transaction
ALTER TABLE orders VALIDATE CONSTRAINT orders_customer_id_fkey;
```

`NOT VALID` takes the lock briefly and enforces the key for new rows straight
away. `VALIDATE CONSTRAINT` checks old rows under `SHARE UPDATE EXCLUSIVE`.
The two must be in separate transactions. Otherwise the first lock is held
through the validation and nothing is gained. If the constraint had no name,
the fix gives it the name Postgres would have used.

## DL006 check-validated

**Lock:** `ACCESS EXCLUSIVE`, while the whole table is scanned.

**Fix:** the same `NOT VALID`, then `VALIDATE CONSTRAINT` in a new
transaction, as DL005. Unnamed checks are named `<table>_check`.

## DL007 set-not-null

**Lock:** `ACCESS EXCLUSIVE`, while the whole table is scanned for `NULL`s.

**Fix:**

```sql
ALTER TABLE orders ADD CONSTRAINT orders_customer_id_not_null
  CHECK (customer_id IS NOT NULL) NOT VALID;
-- new transaction
ALTER TABLE orders VALIDATE CONSTRAINT orders_customer_id_not_null;
ALTER TABLE orders ALTER COLUMN customer_id SET NOT NULL;
ALTER TABLE orders DROP CONSTRAINT orders_customer_id_not_null;
```

`SET NOT NULL` still takes `ACCESS EXCLUSIVE`, but Postgres skips the scan
because a valid check constraint already proves there are no `NULL`s.

## DL008 unique-constraint-blocking

**Lock:** `ACCESS EXCLUSIVE`, while the index is built.

**Fix:**

```sql
CREATE UNIQUE INDEX CONCURRENTLY orders_number_key ON orders (number);
ALTER TABLE orders ADD CONSTRAINT orders_number_key UNIQUE USING INDEX orders_number_key;
```

`NULLS NOT DISTINCT` and `DEFERRABLE` are carried over. Constraints with
`INCLUDE`, a tablespace or expressions get steps only. For `PRIMARY KEY`,
the columns must already be `NOT NULL`, or the second statement scans the
table to set it. Do DL007 first.

## DL009 missing-lock-timeout

**Lock:** whatever the statement takes. This rule is about the wait.

An `ALTER TABLE` that has to wait behind a long-running query holds its place
in the lock queue. Every query on that table that arrives after it waits too,
including plain `SELECT`s. A migration that would take 20 milliseconds can
stall the table for as long as the slowest running query.

The rule fires once per file, on the first statement that needs a strong
lock on an existing table before any `SET lock_timeout`.

**Fix:** adds `SET lock_timeout = '3s';` at the top of the file. Change the
value with `lock_timeout` in the config. If the statement times out, the
migration fails and you retry it. That is better than an outage. If your
runner already sets `lock_timeout` on its connection, set
`assume_lock_timeout = true`.

Statements covered by DL001, DL002 and DL010 are left out, because their fix
removes the strong lock altogether.

## DL010 reindex-blocking

**Lock:** `SHARE` on the table, and `ACCESS EXCLUSIVE` on the index being
rebuilt, which blocks reads that would use it.

**Fix:** `REINDEX (CONCURRENTLY) ...`. It cannot run in a transaction.
`REINDEX SYSTEM` is not reported.

## DL011 concurrently-in-transaction

Always an **error**, whatever the table. This is not about locks. Postgres
rejects `CREATE INDEX CONCURRENTLY`, `DROP INDEX CONCURRENTLY`,
`REINDEX (CONCURRENTLY)`, `DETACH PARTITION ... CONCURRENTLY` and `VACUUM`
inside a transaction block, so the deploy fails.

Driftlatch decides whether a file runs in a transaction from the migration
tool. See [transactions](configuration.md#migration-tools-and-transactions).

**Fix:** whatever the tool allows. For Flyway, a `.conf` file with
`executeInTransaction=false`. For dbmate, `transaction:false` on the
`migrate:up` line, if the statement is alone in the file. Otherwise a marker
comment asking you to move the statement into its own file.

## DL012 opaque-statement

Always a **warning**. `DO` blocks and `CALL` run SQL that Driftlatch cannot
parse. Check any DDL inside them by hand, or move it out into plain
statements.

## DL013 detach-partition-blocking

**Lock:** `ACCESS EXCLUSIVE` on the parent table, which blocks every query on
every partition.

**Fix**, when `postgres_version` is 14 or newer:

```sql
ALTER TABLE events DETACH PARTITION events_2024 CONCURRENTLY;
```

This cannot run in a transaction, and Postgres refuses it when the table has
a default partition. If it is interrupted, finish it with
`ALTER TABLE events DETACH PARTITION events_2024 FINALIZE`.

---

## Statements with several changes

`ALTER TABLE orders ADD COLUMN a int, ADD CONSTRAINT ...` is reported like
any other statement, but `fix` does not rewrite it. Moving one change out can
break the others, for example a constraint on a column added in the same
statement. Split it into one `ALTER TABLE` per change and run `fix` again.

## Reserved IDs

DL000 is reserved and never reported. There are no retired rules yet.
