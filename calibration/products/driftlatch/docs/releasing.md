# Releasing and compatibility

For maintainers. It covers what we promise not to break, and how a release
goes out.

## What counts as a breaking change

Within a major version we do not:

- change what a rule ID means, or reuse a retired ID;
- renumber or repurpose an exit code;
- rename or remove a field in `--format json` output (adding fields is fine);
- rename or remove a config key or flag without a release that warns first;
- make something that was free require a Team key.

We may, in a minor release:

- add rules. A new rule can fail a build that passed before. It is listed
  first in the changelog entry so people can set it to `warning` before
  upgrading;
- make an existing rule catch more cases, when the missed case could lock a
  table;
- drop a Postgres version that is past end of life upstream, with one minor
  release of warning;
- change message wording. Do not parse messages; use `rule` and `lock`.

A rule that fires on safe statements is a bug, and fixing it is a patch
release.

## Rule IDs

- IDs are `DL` plus three digits, assigned in order. The next free ID is
  DL014.
- A retired rule keeps its ID reserved, with a note in `docs/rules.md`.
- DL000 is reserved for internal use and never reported.
- The rule name (`create-index-blocking`) may change. The ID may not.

## Supported Postgres versions

`postgres_version` accepts 13 to 17. The parser is pg_query_go v6, which is
the Postgres 17 grammar. Moving to a new grammar is a minor release. Before
it ships, go through every fix in the tests by hand: pg_query's deparser
output changes between versions (spacing, `USING btree`, quoting), and the
tests compare strings.

## Cutting a release

1. Make sure `main` is green and `CHANGELOG.md` has a section for the new
   version, headed `## X.Y.Z (YYYY-MM-DD)`. CI copies the release notes from
   there.
2. Update `version` in `action.yml` to the new version, and the version in
   the README install commands and `docs/ci.md`.
3. Tag and push:

   ```sh
   git tag -s vX.Y.Z -m vX.Y.Z
   git push origin vX.Y.Z
   ```

4. CI builds the four binaries on native runners (linux amd64 and arm64,
   darwin amd64 and arm64) and creates a **draft** release with the tarballs
   and `SHA256SUMS`.
5. Smoke test the draft. On at least one Linux and one macOS machine,
   download the tarball and run, in an empty directory:

   ```sh
   driftlatch version
   echo "CREATE INDEX orders_created_at_idx ON orders (created_at);" > 000001_orders.up.sql
   driftlatch check .                       # expect DL001 and exit 1
   driftlatch fix --write 000001_orders.up.sql
   driftlatch check .                       # expect exit 0
   ```

6. Publish the draft on GitHub.
7. Move the major tag so `driftlatch/driftlatch@v1` picks it up:

   ```sh
   git tag -f v1 vX.Y.Z
   git push -f origin v1
   ```

8. Update the Homebrew formula in `driftlatch/homebrew-tap`:
   `scripts/bump.sh X.Y.Z` in that repository reads `SHA256SUMS` from the
   release and opens a pull request.

If a release turns out to be bad, do not delete it. Publish a patch release
and move `v1` to it. Other people's CI may already pin the bad version.

## Team keys

Keys are signed with an ed25519 key that lives offline, on hardware held by
two maintainers. The public half is in `internal/license/license.go`.
Changing it invalidates every issued key, so it only happens if the private
key is compromised. If that happens, reissue every key and ship a release
that accepts only the new one.

Issuing a key is done with the `keytool` program in the private ops
repository. It is not part of this repository.
