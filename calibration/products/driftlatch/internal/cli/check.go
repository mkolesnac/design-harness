package cli

import (
	"context"
	"encoding/json"
	"errors"
	"flag"
	"fmt"
	"io"
	"io/fs"
	"os"
	"os/exec"
	"os/signal"
	"path/filepath"
	"strings"
	"time"

	"github.com/driftlatch/driftlatch/internal/analyze"
	"github.com/driftlatch/driftlatch/internal/comment"
	"github.com/driftlatch/driftlatch/internal/config"
	"github.com/driftlatch/driftlatch/internal/fix"
	"github.com/driftlatch/driftlatch/internal/license"
	"github.com/driftlatch/driftlatch/internal/report"
	"github.com/driftlatch/driftlatch/internal/rules"
	"github.com/driftlatch/driftlatch/internal/source"
	"github.com/driftlatch/driftlatch/internal/stats"
)

// common holds the flags check, fix and comment share.
type common struct {
	config *string
	since  *string
	pg     *int
}

func commonFlags(fs *flag.FlagSet) *common {
	return &common{
		config: fs.String("config", "", "config file (default driftlatch.toml, if present)"),
		since:  fs.String("since", "", "only check migration files added or changed since this git ref"),
		pg:     fs.Int("pg", 0, "target Postgres major version, overriding postgres_version"),
	}
}

// load reads config, migrations and stats, and runs the analysis.
func (c *common) load(paths []string, stderr io.Writer) (*config.Config, *analyze.Result, []string, error) {
	cfg, err := config.Load(*c.config)
	if err != nil {
		return nil, nil, nil, err
	}
	if *c.pg != 0 {
		cfg.PostgresVersion = *c.pg
	}
	if cfg.PostgresVersion < config.MinPostgres || cfg.PostgresVersion > config.MaxPostgres {
		return nil, nil, nil, fmt.Errorf("--pg %d: supported versions are %d to %d", cfg.PostgresVersion, config.MinPostgres, config.MaxPostgres)
	}
	for id := range cfg.Rules {
		if _, ok := rules.Lookup(id); !ok {
			return nil, nil, nil, fmt.Errorf("config: rules.%s: no such rule ('driftlatch rules' lists them)", id)
		}
	}

	files, err := source.Collect(source.Options{
		Dir:              cfg.Migrations,
		Paths:            paths,
		Format:           source.Format(cfg.Format),
		Baseline:         cfg.Baseline,
		PlainTransaction: *cfg.PlainTransaction,
		Since:            *c.since,
	})
	if err != nil {
		return nil, nil, nil, err
	}

	var notes []string
	var snap *stats.Snapshot
	if cfg.Stats != "" {
		snap, err = stats.Load(cfg.Stats)
		switch {
		case errors.Is(err, fs.ErrNotExist):
			snap = nil
			if len(cfg.Busy.Tables) == 0 {
				notes = append(notes, "no stats snapshot and no busy.tables, so every existing table is treated as busy. See docs/configuration.md#busy-tables.")
			}
		case err != nil:
			return nil, nil, nil, err
		}
	}
	size, _ := cfg.Busy.Bytes()
	busy := stats.NewBusySet(stats.Thresholds{
		Rows:            cfg.Busy.Rows,
		Bytes:           size,
		WritesPerMinute: cfg.Busy.WritesPerMinute,
		Hot:             qualify(cfg.Busy.Tables),
		Ignore:          qualify(cfg.Busy.Ignore),
	}, snap)
	if age, stale := busy.Stale(time.Now()); stale {
		notes = append(notes, fmt.Sprintf("the stats snapshot in %s is %d days old; refresh it with 'driftlatch stats'.", cfg.Stats, int(age.Hours()/24)))
	}

	res := analyze.Run(files, analyze.Options{
		PostgresVersion:   cfg.PostgresVersion,
		Busy:              busy,
		RuleSettings:      cfg.Rules,
		AssumeLockTimeout: cfg.AssumeLockTimeout,
		LockTimeout:       cfg.LockTimeout,
	})
	return cfg, res, notes, nil
}

// qualify puts unqualified table names in public, as the rules do.
func qualify(names []string) []string {
	out := make([]string, len(names))
	for i, n := range names {
		if !strings.Contains(n, ".") {
			n = "public." + n
		}
		out[i] = n
	}
	return out
}

