# The saved run — what outlives a session, and how a creation goes on

Read by every creation (`/design-harness:create-site`, `/design-harness:create-app`,
`/design-harness:create-readme`) and by each of its jobs, that of a site where it finds work to go
on with. A creation is long, and the session it
runs in can end anywhere: a limit reached, a window closed, an owner who answers tomorrow.
`design-harness run` (`--help` prints its commands) keeps what it has, so the same command typed
again goes on with it instead of starting over. An improve run, and a setup it starts, are not
saved: they read none of this.

What is kept (`docs/settings.md` → „The saved runs"): the request, the steps finished, the owner's
answers, the run's folder and its worktree. What is not: the conversation, the agents, the servers,
and any answer that may hold a password or a key.

## An unfinished creation

Before a creation starts anything, `design-harness run list --command <create-site | create-app |
create-readme>` prints the unfinished creations of its command: the surface, the request, the steps
finished, the owner's answers, and whether each is free, held by this session or still open in
another window. With none, it goes on and says nothing of it. Where the owner asks in so many words
to go on with one that has already reported, `run list --all` names it.

**The question.** Where there is one, one `AskUserQuestion` call, one question, asked before any
other, written for an owner who may have forgotten it: „You have unfinished work: `<what, in plain
words>`, from `<when>`. `<What is done, and what the owner picked>`. `<What is left>`. Go on with
it?" — no step numbers, no file names. Its options:

- „Continue (Recommended)" — its description names the step it goes on at, in plain words →
  „Going on with a run", below;
- „Start fresh" — its description says what goes: „Throws away its drawings" and, where it has a
  branch of its own (`run list` says where it is not), „and its unfinished branch `<branch>`, with
  what is built on it", then „and starts this from the beginning." → `design-harness run discard
  <id>`, then the creation starts from its beginning, with the words typed now, or, with none, the
  saved request;
- „Something else" — „This work stays saved, and you start on another request." → the saved
  creations stay, and this one starts from its beginning with the words it was typed with. For a
  site it reads „Make another site" — „This work stays saved, and you start on a new site beside
  it."

**Where there are several**, the options are the three saved last, „Continue: <what, in plain
words>" each, the first marked „(Recommended)", then „Something else", and the question's text names
any left out; one to throw away is named under „Other": it is discarded, and the question is asked
again where others are left.

**One still open in another window** is never gone on with beside it (a site's is left to that
window, and the new site is started without a question): two sessions editing one worktree undo each
other's work. The question then says so in its text, with when it was last saved, and its options
are „Leave it to that window (Recommended)", which ends this command with one line, and „Go on here
instead", whose description says the other window must not go on with it (`run resume …
--take-over`).

**One this session holds** whose work is in the conversation is not asked about and not resumed: the
session goes on with it, in its worktree, entered again by its path (`EnterWorktree`) where the
session has left it. Where the conversation no longer holds it (it was cleared or summarised), it is
asked about and resumed as any other. One the owner stopped is resumed all the same, asked nothing.

## A creation's jobs

A site's creation has none: it does its steps itself (`docs/site/create.md`). Each job of another
(`setup`, `app`, `new-look`, `screens`, `readme`: `docs/engine/create.md` → „The jobs") is saved as
a part of its creation, with `--part-of <the creation's id>`, and asks nothing about unfinished
work. `run list` names it only beside that id (`run list --part-of <id>`): it is gone on with
through the creation. Where the creation goes on, an unfinished job for the same thing is continued
(„Going on with a run", below), and any other is thrown away (`design-harness run discard <id>`).

## Saving as the run goes

**Where it starts saving:** a creation where `docs/engine/create.md` → 0
says, a site's where `docs/site/create.md` → 0 does; a `setup` job where
`docs/engine/setup.md` → „Step 1 — The machine" does; any other job at its step 1, before anything
is captured. The words it was given are written to a file in the session's scratchpad, then:

```
design-harness run start --command <create-site|create-app|create-readme> --scratch <the session's scratchpad> --words-file <that file> [--surface <s>]
design-harness run start --command <setup|app|new-look|screens|readme> --part-of <the creation's id> --scratch <the session's scratchpad> --words-file <that file> [--surface <s>]
```

`save` and `finish` without an id act on the run this session took up last: a job, while it runs;
once it is finished, its creation again.

**The run's folder** is the one it prints. From then on „the scratchpad", `<scratchpad>` and „the
run's scratch folder" in every doc mean that folder: what is written beside it is not saved. The
prompt of an agent that writes a file gives the full path to write it to; a blind agent's gives only
the paths its passage names, never the folder, which holds the findings and the keys. Its name says
nothing of the page, so a blind reader may be given a path in it.

**The creation's worktree is saved at once**, as soon as its branch is at the commit it starts from
(`docs/engine/steps.md` → 1 → „Isolation") and before that step is finished: `design-harness run
save --entered-tree`. A session that ended before it would leave a worktree nobody goes back to. A
job works in the creation's worktree and saves it without the flag; each step a job saves is kept as
the creation's too, so a creation gone on with puts the worktree back to what its job's last
finished step left.

**The notes, `run.md`** in that folder, are what a session that has seen nothing of this one goes on
from, so they are written for that reader, as the run goes:

- first `## The request`: the owner's words verbatim, and what each pasted screenshot shows, since
  the picture itself is not kept;
- then one section per finished step, headed with the step's name as it is saved: what it found and
  what it decided, with the reason; what each agent returned, or the file that holds it; each file
  made and what it is, the key of a blind set included; every value a later step takes from this
  one;
- in the section of the step they came in, the words the owner typed outside a question, a
  correction or a wish, verbatim. Their answers to questions are saved by the plugin's hook and are
  not copied here.

No password, key or other credential is ever written there.

**After each finished step** its section is written, then:

```
design-harness run save --step "<the step's number and heading: 2 — Capture>"
```

It refuses a step `run.md` has no section for. A step with parts is saved part by part, each named
after the step („3 — Diagnose: the page", „5 — Build: phase 2"), wherever a later session could
begin after it: the diagnosis, each question once answered, each set of drawings finished, each
slice or phase of a build (phases built side by side as one step, once all of them are back: „5 —
Build: phases 2 and 3"), each fix round. Where `save` says the run is held by another session, the
owner went on with it there: the run stops at once, with one line saying so.

## Going on with a run

1. `design-harness run resume <id> --scratch <the session's scratchpad>`, a creation from the main
   tree, a job from the creation's worktree, which the session does not leave. It puts the run's
   folder into this session's scratchpad and the worktree back to what the last finished step left,
   and prints the request, the finished steps, the owner's answers, the worktree and what changed in
   the project meanwhile. Edits the interrupted step had made are put aside under the ref it prints,
   which the run tells the owner in one line: they may be the owner's own. Its `awake:` line goes to
   them as at the start.
2. Enter the worktree it names (`EnterWorktree` with its `path`), unless the session sits in it.
   Where it says the worktree and its branch are gone, the creation enters a new one and repeats the
   steps it no longer lists as finished.
3. **What the project changed meanwhile.** Where the files it prints touch the surface's root or a
   record of the surface (for a site: its folder, or a file `product.md` was written from), the
   creation brings them in before it takes up a job: `git merge --no-edit <the commit the main tree
   sits on>`. Where the last finished step is phases built side by side whose files are not
   committed yet, they are committed first, in one commit, by an agent, since a resume after the
   merge would no longer put them back (`docs/engine/steps.md` → 5 → „Phases built side by side"). A
   conflict is given up (`git merge --abort`): the creation goes on from the commit it started on,
   and the report says the branch will conflict. In a new look for an app the merge is the `screens`
   job's (`docs/ui/new-look-screens.md` → 1), and no capture is taken again. Else, after a merge,
   only what the changed files reach is done again, once items 4 and 5 are done and before item 6:
   the captures of the pages they draw, and each finding and line of copy that rests on them,
   checked against the new captures. What the owner picked stands; where a change leaves a pick
   nothing to stand on (its section is gone), the report says so. For a site, `product.md` and
   `pages.md` are corrected from the changed files before a page is built.
4. Read what the run reads: its docs in their order, the settings resolved once more in the worktree
   (`docs/engine/steps.md` → 0 → „Resolve the settings once"; a site has none, and its server is
   started as `docs/site/create.md` → 3 says; a `setup` job reads them as `docs/engine/setup.md` →
   „Step 3 — The settings" says), then `run.md` whole.
5. Start again what did not outlive the session, when a step first needs it: the dev server
   (`docs/engine/steps.md` → 1 → „The surface's dev server"), and the sign-in where the saved one
   has expired.
6. Go on at the first step not finished, from its beginning. Files a step not finished left in the
   folder are written over, never judged or built from. Commits it had made on the branch, which
   `resume` lists, stand: a build's next agent is told of them and builds what they lack.

**No finished step is repeated, and nothing the owner answered is asked again**, but an answer
printed as not saved that a step still needs. An agent of the earlier session cannot be resumed:
where a step says to resume one, a fresh agent gets its prompt, with what `run.md` says it returned.

The run then says in one line what it goes on with, and saves as before.

## The end of a run

- **A job** runs `design-harness run finish` right after its report: the creation goes on, and holds
  what the job found in its own notes.
- **A creation** is saved at its report („5 — Report", a site's „8 — Report"): by that name it is no
  longer offered as unfinished (a site's last pass, cut short, is not made again; where the owner
  waits for it, one line says so, and that the site is whole without it). When the owner says the
  work is done, it is finished as „The end" of its own doc says, which removes the record of each
  job still saved; thrown away, it takes its jobs, its worktree and its branch with it.
- **One that stops for something the owner must put right first** (a server that does not start, a
  sign-in that fails) is left saved: the same command goes on from there.
- **A worktree to remove.** `ExitWorktree` removes only a worktree entered by name in this session.
  So wherever a step removes the worktree, a creation that was resumed leaves it (`ExitWorktree`
  with `keep`), then `design-harness run discard <id>`, in place of `finish`, removes it with its
  branch and its record.
