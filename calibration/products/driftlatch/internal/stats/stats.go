// Package stats decides which tables are busy. It reads a snapshot of table
// sizes and write rates that `driftlatch stats` takes from a live database,
// and combines it with the tables listed in driftlatch.toml.
//
// Taking a snapshot reads only the statistics views and pg_class. It never
// reads table data, and it connects with default_transaction_read_only=on.
package stats

import (
	"context"
	"encoding/json"
	"fmt"
	"os"
	"time"

	"github.com/jackc/pgx/v5"
)

type Level int

const (
	// Unknown: the table is in neither the config nor the snapshot. Rules
	// treat it as busy; guessing wrong the other way causes outages.
	Unknown Level = iota
	Quiet
	Busy
)

// MaxSnapshotAge is how old a snapshot can be before check warns about it.
const MaxSnapshotAge = 90 * 24 * time.Hour

type Table struct {
	Name            string  `json:"name"` // schema.table
	Rows            int64   `json:"rows"`
	Bytes           int64   `json:"bytes"`
	WritesPerMinute float64 `json:"writes_per_minute"`
}

type Snapshot struct {
	TakenAt       time.Time         `json:"taken_at"`
	ServerVersion int               `json:"server_version_num"`
	SampleSeconds int               `json:"sample_seconds"`
	Tables        []Table           `json:"tables"`
	Partitioned   []string          `json:"partitioned,omitempty"`
	Indexes       map[string]string `json:"indexes"` // schema.index -> schema.table
}

func Load(path string) (*Snapshot, error) {
	b, err := os.ReadFile(path)
	if err != nil {
		return nil, err
	}
	var s Snapshot
	if err := json.Unmarshal(b, &s); err != nil {
		return nil, fmt.Errorf("stats snapshot %s: %w", path, err)
	}
	return &s, nil
}

// Row estimates come from pg_class.reltuples, not n_live_tup: the catalog is
// replicated, the statistics counters are not. On a physical replica the
// write counters only see the replica's own activity, so write rates need
// the primary. reltuples is -1 for tables never analysed.
const tablesQuery = `
SELECT s.schemaname || '.' || s.relname,
       greatest(c.reltuples, 0)::bigint,
       pg_total_relation_size(s.relid),
       s.n_tup_ins + s.n_tup_upd + s.n_tup_del
  FROM pg_stat_user_tables s
  JOIN pg_class c ON c.oid = s.relid`

const partitionedQuery = `
SELECT n.nspname || '.' || c.relname
  FROM pg_class c
  JOIN pg_namespace n ON n.oid = c.relnamespace
 WHERE c.relkind = 'p'
   AND n.nspname NOT IN ('pg_catalog', 'information_schema')`

const indexesQuery = `
SELECT schemaname || '.' || indexrelname, schemaname || '.' || relname
  FROM pg_stat_user_indexes`

