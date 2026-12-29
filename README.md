# design-harness

A Claude Code plugin that makes marketing sites, and makes and improves two more things in a
project: its app (the screens its users work in) and its README as GitHub shows it. You type one of
six commands in Claude Code, with what you want in your own words. Claude makes the change on a
separate branch, checks it in a browser, merges it into the branch you work on and gives you a link
to look at. It pushes nothing.

The plugin brings the procedure (the steps every run takes), the tools for capturing, measuring and
drawing behind one program called `design-harness`, and the commands. A project holds only the
design records of its app and its README: text files that say what the product is and how it looks.
The plugin writes them, and its one small settings file, itself. Each site it makes is whole in a
folder of its own.

**How it works**, in plain words and diagrams: what each command does, what you are asked, what you
see, what happens to a site, an app or a README you already have, and what the plugin keeps in your
project. Read
[`plugins/design-harness/docs/how-it-works.md`](plugins/design-harness/docs/how-it-works.md).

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
`package-lock.json`. The machine needs Node 24 or later, `git`, `playwright-cli` and the `claude`
CLI signed in. For a README it also needs GitHub's `gh`, signed in; `python3` is used only for the
reference counts in the OpenAI image log.

## Set a project up

There is no setup command. In a Claude Code session at the project's root, ask for what
you want:

```
/design-harness:improve-app the invoice list is heavy
```

or, for a new site, or for a project with no app or no README yet:

```
/design-harness:create-site
/design-harness:create-app an app where freelance translators write and send invoices
/design-harness:create-readme
```

The first time a command is about your app or your README, it sets that one up before it starts,
then goes on with your request. It works in an existing project or, with the three create commands,
in an empty git repository. Setup:

1. **checks the machine** and fixes what it can (the playwright-cli skill, the plugin's packages),
   and stops only on what you must do yourself;
2. **asks for the image key**, for a README: an OpenAI key of your own, which you paste into one
   file, `~/.config/design-harness/keys.env`, shared by every project on the machine
   (`OPENAI_API_KEY`). Claude never reads that file and never asks for a key in the conversation.
   Without the key, and always for an app, pictures are drawn in code;
3. **finds the surfaces** (a surface is one thing design runs keep records of: your app or your
   README): each folder with a web framework or design records. It asks only what it cannot tell
   from the code, for example what a folder is that holds both marketing pages and an app;
4. **writes the records** of the surface you asked about. An app's are drafted from its code (who
   uses it, what it is for, its design system as built), and the report lists what it understood,
   for you to correct. A new app's are drafted from what you typed, and `create-app` starts one with
   React and Vite where the project has no framework of its own. A README's are drafted from the
   project;
5. **checks it all and commits what it wrote** on the branch you are on, because a design
   run works on a copy of the project made from a commit. It pushes nothing.

For the same reason, commit your own changes to a screen, the README or your product's notes before
you ask for work on them: a run that finds some uncommitted names the files and stops before it
starts.

A site needs no such setup. `create-site` checks the machine and the image key, asks a few questions
about your product and builds an Astro site in a new folder of the project.

Nothing needs configuring, inspecting or validating by hand.

## What a project holds

An app's **records**, in the app's own folder by default. Setup writes them and the runs keep them
up to date:

```
PRODUCT.md              who uses it and for what, "What binds every design direction",
                        "The craft bar", "Design-run instructions"
DESIGN.md               the app's design rules, in the DESIGN.md format
calibration/            the gallery: README.md and one folder per verdict
copy-examples/interface/<lang>.md
                        real labels and interface sentences from products first built in the
                        language, filled by the first run that needs them
```

A README's records are two, in `docs/readme/` by default: its `PRODUCT.md` (who reads
the README, what they must be able to do after reading, what may be claimed, the
pictures it shows) and its `DESIGN.md` (the pictures' light and dark colours and their
fonts), with its pictures beside them in `pictures/`.

Two sections of an app's `PRODUCT.md` are yours to extend:

- **"The craft bar"**: the apps yours is measured by, one URL per bullet, with your reason where you
  have one (`- https://example.com/ — why`). It is empty unless you name some.
- **"Design-run instructions"**: the project's own rules that every run of the surface follows. A
  bullet binds the whole run; a rule under a heading naming a step (`### 3 — Diagnose`) binds that
  step. It names the project's other files a run must read, the accounts an app is captured as, and
  anything else that is the project's alone. A run that learns such a rule offers to write it there.

