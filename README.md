# design-harness

A Claude Code plugin that makes and improves three things in a project: its marketing
site, its app (the screens its users work in) and its README as GitHub shows it. You
type one of seven commands in Claude Code, with what you want in your own words. Claude
makes the change on a separate branch, checks it against photographs of the page, merges
it into the branch you work on and gives you a link to look at. It pushes nothing.

The plugin brings the procedure (the steps every run takes), the tools for capturing,
measuring and drawing behind one program called `design-harness`, and the commands. A
project holds only its design records: text files that say what the product is and how it
looks. The plugin writes them, and its one small settings file, itself.

**How it works**, in plain words and diagrams: what each command does, what you are asked, what you
see, what happens to a site or a README you already have, and what the plugin keeps in your project.
Read [`plugins/design-harness/docs/how-it-works.md`](plugins/design-harness/docs/how-it-works.md).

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
`package-lock.json`. The machine needs Node 24 or later, `git`, `playwright-cli` and the
`claude` CLI signed in; `ffmpeg` only for video, and `python3` only for the reference
counts in the OpenAI image log.

## Set a project up

There is no setup command. In a Claude Code session at the project's root, ask for what
you want:

```
/design-harness:improve-app the invoice list is heavy
```

or, for a project with no site, no app or no README yet:

```
/design-harness:create-site
/design-harness:create-app an app where freelance translators write and send invoices
/design-harness:create-readme
```

The first time a command is about your site, your app or your README, it sets that one
up before it starts, then goes on with your request. `create-site` also sets up an app
that is there, so the new site can show its screens. It works in an existing project or,
with the three create commands, in an empty one. Setup:

1. **checks the machine** and fixes what it can (the playwright-cli skill, the plugin's
   packages, `ffmpeg` through Homebrew), and stops only on what you must do yourself;
2. **asks for the image keys**, which you paste into one file of your own,
   `~/.config/design-harness/keys.env`, shared by every project on the machine
   (`OPENAI_API_KEY` for comps and renders, `FAL_KEY` for paintings, photographs and
   clips). Claude never reads that file and never asks for a key in the conversation.
   Without the keys, runs draw those pictures in HTML or CSS. For a new app they are not
   asked for, because its pictures are drawn in code;
3. **finds the surfaces** (a surface is one thing design runs work on: your site, your app
   or your README): each folder with a web framework or design records. It asks
   only what it cannot tell from the code, for example whether `packages/app/` is the
   marketing site or the app, or the app's sign-in page when no route names one;
4. **writes the records** of the surface you asked about. A marketing site's come from
   its own pages and a few questions, a new one's from a short interview; `create-site`
   also scaffolds an Astro site where there is none yet. An app's are drafted from its
   code (who uses it, what it is for, its design system as built), and you confirm them.
   A new app's are drafted from what you typed, and `create-app` starts one with React
   and Vite where the project has no framework of its own. A README's are drafted from
   the project;
5. **checks it all and commits what it wrote** on the branch you are on, because a design
   run works on a copy of the project made from a commit. It pushes nothing.

For the same reason, commit your own changes to a page, a screen, the README or your product's
notes before you ask for work on them: a run that finds some uncommitted names the files and
stops before it starts.

Nothing needs configuring, inspecting or validating by hand.

## What a project holds

Its **records**, per surface, under the surface's records folder: by default the
surface's own folder. Setup writes them and the runs keep them up to
date:

```
PRODUCT.md              who it is for, what may be claimed, Voice, the trust list,
                        "What binds every design direction", "The craft bar",
                        "Design-run instructions"
DESIGN.md               the look as built (or the app's design rules), in the DESIGN.md format
IDENTITY.md             marketing sites only: the pages, what every page keeps, what may vary
product-facts.md        the stamp line, what the product does, may claim, never does
audience/personas.md    persona cards
audience/voice.md       optional: the counted voice digest
audience/reader.md      who the test readers read as (other Claudes who read a page fresh)
calibration/            the gallery: README.md and one folder per verdict
copy-examples/<lang>.md native headings and leads, filled by the first run that needs them
copy-examples/interface/<lang>.md
                        native labels and interface sentences, filled likewise
image-styles/           <style>.json and <style>/refs/
```