// Take connects to dsn, samples write counters twice, sample apart, and
// returns the snapshot. A sample of zero records sizes but no write rates.
func Take(ctx context.Context, dsn string, sample time.Duration) (*Snapshot, error) {
	cfg, err := pgx.ParseConfig(dsn)
	if err != nil {
		return nil, err
	}
	cfg.RuntimeParams["default_transaction_read_only"] = "on"
	cfg.RuntimeParams["application_name"] = "driftlatch stats"
	cfg.RuntimeParams["statement_timeout"] = "10s"
	conn, err := pgx.ConnectConfig(ctx, cfg)
	if err != nil {
		return nil, err
	}
	defer conn.Close(ctx)

	snap := &Snapshot{TakenAt: time.Now().UTC(), SampleSeconds: int(sample.Seconds()), Indexes: map[string]string{}}
	if err := conn.QueryRow(ctx, `SELECT current_setting('server_version_num')::int`).Scan(&snap.ServerVersion); err != nil {
		return nil, err
	}

	first, err := sampleTables(ctx, conn)
	if err != nil {
		return nil, err
	}
	second := first
	if sample > 0 {
		select {
		case <-time.After(sample):
		case <-ctx.Done():
			return nil, ctx.Err()
		}
		if second, err = sampleTables(ctx, conn); err != nil {
			return nil, err
		}
	}
	for name, t := range second {
		out := Table{Name: name, Rows: t.rows, Bytes: t.bytes}
		if before, ok := first[name]; ok && sample > 0 {
			// Counters go backwards when someone calls pg_stat_reset().
			if d := t.writes - before.writes; d > 0 {
				out.WritesPerMinute = float64(d) / sample.Minutes()
			}
		}
		snap.Tables = append(snap.Tables, out)
	}

	rows, err := conn.Query(ctx, partitionedQuery)
	if err != nil {
		return nil, err
	}
	if snap.Partitioned, err = pgx.CollectRows(rows, pgx.RowTo[string]); err != nil {
		return nil, err
	}

	rows, err = conn.Query(ctx, indexesQuery)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	for rows.Next() {
		var idx, table string
		if err := rows.Scan(&idx, &table); err != nil {
			return nil, err
		}
		snap.Indexes[idx] = table
	}
	return snap, rows.Err()
}

type counters struct{ rows, bytes, writes int64 }

func sampleTables(ctx context.Context, conn *pgx.Conn) (map[string]counters, error) {
	rows, err := conn.Query(ctx, tablesQuery)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	out := map[string]counters{}
	for rows.Next() {
		var name string
		var s counters
		if err := rows.Scan(&name, &s.rows, &s.bytes, &s.writes); err != nil {
			return nil, err
		}
		out[name] = s
	}
	return out, rows.Err()
}

type Thresholds struct {
	Rows            int64
	Bytes           int64
	WritesPerMinute float64
	Hot             []string // always busy
	Ignore          []string // never busy
}

type BusySet struct {
	th          Thresholds
	tables      map[string]Table
	hot, ignore map[string]bool
	partitioned map[string]bool
	indexes     map[string]string
	snap        *Snapshot
}

// NewBusySet works with a nil snapshot; then only the config lists count.
func NewBusySet(th Thresholds, snap *Snapshot) *BusySet {
	b := &BusySet{
		th: th, snap: snap,
		tables: map[string]Table{}, hot: set(th.Hot), ignore: set(th.Ignore),
		partitioned: map[string]bool{}, indexes: map[string]string{},
	}
	if snap != nil {
		for _, t := range snap.Tables {
			b.tables[t.Name] = t
		}
		b.partitioned = set(snap.Partitioned)
		b.indexes = snap.Indexes
	}
	return b
}

func (b *BusySet) Level(table string) Level {
	if b == nil {
		return Unknown
	}
	switch {
	case b.ignore[table]:
		return Quiet
	case b.hot[table]:
		return Busy
	}
	t, ok := b.tables[table]
	if !ok {
		return Unknown
	}
	if (b.th.Rows > 0 && t.Rows >= b.th.Rows) ||
		(b.th.Bytes > 0 && t.Bytes >= b.th.Bytes) ||
		(b.th.WritesPerMinute > 0 && t.WritesPerMinute >= b.th.WritesPerMinute) {
		return Busy
	}
	return Quiet
}

// TableForIndex returns the table an index belongs to, or "" if the snapshot
// does not know the index.
func (b *BusySet) TableForIndex(index string) string {
	if b == nil {
		return ""
	}
	return b.indexes[index]
}

func (b *BusySet) Partitioned(table string) bool {
	return b != nil && b.partitioned[table]
}

// Stale reports whether the snapshot is older than MaxSnapshotAge.
func (b *BusySet) Stale(now time.Time) (time.Duration, bool) {
	if b == nil || b.snap == nil {
		return 0, false
	}
	age := now.Sub(b.snap.TakenAt)
	return age, age > MaxSnapshotAge
}

func set(items []string) map[string]bool {
	m := make(map[string]bool, len(items))
	for _, s := range items {
		m[s] = true
	}
	return m
}
