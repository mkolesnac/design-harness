# Working on design-harness

This repository is the `design-harness` Claude Code plugin and its one-plugin
marketplace. `README.md` says how it is installed, pinned, updated and developed.

## Layout

```
.claude-plugin/marketplace.json     the marketplace; one plugin, source ./plugins/design-harness
plugins/design-harness/             the plugin root (${CLAUDE_PLUGIN_ROOT} at install)
  .claude-plugin/plugin.json        name only — no "version": the commit is the version, consumers pin a tag
  package.json, package-lock.json   "type": "module"; deps sharp and @resvg/resvg-js; vitest; lockfileVersion 3
  bin/design-harness                the dispatcher, the one executable on the Bash PATH
  lib/cli.mjs                       routing and the built-in commands (config, docs, doctor, help)
  lib/tools.mjs                     the tool table: one row per `design-harness <tool>`
  lib/config.mjs, lib/schemaCheck.mjs   the profile loader and its JSON Schema checker
  lib/projectRoot.mjs               project root, main tree, tree name, state folder
  lib/doctor.mjs, lib/docs.mjs      `doctor`; `docs path` / `docs list`
  lib/frameworks/<name>.mjs         framework presets (dev-toolbar CSS, dev-only strips, island tag)
  lib/languages/<code>.mjs          language presets (diacritics, non-breaking-space rules, glyph subset)
  schema/design-harness.schema.json the profile's schema
  tools/<tool>/                     one folder per tool: the CLI, its pure Lib half, its test
  tools/questions/                  blind-reader question bodies (persona-free)
  hooks/, skills/, agents/, docs/   hooks, the site skills and vendored skills, agents, the procedure
  tests/                            plugin-wide tests; fixtures/profile (a complete profile), fixtures/site
```

## Rules

- **No project content in the plugin.** The repository is public and generic: no tracked
  file, file name or commit message names a project the plugin serves, its domain or its
  paths. `tests/no-project-content.test.mjs` checks every tracked file and every commit
  message against the words in the file `DESIGN_HARNESS_FORBIDDEN_TERMS` names — a list
  the maintainer keeps outside this repository; without the variable those checks are
  skipped. A maintainer's clone sets it in a pre-push hook (`.git/hooks/pre-push`, not
  tracked) that runs the test, so nothing is pushed unchecked. Words generic in English
  but specific to a served project's domain are checked by the reviewing session. Czech
  appears only in `lib/languages/cs.mjs` and that preset's test. Examples and fixtures
  use the invented English product in `tests/fixtures/profile/` (Wordbill, invoicing for
  freelance translators). Project content belongs in the consuming project's profile,
  records and `siteRules` file, and a change made for one project is written here in
  terms that hold for any product's site.
- **No `${CLAUDE_PLUGIN_ROOT}` at run time.** It is not in the Bash tool's environment.
  Only skill text names it. `bin/design-harness` finds the plugin root from its own
  location (symlinks followed); a tool started by the dispatcher gets it as
  `DESIGN_HARNESS_PLUGIN_ROOT`, or finds it from its own file.
- **One name to call.** Procedures, hooks and consuming projects call
  `design-harness <command>`, never a path into the plugin. A consuming project reads a
  plugin doc through `design-harness docs path <name>`.
- **Adding a tool** is one row in `lib/tools.mjs` (`name`, `run`: node | sh | exec,
  `path` under the plugin root, `summary`) plus its folder under `tools/`. The CLI's
  header comment states its usage (`design-harness <tool> --help` prints it). The CLI takes
  its arguments as given, runs in the caller's working directory, and exits non-zero on
  failure; the dispatcher passes the exit code through.
- **Tests per tool.** Every tool has a test next to it (`tools/<tool>/<tool>.test.mjs`)
  covering its pure half, and is executed against `tests/fixtures/site/` before it is
  called done. `npm test` in `plugins/design-harness/` must pass before every commit.
- **A profile key** is added in three places: `schema/design-harness.schema.json`,
  `docs/profile.md`, and the fixture profile, which sets every key
  (`tests/config.test.mjs` fails otherwise). Paths in the profile are relative to the
  project root; `config show` prints them absolute.
- **Project state** a tool writes goes under `<main tree>/.design-harness/` (from
  `lib/projectRoot.mjs`), user state under `~/.cache/design-harness/<project-slug>/`.
- **Dependencies** stay `sharp` and `@resvg/resvg-js` (plus `vitest` for tests). No
  dependency may need an install script: a plugin install runs none. `ffmpeg` and
  `playwright-cli` come from `PATH`; `design-harness doctor` checks them.

## Changing the procedure

Changing a step, a stop or a fallback of the procedure (`docs/engine/`, `docs/site/`,
the skills), running the dry runs, and updating a vendored skill follow
`plugins/design-harness/docs/maintaining.md`.
