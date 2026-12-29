<!-- design-harness:everyday begin {{surface}}: written by design-harness (text {{stamp}}), which rewrites what lies between these two lines -->
## Design work on {{where}} outside a design run

{{whereStart}} is the design-harness surface `{{surface}}`, a product UI. A folder in it whose
`CLAUDE.md` opens with `<!-- design-harness:site -->` is a website and no part of it: only that file
holds there. The surface's records say how it must look and read: `{{design}}`, the look as built{{designAbsent}}, and `{{product}}`:
who uses it, „What binds every design direction" and „Design-run
instructions". Paths here are relative to the project root. A design run
(`/design-harness:improve-app`) follows its own procedure and passes over this section, and so does
every change the owner asks for in a design run's session after its report, which
`/design-harness:lessons` files as that session's lessons; it is for every other piece of
work here.

- **Before changing anything a user sees**, read `{{design}}` and `{{product}}` and build
  within them: a colour, a size or a spacing is {{tokens}}, never a new literal value;
  a component is one the code already has.
- **A request about how something should look, read or work** goes through
  `/design-harness:improve-app <the screen> <the request>`: a design problem
  („this list is heavy"), a screen that does not do its job. Everything else is built here: a feature, a component, a new screen, laid out like the app's nearest screen of its kind. Where such a build needs a design decision the records do not settle, say so at the end of the reply, with the `/design-harness:improve-app` command that would settle it.
- **A change that adds or changes a token** edits {{tokenFile}} and, where `{{design}}`
  exists, its frontmatter, in the same change. A change the rules of `{{design}}` do not
  cover is named at the end of the reply, with the `/design-harness:improve-app` command that
  would make it.
- **Pages are looked at** with `playwright-cli` in a named session or a `design-harness`
  capture tool, never the owner's own browser.
- **A change to what a user sees is looked at before it is called done**, in the running
  app, by the session that built it. Where the project's own instructions ask for more, or
  name other sizes or another account, they hold.
  - **At {{viewports}}** (`playwright-cli resize <width> <height>`): every screen, dialog and
    drawer the change touched, as a screenshot that is opened and looked at, never judged
    from the code or a text snapshot. A change of words alone needs only this.
  - **Every new or changed control is pressed**, and what it opens or changes is looked at
    at the same sizes. One that saves is pressed only on a test account that `{{product}}`
    → „Design-run instructions" or the project's instructions let a run or a session
    write to, and what it changed is set back; with no such account it is not pressed. One
    that sends something to a person, pays, or deletes a record this session did not make is pressed
    only where a confirmation comes first, and the confirmation is cancelled.
  - **The empty state and a failure**, for every change but one of words alone: nothing
    entered yet, or nothing found; and the load or the save behind what changed failing,
    also where the screen it then shows is older than the change. One the account does not
    show is fed to the page: `playwright-cli route` answers the request with nothing, or
    with an error.
  - **A fault is fixed, and the place looked at again**: something cut off, overlapping,
    out of reach, missing or unexplained, a control that does nothing, a break with
    `{{design}}`. The reply ends with a line or two: what was looked at, what that led to
    fixing, and what could not be looked at or pressed, with why.
- **When the owner corrects a design** („make it quieter", „the empty state should say
  X"), the reply that makes the correction ends by offering `/design-harness:lessons
  {{surface}}`, so the correction reaches the records.
<!-- design-harness:everyday end {{surface}} -->
