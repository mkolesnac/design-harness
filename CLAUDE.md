# Working on design-harness

This repository is the `design-harness` Claude Code plugin and its one-plugin
marketplace. `README.md` says how it is installed, pinned, updated and developed.

## Layout

```
.claude-plugin/marketplace.json     the marketplace; one plugin, source ./plugins/design-harness
.github/workflows/tag-version.yml   tags every push to main whose tests pass with the next version (.github/next-version.sh picks it)
.github/workflows/test.yml          runs `npm test` on every pull request to main; main's ruleset requires it, and auto-merge waits for it
.github/workflows/conflicts.yml     after each push to main, comments on every open pull request that no longer merges, naming `/land`
calibration/                        three invented products' repositories, which `/calibrate` makes homepages for, and log.json, the result of each comparison; outside the plugin, so that no install holds them
plugins/design-harness/             the plugin root (${CLAUDE_PLUGIN_ROOT} at install)
  LICENSE, LICENSE-APACHE, NOTICE   MIT for the plugin; Apache-2.0 and the notice for what was taken from Impeccable
  .claude-plugin/plugin.json        name only — no "version": the commit is the version; a project follows main or pins a tag or a commit
  package.json, package-lock.json   "type": "module"; deps sharp and @resvg/resvg-js; vitest; lockfileVersion 3
  bin/design-harness                the dispatcher, the one executable on the Bash PATH
  lib/cli.mjs                       routing and the built-in commands (setup, config, docs, doctor, help)
  lib/tools.mjs                     the tool table: one row per `design-harness <tool>`
  lib/setup.mjs                     `setup`: detects the surfaces and what it is unsure of, writes design-harness.json
  lib/config.mjs, lib/schemaCheck.mjs   the settings loader and its JSON Schema checker
  lib/defaults.mjs                  the plugin's defaults, the records layout, the kinds of surface
  lib/records.mjs                   where each record of a surface is, and what the loader reads from them
  lib/projectRoot.mjs               project root, main tree, tree name, state folder
  lib/doctor.mjs, lib/docs.mjs      `doctor`; `docs path`, `docs reads`
  lib/keys.mjs                      the user's image-key file, read by the dispatcher, made by doctor
  lib/builtSite.mjs                 where a site's build leaves its pages, and whether it is older than the source
  lib/ffmpeg.mjs                    ffmpeg from PATH, for the tool that records an app
  lib/browser/                      what the browser tools share; signIn.mjs: the saved sign-in a tool loads
  lib/sheets.mjs                    which sheets a session made for the owner, and which it showed (`show`, `require-sheet-link`)
  lib/frameworks/<name>.mjs         framework presets (dev-toolbar CSS, dev-only strips, island tag)
  lib/languages/<code>.mjs          language presets (non-breaking-space rules, the words setup and the walker look for)
  schema/design-harness.schema.json the settings file's schema (version 2)
  tools/<tool>/                     one folder per tool: the CLI, its pure Lib half, its test (login, site-walks …)
  tools/questions/                  blind-reader question bodies (persona-free)
  tools/context/ … tools/generate-image/   context, critique-storage, generate-image: ported from Impeccable's engine 0.1.18 (each header says what changed); lib/target/ the project resolution they share
  tools/detect-overlay/detect.js    Impeccable's in-page detector, carried unchanged (docs/maintaining.md → „Impeccable's detector")
  hooks/                            the hooks that guard Claude's own tool use
  skills/improve-app/, improve-readme/   what a project has, made better in the look it has: one skill per kind of surface
  skills/lessons/                   files a session's design lessons by step 8's routing
  skills/create-site/, create-app/, create-readme/   make a new site, a new app's look and main screens, a new README, in one go, always from nothing: a site in a folder of its own beside any there is, a README that exists discarded first or left, an app given a new look, what it does kept (docs/engine/create.md; a site: docs/site/create.md alone)
  setup/templates/, setup/scaffold/ the records' templates, which a setup fills; the starter of a new site, with the CLAUDE.md its folder keeps
  agents/                           the dry-run walker; the builder of a new site's pages
  docs/engine/conduct.md, deputy.md   the session a command other than create-site is typed in, which conducts; the background agent that does each job, its deputy
  docs/engine/create.md, improve.md   how an app's or a README's creation goes, job by job (a site's: docs/site/create.md); how an improve run starts and what it may ask
  docs/engine/steps.md              the steps every design run takes; assessments.md, how a run judges and finishes, with refuse.md, the „Refuse" list; fixes.md, how a builder makes each kind of fix; methods.md, the methods its assessments use; saved-run.md, how a creation is saved and gone on with
  docs/engine/setup.md              a surface made ready, by an improve or a create skill, and the DESIGN.md format; its parts in docs/{ui,readme}/setup.md
  docs/site/                        a new marketing site: create.md, all of it, read by the session itself; describe.md, how its product is described; app-pictures.md, how its app is photographed and recorded; starts.md, nine starts, of which three are drawn, one for each homepage, so that they differ; effects.md, how a homepage's builder makes what moves on it; last-pass.md, its small faults mended once it can be used. A finished site has no command: it is changed in plain words, from the CLAUDE.md in its folder
  docs/ui/                          the product-UI procedure; create.md, a new app's screens and look; new-look.md and new-look-screens.md, an app that exists in a new look
  docs/readme/                      the README procedure
  docs/settings.md                  the settings file, the records layout, the plugin's defaults
  docs/maintaining.md               changing the procedure, the dry runs, updating Impeccable's detector
  docs/how-it-works.md              the plain-language guide for a project's owner (CLAUDE.md → "Writing docs for people")
  tests/                            plugin-wide tests; tests/dry-runs/scenarios.md, the dry runs
  tests/dry-runs/ledger.mjs         which sets the week's walk walks (sets.mjs: each set's reading; passed.json: the ledger)
  tests/load.test.mjs               how much text each job may load at its start, and all the procedure together
  tests/reader-docs.test.mjs        the docs for people and their mechanical rules
  tests/placeholders.test.mjs       every placeholder in a doc that GitHub would read as an HTML tag (`<date>`, `<s>`) stands in code marks
  tests/render-mermaid.mjs          renders a doc's Mermaid diagrams in both themes, for a maintainer to look at
  tests/trial.mjs                   the blind comparison the owner asks for with `/trial`: a change to what a run draws, run against its base on the same input (trialLib.mjs, its test)
  tests/calibrate.mjs               the blind comparison of the whole plugin with one plain sentence, `/calibrate` (calibrateLib.mjs; standalonePage.mjs, a built page in one form; imageCap.mjs, the limit on its pictures; its test)
  tests/homepage-lock.mjs           holds the text new homepages are made from to what the owner last judged (homepage-lock.json, its test)
  tests/fixtures/profile/           the fixture project: a version-2 settings file, the records of its app and its README, and a website create-site made
  tests/fixtures/site/              the fixture's served pages
```

