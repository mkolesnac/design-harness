# Running in CI

`driftlatch check` is built to be a required check: it reads files, needs no
database or network, and its exit code says whether to merge.

## Exit codes

| Code | Meaning |
|------|---------|
| 0    | nothing at or above `fail_on` |
| 1    | findings at or above `fail_on` (default: any error) |
| 2    | bad flags or config, unreadable files, git or network errors |
| 3    | a migration file did not parse |
| 4    | `fix` only: some changes need moving by hand |

These numbers are stable. Changing one would be a major release.

## Which files to check

Checking every migration on every pull request fails new work on statements
that were deployed years ago. Pick one:

- `--since <ref>` checks files added, changed or renamed since the merge base
  with `<ref>`, plus untracked files. In CI this needs the full history
  (`fetch-depth: 0` with actions/checkout) or at least the base branch.
- `baseline = "<version>"` in `driftlatch.toml` skips everything up to and
  including that version. Bump it now and then.

Tables created in earlier migrations within the same run are known to be new.
With `--since`, that means tables created on the same branch.

## GitHub Actions

```yaml
name: migrations
on:
  pull_request:
    paths: ["db/migrations/**", "driftlatch.toml", ".driftlatch/**"]

jobs:
  driftlatch:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
        with:
          fetch-depth: 0
      - uses: driftlatch/driftlatch@v1
        with:
          since: origin/${{ github.base_ref }}
```

Inputs of `driftlatch/driftlatch@v1`:

| Input          | Default                | |
|----------------|------------------------|---|
| `version`      | the release the tag points at | Driftlatch version to download |
| `paths`        | from the config        | space-separated files or directories |
| `since`        | none                   | git ref for `--since` |
| `config`       | `driftlatch.toml`      | config file |
| `comment`      | `false`                | also post a pull request comment (Team) |
| `license-key`  | none                   | Team key, from a secret |
| `github-token` | `github.token`         | token for the comment |

The action downloads the release binary for the runner (Linux or macOS, x64
or arm64) and checks it against the release's `SHA256SUMS`. Windows runners
are not supported.

`v1` moves to each 1.x release. Pin `@v1.6.2` if you want to upgrade on your
own schedule.

### Pull request comments (Team)

```yaml
    permissions:
      contents: read
      pull-requests: write
    steps:
      - uses: actions/checkout@v4
        with:
          fetch-depth: 0
      - uses: driftlatch/driftlatch@v1
        with:
          since: origin/${{ github.base_ref }}
          comment: "true"
          license-key: ${{ secrets.DRIFTLATCH_LICENSE_KEY }}
```

This posts one comment with each finding and the rewritten SQL for each file,
and edits the same comment on later pushes. When everything is fixed, the
comment says so. Pull requests from forks get a read-only token, so the
comment step fails there. The check itself still runs.

On GitHub Enterprise Server, `GITHUB_API_URL` is set by the runner and used
automatically.

## GitLab CI

There is no GitLab integration beyond the exit code and the log.

```yaml
driftlatch:
  image: ubuntu:24.04
  rules:
    - if: $CI_PIPELINE_SOURCE == "merge_request_event"
      changes: ["db/migrations/**/*"]
  variables:
    DRIFTLATCH_VERSION: "1.6.2"
    GIT_DEPTH: 0
  before_script:
    - apt-get update -qq && apt-get install -y -qq curl git ca-certificates
    - curl -fsSLO "https://github.com/driftlatch/driftlatch/releases/download/v${DRIFTLATCH_VERSION}/driftlatch_${DRIFTLATCH_VERSION}_linux_amd64.tar.gz"
    - tar -xzf driftlatch_*_linux_amd64.tar.gz -C /usr/local/bin driftlatch
  script:
    - git fetch origin "$CI_MERGE_REQUEST_TARGET_BRANCH_NAME"
    - driftlatch check --since "origin/$CI_MERGE_REQUEST_TARGET_BRANCH_NAME"
```

The Linux binaries need glibc, so use a Debian or Ubuntu image, not Alpine.

## Anything else

Download the binary, run `driftlatch check`, and use the exit code.
`--format json` gives a machine-readable result:

```json
{
  "driftlatch_version": "1.6.2",
  "summary": { "files": 1, "statements": 3, "errors": 1, "warnings": 0, "ignored": 0 },
  "findings": [
    {
      "rule": "DL001",
      "severity": "error",
      "file": "db/migrations/20261214093000_orders_status.sql",
      "line": 3,
      "table": "public.orders",
      "lock": "SHARE",
      "message": "CREATE INDEX takes a SHARE lock on public.orders and blocks INSERT, UPDATE and DELETE until the index is built.",
      "fix": {
        "steps": [
          { "sql": "CREATE INDEX CONCURRENTLY orders_created_at_idx ON orders USING btree (created_at)", "isolation": "no-transaction" }
        ],
        "manual": "If a concurrent build fails it leaves an INVALID index behind. Drop it with DROP INDEX CONCURRENTLY before running the migration again."
      }
    }
  ],
  "parse_errors": []
}
```

Fields are only ever added to this output, never renamed or removed, within
a major version.

## Before merging is not the only time

The check runs before deploy, against a snapshot. It does not replace a
`lock_timeout` on the connection that runs migrations, and it cannot see
a long-running analytics query that happens to be open when you deploy.
DL009 exists for that reason.
