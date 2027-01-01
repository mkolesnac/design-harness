// Package rules holds the checks. Each checker looks at one parsed statement
// and returns findings, each with the safe rewrite when there is one.
//
// Rule IDs are stable: once released, an ID keeps its meaning. A rule that
// is retired keeps its ID reserved. See docs/releasing.md.
package rules

import (
	"fmt"
	"sort"
	"strings"

	pg_query "github.com/pganalyze/pg_query_go/v6"

	"github.com/driftlatch/driftlatch/internal/source"
	"github.com/driftlatch/driftlatch/internal/stats"
)

type Severity int

const (
	Warning Severity = iota + 1
	Error
)

func (s Severity) String() string {
	switch s {
	case Error:
		return "error"
	case Warning:
		return "warning"
	}
	return "none"
}

func (s Severity) MarshalText() ([]byte, error) { return []byte(s.String()), nil }

// Lock modes, named as in the Postgres docs ("Table-Level Locks").
const (
	LockAccessExclusive = "ACCESS EXCLUSIVE"
	LockShare           = "SHARE"
	LockShareRowExcl    = "SHARE ROW EXCLUSIVE"
)

// Isolation says what a fix step needs from the transaction around it.
type Isolation int

const (
	SameTransaction Isolation = iota
	// CommitBefore: everything before this step must have committed, so the
	// short ACCESS EXCLUSIVE lock from the previous step is released before a
	// long scan starts.
	CommitBefore
	// NoTransaction: the step cannot run inside a transaction block at all
	// (CREATE INDEX CONCURRENTLY and friends).
	NoTransaction
)

func (i Isolation) MarshalText() ([]byte, error) {
	return []byte([...]string{"same-transaction", "commit-before", "no-transaction"}[i]), nil
}

type Step struct {
	SQL       string    `json:"sql"`
	Isolation Isolation `json:"isolation"`
}

type Fix struct {
	Steps []Step `json:"steps,omitempty"`
	// Prepend puts the steps at the top of the file instead of in place of
	// the statement.
	Prepend bool `json:"prepend,omitempty"`
	// Manual is work Driftlatch cannot do for you, such as a backfill.
	Manual string `json:"manual,omitempty"`
}

type Finding struct {
	Rule       string   `json:"rule"`
	Severity   Severity `json:"severity"`
	File       string   `json:"file"`
	Line       int      `json:"line"`
	Table      string   `json:"table,omitempty"`
	Lock       string   `json:"lock,omitempty"`
	Message    string   `json:"message"`
	Suppressed string   `json:"suppressed,omitempty"`
	Fix        *Fix     `json:"fix,omitempty"`
}

// Meta describes a rule for `driftlatch explain` and the docs.
type Meta struct {
	ID      string
	Name    string
	Summary string
}

// Checker inspects one statement.
type Checker func(c *Context, n *pg_query.Node) []Finding

var (
	catalog  = map[string]Meta{}
	checkers []Checker
)

func describe(m Meta) { catalog[m.ID] = m }

func Checkers() []Checker { return checkers }

func Lookup(id string) (Meta, bool) {
	m, ok := catalog[strings.ToUpper(id)]
	return m, ok
}

func All() []Meta {
	out := make([]Meta, 0, len(catalog))
	for _, m := range catalog {
		out = append(out, m)
	}
	sort.Slice(out, func(i, j int) bool { return out[i].ID < out[j].ID })
	return out
}

// FileState carries what earlier statements in the same file established.
type FileState struct {
	LockTimeoutSet  bool
	LockTimeout     string
	TimeoutReported bool
}

type Context struct {
	File             *source.File
	Text             string // the statement as written, without the semicolon
	Line             int
	PostgresVersion  int
	InTransaction    bool
	StatementsInFile int
	Busy             *stats.BusySet
	// Created holds tables created earlier in this run. Nothing can be using
	// them yet, so locking them is harmless.
	Created map[string]bool
	State   *FileState
}

