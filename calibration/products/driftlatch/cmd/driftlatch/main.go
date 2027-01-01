// Command driftlatch reads Postgres migrations before they are deployed and
// reports the ones that would take a long or blocking lock on a busy table.
package main

import (
	"os"

	"github.com/driftlatch/driftlatch/internal/cli"
)

// version is set at build time with -ldflags "-X main.version=...".
var version = "dev"

func main() {
	os.Exit(cli.Run(os.Args[1:], os.Stdout, os.Stderr, version))
}
