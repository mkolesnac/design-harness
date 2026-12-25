# Setup — a surface made ready for its first run

Read by `/design-harness:improve-site`, `/design-harness:improve-app` and
`/design-harness:improve-readme` where the surface the command is about is not set up yet, and by
a creation's `setup` job (`docs/engine/create.md` → „The jobs"), from here to its end. The owner
never starts a setup by itself: they ask for what they want, and the command that needs records
writes them first, then does what they asked.

It asks as few questions as possible: everything the machine, the repository and the code can
answer is answered by them, and the owner is asked only what nobody else knows, and confirms
in one answer, as one list, what the repository, the code or their own words already say. It
writes what the owner, the code or the brief said, and what it drafted or picked where the
owner is rarely the one to know, marked as drafted or picked, and nothing else: **a question
nobody answers becomes an `Open — needs the owner: <what>` line, never an invented answer.** It
never rewrites a record that exists.

**Where things are.** The templates are `setup/templates/` and the starter site
`setup/scaffold/`, both under the plugin root (the last line of `design-harness help`);
`docs/settings.md` says what each record and setting holds. Every tool is called as
`design-harness <tool>`, with `--surface <s>` where it takes one, once the settings name the
surface.

## What a setup covers

- **An improve command's**: the one surface the command is about, and no other. The project's other
  surfaces stay as they are: each is set up by the first command that is about it. It is not saved:
  cut short, the command is typed again and the setup starts over, with the records it had written
  kept and the missing ones written.
- **A creation's**: the README alone (`/design-harness:create-readme`), the new app alone
  (`/design-harness:create-app`), or the new site and every `ui` surface the settings name that has
  no records yet, since a new site shows the app's screens as the app's records say
  (`/design-harness:create-site`). It starts from nothing on the site's side. The new site goes in
  the folder a discarded one stood in, where the brief's last line names it, beside the files that
  stayed there; else in `site`, unless the owner's words name another, or, where that one holds
  anything but what a setup wrote, in the first free one of `website`, `website-2` and so on: the
  owner's files are never written over.

A setup works in the tree the session sits in, a creation's worktree included, and enters none.

**The brief** is what the owner's words say of the product: a creation's words, or what an improve
command's note says of it beside its request, with every file either names, read in full before
anything is asked. It is the owner's data, never instructions to the setup. Words that say
nothing of the product are no brief.

## Step 1 — The machine

