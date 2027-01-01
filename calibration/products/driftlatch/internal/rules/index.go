package rules

import (
	"fmt"
	"strings"

	pg_query "github.com/pganalyze/pg_query_go/v6"
	"google.golang.org/protobuf/proto"

	"github.com/driftlatch/driftlatch/internal/source"
)

// Statements that have a CONCURRENTLY form: the blocking form, and the
// concurrent form used inside a transaction where it cannot run.

func init() {
	describe(Meta{"DL001", "create-index-blocking", "CREATE INDEX without CONCURRENTLY blocks writes to the table until the index is built."})
	describe(Meta{"DL002", "drop-index-blocking", "DROP INDEX without CONCURRENTLY takes an ACCESS EXCLUSIVE lock on the table."})
	describe(Meta{"DL010", "reindex-blocking", "REINDEX without CONCURRENTLY blocks writes, and blocks reads that use the index."})
	describe(Meta{"DL011", "concurrently-in-transaction", "A CONCURRENTLY statement in a file that runs inside a transaction fails at deploy time."})
	describe(Meta{"DL013", "detach-partition-blocking", "DETACH PARTITION without CONCURRENTLY takes an ACCESS EXCLUSIVE lock on the parent table."})
	checkers = append(checkers, checkCreateIndex, checkDropIndex, checkReindex, checkDetachPartition, checkConcurrentInTransaction)
}

func checkCreateIndex(c *Context, n *pg_query.Node) []Finding {
	idx := n.GetIndexStmt()
	if idx == nil || idx.Concurrent {
		return nil
	}
	table := QualifiedName(idx.Relation)
	sev, ok := c.severity(table)
	if !ok {
		return nil
	}
	msg := fmt.Sprintf("CREATE INDEX takes a SHARE lock on %s and blocks INSERT, UPDATE and DELETE until the index is built.", table)

	if c.Busy.Partitioned(table) {
		// Postgres cannot build an index concurrently on a partitioned parent.
		return []Finding{c.finding("DL001", sev, table, LockShare, msg, &Fix{Manual: fmt.Sprintf(
			"%s is partitioned, and CREATE INDEX CONCURRENTLY does not work on a partitioned table. "+
				"Create the index ON ONLY %s (instant, the index starts invalid), then for each partition run "+
				"CREATE INDEX CONCURRENTLY on the partition and ALTER INDEX ... ATTACH PARTITION. "+
				"The parent index becomes valid when the last partition is attached.", table, table)})}
	}

	fixed := proto.Clone(idx).(*pg_query.IndexStmt)
	fixed.Concurrent = true
	sql, err := deparse(&pg_query.Node{Node: &pg_query.Node_IndexStmt{IndexStmt: fixed}})
	fix := stepsOrManual([]Step{{SQL: sql, Isolation: NoTransaction}}, err, "concurrent index")
	if err == nil {
		fix.Manual = "If a concurrent build fails it leaves an INVALID index behind. Drop it with DROP INDEX CONCURRENTLY before running the migration again."
	}
	return []Finding{c.finding("DL001", sev, table, LockShare, msg, fix)}
}

func checkDropIndex(c *Context, n *pg_query.Node) []Finding {
	d := n.GetDropStmt()
	if d == nil || d.RemoveType != pg_query.ObjectType_OBJECT_INDEX || d.Concurrent {
		return nil
	}
	var names []string
	var sqlNames []string
	sev := Severity(0)
	var tables []string
	for _, obj := range d.Objects {
		parts := stringList(obj.GetList().GetItems())
		if len(parts) == 0 {
			continue
		}
		q := make([]string, len(parts))
		for i, p := range parts {
			q[i] = quoteIdent(p)
		}
		sqlNames = append(sqlNames, strings.Join(q, "."))
		if len(parts) == 1 {
			parts = append([]string{"public"}, parts...)
		}
		name := strings.Join(parts, ".")
		names = append(names, name)

		table := c.Busy.TableForIndex(name)
		if table == "" {
			sev = Error // we don't know whose index it is, so assume the worst
			continue
		}
		s, ok := c.severity(table)
		if ok {
			sev = max(sev, s)
			tables = append(tables, table)
		}
	}
	if sev == 0 {
		return nil
	}
	msg := fmt.Sprintf("DROP INDEX %s takes an ACCESS EXCLUSIVE lock on the table, which blocks reads and writes while it waits for running queries to finish.", strings.Join(names, ", "))

	var fix *Fix
	if d.Behavior == pg_query.DropBehavior_DROP_CASCADE {
		fix = &Fix{Manual: "DROP INDEX CONCURRENTLY does not support CASCADE. Drop the dependent objects first, then drop the index concurrently."}
	} else {
		ifExists := ""
		if d.MissingOk {
			ifExists = "IF EXISTS "
		}
		// CONCURRENTLY drops one index per statement.
		fix = &Fix{}
		for _, name := range sqlNames {
			fix.Steps = append(fix.Steps, Step{SQL: "DROP INDEX CONCURRENTLY " + ifExists + name, Isolation: NoTransaction})
		}
	}
	return []Finding{c.finding("DL002", sev, strings.Join(tables, ", "), LockAccessExclusive, msg, fix)}
}

