// Package fix turns findings into a rewritten migration file.
//
// It never creates, renames or renumbers migration files. When a fix needs a
// statement to run outside a transaction, or after a commit, and the file's
// runner cannot do that, it marks the spot with a comment and reports the
// file as incomplete so the developer can move the statement by hand.
package fix

import (
	"fmt"
	"regexp"
	"strings"

	"github.com/driftlatch/driftlatch/internal/analyze"
	"github.com/driftlatch/driftlatch/internal/rules"
	"github.com/driftlatch/driftlatch/internal/source"
)

type Result struct {
	Path     string
	Original string
	Fixed    string
	// Extra holds other files to write, such as a Flyway .conf.
	Extra map[string]string
	// Notes are instructions for the developer, one per finding that needs
	// manual work.
	Notes []string
	// Complete is false when a marker comment was left in the file.
	Complete bool
	Changed  bool
}

const (
	markNoTx   = "-- driftlatch: the next statement cannot run inside a transaction. Move it into a migration file of its own."
	markCommit = "-- driftlatch: the next statement must start after everything above has committed. Move it, and the statements after it, into a new migration file."
)

var dbmateUpLine = regexp.MustCompile(`(?m)^(--\s*migrate:up)(.*)$`)

// File rewrites one analysed file. Suppressed findings are left alone.
func File(fr *analyze.FileResult) *Result {
	f := fr.File
	res := &Result{Path: f.Path, Original: f.Raw, Fixed: f.Raw, Extra: map[string]string{}, Complete: true}
	if fr.ParseError != nil {
		res.Complete = false
		res.Notes = append(res.Notes, "not parsed: "+fr.ParseError.Message)
		return res
	}

	var prepend []rules.Step
	replace := map[*analyze.Statement][]rules.Step{}
	for _, st := range fr.Statements {
		for _, fd := range st.Findings {
			if fd.Suppressed != "" || fd.Fix == nil {
				continue
			}
			if fd.Fix.Manual != "" {
				res.Notes = append(res.Notes, fmt.Sprintf("%s:%d %s: %s", f.Path, fd.Line, fd.Rule, fd.Fix.Manual))
				if len(fd.Fix.Steps) == 0 {
					res.Complete = false
				}
			}
			switch {
			case len(fd.Fix.Steps) == 0:
			case fd.Fix.Prepend:
				if len(prepend) == 0 {
					prepend = fd.Fix.Steps
				}
			case replace[st] == nil:
				replace[st] = fd.Fix.Steps
			default:
				res.Complete = false
				res.Notes = append(res.Notes, fmt.Sprintf("%s:%d %s: another rule already rewrote this statement. Run driftlatch fix again after applying this one.", f.Path, fd.Line, fd.Rule))
			}
		}
	}
	if len(prepend) == 0 && len(replace) == 0 {
		return res
	}

	// Work out the final list of statements and what they need.
	final := append([]rules.Step(nil), prepend...)
	for _, st := range fr.Statements {
		if steps, ok := replace[st]; ok {
			final = append(final, steps...)
		} else {
			final = append(final, rules.Step{SQL: f.SQL[st.CodeStart:st.End]})
		}
	}
	needNoTx, needCommit := false, false
	for i, s := range final {
		switch {
		case s.Isolation == rules.NoTransaction:
			needNoTx = true
		case s.Isolation == rules.CommitBefore && i > 0:
			needCommit = true
		}
	}

	mode := fr.Tx
	satisfied := func(m source.TxMode) bool {
		switch m {
		case source.TxNone:
			return true
		case source.TxImplicit:
			return len(final) == 1 || (!needNoTx && !needCommit)
		default:
			return !needNoTx && !needCommit
		}
	}
	dbmateNoTx := false
	if !satisfied(mode) {
		switch f.Format {
		case source.Flyway:
			res.Extra[f.Path+".conf"] = "executeInTransaction=false\n"
			res.Notes = append(res.Notes, fmt.Sprintf("%s: wrote %s.conf so Flyway runs this script outside a transaction.", f.Path, f.Path))
			mode = source.TxNone
		case source.Dbmate:
			if len(final) == 1 {
				dbmateNoTx = true
				mode = source.TxImplicit
			}
		}
	}
	marks := !satisfied(mode)
	if marks {
		res.Complete = false
	}

	// Rebuild the SQL: prepended steps first, then each statement either
	// kept byte for byte or replaced by its steps.
	var b strings.Builder
	write := func(s rules.Step, first bool) {
		if marks {
			switch {
			case s.Isolation == rules.NoTransaction:
				b.WriteString(markNoTx + "\n")
			case s.Isolation == rules.CommitBefore && !first:
				b.WriteString(markCommit + "\n")
			}
		}
		b.WriteString(strings.TrimSuffix(s.SQL, ";") + ";")
	}
	for i, s := range prepend {
		write(s, i == 0)
		b.WriteString("\n")
	}
	cursor := 0
	first := len(prepend) == 0
	for _, st := range fr.Statements {
		steps, ok := replace[st]
		if !ok {
			continue
		}
		b.WriteString(f.SQL[cursor:st.CodeStart])
		for i, s := range steps {
			if i > 0 {
				b.WriteString("\n")
			}
			write(s, first && i == 0)
		}
		first = false
		cursor = st.End
	}
	b.WriteString(f.SQL[cursor:])

	raw := f.Raw[:f.Start] + b.String() + f.Raw[f.Start+len(f.SQL):]
	if dbmateNoTx {
		raw = dbmateUpLine.ReplaceAllStringFunc(raw, func(line string) string {
			if strings.Contains(line, "transaction:false") {
				return line
			}
			return line + " transaction:false"
		})
		res.Notes = append(res.Notes, f.Path+": added transaction:false to the migrate:up line.")
	}
	res.Fixed = raw
	res.Changed = res.Fixed != res.Original || len(res.Extra) > 0
	return res
}