A README's records are two, in `docs/readme/` by default: its `PRODUCT.md` (who reads
the README, what they must be able to do after reading, what may be claimed, the
pictures it shows) and its `DESIGN.md` (the pictures' light and dark colours and their
fonts), with its pictures beside them in `pictures/`.

Two sections of `PRODUCT.md` are yours to extend:

- **"The craft bar"**: the sites the surface's craft is held to, one URL per bullet,
  with your reason where you have one (`- https://example.com/ — why`). Setup takes the sites
  you name, or takes two that suit the product from the plugin's own list of very well-made ones, names them
  in its report, and records why each suits.
- **"Design-run instructions"**: the project's own rules that every run of the surface
  follows. A bullet binds the whole run; a rule under a heading naming a step
  (`### 3 — Diagnose`) binds that step. It names the project's other files a run must
  read, the accounts an app is captured as, and anything else that is the project's
  alone. A run that learns such a rule offers to write it there.

The project also holds **`design-harness.json`**, written by the plugin and never by
hand. It says where each surface lives, how it is started and its language. Every key,
the records and the plugin's defaults are listed in
`plugins/design-harness/docs/settings.md`.

## The commands

You type these in a Claude Code session in the project. There are no others:

| Command | What it does |
|---|---|
| `/design-harness:create-site` | makes a new marketing site from nothing, every page, on one branch |
| `/design-harness:create-app` | makes a new app's main screens, in a look of their own, working in the browser on sample records. It makes no backend. It leaves an app you have alone |
| `/design-harness:create-readme` | writes a new README for the repository from nothing |
| `/design-harness:improve-site` | typed alone: brings the site back in step with the product, then reviews the whole site and fixes what it finds. With words: does what they ask |
| `/design-harness:improve-app` | typed alone: reviews the whole app and fixes what its screens share. With words: improves the screen they name or describe |
| `/design-harness:improve-readme` | typed alone: corrects what is no longer true in the README and reviews it. With words: does what they ask as well |
| `/design-harness:lessons` | writes what your corrections taught Claude into the records, on your yes |

What follows a command is only words, such as `the price card's text is too small`,
`pricing` or `the yearly price is now $130`. There are no options. If the project has
several sites or apps, name the one you mean.

- **An improve command** keeps the look of what you have. It makes one version of each
  change and never asks you to pick between designs. It is not saved: if it is cut short,
  type it again.
- **A create command** draws a new look. For a site you pick it from three; for an app
  Claude picks it. If there is a site or a README already, it asks whether to stop or to
  discard the old one, and says what would be deleted. An app is never discarded:
  `create-app` stops and names `improve-app`. It saves its work as it goes: type it
  again to go on.

Each run merges its work into your branch once it is finished and checked, just before it
reports. The report says so and gives you a preview link. If the merge can't be made, for
example over an uncommitted change of yours to the same file, the report says why, and the
work stays on the run's own branch. To take a run back, ask Claude to undo it.

`plugins/design-harness/docs/settings.md` → "The commands the skills call" lists the
`design-harness` commands Claude runs on the way. You never type them.

## Upgrading from 6.x

7.0.0 has one command for each thing you can improve, and fewer choices in each. The
settings file stays as it is, and the records need no change. To upgrade:

1. **Finish the runs that are still going**, before you update. 7.0.0 does not go on with an
   improve run that 6.x left unfinished: its branch stays in git, and the work starts over.
   It still offers to continue an unfinished new site or README, but the steps of making one
   have changed, so finish that first too.
2. **Move the pin**, if your project has one ("Pin a version", below), and fetch the new
   version ("Update", below).
