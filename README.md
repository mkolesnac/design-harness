# design-harness

A Claude Code plugin for design runs on a product's marketing site (and, through its
engine, on product UI): a procedure driven by one profile file, `design-harness.json`,
the capture, measuring and image tools behind one dispatcher, `design-harness`, and the
site skills (`/design-harness:site-init`, `site-look`, `site-improve`, `site-settle`,
`site-facts`, `site-voice`).

This repository is both the plugin and its marketplace:

```
.claude-plugin/marketplace.json   the marketplace "design-harness", one plugin
plugins/design-harness/           the plugin root
```

## Install

From a Claude Code session:

```
/plugin marketplace add mkolesnac/design-harness
/plugin install design-harness@design-harness
```

or from a shell:

```sh
claude plugin marketplace add mkolesnac/design-harness
claude plugin install design-harness@design-harness
```

Claude Code installs the plugin's npm dependencies (`sharp`, `@resvg/resvg-js`) from its
`package-lock.json`. Outside npm the plugin needs, on `PATH`: Node 24 or later, `git`,
`playwright-cli`, the `claude` CLI signed in, `python3` and `ffmpeg` (video only).
Image generation needs `OPENAI_API_KEY` and a fal key (`FAL_KEY` or `~/.config/fal/key`);
without them comps are HTML sketches and pictures fall back as
`docs/site/core.md` → „Build paths" → „Without image generation" says. Check a machine with:

```sh
design-harness doctor
```

A project then needs a profile: run `/design-harness:site-init` in it, and check the
result with `design-harness config check`.

## Pin a version

`plugin.json` carries no `version`: the commit is the version, and a consuming project
pins a tag in its `.claude/settings.json`:

```json
{
  "extraKnownMarketplaces": {
    "design-harness": {
      "source": { "source": "github", "repo": "mkolesnac/design-harness", "ref": "1.0.0" }
    }
  },
  "enabledPlugins": { "design-harness@design-harness": true }
}
```

## Update

Move the pinned `ref` to the new tag, then refresh the marketplace and the plugin:

```sh
claude plugin marketplace update design-harness
claude plugin update design-harness@design-harness
```

Unpinned installs follow the default branch on `marketplace update`.

## Calibration

The copy evaluator (`design-harness evaluate-copy`) is uncalibrated for a language until
the project's `<copy.examplesDir>/<lang>.md` exists (real headings and leads from sites
first written in that language) and a run has compared the evaluator's verdicts with it.
Until then, treat its verdicts in that language as a second opinion, not a gate.

## Develop

```sh
cd plugins/design-harness
npm ci                      # dependencies, from the lockfile
npm test                    # vitest: every lib, tool and the no-project-content rule
```

Try the working copy in a project without installing it, from that project's folder:

```sh
claude --plugin-dir ~/repos/design-harness/plugins/design-harness
```

`bin/design-harness` is on the session's Bash `PATH` there, as it is for an installed
copy. Validate the manifests before tagging:

```sh
claude plugin validate ./plugins/design-harness
claude plugin validate .
```

`CLAUDE.md` holds the rules for changing the plugin.

## License

MIT (`LICENSE`). The vendored skills keep their own licenses, each with a `NOTICE`
beside it: Impeccable under Apache-2.0 (`plugins/design-harness/skills/impeccable/`), the
four Intent skills under CC0-1.0 (`plugins/design-harness/skills/{evaluate,fortify,journey,organize}/`).
