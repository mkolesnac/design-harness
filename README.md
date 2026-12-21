# design-harness

A Claude Code plugin for design runs on a product's marketing site, on its product UI
(an app, an internal tool, any screen that is not a marketing page) and on its
repository's README as GitHub shows it. It brings the procedure (the steps every run
takes, the site's, the product UI's and the README's procedures), the
capture, measuring and image tools behind one dispatcher, `design-harness`, and the
skills that run it. A project provides only its design records; the plugin writes its
one small settings file, `design-harness.json`, itself. Nothing in a project's
configuration names a command, a hook or a module of the project's own.

**How it works**, in plain terms and diagrams — the four commands, setup, what a
project keeps, which run a request gets, each step of a run, what it reads and writes,
when the owner is asked: [`plugins/design-harness/docs/how-it-works.md`](plugins/design-harness/docs/how-it-works.md).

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
/design-harness:improve the invoice list is heavy
```

or, for a project with no site yet, or no README yet:

```
/design-harness:create-site
/design-harness:create-readme
```

The first time a command is about your site, your app or your README, it sets that one up
before it starts, then goes on with your request. `create-site` also sets up an app that is there,
so the new site can show its screens. It works in an existing project or, with
the two create commands, in an empty one. Setup:

1. **checks the machine** and fixes what it can (the playwright-cli skill, the plugin's
   packages, `ffmpeg` through Homebrew), and stops only on what you must do yourself;
2. **asks for the image keys**, which you paste into one file of your own,
   `~/.config/design-harness/keys.env`, shared by every project on the machine
   (`OPENAI_API_KEY` for comps and renders, `FAL_KEY` for paintings, photographs and
   clips). Claude never reads that file and never asks for a key in the conversation.
   Without the keys, runs draw those pictures in HTML or CSS;
3. **finds the surfaces** (a surface is one thing design runs work on: your site, your app
   or your README): each folder with a web framework or design records. It asks
   only what it cannot tell from the code, for example whether `packages/app/` is the
   marketing site or the app, or the app's sign-in page when no route names one;
4. **writes the records** of the surface you asked about. A marketing site's come from its
   own pages and a few questions, a new one's from a short interview; `create-site` also scaffolds an Astro site where there is none yet. An app's are
   drafted from its code (who uses it, what it is for, its design system as built), and
   you confirm them. A README's are drafted from the project;
5. **checks it all and commits what it wrote** on the branch you are on, because a design
   run works on a copy of the project made from a commit. It pushes nothing.

For the same reason, commit your own changes to a page, a screen, the README or your product's
notes before you ask for work on them: a run that finds some uncommitted names the files and
stops before it starts.

Setup asks you questions, so an unattended run (`auto`) on a surface that is not set up ends
with one line that says so. Nothing needs configuring, inspecting or validating by hand.

## What a project holds

Its **records**, per surface, under the surface's records folder: by default the
surface's own folder. Setup writes them and the runs keep them up to
date:

```
PRODUCT.md              who it is for, what may be claimed, Voice, the trust list,
                        "What binds every design direction", "The craft bar",
                        "Design-run instructions"