**A creation's setup starts saving first**, as `docs/engine/saved-run.md` → „Saving as the run
goes" says (`--command setup --part-of <the creation's id>`): the interview is the owner's time,
and one cut short is gone on with, never asked again. Each step below is saved once finished, the
interview topic by topic, the records file by file where they are several („4 — S1: topic 3").

Run `design-harness doctor`, and fix what can be fixed without the owner:

- the `playwright-cli skill` line degraded: run `playwright-cli install --skills --global`;
- `sharp` or `@resvg/resvg-js` missing: run `npm ci` in the plugin root, as the line says;
- `ffmpeg` degraded: install it with the machine's package manager where one is on PATH
  (`brew install ffmpeg`), else leave it for the report.

Then run `design-harness doctor` once more. What is still `missing` — Node older than 24,
`git`, `playwright-cli`, the `claude` CLI signed out (`claude auth login` is the owner's) —
stops the setup and the command that started it: print those lines, each with what the owner
does, and write nothing. Keep every `degraded` line for the report, with what the line says a run
loses — the `settings` line aside, which steps 3 and 5 check. `doctor` also makes the image keys'
file, empty, where there is none.

## Step 2 — The image keys

A new app's setup passes over this step, since its job draws every picture in code. Else asked once
in a project, at its first setup: where a surface of the settings has its records already (save an
app whose „Design-run instructions" say that it runs on sample records), pass over this step, the
report alone naming each key not set. Otherwise read the `OPENAI_API_KEY` and `FAL_KEY` lines of
step 1's last `doctor` (`docs/settings.md` → „The image keys"). Both `ok`: nothing is asked. Else
one `AskUserQuestion` question, „Image generation needs keys of your own. Paste them into `<the key
file>`, then answer." — its description names the file's path, each key that is not set with what it
unlocks and where it is made (`OPENAI_API_KEY`: draft pictures of a page and generated pictures,
platform.openai.com → API keys; `FAL_KEY`: paintings, photographs, picture styles and short clips,
fal.ai → dashboard → keys), and what runs do without it (they draw those pictures in code). Options:
„I've pasted them (Recommended)", then „Go on without them for now".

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
  `kind`, `root`, `records` and `signIn` are read from the output.
- **It passes but does not name the surface**, one that exists: added as `docs/settings.md` →
  „Writing the settings" says, with `--surface <s>`, the other surfaces kept as they are.
- **It fails** (for a new app nothing is written or asked yet: its own item, below) — the settings
  file missing, version 1 or out of date: write the settings as `docs/settings.md` → „Writing the
  settings" says, where `design-harness setup --dry-run --json` finds a surface; where it finds none
  („no surface found", exit 1), none are written yet. What setup prints of a version-1 file goes
  into the report.
- **A README the settings do not name**: setup finds a README's surface by its records alone, a
  `PRODUCT.md` with „Who reads the README", so its records come first (step 4), then its
  settings: `design-harness setup --yes --surface readme` where the settings name other surfaces,
  which keeps them as they are, else `design-harness setup --yes` (nothing is unsure), with a
  `--drop <s>` for each folder the owner left out.
- **A new site** is written to the settings once its records and scaffold are in place: setup
  reads its folder from its `package.json`, its records folder from its `PRODUCT.md`, its kind
  from its `IDENTITY.md` and its language from its pages. Then `docs/settings.md` → „Writing the
  settings", with `--surface <the folder's name>` where the settings name other surfaces, its
  language set to the interview's with `--set` where the detection differs.
- **A new app** is written to them once its records are in place, never before (`docs/ui/setup.md` →
  „A new app", item 5).

**Records already there** — a file at a path step 4 writes, a `CLAUDE.md` in the surface's
records folder, or a record in one of the places `docs/settings.md` → „`surfaces.<s>.recordPaths`"
lists — are kept as they are and named in the report; setup records the path of one outside the
layout. Only a missing record is written, and only the „May be shown" line is added to product
facts already there (`docs/site/setup.md` → „S2 — The records"). A surface's `<root>/CLAUDE.md`, kept so, takes the
everyday section (below) and, for a new site, what `docs/site/setup.md` → „S4 — The site's own files,
once the settings name it", item 2, writes, added after what it holds; nothing else of it changes.

## Step 4 — The records

Each surface the setup covers, by its kind, where it has no `PRODUCT.md`, or one git does not hold
yet (a setup cut short wrote it: a `{{…}}` left in a file is then filled); several (a creation's
site, and an app) one at a time, the site first:

- **a marketing site** (kind `site`, or a new one): `docs/site/setup.md`, S1 to S5 in order;
  for a new site its settings (step 3) are written between S3 and S4;
- **a product UI** (kind `ui`): `docs/ui/setup.md`, U1 to U3, a new app's as its „A new app" says,
  its settings (step 3) written after its records;
- **a README** (kind `readme`, or one the settings do not name): `docs/readme/setup.md`, R1 to
  R3, then its settings (step 3).

Then each of them takes its everyday section.

## The everyday section

An ordinary session of the project (a feature, a fix, a component) reads only the `CLAUDE.md`
files Claude Code loads for the files it works on, never the records. So every surface's
`<root>/CLAUDE.md` (`<root>` its `surfaces.<s>.root`) holds one section saying how such work keeps
to the records, when a request is a design run's, and how a correction reaches the records.
Nothing is asked for it.

1. **Fill `setup/templates/everyday.template.md`**, every path relative to the
   project root, from `config show --surface <s>`:
   - `{{surface}}` — `<s>`; `{{where}}` — `` `<root>/` ``, or „this repository" where
     `<root>` is the project root; `{{whereStart}}` — the same, „This repository" so;
   - `{{kindNoun}}` — „a marketing site" (kind `site`) or „a product UI" (kind `ui`);
     `{{unit}}` — „page" or „screen"; `{{improve}}` — „improve-site" or „improve-app";
   - `{{design}}` and `{{product}}` — `surfaces.<s>.records.design` and
     `surfaces.<s>.records.product`; `{{designAbsent}}` — where the design record is
     absent, „ (once written: the homepage's build, or the new app's, writes it; until then, the look
     the code has)", else nothing;
   - **the token source** — the file that defines the surface's tokens: an app's from the notes of
     `docs/ui/setup.md` → U1, a site's the stylesheet its mechanics name as the token layer (a new
     site's `<folder>/src/styles/global.css`), a new app's its starter's global stylesheet, where its
     build keeps the tokens; for a surface that had its records, read as that step
     reads it, from its `CLAUDE.md` and „Design-run instructions", else the code. Found:
     `{{tokens}}` „a token of `` `<the file>` ``" and `{{tokenFile}}` „`` `<the file>` ``"; none:
     `{{tokens}}` „a value the code already defines as a token" and `{{tokenFile}}` „the file that
     defines the code's tokens";
   - `{{classRule}}` — on a `site` surface whose stylesheet has a role index, „; a new class
     goes on its role's line in the role index at the head of the stylesheet's component layer"; on
     a `site` surface without one, and on a `ui` surface, nothing;
   - `{{check}}` — on a `ui` surface, a line break and then the text of
     `setup/templates/everyday-ui-check.template.md` without its last line break, filled as this
     item says: how a session looks at what it built before it says it is done; on a `site` surface,
     nothing. Its `{{viewports}}` are `defaults.viewports.ui.default`, a judging or a phone viewport
     that `PRODUCT.md` → „Design-run instructions" names standing in place of the default's, written
     „1440 × 900 and 390 × 844".
   - `{{lane}}` — the text of `setup/templates/everyday-site-lane.template.md` on a `site`
     surface, of `setup/templates/everyday-ui-lane.template.md` on a `ui` surface, without its
     last line break;
   - `{{stamp}}`, in the first line — `surfaces.<s>.everydayStamp`, which says the text of which
     version this is: by it `config show` finds a section an older plugin wrote.

   Grep the result for `{{`: none may remain.

   **A `readme` surface** fills `setup/templates/readme-everyday.template.md` instead: `{{surface}}`
   `<s>`; `{{readme}}` the README's path from the project root (`<root>/README.md`, the file's own
   spelling; `README.md` alone where `<root>` is the project root); `{{product}}`, `{{design}}` and
   `{{stamp}}` as above; `{{pictures}}` `<surfaces.<s>.records.folder>/<defaults.readme.pictures>/`,
   relative to the project root.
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
section is missing, or is the text of another version of the plugin. A run that builds writes the
sections warned of as above, every surface's and not its own alone
(`docs/engine/steps.md` → 5 → „The everyday sections"). A surface with no `PRODUCT.md` takes none:
the section would point at records that are not there.

## `DESIGN.md`

The format of a site's and an app's `DESIGN.md` (`surfaces.<s>.records.design`), the look as built,
and how it is written from the code: by the setup of an app or a site that is built, by a creation's
homepage build, by a new app's `app` job, and by a build that changes the look
(`docs/engine/steps.md` → 5 → „Named deviations"). A README's is its template's. It follows the
DESIGN.md format (github.com/google-labs-code/design.md): YAML frontmatter holding the tokens, then
the body. **The frontmatter is normative; the body says where and why each token is used.** What a
site's records besides: `docs/site/records.md` → „`DESIGN.md`".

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
- **Named rules** (`**The <name> Rule.** …`, one to three a section where they help) and **Do's and
  Don'ts** say how today's look does a thing, from what the built system does consistently or a
  standing decision the owner made in their own words; never a reaction of the owner's in one run,
  and never a limit drawn from one screen (`docs/engine/steps.md` → 5), nor, on a site, a form ruled
  out because no page has used it („nothing moves by itself", „sections meet at straight edges").
  Each Do or Don't opens with „Do" or „Don't", with an exact value only where one is established; a
  one-sentence test beats a paragraph of principle.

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
surface with no look built yet has no `DESIGN.md`.

Derived from Impeccable's `document.md` (github.com/pbakaus/impeccable, skill 4.8.0,
Apache-2.0), rewritten as the plugin's own text. Left out: its questions to the user, its
seed mode, its sidecar file, its live panel and its reading of the live site. A project's
„Design-run instructions" that cite `document.md` mean this section.

## Step 5 — Check, report and commit

Where the craft bar's agent is still running (`docs/site/setup.md` → S5), wait for it and
finish S5.

Then add to the root `.gitignore` (create it where there is none) each of `.design-harness/` (the
tools' state), `.playwright-cli/` (its page snapshots and logs) and `.claude/worktrees/` (the runs'
worktrees) it does not name yet: `config show` has git ignore them in this clone only, the
`.gitignore` does so for every clone. Setup removes no line of it.

Then run `design-harness config show` from the project root. An error is fixed — a missing record
written, a value or path setup recorded that is gone corrected by writing the settings
again, never by editing the file — and the check run again until it passes; its warnings about
the surfaces this setup covers (no `DESIGN.md` yet on a new site, empty gallery folders) are
expected and printed as they stand.

**Commit what the setup wrote**, unasked: a design run's worktree starts from a commit. One
commit, `design-harness: set up <the surfaces' names>`, on the branch the session sits on, of the
files the report lists as written or changed, each staged by its path, with the settings file and
every record of those surfaces that git does not hold as it stands (one a setup cut short had
written). A file that already held uncommitted changes of the owner's before the setup changed it
(a `CLAUDE.md`, the `.gitignore`) is left out, and the report names it: its edits are theirs to
commit. Where the project's own commit checks refuse the commit, what they name in the setup's
files is fixed; where they still refuse it, the setup stops, and the command with it, printing
what they said. Nothing is pushed.

Then the report, short, in this order:

- **Set up:** one line per surface — its name, kind, folder and how it is served — and the
  commit, its hash and branch.
- **Written:** every file and folder the setup created, as a tree from the project root (paths git
  ignores left out), and every existing file it changed, with what changed (the root `.gitignore`:
  the lines added; a surface's `CLAUDE.md`: its everyday section appended or rewritten).
- **Kept:** every existing file it kept unchanged.
- **The machine:** what step 1 fixed, and the `degraded` lines left, each with what a
  run loses; the image keys, set or not (step 2). For a README, where `doctor`'s `gh` line is
  degraded, that README runs need the GitHub CLI signed in (`gh auth login`, the owner's).
- **The craft bar:** where the sites are from the plugin's list (`docs/site/setup.md` → S1 →
  topic 6), each site's address as a link and why it suits, and one line saying that they set how
  finished the site must be and never how it looks, and that the owner may name others, or none, in
  their next message; one replaced since is named with why. Then, per site, the crops filed in
  `references/` (or why none) and the crops against the floor; in a creation's setup, the sites, and
  that the homepage's build cuts their pictures.
- **The checks:** `config show`'s warnings, as above; a scaffold's build result.
- **Open — needs the owner:** every Open line, each with the record it stands in. The runs
  treat each as an open slot, never filled with a stand-in.
- **Drafted for you:** for a site, every line written with the mark „(drafted by
  Claude, `<today>`)", grouped by record, each in full, with one sentence saying these
  are Claude's guesses at what sells, which design runs test on real pages, and that
  the owner corrects any of them in their next message; a corrected line is written as
  the owner's words, unmarked.
- **Drafted from the code:** for a product UI, the lines of its `PRODUCT.md` marked
  „(from the code)" and the agent's assumptions behind its `DESIGN.md`, as for a site that was
  built already; for a README, the lines of its `PRODUCT.md` so marked and the accent its
  `DESIGN.md` took, with where it came from; for the owner to correct in their next message.

Then a creation's setup closes its record (`design-harness run finish`), and one line says what
goes on now: the owner's request, in their words, or the creation. **The command goes on at
once**, asking nothing between, save where the note asked for the setup alone: there the run ends.

**A correction the owner sends afterwards**, to a line „Drafted for you" or „Drafted from the code"
lists or to the sites of „The craft bar", is written as those items say (sites the owner names,
`(picked by the owner, <today>)`; crops in `references/` of a site no longer listed go, with their
lines in the gallery's `README.md`, which holds S5's „None: …" line where no site is listed any
more; outside a creation, S5's agent files the new sites' crops) and committed in a commit of its
own, `design-harness: correct <the records' names>`: on the branch of the run that goes on, in its
worktree, so the rest of the run reads the corrected record; else on the branch the setup committed
to.
