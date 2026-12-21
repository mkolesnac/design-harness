---
name: improve
description: "Use when the owner of a project asks how a page of its marketing site, a screen of its product UI or its README should look, read or work, or reports a design problem with one („the homepage doesn't convince\", „the invoice list is heavy\"): a page, screen, section or picture, the whole design, new directions for the site's look, a new screen; --spec writes the change's spec, --verify checks its build. Typed alone, it brings the site and the README back in step with the product: also when they say one is out of date, or tell a fact that changed („the yearly price is now $130\"). Also to settle the site's look or a page, refresh the product facts, or count what customers said from an export. It sets the surface up first where it isn't: also when they ask to set design-harness up. Not for building a feature, a component or an app screen whose design the request does not ask for, nor a token fix or dictated copy: those are built directly. On a site, a new page and new copy stay a design run's."
argument-hint: "[site | app | readme | <surface>][/<page or route>] [note…] [--spec <file> | --verify <spec file>] [auto]"
---

# /design-harness:improve

**The session this command is typed in conducts it, and runs none of it.** It reads
`docs/engine/conduct.md` (`design-harness docs path engine/conduct` prints its path) and
follows it, and reads nothing more of this file: each job of the command is done by a deputy, a
background agent that reads this file and follows it (`docs/engine/deputy.md`). A deputy, or a
session the conductor's doc sends back to this file, reads on from here.