// severity returns how much a lock on the given tables matters. ok is false
// when every table was created earlier in the same run.
func (c *Context) severity(tables ...string) (sev Severity, ok bool) {
	for _, t := range tables {
		if c.Created[t] {
			continue
		}
		ok = true
		if c.Busy.Level(t) == stats.Quiet {
			sev = max(sev, Warning)
		} else {
			sev = Error
		}
	}
	return sev, ok
}

func (c *Context) finding(rule string, sev Severity, table, lock, msg string, fix *Fix) Finding {
	return Finding{Rule: rule, Severity: sev, File: c.File.Path, Line: c.Line, Table: table, Lock: lock, Message: msg, Fix: fix}
}

// QualifiedName is schema.table, with an unqualified name taken to be in
// public. Driftlatch does not follow search_path.
func QualifiedName(rv *pg_query.RangeVar) string {
	if rv == nil {
		return ""
	}
	schema := rv.Schemaname
	if schema == "" {
		schema = "public"
	}
	return schema + "." + rv.Relname
}

// sqlName is the relation as it should appear in generated SQL: quoted where
// needed, and qualified only if the original was.
func sqlName(rv *pg_query.RangeVar) string {
	if rv.Schemaname != "" {
		return quoteIdent(rv.Schemaname) + "." + quoteIdent(rv.Relname)
	}
	return quoteIdent(rv.Relname)
}

func quoteIdent(s string) string {
	plain := s != ""
	for i, r := range s {
		if !(r == '_' || (r >= 'a' && r <= 'z') || (i > 0 && r >= '0' && r <= '9')) {
			plain = false
			break
		}
	}
	if plain && !reserved[s] {
		return s
	}
	return `"` + strings.ReplaceAll(s, `"`, `""`) + `"`
}

// reserved is the subset of reserved words that turn up as column names.
var reserved = map[string]bool{
	"user": true, "order": true, "group": true, "table": true, "select": true,
	"limit": true, "offset": true, "default": true, "check": true, "primary": true,
	"references": true, "end": true, "from": true, "to": true, "column": true,
}

// constraintName builds a name the way Postgres would, truncated to the
// 63-byte identifier limit.
func constraintName(table, cols, suffix string) string {
	parts := []string{table}
	if cols != "" {
		parts = append(parts, cols)
	}
	name := strings.Join(append(parts, suffix), "_")
	if len(name) > 63 {
		name = name[:63-len(suffix)-1] + "_" + suffix
	}
	return name
}

func stringList(nodes []*pg_query.Node) []string {
	out := make([]string, 0, len(nodes))
	for _, n := range nodes {
		if s := n.GetString_(); s != nil {
			out = append(out, s.Sval)
		}
	}
	return out
}

func deparse(n *pg_query.Node) (string, error) {
	return pg_query.Deparse(&pg_query.ParseResult{Stmts: []*pg_query.RawStmt{{Stmt: n}}})
}

// alterWith returns a copy of the ALTER TABLE statement carrying only cmd.
func alterWith(at *pg_query.AlterTableStmt, cmd *pg_query.AlterTableCmd) *pg_query.Node {
	return &pg_query.Node{Node: &pg_query.Node_AlterTableStmt{AlterTableStmt: &pg_query.AlterTableStmt{
		Relation:  at.Relation,
		Objtype:   at.Objtype,
		MissingOk: at.MissingOk,
		Cmds:      []*pg_query.Node{{Node: &pg_query.Node_AlterTableCmd{AlterTableCmd: cmd}}},
	}}}
}

// splitManual is the fix for multi-command ALTER TABLE statements. Moving
// one command out can break the others (ADD COLUMN followed by a constraint
// on that column), so Driftlatch does not guess.
const splitManual = "This ALTER TABLE makes several changes. Split it into one ALTER TABLE per change and run driftlatch fix again."

func stepsOrManual(steps []Step, err error, what string) *Fix {
	if err != nil {
		return &Fix{Manual: fmt.Sprintf("Driftlatch could not write the %s (%v). Please open an issue with the statement.", what, err)}
	}
	return &Fix{Steps: steps}
}
