// Package cli implements the driftlatch commands. It uses the standard flag
// package; flags go after the command name and before any paths.
package cli

import (
	"fmt"
	"io"
	"strings"
	"time"

	"github.com/driftlatch/driftlatch/internal/license"
	"github.com/driftlatch/driftlatch/internal/rules"
)

// Exit codes. These are part of the public interface; CI scripts depend on
// them. Do not renumber.
const (
	ExitOK       = 0 // nothing at or above fail_on
	ExitFindings = 1 // findings at or above fail_on
	ExitUsage    = 2 // bad flags, bad config, unreadable files, network errors
	ExitParse    = 3 // a migration file did not parse
	ExitManual   = 4 // fix: some changes need moving by hand
)

const usage = `Usage: driftlatch <command> [flags] [paths...]

Commands:
  check     Report migrations that would lock a busy table
  fix       Print the safe version of a migration (--write to save it)
  explain   Describe a rule, e.g. driftlatch explain DL007
  rules     List every rule
  stats     Snapshot table sizes and write rates from a database
  comment   Post the check result on a GitHub pull request (Team)
  license   Show or install a Team license key
  version   Print the version

Run 'driftlatch <command> -h' for the flags of a command.
Docs: https://github.com/driftlatch/driftlatch/tree/main/docs
Help: https://github.com/driftlatch/driftlatch/discussions
`

const docsBase = "https://github.com/driftlatch/driftlatch/blob/main/docs/rules.md#"

func Run(args []string, stdout, stderr io.Writer, version string) int {
	if len(args) == 0 {
		fmt.Fprint(stderr, usage)
		return ExitUsage
	}
	cmd, rest := args[0], args[1:]
	switch cmd {
	case "check":
		return runCheck(rest, stdout, stderr, version)
	case "fix":
		return runFix(rest, stdout, stderr)
	case "explain":
		return runExplain(rest, stdout, stderr)
	case "rules":
		for _, m := range rules.All() {
			fmt.Fprintf(stdout, "%s  %-28s %s\n", m.ID, m.Name, m.Summary)
		}
		return ExitOK
	case "stats":
		return runStats(rest, stdout, stderr)
	case "comment":
		return runComment(rest, stdout, stderr)
	case "license":
		return runLicense(rest, stdout, stderr)
	case "version", "--version", "-v":
		fmt.Fprintf(stdout, "driftlatch %s\n", version)
		return ExitOK
	case "help", "-h", "--help":
		fmt.Fprint(stdout, usage)
		return ExitOK
	}
	fmt.Fprintf(stderr, "driftlatch: unknown command %q\n\n%s", cmd, usage)
	return ExitUsage
}

func runExplain(args []string, stdout, stderr io.Writer) int {
	if len(args) != 1 {
		fmt.Fprintln(stderr, "usage: driftlatch explain <rule>, e.g. driftlatch explain DL007")
		return ExitUsage
	}
	m, ok := rules.Lookup(args[0])
	if !ok {
		for _, r := range rules.All() {
			if r.Name == strings.ToLower(args[0]) {
				m, ok = r, true
			}
		}
	}
	if !ok {
		fmt.Fprintf(stderr, "driftlatch: no rule %q; 'driftlatch rules' lists them\n", args[0])
		return ExitUsage
	}
	fmt.Fprintf(stdout, "%s %s\n\n%s\n\nMore, with the lock it takes and the safe version:\n%s%s\n",
		m.ID, m.Name, m.Summary, docsBase, strings.ToLower(m.ID+"-"+m.Name))
	return ExitOK
}

func runLicense(args []string, stdout, stderr io.Writer) int {
	if len(args) == 2 && args[0] == "install" {
		path, err := license.Install(args[1])
		if err != nil {
			fmt.Fprintf(stderr, "driftlatch: %v\n", err)
			return ExitUsage
		}
		fmt.Fprintf(stdout, "License key saved to %s\n", path)
		return ExitOK
	}
	if len(args) != 0 {
		fmt.Fprintln(stderr, "usage: driftlatch license [install <key>]")
		return ExitUsage
	}
	raw, from, err := license.Find()
	if err != nil {
		fmt.Fprintf(stderr, "driftlatch: %v\n", err)
		return ExitUsage
	}
	k, err := license.Parse(raw)
	if err != nil {
		fmt.Fprintf(stderr, "driftlatch: %v (from %s)\n", err, from)
		return ExitUsage
	}
	ok, msg := k.Status(time.Now())
	fmt.Fprintf(stdout, "Organisation: %s\nPlan:         %s\nRepositories: up to %d\nExpires:      %s\nFrom:         %s\n",
		k.Org, k.Plan, k.Repos, k.Expires, from)
	if msg != "" {
		fmt.Fprintln(stdout, msg)
	}
	if !ok {
		return ExitUsage
	}
	return ExitOK
}
