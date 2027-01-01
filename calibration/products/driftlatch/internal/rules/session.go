package rules

import (
	"fmt"

	pg_query "github.com/pganalyze/pg_query_go/v6"
)

func init() {
	describe(Meta{"DL009", "missing-lock-timeout", "A statement waits for a strong lock with no lock_timeout, so every query on the table queues behind it."})
	describe(Meta{"DL012", "opaque-statement", "DO blocks and CALL run SQL that Driftlatch cannot see."})
	checkers = append(checkers, checkLockTimeout, checkOpaque)
}

// checkLockTimeout fires once per file, on the first statement that needs a
// strong lock on an existing table before any SET lock_timeout.
//
// The danger is not the lock itself but the wait: an ALTER TABLE queued
// behind a long-running SELECT blocks every query that arrives after it.
func checkLockTimeout(c *Context, n *pg_query.Node) []Finding {
	if c.State.LockTimeoutSet || c.State.TimeoutReported {
		return nil
	}
	lock, table := strongLock(n)
	if lock == "" {
		return nil
	}
	sev, ok := c.severity(table)
	if !ok {
		return nil
	}
	c.State.TimeoutReported = true
	msg := fmt.Sprintf("This statement waits for an %s lock on %s with no lock_timeout set. While it waits, every query that touches %s queues behind it.", lock, table, table)
	fix := &Fix{Prepend: true, Steps: []Step{{SQL: fmt.Sprintf("SET lock_timeout = '%s'", c.State.LockTimeout)}}}
	return []Finding{c.finding("DL009", sev, table, lock, msg, fix)}
}

// strongLock returns the lock a statement takes that conflicts with ordinary
// reads or writes. Statements DL001, DL002 and DL010 cover are left out:
// their fix removes the lock altogether, and adding a SET to a file that must
// contain a single CONCURRENTLY statement would break it.
func strongLock(n *pg_query.Node) (lock, table string) {
	switch s := n.Node.(type) {
	case *pg_query.Node_AlterTableStmt:
		if s.AlterTableStmt.Objtype != pg_query.ObjectType_OBJECT_TABLE {
			return "", ""
		}
		for _, cn := range s.AlterTableStmt.Cmds {
			cmd := cn.GetAlterTableCmd()
			switch cmd.GetSubtype() {
			case pg_query.AlterTableType_AT_ValidateConstraint:
				continue // SHARE UPDATE EXCLUSIVE: reads and writes carry on
			case pg_query.AlterTableType_AT_DetachPartition:
				if cmd.GetDef().GetPartitionCmd().GetConcurrent() {
					continue
				}
			case pg_query.AlterTableType_AT_AddConstraint:
				if cmd.GetDef().GetConstraint().GetContype() == pg_query.ConstrType_CONSTR_FOREIGN {
					return LockShareRowExcl, QualifiedName(s.AlterTableStmt.Relation)
				}
			}
			return LockAccessExclusive, QualifiedName(s.AlterTableStmt.Relation)
		}
	case *pg_query.Node_RenameStmt:
		if s.RenameStmt.Relation != nil {
			return LockAccessExclusive, QualifiedName(s.RenameStmt.Relation)
		}
	case *pg_query.Node_DropStmt:
		if s.DropStmt.RemoveType == pg_query.ObjectType_OBJECT_TABLE && len(s.DropStmt.Objects) > 0 {
			parts := stringList(s.DropStmt.Objects[0].GetList().GetItems())
			if len(parts) == 1 {
				parts = append([]string{"public"}, parts...)
			}
			if len(parts) == 2 {
				return LockAccessExclusive, parts[0] + "." + parts[1]
			}
		}
	case *pg_query.Node_TruncateStmt:
		if len(s.TruncateStmt.Relations) > 0 {
			return LockAccessExclusive, QualifiedName(s.TruncateStmt.Relations[0].GetRangeVar())
		}
	case *pg_query.Node_CreateTrigStmt:
		return LockShareRowExcl, QualifiedName(s.CreateTrigStmt.Relation)
	case *pg_query.Node_LockStmt:
		if len(s.LockStmt.Relations) > 0 {
			return "explicit", QualifiedName(s.LockStmt.Relations[0].GetRangeVar())
		}
	}
	return "", ""
}

func checkOpaque(c *Context, n *pg_query.Node) []Finding {
	var what string
	switch {
	case n.GetDoStmt() != nil:
		what = "a DO block"
	case n.GetCallStmt() != nil:
		what = "CALL"
	default:
		return nil
	}
	msg := fmt.Sprintf("Driftlatch cannot see the SQL that %s runs. Check any DDL inside it by hand, or move the DDL out into plain statements.", what)
	return []Finding{c.finding("DL012", Warning, "", "", msg, nil)}
}
