# An improve run — what exists, made better

Read by `/design-harness:improve-app` and `/design-harness:improve-readme`, before the docs of the
surface's kind. It says what the two share: how a run starts, what it never does, and what it may
ask.

**What it is for.** An app or a README that exists is kept, and made better: what is wrong is fixed,
what is missing is filled in, and what is no longer true or no longer needed goes. It keeps what the
owner chose: the look and, in a README, the message and the layout of the whole (an app's screen may
be recomposed in the app's own look, as `docs/ui/core.md` says). It never writes several versions of
a page's argument, proposes looks or layouts, or has the owner pick between versions of anything.
**One version is made of each thing that changes.** Where its checks fail it is mended with their
words; failing still, today's stays, or is put back, and the report says so.

## Starting

1. **The settings** are checked as `docs/engine/steps.md` → 0 → „The settings file is current" says.
   Where setup finds no surface to name (a project with nothing but a README, say), none is written
   yet: items 2 and 3 go by what the repository holds, and item 6 makes the file.
2. **The surface** is one of the command's kind: `ui` for `improve-app`, `readme` for
   `improve-readme`. Where the project has several, a word of the owner's that names one, by its
   name in the settings, its folder or what it is, picks it, and so does a page or a screen only one
   of them has, or an area an app's „A second area:" bullets name; else one question: „Which app
   should I improve?", one option per surface, its folder in the description. A folder that holds
   such a surface and is missing from the settings (`design-harness setup --dry-run --json` finds
   it) counts as one not set up yet.
3. **Where there is none**, nothing is made, and the run ends with one line:
   - no README, or one that holds nothing yet (`docs/engine/create.md` → „What a creation makes"):
     „There is no README to improve yet: `/design-harness:create-readme` makes one.";
   - no app, or only a framework's starter: the same with `/design-harness:create-app`.
4. **A request the command does not take** gets one line, and the run goes on with whatever else the
   note asks, or ends: a new message or a redesign of the whole README →
   `/design-harness:create-readme` makes a new one in place of this one; a new look for the app →
   `/design-harness:create-app` gives it one and keeps its screens; something of another surface →
   that surface's command, with the owner's words for it; a change to a website → asked for in plain
   words, without a command.
5. **The note** is read by the procedure of the kind: `docs/ui/run.md` → „The scope",
   `docs/readme/run.md` → „The scope". Typed alone, the command works on the whole: an app is
   reviewed, a README is checked against the repository and reviewed.
6. **A surface not set up yet** (no `PRODUCT.md`, or one git does not hold) is set up first
   (`docs/engine/setup.md`), and the run goes on with the request once setup has committed.

**Nothing is saved to go on with later.** A run cut short is typed again and starts over; the branch
it left stays, and is named where the owner asks. The return that ends a run (`NEXT: done`) names,
beside the report, the run's scratch folder, its worktree, the owner's branch and the server it
left, for a deputy that has to go on after the report. Its scratch folder, „the scratchpad" of every
doc, is `improve-<the time, date +%s>`, which it makes in the session's scratchpad.

## What it may ask

Each only where the session lacks the answer, and nothing else:

- which surface (above), and which area of an app (`docs/ui/run.md`);
- a setup's questions (`docs/engine/setup.md`), and what neither the settings' detection nor the
  code settles (`docs/settings.md` → „Writing the settings");
- a fix a binding rule blocks (`docs/engine/steps.md` → 3 → „A P1 or P2 finding whose recommended
  fix a binding rule blocks");
- the sign-in (`docs/engine/steps.md` → 2 → „Signing in");
- the lessons, once the owner says the work is done (there, 8).

**After the report** a correction is made as `docs/engine/steps.md` → 6 → „A correction the owner
makes" says: one changed version, built.