**A site** has no records. Everything that belongs to it is in its own folder, whose `CLAUDE.md`
tells any later Claude session what its pages are for, what is true of the product and which
examples are made up.

The project also holds **`design-harness.json`**, written by the plugin and never by hand. It says
where the app and the README live, how the app is started and in which language each is written.
Every key, the records and the plugin's defaults are listed in
`plugins/design-harness/docs/settings.md`.

## The commands

You type these in a Claude Code session in the project. There are no others:

| Command | What it does |
|---|---|
| `/design-harness:create-site` | makes a new marketing site from nothing, every page, in a folder of its own. Typed again, it makes another beside it |
| `/design-harness:create-app` | makes a new app's main screens, in a look of their own, working in the browser on sample records. It makes no backend. If you have an app, it gives it a new look and keeps what it does |
| `/design-harness:create-readme` | writes a new README for the repository from nothing |
| `/design-harness:improve-app` | typed alone: reviews the whole app and fixes what its screens share. With words: improves the screen they name or describe |
| `/design-harness:improve-readme` | typed alone: corrects what is no longer true in the README and reviews it. With words: does what they ask as well |
| `/design-harness:lessons` | writes what your corrections taught Claude into the records, on your yes |

What follows a command is only words, such as `the invoice list is heavy`, `/invoices` or `a calmer
look`. There are no options. If the project has several apps, name the one you mean.

- **An improve command** keeps the look of what you have. It makes one version of each
  change and never asks you to pick between designs. It is not saved: if it is cut short,
  type it again.
- **A create command** draws a new look. For a site you pick it from three; for an app Claude picks
  it. A site never replaces another: the new one gets its own folder and takes nothing from the old
  one. If there is a README already, the command asks whether to stop or to discard it, and says
  what would be deleted. An app is never discarded: `create-app` gives it a new look, which you see
  on two or three screens before the rest is changed. A create command saves its work as it goes:
  type it again to go on.
- **To change a finished site**, no command is needed. Ask Claude in plain words, such as `the
  yearly price is now $130`.

Each run merges its work into your branch once it is finished and checked, just before it
reports. The report says so and gives you a preview link. If the merge can't be made, for
example over an uncommitted change of yours to the same file, the report says why, and the
work stays on the run's own branch. To take a run back, ask Claude to undo it.

`plugins/design-harness/docs/settings.md` → "The commands the skills call" lists the
`design-harness` commands Claude runs on the way. You never type them.

## Upgrading from 11.x

From 12.0.0 on, `create-site` never touches a website you have: each run makes another one in a
folder of its own. There is no command to improve a website any more. What 11.x wrote for your app
and your README stays as it is.

- **What is different:**
  - `create-site` always makes a new site, in a folder of its own (`site`, then `site-2` and so on).
    It never asks to discard a site you have, and takes nothing from it.
  - `improve-site` is gone. Ask Claude in plain words for a change to a site.
  - A site has no records and no entry in `design-harness.json`. An entry with `"kind": "site"` is
    passed over with a warning, and goes the next time the plugin writes the file. `create-site`
    leaves one notes file in each site's folder instead, its `CLAUDE.md`.
  - These commands are gone: `design-harness app-reel`, `blind-set`, `composite-masked`,
    `craft-bar`, `depth`, `footage`, `glare`, `image`, `lightest-pixel`, `nbsp-diff` and
    `page-mock`. A tool that needs to know a site is given its folder with `--site <folder>`, no
    longer `--surface <name>`.
  - `design-harness blind-read` knows one question by name, `readme`; any other is a file of yours.
    `design-harness evaluate-copy` is always given its `--context` and its `--rules-file`.
    `design-harness discard` and `sync-check` work on a README alone.
  - The names `engine/directions`, `site/copy`, `site/core`, `site/facts`, `site/graphics`,
    `site/improve`, `site/interactive`, `site/look`, `site/page`, `site/pictures`, `site/readings`,
    `site/records`, `site/setup`, `site/sync`, `site/verification` and `site/voice` of
    `design-harness docs path` are gone.
  - The key `FAL_KEY` and the program `ffmpeg` are no longer used.
