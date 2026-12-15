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
