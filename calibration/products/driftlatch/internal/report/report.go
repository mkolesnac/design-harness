// Package report prints check results. Output is plain text with no colour
// or terminal control codes, so it reads the same in a terminal, a CI log
// and a file.
package report

import (
	"encoding/json"
	"fmt"
	"io"
	"strings"

	"github.com/driftlatch/driftlatch/internal/analyze"
	"github.com/driftlatch/driftlatch/internal/rules"
)

type Summary struct {
	Files      int `json:"files"`
	Statements int `json:"statements"`
	Errors     int `json:"errors"`
	Warnings   int `json:"warnings"`
	Ignored    int `json:"ignored"`
}

func Summarize(res *analyze.Result) Summary {
	s := Summary{Files: len(res.Files)}
	for _, f := range res.Files {
		s.Statements += len(f.Statements)
	}
	for _, fd := range res.Findings() {
		switch {
		case fd.Suppressed != "":
			s.Ignored++
		case fd.Severity == rules.Error:
			s.Errors++
		default:
			s.Warnings++
		}
	}
	return s
}

// Write prints res in the given format: text, json or github.
func Write(w io.Writer, format, version string, res *analyze.Result, notes []string) error {
	switch format {
	case "json":
		return writeJSON(w, version, res, notes)
	case "github":
		return writeGitHub(w, res, notes)
	case "text", "":
		return writeText(w, res, notes)
	}
	return fmt.Errorf("unknown format %q: use text, json or github", format)
}

func writeText(w io.Writer, res *analyze.Result, notes []string) error {
	for _, pe := range res.ParseErrors() {
		fmt.Fprintf(w, "%s:%d  parse error\n  %s\n\n", pe.File, pe.Line, pe.Message)
	}
	var fixFiles []string
	seen := map[string]bool{}
	for _, fd := range res.Findings() {
		if fd.Suppressed != "" {
			continue
		}
		where := fd.Table
		if where == "" {
			where = "-"
		}
		fmt.Fprintf(w, "%s:%d  %s  %s  %s\n", fd.File, fd.Line, fd.Rule, fd.Severity, where)
		fmt.Fprintf(w, "  %s\n", fd.Message)
		if fd.Fix != nil && len(fd.Fix.Steps) > 0 {
			if !seen[fd.File] {
				seen[fd.File] = true
				fixFiles = append(fixFiles, fd.File)
			}
		} else if fd.Fix != nil && fd.Fix.Manual != "" {
			fmt.Fprintf(w, "  no automatic fix: %s\n", indent(fd.Fix.Manual))
		}
		fmt.Fprintln(w)
	}
	for _, file := range fixFiles {
		fmt.Fprintf(w, "fix: driftlatch fix %s\n", file)
	}
	if len(fixFiles) > 0 {
		fmt.Fprintln(w)
	}
	for _, n := range notes {
		fmt.Fprintf(w, "note: %s\n", n)
	}

	s := Summarize(res)
	line := fmt.Sprintf("%d %s, %d %s in %d %s (%d statements).",
		s.Errors, plural(s.Errors, "error", "errors"),
		s.Warnings, plural(s.Warnings, "warning", "warnings"),
		s.Files, plural(s.Files, "file", "files"), s.Statements)
	if s.Ignored > 0 {
		line += fmt.Sprintf(" %d ignored by driftlatch:ignore comments.", s.Ignored)
	}
	_, err := fmt.Fprintln(w, line)
	return err
}

func writeJSON(w io.Writer, version string, res *analyze.Result, notes []string) error {
	findings := res.Findings()
	if findings == nil {
		findings = []rules.Finding{}
	}
	enc := json.NewEncoder(w)
	enc.SetIndent("", "  ")
	return enc.Encode(struct {
		Version     string               `json:"driftlatch_version"`
		Summary     Summary              `json:"summary"`
		Findings    []rules.Finding      `json:"findings"`
		ParseErrors []analyze.ParseError `json:"parse_errors"`
		Notes       []string             `json:"notes,omitempty"`
	}{version, Summarize(res), findings, res.ParseErrors(), notes})
}

// writeGitHub prints workflow commands, which GitHub Actions turns into
// annotations on the pull request diff. It ends with the text summary so the
// job log is still readable.
func writeGitHub(w io.Writer, res *analyze.Result, notes []string) error {
	for _, pe := range res.ParseErrors() {
		fmt.Fprintf(w, "::error file=%s,line=%d,title=%s::%s\n", escProp(pe.File), max(pe.Line, 1), "parse error", escData(pe.Message))
	}
	for _, fd := range res.Findings() {
		if fd.Suppressed != "" {
			continue
		}
		level := "warning"
		if fd.Severity == rules.Error {
			level = "error"
		}
		msg := fd.Message
		if fd.Fix != nil && len(fd.Fix.Steps) > 0 {
			msg += "\nRun: driftlatch fix " + fd.File
		}
		fmt.Fprintf(w, "::%s file=%s,line=%d,title=%s::%s\n", level, escProp(fd.File), fd.Line, escProp(fd.Rule), escData(msg))
	}
	for _, n := range notes {
		fmt.Fprintf(w, "::notice::%s\n", escData(n))
	}
	return writeText(w, res, nil)
}

// GitHub's escaping rules for workflow commands.
func escData(s string) string {
	return strings.NewReplacer("%", "%25", "\r", "%0D", "\n", "%0A").Replace(s)
}

func escProp(s string) string {
	return strings.NewReplacer("%", "%25", "\r", "%0D", "\n", "%0A", ":", "%3A", ",", "%2C").Replace(s)
}

func indent(s string) string { return strings.ReplaceAll(s, "\n", "\n  ") }

func plural(n int, one, many string) string {
	if n == 1 {
		return one
	}
	return many
}
