// Package config loads driftlatch.toml. Every key is optional; see
// docs/configuration.md for what each one does.
package config

import (
	"errors"
	"fmt"
	"io/fs"
	"regexp"
	"strconv"
	"strings"

	"github.com/BurntSushi/toml"
)

// Postgres major versions Driftlatch gives advice for. The parser understands
// the Postgres 17 grammar; 18-only syntax fails to parse.
const (
	MinPostgres     = 13
	MaxPostgres     = 17
	DefaultPostgres = 13
)

const DefaultPath = "driftlatch.toml"

type Config struct {
	Path string `toml:"-"`

	PostgresVersion int    `toml:"postgres_version"`
	Migrations      string `toml:"migrations"`
	Format          string `toml:"format"`
	Baseline        string `toml:"baseline"`

	// PlainTransaction says whether the runner for "plain" SQL files wraps
	// each file in a transaction. Most hand-rolled runners do.
	PlainTransaction *bool `toml:"plain_transaction"`

	LockTimeout       string `toml:"lock_timeout"`
	AssumeLockTimeout bool   `toml:"assume_lock_timeout"`

	FailOn string `toml:"fail_on"`
	Stats  string `toml:"stats"`

	Busy  Busy              `toml:"busy"`
	Rules map[string]string `toml:"rules"`
}

type Busy struct {
	Rows            int64    `toml:"rows"`
	Size            string   `toml:"size"`
	WritesPerMinute float64  `toml:"writes_per_minute"`
	Tables          []string `toml:"tables"`
	Ignore          []string `toml:"ignore"`
}

func defaults() *Config {
	t := true
	return &Config{
		PostgresVersion:  DefaultPostgres,
		Migrations:       ".",
		PlainTransaction: &t,
		LockTimeout:      "3s",
		FailOn:           "error",
		Stats:            ".driftlatch/stats.json",
		Busy: Busy{
			Rows:            1_000_000,
			Size:            "1GB",
			WritesPerMinute: 600,
		},
		Rules: map[string]string{},
	}
}

// Load reads the file at path on top of the defaults. A missing file is fine
// when path is the default; a missing file the user named is an error.
func Load(path string) (*Config, error) {
	cfg := defaults()
	explicit := path != ""
	if path == "" {
		path = DefaultPath
	}
	cfg.Path = path

	md, err := toml.DecodeFile(path, cfg)
	if err != nil {
		if errors.Is(err, fs.ErrNotExist) && !explicit {
			cfg.Path = ""
			return cfg, nil
		}
		return nil, fmt.Errorf("config %s: %w", path, err)
	}
	// Typos in key names are the most common config bug we see in issues.
	if undecoded := md.Undecoded(); len(undecoded) > 0 {
		keys := make([]string, len(undecoded))
		for i, k := range undecoded {
			keys[i] = k.String()
		}
		return nil, fmt.Errorf("config %s: unknown keys: %s", path, strings.Join(keys, ", "))
	}
	if cfg.Rules == nil {
		cfg.Rules = map[string]string{}
	}
	return cfg, cfg.validate()
}

var timeoutRe = regexp.MustCompile(`^\d+(ms|s|min)$`)

func (c *Config) validate() error {
	if c.PostgresVersion < MinPostgres || c.PostgresVersion > MaxPostgres {
		return fmt.Errorf("postgres_version %d: supported versions are %d to %d", c.PostgresVersion, MinPostgres, MaxPostgres)
	}
	switch c.Format {
	case "", "plain", "golang-migrate", "flyway", "dbmate":
	default:
		return fmt.Errorf("format %q: use plain, golang-migrate, flyway or dbmate", c.Format)
	}
	switch c.FailOn {
	case "error", "warning", "never":
	default:
		return fmt.Errorf("fail_on %q: use error, warning or never", c.FailOn)
	}
	if !timeoutRe.MatchString(c.LockTimeout) {
		return fmt.Errorf("lock_timeout %q: use a number with ms, s or min, e.g. \"3s\"", c.LockTimeout)
	}
	for id, v := range c.Rules {
		switch v {
		case "off", "warning", "on":
		default:
			return fmt.Errorf("rules.%s = %q: use off, warning or on", id, v)
		}
	}
	if _, err := c.Busy.Bytes(); err != nil {
		return err
	}
	return nil
}

// Bytes parses busy.size, e.g. "1GB" or "512MB". Units are powers of 1024.
func (b Busy) Bytes() (int64, error) {
	s := strings.ToUpper(strings.TrimSpace(b.Size))
	if s == "" {
		return 0, nil
	}
	units := []struct {
		suffix string
		mult   int64
	}{{"TB", 1 << 40}, {"GB", 1 << 30}, {"MB", 1 << 20}, {"KB", 1 << 10}, {"B", 1}}
	for _, u := range units {
		if strings.HasSuffix(s, u.suffix) {
			n, err := strconv.ParseInt(strings.TrimSpace(strings.TrimSuffix(s, u.suffix)), 10, 64)
			if err != nil || n < 0 {
				break
			}
			return n * u.mult, nil
		}
	}
	return 0, fmt.Errorf("busy.size %q: use a whole number with KB, MB, GB or TB", b.Size)
}
