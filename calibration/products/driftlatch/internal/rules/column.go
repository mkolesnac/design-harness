package rules

import (
	"fmt"
	"strings"

	pg_query "github.com/pganalyze/pg_query_go/v6"
	"google.golang.org/protobuf/proto"
)

func init() {
	describe(Meta{"DL003", "add-column-rewrite", "ADD COLUMN with a volatile default, a serial type, or a stored generated value rewrites the table."})
	describe(Meta{"DL004", "alter-column-type", "ALTER COLUMN ... TYPE usually rewrites the table and its indexes under an ACCESS EXCLUSIVE lock."})
	describe(Meta{"DL007", "set-not-null", "SET NOT NULL scans the whole table under an ACCESS EXCLUSIVE lock."})
	checkers = append(checkers, checkColumns)
}

func checkColumns(c *Context, n *pg_query.Node) []Finding {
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
		if cmd == nil {
			continue
		}
		switch cmd.Subtype {
		case pg_query.AlterTableType_AT_AddColumn:
			if f, hit := addColumn(c, at, cmd, table, sev); hit {
				out = append(out, f)
			}
		case pg_query.AlterTableType_AT_AlterColumnType:
			out = append(out, alterType(c, at, cmd, table, sev))
		case pg_query.AlterTableType_AT_SetNotNull:
			out = append(out, setNotNull(c, at, cmd, table, sev))
		}
	}
	return out
}

var serialTypes = map[string]bool{"serial": true, "bigserial": true, "smallserial": true, "serial2": true, "serial4": true, "serial8": true}

// nonVolatile lists functions that are stable or immutable, so a default
// using them is evaluated once and stored in the catalog (Postgres 11+).
// Anything not listed is treated as volatile. Additions welcome, with a link
// to the function's volatility in pg_proc.
var nonVolatile = map[string]bool{
	"now": true, "statement_timestamp": true, "transaction_timestamp": true,
	"lower": true, "upper": true, "length": true, "concat": true, "replace": true,
	"date_trunc": true, "make_interval": true, "make_date": true, "to_timestamp": true,
	"jsonb_build_object": true, "json_build_object": true, "jsonb_build_array": true,
	"to_jsonb": true, "array_fill": true, "nullif": true, "abs": true, "round": true,
}

func addColumn(c *Context, at *pg_query.AlterTableStmt, cmd *pg_query.AlterTableCmd, table string, sev Severity) (Finding, bool) {
	col := cmd.Def.GetColumnDef()
	if col == nil {
		return Finding{}, false
	}
	var why string
	var def *pg_query.Node
	if serialTypes[typeName(col.TypeName)] {
		why = "with a serial type (its default, nextval(), is volatile)"
	}
	for _, cn := range col.Constraints {
		con := cn.GetConstraint()
		switch con.GetContype() {
		case pg_query.ConstrType_CONSTR_GENERATED:
			why = "as a stored generated column"
		case pg_query.ConstrType_CONSTR_IDENTITY:
			why = "as an identity column"
		case pg_query.ConstrType_CONSTR_DEFAULT:
			if fn := volatileCall(con.RawExpr); fn != "" {
				def = con.RawExpr
				why = fmt.Sprintf("with the default %s(), which Driftlatch treats as volatile", fn)
			}
		}
	}
	if why == "" {
		return Finding{}, false
	}
	msg := fmt.Sprintf("Adding column %s to %s %s rewrites the whole table under an ACCESS EXCLUSIVE lock. Reads and writes wait until the rewrite finishes.", col.Colname, table, why)

	var fix *Fix
	switch {
	case len(at.Cmds) > 1:
		fix = &Fix{Manual: splitManual}
	case def == nil:
		fix = &Fix{Manual: "Add the column as a plain nullable column without a default, fill it in batches, then add the default and any NOT NULL constraint (see DL007)."}
	default:
		fix = addColumnFix(at, cmd, col, def, table)
	}
	return c.finding("DL003", sev, table, LockAccessExclusive, msg, fix), true
}

// addColumnFix adds the column without its default, sets the default for new
// rows only, and leaves the backfill to the developer.
func addColumnFix(at *pg_query.AlterTableStmt, cmd *pg_query.AlterTableCmd, col *pg_query.ColumnDef, def *pg_query.Node, table string) *Fix {
	bare := proto.Clone(col).(*pg_query.ColumnDef)
	bare.Constraints = nil
	notNull := false
	for _, cn := range col.Constraints {
		switch cn.GetConstraint().GetContype() {
		case pg_query.ConstrType_CONSTR_DEFAULT:
		case pg_query.ConstrType_CONSTR_NOTNULL:
			notNull = true
		default:
			bare.Constraints = append(bare.Constraints, cn)
		}
	}
	addCmd := proto.Clone(cmd).(*pg_query.AlterTableCmd)
	addCmd.Def = &pg_query.Node{Node: &pg_query.Node_ColumnDef{ColumnDef: bare}}
	add, err := deparse(alterWith(at, addCmd))
	if err != nil {
		return stepsOrManual(nil, err, "column change")
	}
	setDefault, err := deparse(alterWith(at, &pg_query.AlterTableCmd{
		Subtype: pg_query.AlterTableType_AT_ColumnDefault,
		Name:    col.Colname,
		Def:     def,
	}))
	if err != nil {
		return stepsOrManual(nil, err, "column change")
	}

	q, colQ := sqlName(at.Relation), quoteIdent(col.Colname)
	manual := fmt.Sprintf("Existing rows have %s = NULL until you backfill them. Run this in batches outside the migration until it updates 0 rows:\n"+
		"  UPDATE %s SET %s = DEFAULT WHERE ctid IN (SELECT ctid FROM %s WHERE %s IS NULL LIMIT 5000);", colQ, q, colQ, q, colQ)
	if notNull {
		manual += "\nThe original column was NOT NULL. After the backfill, add that constraint the safe way (see DL007)."
	}
	return &Fix{Steps: []Step{{SQL: add}, {SQL: setDefault}}, Manual: manual}
}

