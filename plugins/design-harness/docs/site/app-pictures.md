# Pictures and recordings of the app's own screens

Read by the session that makes a new site, before its app is photographed (`docs/site/create.md` →
3), and by the agent that takes them. Paths written `docs/…` are under the plugin's root;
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
  of the app. A server started for this is stopped once the pictures and any
  recording are made.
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
- **What is on them** is what the account holds: nothing is entered, changed or sent for a
  picture; for a recording, see below.

## A recording of the app

Once the pictures are taken, and where `design-harness doctor` finds `ffmpeg`, the same agent looks
for one or two moments in the app that a still cannot tell, and records them.

- **Which moment.** One where a stranger, who reads none of the words on it, sees something people
  want the product for come about, such as scattered things falling into order, an answer or a
  finished thing appearing, one small act changing much of the screen, or something going on by
  itself. What comes about is what it shows, and it fills most of the picture. Filling in a form,
  opening a page or going through a menu is no such moment, nor the way to one: what has to be typed
  first is typed before it starts. Nor is one whose outcome has to be read before it means anything.
  An app that holds none gets no recording, and that is said in the return.
- **What may be changed for it.** In a demo account the owner named in this run, the moment may
  save, and a screen too empty to show it is filled first with believable entries, all made up, the
  names of products and companies too, with no web address, email or telephone number that could be
  somebody's. Nothing is sent to anyone, nothing that was there is changed or deleted, and what was
  added is taken out again where the app lets it; what stays is said in the return. In any other
  account nothing is saved, in looking for the moment either: it is one such as a search, a filter
  or another view.
- **Made with** `design-harness app-reel <script.json> --out <app>/<name>.mp4 --surface <u> --base
  <its URL>` (its `--help` gives the script). It is four to ten seconds long and starts near what
  changes, close enough that the words that matter are read at the size it will stand at on a page,
  and never cut by its edge; the last state stands still for a second or more before it fades.
  Recorded a second time for a phone, as `<name>-phone.mp4`, in a window 390 wide with an upright
  `size` and `"cursor": false`, where the app has a phone view.
- **Judged once**, from the `.frames.jpg` it writes: the moment is there, and what is seen
  is what the app does. What fails is recorded once more, or dropped.
- **Returned** for each: its files, and what happens in it, in a line.
