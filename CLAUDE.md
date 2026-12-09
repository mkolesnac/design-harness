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
  lib/cli.mjs                       routing and the built-in commands (setup, config, docs, doctor, help)
  lib/tools.mjs                     the tool table: one row per `design-harness <tool>`
  lib/setup.mjs                     `setup`: detects the surfaces and what it is unsure of, writes design-harness.json
  lib/config.mjs, lib/schemaCheck.mjs   the settings loader and its JSON Schema checker
  lib/defaults.mjs                  the plugin's defaults, the records layout, the kinds of surface
  lib/records.mjs                   where each record of a surface is, and what the loader reads from them
  lib/projectRoot.mjs               project root, main tree, tree name, state folder
  lib/doctor.mjs, lib/docs.mjs      `doctor`; `docs path`
  lib/keys.mjs                      the user's image-key file, read by the dispatcher, made by doctor
  lib/browser/                      what the browser tools share; signIn.mjs: the saved sign-in a tool loads
  lib/frameworks/<name>.mjs         framework presets (dev-toolbar CSS, dev-only strips, island tag)
  lib/languages/<code>.mjs          language presets (diacritics, non-breaking-space rules, glyph subset, the walker's words)
  schema/design-harness.schema.json the settings file's schema (version 2)
  tools/<tool>/                     one folder per tool: the CLI, its pure Lib half, its test (login, site-walks …)
  tools/questions/                  blind-reader question bodies (persona-free)
  hooks/                            the hooks that guard Claude's own tool use
  skills/init/                      sets a project up: the machine, the keys, the settings, every surface's records
  skills/improve/                   the one way into a design run: picks the surface, routes by its kind
  skills/lessons/                   files a session's design lessons by step 8's routing
  skills/impeccable/, skills/{evaluate,fortify,journey,organize}/   the vendored skills
  agents/                           the vendored Impeccable agents; the dry-run walker
  docs/engine/steps.md              the steps every design run takes
  docs/site/, docs/ui/              the marketing-site procedure; the product-UI procedure
  docs/settings.md                  the settings file, the records layout, the plugin's defaults
  docs/maintaining.md               changing the procedure, the dry runs, updating the vendored skills
  tests/                            plugin-wide tests; tests/dry-runs/scenarios.md, the dry runs
  tests/dry-runs/ledger.mjs         which sets a change walks (sets.mjs: each set's reading; passed.json: the ledger)
  tests/fixtures/profile/           the fixture project: a version-2 settings file and its two surfaces' records
  tests/fixtures/site/              the fixture's served pages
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
  freelance translators). Project content belongs in the consuming project's records —
  its „Design-run instructions" for how its runs must go — and a change made for one
  project is written here in terms that hold for any product's site or UI.
- **No `${CLAUDE_PLUGIN_ROOT}` at run time.** It is not in the Bash tool's environment.
  Only skill text names it. `bin/design-harness` finds the plugin root from its own
  location (symlinks followed); a tool started by the dispatcher gets it as
  `DESIGN_HARNESS_PLUGIN_ROOT`, or finds it from its own file.
- **One name to call.** Procedures, hooks and consuming projects call
  `design-harness <command>`, never a path into the plugin. A consuming project reads a
  plugin doc through `design-harness docs path <name>`.
- **The owner runs skills, Claude runs commands.** The owner's whole setup is
  `/design-harness:init`; every `design-harness` command is called by a skill, an agent
  or a hook, never handed to the owner to type. No command prompts on a terminal. A
  question for the owner is asked by a skill with `AskUserQuestion`, and only where the
  code, the repository and the records cannot answer it.
- **Adding a tool** is one row in `lib/tools.mjs` (`name`, `run`: node | sh | exec,
  `path` under the plugin root, `summary`) plus its folder under `tools/`. The CLI's
  header comment states its usage (`design-harness <tool> --help` prints it). The CLI takes
  its arguments as given, runs in the caller's working directory, and exits non-zero on
  failure; the dispatcher passes the exit code through.
- **Tests per tool.** Every tool has a test next to it (`tools/<tool>/<tool>.test.mjs`)
  covering its pure half, and is executed against `tests/fixtures/site/` before it is
  called done. `npm test` in `plugins/design-harness/` must pass before every commit.
- **A settings key** is added only for what `setup` can detect or must ask and what
  differs between projects; anything else is a default. It is added in four places:
  `schema/design-harness.schema.json`, its detection in `lib/setup.mjs`,
  `docs/settings.md` (`lib/settingsDoc.test.mjs` fails without its heading), and the
  fixture settings file `tests/fixtures/profile/design-harness.json`, which sets every
  key, each optional one with a real value somewhere (`tests/config.test.mjs` fails
  otherwise), and which `setup` must detect as written, but for `urlCommand`
  (`tests/setup.test.mjs`). Paths in the file are relative to the project root;
  `config show` prints them absolute. A project's file is written by `setup`, never by
  hand.
- **A record or a default** is added in `lib/defaults.mjs` and named in
  `docs/settings.md` („The records", „The plugin's defaults"; `lib/settingsDoc.test.mjs`
  fails otherwise); a record also takes its `recordPaths` key in the schema
  (`tests/config.test.mjs`) and is given in the fixture. The fixture's `PRODUCT.md`
  files keep „The craft bar" and „Design-run instructions" (`tests/config.test.mjs`).
- **Project state** a tool writes goes under `<main tree>/.design-harness/` (from
  `lib/projectRoot.mjs`), user state under `~/.cache/design-harness/<project-slug>/`.
- **Pages are looked at with `playwright-cli`.** Checking the fixture site, a tool's
  output or an app while working on the plugin goes through `playwright-cli` in a named
  session, or a `design-harness` capture tool — never Claude in Chrome: it drives the
  maintainer's own browser, and its screenshots are neither at a set viewport nor files.
  `.claude/settings.json` denies its tools in this repository; in a consuming project the
  plugin's `refuse-chrome` hook refuses them (`DESIGN_HARNESS_ALLOW_CHROME=1` lets them
  through for the owner's own work outside a design run).
- **Dependencies** stay `sharp` and `@resvg/resvg-js` (plus `vitest` for tests). No
  dependency may need an install script: a plugin install runs none. `ffmpeg` and
  `playwright-cli` come from `PATH`; `design-harness doctor` checks them.

## Changing the procedure

Changing a step, a stop or a fallback of the procedure (`docs/engine/`, `docs/site/`,
`docs/ui/`, the skills), running the dry runs, and updating a vendored skill follow
`plugins/design-harness/docs/maintaining.md`.
