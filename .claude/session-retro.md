# Retro instructions

## Harness

- **Hooks**: the plugin's own hooks, which guard a consuming project's tool use, are in
  `plugins/design-harness/hooks/`. This repository's settings are in
  `.claude/settings.json`.
- **Checkers**: the plugin-wide tests in `plugins/design-harness/tests/`, plus one test
  next to each tool (`plugins/design-harness/tools/<tool>/<tool>.test.mjs`).
- **Gate runners**: `npm test` in `plugins/design-harness/`, run by `/commit` and `/land`,
  and again on GitHub for every pull request and every push to `main`
  (`.github/workflows/test.yml`); `main`'s ruleset requires it before a merge, and a
  commit on `main` is tagged only once it passes.
- **Example check**: `plugins/design-harness/tests/reader-docs.test.mjs`.
- **Commit**: `/commit`. It runs the tests and reads the staged diff for project content
  first. In the main tree it also makes the showcase a new design ability
  needs and runs the rules check.
- **Landing**: `/land`, which rebases a branch onto GitHub's `main`, runs the tests, the
  rules check and any showcase on the combined text, pushes the branch and opens its pull
  request with auto-merge on, which merges it once the tests pass;
  `.github/workflows/conflicts.yml` flags one that conflicts. `/implement` builds lanes, lands each into its own branch
  through `/land --into`, and opens one pull request.
- **Safety guards**: Claude in Chrome is denied in `.claude/settings.json`; the
  `refuse-chrome` hook does the same in consuming projects. `/commit` and `/land` read each
  diff for project content, to keep it out of this public repository. Sessions isolated in a worktree run git as plain,
  separate commands.
- **Agent naming**: the week's dry-run walk (`/walk`, run by a scheduled cloud session
  once a week on `main`) names its agents `Dry-run walk, set <n>`, one per set.
  A showcase's example is made by one agent of the session per round. A blind trial is made
  only when the owner asks for one (`/trial`); its samples are not agents of the session: since 2026-12-16
  `tests/trial.mjs run` starts each as a clean `claude -p` session named `s<n>` (its
  folder), so they are absent from this session's transcripts, and their cost is only in
  the line `run` prints per sample (`s1	done	5 min, $1.32`). `run` is started in the background, so
  those lines land in the background task's output file, not in a call's result, and the
  profile's „Model calls outside the transcripts" lists nothing for them: add them up from
  that file, or from the result of the call that read it. `/calibrate` starts six such sessions
  (`tests/calibrate.mjs run`) and prints what all of them cost together. Compare walks with walks. The walks
  and the samples exist by design (see `plugins/design-harness/docs/maintaining.md`). Each
  walker reads, in full, its set's reading (the common reading, its kind's reading and the
  set's additions, as `tests/dry-runs/sets.mjs` lists them), given as the parts
  `ledger.mjs reading` writes, about 300k tokens. It also reads the shared part of
  `scenarios.md` and its own set's section. That the walks exist is by design. How much
  each walker reads is a cost like any other.