## Rules

- **What a project may rely on is the plugin's interface.** Consuming projects name only
  what `docs/settings.md` → „What a project may rely on" lists. A new skill, tool or doc joins that
  list, and a renamed or removed one leaves it, in the same commit: `tests/interface.test.mjs`
  fails otherwise. Nothing is kept for an older version: no old name, no old file format, no note
  on how to upgrade (`docs/maintaining.md` → „Changing the procedure"). Nobody tags by hand:
  `.github/workflows/tag-version.yml` tags each push to main.
- **No project content in the plugin.** The repository is public and generic: no tracked
  file, file name or commit message names a project the plugin serves, its domain or its
  paths. No test can know those words: the session that commits reads its staged diff
  and its commit message for them (`/commit` step 3), and `/land` reads the branch's
  whole diff again before its pull request is opened to merge itself. Czech
  appears only in `lib/languages/cs.mjs` and that preset's test. Examples and fixtures
  use the invented English product in `tests/fixtures/profile/` (Wordbill, invoicing for
  freelance translators); `calibration/products/` alone holds three more, as invented. Project content belongs in the consuming project's records —
  its „Design-run instructions" for how its runs must go — and a change made for one
  project is written here in terms that hold for any product's site or UI.
- **No `${CLAUDE_PLUGIN_ROOT}` at run time.** It is not in the Bash tool's environment.
  Only skill text names it. `bin/design-harness` finds the plugin root from its own
  location (symlinks followed); a tool started by the dispatcher gets it as
  `DESIGN_HARNESS_PLUGIN_ROOT`, or finds it from its own file.
- **One name to call.** Procedures, hooks and consuming projects call
  `design-harness <command>`, never a path into the plugin. A consuming project reads a
  plugin doc through `design-harness docs path <name>`.
- **The owner runs skills, Claude runs commands.** The owner sets nothing up: the command
  they ask with sets its surface up first (`docs/engine/setup.md`); every `design-harness` command is called by a skill, an agent
  or a hook, never handed to the owner to type. No command prompts on a terminal. A
  question for the owner is asked by a skill with `AskUserQuestion`, and only where the
  code, the repository and the records cannot answer it.
- **Adding a tool** is one row in `lib/tools.mjs` (`name`, `run`: node | sh | exec,
  `path` under the plugin root, `summary`) plus its folder under `tools/`, and its name in
  `docs/settings.md` → „What a project may rely on" → „The commands". The CLI's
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
  otherwise), and which `setup` must detect as written, but for `urlCommand` and `recordPaths`
  (`tests/setup.test.mjs`). Paths in the file are relative to the project root;
  `config show` prints them absolute. A project's file is written by `setup`, never by
  hand.