DESIGN.md               the look as built (or the app's design rules), in the DESIGN.md format
IDENTITY.md             marketing sites only: the look's mode, the pages, fixed and open
product-facts.md        the stamp line, what the product does, may claim, never does
audience/personas.md    persona cards
audience/voice.md       optional: the counted voice digest
audience/reader.md      the blind readers' persona paragraphs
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
  you name, or finds well-made ones and picks three for you to check in its list, and records
  each without a reason.
- **"Design-run instructions"**: the project's own rules that every run of the surface
  follows. A bullet binds the whole run; a rule under a heading naming a step
  (`### 3 — Diagnose`) binds that step. It names the project's other files a run must
  read, the accounts an app is captured as, and anything else that is the project's
  alone. A run that learns such a rule offers to write it there.

The project also holds **`design-harness.json`**, written by the plugin and never by
hand. It says where each surface lives, how it is started and its language. Every key,
the records and the plugin's defaults are listed in
`plugins/design-harness/docs/settings.md`.

## The skills

From a Claude Code session in the project:

| Skill | What it does |
|---|---|
| `/design-harness:create-site` | makes a new marketing site in one go: sets it up where it isn't, then builds every page on one branch, merged into yours when it reports |
| `/design-harness:create-readme` | writes a new README for the repository: sets it up where it isn't, then writes it on a branch merged into yours when it reports |
| `/design-harness:improve` | typed alone: brings the marketing site and the README back in step with the app, correcting, removing or adding what changed on the pages, in the README and in the product facts, on a branch merged into yours when it reports. With a request: every design run, on the site, the product UI or the README: say what is wrong, or name a page or a screen. It sets up what you ask about first, where it isn't (above), and offers to create a site or a README you ask about and don't have |
| `/design-harness:lessons` | files the session's design lessons (the runs' and every change asked for after them) into the records, on your yes |

`/design-harness:improve` with no request is a catch-up, below. For a design run it takes a
scope, named by the surface or by `site`, `app` or `readme` (`web/pricing`, `site/pricing`,
`app/invoices`; for the whole site or README, `web review the whole
design`; for the whole app, `app` alone, which asks which part to review when the app has a
second area with its own menu, or a route the app does not have yet, with a note that
describes the new screen) and a note in your
words — or the note alone ("the price card's text is too small"), and it finds the page
or screen. It picks what the run does: on a site whose look is still open, three design
directions; once you have settled the look, a page rework, fixes, a section, a picture,
the structure; on the README (`readme`), the README rewritten for its first reader, with
its pictures in GitHub's light and dark mode. It also takes `auto` as its last word for
an unattended run, and, on a site or a product UI:

- `--spec <file>`: design the change and write its spec for the project's own planning
  to build, building nothing;
- `--verify <spec file>`: check a build made from that spec and report its fixes without
  making them.

A script can start an unattended run with Claude Code's non-interactive mode, `claude -p`.
Such a run needs `CLAUDE_CODE_PRINT_BG_WAIT_CEILING_MS=0` in its environment. A run hands
its longer steps to helper agents, and by default Claude Code stops a helper agent that
the run is still waiting on after ten minutes. Drawing the directions or building a page
takes longer, so the run would end without a result. The same holds for
an unattended catch-up, `/design-harness:improve auto`, below.

Three notes ask it for work on a site's records rather than a design: `settle` (whether to
settle the look or a page, asked by a run at its end anyway), `refresh the facts` (the
product facts alone brought up to date with the product, line by line on your yes; a
catch-up does it together with the pages), and `voice <export…>` (what customers said, counted into the voice
digest).

`/design-harness:create-site` and `/design-harness:create-readme` need nothing after them. Each
makes the one thing its name says and nothing else; words after it describe the product. Where
you have one already, it asks whether to improve it, replace it with a new one, or leave it. A
README of a title and a line or two counts as none, and so does a site that is only the starter
page. The README is the one at the repository's root, for the whole repository. Replacing a site
starts its text and its look over, keeps its folder, its technology and how it is published, asks
you which pages stay, and leads old addresses to the new pages.

For a new site you check what setup found and drafted, in one list, then pick the homepage's
message and one of three looks, together. Claude takes its own pick for pictures and screens it
draws in several versions. Once the homepage is built, the look is kept, and each other page is
built by itself in that look; you see all of them at the end. A new README asks little beside setup's
questions. Typing either command again after a break asks whether to continue where it stopped or
start fresh.

**A catch-up** is `/design-harness:improve` with nothing after it, or with the name of a
site or a README alone. News of the product, such as "the yearly price is now $130", starts one too. It asks,
in one go, only what the code can't answer: whether to take down a page or a customer's quote about a feature that is gone, redraw a picture,
or a part of the page visitors can use, that shows the old app, or redesign a page to give a new feature a place of its own. In the README it corrects what the code no
longer bears out, asking nothing. It takes `auto` too.

