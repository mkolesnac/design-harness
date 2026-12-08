# Maintaining the plugin

## Changing the procedure

The procedure is the engine (`docs/engine/steps.md`), the site docs (`docs/site/*.md`),
the site skills (`skills/site-*/SKILL.md`), the product-UI docs (`docs/ui/*.md`) and
skill (`skills/ui-improve/SKILL.md`) and what `/design-harness:init` writes
(`skills/init/templates/`, `skills/init/scaffold/`); a consuming project adds
its records (`PRODUCT.md` with its „Design-run instructions", `IDENTITY.md`, `DESIGN.md`
and the rest of the layout, `docs/settings.md` → „The records"), and `design-harness
setup` writes its settings file. Text of
this kind swings between two corners: rules written against a dull set of directions
produce a loud one, and rules written against a loud set produce a dull one. So:

- **A reaction to one run is recorded as pictures in the project's gallery, never as a
  plugin rule.** A sheet the owner rejects and supplies or names goes into that
  project's calibration gallery (the record `calibration`,
  `surfaces.<s>.records.calibration`), under the verdict folder that names the reaction (too quiet, too loud, too
  analogue, wireframe-like …), with the owner's words in the gallery's `README.md`
  (`docs/site/look.md` → 3 → „B. The language"); what the owner kept to see goes into
  `liked/` (`docs/site/look.md` → 3a → „Recorded when the owner has a candidate built"),
  and a settled look's pictures into `approved/` (`skills/site-settle/SKILL.md` → „What
  „Settle" writes"). A standing rule is written only when the owner asks for one in so
  many words — or answers „Write it" to one `/design-harness:design-lessons` proposes
  (`docs/engine/steps.md` → 8) —, and then into that project's records — its `PRODUCT.md`, in the owner's
  words and credited, or its „Design-run instructions" under the step it binds — never
  into the plugin. The plugin changes for a gap in the method that holds for any product's site
  (the rule „No project content in the plugin" of the repository's `CLAUDE.md`), never
  for one owner's taste.
- **A change to what a run draws is tried before it is called done**, so a swing is
  caught in minutes rather than after a full run. It is tried on the fixture project's
  homepage: a scratch git repository holding a copy of `tests/fixtures/profile/` (a
  version-2 settings file and its records), its web surface's start command set with
  `design-harness setup --yes --set 'web.start=design-harness static-server <plugin
  root>/tests/fixtures/site --port {port}'` so the fixture site is the site, the product
  facts' stamp rewritten to the scratch repository's commit (so the run reports no
  stale facts), and `IDENTITY.md` set to the mode the stage needs (`look: exploring` for stage B; `look:
  settled <date>` with the homepage's line `composition: exploring` for a page rework).
  A change made for a consuming project's owner is tried on that project's homepage the
  same way. The owner — whoever the change answers to; the plugin's maintainer for a
  change of the plugin's own — sees the sheet before the change is reported finished:
  - a change that alters what a direction must be or keep, or how a sheet is judged or
    filtered before the owner sees it, is tried on stage B alone (`docs/site/look.md` →
    3 → „B. The language"): three pairs beside the candidate's two screens, all in
    today's argument;
  - a change to what a settled page rework's compositions must be or keep is tried on
    that stage alone: the roll's three comps of the homepage in today's argument
    (`docs/site/page.md` → 3 → „C"); a change to how the picked composition is comped or
    drawn, on one card the owner picks from such a roll — its comps and its drawn
    screens on one sheet;
  - a change to what a picture agent's candidates must be or keep is tried on one
    picture of the homepage: its candidates with their comps (`docs/site/core.md` → 2b,
    item 6);
  - a change to the section reader (`docs/site/core.md` → 3 → „Every section is read
    blind, whole") or to Assessment A's section or header verdicts, which do not read
    stage B, is tried instead on the homepage, every section read or judged and its
    header judged: the owner sees which sections fail and why, and the header's verdict.

  A change that only deletes a superseded passage, repairs a reference or moves text
  needs no sheet.
- **A change passes the dry run.** Before a change to the procedure is called done, the
  dry runs of `tests/dry-runs/scenarios.md` are walked in its five sets, one fresh
  `design-harness:dry-run-walker` agent per set, in parallel (a general-purpose agent
  given `agents/dry-run-walker.md`'s body as its prompt, with the plugin root, does the
  same). Each walker reads in full the skills and docs its set's runs follow and the
  fixture project's settings file with every record its set's runs read, walks
  each run step by step citing the passage each step follows, and returns pass or fail
  for every criterion common to every set and for its runs' own, with the passage at
  fault and a proposed fix. A failure is fixed in the procedure, and the failing set is
  walked again by a fresh walker until every run passes; the change's report names the
  sets walked and their results. Which sets a change walks:

  | The change touches | Sets walked |
  |---|---|
  | `docs/engine/steps.md` (every surface's runs take their steps from it) | 1, 2, 3, 4, 5 |
  | `skills/site-improve/SKILL.md`, `skills/site-look/SKILL.md` (N4 gives each a surface of the other kind) | 1, 2, 3, 4, 5 |
  | `docs/site/core.md` | 1, 2, 3, 4 |
  | `skills/ui-improve/SKILL.md`, `docs/ui/*.md` | 5 |
  | `skills/design-lessons/SKILL.md` (every run's step 8 starts it; L1–L3 start in it) | 1, 2, 3, 4, 5 |
  | `docs/site/records.md`, `docs/site/pictures.md`, `docs/site/app-pictures.md`, `docs/site/verification.md` | 1, 2, 3, 4 |
  | the fixture project's settings file (`tests/fixtures/profile/design-harness.json`) | 1, 2, 3, 4, 5 |
  | the fixture's site records (`tests/fixtures/profile/site/`, `docs/`) | 1, 2, 3, 4 |
  | the fixture's app records (`tests/fixtures/profile/app/`) | 5, and 3 and 4 (S5, S15, S17 capture the app's screens) |
  | `docs/site/page.md` (read by every run that renders directions or compositions, builds on the candidate, or runs the structure pass) | 1, 2, 4 |
  | `docs/site/look.md` | 1, 4 |
  | `docs/site/maintain.md` (S17 and S19 read it on the whole site) | 3, 4 |
  | `docs/site/whole-site.md` | 4 |
  | `skills/site-settle/SKILL.md` (the site sets' criteria read it: where a run ends on the settle question, and where it must not) | 1, 2, 3, 4 |
  | `skills/init/` (the skill, its templates, its scaffold), `skills/site-voice/SKILL.md` | 1, and 5 (N5 sets up an app's records) |
  | `skills/site-facts/SKILL.md` | 2 |
  | `docs/settings.md`, where it changes what a setting, a record's absence or a default means | the sets whose runs have that setting, record or default so (each run's state says which) |
  | `tests/dry-runs/scenarios.md` or `agents/dry-run-walker.md` | the sets whose runs or criteria changed |

  A consuming project that changes, outside a run, the lines its records give the
  routing — `IDENTITY.md`'s look and page lines and „Fixed and open", the look in
  `PRODUCT.md`, its „Design-run instructions" — walks the sets of its surfaces' kinds
  (1–4 for a `site` surface, 5 for a `ui` surface) against its own settings and
  records: the walker is given the project root in place of the fixture's, and reads
  each scenario's pages and screens as that project's of the same kind.
- **A change replaces text; it does not pile up beside it.** A rule that a new one
  supersedes is deleted in the same edit.

## Updating Impeccable and Intent

The plugin carries two third-party skill sets, pinned, so every session and every
consuming project runs the same version, and a new release never changes how a run
behaves halfway through a project. A run never reads a global install
(`~/.claude/skills/impeccable/`): it calls the vendored launcher as
`design-harness impeccable <verb>` and cites reference files as
`skills/impeccable/reference/<file>`.

An update is its own change, never part of a design run. A run whose
`design-harness impeccable context` output carries `UPDATE_AVAILABLE` says so in its
report and carries on with the pinned copy.

### What is pinned

| Folder | Upstream | Version | License |
|---|---|---|---|
| `skills/impeccable/` | github.com/pbakaus/impeccable, the `.claude/skills/impeccable/` folder of the tag | skill 4.8.0 (tag `skill-v4.8.0`), engine 0.1.18 (`scripts/VERSION`) | Apache-2.0: `skills/impeccable/LICENSE` and `NOTICE` |
| `agents/impeccable-finish-reviewer.md`, `agents/impeccable-asset-producer.md` | the same tag's `.claude/agents/` | 4.8.0 | Apache-2.0 (the same `NOTICE` names the change to the asset producer) |
| `skills/evaluate/`, `skills/fortify/`, `skills/journey/`, `skills/organize/` | github.com/ghaida/intent, `skills/<name>/SKILL.md` | 1.7.4 (tag `v1.7.4`) | CC0-1.0: `LICENSE` and `NOTICE` in each folder |

**Impeccable is unmodified.** Every file of `skills/impeccable/` except `LICENSE` and
`NOTICE` is byte-for-byte upstream's; never edit one. The engine binary is not in the
plugin: the launcher downloads it on first run into `~/.impeccable/bin/<engine version>/`
(or under `IMPECCABLE_HOME`) and refuses it unless its SHA-256 matches
`scripts/engine-checksums.txt`; `design-harness doctor` probes it. Two of its files
carry no license header of their own — `scripts/modern-screenshot.umd.js` (the npm
package modern-screenshot, MIT) and `scripts/live-browser.js` (upstream's own code);
`NOTICE` records what was found for each.

**The two agents are modified in one way only:** where upstream runs the launcher by its
path inside the skill folder (`.claude/skills/impeccable/scripts/impeccable <verb>`), the
plugin's copy runs `design-harness impeccable <verb>`. That touches four commands in
`impeccable-asset-producer.md`, which also carries a frontmatter comment line saying it
was modified; `impeccable-finish-reviewer.md` names no such path and is upstream's file
unchanged. The procedure cites them as `design-harness:impeccable-finish-reviewer` (the
comp-led build's review) and `design-harness:impeccable-asset-producer` (plates).

**Intent: vendored, because its license allows it.** Decided 2026-12-07 by reading the
upstream repository's license (`gh api repos/ghaida/intent/license`, and the `LICENSE`
file at tag `v1.7.4`): CC0 1.0 Universal, a public-domain dedication that permits
copying, modifying and redistributing without conditions. (The skill files themselves
carry no license line, which is why the license was first reported missing; the
repository's `LICENSE` covers them.) The four `SKILL.md` files are upstream's at
`v1.7.4` with one line added to each frontmatter, `disable-model-invocation: true` under
`user-invocable: true`: they never trigger on their own and are read by path, section by
section. `doctor` does not look for them under `~/.claude/skills/`; they ship in the
plugin.

Only these sections of Intent are used:

- `skills/fortify/SKILL.md` → "1. State inventory" and "4. Stress testing prompts"
  (Time stress, User behavior stress): the checklist for the states a design run
  captures;
- `skills/evaluate/SKILL.md` → "2. Cognitive walkthrough": run by Assessment A on a
  surface that is a sequence;
- `skills/journey/SKILL.md` → "1. End-to-end flow mapping" and "10. Journey state
  management", and `skills/organize/SKILL.md` → "3. Labeling systems" and
  "5. Wayfinding design": read by Assessment A when a task crosses surfaces or the
  problem is finding something. A whole-site run's structure pass uses organize's two
  sections across its sample, and gives fortify's catalog and evaluate's walkthrough to
  the surfaces it walks.

The other Intent skills were left out on purpose: they overlap Impeccable's critique,
`clarify`, `harden`, `onboard` and `audit`, or fall outside a design run (research,
metrics, decks, handoff packages, localization, platform ports), and their wide trigger
descriptions would take requests meant for the design procedure. The kept skills still
point at the absent ones (`/articulate`, `/include` …); an agent reading only its named
section never follows those.

### Updating Impeccable

1. Fetch the new release **outside this repository**: clone
   github.com/pbakaus/impeccable at the new `skill-v<version>` tag (its
   `.claude/skills/impeccable/` and `.claude/agents/` folders), or update a global
   install with `npx impeccable update` so `~/.claude/skills/impeccable/` and
   `~/.claude/agents/` hold the new release.
2. Copy the skill over the pinned copy, without the binary and keeping the plugin's two
   notice files:

   ```
   rsync -a --delete --exclude scripts/bin/ --exclude LICENSE --exclude NOTICE \
     <new release>/.claude/skills/impeccable/ plugins/design-harness/skills/impeccable/
   ```

   Then copy `impeccable-finish-reviewer.md` and `impeccable-asset-producer.md` from the
   release's agents folder into `plugins/design-harness/agents/`, and redo the one
   change: every `.claude/skills/impeccable/scripts/impeccable <verb>` becomes
   `design-harness impeccable <verb>`
   (`grep -n 'skills/impeccable/scripts' plugins/design-harness/agents/*.md` must then
   print nothing), and the frontmatter comment line goes back into each agent that
   changed. Leave every other file as upstream wrote it.
3. Update `skills/impeccable/NOTICE`: the skill and engine versions; upstream's own
   `NOTICE.md` at the new tag (copy any new section that covers a file of the skill);
   `LICENSE`, if upstream's changed; and the two files without a license header —
   check that `scripts/modern-screenshot.umd.js` is still byte-for-byte some release's
   `dist/index.js` of the npm package modern-screenshot (compare SHA-256 against
   `https://cdn.jsdelivr.net/npm/modern-screenshot@<version>/dist/index.js`) and record
   that version and its license, and that `scripts/live-browser.js` still carries no
   third-party code or license marker. A new file without a header gets the same check.
4. Read the diff of `skills/impeccable/reference/` for everything the procedure relies
   on by name, and fix the plugin's docs and skills (`docs/engine/`, `docs/site/`,
   `skills/site-*/`) where one moved or changed meaning: critique's Assessments A and B
   and `critique-storage`; new-work's directions, "Comp-led: the comp is a measured
   contract" and "Inspect and finish"; `visualize.md`'s comp rules and plates;
   `craft-floor.md`; the DESIGN.md format in `document.md`; and the launcher verbs
   `context`, `detect`, `generate-image`, `build-phase`, `comp-spec`, `embed-prompt`,
   `doctor` and `live-server` (`design-harness detect-overlay` parses the JSON line
   `live-server --background` prints, stops it with `live-server stop --keep-inject`,
   and calls the injected `detect.js`'s `window.impeccableDetectAsync`).
5. **The `IMAGE:` line contract.** `generate-image` must still print one line per image
   it made, of the form

   ```
   IMAGE: <path> (<size>, <quality>, <model>, …)
   ```

   The OpenAI spend ledger (`<main tree>/.design-harness/openai-usage.jsonl`, read by
   `design-harness openai-usage`) counts images from that line alone:
   `parseImageLines` in `tools/openai-usage/openaiUsageLib.mjs` reads it, and the
   `record-image-generation` hook (`hooks/record-image-generation.mjs`) writes one
   ledger row per line, matching the image to its call's `--out` and `--ref` arguments
   (`readGenerateImageArgs`). A changed format silently stops the count. Generate one
   image with the new binary and check that the line still parses and the hook writes
   its row.
6. Check the new copy runs: from `tests/fixtures/site/`, `design-harness impeccable
   context` (with `IMPECCABLE_HOME` set to an empty folder, it downloads the new engine
   and verifies it against the new `engine-checksums.txt`); `design-harness doctor`
   shows `impeccable` ok; `design-harness detect-overlay` writes its overlays for a
   fixture page served by `design-harness static-server tests/fixtures/site`; and
   `npm test` in `plugins/design-harness/` passes — its no-project-content test reads
   the vendored files too. In a consuming project, run Impeccable's own
   `design-harness impeccable doctor` from a surface's root: it reports drift in
   `DESIGN.md` or `PRODUCT.md` against the new version; let it repair only what it
   marks mechanical, and read the result.
7. Land the update as one commit that names the old and the new version.

### Updating Intent

1. Fetch the new release **outside this repository** (clone github.com/ghaida/intent at
   its tag, or `npx skills add ghaida/intent` in an empty folder). Read its license
   again (`gh api repos/ghaida/intent/license` and `LICENSE` at the tag): if it no
   longer permits redistribution, do not copy the new release; record that here and
   keep the pinned copy, or remove the four folders and have `design-harness doctor`
   check for them under `~/.claude/skills/` with install instructions in this section.
2. Copy `skills/{evaluate,fortify,journey,organize}/SKILL.md` over the pinned copies and
   the release's `LICENSE` into each folder, then put `disable-model-invocation: true`
   back under `user-invocable: true` in each `SKILL.md`, and update the version in each
   folder's `NOTICE`. Leave an installer's `.agents/`, `agent/` and `skills-lock.json`
   out of the plugin.
3. Check that every section named above still exists under the same heading and still
   means the same thing, and fix the plugin's docs that cite it and this file where one
   moved.
4. Run `npm test` in `plugins/design-harness/`, and land the update as one commit that
   names the old and the new version.