- **A record or a default** is added in `lib/defaults.mjs` and named in
  `docs/settings.md` („The records", „The plugin's defaults"; `lib/settingsDoc.test.mjs`
  fails otherwise); a record also takes its `recordPaths` key in the schema
  (`tests/config.test.mjs`) and is given in the fixture. The fixture app's `PRODUCT.md`
  keeps „The craft bar" and „Design-run instructions" (`tests/config.test.mjs`).
- **Project state** a tool writes goes under `<main tree>/.design-harness/` (from
  `lib/projectRoot.mjs`), user state under `~/.cache/design-harness/<project-slug>/`, a
  session's record of the sheets it made and showed the owner under
  `~/.cache/design-harness/sessions/<session id>/` (`lib/sheets.mjs`). One tool keeps its
  state where it runs: `critique-storage`, under the `.design-harness/` of the project root it resolves
  from its working folder.
- **A session's scratch goes in one folder.** What a session working on the plugin makes
  for its own work and does not commit (a showcase's or a trial's folder, a copy of the repository to try a
  change in, a patch set aside, the output of a background command, a server's log, a page
  rendered to look at) goes under `~/.cache/design-harness/scratch/`, in a folder of its own
  named for the work, on whichever machine the session runs; what lasts no longer than the
  session (a commit message, a walker's report) may go in the scratchpad its harness gives
  it outside every repository, where it gives one. Never in the repository, beside it, or in
  the folder that holds it: on the owner's machine that folder holds their other projects.
  `trial.mjs prepare` puts its trial there unless given `--out`, and `trial.mjs run` keeps
  its log in the trial's folder. A session asked to try a change made elsewhere,
  as a patch or a branch, clones the repository into that folder too, and removes what it
  made there once the work it was for has landed or been dropped.
- **Pages are looked at with `playwright-cli`.** Checking the fixture site, a tool's
  output or an app while working on the plugin goes through `playwright-cli` in a named
  session, or a `design-harness` capture tool — never Claude in Chrome: it drives the
  maintainer's own browser, and its screenshots are neither at a set viewport nor files.
  `.claude/settings.json` denies its tools in this repository; in a consuming project the
  plugin's `refuse-chrome` hook refuses them (`DESIGN_HARNESS_ALLOW_CHROME=1` lets them
  through for the owner's own work outside a design run).
- **Bash calls sent in one message run from one folder.** Where one of them changes folder,
  auto mode refuses a later one that names the folder the session was in. A call that needs
  another folder goes in a message of its own, or uses absolute paths.
- **Dependencies** stay `sharp` and `@resvg/resvg-js` (plus `vitest` for tests). No
  dependency may need an install script: a plugin install runs none.
  `playwright-cli` comes from `PATH`; `design-harness doctor` checks it.

## Writing docs for people

Most docs here are written for the runs that follow them. A few are written for people:
`README.md` and `plugins/design-harness/docs/how-it-works.md`, listed in
`tests/reader-docs.test.mjs`. A new doc for people is added to that list. Write them for
someone who has never opened this repository:

- **The overview before the detail.** What it does for the reader, how they use it, then
  how it works, then reference material at the end.
- **One name for each thing, everywhere.** A stage, a route or a file keeps the same name
  in every heading, diagram and table. The procedure's own step numbers stay out, save one
  closing note that maps them.
- **Every term explained where it first appears.** Never assume the reader knows the
  procedure, the records or the file layout.
- **Plain sentence order.** The subject and verb come first. No aside between two dashes
  in mid-sentence. A rule comes before its exception, never "everything else" before the
  list it is the rest of.
- **Standard English quotes** ("…"). The procedure's docs keep their „…".
- **Diagrams are Mermaid**, which GitHub draws:
  - a colour that marks something is a full colour with a darker border and an explicit
    text colour, so it reads on a light page and a dark one, and a shape marks it too
    (the guide's pink, rounded boxes);
  - no label starts with a number and a full stop ("1. …"): Mermaid reads it as a list;
  - things meant to be compared go in one diagram, a row or a column each, so they share
    a scale, with no `subgraph` boxes around them;
  - a diagram is no wider than the page: a page shrinks a left-to-right chain of more
    than six boxes, text and all, so a longer one is turned on its side (`flowchart TD`);
  - every diagram is rendered and looked at in both themes before it is committed:
    `node plugins/design-harness/tests/render-mermaid.mjs <doc>`.
- **A fresh reader before a new or rewritten doc is committed**: an agent that reads only
  the doc answers a newcomer's questions, and what it got wrong is fixed (`/commit` step 5).
- **The guide follows the procedure**: a change that alters what `how-it-works.md` says
  changes it in the same commit (`docs/maintaining.md`).

`tests/reader-docs.test.mjs` fails on the mechanical rules, which are `design-harness
doc-rules`'s (a README run checks a project's README with the same tool): low quotes, an
aside between two dashes, a `subgraph`, a label that starts like a list, a left-to-right
chain of more than six boxes, a marking colour too pale or too dark or without a text
colour, an image without a description, a link or a jump link that lands nowhere, a
skipped heading level, a table row cut off from its table. The rest is the writer's, and the fresh reader's.

## Writing to the owner

The owner knows what a design run does for them, but usually not the source code, the
procedure's own terms or the file layout. Every message to the owner, whether a plan,
a question, a report or a summary at the end of a piece of work, is written for that
reader:

- **What it means for the owner comes first**: what will happen, what they will see, and
  what they must decide. How it works comes after, and only as far as the decision needs.
- **Plain words before internal names.** Say what a thing is or does ("the step that
  picks the site's visual style", "the old and the new version of the plugin's text").
  Give its name in the procedure, a tool or a file, if at all, in parentheses after the
  plain words. A term made up for the work, or borrowed from another field, is not used
  without that explanation.
- **Paths and commands only where the owner acts on them.** Otherwise the thing is
  described, not located.
- **A question to decide** names each option and what follows from it, in everyday
  words, so it can be answered without opening the repository.

The commit messages and the procedure's docs keep their own terms: they are written for
the runs and for maintainers reading the history.

## Changing the procedure

Changing a step, a stop or a fallback of the procedure (`docs/engine/`, `docs/site/`,
`docs/ui/`, the skills), running the dry runs, and updating Impeccable's detector follow
`plugins/design-harness/docs/maintaining.md`.

**One rule for one demand.** Before a rule is written, look for the one that already wants the same,
in whatever words, and change that one (`maintaining.md` → „A change replaces text").

**A new design ability is shown, and the homepages' text is locked.** A change that gives a run
something new to design, or a new way to design something, lands once the owner has seen one small
example made by the new text and is happy with it; what they turn down is mended in the
instructions, never in the example. Every other change lands on the tests, the rules check and,
for a design rule, the test of it below. How whole sites come out is judged on the owner's own
runs, and a blind comparison (`/trial`) is made only when the owner asks for one
(`maintaining.md` → „What a change is checked by follows from what it does"). The one exception is
the text a new site's homepages are made from, where rules that each looked reasonable twice added
up to flat pages: no change to it lands before the owner has judged it, in such a comparison with
the old text and with a plain request, or has said that it lands without one, and a weak homepage is
first a reason to take text out (`maintaining.md` → „The homepages' text is locked"). After a batch
of such changes, `/land` offers `/calibrate`, the whole plugin against one plain sentence; it runs
only on the owner's yes (`maintaining.md` → „The plugin is compared with a plain sentence").

**The owner's feedback is not copied into a rule.** An example they name stays an example, a sample
they approve is one way to do it, and a flaw in a sample is no verdict on its kind. Nor does a rule
get so loose that the page any model draws unasked would follow it. How feedback is sorted, and how
a design rule is tested both ways before it lands, is in `maintaining.md` → „What the owner says
about a design", „A design rule is tested both ways". The same holds for a session's saved notes:
they record what the owner said about what, not a rule drawn from it.

**A concept the owner names, or a site they like, is followed through the whole run.** „Could the
plugin make a site like this?" and „start considering this" are answered by reading every step the
idea would pass, older passages included, and saying where it would be lost, before anything is
changed; that no rule forbids it is no answer (`maintaining.md` → „A concept the owner names is
followed through the whole run").

Every change reaches `main` through a pull request on GitHub, whoever makes it and from
wherever: a cloud session, or a maintainer's own clone in a local editor. Nobody pushes
`main`, and nobody merges by hand. `/land` brings a branch up to date with GitHub's
`main`, runs the checks on the combined text, pushes the branch, opens its pull request
and turns on auto-merge, which rebases it onto `main` once the tests pass. No commit or
landing walks the dry runs: a scheduled cloud session walks them on `main` once a week with
`/walk`, and lands what it finds as one pull request that merges itself. A pull request
that conflicts with what merged before it is flagged on GitHub, and `/land` run again
resolves it. Sessions that change the plugin at the same time
on one machine each work in a worktree of their own; a session's agreed proposals are
built, side by side where the rules allow, with `/implement`, which lands its lanes into
its own branch and opens one pull request (`maintaining.md` → „Parallel sessions").

## Follow-ups

A follow-up, anything a session would propose doing next, is done in that session or not
at all: nothing is saved to a list for later. Before follow-ups are proposed, at the end of
any piece of work and not only in `/commit`, `/land` and `/implement`, one fresh agent
judges them against `.claude/commands/commit.md` → „Step 7 — The follow-ups". Only the
kept ones are offered, to do now; the dropped ones get one line each with the reason, for
the owner to bring back. `/land`'s offer of `/calibrate` is no follow-up and is not judged. The week's walk runs with nobody to offer them to: it makes the
kept ones in its own pull request (`.claude/commands/walk.md` step 5).