- **What to change:**
  - If a command, a skill, an agent or a hook of yours names something from that list, take it out.
  - Make `<!-- design-harness:site -->` the first line of the `CLAUDE.md` in the folder of a site
    you have, so that the plugin knows what the folder is; make that file if there is none. Delete
    the section between the two `design-harness:everyday` lines about the site, which still names
    the old command.
- **What you can delete:** the notes an earlier version kept about a site, once you have moved what
  you want to keep into that `CLAUDE.md`. They are the site's `PRODUCT.md`, `DESIGN.md` and
  `IDENTITY.md`, and the `audience`, `calibration` and `image-styles` folders. If you have an app,
  keep its own notes and the file of product facts, which it may use.
- **An unfinished new site** that 11.x saved can't be continued. Finish it before you upgrade, or
  start it fresh.
- **To upgrade:** move the pin to `12.0.0`, if your project has one ("Pin a version", below), and
  fetch the new version ("Update", below).

### From 10.x or earlier

The step from 10.x to 11.x is described in the README of the last 11.x version. On the repository's
GitHub page, open "Tags", pick the newest tag that starts with `11.` and follow "Upgrading from
10.x" in its README, then come back here. That section also says where the steps before it are.

## Choose how your project gets new versions

Every change to the plugin lands on the `main` branch. Each push to `main` gets a version tag, such
as `12.0.0`, on the newest commit it brings. Nobody makes these tags by hand: a GitHub workflow
(`.github/workflows/tag-version.yml`) runs the plugin's tests on every push and adds the tag once
they pass, and no tag is ever moved once made. The versions are listed on the repository's GitHub
page, under "Tags".

The numbers work like this:

- **The middle number** goes up with every push.
- **The first number** goes up when a push breaks something a project may rely on, which is the list
  "Pin a version" (below) points to. The person who makes such a change also writes a section in
  this README, named after the version it replaces, like "Upgrading from 11.x" above. That new
  section is what tells the workflow to raise the first number. The middle number then starts again
  at 0, as in `12.0.0`.
- **The last number** is always 0.

A project chooses one of three ways to take the plugin:

- **Follow `main`.** The project gets every change, a breaking one included, the next
  time Claude Code fetches the plugin ("Update", below). This suits the plugin's
  maintainer and a project whose own files don't call the plugin. A project follows
  `main` when its settings name no version.
- **Pin a version tag.** The project stays on one version until you move it. Pin a tag
  if your project's own commands, skills, agents or hooks call the plugin, so that a
  breaking change reaches the project only when you decide.
- **Pin a commit.** The project stays on one exact commit, named by its full 40-character
  commit ID. Git lets a tag be moved to another commit, even though this repository
  never does so, and a commit ID can't be moved at all. Pin a commit when you want to
  review every change before your project uses it. It needs Claude Code 2.1.324 or
  later.

## Pin a version

`plugin.json` carries no `version` field, so each commit counts as a version of its own.
A project pins a version in its `.claude/settings.json`, with `ref` set to a tag (as
here) or to a full commit ID:

```json
{
  "extraKnownMarketplaces": {
    "design-harness": {
      "source": { "source": "github", "repo": "mkolesnac/design-harness", "ref": "12.0.0" }
    }
  },
  "enabledPlugins": { "design-harness@design-harness": true }
}
```

To follow `main` instead, leave the `"ref"` out.

Your project's own commands, skills, agents and hooks may start the plugin's skills and call its
commands. Keep them to what `plugins/design-harness/docs/settings.md` → "What a project may rely on"
lists. That list covers the six commands, what a run gives back, the `design-harness` tools, the doc
names, the settings file, the records and the steps a rule in your records can be filed under.
Nothing on it is renamed, removed or given another meaning within a major version (the first number
of the tag), so moving to a newer tag with the same first number never breaks such a reference. A
new major version comes with an "Upgrading from" section here that names each change. Anything not
on the list, such as a heading or a numbered item inside a procedure doc, or what a design run does
along the way, can change in any release. Don't copy it into your project's files.

## Update

**A project that follows `main`** can update itself. In a Claude Code session in the
project, run `/plugin`, open the **Marketplaces** tab, select `design-harness` and turn
on auto-update. It is off by default for marketplaces outside Anthropic's own. From then
on, a few minutes into each session, Claude Code fetches the newest version, and the
next session uses it.

**A pinned project** updates when you move its `ref` to a newer tag or commit. Then
refresh the marketplace and the plugin, from a shell in the project:

