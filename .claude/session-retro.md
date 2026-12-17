# Retro instructions

## Harness

- **Hooks**: the plugin's own hooks, which guard a consuming project's tool use, are in
  `plugins/design-harness/hooks/`. This repository's settings are in
  `.claude/settings.json`.
- **Checkers**: the plugin-wide tests in `plugins/design-harness/tests/`, plus one test
  next to each tool (`plugins/design-harness/tools/<tool>/<tool>.test.mjs`).
- **Gate runners**: `npm test` in `plugins/design-harness/` and the leak check
  `.git/hooks/pre-push`, which is untracked and runs `tests/no-project-content.test.mjs`.
  `/commit` and `/land` run both.
- **Example check**: `plugins/design-harness/tests/reader-docs.test.mjs`.
- **Commit**: `/commit`. It runs the tests and the leak check first. In the main tree it
  also runs the blind trial and the dry runs.
- **Landing**: `/land`, which brings a worktree's branch onto `main`. It runs the tests,
  the leak check, the trial and the dry runs on the combined text first. `/implement`
  builds lanes and lands each through `/land`.
- **Safety guards**: Claude in Chrome is denied in `.claude/settings.json`; the
  `refuse-chrome` hook does the same in consuming projects. The leak check keeps project
  content out of this public repository. Sessions isolated in a worktree run git as plain,
  separate commands.
- **Agent naming**: a dry-run walk names its agents `Dry-run walk, set <n>`, one per set.
  A blind trial's samples are not agents of the session: since 2026-12-16
  `tests/trial.mjs run` starts each as a clean `claude -p` session named `s<n>` (its
  folder), so they are absent from this session's transcripts, and their cost is only in
  the line `run` prints per sample (`s1	done	5 min, $1.32`). `run` is started in the background, so
  those lines land in the background task's output file, not in a call's result, and the
  profile's „Model calls outside the transcripts" lists nothing for them: add them up from
  that file, or from the result of the call that read it. Compare walks with walks. The walks
  and the samples exist by design (see `plugins/design-harness/docs/maintaining.md`). Each
  walker reads, in full, its set's reading (the common reading, its kind's reading and the
  set's additions, as `tests/dry-runs/sets.mjs` lists them), given as the parts
  `ledger.mjs reading` writes, about 300k tokens. It also reads the shared part of
  `scenarios.md` and its own set's section. That the walks exist is by design. How much
  each walker reads is a cost like any other.