func checkReindex(c *Context, n *pg_query.Node) []Finding {
	r := n.GetReindexStmt()
	if r == nil || hasDefElem(r.Params, "concurrently") {
		return nil
	}
	var table string
	sev := Error
	switch r.Kind {
	case pg_query.ReindexObjectType_REINDEX_OBJECT_INDEX:
		table = c.Busy.TableForIndex(QualifiedName(r.Relation))
	case pg_query.ReindexObjectType_REINDEX_OBJECT_TABLE:
		table = QualifiedName(r.Relation)
	case pg_query.ReindexObjectType_REINDEX_OBJECT_SYSTEM:
		return nil // system catalogs cannot be reindexed concurrently; not a migration concern
	}
	if table != "" {
		s, ok := c.severity(table)
		if !ok {
			return nil
		}
		sev = s
	}
	what := table
	if what == "" {
		what = "every table it touches"
	}
	msg := fmt.Sprintf("REINDEX blocks writes to %s and blocks reads that use the index being rebuilt.", what)

	fixed := proto.Clone(r).(*pg_query.ReindexStmt)
	fixed.Params = append(fixed.Params, &pg_query.Node{Node: &pg_query.Node_DefElem{DefElem: &pg_query.DefElem{Defname: "concurrently"}}})
	sql, err := deparse(&pg_query.Node{Node: &pg_query.Node_ReindexStmt{ReindexStmt: fixed}})
	return []Finding{c.finding("DL010", sev, table, LockShare, msg, stepsOrManual([]Step{{SQL: sql, Isolation: NoTransaction}}, err, "concurrent reindex"))}
}

func checkDetachPartition(c *Context, n *pg_query.Node) []Finding {
	at := n.GetAlterTableStmt()
	if at == nil {
		return nil
	}
	var out []Finding
	for _, cn := range at.Cmds {
		cmd := cn.GetAlterTableCmd()
		if cmd == nil || cmd.Subtype != pg_query.AlterTableType_AT_DetachPartition {
			continue
		}
		pc := cmd.Def.GetPartitionCmd()
		if pc == nil || pc.Concurrent {
			continue
		}
		parent := QualifiedName(at.Relation)
		sev, ok := c.severity(parent)
		if !ok {
			continue
		}
		msg := fmt.Sprintf("DETACH PARTITION %s takes an ACCESS EXCLUSIVE lock on %s, blocking every query on every partition.", QualifiedName(pc.Name), parent)
		var fix *Fix
		switch {
		case c.PostgresVersion < 14:
			fix = &Fix{Manual: fmt.Sprintf("DETACH PARTITION CONCURRENTLY needs Postgres 14; postgres_version is %d. Detach in a quiet period with a short lock_timeout.", c.PostgresVersion)}
		case len(at.Cmds) > 1:
			fix = &Fix{Manual: splitManual}
		default:
			fixedCmd := proto.Clone(cmd).(*pg_query.AlterTableCmd)
			fixedCmd.Def.GetPartitionCmd().Concurrent = true
			sql, err := deparse(alterWith(at, fixedCmd))
			fix = stepsOrManual([]Step{{SQL: sql, Isolation: NoTransaction}}, err, "concurrent detach")
			if err == nil {
				fix.Manual = "DETACH PARTITION CONCURRENTLY is not allowed when the table has a default partition. If it is interrupted, finish it with ALTER TABLE ... DETACH PARTITION ... FINALIZE."
			}
		}
		out = append(out, c.finding("DL013", sev, parent, LockAccessExclusive, msg, fix))
	}
	return out
}

func checkConcurrentInTransaction(c *Context, n *pg_query.Node) []Finding {
	if !c.InTransaction || !NeedsNoTransaction(n) {
		return nil
	}
	msg := "This statement cannot run inside a transaction block, and " + txReason(c) + ". The deploy will fail with \"cannot run inside a transaction block\"."
	return []Finding{c.finding("DL011", Error, "", "", msg, &Fix{Steps: []Step{{SQL: strings.TrimSpace(c.Text), Isolation: NoTransaction}}})}
}

func txReason(c *Context) string {
	switch c.File.Format {
	case source.Dbmate:
		if c.File.Tx == source.TxImplicit {
			return "this dbmate migration has several statements, which Postgres runs as one implicit transaction"
		}
		return "dbmate wraps each migration in a transaction unless the migrate:up line says transaction:false"
	case source.Flyway:
		return "Flyway runs this script in a transaction (add executeInTransaction=false to its .conf file)"
	case source.GolangMigrate:
		return "golang-migrate sends the file as one query string, and with several statements Postgres runs them as one implicit transaction"
	}
	if c.File.Tx == source.TxWrapped {
		return "plain_transaction is on, so the runner is expected to wrap this file in a transaction"
	}
	return "it is inside a BEGIN block"
}

// NeedsNoTransaction reports statements Postgres refuses to run inside a
// transaction block.
func NeedsNoTransaction(n *pg_query.Node) bool {
	switch {
	case n.GetIndexStmt() != nil:
		return n.GetIndexStmt().Concurrent
	case n.GetDropStmt() != nil:
		return n.GetDropStmt().Concurrent
	case n.GetReindexStmt() != nil:
		return hasDefElem(n.GetReindexStmt().Params, "concurrently")
	case n.GetVacuumStmt() != nil:
		return n.GetVacuumStmt().IsVacuumcmd
	case n.GetAlterTableStmt() != nil:
		for _, cn := range n.GetAlterTableStmt().Cmds {
			if pc := cn.GetAlterTableCmd().GetDef().GetPartitionCmd(); pc != nil && pc.Concurrent {
				return true
			}
		}
	}
	return false
}

func hasDefElem(params []*pg_query.Node, name string) bool {
	for _, p := range params {
		if d := p.GetDefElem(); d != nil && d.Defname == name {
			return true
		}
	}
	return false
}
