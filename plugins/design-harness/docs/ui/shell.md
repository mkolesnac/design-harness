# The product-UI procedure — a second shell

Read by a product-UI run whose argument is `<surface>@<start route>`, after
`docs/engine/steps.md`, `docs/ui/core.md` and `docs/ui/whole-surface.md`, which it builds
on. It replaces the passages it names; the rest of those files applies.

## A second shell (`<surface>@<start route>`)

Some products give one role a navigation of its own over the same records, in place of
the surface's main one: a team owner's view across several members' workspaces, an
administrator's console, a reviewer's queue. It is reached under a route of its own —
the start route — and is judged as its own surface, on the same records, by the
whole-surface run: its screens are the ones the start route leads to and its own
navigation reaches (in the fixture's app, `app@/team` would be a team owner's view
across its translators' workspaces). Everything in `docs/ui/whole-surface.md` applies; what
changes is below.

## 0 — Scope and the user's notes

- **Roles and their jobs, before the sample.** Whole-surface judging looks at how the
  shell looks; it never asks whether the people it serves can do what they came for,
  and a shell that looks right can still lock its owner out. Before capturing, write
  down each role the shell serves and two or three jobs each comes to do — as
  „Design-run instructions" list them, else from `PRODUCT.md` → Users and the shell's
  code (its role checks, the actions each role is offered). Typically: the shell's
  administrator (open any member's workspace and work in it, invite someone, start a
  setup for several workspaces at once); a member without admin rights, for what they
  are assigned; and a person who works in several of the shell's workspaces (see what
  needs their action across them, in one place, and do it). In the fixture's app: the
  team owner opens a translator's invoices and corrects one; a translator billing in two
  teams sees both teams' unsent invoices together.

## 2 — Capture

- **The account holds the shell's role.** Where the surface's saved sign-in is of an
  account the shell does not admit, the run signs in as one that holds the role — the
  one „Design-run instructions" name, else the one the owner gives
  (`docs/engine/steps.md` → 2 → „Signing in") — and the verdict says which account it
  read. An account the run borrows — one that other trees or other people sign in as —
  is used read-only: nothing is pressed that writes, and the verdict says the account
  was borrowed.
- **The shell's first-use step** — an agreement a new member accepts, a profile they
  complete before anything else — is its real zero state: it is captured before it is
  accepted, and never accepted on an account where that cannot be undone.
- **Each role, each job.** Sign in as each role and try each job far enough to see
  whether a path exists and how it reads: where the entry is, how many steps, whether
  the user knows whose workspace they are in. Stop before saving: whether the save lands
  correctly is the product's own tests' question, not a design run's. A job with no path
  is a finding of the first tier, above anything visual. A role with no account to sign
  in with is named unjudged, and so is each of its jobs; so is the person in several
  workspaces where „Design-run instructions" name no such account. The screens and
  steps a job passes through are captured and judged for that job, though they lie
  outside the sample (this replaces, for them, the sentence „What lies outside the
  sample" of `docs/ui/whole-surface.md` → 2 → „Steps 2b–2d are skipped").
- **A press that writes for several workspaces at once** (a setup started for each
  ticked workspace) is not made: the screens behind it are named unjudged
  (`docs/ui/core.md` → 2 → „Reaching a state").
- **The sample** (replacing `docs/ui/whole-surface.md` → 2 → „A sample instead of a
  screen"): the shell's home, its list of the workspaces it oversees, its period or
  planning view where it has one, its settings with the part that sets the workspaces
  up, one screen of a flow it runs for several workspaces at once, one list it gathers
  across workspaces (each of its tabs), one workspace opened from the shell (its
  breadcrumb included), one drawer, and the screen where the shell's own people are
  managed — plus the navigation and the switcher between workspaces as they appear on
  any of them. „Design-run instructions" may name these screens under step 2: a
  sample they name for a whole-surface run is the main shell's and is not taken here;
  only screens they name for this shell's start route are. The run prints the sample
  before capturing, as for a whole-surface run, and captures each screen as
  `docs/ui/whole-surface.md` → 2 says: at the judging viewport, in one state — the
  gathered list's tabs and the two sizes below aside. Where the account „Design-run
  instructions" name for the zero state does not hold the shell's role, each screen is
  captured in its everyday state on the role's account, and its zero state is named not
  captured, with why (the shell's first-use step aside).
- **Two sizes, not one.** The shell exists for scale, so its home and the gathered list
  are captured with two workspaces and with as many as the account's shell holds, and
  the verdict says which it is about where they differ. Where the product lets one
  shell hold another (a group above groups), note whether the account's has one; where
  it has none, say the nested case is unjudged. Where the account's shell holds no more
  than two workspaces, the larger size is named unjudged: a shell's workspaces are
  records other people work on, never added to reach a state (`docs/ui/core.md` → 2 →
  „Reaching a state").

## 3 — Diagnose

- **Two extra questions for Assessment A.** Does the user always know which scope they
  are in — the shell, or one workspace seen from it — without reading the URL? And
  with the logo covered, does the shell read as the same product as the surface's main
  shell, or as a second app bolted on? A capture of the main shell's home screen, taken
  on the role's account where it has one, else as the account „Design-run
  instructions" name for the everyday state, signed in as `docs/ui/core.md` → 2 →
  „Where and as whom" says, is put beside the shell's home to answer it, both taken
  with the mark hidden, as `docs/ui/whole-surface.md` → 2 → „The sample with the logo
  covered" takes them.

## 4 — The recommendation

- **Verdict.** The two tiers of `docs/ui/whole-surface.md` → 4, the surface-wide tier
  limited to rules that change this shell; a proposal that would also change the main
  shell is named as such, with its blast radius on both. The screen queue lists the
  shell's routes, followed up with `/design-harness:improve <surface>/<route>`.
