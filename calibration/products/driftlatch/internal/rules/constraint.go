package rules

import (
	"fmt"
	"strings"

	pg_query "github.com/pganalyze/pg_query_go/v6"
	"google.golang.org/protobuf/proto"
)

func init() {
	describe(Meta{"DL005", "foreign-key-validated", "ADD FOREIGN KEY without NOT VALID blocks writes to both tables while every row is checked."})
	describe(Meta{"DL006", "check-validated", "ADD CHECK without NOT VALID scans the table under an ACCESS EXCLUSIVE lock."})
	describe(Meta{"DL008", "unique-constraint-blocking", "ADD UNIQUE or PRIMARY KEY builds an index under an ACCESS EXCLUSIVE lock."})
	checkers = append(checkers, checkConstraints)
}

func checkConstraints(c *Context, n *pg_query.Node) []Finding {
	at := n.GetAlterTableStmt()
	if at == nil || at.Objtype != pg_query.ObjectType_OBJECT_TABLE {
		return nil
	}
	table := QualifiedName(at.Relation)
	sev, ok := c.severity(table)
	if !ok {
		return nil
	}
	var out []Finding
	for _, cn := range at.Cmds {
		cmd := cn.GetAlterTableCmd()
		if cmd == nil || cmd.Subtype != pg_query.AlterTableType_AT_AddConstraint {
			continue
		}
		con := cmd.Def.GetConstraint()
		if con == nil {
			continue
		}
		switch con.Contype {
		case pg_query.ConstrType_CONSTR_FOREIGN:
			if !con.SkipValidation {
				out = append(out, foreignKey(c, at, cmd, con, table, sev))
			}
		case pg_query.ConstrType_CONSTR_CHECK:
			if !con.SkipValidation {
				out = append(out, checkConstraint(c, at, cmd, con, table, sev))
			}
		case pg_query.ConstrType_CONSTR_UNIQUE, pg_query.ConstrType_CONSTR_PRIMARY:
			if con.Indexname == "" { // USING INDEX is already the safe form
				out = append(out, uniqueConstraint(c, at, con, table, sev))
			}
		}
	}
	return out
}

// notValidThenValidate is the fix shared by foreign keys and checks: add the
// constraint NOT VALID (brief lock, no scan), commit, then VALIDATE, which
// scans under SHARE UPDATE EXCLUSIVE and lets reads and writes continue.
func notValidThenValidate(at *pg_query.AlterTableStmt, cmd *pg_query.AlterTableCmd, con *pg_query.Constraint, name string) *Fix {
	if len(at.Cmds) > 1 {
		return &Fix{Manual: splitManual}
	}
	fixed := proto.Clone(con).(*pg_query.Constraint)
	fixed.Conname = name
	fixed.SkipValidation = true
	fixed.InitiallyValid = false
	fixedCmd := proto.Clone(cmd).(*pg_query.AlterTableCmd)
	fixedCmd.Def = &pg_query.Node{Node: &pg_query.Node_Constraint{Constraint: fixed}}
	add, err := deparse(alterWith(at, fixedCmd))
	return stepsOrManual([]Step{
		{SQL: add},
		{SQL: fmt.Sprintf("ALTER TABLE %s VALIDATE CONSTRAINT %s", sqlName(at.Relation), quoteIdent(name)), Isolation: CommitBefore},
	}, err, "NOT VALID constraint")
}

func foreignKey(c *Context, at *pg_query.AlterTableStmt, cmd *pg_query.AlterTableCmd, con *pg_query.Constraint, table string, sev Severity) Finding {
	ref := QualifiedName(con.Pktable)
	// The referenced table is locked for as long as the referencing table is
	// being checked, so its busyness counts too.
	if refSev, ok := c.severity(ref); ok {
		sev = max(sev, refSev)
	}
	name := con.Conname
	if name == "" {
		name = constraintName(at.Relation.Relname, strings.Join(stringList(con.FkAttrs), "_"), "fkey")
	}
	msg := fmt.Sprintf("Adding foreign key %s checks every row of %s while holding SHARE ROW EXCLUSIVE locks on %s and %s. Writes to both tables wait until the check finishes.", name, table, table, ref)
	return c.finding("DL005", sev, table, LockShareRowExcl, msg, notValidThenValidate(at, cmd, con, name))
}

func checkConstraint(c *Context, at *pg_query.AlterTableStmt, cmd *pg_query.AlterTableCmd, con *pg_query.Constraint, table string, sev Severity) Finding {
	name := con.Conname
	if name == "" {
		// Postgres would name it after the first column in the expression;
		// we name it explicitly so VALIDATE can refer to it.
		name = constraintName(at.Relation.Relname, "", "check")
	}
	msg := fmt.Sprintf("Adding check constraint %s scans all of %s while holding an ACCESS EXCLUSIVE lock. Reads and writes wait until the scan finishes.", name, table)
	return c.finding("DL006", sev, table, LockAccessExclusive, msg, notValidThenValidate(at, cmd, con, name))
}

func uniqueConstraint(c *Context, at *pg_query.AlterTableStmt, con *pg_query.Constraint, table string, sev Severity) Finding {
	kind, suffix := "UNIQUE", "key"
	if con.Contype == pg_query.ConstrType_CONSTR_PRIMARY {
		kind, suffix = "PRIMARY KEY", "pkey"
	}
	msg := fmt.Sprintf("Adding %s to %s builds its index while holding an ACCESS EXCLUSIVE lock. Reads and writes wait until the index is built.", kind, table)

	cols := stringList(con.Keys)
	switch {
	case len(at.Cmds) > 1:
		return c.finding("DL008", sev, table, LockAccessExclusive, msg, &Fix{Manual: splitManual})
	case len(cols) == 0 || len(con.Including) > 0 || con.Indexspace != "":
		return c.finding("DL008", sev, table, LockAccessExclusive, msg, &Fix{Manual: fmt.Sprintf(
			"Build the index first with CREATE UNIQUE INDEX CONCURRENTLY, then ALTER TABLE %s ADD CONSTRAINT ... %s USING INDEX.", table, kind)})
	}

	name := con.Conname
	if name == "" {
		name = constraintName(at.Relation.Relname, strings.Join(cols, "_"), suffix)
	}
	quoted := make([]string, len(cols))
	for i, col := range cols {
		quoted[i] = quoteIdent(col)
	}
	nulls := ""
	if con.NullsNotDistinct {
		nulls = " NULLS NOT DISTINCT"
	}
	deferrable := ""
	if con.Deferrable {
		deferrable = " DEFERRABLE"
		if con.Initdeferred {
			deferrable += " INITIALLY DEFERRED"
		}
	}
	q, nameQ := sqlName(at.Relation), quoteIdent(name)
	fix := &Fix{Steps: []Step{
		{SQL: fmt.Sprintf("CREATE UNIQUE INDEX CONCURRENTLY %s ON %s (%s)%s", nameQ, q, strings.Join(quoted, ", "), nulls), Isolation: NoTransaction},
		{SQL: fmt.Sprintf("ALTER TABLE %s ADD CONSTRAINT %s %s USING INDEX %s%s", q, nameQ, kind, nameQ, deferrable)},
	}}
	if kind == "PRIMARY KEY" {
		fix.Manual = "ADD PRIMARY KEY USING INDEX sets NOT NULL on the key columns, which scans the table if they are nullable. Make them NOT NULL first the safe way (see DL007)."
	}
	return c.finding("DL008", sev, table, LockAccessExclusive, msg, fix)
}