3. **Replace the old names** in your project's own files: its commands, skills, agents,
   hooks and scripts, and the "Design-run instructions" in its records. The tables below
   give each old name and its new one. Leave the plugin's own section in `CLAUDE.md` alone:
   the next run that builds something writes it anew.

### The commands

`/design-harness:improve` is gone. Three commands take its place:

| What you typed after `/design-harness:improve` | What you type now |
|---|---|
| nothing, to catch the site and the README up with the product | `/design-harness:improve-site` for the site, and `/design-harness:improve-readme` for the README. Each now also reviews the whole of it, so it takes longer |
| `the yearly price is now $130`, or other news of the product | `/design-harness:improve-site the yearly price is now $130`, which only catches the site up. The README needs its own command |
| `refresh the facts` | nothing of its own: the site's catch-up brings the product facts up to date with the pages |
| `web/pricing the text is too small`, or the words alone | `/design-harness:improve-site pricing the text is too small` |
| `web review the whole design` | `/design-harness:improve-site review the whole site` |
| `web voice <export>` | `/design-harness:improve-site <export>`, with the path of the file |
| `app/invoices it is heavy`, or the words alone | `/design-harness:improve-app /invoices it is heavy` |
| `app`, for the whole app | `/design-harness:improve-app` |
| `readme`, with or without words | `/design-harness:improve-readme`, with the same words or none |

These are gone, and nothing takes their place:

- **Options.** What follows a command is only words now. `--spec`, `--verify` and `auto`
  are gone, from `lessons` too, and so are the spec file, the list of fixes and the unmerged
  branch they gave back. A script, a hook or a command of yours that called the plugin with
  one of them must stop doing so. There is no unattended run any more: a run may ask a
  question and wait for the answer, and it merges what it built.
- **Choosing a look for a site you have.** `settle` is gone, and an improve run no longer
  offers directions to pick from. It keeps the look the site has. For a new look, make a
  new site with `/design-harness:create-site`, which discards the old one.
- **Adding a screen to an app you have.** Ask Claude for the screen as ordinary
  work, then improve it with `/design-harness:improve-app`.

**`create-site` and `create-readme` offer two answers where one exists already**: stop, or
discard it and make a new one. They no longer offer to keep it or to carry its content
over. A discard deletes every page and text, the legal pages included, and the new site
takes nothing from them. Git still has them, and the question lists what would go before you
answer.

An improve command that finds no site, no app or no README names the create command and
stops, where `improve` used to offer to make one.

### The records

- **`IDENTITY.md`**: a first line that starts with `look:` (`open`, or settled) and the lines
  that start with `composition:` mean nothing any more. Runs pass over them. You may delete them
  or leave them.
- **The calibration folder `liked/`** is read as `approved/`. You need not move its pictures.

### The `design-harness` tools

| Gone | Use instead |
|---|---|
| `composite-edit` | nothing. (`composite-masked` stays. It is for clips, not for still pictures) |
| `pw-walk` | nothing. A script of yours that clicked through a page with it can call `playwright-cli` itself |
| `concept-seed --mode operate` and `--mode read` | nothing: it deals layouts for a site's pages only, with `--mode persuade` or `--mode experience` |
| `run start --command improve`, `setup` or `sync` | nothing: only the create commands are saved to go on with. `setup`, `homepage`, `page`, `app` and `readme` are the jobs of one, started with `--part-of <id>` |
| `run start --auto` | nothing |

### The docs

These names no longer work in `design-harness docs path <name>`:

| Gone | Read instead |
|---|---|
| `engine/sync` | `engine/improve`, and `site/sync` for the site's catch-up |
| `site/run`, `site/maintain` | `site/improve` |
| `site/whole-site` | `site/improve` for a review, `site/structure` for a new site's pages |
| `site/settle` | nothing |
| `ui/new-screen` | nothing |
| `ui/operate` | `ui/core` |
| `readme/sync` | `readme/run` |
| `readme/read` | nothing |

### From 5.x or earlier

