// Package analyze parses migration files and runs every rule over every
// statement, in deploy order, carrying state between statements and files.
package analyze

import (
	"errors"
	"regexp"
	"strings"

	pg_query "github.com/pganalyze/pg_query_go/v6"
	"github.com/pganalyze/pg_query_go/v6/parser"

	"github.com/driftlatch/driftlatch/internal/rules"
	"github.com/driftlatch/driftlatch/internal/source"
	"github.com/driftlatch/driftlatch/internal/stats"
)

type Options struct {
	PostgresVersion   int
	Busy              *stats.BusySet
	RuleSettings      map[string]string // rule ID -> off | warning | on
	AssumeLockTimeout bool
	LockTimeout       string
}

type ParseError struct {
	File    string `json:"file"`
	Line    int    `json:"line,omitempty"`
	Message string `json:"message"`
}

type Statement struct {
	Node *pg_query.Node
	// CodeStart..End is the statement in File.SQL, from its first non-comment
	// character up to and including its semicolon.
	CodeStart, End int
	Line           int
	Findings       []rules.Finding
}

type FileResult struct {
	File       *source.File
	Tx         source.TxMode // after format-specific adjustments
	Statements []*Statement
	ParseError *ParseError
}

type Result struct {
	Files []*FileResult
}

// Findings returns every finding in deploy order.
func (r *Result) Findings() []rules.Finding {
	var out []rules.Finding
	for _, f := range r.Files {
		for _, s := range f.Statements {
			out = append(out, s.Findings...)
		}
	}
	return out
}

func (r *Result) ParseErrors() []ParseError {
	var out []ParseError
	for _, f := range r.Files {
		if f.ParseError != nil {
			out = append(out, *f.ParseError)
		}
	}
	return out
}

func Run(files []*source.File, opt Options) *Result {
	if opt.LockTimeout == "" {
		opt.LockTimeout = "3s"
	}
	res := &Result{}
	created := map[string]bool{}
	for _, f := range files {
		res.Files = append(res.Files, analyzeFile(f, opt, created))
	}
	return res
}

var syntaxRe = regexp.MustCompile(`^syntax error`)

func analyzeFile(f *source.File, opt Options, created map[string]bool) *FileResult {
	fr := &FileResult{File: f, Tx: f.Tx}
	tree, err := pg_query.Parse(f.SQL)
	if err != nil {
		pe := &ParseError{File: f.Path, Message: err.Error()}
		var perr *parser.Error
		if errors.As(err, &perr) && perr.Cursorpos > 0 && perr.Cursorpos <= len(f.SQL) {
			pe.Line = f.LineOffset + strings.Count(f.SQL[:perr.Cursorpos-1], "\n") + 1
		}
		if syntaxRe.MatchString(pe.Message) {
			pe.Message += " (Driftlatch parses the Postgres 17 grammar; newer syntax is not supported yet)"
		}
		fr.ParseError = pe
		return fr
	}

	for _, raw := range tree.Stmts {
		fr.Statements = append(fr.Statements, locate(f, raw))
	}
	fr.Tx = effectiveTx(f, fr.Statements)

	state := &rules.FileState{LockTimeoutSet: opt.AssumeLockTimeout, LockTimeout: opt.LockTimeout}
	explicitTx := false
	for _, st := range fr.Statements {
		inTx := explicitTx || fr.Tx == source.TxWrapped || (fr.Tx == source.TxImplicit && len(fr.Statements) > 1)
		ctx := &rules.Context{
			File:             f,
			Text:             strings.TrimSuffix(f.SQL[st.CodeStart:st.End], ";"),
			Line:             st.Line,
			PostgresVersion:  opt.PostgresVersion,
			InTransaction:    inTx,
			StatementsInFile: len(fr.Statements),
			Busy:             opt.Busy,
			Created:          created,
			State:            state,
		}
		ignores := ignoreComments(f.SQL[leadStart(f, fr.Statements, st):st.CodeStart])
		for _, check := range rules.Checkers() {
			for _, fd := range check(ctx, st.Node) {
				switch opt.RuleSettings[fd.Rule] {
				case "off":
					continue
				case "warning":
					fd.Severity = min(fd.Severity, rules.Warning)
				}
				if reason, ok := ignores[fd.Rule]; ok {
					fd.Suppressed = reason
				}
				st.Findings = append(st.Findings, fd)
			}
		}

		switch n := st.Node.Node.(type) {
		case *pg_query.Node_TransactionStmt:
			switch n.TransactionStmt.Kind {
			case pg_query.TransactionStmtKind_TRANS_STMT_BEGIN, pg_query.TransactionStmtKind_TRANS_STMT_START:
				explicitTx = true
			case pg_query.TransactionStmtKind_TRANS_STMT_COMMIT, pg_query.TransactionStmtKind_TRANS_STMT_ROLLBACK:
				explicitTx = false
			}
		case *pg_query.Node_VariableSetStmt:
			if n.VariableSetStmt.Name == "lock_timeout" {
				state.LockTimeoutSet = true
			}
		case *pg_query.Node_CreateStmt:
			created[rules.QualifiedName(n.CreateStmt.Relation)] = true
		case *pg_query.Node_CreateTableAsStmt:
			created[rules.QualifiedName(n.CreateTableAsStmt.GetInto().GetRel())] = true
		}
	}
	return fr
}