func runCheck(args []string, stdout, stderr io.Writer, version string) int {
	fs := flag.NewFlagSet("check", flag.ContinueOnError)
	fs.SetOutput(stderr)
	c := commonFlags(fs)
	format := fs.String("format", "text", "output: text, json or github")
	failOn := fs.String("fail-on", "", "lowest severity that fails the check: error, warning or never (overrides fail_on)")
	if err := fs.Parse(args); err != nil {
		return ExitUsage
	}
	cfg, res, notes, err := c.load(fs.Args(), stderr)
	if err != nil {
		fmt.Fprintf(stderr, "driftlatch: %v\n", err)
		return ExitUsage
	}
	if err := report.Write(stdout, *format, version, res, notes); err != nil {
		fmt.Fprintf(stderr, "driftlatch: %v\n", err)
		return ExitUsage
	}
	if len(res.ParseErrors()) > 0 {
		return ExitParse
	}
	level := cfg.FailOn
	if *failOn != "" {
		level = *failOn
	}
	return exitFor(report.Summarize(res), level)
}

func exitFor(s report.Summary, failOn string) int {
	switch {
	case failOn == "never":
		return ExitOK
	case s.Errors > 0:
		return ExitFindings
	case failOn == "warning" && s.Warnings > 0:
		return ExitFindings
	}
	return ExitOK
}

func runFix(args []string, stdout, stderr io.Writer) int {
	fs := flag.NewFlagSet("fix", flag.ContinueOnError)
	fs.SetOutput(stderr)
	c := commonFlags(fs)
	write := fs.Bool("write", false, "overwrite the files instead of printing them")
	diff := fs.Bool("diff", false, "print a diff instead of the whole file (needs git)")
	if err := fs.Parse(args); err != nil {
		return ExitUsage
	}
	_, res, _, err := c.load(fs.Args(), stderr)
	if err != nil {
		fmt.Fprintf(stderr, "driftlatch: %v\n", err)
		return ExitUsage
	}

	var changed []*fix.Result
	code := ExitOK
	for _, fr := range res.Files {
		r := fix.File(fr)
		if fr.ParseError != nil {
			fmt.Fprintf(stderr, "%s: not parsed, not fixed: %s\n", fr.File.Path, fr.ParseError.Message)
			code = ExitParse
			continue
		}
		if !r.Complete && code == ExitOK {
			code = ExitManual
		}
		for _, n := range r.Notes {
			fmt.Fprintf(stderr, "note: %s\n", n)
		}
		if r.Changed {
			changed = append(changed, r)
		}
	}
	if len(changed) > 1 && !*write && !*diff {
		fmt.Fprintf(stderr, "driftlatch: %d files would change; use --write or --diff, or name one file\n", len(changed))
		return ExitUsage
	}

	for _, r := range changed {
		switch {
		case *write:
			if err := os.WriteFile(r.Path, []byte(r.Fixed), 0o644); err != nil {
				fmt.Fprintf(stderr, "driftlatch: %v\n", err)
				return ExitUsage
			}
			for path, content := range r.Extra {
				if err := os.WriteFile(path, []byte(content), 0o644); err != nil {
					fmt.Fprintf(stderr, "driftlatch: %v\n", err)
					return ExitUsage
				}
			}
			fmt.Fprintf(stderr, "wrote %s\n", r.Path)
		case *diff:
			if err := gitDiff(stdout, r); err != nil {
				fmt.Fprintf(stderr, "driftlatch: %v\n", err)
				return ExitUsage
			}
		default:
			fmt.Fprint(stdout, r.Fixed)
			for path, content := range r.Extra {
				fmt.Fprintf(stderr, "also needed: %s containing:\n%s", path, content)
			}
		}
	}
	return code
}

// gitDiff shells out to git rather than carrying a diff implementation.
func gitDiff(w io.Writer, r *fix.Result) error {
	tmp, err := os.CreateTemp("", "driftlatch-*"+filepath.Ext(r.Path))
	if err != nil {
		return err
	}
	defer os.Remove(tmp.Name())
	if _, err := tmp.WriteString(r.Fixed); err != nil {
		return err
	}
	tmp.Close()
	cmd := exec.Command("git", "diff", "--no-index", "--no-color", "--", r.Path, tmp.Name())
	out, err := cmd.Output()
	// git diff --no-index exits 1 when the files differ.
	var exit *exec.ExitError
	if err != nil && !(errors.As(err, &exit) && exit.ExitCode() == 1) {
		return fmt.Errorf("git diff: %w", err)
	}
	_, err = w.Write([]byte(strings.ReplaceAll(string(out), tmp.Name(), r.Path+" (fixed)")))
	return err
}