// volatileCall returns the first function in expr that is not known to be
// stable or immutable, or "" if there is none.
func volatileCall(expr *pg_query.Node) string {
	if expr == nil {
		return ""
	}
	switch e := expr.Node.(type) {
	case *pg_query.Node_FuncCall:
		names := stringList(e.FuncCall.Funcname)
		name := names[len(names)-1]
		if !nonVolatile[name] {
			return name
		}
		for _, a := range e.FuncCall.Args {
			if v := volatileCall(a); v != "" {
				return v
			}
		}
	case *pg_query.Node_TypeCast:
		return volatileCall(e.TypeCast.Arg)
	case *pg_query.Node_AExpr:
		if v := volatileCall(e.AExpr.Lexpr); v != "" {
			return v
		}
		return volatileCall(e.AExpr.Rexpr)
	case *pg_query.Node_CoalesceExpr:
		for _, a := range e.CoalesceExpr.Args {
			if v := volatileCall(a); v != "" {
				return v
			}
		}
	}
	// Constants, CURRENT_TIMESTAMP and friends (SQLValueFunction) are fine.
	return ""
}

func typeName(t *pg_query.TypeName) string {
	if t == nil {
		return ""
	}
	names := stringList(t.Names)
	if len(names) == 0 {
		return ""
	}
	return names[len(names)-1]
}

// maybeCoercible lists target types where the change can be a catalog-only
// update, depending on the current type, which Driftlatch cannot see.
var maybeCoercible = map[string]bool{"text": true, "varchar": true, "numeric": true, "citext": true}

func alterType(c *Context, at *pg_query.AlterTableStmt, cmd *pg_query.AlterTableCmd, table string, sev Severity) Finding {
	col := cmd.Def.GetColumnDef()
	target := typeName(col.GetTypeName())
	manual := "Use expand and contract: add a new column with the new type, write to both from the application, " +
		"backfill in batches, move reads to the new column, then drop the old one. " +
		"Driftlatch does not write this for you because it needs application changes."

	if col.GetRawDefault() == nil && maybeCoercible[target] {
		msg := fmt.Sprintf("Changing %s.%s to %s is a catalog-only change if the column is already varchar or text "+
			"(or numeric with a smaller precision), and a full rewrite under an ACCESS EXCLUSIVE lock otherwise. "+
			"Driftlatch cannot see the current type.", table, cmd.Name, target)
		return c.finding("DL004", min(sev, Warning), table, LockAccessExclusive, msg, &Fix{Manual: "If this widens a varchar or numeric, it is safe; add a driftlatch:ignore DL004 comment with that reason. Otherwise: " + manual})
	}
	using := ""
	if col.GetRawDefault() != nil {
		using = " with a USING expression"
	}
	msg := fmt.Sprintf("Changing %s.%s to %s%s rewrites the table and rebuilds its indexes under an ACCESS EXCLUSIVE lock.", table, cmd.Name, strings.ToLower(target), using)
	return c.finding("DL004", sev, table, LockAccessExclusive, msg, &Fix{Manual: manual})
}

// setNotNull uses a NOT VALID check constraint so that SET NOT NULL can skip
// its scan (Postgres 12+).
func setNotNull(c *Context, at *pg_query.AlterTableStmt, cmd *pg_query.AlterTableCmd, table string, sev Severity) Finding {
	msg := fmt.Sprintf("SET NOT NULL on %s.%s scans the whole table for NULLs while holding an ACCESS EXCLUSIVE lock.", table, cmd.Name)
	if len(at.Cmds) > 1 {
		return c.finding("DL007", sev, table, LockAccessExclusive, msg, &Fix{Manual: splitManual})
	}
	q, col := sqlName(at.Relation), quoteIdent(cmd.Name)
	name := quoteIdent(constraintName(at.Relation.Relname, cmd.Name, "not_null"))
	fix := &Fix{Steps: []Step{
		{SQL: fmt.Sprintf("ALTER TABLE %s ADD CONSTRAINT %s CHECK (%s IS NOT NULL) NOT VALID", q, name, col)},
		{SQL: fmt.Sprintf("ALTER TABLE %s VALIDATE CONSTRAINT %s", q, name), Isolation: CommitBefore},
		{SQL: fmt.Sprintf("ALTER TABLE %s ALTER COLUMN %s SET NOT NULL", q, col)},
		{SQL: fmt.Sprintf("ALTER TABLE %s DROP CONSTRAINT %s", q, name)},
	}}
	return c.finding("DL007", sev, table, LockAccessExclusive, msg, fix)
}