// effectiveTx accounts for runners that look at the statements. Flyway runs a
// Postgres script outside a transaction when every statement in it must run
// that way, and refuses scripts that mix the two.
func effectiveTx(f *source.File, stmts []*Statement) source.TxMode {
	if f.Format != source.Flyway || f.Tx != source.TxWrapped || len(stmts) == 0 {
		return f.Tx
	}
	for _, st := range stmts {
		if !rules.NeedsNoTransaction(st.Node) {
			return f.Tx
		}
	}
	return source.TxNone
}

// locate finds where a statement's code starts, skipping the whitespace and
// comments that libpg_query includes at the front of stmt_location.
func locate(f *source.File, raw *pg_query.RawStmt) *Statement {
	start := int(raw.StmtLocation)
	end := len(f.SQL)
	if raw.StmtLen > 0 {
		end = start + int(raw.StmtLen)
	}
	if end < len(f.SQL) && f.SQL[end] == ';' {
		end++
	}
	code := start
scan:
	for code < end {
		rest := f.SQL[code:end]
		trimmed := strings.TrimLeft(rest, " \t\r\n")
		code += len(rest) - len(trimmed)
		switch {
		case strings.HasPrefix(trimmed, "--"):
			nl := strings.IndexByte(trimmed, '\n')
			if nl < 0 {
				code = end
			} else {
				code += nl + 1
			}
		case strings.HasPrefix(trimmed, "/*"):
			cl := strings.Index(trimmed, "*/")
			if cl < 0 {
				code = end
			} else {
				code += cl + 2
			}
		default:
			break scan
		}
	}
	return &Statement{
		Node:      raw.Stmt,
		CodeStart: code,
		End:       end,
		Line:      f.LineOffset + strings.Count(f.SQL[:code], "\n") + 1,
	}
}

// leadStart is where the comments in front of st begin: the end of the
// previous statement, or the start of the file.
func leadStart(f *source.File, all []*Statement, st *Statement) int {
	prev := 0
	for _, s := range all {
		if s == st {
			break
		}
		prev = s.End
	}
	return prev
}

var ignoreRe = regexp.MustCompile(`(?m)^\s*--\s*driftlatch:ignore\s+([A-Za-z0-9, ]+?)\s+reason:\s*(\S.*)$`)

// ignoreComments reads "-- driftlatch:ignore DL001, DL009 reason: ..." lines.
// A comment without a reason is not honoured: the reason is what the next
// person reads when they wonder why the check let this through.
func ignoreComments(lead string) map[string]string {
	out := map[string]string{}
	for _, m := range ignoreRe.FindAllStringSubmatch(lead, -1) {
		for _, id := range strings.FieldsFunc(m[1], func(r rune) bool { return r == ',' || r == ' ' }) {
			out[strings.ToUpper(id)] = strings.TrimSpace(m[2])
		}
	}
	return out
}