```sh
claude plugin marketplace update design-harness
claude plugin update design-harness@design-harness
```

The same two commands update a project that follows `main` without auto-update. A new
Claude Code session uses the version they fetched.

## Calibration

The evaluator of an app's labels (`design-harness evaluate-copy --labels`) is uncalibrated for a
language until the app's examples for it, `copy-examples/interface/<lang>.md`, exist (real labels
from products first built in that language) and a run has compared the evaluator's verdicts with
them. Until then, treat its verdicts in that language as a second opinion, not a gate.

## Develop

You can work on the plugin in a Claude Code cloud session or in your own clone, in the
terminal or in an editor's Claude Code extension, with any Claude account. Either way,
every change reaches `main` through a pull request on GitHub. Nobody pushes `main`
directly, and nobody merges by hand: GitHub merges each pull request by itself once its
tests pass, and that merge counts as the push that gets a version tag.

### What you need

To work in your own clone, you need write access to this repository on GitHub, and what an installed
plugin needs (see "Install" above): Node 24 or later, `git`, `playwright-cli` and the `claude` CLI
signed in. The GitHub CLI, `gh`, signed in, lets Claude open your pull requests; without it, Claude
gives you a link that opens one. A cloud session has the repository and Node already.

### Run the tests

From the repository's root:

```sh
cd plugins/design-harness
npm ci                      # dependencies, from the lockfile
npm test                    # vitest: every lib and tool
```

### Try your copy in a project

Run this from the folder of any project you want to try the plugin in. It loads the
plugin from your clone instead of an installed copy:

```sh
claude --plugin-dir <path to your clone>/plugins/design-harness
```

The `design-harness` command is then available to Claude in that session, as it is with an
installed copy.

### Get a change onto `main`

1. Make the change on a branch of its own.
2. In a Claude Code session in this repository, type `/commit`. It runs the tests and the
   other checks `CLAUDE.md` asks for, then commits. If your change lets the plugin design
   something new, Claude first shows you one small example made with it, and corrects the
   change until you are happy with what you see.
3. From the repository's root, check the plugin's two manifest files (the files that
   describe the plugin and its marketplace to Claude Code):

   ```sh
   claude plugin validate ./plugins/design-harness
   claude plugin validate .
   ```

4. Type `/land`. It brings your branch up to date with `main`, runs the checks again,
   pushes the branch, opens the pull request and turns on GitHub's automatic merging
   ("auto-merge") for it.
5. GitHub runs the tests on the pull request and merges it once they pass. It adds your
   commits on top of whatever reached `main` in the meantime ("Rebase and merge").
6. If someone else's change reached `main` first and touched the same lines, your pull
   request can't merge. GitHub shows a conflict, and a comment on the pull request asks
   you to type `/land` again. Claude then combines the two changes, runs the checks again
   and pushes, and the pull request merges by itself. Claude asks you only when the two
   changes truly disagree.
7. After the merge, type `/land` once more. It deletes your branch and its working folder.

`/commit` and `/land` are this repository's own commands, kept in `.claude/commands/`.
They work in the terminal and in an editor's extension alike. `CLAUDE.md` holds the rules
for changing the plugin.

## License

MIT (`LICENSE`). The parts taken from the Impeccable design skill keep its license,
Apache-2.0, with a `NOTICE` that says what was taken and what changed
(`plugins/design-harness/LICENSE-APACHE` and `plugins/design-harness/NOTICE`). They are:

- the page checker, `plugins/design-harness/tools/detect-overlay/detect.js`, Impeccable's
  own file, unchanged;
- the tools `context`, `critique-storage` and `generate-image`, and the
  project resolution they share (`plugins/design-harness/lib/target/project.mjs`),
  ported from Impeccable's engine; each file says what it was derived from and what
  changed;
- the docs rewritten from Impeccable's guides, each saying what it was derived from:
  `plugins/design-harness/docs/engine/assessments.md`, `refuse.md` and `fixes.md`, the last look at
  a finished page (`plugins/design-harness/docs/site/last-pass.md`), the "`DESIGN.md`" section of
  `docs/engine/setup.md`, and the design principles of an app's screens (the section "An app's
  screens" of `docs/ui/core.md`).

The methods in `plugins/design-harness/docs/engine/methods.md` are adapted from Intent
(github.com/ghaida/intent, CC0-1.0).
