VERSION ?= $(shell git describe --tags --always --dirty 2>/dev/null | sed 's/^v//')
LDFLAGS := -s -w -X main.version=$(VERSION)
GOOS    ?= $(shell go env GOOS)
GOARCH  ?= $(shell go env GOARCH)

.PHONY: build test lint dist

# pg_query_go compiles libpg_query with cgo. The first build takes a few
# minutes; after that the Go build cache keeps it.
build:
	CGO_ENABLED=1 go build -trimpath -ldflags "$(LDFLAGS)" -o bin/driftlatch ./cmd/driftlatch

test:
	go test ./...

lint:
	go vet ./...
	@test -z "$$(gofmt -l cmd internal)" || (gofmt -l cmd internal; exit 1)

dist: build
	mkdir -p dist
	tar -czf dist/driftlatch_$(VERSION)_$(GOOS)_$(GOARCH).tar.gz LICENSE README.md -C bin driftlatch
