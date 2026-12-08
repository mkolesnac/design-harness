# design-harness

A Claude Code plugin for design runs on a product's marketing site and on its product
UI — an app, an internal tool, any screen that is not a marketing page. It brings the
procedure (the steps every run takes, the site's and the product UI's procedures), the
capture, measuring and image tools behind one dispatcher, `design-harness`, and the
skills that run it. A project provides only its design records; the plugin writes its
one small settings file, `design-harness.json`, itself. Nothing in a project's
configuration names a command, a hook or a module of the project's own.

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
`playwright-cli` with its skill (`playwright-cli install --skills --global`), the
`claude` CLI signed in, `python3` and `ffmpeg` (video only).
Image generation needs `OPENAI_API_KEY` and a fal key (`FAL_KEY` or `~/.config/fal/key`);
without them comps are HTML sketches and pictures fall back as
`docs/site/core.md` → „Build paths" → „Without image generation" says. Check a machine with:

```sh
design-harness doctor
```

A new marketing site starts with `/design-harness:site-init`, which writes its records
and has `design-harness setup` write the settings. In a project that already has its
records, any skill's first step runs `setup` where the settings file is missing; or run
it yourself:

```sh
design-harness setup          # detect the surfaces, confirm each, write design-harness.json
design-harness config check   # validate it and every record it points to
```

## What a project provides

Its **records**, per surface, under the surface's records folder (by default the
surface's own folder; any record may live elsewhere, and the settings file then names
its path):

```
PRODUCT.md              who it is for, what may be claimed, Voice, the trust list,
                        „What binds every design direction", „The craft bar",
                        „Design-run instructions"
DESIGN.md               the look as built (or the app's design rules), Impeccable's format
IDENTITY.md             marketing sites only: the look's mode, the pages, fixed and open
product-facts.md        the stamp line, what the product does, may claim, never does
audience/personas.md    persona cards
audience/voice.md       optional: the counted voice digest
audience/reader.md      the blind readers' persona paragraphs
calibration/            the gallery: README.md and one folder per verdict
copy-examples/<lang>.md native headings and leads, filled by the first run that needs them
image-styles/           <style>.json and <style>/refs/
```

Two sections of `PRODUCT.md` are the plugin's:

- **„The craft bar"** — the sites the surface's craft is held to, one URL per bullet,
  each with the owner's reason (`- https://example.com/ — why`).