Each older step up has its own section in the README of the last 6.x version. On the
repository's GitHub page, open "Tags", pick the newest tag that starts with `6.` and read its
README, then come back here.

## Choose how your project gets new versions

Every change to the plugin lands on the `main` branch. Each push to `main` gets a version
tag, such as `7.1.0`, on the newest commit it brings. Nobody makes these tags by hand: a
GitHub workflow (`.github/workflows/tag-version.yml`) runs the plugin's tests on every
push and adds the tag once they pass, and no tag is ever moved once made. The versions are
listed on the repository's GitHub page, under "Tags".

The numbers work like this:

- **The middle number** goes up with every push.
- **The first number** goes up when a push breaks something a project may rely on, which
  is the list "Pin a version" (below) points to. The person who makes such a change
  also writes a section in this README, named after the version it replaces, like
  "Upgrading from 6.x" above. That new section is what tells the workflow to raise the first
  number. The middle number then starts again at 0, as in `7.0.0`.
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
      "source": { "source": "github", "repo": "mkolesnac/design-harness", "ref": "7.1.0" }
    }
  },
  "enabledPlugins": { "design-harness@design-harness": true }
}
```

To follow `main` instead, leave the `"ref"` out.

Your project's own commands, skills, agents and hooks may start the plugin's skills and
call its commands. Keep them to what `plugins/design-harness/docs/settings.md` → "What a
project may rely on" lists. That list covers the seven commands, what a run gives back,
the `design-harness` tools, the doc names, the settings file, the records and the steps
a rule in your records can be filed under. Nothing on it is renamed, removed or given
another meaning within a major version (the first number of the tag), so moving to a
newer tag with the same first number never breaks such a reference. A new major version
comes with an "Upgrading from" section here that names each change. Anything not on the
list, such as a heading or a numbered item inside a procedure doc, or what a design run
does along the way, can change in any release. Don't copy it into your project's files.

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

The copy evaluator (`design-harness evaluate-copy`) is uncalibrated for a language until
the surface's copy examples for it, the record `copy-examples/<lang>.md`, exist (real
headings and leads from sites first written in that language) and a run has compared the
evaluator's verdicts with them. For an app's labels, the file it is calibrated by is
`copy-examples/interface/<lang>.md` (real labels from products first built in that
language). Until then, treat its verdicts in that language as a second opinion, not a
gate.

## Develop

You can work on the plugin in a Claude Code cloud session or in your own clone, in the
terminal or in an editor's Claude Code extension, with any Claude account. Either way,
every change reaches `main` through a pull request on GitHub. Nobody pushes `main`
directly, and nobody merges by hand: GitHub merges each pull request by itself once its
tests pass, and that merge counts as the push that gets a version tag.

### What you need

To work in your own clone, you need write access to this repository on GitHub, and what
an installed plugin needs (see "Install" above): Node 24 or later, `git`, `playwright-cli`
and the `claude` CLI signed in. The tests also need `ffmpeg`. The GitHub CLI, `gh`, signed
in, lets Claude open your pull requests; without it, Claude gives you a link that opens
one. A cloud session has the repository, Node and `ffmpeg` already.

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
- the tools `context`, `concept-seed`, `critique-storage` and `generate-image`, and the
  project resolution they share (`plugins/design-harness/lib/target/project.mjs`),
  ported from Impeccable's engine; each file says what it was derived from and what
  changed;
- the docs rewritten from Impeccable's guides, each saying what it was derived from:
  `plugins/design-harness/docs/engine/assessments.md`, `refuse.md`, `directions.md` and
  `fixes.md`, the "`DESIGN.md`" section of `docs/engine/setup.md`, and the design
  principles of a site's pages (`docs/site/persuade.md`) and of an app's screens (the section
  "An app's screens" of `docs/ui/core.md`).

The methods in `plugins/design-harness/docs/engine/methods.md` are adapted from Intent
(github.com/ghaida/intent, CC0-1.0).
