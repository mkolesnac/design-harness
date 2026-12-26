# A product-UI run: the scope and the surface's records

Read by `/design-harness:improve-app` at step 0, after `docs/engine/improve.md`, which has
checked the settings and found the surface: one of kind `ui` (an app, an internal tool, any
surface that is not a marketing site). The run takes a problem the owner describes about a
screen of the product — „the new-invoice flow is confusing", „the invoice list is heavy", or
just a route — or the whole app, and carries it to a verified result: diagnose, print, build
(phase by phase where the change is structural), verify and report.

It works on the screens the app has, in the look the app has. It builds one version of each
thing: it proposes no directions, draws no alternatives and asks the owner to pick between
none. The owner is asked only at the stops `docs/ui/core.md` → „Where a product-UI run
stops" lists; everything else is decided by the run's own recommendation, printed as it
goes, and changed afterwards if the owner disagrees.

**The steps are `docs/engine/steps.md`'s.** What every product-UI run adds to them is
`docs/ui/core.md`, under the same step numbers; it replaces a sentence of the engine only
where it says so, and where it is silent the engine's step applies as written.

## The scope

Read from the owner's note:

- **Nothing typed, or words that ask for the whole of it** („review the whole app") — a
  whole-surface run (`docs/ui/whole-surface.md`): a sample of the app's screens and its
  users' journeys judged as one product, what every screen shares put right, and the
  screens that need a run of their own queued. What the words say beyond that is the run's
  note. Where the surface's records name a second area — a role's own navigation over the
  same records, in place of the main one (`docs/ui/second-area.md`) — the run covers one
  area, as step 0 settles (below, item 3).
- **A note that names a second area** („the team view") — a whole-surface run on that area.
- **A note that names a screen**, by its route („/invoices") or in words („the invoice
  list") — that screen, its route found from `surfaces.<s>.pagesDir` and the surface's
  navigation. A route with a parameter takes a real value (`/clients/42`), or keeps the
  parameter's name, which the run fills from the capture account's data.
- **A note that names an overlay** („the rate modal on /invoices") — the overlay is the
  screen of the scope.
- **A note that names no screen, only a problem** — the run finds the screen
  (`docs/ui/core.md` → 0).
- **A screen the app does not have** — a route nothing serves, or a note that asks for a new
  screen („a screen where a translator sees what each agency owes") — is not made here. One
  line says so, with the closest routes the app has where a route was given (it may be
  mistyped): build it first, then `/design-harness:improve-app` with its name. The run ends
  there, unless the note also holds a problem on a screen that exists. A new overlay or tab
  on a screen that exists is a change to that screen, and the run takes it.
- **A note that asks for a new look for the app** — one line says that the run keeps the
  look the app has and gives `/design-harness:create-app` with the owner's words, which makes
  another one for the same screens; it goes on with the problem the note holds, where it holds one,
  and ends otherwise.

**What a note widens.** A note that names a part of a screen, or one problem on it, has the
screen diagnosed whole, so that the fix fits, and builds only what the note asks; what else the
diagnosis finds is reported open, with its command. A screen named alone, or a note that judges
it as a whole („heavy", „confusing"), gets every fix its diagnosis recommends.

**A command this procedure gives the owner** is `/design-harness:improve-app <the screen's
route or the area's name> <the request>`, the surface's settings name standing first where
the project has several apps.

## Step 0 — the surface's records

1. **Resolve the settings** from the project root:
   `design-harness config show --surface <s> --port auto` (`docs/engine/steps.md` → 0).
   Every step names settings, records and defaults by their dotted path and takes their
   values from this output; settings that do not resolve stop the run with the message
   the command prints.
2. **Read the surface's records**: `PRODUCT.md` (`surfaces.<s>.records.product`),
   `DESIGN.md` (`surfaces.<s>.records.design`; a surface without one is said to have
   none), and `PRODUCT.md` → „Design-run instructions", held through the run as
   `docs/engine/steps.md` → 0 → „The surface's own rules" says; the files the
   instructions name under step 0 are read now.
3. **Which area**, on a whole-surface run whose „Design-run instructions" name a second
   area (`docs/ui/second-area.md` → „A second area"). A note that names one of the
   surface's areas — by the name the records give it, its start route, or the main
   area's users — picks it, and only what the note says beyond the words that name it is
   the run's note. Otherwise, before anything else is done, one `AskUserQuestion`: „Which
   part of `<surface>` should this run review?" — the main area first, described by who
   works in it (`PRODUCT.md` → Users) and its navigation, then one option per second area,
   by its name, its start route and who works in it; past four options, the question's text
   names the rest, each answered under „Other". No option is marked „(Recommended)": which
   part is reviewed is the owner's choice, not a finding of the run. However the area was
   settled, the run prints it in one line, then goes on.

Then the run follows the files below, from step 0 of `docs/engine/steps.md` on.

## The files a run reads

In this order, each adding to the steps of the files before it under the same step
numbers:

1. **This doc**, at step 0, and **`docs/engine/steps.md`**.
2. **`docs/ui/core.md`** — what every product-UI run does.
3. **`docs/ui/whole-surface.md`**, on a whole-surface run.
4. **`docs/ui/second-area.md`**, on a whole-surface run on a second area.
5. **The surface's „Design-run instructions"**: a bullet outside a step heading binds the
   whole run, and a rule under a `###` heading naming a step (`### 3 — Diagnose` …) is read
   with that step, by whoever reads it. A `PRODUCT.md` without the section adds nothing.

**Read in one message.** Once step 0 has the scope and its area, the docs of items 1 to 4
not read yet are loaded together: `design-harness docs reads engine/steps ui/core <those of
items 3 and 4 the run takes>` prints the `Read` calls that load them whole, all made in one
message.