func runStats(args []string, stdout, stderr io.Writer) int {
	fs := flag.NewFlagSet("stats", flag.ContinueOnError)
	fs.SetOutput(stderr)
	dsn := fs.String("dsn", os.Getenv("DRIFTLATCH_DSN"), "connection string (default $DRIFTLATCH_DSN); use a read replica or a read-only role")
	sample := fs.Duration("sample", 60*time.Second, "time between the two samples of write counters; 0 skips write rates")
	out := fs.String("o", "", "write the snapshot to this file instead of stdout, e.g. .driftlatch/stats.json")
	if err := fs.Parse(args); err != nil {
		return ExitUsage
	}
	if *dsn == "" {
		fmt.Fprintln(stderr, "driftlatch: stats needs --dsn or DRIFTLATCH_DSN")
		return ExitUsage
	}
	ctx, stop := signal.NotifyContext(context.Background(), os.Interrupt)
	defer stop()
	if *sample > 0 {
		fmt.Fprintf(stderr, "sampling write counters for %s...\n", *sample)
	}
	snap, err := stats.Take(ctx, *dsn, *sample)
	if err != nil {
		fmt.Fprintf(stderr, "driftlatch: stats: %v\n", err)
		return ExitUsage
	}
	b, _ := json.MarshalIndent(snap, "", "  ")
	b = append(b, '\n')
	if *out == "" {
		stdout.Write(b)
		return ExitOK
	}
	if err := os.MkdirAll(filepath.Dir(*out), 0o755); err != nil {
		fmt.Fprintf(stderr, "driftlatch: %v\n", err)
		return ExitUsage
	}
	if err := os.WriteFile(*out, b, 0o644); err != nil {
		fmt.Fprintf(stderr, "driftlatch: %v\n", err)
		return ExitUsage
	}
	fmt.Fprintf(stderr, "wrote %s (%d tables)\n", *out, len(snap.Tables))
	return ExitOK
}

func runComment(args []string, stdout, stderr io.Writer) int {
	fs := flag.NewFlagSet("comment", flag.ContinueOnError)
	fs.SetOutput(stderr)
	c := commonFlags(fs)
	pr := fs.Int("pr", 0, "pull request number (default: from the GitHub Actions event)")
	dryRun := fs.Bool("dry-run", false, "print the comment instead of posting it")
	if err := fs.Parse(args); err != nil {
		return ExitUsage
	}

	raw, _, err := license.Find()
	if err != nil {
		fmt.Fprintf(stderr, "driftlatch: comment is a Team feature: %v\nSee docs/plans-and-support.md.\n", err)
		return ExitUsage
	}
	key, err := license.Parse(raw)
	if err != nil {
		fmt.Fprintf(stderr, "driftlatch: %v\n", err)
		return ExitUsage
	}
	ok, msg := key.Status(time.Now())
	if msg != "" {
		fmt.Fprintf(stderr, "note: %s\n", msg)
	}
	if !ok {
		return ExitUsage
	}

	cfg, res, _, err := c.load(fs.Args(), stderr)
	if err != nil {
		fmt.Fprintf(stderr, "driftlatch: %v\n", err)
		return ExitUsage
	}
	body := comment.Body(res)
	if *dryRun {
		fmt.Fprint(stdout, body)
	} else {
		gh, err := comment.FromEnv(*pr)
		if err != nil {
			fmt.Fprintf(stderr, "driftlatch: %v\n", err)
			return ExitUsage
		}
		ctx, cancel := context.WithTimeout(context.Background(), time.Minute)
		defer cancel()
		if err := gh.Upsert(ctx, body); err != nil {
			fmt.Fprintf(stderr, "driftlatch: %v\n", err)
			return ExitUsage
		}
	}
	if len(res.ParseErrors()) > 0 {
		return ExitParse
	}
	return exitFor(report.Summarize(res), cfg.FailOn)
}
