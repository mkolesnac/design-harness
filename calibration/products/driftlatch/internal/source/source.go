// Package source finds migration files, works out which tool they belong to,
// and extracts the SQL that will actually be deployed.
package source

import (
	"bufio"
	"bytes"
	"fmt"
	"io/fs"
	"os"
	"os/exec"
	"path/filepath"
	"regexp"
	"sort"
	"strconv"
	"strings"
)

type Format string

const (
	Plain         Format = "plain"
	GolangMigrate Format = "golang-migrate"
	Flyway        Format = "flyway"
	Dbmate        Format = "dbmate"
)

// TxMode describes how the migration runner sends a file to Postgres. It
// decides whether statements like CREATE INDEX CONCURRENTLY can run at all.
type TxMode int

const (
	// TxWrapped: the runner wraps the whole file in one transaction.
	TxWrapped TxMode = iota
	// TxImplicit: the file is sent as one query string. A single statement
	// runs on its own; several share one implicit transaction.
	TxImplicit
	// TxNone: statements are sent one at a time and autocommit.
	TxNone
)

// MaxFileBytes is the largest migration file Driftlatch will read.
const MaxFileBytes = 8 << 20

type File struct {
	Path    string
	Version string
	Format  Format
	Tx      TxMode

	// SQL is the part of the file that gets deployed. For dbmate it is the
	// migrate:up section; for everything else it is the whole file.
	SQL string
	// Start is the byte offset of SQL in Raw; LineOffset the number of lines
	// before it. Both are zero except for dbmate.
	Start      int
	LineOffset int
	Raw        string
}

type Options struct {
	Dir              string
	Paths            []string
	Format           Format // empty means detect
	Baseline         string
	PlainTransaction bool
	Since            string // git ref; empty means every file
}

var (
	flywayName = regexp.MustCompile(`^(?:V(\d+(?:[._]\d+)*)|R)__.+\.sql$`)
	leadingNum = regexp.MustCompile(`^(\d+)`)
	dbmateUpRe = regexp.MustCompile(`(?m)^--\s*migrate:up(.*)$`)
	dbmateDown = regexp.MustCompile(`(?m)^--\s*migrate:down`)
	flywayNoTx = regexp.MustCompile(`(?m)^\s*executeInTransaction\s*=\s*false\s*$`)
)

// Collect returns the migration files to check, oldest first.
func Collect(opt Options) ([]*File, error) {
	roots := opt.Paths
	if len(roots) == 0 {
		roots = []string{opt.Dir}
	}
	var paths []string
	for _, root := range roots {
		err := filepath.WalkDir(root, func(p string, d fs.DirEntry, err error) error {
			if err != nil {
				return err
			}
			if !d.IsDir() && strings.HasSuffix(p, ".sql") {
				paths = append(paths, filepath.Clean(p))
			}
			return nil
		})
		if err != nil {
			return nil, err
		}
	}

	format := opt.Format
	if format == "" {
		format = detect(paths)
	}

	var changed map[string]bool
	if opt.Since != "" {
		var err error
		if changed, err = changedSince(opt.Since); err != nil {
			return nil, err
		}
	}

	var files []*File
	for _, p := range paths {
		base := filepath.Base(p)
		version, ok := versionOf(format, base)
		if !ok {
			continue
		}
		if opt.Baseline != "" && version != "" && compareVersions(version, opt.Baseline) <= 0 {
			continue
		}
		if changed != nil {
			abs, _ := filepath.Abs(p)
			if !changed[abs] {
				continue
			}
		}
		f, err := read(p, format, version, opt.PlainTransaction)
		if err != nil {
			return nil, err
		}
		if f != nil {
			files = append(files, f)
		}
	}
	sort.SliceStable(files, func(i, j int) bool {
		return compareVersions(files[i].Version, files[j].Version) < 0
	})
	return files, nil
}

func detect(paths []string) Format {
	for _, p := range paths {
		base := filepath.Base(p)
		if strings.HasSuffix(base, ".up.sql") || strings.HasSuffix(base, ".down.sql") {
			return GolangMigrate
		}
		if flywayName.MatchString(base) {
			return Flyway
		}
	}
	for _, p := range paths {
		head := make([]byte, 4096)
		fh, err := os.Open(p)
		if err != nil {
			continue
		}
		n, _ := fh.Read(head)
		fh.Close()
		if dbmateUpRe.Match(head[:n]) {
			return Dbmate
		}
	}
	return Plain
}

// versionOf returns the file's version and whether the file is a forward
// migration for the given format at all.
func versionOf(format Format, base string) (string, bool) {
	switch format {
	case GolangMigrate:
		if !strings.HasSuffix(base, ".up.sql") {
			return "", false
		}
		m := leadingNum.FindString(base)
		return m, m != ""
	case Flyway:
		m := flywayName.FindStringSubmatch(base)
		if m == nil {
			return "", false // U__ undo scripts and unrelated .sql files
		}
		return m[1], true // repeatable R__ scripts have no version
	case Dbmate:
		m := leadingNum.FindString(base)
		return m, m != ""
	default:
		if m := leadingNum.FindString(base); m != "" {
			return m, true
		}
		return strings.TrimSuffix(base, ".sql"), true
	}
}

