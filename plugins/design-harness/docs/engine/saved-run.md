# The saved run — what outlives a session, and how a run goes on

Read at step 0 by every `/design-harness:create-site`, `/design-harness:create-readme` and
`/design-harness:improve`, the setup any of them starts included (`docs/engine/setup.md`). A run is long, and the session it runs in can end anywhere: a
limit reached, a window closed, an owner who answers tomorrow. `design-harness run`
(`--help` prints its commands) keeps what the run has, so the same command typed again
goes on with it instead of starting over.

What is kept (`docs/settings.md` → „The saved runs"): the request, the steps finished, the
owner's answers, the run's folder and its worktree. What is not: the conversation, the
agents, the servers, and any answer that may hold a password or a key.

**The runs that are saved:** every design run, under `--spec` and `auto` too, every setup,
every sync and every creation. A `--verify` run and a site's record task (`skills/improve/SKILL.md` →
„Step 0", item 4) are short and are not: they skip this doc, but a record task for an unfinished
setup of its surface (below).

## An unfinished run

Before the run starts anything, `design-harness run list --command <create-site |
create-readme | improve | setup | sync>` prints the unfinished runs of its kind: the surface, the request, the steps finished, the
owner's answers, and whether each is free, held by this session or still open in another
window. With none, the run goes on and says nothing of it.

**Which of them the command is about:**

- **`/design-harness:improve` with no argument** — every one listed, design runs (`--command
  improve`), syncs (`--command sync`) and setups (`--command setup`) alike, in one list, the last
  saved first.
- **`/design-harness:improve` where it asks for a sync of a named surface, or with news of
  the product** (`skills/improve/SKILL.md` → „A sync, or a design run") — every sync listed
  that covers a surface this one would, and a design run whose request is the same, word for
  word. The others are left as they are, and the run says in one line which they are and that
  they stay saved.
- **`/design-harness:improve` with any other arguments** — those design runs whose request is the same, word for
  word, or whose scope is what the arguments name (the same page, screen, new screen,
  whole surface or README), both with `--spec` or both without. The others are left as
  they are, and the run says in one line which they are and that they stay saved. Where
  the owner asks in so many words to go on with a run that has already reported, `run list
  --all` names it.
- **An unfinished setup** — every `/design-harness:improve` on its surface, whatever it asks
  for, a site's record task and `--spec` included, since that surface cannot be worked on before
  its setup is finished: it is asked about once the surface is known (`skills/improve/SKILL.md` →
  „A surface not set up yet"). Under `auto` and `--verify` nothing is asked: the surface counts as not
  set up, and the run ends as that section says. A setup of another surface is left as it is, and named in the same line as
  the runs left.
- **`/design-harness:create-site`, `/design-harness:create-readme`** — every creation the same
  command started (`--command create-site`, `--command create-readme`). One the other command
  started stays saved, and nothing is said of it.

**The unfinished-run question.** Where the command is about one, one `AskUserQuestion`
call, one question, asked before any other of the run's but the settings' (step 0) and, for a setup asked about
once its surface is known (`skills/improve/SKILL.md` → „A surface not set up yet"), the surface
question, where one was asked (there, „Step 0", item 3). It is
written for an owner who may have forgotten the run: „You have unfinished work: <what, in
plain words>, from <when>. <What is done, and what the owner picked>. <What is left>. Go
on with it?" — no step numbers, no file names. Its options:

- „Continue (Recommended)" — its description names the step the run goes on at, in plain
  words;
- „Start fresh" — its description says what goes: „Throws away its drawings" and, where
  the run has a branch of its own (`run list` says where it is not), „and its unfinished
  branch <branch>, with what is built on it", then „and starts this from the beginning.
  Your product's notes stay."; for a setup: „Asks again from the beginning; your earlier answers
  are listed for you to confirm. Files setup already wrote stay.";
- with no argument to `/design-harness:improve`, where none of the runs listed is a sync
  and the project has something to sync: „Bring everything up to date" — „This work stays
  saved, and Claude checks what changed in the product instead. To start on something else,
  type it under Other."; otherwise „Something else" — „This work stays saved, and you start
  on another request." Neither is offered for a setup where the command was typed
  with an argument, which is then about that setup's surface, whether it names it or its note led
  there, where the owner has just picked that surface at the surface question, or where that surface is the project's only one: there is nothing else to do there first.

Where the command is about several, the options are the three saved last, „Continue:
<what, in plain words>" each, the first marked „(Recommended)", then, with no argument
to `/design-harness:improve`, the last option above, and for any other command „Something
else", and the question's text names any left out; one to throw away is named under „Other".

**A run still open in another window** is never gone on with beside it: two sessions
editing one worktree undo each other's work. The question then says so in its text, with
when it was last saved, and its options are „Leave it to that window (Recommended)", which
ends this run with one line, and „Go on here instead", whose description says the other
window must not go on with it. With no argument to `/design-harness:improve`, the last option
above stands third.

**A run this session holds** whose work is in the conversation is not asked about and not
resumed: the session goes on with it, in its worktree, entered again by its path (`EnterWorktree`)
where the session has left it. Where the conversation no longer holds it (it was
cleared or summarised), it is asked about and resumed as any other. A creation the owner
stopped is resumed all the same, asked nothing (`docs/engine/create.md` → 0, item 3).

**A design run a sync starts** (`docs/site/sync.md` → „Step 8 — Record, report, and what
comes next") asks nothing either: an unfinished run of the same request in the sync's
worktree is continued.

**A part of a creation** — the setup and the design runs `/design-harness:create-site` or
`/design-harness:create-readme` starts (`docs/engine/create.md`) — asks nothing about unfinished work either. A run is one where
this session holds an unfinished creation (`design-harness run list --command create-site`
or `--command create-readme` names one „held by this session") and that creation started it: the setup by following
`docs/engine/setup.md` as its step 1, a design run with the Skill tool. It is saved with
`--part-of <the creation's id>`, so `run list` names it only beside that id (`run list
--part-of <id>`) and no other command offers it alone: it is gone on with through the
creation. Where the creation goes on, an unfinished part of the same request is continued
(„Going on with a run", below), and any other part is thrown away
(`design-harness run discard <id>`).

**Under `auto`** nothing is asked. A part of a creation under `auto` follows „A part of a
creation" (above), its list being `run list --part-of <the creation's id>`; for any other,
a free run started under `auto` by the same arguments,
word for word, whose worktree is the one this session sits in, or that has none, or where
this session sits in none, is continued. Any other is left as it is, and the report names
it in one line.

**What each answer does:**

- „Continue", „Go on here instead" (with `--take-over`) → „Going on with a run", below.
  A setup gone on with is followed, once it is finished, by the request typed now, or where
  none was typed by the one it was saved with, a sync, a design run or a site's record task, as that
  request asks; one saved with an empty request goes on as the design run it was started for, on its
  saved surface and scope, never as a sync. One that `run list` prints as `init` was saved by the
  setup command 3.x had, whose arguments, a folder or a brief, ask for no work on a surface: with no
  argument typed now, the run ends with the setup's report, whose last line names
  `/design-harness:improve <s>` for each surface set up. It was saved with no surface: it is a setup
  of each surface its `run.md` names, or, where that names none, of the one the command typed now is
  about, else of the one the surface question picks.
  A sync gone on with takes news the owner typed now as rows more of its Step 1, each taken
  through the steps already finished on its own, what those steps had settled standing as it
  is. Where the command typed now covers a site or a README the saved sync does not, the
  report names each with the command that brings it up to date (`/design-harness:improve <its
  name>`, with the news where some was typed).
- „Start fresh" → `design-harness run discard <id>`, then the run starts from the
  beginning, its arguments the ones given, or with none the saved run's request; a saved
  design run whose request is empty starts again as a design run on its saved surface and
  scope, never as a sync. For a setup, nothing is discarded first: the command goes on as it was
  typed, or with no argument with the saved setup's request (an empty one, or an `init`'s, as above), and the setup it starts begins with
  `--replace <id>` (`docs/engine/setup.md` → „Step 1 — The machine").
- „Bring everything up to date" → the saved run stays, and the command is the sync it asks
  for with no argument (`docs/engine/sync.md`). What the owner types under „Other" is read as
  the arguments, but for a saved run they say to throw away: that one is discarded
  (`design-harness run discard <id>`), and the question is asked again where others are left.
- „Something else" → the saved runs stay. Where the command is `/design-harness:improve` with
  no argument, what is asked of the new one is its surface question
  (`skills/improve/SKILL.md` → „Step 0", item 3), here in a project of one surface too: its
  options are then what a run can take there (a site's homepage, the whole site; a product
  UI's home screen, the whole app), and what the owner types under „Other" is read as that
  step's items 2 and 3 say. Where the one surface is a README there is nothing else, and the
  option is not offered. Any other command starts from its beginning with the arguments it was
  typed with, asking no surface question for this answer.

## Saving as the run goes

**Where a run starts saving:** a design run at step 1, before it enters a worktree, so one
that ends at step 0, or at step 1's first check, leaves nothing (one gone on with keeps its record); a setup where `docs/engine/setup.md` → „Step 1 — The machine" says, a sync where
`docs/site/sync.md` → „Step 0 — Is there anything to do, and where" does. The owner's
arguments are written to a file in the session's scratchpad, then:

```
design-harness run start --command <create-site|create-readme|improve|setup|sync> --scratch <the session's scratchpad> --words-file <that file> [--surface <s>] [--scope <the scope, as the owner would name it>] [--auto] [--part-of <the creation's id>]
```

`save` and `finish` without an id act on the run this session took up last: a part, or a
design run a sync starts, while it runs; once it is finished, the run that started it again
(its creation, the sync).

**The run's folder** is the one it prints. From then on „the scratchpad", `<scratchpad>`
and „the run's scratch folder" in every doc mean that folder: what is written beside it is
not saved. The prompt of an agent that writes a file gives the full path to write it to; a
blind agent's gives only the paths its passage names, never the folder, which holds the
findings and the keys. Its name says nothing of the page, so a blind reader may be given a
path in it.

**A worktree the run makes is saved at once**, as soon as its branch is at the commit the
run starts from (`docs/engine/steps.md` → 1 → „Isolation") and before the step it belongs
to is finished: `design-harness run save --entered-tree`. A session that ended before it
would leave a worktree nobody goes back to. A worktree the session already sat in is saved
without the flag: only one the run made is ever put back or removed. A part of a creation
works in the creation's worktree, so each step it saves is kept as the creation's too: a
creation gone on with puts the worktree back to what its part's last finished step left.

**The notes, `run.md`** in that folder, are what a session that has seen nothing of this
one goes on from, so they are written for that reader, as the run goes:

- first `## The request`: the owner's words verbatim, each note with how the run reads it,
  and what each pasted screenshot shows, since the picture itself is not kept;
- then one section per finished step, headed with the step's name as it is saved: what it
  found and what it decided, with the reason; what each agent returned, or the file that
  holds it; each file made and what it is, the key of a blind set included; every value a
  later step takes from this one;
- in the section of the step they came in, the words the owner typed outside a question, a
  correction or a wish, verbatim. Their answers to questions are saved by the plugin's
  hook and are not copied here.

No password, key or other credential is ever written there.

**After each finished step** its section is written, then:

```
design-harness run save --step "<the step's number and heading: 2 — Capture>"
```

It refuses a step `run.md` has no section for. A step with parts is saved part by part,
each named after the step („3 — Diagnose: the arguments", „5 — Build: phase 2"), wherever
a later session could begin after it: the diagnosis, each stop once answered, each set of
drawings finished, each slice or phase of a build (phases built side by side as one step, once all of
them are back: „5 — Build: phases 2 and 3"), each fix round, each page or site of a
run over several. Where `save` says the run is held by another session, the owner went on
with it there: the run stops at once, with one line saying so.

## Going on with a run

1. `design-harness run resume <id> --scratch <the session's scratchpad>`, from the main
   tree, or, where the run works in a worktree the session already sits in (a part of a
   creation, a design run a sync starts), from that worktree, which the session does not
   leave: the saved runs are the main tree's wherever it is called from. It puts the run's folder into this session's scratchpad and its own worktree back
   to what the last finished step left, and prints the request, the finished steps, the
   owner's answers, the worktree and what changed in the project meanwhile. Edits the
   interrupted step had made are put aside under the ref it prints, which the run tells
   the owner in one line: they may be the owner's own.
2. Enter the worktree it names (`EnterWorktree` with its `path`), unless the session sits
   in it. Where it says the worktree and its branch are gone, the run enters a new one at
   step 1 and repeats the steps it no longer lists as finished.
3. **What the project changed meanwhile.** Where the files it prints touch the surface's
   root or a record of the surface, and the worktree is a design run's or a creation's own, the run brings
   them in (a sync brings in nothing, since what it checks is the commit it started at,
   and a setup has no worktree; a creation does it before it takes up a part): `git merge --no-edit <the commit the main tree sits on>`.
   Where the last finished step is phases built side by side whose files are not committed yet,
   they are committed first, in one commit, by an agent, since a resume after the merge would
   no longer put them back (`docs/engine/steps.md` → 5 → „Phases built side by side").
   A conflict is given up (`git merge --abort`): the run goes on from the commit it
   started on, and the report says the branch will conflict. After a merge, only what the
   changed files reach is done again, once items 4 and 5 have given the run its settings,
   its notes and its dev server, and before item 6: the captures of the screens they draw,
   and each finding and line of copy that rests on them, checked against the new captures.
   What the owner picked stands; where a change leaves a pick nothing to stand on (its
   section is gone), the report says so.
4. Read what the run reads: its skill, its procedure's files in their order, the settings
   resolved once more in the worktree (`docs/engine/steps.md` → 0 → „Resolve the settings
   once"; a setup has no worktree, and reads them as `docs/engine/setup.md` → „Step 3 — The
   settings" says, without `--surface`, which refuses a surface that has no `PRODUCT.md` yet),
   then `run.md` whole.
5. Start again what did not outlive the session, when a step first needs it: the dev
   server (`docs/engine/steps.md` → 1 → „The surface's dev server"), and the sign-in where
   the saved one has expired.
6. Go on at the first step not finished, from its beginning. Files a step not finished
   left in the folder are written over, never judged or built from. Commits it had made on
   the branch, which `resume` lists, stand: a build's next agent is told of them and
   builds what they lack.

**No finished step is repeated, and nothing the owner answered is asked again**, but an
answer printed as not saved that a step still needs. An agent of the earlier session
cannot be resumed: where a step says to resume one, a fresh agent gets its prompt, with
what `run.md` says it returned.

The run then says in one line what it goes on with, and saves as before.

## The end of a run

The record is closed last, as the run's last act (under `auto`, the last before its
report), after every question it asks at its end and after its worktree is removed, where
it is:

- **A run that built** is saved at step 7 as „7 — Report", a sync at its Step 8 as „8 —
  Report": by that name it is no longer offered as unfinished. When the owner says the
  work is done, once step 8's skill has reported and any question the procedure asks at
  the end is answered, and its merged worktree is removed (`docs/engine/steps.md` → 8),
  `design-harness run finish` removes its record; a branch whose merge did not go through
  stays, with its worktree.
- **A run that ends building nothing**, and one under `--spec`, once it has reported and
  step 8's skill has too, runs `design-harness run finish`.
- **A setup** runs `design-harness run finish` right after its report
  (`docs/engine/setup.md` → „Step 5 — Check, report and commit"): the command goes on at once,
  with a run of its own, save where that step says it ends.
- **A part of a creation**, not under `auto`, runs `design-harness run finish` right
  after its report (`docs/engine/create.md` → „A part's start and end"): the creation goes
  on, and holds what the part found in its own notes.
- **A creation** is finished as `docs/engine/create.md` says, and its finish removes the
  record of each part still saved; thrown away, it takes its parts, and the worktree any
  of them made, with it.
- **A run under `auto`**, whatever it built, runs `design-harness run finish` right before
  its report, once its server is stopped and any worktree it must leave is gone: the
  report is its last message, which is all its caller gets back.
- **A run that stops, not under `auto`, for something the owner must put right first** (a
  server that does not start, a sign-in that fails) is left saved: the same command goes
  on from there.
- **A worktree to remove.** `ExitWorktree` removes only a worktree entered by name in this
  session. So wherever a step removes the run's worktree, a run that was resumed leaves it
  (`ExitWorktree` with `keep`), then `design-harness run discard <id>`, in place of
  `finish`, removes it with its branch and its record.
