package analyze

import (
	"reflect"
	"testing"

	"github.com/driftlatch/driftlatch/internal/rules"
	"github.com/driftlatch/driftlatch/internal/source"
	"github.com/driftlatch/driftlatch/internal/stats"
)

func run(t *testing.T, f *source.File, busy *stats.BusySet) []rules.Finding {
	t.Helper()
	if f.Path == "" {
		f.Path = "test.sql"
	}
	res := Run([]*source.File{f}, Options{PostgresVersion: 13, Busy: busy, LockTimeout: "3s"})
	if errs := res.ParseErrors(); len(errs) > 0 {
		t.Fatalf("parse error: %v", errs[0].Message)
	}
	return res.Findings()
}

func ids(fs []rules.Finding) []string {
	var out []string
	for _, f := range fs {
		if f.Suppressed == "" {
			out = append(out, f.Rule)
		}
	}
	return out
}

func TestRules(t *testing.T) {
	const timeout = "SET lock_timeout = '3s';\n"
	cases := []struct {
		name string
		sql  string
		want []string
	}{
		{"index on existing table", "CREATE INDEX orders_created_at_idx ON orders (created_at);", []string{"DL001"}},
		{"concurrent index", "CREATE INDEX CONCURRENTLY orders_created_at_idx ON orders (created_at);", nil},
		{"index on table created in the same file",
			"CREATE TABLE refunds (id bigint PRIMARY KEY, order_id bigint NOT NULL);\nCREATE INDEX refunds_order_id_idx ON refunds (order_id);", nil},
		{"drop index", "DROP INDEX orders_created_at_idx;", []string{"DL002"}},
		{"volatile default", timeout + "ALTER TABLE orders ADD COLUMN token uuid DEFAULT gen_random_uuid();", []string{"DL003"}},
		{"constant default", timeout + "ALTER TABLE orders ADD COLUMN status text NOT NULL DEFAULT 'new';", nil},
		{"now() default", timeout + "ALTER TABLE orders ADD COLUMN seen_at timestamptz DEFAULT now();", nil},
		{"bigserial column", timeout + "ALTER TABLE orders ADD COLUMN seq bigserial;", []string{"DL003"}},
		{"type change with USING", timeout + "ALTER TABLE orders ALTER COLUMN total TYPE bigint USING total::bigint;", []string{"DL004"}},
		{"foreign key", timeout + "ALTER TABLE orders ADD CONSTRAINT orders_customer_fkey FOREIGN KEY (customer_id) REFERENCES customers (id);", []string{"DL005"}},
		{"foreign key not valid", timeout + "ALTER TABLE orders ADD CONSTRAINT orders_customer_fkey FOREIGN KEY (customer_id) REFERENCES customers (id) NOT VALID;", nil},
		{"validate constraint", "ALTER TABLE orders VALIDATE CONSTRAINT orders_customer_fkey;", nil},
		{"check constraint", timeout + "ALTER TABLE orders ADD CONSTRAINT total_positive CHECK (total > 0);", []string{"DL006"}},
		{"set not null", timeout + "ALTER TABLE orders ALTER COLUMN customer_id SET NOT NULL;", []string{"DL007"}},
		{"unique constraint", timeout + "ALTER TABLE orders ADD CONSTRAINT orders_number_key UNIQUE (number);", []string{"DL008"}},
		{"unique using index", timeout + "ALTER TABLE orders ADD CONSTRAINT orders_number_key UNIQUE USING INDEX orders_number_key;", nil},
		{"missing lock timeout", "ALTER TABLE orders ADD COLUMN note text;", []string{"DL009"}},
		{"lock timeout reported once", "ALTER TABLE orders ADD COLUMN a text;\nALTER TABLE orders ADD COLUMN b text;", []string{"DL009"}},
		{"reindex", "REINDEX TABLE orders;", []string{"DL010"}},
		{"do block", "DO $$ BEGIN EXECUTE 'ALTER TABLE orders ADD COLUMN x int'; END $$;", []string{"DL012"}},
		{"ignored with reason",
			"-- driftlatch:ignore DL001 reason: lookup table, rewritten nightly\nCREATE INDEX countries_name_idx ON countries (name);", nil},
		{"ignore without reason does not count",
			"-- driftlatch:ignore DL001\nCREATE INDEX countries_name_idx ON countries (name);", []string{"DL001"}},
	}
	for _, tc := range cases {
		t.Run(tc.name, func(t *testing.T) {
			got := ids(run(t, &source.File{Format: source.Plain, Tx: source.TxNone, SQL: tc.sql}, nil))
			if !reflect.DeepEqual(got, tc.want) {
				t.Errorf("got %v, want %v", got, tc.want)
			}
		})
	}
}

