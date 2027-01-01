package source

import "testing"

func TestDbmateUp(t *testing.T) {
	raw := "-- migrate:up transaction:false\nCREATE INDEX CONCURRENTLY a_idx ON a (b);\n\n-- migrate:down\nDROP INDEX a_idx;\n"
	sql, start, noTx, ok := DbmateUp(raw)
	if !ok {
		t.Fatal("up section not found")
	}
	if !noTx {
		t.Error("transaction:false not picked up")
	}
	if want := "CREATE INDEX CONCURRENTLY a_idx ON a (b);\n\n"; sql != want {
		t.Errorf("sql = %q, want %q", sql, want)
	}
	if raw[start:start+6] != "CREATE" {
		t.Errorf("start points at %q", raw[start:start+6])
	}
}

func TestDbmateUpWithoutDown(t *testing.T) {
	sql, _, noTx, ok := DbmateUp("-- migrate:up\nALTER TABLE a ADD COLUMN b int;\n")
	if !ok || noTx || sql != "ALTER TABLE a ADD COLUMN b int;\n" {
		t.Errorf("got %q noTx=%v ok=%v", sql, noTx, ok)
	}
}

func TestCompareVersions(t *testing.T) {
	cases := []struct {
		a, b string
		want int
	}{
		{"2", "10", -1},
		{"1.2", "1.10", -1},
		{"1_1", "1.1", 0},
		{"20261203101500", "20261203101500", 0},
		{"000042", "000043", -1},
		{"", "5", 1}, // Flyway repeatable scripts run last
		{"1.2", "1.2.1", -1},
	}
	for _, c := range cases {
		if got := compareVersions(c.a, c.b); got != c.want {
			t.Errorf("compareVersions(%q, %q) = %d, want %d", c.a, c.b, got, c.want)
		}
	}
}

func TestVersionOf(t *testing.T) {
	cases := []struct {
		format  Format
		name    string
		version string
		ok      bool
	}{
		{GolangMigrate, "000042_orders_index.up.sql", "000042", true},
		{GolangMigrate, "000042_orders_index.down.sql", "", false},
		{Flyway, "V3_1__add_status.sql", "3_1", true},
		{Flyway, "R__refresh_views.sql", "", true},
		{Flyway, "U3__undo.sql", "", false},
		{Dbmate, "20261203101500_add_status.sql", "20261203101500", true},
		{Plain, "seed.sql", "seed", true},
	}
	for _, c := range cases {
		v, ok := versionOf(c.format, c.name)
		if v != c.version || ok != c.ok {
			t.Errorf("versionOf(%s, %q) = %q, %v; want %q, %v", c.format, c.name, v, ok, c.version, c.ok)
		}
	}
}