A run that builds works in its own git worktree, commits on its branch, merges that branch
into the one your project has checked out, and ends with the branch's name, whether it merged
and a preview link. It never pushes. Under `auto` it merges nothing. When you say the work is done, the run
files its lessons through `lessons`. If you go on changing the design afterwards,
run `/design-harness:lessons` before ending the session. A surface's name limits
it to that surface; `auto` lists the lessons without writing them. A project's own
end-of-session command may run it too.

Behind the skills is one command, `design-harness`, which only Claude calls. It covers the
settings, the machine check, and the capture, measuring, blind-reading and image tools:
`plugins/design-harness/docs/settings.md` → "The commands the skills call".

## Upgrading from 5.x

In 6.0.0 a run you start merges its work for you. Before, a run that built something ended
on a branch of its own and left the merge to you. Now, when it is finished and checked, it
merges that branch into the branch your project has checked out, and then reports. The report
says "Merged", with the run's branch and yours, or why it could not merge, in which case the run's
branch keeps the work as before. Changes you ask for after the report are merged the same
way, and when you say the work is done, the run's worktree is deleted, since everything on it is
in your branch; the run's branch stays, merged. Nothing is pushed: the merge stays on your computer until you push it. To take a run's
work back, ask Claude to undo the merge, or revert the run's commits: where your branch had not
moved, the merge is a fast-forward and makes no merge commit of its own.

A run under `auto` still merges nothing: it ends on its branch, with its commits, for
whatever started it.

The session you type a command in now hands the work to helpers: each job (a setup, a
design run, a page of a new site) is done by another Claude in the background, and your
session only passes on their questions, sheets and reports. What you type, the questions
you are asked and the reports you get are unchanged; the session you type in stays small,
so each answer costs less. Where the helpers can't start other agents of their own, as in a
cloud session, the command runs in your session as before.

To upgrade:

1. **Move the pin**, if your project has one ("Pin a version", below), and fetch the new
   version ("Update", below).
2. **Drop your own merge step**, if your project's own commands or notes merge a run's
   branch after it reports: the run has already merged it. Where they rely on a run's work
   staying off your branch, or on its branch staying after the work is done, start those
   runs with `auto`, which asks nothing, takes each recommended option and leaves the branch.

## Upgrading from 4.x

Impeccable is an open-source design skill for Claude Code. Earlier versions of this
plugin downloaded parts of it and ran them. In 5.0.0, the plugin no longer downloads,
starts or reads anything of Impeccable. The design guidance it took from Impeccable was
already the plugin's own text; now the last tools are too. The automated page check (the detector) is a script
the plugin carries: it runs in the browser on your pages, and nothing is downloaded the
first time. On every page it skips the check that calls some colour palettes typical of
AI-made pages, since the look you pick decides your colours. On an app's screens it also
skips two checks that are meant for marketing pages: fonts that are too common, and
spacing that never varies. The source-file scan that ran beside it is gone. A `.impeccable/config.json`
that switched some of the detector's checks off is no longer read: to switch checks off
now, name them in the "Design-run instructions" of your project's `PRODUCT.md`.

Your settings file and your project's notes are unchanged. A design run before 5.0.0
left two kinds of working files in a `.impeccable/` folder: its saved critiques (the
judgements a run made of your pages) and its dealt hands (the record of which layouts a
run drew at random to show you). Nothing reads them any more, and the folder can be
deleted, as can `~/.impeccable/` in your home folder. The new ones go in a
`.design-harness/` folder.

To upgrade:

1. **Move the pin**, if your project has one ("Pin a version", below), and fetch the new
   version ("Update", below).
2. **Rename what your own files call**, if your project's own commands, notes or scripts
   call the plugin's tools by name:

| 4.x | 5.0.0 |
|---|---|
| `design-harness impeccable context` | `design-harness context` |
| `design-harness impeccable concept-seed` | `design-harness concept-seed` |
| `design-harness impeccable critique-storage` | `design-harness critique-storage` |
| `design-harness impeccable generate-image` | `design-harness generate-image` |
| `design-harness impeccable detect`, `live-server` | `design-harness detect-overlay`, which checks the pages of a running site |
| `design-harness impeccable surface-brief`, `engine-probe` | none: removed, with no replacement |
| `IMPECCABLE_CRITIQUE_META` | `DESIGN_HARNESS_CRITIQUE_META` |
| a `.impeccable/` line in `.gitignore` | not needed; it may stay |

A design run notes each random draw of layouts by a short code (`seed:` and 16 letters
and digits), so that a later run can draw again from the same starting point. A code
noted before 5.0.0 no longer works, so a run that resumes such a draw starts a new one.

## Upgrading from 3.x

In 4.0.0, `/design-harness:improve` with no request brings your site and your README up to
date with your app, and `/design-harness:sync`, which did that, is gone. So is
`/design-harness:init`: `improve`, `create-site` and `create-readme` set up what you ask about themselves. The
settings file and your project's notes are unchanged. The short section the plugin keeps in
each surface's `CLAUDE.md` still names the old command: the next `improve` that builds
something rewrites it, in a commit of its own on its branch.

To upgrade:

1. **Move the pin**, if your project has one ("Pin a version", below), and fetch the new
   version ("Update", below).
2. **Rename what your own files call**: your project's own commands, skills, agents and
   hooks that start the plugin's skills. `<site>` and `<readme>` stand for your surfaces'
   names.

| 3.x | 4.0.0 |
|---|---|
| `/design-harness:sync` | `/design-harness:improve`, which covers the README too |
| `/design-harness:sync <site>` | `/design-harness:improve <site>` |
| `/design-harness:sync auto` | `/design-harness:improve auto` |
| `/design-harness:sync the yearly price is now $130` | `/design-harness:improve the yearly price is now $130` |
| `/design-harness:improve <site>`, a design run on the whole site | `/design-harness:improve <site> review the whole design` |
| `/design-harness:improve <readme>`, a README run | `/design-harness:improve <readme> review the whole design` |
| `/design-harness:improve` alone, which asked what to improve | say what to improve after the command |
| `/design-harness:init` | nothing to run first: `/design-harness:improve <what you want>` for a site, an app or a README that is there, `/design-harness:create-site` or `/design-harness:create-readme` for one that isn't |
| `/design-harness:init <folder> <brief file>` | `/design-harness:create-site`, followed by the folder and the file in your own words |
| `/design-harness:init auto` | none: setup asks you questions |
| `/design-harness:impeccable`, `evaluate`, `fortify`, `journey`, `organize` | no longer commands: ask `/design-harness:improve` |

A single page or screen (`/design-harness:improve <site>/pricing`), a request in words, the
whole app (`/design-harness:improve <app>`), `--spec` and `--verify` work as before.

## Upgrading from 2.x

In 3.0.0, every design run starts from one skill, `/design-harness:improve`. It finds
the surface you mean (a surface is your marketing site or your product's app, each named
in the settings file, for example `web` and `app`) and runs the site's procedure or the
app's. The other 2.x skills became notes you give it. The settings file is unchanged
(its version is still 2), and so are the tools behind the skills.

To upgrade:

1. **Move the pin.** In your project's `.claude/settings.json`, change `"ref": "2.0.0"` to
   `"ref": "3.0.0"` ("Pin a version", below).
2. **Fetch the new version**, from a shell in your project:

   ```sh
   claude plugin marketplace update design-harness
   claude plugin update design-harness@design-harness
   ```

3. **Run `/design-harness:init` once** (the setup command 3.x had; 4.0.0 has none), in a Claude Code session at the
   project's root. It
   rewrites the short section it keeps in each surface's `CLAUDE.md` (the everyday
   section, which tells every session how to work on that surface), and asks only what it
   cannot detect. Commit what it writes.
4. **Rename what your own files call.** Your project's own commands, skills, agents and
   hooks may start the plugin's skills or call its commands ("Pin a version"). Replace
   each old name with its new one. `<site>` and `<app>` stand for your surfaces' names,
   as `config show` prints them, and every skill keeps its `auto`, `--spec` and
   `--verify`.

