# Pictures of the app's own screens

Read by the session that makes a new site, before its app is photographed (`docs/site/create.md` →
3), and by the agent that takes the pictures. Paths written `docs/…` are under the plugin's root;
`<u>` is the app's surface in the settings, and `<app>` the folder the pictures go in.

## The capture command

- **Its server.** `design-harness config show --surface <u> --port auto`, run in the site's worktree
  once the site's server answers, so that the port is another, gives the app's URL and how it is
  started; for an app with no records yet, that command and the wait for its server are the ones
  `docs/engine/steps.md` → 0 → „Resolve the settings once" gives for such a `<u>`. Where nothing
  answers there, its dependencies are installed as its „Design-run instructions" → `### 2 — Capture`
  say, else with the package manager its `start` runs, in the folder of its lockfile, and it is
  started and waited for as `docs/engine/steps.md` → 1 → „The surface's dev server" says. Where it
  still does not answer, the command that started it is stopped and the site does without pictures
  of the app. A server started for this is stopped once the pictures are taken.
- **The account** is the demo account the owner named, or the one they sign in with: never a test
  account, whose names and records are made up. An app with no sign-in (`surfaces.<u>.signIn`
  `null`) is captured as it opens. `design-harness login <u> --base <its URL>` opens a window for
  the owner, or signs in with the account's variables (`--user "$<VAR>" --password "$<VAR>"`); no
  value of theirs is written down anywhere.
- **The pictures.** Each is one screen in one state at one window size, an entry of a states file in
  the run's folder (`design-harness app-shots --help` gives its form): its route, the steps that
  bring it there, its viewport. `design-harness app-shots --surface <u> --base <its URL> --states
  <that file> --out <app>` takes them all. A tool that stops with exit 3 has no sign-in or an
  expired one: it is signed in again, once, and never captured signed out.
- **What is on them** is what the account holds: nothing is entered, changed or sent for a picture.