func TestConcurrentlyInsideTransaction(t *testing.T) {
	sql := "CREATE INDEX CONCURRENTLY orders_created_at_idx ON orders (created_at);"
	cases := []struct {
		name string
		file source.File
		want []string
	}{
		{"dbmate default", source.File{Format: source.Dbmate, Tx: source.TxWrapped}, []string{"DL011"}},
		{"dbmate transaction:false", source.File{Format: source.Dbmate, Tx: source.TxImplicit}, nil},
		{"golang-migrate single statement", source.File{Format: source.GolangMigrate, Tx: source.TxImplicit}, nil},
		// Flyway detects the non-transactional statement on its own.
		{"flyway only concurrent statements", source.File{Format: source.Flyway, Tx: source.TxWrapped}, nil},
	}
	for _, tc := range cases {
		t.Run(tc.name, func(t *testing.T) {
			f := tc.file
			f.SQL = sql
			if got := ids(run(t, &f, nil)); !reflect.DeepEqual(got, tc.want) {
				t.Errorf("got %v, want %v", got, tc.want)
			}
		})
	}

	f := &source.File{Format: source.GolangMigrate, Tx: source.TxImplicit, SQL: "SET lock_timeout = '3s';\n" + sql}
	if got := ids(run(t, f, nil)); !reflect.DeepEqual(got, []string{"DL011"}) {
		t.Errorf("golang-migrate with two statements: got %v, want [DL011]", got)
	}
}

func TestSeverityFollowsBusyness(t *testing.T) {
	busy := stats.NewBusySet(stats.Thresholds{Rows: 1_000_000}, &stats.Snapshot{Tables: []stats.Table{
		{Name: "public.orders", Rows: 40_000_000},
		{Name: "public.countries", Rows: 250},
	}})
	sql := "CREATE INDEX a ON orders (created_at);\nCREATE INDEX b ON countries (name);\nCREATE INDEX c ON not_in_snapshot (x);"
	fs := run(t, &source.File{Format: source.Plain, Tx: source.TxNone, SQL: sql}, busy)
	want := []rules.Severity{rules.Error, rules.Warning, rules.Error}
	if len(fs) != len(want) {
		t.Fatalf("got %d findings, want %d", len(fs), len(want))
	}
	for i, f := range fs {
		if f.Severity != want[i] {
			t.Errorf("%s on %s: severity %s, want %s", f.Rule, f.Table, f.Severity, want[i])
		}
	}
}

func TestFixForNotNull(t *testing.T) {
	fs := run(t, &source.File{Format: source.Plain, Tx: source.TxNone, SQL: "SET lock_timeout = '3s';\nALTER TABLE orders ALTER COLUMN customer_id SET NOT NULL;"}, nil)
	if len(fs) != 1 || fs[0].Fix == nil {
		t.Fatalf("want one finding with a fix, got %+v", fs)
	}
	var got []string
	for _, s := range fs[0].Fix.Steps {
		got = append(got, s.SQL)
	}
	want := []string{
		"ALTER TABLE orders ADD CONSTRAINT orders_customer_id_not_null CHECK (customer_id IS NOT NULL) NOT VALID",
		"ALTER TABLE orders VALIDATE CONSTRAINT orders_customer_id_not_null",
		"ALTER TABLE orders ALTER COLUMN customer_id SET NOT NULL",
		"ALTER TABLE orders DROP CONSTRAINT orders_customer_id_not_null",
	}
	if !reflect.DeepEqual(got, want) {
		t.Errorf("steps:\n%q\nwant:\n%q", got, want)
	}
	if fs[0].Fix.Steps[1].Isolation != rules.CommitBefore {
		t.Error("VALIDATE must not share a transaction with ADD CONSTRAINT")
	}
	if fs[0].Line != 2 {
		t.Errorf("line = %d, want 2", fs[0].Line)
	}
}