- **„Design-run instructions"** — the project's own rules every run of the surface
  follows: a bullet binds the whole run, a rule under a heading naming a step
  (`### 3 — Diagnose`) binds that step. It is where a project names the other files of
  its own a run must read (its product principles, its component library's rules), the
  accounts a product UI is captured as, and anything else that is the project's alone.
  A run that learns such a rule offers to write it there.

What each record holds, who writes it and what happens without it:
`plugins/design-harness/docs/settings.md` → „The records".

## The settings file

`design-harness.json` at the project root says where each surface lives, how to start
it, and its language — nothing else. It is written by `design-harness setup` (and by any
skill's first step that finds it missing, version 1, or pointing at a path that is
gone), which detects every value, shows each surface to the owner to confirm or correct,
and writes the file. It is never edited by hand: a correction is an answer to setup's
question, and setup rewrites the file.

```json
{
  "version": 2,
  "surfaces": {
    "web": {
      "kind": "site", "root": "site", "records": "site", "recordPaths": {},
      "start": "npm --prefix site run dev -- --port {port}",
      "url": "http://localhost:{port}", "urlCommand": null,
      "language": "en",
      "checks": ["npm --prefix site run check", "npm --prefix site test", "npm --prefix site run build"],
      "signIn": null
    },
    "app": {
      "kind": "ui", "root": "app", "records": "app", "recordPaths": {},
      "start": "npm --prefix app run dev -- --port {port}",
      "url": "http://localhost:{port}", "urlCommand": null,
      "language": "en",
      "checks": ["npm --prefix app test"],
      "signIn": "/login"
    }
  }
}
```

A surface of kind `site` is a marketing site; every other surface is `ui`. Viewports,
caps and every other value are the plugin's defaults. Every key, the defaults and how
setup detects each value: `plugins/design-harness/docs/settings.md`. A file without
`"version": 2` — design-harness 1.x's hand-written profile — is refused; `setup`
replaces it (below, „Upgrading from 1.x").

## The commands

The skills, from a Claude Code session in the project:

| Skill | What it does |
|---|---|
| `/design-harness:site-init` | starts a new marketing site: the owner's interview, the records, a scaffold where there is no site, the settings |
| `/design-harness:site-look` | explores the site's design language: the page's arguments, three directions, the picked one built |
| `/design-harness:site-improve` | improves a page or the whole site: a page rework, fixes, a section, a picture, the structure |
| `/design-harness:site-settle` | asks whether to settle the look or a page, and writes the answer into the records |
| `/design-harness:site-facts` | brings the product facts up to date with the product, on the owner's yes |
| `/design-harness:site-voice` | counts the customers' voice from an export into the voice digest |
| `/design-harness:ui-improve` | improves a screen of the product UI, the whole surface's design vocabulary, or a second shell (`app@/team`) |
| `/design-harness:design-lessons` | files the session's design lessons — the runs' and every change asked for after them — into the records, on the owner's yes |

A run takes a scope (`web/pricing`, `app/invoices`, a surface alone for the whole site
or surface), a note in the owner's words, and `auto` as its last word for an unattended
run. `site-improve` and `ui-improve` also take `--spec <file>` — design the change and
write its spec for a project's own planning to build, building nothing — and
`--verify <spec file>`, which checks a build made from that spec and reports its fixes
without making them. A run that builds works in its own git worktree, commits on its
branch, and ends with the branch's name and a preview link; it never merges. When the
owner says the work is done, the run files its lessons through `design-lessons`; an
owner who goes on changing the design afterwards runs `/design-harness:design-lessons`
before ending the session (a surface's name limits it to that surface; `auto` lists
the lessons without writing them), and so may a project's own end-of-session command.

The CLI, `design-harness <command>`:

- `setup` — detect the surfaces, confirm them, write `design-harness.json`;
- `config show` / `config check` — the resolved settings; their validation;
- `doctor` — the machine's prerequisites, and the settings file's state;
- `docs path <name>` / `docs list` — a plugin doc's absolute path;
- `login <surface>` — sign in to a `ui` surface once and save the browser state for this
  tree, which the capture tools then load (credentials are never stored);
- the tools — capture, measure, walk, read blind, make pictures: `design-harness help`
  lists them, and `design-harness <tool> --help` prints each one's usage.

## Upgrading from 1.x

2.0.0 has no extension points: no hooks, no project modules, no project commands in
the configuration, and the settings file is the plugin's to write. After updating, run
`design-harness setup` in the project. It keeps the old profile as
`.design-harness/design-harness.v1.json`, carries over what still applies (the
surfaces, a URL command, the record paths), and prints what it dropped and where each
value belongs now — the craft bar's sites and `siteRules` into `PRODUCT.md`, every hook
replaced by built-in behaviour. Moving those values into the records is the owner's.
The full table of what each 1.x key and extension point became:
`plugins/design-harness/docs/settings.md` → „Every 1.0.0 profile key, and what it
became" and „What 1.0.0's extension points became".

## Pin a version

`plugin.json` carries no `version`: the commit is the version, and a consuming project
pins a tag in its `.claude/settings.json`:

```json
{
  "extraKnownMarketplaces": {
    "design-harness": {
      "source": { "source": "github", "repo": "mkolesnac/design-harness", "ref": "2.0.0" }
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
the surface's copy examples for it, the record `copy-examples/<lang>.md`, exist (real
headings and leads from sites first written in that language) and a run has compared the
evaluator's verdicts with them. Until then, treat its verdicts in that language as a
second opinion, not a gate.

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
