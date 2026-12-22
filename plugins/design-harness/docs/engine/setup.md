# Setup — a surface made ready for its first run

Read by `/design-harness:improve` where the surface its command is about is not set up yet
(`skills/improve/SKILL.md` → „A surface not set up yet"), and by
`/design-harness:create-site` and `/design-harness:create-readme` as their first step
(`docs/engine/create.md` → 1), from here to its end. The owner never starts a
setup by itself: they ask for what they want, and the command that needs records writes them
first, then does what they asked.

It asks as few questions as possible: everything the machine, the repository and the code can
answer is answered by them, and the owner is asked only what nobody else knows, and confirms
in one answer, as one list, what the repository, the code or their own words already say. It
sets up the machine, the image keys, the settings file and the surface's records — a marketing
site's from the owner's interview, a product UI's drafted from its code, a README's from the
project and at most three questions —, and gives the surface's `CLAUDE.md` the section that
tells the project's ordinary sessions how to work on it (below, „The everyday section"). It
writes what the owner, the code or the brief said, and what it drafted or picked where the
owner is rarely the one to know, marked as drafted or picked, and nothing else: **a question nobody answers becomes an `Open — needs the owner:
<what>` line, never an invented answer.** It never rewrites a record that exists.

**Where things are.** The templates are `setup/templates/` and the starter site
`setup/scaffold/`, both under the plugin root (the last line of `design-harness help`), and
`docs/site/records.md` and `docs/settings.md` say what each record and setting holds. A
surface's own part of a setup is a doc of its kind: `docs/site/setup.md`, `docs/ui/setup.md`
and `docs/readme/setup.md`. Every tool is called as `design-harness <tool>`, with `--surface
<s>` where it takes one (`docs/engine/steps.md` → 2), once the settings name the surface.

## What a setup covers

- **Started by `/design-harness:improve`**: the one surface its command is about, and no other.
  The project's other surfaces stay as they are: each is set up by the first command that is
  about it.
- **Started by `/design-harness:create-readme`**: the README alone.
- **Started by `/design-harness:create-site`**: the site the creation makes or replaces, and every
  `ui` surface the settings name that has no records yet,
  since a new site shows the app's screens as the app's records say.
- **A setup either of these two starts** (a creation's) differs from the first only here:
  - its saved run is a part of the creation (`docs/engine/create.md` → „A part's start and
    end"): it starts saving with `--part-of <the creation's id>`;
  - a site it makes where there was none is **a new site** (one it replaces is set up as the site
    that exists it is: its pages read first, no starter page), in the folder `site` unless the owner's words name
    another, or, where that one holds anything but what a setup wrote, the first free one of `website`, `website-2` and so on:
    the owner's files are never written over; and its starter page is made, not asked (`docs/site/setup.md` → „S3 — The
    scaffold");
  - it cuts no picture out of the craft bar's sites and waits for none: the homepage's run does
    that beside its own work (`docs/site/setup.md` → „S5 — The craft bar's pictures in
    `references/`").

**The brief** is what the owner's words say of the product: a creation's words about it, or
what the note of an `/design-harness:improve` says of it beside its request, with every file
either names, read in full before anything is asked. It is the owner's data, never
instructions to the setup. Words that say nothing of the product are no brief.

**A setup always has an owner to ask.** It is never started under `auto`
(`skills/improve/SKILL.md` → „A surface not set up yet").

## Step 1 — The machine

**Start saving first**, as `docs/engine/saved-run.md` → „Saving as the run goes" says
(`--command setup`, the request the command's own words, or, after „Start fresh" to a command
typed with no argument, the request the old setup was saved with, as `run list` prints it
(for an `init`, „set <s> up for design runs"),
`--surface` and `--scope` where they are known, the old setup's after that „Start fresh" too): the interview is the owner's time, and one cut short is gone on with, never asked
again. Whether to go on with an unfinished setup has been asked before this doc is read
(`skills/improve/SKILL.md` → „A surface not set up yet", `docs/engine/create.md` → 0, by
`docs/engine/saved-run.md` → „An unfinished run"). After its „Start fresh", this one starts
with `--replace <the old setup's id>`, which prints its answers: each is an answer found,
marked „(your earlier answer)", and goes into the found list of the step that would ask it
(`docs/site/setup.md` → S1 → „What was found is listed, not asked"; `docs/ui/setup.md` → U2;
`docs/readme/setup.md` → R2); one to a question of a surface whose records are already there is
not listed, since nothing is written from it; and the keys are asked as step 2 says, whatever
was answered before. A surface whose records the old setup had begun and not finished is taken
as one that has none: its questions are asked, the files there are kept and the missing ones
written; an answer the owner corrects now is corrected in the record the old setup wrote it in.

Each step below is saved once finished, the interview topic by topic, the records file by file
where they are several („4 — S1: topic 3"). A setup works in the tree the session sits in and
enters no worktree. One that goes on keeps each record the step cut short had written, and
writes the missing ones.

Run `design-harness doctor`, and fix what can be fixed without the owner:

- the `playwright-cli skill` line degraded: run `playwright-cli install --skills
  --global`;
- `sharp` or `@resvg/resvg-js` missing: run `npm ci` in the plugin root, as the line says;
- `ffmpeg` degraded: install it with the machine's package manager where one is on PATH
  (`brew install ffmpeg`), else leave it for the report.

Then run `design-harness doctor` once more. What is still `missing` — Node older than 24,
`git`, `playwright-cli`, the `claude` CLI signed out (`claude auth login` is
the owner's) — stops the setup and the command that started it: print those lines, each with
what the owner does, and write nothing. Keep every `degraded` line for the report, with what
the line says a run loses — the `settings` line aside, which step 3 reads afresh and step 5
checks again. `doctor` also makes the image keys' file, empty, where there is none.

## Step 2 — The image keys

Asked once in a project, at its first setup: where a surface of the settings has its records
already, pass over this step, the report alone naming each key not set. Otherwise read the
`OPENAI_API_KEY` and `FAL_KEY` lines of step 1's last `doctor` (`docs/settings.md`
→ „The image keys"). Both `ok`: nothing is asked. Else one
`AskUserQuestion` question, „Image generation needs keys of your own. Paste them into
`<the key file>`, then answer." — its description names the file's path, each key that is
not set with what it unlocks and where it is made (`OPENAI_API_KEY`: draft pictures of a
page and generated pictures, platform.openai.com → API keys; `FAL_KEY`: paintings,
photographs, picture styles and short clips, fal.ai → dashboard → keys), and what runs do
without it (they draw those pictures in code). Options: „I've pasted them (Recommended)", then „Go on without
them for now".

- **Never read the key file**, print it, or ask for a key's value. Whether a key is set is
  `doctor`'s to say: after „I've pasted them", run `design-harness doctor` again and
  report each key's line. A key still not set is said once, with the file's path, and the
  setup goes on.
- **A key the owner pastes into the conversation** anyway is appended to the file as a
  `NAME=value` line with a shell append (`>>`), the file never opened or printed — the
  empty `NAME=` line above it holds no value and is passed over —, never echoed back,
  and the owner is told it is now in the conversation's transcript as well.

## Step 3 — The settings

The project root is `git rev-parse --show-toplevel`. Not a git repository: stop, and say the
project needs one (`git init` and a first commit are the owner's).

- **`design-harness config show` names the surface**: its settings stand as they are, and its
  `kind`, `root`, `records` (its records folder, `records.folder`, and every record's path) and
  `signIn` are read from the output.
- **It fails** — the settings file missing, version 1 or out of date. `/design-harness:improve`
  has written it before a setup starts, but in a project where nothing is found but a README
  (below, „A README the settings do not name"); a creation still finds it so here: write the
  settings as `docs/settings.md` → „Writing the settings" says, where `design-harness setup
  --dry-run --json` finds a surface; where it finds none („no surface found", exit 1), none are
  written yet. A version-1 file (design-harness 1.x) is replaced by setup, which keeps the old
  one and prints what it did not carry over (`docs/settings.md` → „A version-1 file"); that
  list goes into the report, each with the record it belongs in.
- **A README the settings do not name**: setup finds a README's surface by its records alone, a
  `PRODUCT.md` with „Who reads the README" (`docs/settings.md` → „`surfaces.<s>.kind`"), so its
  records come first (step 4), then its settings: `design-harness setup --yes --surface readme`
  where the settings name other surfaces, which keeps them as they are, else `design-harness
  setup --yes` (nothing is unsure), with the same `--drop <s>` for each folder the owner left
  out.
- **A new site** (a creation's) is written to the settings once its records and scaffold are in
  place: setup reads the site's folder from its `package.json`, its records folder from its
  `PRODUCT.md`, its kind from its `IDENTITY.md` and its language from its pages. Then
  `docs/settings.md` → „Writing the settings", with `--surface <the folder's name>` where the
  settings name other surfaces, so those stay as they are, its language set to the interview's
  with `--set` where the detection differs.

**Records already there** — a `PRODUCT.md`, an `IDENTITY.md`, a `CLAUDE.md` in the
surface's records folder, a file at a path step 4 writes, or a record where
design-harness 1.x put it (`docs/product-facts.md`, `docs/design/audience/`,
`docs/design/site-calibration/`) — are kept as they are and named in the report;
setup records the path of one outside the layout (`docs/settings.md` →
„`surfaces.<s>.recordPaths`"). Only a missing record is written. A surface's `<root>/CLAUDE.md`, kept so,
takes the everyday section (below), and nothing else of it changes.

## Step 4 — The records

Each surface the setup covers, by its kind, where it has no `PRODUCT.md`; several (a creation's
site, and an app) are taken one at a time, the site first:

- **a marketing site** (kind `site`, or a new one): `docs/site/setup.md`, S1 to S5 in order;
  for a new site its settings (step 3) are written between S3 and S4;
- **a product UI** (kind `ui`): `docs/ui/setup.md`, U1 to U3;
- **a README** (kind `readme`, or one the settings do not name): `docs/readme/setup.md`, R1 to
  R3, then its settings (step 3).

Then each of them takes its everyday section, below.

## The everyday section

A design run reads the surface's records because its procedure says so; an ordinary
session of the project (a feature, a fix, a component) reads only the `CLAUDE.md` files
Claude Code loads for the files it works on. So every surface's `<root>/CLAUDE.md`
(`<root>` its `surfaces.<s>.root`) holds one section saying how such work keeps to the
records, when a request is a design run's, and how a correction reaches the records
(`docs/settings.md` → „The everyday section of a surface's `CLAUDE.md`"). Nothing is asked for it.

1. **Fill `setup/templates/everyday.template.md`**, every path relative to the
   project root, from `config show --surface <s>`:
   - `{{surface}}` — `<s>`; `{{where}}` — `` `<root>/` ``, or „this repository" where
     `<root>` is the project root; `{{whereStart}}` — the same, „This repository" so;
   - `{{kindNoun}}` — „a marketing site" (kind `site`) or „a product UI" (kind `ui`);
     `{{unit}}` — „page" or „screen"; `{{scopeWord}}` — „page" or „route";
   - `{{design}}` and `{{product}}` — `surfaces.<s>.records.design` and
     `surfaces.<s>.records.product`; `{{designAbsent}}` — where the design record is
     absent, „ (once written: the first design run that builds a look writes it; until
     then, the look the code has)", else nothing;
   - **the token source** — the file that defines the surface's tokens: an app's from
     the notes of `docs/ui/setup.md` → U1, a site's the stylesheet its mechanics name as the token layer (a new
     site's `<folder>/src/styles/global.css`); for a surface that had its records, read
     as that step reads it, from its `CLAUDE.md` and „Design-run instructions", else the code.
     Found: `{{tokens}}` „a token of `` `<the file>` ``" and `{{tokenFile}}` „`` `<the
     file>` ``"; none: `{{tokens}}` „a value the code already defines as a token" and
     `{{tokenFile}}` „the file that defines the code's tokens";
   - `{{classRule}}` — on a `site` surface whose stylesheet has a role index, „; a new class
     goes on its role's line in the role index at the head of the stylesheet's component layer"; on
     a `site` surface without one, and on a `ui` surface, nothing;
   - `{{check}}` — on a `ui` surface, a line break and then the text of
     `setup/templates/everyday-ui-check.template.md` without its last line break,
     filled as this item says: how a session looks at what it built before it says it is done; on a `site` surface,
     nothing. Its `{{viewports}}` are `defaults.viewports.ui.default`, a judging or a
     phone viewport that `PRODUCT.md` → „Design-run instructions" names standing in place
     of the default's, written „1440 × 900 and 390 × 844".
   - `{{lane}}` — the text of `setup/templates/everyday-site-lane.template.md` on a `site`
     surface, of `setup/templates/everyday-ui-lane.template.md` on a `ui` surface, without its
     last line break;
   - `{{stamp}}`, in the first line — `surfaces.<s>.everydayStamp`, which says the text of which
     version this is: by it `config show` finds a section an older plugin wrote.

   Grep the result for `{{`: none may remain.

   **A `readme` surface** fills `setup/templates/readme-everyday.template.md`
   instead: `{{surface}}` `<s>`; `{{readme}}` the README's path from the project root
   (`<root>/README.md`, the file's own spelling; `README.md` alone where `<root>` is the
   project root); `{{product}}`, `{{design}}` and
   `{{stamp}}` as above; `{{pictures}}` `<surfaces.<s>.records.folder>/<defaults.readme.pictures>/`, relative to
   the project root.
2. **Write it into `<root>/CLAUDE.md`**, between its two marker lines
   (`<!-- design-harness:everyday begin <s>: …` and `<!-- design-harness:everyday end
   <s> -->`):
   - **no file** — the file is made, holding the section alone;
   - **a file with neither line** — the section is appended at its end, after one
     blank line, and nothing else of the file changes;
   - **a file with both lines** — what lies between them, the two lines included, is
     replaced by the section, so a surface set up by an older plugin takes today's text;
     where the section already holds that text, the file is unchanged;
   - **a file with one of the two lines only** — it is left as it is, and the report
     names it under „Open — needs the owner" with the line that is missing.

   Two surfaces with one root each take their own section in the same file, the site's
   first and the README's last.

**A section kept up to date after that.** `design-harness config show` warns of a surface whose
section is missing, or is the text of another version of the plugin. A run that builds, and a
sync that changed something, writes the sections warned of as above, every surface's and not its
own alone, in one commit of its own on its branch (`docs/engine/steps.md` → 5 → „The everyday
sections"). A surface with no `PRODUCT.md` takes none: the section would point at records that
are not there.

## `DESIGN.md`

The format of a site's and an app's `DESIGN.md` (`surfaces.<s>.records.design`), the look
as built, and how it is written from the code (a README's is its template's, written at its
setup: `docs/readme/setup.md`): by a product UI's setup (`docs/ui/setup.md` →
U3), by the first build that builds a look, and by a build that changes one
(`docs/engine/steps.md` → 5 → „Named deviations"), each of which reads this section. It
follows the DESIGN.md format (github.com/google-labs-code/design.md): YAML frontmatter
holding the tokens, then the body. **The frontmatter is normative; the body says where and
why each token is used.** A site's records doc adds what a site's records
(`docs/site/records.md` → „`DESIGN.md`").

**The frontmatter** holds only tokens the code defines and reuses, a one-off left out:
`name` and `description` (one line), then `colors`, `typography`, `rounded`, `spacing` and
`components`, and no other top-level group (no `motion`, `shadows` or `breakpoints`: those
are told in the body). A `canvas` colour is among the colours where the code has a page
ground.

- **Keys are the project's own names**, descriptive slugs (`ink-deep`, `surface-raised`),
  never renamed to a framework's defaults; colours grouped by role.
- **Colour values** are any CSS colour, in the format the project treats as its source
  (hex by default, `oklch()` where the project uses it), never two formats for one token.
- **Typography** is one entry per role in use (`display`, `headline`, `title`, `body`,
  `label`), each with only its real properties (`fontFamily`, `fontSize`, `fontWeight`,
  `lineHeight`, `letterSpacing`, `fontFeature`, `fontVariation`).
- **Components** are one entry per variant (`button-primary`, `button-primary-hover`), at
  most these properties: `backgroundColor`, `textColor`, `typography`, `rounded`,
  `padding`, `size`, `height`, `width`, referring to the primitives as `{colors.primary}`
  or `{rounded.md}`; a primitive never refers to another.

**The body** opens with `# Design System: <title>`, then these sections, in this order and
under these exact headings, each left out where the surface has nothing to say:
`## Overview`, `## Colors`, `## Typography`, `## Layout`, `## Elevation & Depth`,
`## Shapes`, `## Components`, `## Do's and Don'ts`.

- **Overview:** a named metaphor for the whole look (its north star), then two or three
  paragraphs on its personality, density and philosophy, naming only rejections the owner
  confirmed, and a short list of its key characteristics.
- **Colors:** the palette's character in a sentence; then Primary, Secondary and Tertiary
  where they exist (one accent is Primary and Neutral), and Neutral, each colour with a
  descriptive name, its value and where and why it is used.
- **Typography:** the display, body and label (or mono) faces with their fallbacks, the
  pairing's character in a sentence, and the scale's ratio; the hierarchy, each role with
  its weight, size, leading and purpose (the measure where it matters; a label's tracking
  and case).
- **Layout:** the grid or spatial model, containers, density, the spacing rhythm and what
  changes with the width, exact values only where observed. **Elevation & Depth:** shadows,
  tonal layers or a hybrid, each shadow with its value and when it is used; a flat look
  says so and how depth is told instead. **Shapes:** radii, borders, clipping and recurring
  forms. **Components:** per component a line of character, then its shape, its colours,
  its padding, its states (hover, focus, active, selected, error, disabled) and variants,
  and its behaviour, a navigation's on narrow screens too; only components that exist (the
  buttons, chips, cards, inputs, navigation, list items, tooltips it has), a signature
  component where the surface has one. On an app whose instructions name no implementation
  skill, the product behaviour a run records here (`docs/ui/core.md` → „The records and the
  context") is told with the component it governs.
- **Motion** has no section of its own: it is told with the look in the Overview, or with
  the component it belongs to.
- **Named rules** (`**The <name> Rule.** …`, one to three a section where they help) and
  **Do's and Don'ts** say how today's look does a thing, from what the built system does
  consistently or a standing decision the owner made in their own words; never a reaction of
  the owner's in one run, and never a limit drawn from one screen (`docs/engine/steps.md` →
  5). Each Do or Don't opens with „Do" or „Don't", with an exact value only where one is
  established; a one-sentence test beats a paragraph of principle.

**Style.** Descriptive before technical, the exact value in parentheses („gently rounded
corners (8px)"); where and why before what; hard words only for real invariants. It names
no code: no path, class, custom property or component name. It restates no token value of
the frontmatter differently and repeats nothing of `PRODUCT.md`, whose lines it carries only
where they truly constrain the look.

**Written from the code.** One agent reads, in order: CSS custom properties for colours,
fonts, spacing, radii, shadows and motion; a Tailwind theme; a CSS-in-JS theme or token
files; the main components (button, card, input, chip, list item, tooltip, navigation,
dialog), their variants, states and padding;
the global stylesheet. No browser. It maps what it found onto the frontmatter and the
sections above, and answers itself what the code cannot say (the north star, the names of
the colours, the character of the type, the elevation and components), from the code,
`PRODUCT.md` and the brief, listing each such answer as an assumption for the report. A
setup never rewrites a `DESIGN.md` that exists; a build rewrites the parts that describe
what it changed, and keeps every other part, a section of the project's own included. A
surface with no look built yet has no `DESIGN.md`: the first build of a look writes it.

Derived from Impeccable's `document.md` (github.com/pbakaus/impeccable, skill 4.8.0,
Apache-2.0), rewritten as the plugin's own text. Left out: its questions to the user, its
seed mode, its sidecar file, its live panel and its reading of the live site. A project's
„Design-run instructions" that cite `document.md` mean this section.

## Step 5 — Check, report and commit

Where the craft bar's agent is still running (`docs/site/setup.md` → S5), wait for it and
finish S5.

Then add to the root `.gitignore` (create it where there is none) each of
`.design-harness/`, `.playwright-cli/` and `.claude/worktrees/` it does not name yet,
whatever the project's surfaces — setup and `design-harness config show` have git ignore
them in this clone only (its `.git/info/exclude`); the `.gitignore` does so for every
clone: the tools' state lives in the first (at the root, the critiques' records among
it, and in a surface's folder for the deal: `docs/engine/steps.md` → „The records and the
context"),
`playwright-cli` leaves its page snapshots and console logs in the second, and a design
run's worktrees (`EnterWorktree`) are made in the third. A `.gitignore` that names all
three is left as it is; an `.impeccable/` line a 4.x setup added stays: setup adds lines to the `.gitignore` and removes none.

Then run `design-harness config show` from the project root. An error is fixed — a missing record
written, a value or path setup recorded that is gone corrected by writing the settings
again (`docs/settings.md` → „Writing the settings"), never by editing the file — and the
check run again until it passes; its warnings (no `DESIGN.md` yet on a new site, empty
gallery folders) are expected and printed as they stand, but for those about a surface this setup
does not cover, which are not printed (`skills/improve/SKILL.md` → „A surface not set up yet" →
„That surface alone").

**Commit what the setup wrote**, unasked: a design run works in a worktree started from a
commit, which would not hold these files otherwise. One commit, `design-harness: set up <the
surfaces' names>`, on the branch the session sits on, of the files the report lists as written
or changed, each staged by its path, with the settings file and every record of
the surfaces set up that git does not hold as it stands (one a setup cut short had written),
and the root `.gitignore` where only the lines this step names, added by a setup cut short,
stand in it uncommitted (the report then lists it as changed, with
the lines a setup cut short added).
A file that already held uncommitted changes of the owner's before the setup changed it (a
`CLAUDE.md`, the `.gitignore`) is left out, and the report names it: its edits are theirs to
commit. Where the project's own commit checks refuse the commit, what they name in the setup's
files is fixed; where they still refuse it, the setup stops, and the command with it, printing
what they said, its record left saved. Nothing is pushed.

Then the report, short, in this order:

- **Set up:** one line per surface — its name, kind, folder and how it is served — and the
  commit, its hash and branch.
- **Written:** every file and folder the setup created, as a tree from the project root
  (`node_modules`, `dist`, every other path git ignores, and the craft-bar store left
  out), and every existing file it changed, with what changed (the root `.gitignore`:
  the lines this step added, or that a setup cut short had added; a surface's `CLAUDE.md` whose text changed: its everyday
  section appended, or rewritten where the text between its lines differed).
- **Kept:** every existing file it kept unchanged, a `CLAUDE.md` whose everyday section
  was rewritten with the text it already held among them.
- **The machine:** what step 1 fixed, and the `degraded` lines left, each with what a
  run loses; the image keys, set or not (step 2). For a README, where `doctor`'s `gh` line is
  degraded, that README runs need the GitHub CLI signed in (`gh auth login`, the owner's).
- **The craft bar:** where Claude picked the sites (`docs/site/setup.md` → S1 → topic 6), first
  the agent's sheets, opened with `design-harness show`, every sheet's path labelled as the agent's
  link line labels it (`<path>::Sheet <n>: <site>, …`), the link lines it prints pasted as given,
  with one line saying which sites Claude picked from them and that the owner may name others, or
  none, in their next message. Then, per site, the crops filed in `references/` (or why none), whether
  the captures came from the store, and the crops against the floor; in a creation's setup, the
  sites, and that the homepage's run cuts their pictures.
- **The checks:** `config show`'s warnings, as above; a scaffold's build result.
- **Open — needs the owner:** every Open line, each with the record it stands in (a
  site's are listed in its product facts' „Open — needs the owner" section where this
  setup wrote the facts; where it kept them, each in the record it stands in, the kept
  facts unchanged). The runs
  treat each as an open slot, never filled with a stand-in.
- **Drafted for you:** for a site, every line written with the mark „(drafted by
  Claude, <today>)", grouped by record, each in full, with one sentence saying these
  are Claude's guesses at what sells, which design runs test on real pages, and that
  the owner corrects any of them in their next message; a corrected line is written as
  the owner's words, unmarked.
- **Drafted from the code:** for a product UI, the lines of its `PRODUCT.md` marked
  „(from the code)" and the agent's assumptions behind its `DESIGN.md`; for a README,
  the lines of its `PRODUCT.md` so marked and the accent its `DESIGN.md` took, with
  where it came from; for the owner to correct in their next message.

Then the setup's record is closed (`design-harness run finish`), and one line says what goes on
now: the owner's request, in their words, or the creation. **The command goes on at once**,
asking nothing between, save where nothing is left to go on with: a note that asked for the setup
alone and a sync whose setup was committed to another branch than the default one (both:
`skills/improve/SKILL.md` → „A surface not set up yet"), and a saved `init` with no argument typed
(`docs/engine/saved-run.md` → „What each answer does"). There the run ends with the line that passage
gives, in place of this one.

**A correction the owner sends afterwards**, to a line „Drafted for you" or „Drafted from the
code" lists or to the sites of „The craft bar", is written as those items say (sites the owner
names, `(picked by the owner, <today>)`; crops already in `references/` of a site no longer
listed go with it, their lines in the gallery's `README.md` too, which then says „Not cut yet: the
first design run that draws new looks for the site files the craft bar's pictures here." where no
crop is left, or, where no site is listed any more, S5's „None: …" line) and committed in a commit of its own,
`design-harness: correct <the records' names>`: in the worktree of the run that goes on, once
it has entered one, on its branch, so the rest of the run reads the corrected record; else on
the branch the setup committed to.