Take what the owner says about the product's site or UI, or the repository's README —
„the homepage doesn't convince", „the invoice list is heavy", „the README is a wall of
text", or just a page or a screen — and carry it to a
verified result. Typed with nothing to say, it brings what exists back in step with the
product instead: **a sync** (below, „A sync, or a design run"). This skill is the one way
into both: it reads the arguments, checks the settings, picks the surface, and hands the
run to the procedure of the surface's kind, which routes it from there (below, „Step 0 —
the settings, the surface and the route"). A design run asks the owner which surface only where the project has several
surfaces and no word picks one, then a setup's questions where that surface is not set up yet (below,
„A surface not set up yet"), and after that only at the stops its procedure lists; the rest
it settles on its own recommendation (`docs/engine/steps.md` → 4).

**Where things are.** This skill belongs to the `design-harness` plugin, whose root is
`${CLAUDE_PLUGIN_ROOT}`. Every `docs/…`, `skills/…` and `agents/…` path in this file and
in the docs it names is under that root: read `docs/site/run.md` as
`${CLAUDE_PLUGIN_ROOT}/docs/site/run.md`, and hand an agent a doc by the absolute path
`design-harness docs path <name>` prints (`design-harness docs path site/run`;
`design-harness help` prints the root on its last line). Every tool is called as
`design-harness <tool>` — the plugin's `bin/` is on the Bash PATH — with `--surface <s>`
where it takes one (`docs/engine/steps.md` → 2), never by a path into the plugin.

**Use it for:** any question about how a page of the site or a screen of the product
looks, reads or works — how intuitive or easy to use a screen is included —, a rework,
a new page of the site, a new screen designed from a brief, a new picture, the site's look, a surface's design vocabulary,
the README rewritten or given pictures; the site and the README brought up to date with a
product that has changed; and three tasks on a site's records the owner asks for (below, item 4).
A surface that is not set up yet is set up first, by the run itself (below, „A surface not set
up yet"). **Not
for:** a
sweep of many pages or screens for conformance to a rule, which is not a design run; a
token fix or a line of copy the owner dictated, which is made directly; building a
feature, a component or a product UI's screen whose design the request does not ask for,
which is built directly within the surface's records, as the everyday section of its
`CLAUDE.md` says (`docs/settings.md` → „The everyday section of a surface's
`CLAUDE.md`"; on a site, a new page and new copy stay a design run's); filing a session's lessons
outside a run, which is `/design-harness:lessons`'s; making a site that is still its
starter page, in one go, or a new one in place of the site that is there, which is
`/design-harness:create-site`'s; making a README where there is none and the settings name no surface for it, or a new
one in place of the README that is there, which is `/design-harness:create-readme`'s (each starts this skill for each of its runs).

## Arguments

`[site | app | readme | <surface>][/<page or route>] [note…] [--spec <file> | --verify <spec file>] [auto]`

- **A first word that names a surface** — a key of the settings' `surfaces`, alone or
  followed by `/<page>` (a site) or `/<route>` (a product UI) — is the
  run's surface and scope; the scope after the surface's name is read by the surface's
  procedure (`docs/site/run.md` → „The scope"; `docs/ui/run.md` → „The scope";
  `docs/readme/run.md` → „The scope": a README is one page).
- **`site`, `app` or `readme`** as the first word (its case ignored), where no key of
  `surfaces` is spelled so, stands for the project's surface of kind `site`, `ui` or
  `readme`, alone or with `/<page>` or `/<route>` as a key has it; every „surface named"
  below and in the docs is named so too. Where the project has several of the kind, a sync
  covers each of them, and a design run picks among them alone (item 3). `readme` also stands
  for a README that is there and no surface yet (below, „A surface not set up yet"). Where the
  settings have none of the kind, it is looked for in the project (step 0, item 2); where there is
  none, the run offers to make a site, or a README where
  the project root holds no README file (`defaults.readme.file`, its case ignored) (below, „A site
  or a README that is not there"); for an
  app, it says in one line that a run finds it once its code is there, and ends.
- **A first word that only opens a sentence** is part of the note, a key or a plain word
  alike, where the sentence speaks of another surface („app store badge on the homepage is
  blurry").
- **A first word that names no surface** starts the note, and the surface is picked at
  step 0 (below, item 3).
- **No page and no note** — a surface alone, or nothing at all — asks for a sync, but where
  „A sync, or a design run" (below) says otherwise.
- **The note** — every word after the scope that is neither a flag, a flag's file nor
  `auto`: the owner's words for the problem or the task. On a `ui` surface the note may
  name a folder of screenshots of a flow walked outside the run (by a project's own
  command, say): its captures replace the run's own walk of that flow before the build,
  and the run's walker walks the flow after it (`docs/ui/core.md` → 0).
- **`--spec <file>`** — design the change and write its spec to `<file>` for the
  project's own planning to build, building nothing; **`--verify <spec file>`** — check
  a build someone else made from such a spec, reporting fixes, not making them
  (`docs/engine/steps.md` → „Spec and verify modes"). Each takes the word after it as
  its file, wherever it stands, relative to the project root unless absolute. Under
  `--verify` the argument may be the flag and its file alone: the spec's head names the
  surface and the scope. The two together end the run with one line saying they are two
  runs. A README run takes neither (`docs/readme/run.md` → „The scope").
- **`auto`**, as the last word — an unattended run (`docs/engine/steps.md` →
  „Unattended runs (`auto`)"), alone or with either flag.

## Step 0 — the settings, the surface and the route

From the project root:

1. **Check the settings**, as `docs/engine/steps.md` → 0 → „The settings file is
   current" says: `design-harness config show`. Where it fails saying the settings file,
   `design-harness.json`, is missing, is version 1 or is out of date, write it as
   `docs/settings.md` → „Writing the settings" says — only what setup is unsure of is
   asked; under `auto`, nothing — and run it again. Under `auto`, where the file is missing and
   `design-harness setup --dry-run --json` finds no surface that has its records, nothing is
   written, since nobody can say what each folder is: the run ends as „A surface not set up
   yet" (below) says, or, where there is no surface and no README at all, or the arguments or the note ask for a site
   or a README there is none of and for nothing that is there, as „A site or a README that is not there" does. Where setup finds no surface, no
   settings are written, and the project's README, where it has one, is the one surface a
   run can take (below, „A surface not set up yet"); with no README either, there is
   nothing to design yet: the run offers to make one of them (below, „A site or a README that is not
   there"). A surface with no `PRODUCT.md` is only a
   warning here: where it is the run's own, it is set up once it is picked (the same
   section). Another surface's missing records do not stop the run.
2. **The surfaces**, from item 1's `design-harness config show` output, run without
   `--surface` — each surface's `kind` (`surfaces.<s>.kind`: `site`, a marketing site; `ui`, any other web surface; `readme`, the repository's README),
   `root` and `pagesDir`, and, of a `ui` surface, `records.product`, whose second areas
   item 3 reads. **A surface added since the settings were written** is in none of them: where the
   first word is `site` or `app` and the settings have none of that kind, or the note names the
   site, the app, or a page or a screen that none of their surfaces holds, `design-harness setup --dry-run --json` is run,
   and the one surface it finds there that the request is about and the settings do not name is added as `docs/settings.md` →
   „Writing the settings" says, with `--surface <s>`, the others kept; it is then one like any
   other. Where it finds no site and the arguments or the note ask for work on the project's website, or
   they ask for work on a README, the project root holds none and the settings name no such surface, the run
   offers to make it (below, „A site or a README that is not there") and takes nothing further of this
   step; where they ask for something of a surface that is there too, it goes on with that one instead, and
   names in one line the command that makes each one missing, `/design-harness:create-site`, `/design-harness:create-readme`. Then, but under `--verify` and for a site's record task (item 4), **the unfinished runs**: read
   `docs/engine/saved-run.md`, which every run follows from here to its end, and take its
   „An unfinished run" — where an earlier design run or sync this command is about was cut
   short, or with no argument a setup, the owner is asked whether to go on with it, and a run that goes on with one skips
   items 3 and 4, its surface and its route being the saved run's (a sync goes on in
   `docs/engine/sync.md`; a setup in `docs/engine/setup.md`, then its request on the setup's surface, the sync or item 4, which a setup does not skip: `docs/engine/saved-run.md` → „What each answer does"). A run a creation starts is a
   part of it, and asks nothing here (`docs/engine/saved-run.md` → „An unfinished run" →
   „A part of a creation").

   **Then whether it is a sync**, by „A sync, or a design run" (below): a sync goes on in
   `docs/engine/sync.md` and takes neither item 3 nor item 4. After „Something else" to a
   command typed with no argument (`docs/engine/saved-run.md` → „An unfinished run") it is not
   asked: the run goes to item 3's surface question. A surface the owner names there under
   „Other", and nothing more, is item 3's: a run on the whole of it. Any other words they type
   there are read as the arguments, this decision taken on them.
3. **The surface.** A site or a README that item 2 found missing is none of these, and the words
   about it pick nothing. Under `--verify`, the spec's head names it (below); otherwise the
   one the first word names (a plain word that stands for several: among those alone, by the
   rest of this item); else the README, where the note is about it, whether it is a surface yet or
   not; else the settings' only surface, or, in a project with no settings, the README (item 1)
   — but with no note, where nothing is set up yet and a README is there beside that surface, the
   surface question;
   else the one the note names („the pricing page", „the invoice list", „the team view")
   or on which the note's problem is found — among the site's pages, the product UI's
   routes (each surface's `surfaces.<s>.pagesDir` and its navigation) and the second
   areas a product UI's „Design-run instructions" name — read from its bullets
   that open with the bold words „A second area:" (`**A second area: <its name>**`) (`docs/ui/second-area.md` → „A second area") and nothing
   else of that surface's records — the
   run saying in one line which it chose. A note that names a page, a screen or an area
   is that surface's, whatever it judges; a note that names no page, screen or area of
   any surface and asks for a screen the product UI does not have („a screen where a translator sees what each agency owes") is the `ui`
   surface's where the project has only one (`docs/ui/new-screen.md`); a note that
   names the README, or what only a README holds („the install section", „the badges"),
   is the `readme` surface's where the project has one; a
   note that names none and judges the site's look („dull", „loud", „busy", „the
   variants"), or asks for one of the site's record tasks (item 4), is the site's where
   the project has one. Under `--verify` the spec file is read first, its surface and
   scope taken from its head; a file whose head names no surface and scope is no spec a
   design run wrote, and a scope the arguments give that differs from the spec's is not
   its scope — either ends the run with one line naming what the head lacks or how the
   scopes differ. Where none of these picks the surface — a project of several surfaces, and
   a note that fits several or none, or no note — the run asks the owner which surface (below, „The surface question").
   Under `auto` nobody can answer: the run names the surfaces in one line, each with
   the command that runs the note on it (`/design-harness:improve <s> <the note>`), and ends.
   A surface picked that is not set up yet is set up now, before item 4 (below, „A surface not
   set up yet").

   **The surface question.** One `AskUserQuestion` call, one question: „What do you
   want to improve?", the note quoted after it where there is one. Its options are the
   surfaces the note fits, else every surface, in the order `config show` lists them,
   at most four; where more are left out, the question names them, for the owner to
   type one under „Other". Where no surface of the project is set up yet, the README that is
   there is one of them. Each option's label is the surface's name and its kind in
   plain words — `<s>: the website` (`site`), `<s>: the app` (`ui`), `<s>: the README`
   (`readme`) — and its description says what a run on it does and the folder it works
   in (`surfaces.<s>.root`). No option is marked „(Recommended)": which surface is
   meant is the owner's to say. The surface picked, or one the owner names under
   „Other", is the run's surface: with no note, a run on the whole of it, as if the words „review the
   whole design" followed its name, never a sync; with
   a note, as if the note had picked it, the procedure's „The scope" reading the note as
   it reads one where no surface is named; an „Other" answer that names no surface is read as the note, in place of any the
   arguments gave, and this item
   is applied to it once more, the question not asked a second time: where it still
   picks no surface, the run names the surfaces as under `auto` and ends.
4. **The route**, by the surface's kind and the note:
   - **a surface of kind `site`**:
     - a note that asks to settle the site's look or a page („settle", „settle the
       look", „settle the pricing page") → **`docs/site/settle.md`**, the settle
       question;
     - a note that asks to bring the product facts up to date („refresh the facts", „the
       facts are stale") → **`docs/site/facts.md`**;
     - a note that asks to build or refresh the voice digest, or that names exports of
       what prospects and customers said → **`docs/site/voice.md`**;
     - anything else → a site design run, **`docs/site/run.md`**;
   - **a surface of kind `ui`** → a product-UI design run, **`docs/ui/run.md`**. A note
     that asks for one of the site's record tasks on a `ui` surface — or in a project
     with no site — is not a design run: the run says in one line that the task is a
     site's, naming the command on the project's site where it has one
     (`/design-harness:improve <site> settle`), and ends;
   - **a surface of kind `readme`** → a README run, **`docs/readme/run.md`**. A site's
     record task on it ends the run as on a `ui` surface.

   Under `--spec` or `--verify`, a record task ends the run with one line: it designs
   nothing.

Then the run follows the doc item 4 names, from its own step 0 on; its „Check the
settings" is item 1 above, not run twice. The doc says what the run reads after it, in
order, where it stops, and how it ends.

## A site or a README that is not there

Asked for something that does not exist, the run offers to make it, so the owner has no second
command to type. One `AskUserQuestion` call, one question, at step 0, before anything is saved:

- **the arguments or the note ask for a site or a README there is none of, one of the two alone, and for nothing that is
  there, and no surface of its kind is in the settings** — „You don't have a website yet. Do
  you want me to create one?" („a README"): „Create it (Recommended)" („Asks a few questions about
  your product, then builds it on a branch of its own"), then „Not now" („Nothing is changed");
- **the project holds no surface and no README, and the arguments name neither a site, an app nor a README** — „There is no website, app or README here yet.
  What do you want me to create?": „A website", „A README", „Nothing for now", none marked
  „(Recommended)": which is wanted is the owner's to say;
- **the words ask for a site and a README, there is neither, and they ask for nothing that is there** — „You have neither a website nor a
  README yet. Which do you want me to create first?", with the same options; the creation, given
  all the owner's words, names the other's command for after.

On a yes the Skill tool starts `design-harness:create-site` or `design-harness:create-readme` with
the owner's words after the scope (where they ask for both, all of them, the first word included), and this run is over: the creation asks, saves and reports for
itself (`docs/engine/create.md`). On a no, one line says that nothing was changed. Words typed
under „Other" are read as the answer they come nearest to; „both" is „A website", the creation given that
word too, so that it names the README's command for after. Under `auto`, `--spec` and `--verify`
nothing is asked: one line says what is missing and names `/design-harness:create-site`,
`/design-harness:create-readme` or both, and the run ends.

## A surface not set up yet

A surface is set up once its setup is finished. One that has no `PRODUCT.md` is not
(`design-harness config show` warns „no records for <s>"), and neither is one whose setup was
cut short, whatever it had written (`design-harness run list --command setup` names it). A setup a
creation started is named only beside that creation (`design-harness run list --part-of <its id>`, for each one `run list
--command create-site` and `--command create-readme` name): where that one is cut short, the run says in one line that
typing the creation's command again goes on with it, and ends. A README that is there (`defaults.readme.file` at the
project root, its case ignored) is not set up either where the settings name no surface of kind
`readme`: it counts as one, named `readme`, wherever this skill picks a surface by its name or
by a note that names the README.

**The run sets its surface up first, then goes on.** Once the surface is picked — by item 3, or
named for a sync that covers it (below) — and it is not set up, one line says so and what follows („Your site
isn't set up for design runs yet. I'll do that first, with a few questions about the product, then go on
with <the request, in the owner's words>."), and the run follows `docs/engine/setup.md` from its
start to its end, where the surface's records are written and committed. Then it goes on where it
was, with the request as it was typed: at item 4, or into the sync — a sync reads the project's
default branch, so where the setup committed to another, the run says in one line that the branch
is to be merged first, names its own command for then, and ends. `--spec` is no exception:
the design its spec holds is judged against the records. A note that asks for the setup and
nothing else („set the app up for design runs") ends with it: its last line names
`/design-harness:improve <s>` with what it does.

- **A setup cut short** is asked about here, but under `auto` and `--verify` (below), once the
  surface is known and before anything else
  (`docs/engine/saved-run.md` → „An unfinished run" → „An unfinished setup"), but where item 2
  has asked already and the owner chose to go on or to start fresh.
- **That surface alone**, or, where a plain word stands for several in a sync, each of them in
  turn. Another one not set up is left as it is, and nothing is said of it but in two cases:
  a setup of it that was cut short is named in the line that names the runs left
  (`docs/engine/saved-run.md` → „An unfinished run"), and a sync with no surface named, which
  covers the sites and READMEs that are made and set up, names each other site and README in its one line of what it
  leaves out (`docs/engine/sync.md` → „What a sync covers").
- **Under `auto`** nobody can answer a setup's questions: the run says in one line that the
  surface is not set up, names its own command without `auto`, and ends.
- **Under `--verify`** there is nothing a build could have been specified against: the run says
  so in one line and ends.

## A sync, or a design run

With no request the command brings what exists up to date; with one it does design work.
Decided at step 0, once item 2 has the surfaces and no unfinished run goes on:

- **A sync** (`docs/engine/sync.md`), in two cases, never with `--spec` or `--verify`:
  - **nothing is asked**: the arguments are empty or name a site or a README alone (`auto`
    aside). It covers the one named, set up first where it is not, else every site and every
    README that is made and set up;
  - **the note is news of the product**: it says what the product does, costs or is called
    now, or no longer does („the yearly price is now $130", „the export is gone"), that the
    site or the README is behind it („the site still mentions the export"), or asks whether
    it is („is the site still up to date?"), and asks for nothing about how a page or a screen looks, reads
    or works. It covers the site or the README named, alone or with a
    page, set up first where it is not (one still to be made, below, is neither set up nor synced,
    under `auto` too: `docs/engine/sync.md` → „What a sync covers" ends the run in one line), else
    every one that is made and set up; a
    `ui` surface it names says where the product changed, not what to bring up to date.
- **A design run** (items 3 and 4) — everything else, and these, which ask for nothing:
  - **a `ui` surface alone**: the run on the whole surface. A sync does not check an app's
    screens;
  - **a surface still to be made alone** — a site that is still its starter page, a README
    that does not exist or holds nothing yet (`docs/engine/create.md` → „What a creation makes") —: the run that
    makes it, since it holds nothing to bring up to date;
  - **no argument, in a project with no site and no README that is made and set up** (a sync
    with no surface named covers no other): item 3 picks the
    surface.

**The whole surface, asked for in words.** A note that asks for a review or an improvement
of the whole surface and says nothing else („review the whole design", „the whole site",
„the whole README") is the scope, the surface alone, and the run has no note; what it says
beyond that is the note. These are the words the procedure's own commands use:
`/design-harness:improve <s> review the whole design`.

**A note that holds both**, news and a design request, is a design run for the request; its
report names the news in one line, with `/design-harness:improve` and those words, the
command that brings it into the site and the README. A run a sync starts (`docs/site/sync.md`
→ „Step 8 — Record, report, and what comes next"), and one whose note is a command a sync's
report gave, names none: that sync has dealt with the news. **The words of a site's record task** („refresh the
facts", „settle", an export: item 4) are that task's, whatever else they say of the product.

## Where a run stops, and how it ends

At the question whether to go on with an unfinished run (`docs/engine/saved-run.md` → „An
unfinished run"), where there is one the command is about; at the offer to make a site or a README
that is not there (above, „A site or a README that is not there"); at the surface question of step 0,
item 3, where the project has several surfaces and no word picks one; then, where the surface is not
set up yet, at the questions of its setup (`docs/engine/setup.md`); and after these only at the stops its procedure lists: `docs/site/sync.md` → „Step 4 — What each change
does to the site", and with no `ui` surface the question of its „Step 1 — What changed in the
app", for a sync, `docs/site/core.md` → „Where a site run stops"
for a site run, `docs/ui/core.md` → „Where a product-UI run stops" for a product-UI run,
`docs/readme/core.md` → „Where a README run stops" for a README run, and the questions
each record task's doc asks. Every design run that built ends with its
work committed on its worktree's branch and merged into the owner's (under `auto`, never
merged), the report saying so beside the preview link (`docs/engine/steps.md` → 7 → „The
merge"); its lessons are filed by
`/design-harness:lessons`, which the run starts at step 8 (`docs/engine/steps.md` → 8). A
design run about to enter a worktree of its own ends before it starts, with one line that says so, where what it works on
is not committed (`docs/engine/steps.md` → 1). A run a creation starts ends as `docs/engine/create.md` → „A part's start and end" says.
