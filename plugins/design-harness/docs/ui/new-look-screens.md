# An app in a new look — its other screens

Read by a creation's `screens` job, after `docs/ui/new-look.md`, whose „What changes, and what
stays" and „Nothing was lost" hold here. The owner has taken the look on the main screens; this job
carries it to every other one. It starts from the creation's notes, and first copies the files the
`new-look` job left in the creation's folder into its own scratchpad: the stock, the look, the
states file, the path reader's files and `<scratchpad>/before` are those copies. It asks nothing but
a sign-in that has expired.

## 1 — The app as it is now

The owner may have worked on the app meanwhile. Before the build, and again before step 6, the
commit the main tree sits on is brought in (`git merge --no-edit <that commit>`), the one merge a
job makes: nothing goes to the owner's branch. Where both changed a file, one implementer keeps what
the owner's change does and this look's appearance; where the two cannot be joined, the merge is
given up (`git merge --abort`), and the report says that the branch will conflict and on which
files. A screen that came with it joins the stock and the states file, by the inventory and capture
agents, and is built then where the groups are done, with no picture from before.

## 5 — Build

The orchestrator deals every screen of the stock that is not done into groups, by the part of the
app they belong to and so that no two groups share a file, and builds them as `docs/engine/steps.md`
→ 5 → „Phases built side by side" says:

1. **The shared parts the main screens did not take**, and the navigation's rest, alone.
2. **The groups**, in batches of at most three, until no screen is left, overlays and a second
   area's screens among them. A batch is saved once all of it is back; before the next, one
   implementer commits it, adds what its builders returned for other files and runs the checks. A
   screen is laid out as the look says for its kind and held beside the main screens, and where the
   craft floor or the „Refuse" list's „When torn" would make it louder, the look wins; what is
   written out on it becomes tokens. Something the look does not settle is made from its values, and
   returned: the orchestrator adds it to the look's file before the next batch, so that the same
   thing is not made twice in two ways. A screen no capture reaches is changed from its code, and
   named.
3. **The closing phase**, alone: what of the old look is still written anywhere (searched for by its
   values), the parts nothing uses any more, the polish and the detector run; then the records (7).

## 6 — Verify

The states file runs again on the whole app into `<scratchpad>/after`, with `--controls --against`.
Then, side by side:

- **Nothing was lost** (`docs/ui/new-look.md`).
- **Assessment A** (`docs/engine/assessments.md`) on the main screens and one of each other kind, as
  `docs/ui/create.md` → 6 has it: the look in place of a spec.
- **The set reader:** a fresh agent gets every after picture, at both viewports, the main screens
  first, in batches, and says of each screen what is cut off, overlaps, cannot be read or stands
  empty though it has something to show, and which screens look like another product's, and by what.
  One that keeps its look, or that the look's file sets apart with a reason, is no miss.
- **Lightness and colour vision, and the colour pairs** (`docs/ui/core.md` → 6 → „Lightness and
  colour vision"), on the main screens, in each theme.

Every miss goes into the fix rounds, at most two; a colour's value may still change, `DESIGN.md`
with it. What still fails then takes its plainest form in this look: the shared part as it stands
elsewhere, today's arrangement in the new colours and type.

## 7 — Records and report

**`DESIGN.md`** is written anew from the code, as `docs/ui/create.md` → 7 says of it: what the next
screen needs to belong. One that another surface shares is left to that surface, and the app takes a
file of its own in place of the link, or, where `recordPaths.design` names the shared one, in its
records folder, `design-harness setup --yes --surface <s> --set <s>.recordPaths.design=` then taking
the shared one out of the settings. Lines of the app's `CLAUDE.md`, its guides and „Design-run
instructions" that describe the old look are put right, a rule of the owner's only named. The
everyday section is filled again (`docs/engine/setup.md` → „The everyday section"), so that work on
the app from now on keeps to this look.

It returns, under `FOR THE CALLER:`: the preview link and the main screens' routes; how many screens
were changed, and which were not looked at, with why; what the look put behind a press, and where;
the words added; what kept the old look, with why; which e-mails, public pages or printed sheets
changed; a merge given up, with its files; a flaw that still stands; every test brought up to date;
the checks that failed before the work began and still do; the faults found that are not the look's,
each with its `/design-harness:improve-app` command; each choice taken with its runner-up.