| 2.x | 3.0.0 |
|---|---|
| `/design-harness:site-init` | `/design-harness:init`, which also sets up a product's app |
| `/design-harness:site-look` | `/design-harness:improve <site>`: while the look is still open, it draws new design directions itself; once you have settled it, add the note `new design language` |
| `/design-harness:site-improve` | `/design-harness:improve <site>[/<page>]` |
| `/design-harness:ui-improve` | `/design-harness:improve <app>[/<route>]` |
| `/design-harness:ui-improve <app>@<start route>` | `/design-harness:improve <app>` with a note that names the part of the app with its own menu (a second area, such as a team's view); init records it |
| `/design-harness:site-settle` | `/design-harness:improve <site> settle` |
| `/design-harness:site-facts` | `/design-harness:improve <site> refresh the facts` |
| `/design-harness:site-voice` | `/design-harness:improve <site> voice <export…>` |
| `design-harness config check` | `design-harness config show`, which checks the settings first |
| `design-harness docs list` | no command: the doc names are listed in the plugin's `docs/settings.md` → "What a project may rely on" |
| `design-harness docs path ui/shell` | `design-harness docs path ui/second-area` |

New in 3.0.0: `/design-harness:lessons` files a session's design lessons into your
project's records, on your yes; and the plugin's `docs/settings.md` → "What a project
may rely on" lists every name your files may use, which changes only in a release like
this one.

## Upgrading from 1.x

2.0.0 has no extension points: no project hooks, no project modules, no project
commands in the configuration (the plugin's own hooks, which guard Claude's tool use,
stay), and the settings file is the plugin's to write. After updating, the
first step of any design run rewrites the settings. It
keeps the old profile as
`.design-harness/design-harness.v1.json`, carries over what still applies (the
surfaces, a URL command, the record paths), and prints what it dropped and where each
value belongs now — the craft bar's sites and `siteRules` into `PRODUCT.md`, every hook
replaced by built-in behaviour. Moving those values into the records is the owner's.
The full table of what each 1.x key and extension point became:
`plugins/design-harness/docs/settings.md` → "Every 1.0.0 profile key, and what it
became" and "What 1.0.0's extension points became".

## Choose how your project gets new versions

Every change to the plugin lands on the `main` branch. Each push to `main` gets a version
tag, such as `3.1.0`, on the newest commit it brings. Nobody makes these tags by hand: a
GitHub workflow (`.github/workflows/tag-version.yml`) runs the plugin's tests on every
push and adds the tag once they pass, and no tag is ever moved once made. The versions are listed on the repository's GitHub page, under
"Tags".

The numbers work like this:

- **The middle number** goes up with every push.
- **The first number** goes up when a push breaks something a project may rely on, which
  is the list "Pin a version" (below) points to. The person who makes such a change
  also writes an "Upgrading from 3.x" section in this README, like the "Upgrading from"
  sections above. That new section is what tells the workflow to raise the first
  number. The middle number then starts again at 0, as in `4.0.0`.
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
      "source": { "source": "github", "repo": "mkolesnac/design-harness", "ref": "3.1.0" }
    }
  },
  "enabledPlugins": { "design-harness@design-harness": true }
}
```

To follow `main` instead, leave the `"ref"` out.

Your project's own commands, skills, agents and hooks may start the plugin's skills and
call its commands. Keep them to what `plugins/design-harness/docs/settings.md` → "What a
project may rely on" lists. That list covers the skills and their arguments, what a run
gives back, the commands, the doc names, the settings file, the records and the steps a
rule in your records can be filed under. Nothing on it is renamed, removed or given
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
   other checks `CLAUDE.md` asks for, then commits.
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
  principles of apps, sites and documents (`docs/ui/operate.md`, `docs/site/persuade.md`,
  `docs/readme/read.md`).

The methods in `plugins/design-harness/docs/engine/methods.md` are adapted from Intent
(github.com/ghaida/intent, CC0-1.0).