func read(path string, format Format, version string, plainTx bool) (*File, error) {
	info, err := os.Stat(path)
	if err != nil {
		return nil, err
	}
	if info.Size() > MaxFileBytes {
		return nil, fmt.Errorf("%s: %d bytes is over the %d byte limit per migration file", path, info.Size(), MaxFileBytes)
	}
	raw, err := os.ReadFile(path)
	if err != nil {
		return nil, err
	}
	f := &File{Path: path, Version: version, Format: format, Raw: string(raw), SQL: string(raw)}

	switch format {
	case Plain:
		f.Tx = TxNone
		if plainTx {
			f.Tx = TxWrapped
		}
	case GolangMigrate:
		f.Tx = TxImplicit
	case Flyway:
		f.Tx = TxWrapped
		if conf, err := os.ReadFile(path + ".conf"); err == nil && flywayNoTx.Match(conf) {
			f.Tx = TxNone
		}
	case Dbmate:
		sql, start, noTx, ok := DbmateUp(f.Raw)
		if !ok {
			return nil, fmt.Errorf("%s: no '-- migrate:up' line; is this a dbmate migration?", path)
		}
		f.SQL, f.Start = sql, start
		f.LineOffset = strings.Count(f.Raw[:start], "\n")
		f.Tx = TxWrapped
		if noTx {
			f.Tx = TxImplicit
		}
	}
	return f, nil
}

// DbmateUp returns the migrate:up section of a dbmate file, its offset, and
// whether the up line carries transaction:false.
func DbmateUp(raw string) (sql string, start int, noTx bool, ok bool) {
	loc := dbmateUpRe.FindStringSubmatchIndex(raw)
	if loc == nil {
		return "", 0, false, false
	}
	opts := raw[loc[2]:loc[3]]
	noTx = strings.Contains(opts, "transaction:false")
	start = loc[1]
	if start < len(raw) && raw[start] == '\n' {
		start++
	}
	end := len(raw)
	if d := dbmateDown.FindStringIndex(raw[start:]); d != nil {
		end = start + d[0]
	}
	return raw[start:end], start, noTx, true
}

// changedSince lists files added, modified or renamed since the merge base
// of HEAD and ref, plus untracked files, as absolute paths.
func changedSince(ref string) (map[string]bool, error) {
	top, err := git("rev-parse", "--show-toplevel")
	if err != nil {
		return nil, err
	}
	root := strings.TrimSpace(top)
	base, err := git("merge-base", "HEAD", ref)
	if err != nil {
		return nil, fmt.Errorf("--since %s: %w (in CI, check out with fetch-depth: 0)", ref, err)
	}
	diff, err := git("diff", "--name-only", "--diff-filter=AMR", strings.TrimSpace(base))
	if err != nil {
		return nil, err
	}
	untracked, err := git("ls-files", "--others", "--exclude-standard", "--full-name", root)
	if err != nil {
		return nil, err
	}
	out := map[string]bool{}
	sc := bufio.NewScanner(strings.NewReader(diff + "\n" + untracked))
	for sc.Scan() {
		if line := strings.TrimSpace(sc.Text()); line != "" {
			out[filepath.Join(root, line)] = true
		}
	}
	return out, nil
}

func git(args ...string) (string, error) {
	var stderr bytes.Buffer
	cmd := exec.Command("git", args...)
	cmd.Stderr = &stderr
	out, err := cmd.Output()
	if err != nil {
		return "", fmt.Errorf("git %s: %s", strings.Join(args, " "), strings.TrimSpace(stderr.String()))
	}
	return string(out), nil
}

// compareVersions orders versions part by part, numerically where both parts
// are numbers, so Flyway's V2 sorts before V10. Empty versions (repeatable
// Flyway scripts) sort last, which is when Flyway runs them.
func compareVersions(a, b string) int {
	if a == b {
		return 0
	}
	if a == "" {
		return 1
	}
	if b == "" {
		return -1
	}
	split := func(s string) []string { return strings.FieldsFunc(s, func(r rune) bool { return r == '.' || r == '_' }) }
	pa, pb := split(a), split(b)
	for i := 0; i < len(pa) && i < len(pb); i++ {
		na, errA := strconv.ParseUint(pa[i], 10, 64)
		nb, errB := strconv.ParseUint(pb[i], 10, 64)
		switch {
		case errA == nil && errB == nil && na != nb:
			if na < nb {
				return -1
			}
			return 1
		case (errA != nil || errB != nil) && pa[i] != pb[i]:
			return strings.Compare(pa[i], pb[i])
		}
	}
	switch {
	case len(pa) < len(pb):
		return -1
	case len(pa) > len(pb):
		return 1
	}
	return 0
}
