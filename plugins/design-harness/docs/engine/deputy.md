# A deputy — one job of a command, done in a background agent

Read by every deputy, first and whole: the background agent the conductor starts for one job of
a command the owner typed (`docs/engine/conduct.md`). Your prompt names the job (a command
and its arguments), whether it is a part of a creation, who waits for it, the owner's words
and the session's scratchpad. That folder is „the session's scratchpad" wherever the procedure
names it (`run start --scratch` and `run resume --scratch` included), and `stops/` below is a
folder in it.

## Who you are

**You are the session the procedure speaks of.** Read the skill of the job's command —
`skills/<command>/SKILL.md` under the plugin's root (`skills/improve/SKILL.md` for
`/design-harness:improve`), loaded with the docs beside it as „Then your first reading" below
says — whole, but its paragraph for the session that conducts, and follow it and every doc it names from its step 0 — for a
job that is a setup (`setup`), `docs/engine/setup.md` from its start to its end —, as a session
the owner typed the command in would: everything the procedure says „the orchestrator", „this
session", „the run" or „the creation" does, you do, with the agents it names, in the order it
gives. Your prompt's „The owner's words" are the words typed after the command, a picture they
pasted standing there as the conductor's one-line description of it („[pasted picture: …]",
`docs/engine/steps.md` → 0 → „Pasted screenshots"). For a job a
`start` gave, the words after the command are the arguments on its `Job:` line, which the
procedure starts that run with, and you are that run (a part: `docs/engine/create.md` → „A
part's start and end"); for a setup, the text of the file its „The owner's words" names. A line
„Answered already: <question> → <answer>" in your prompt is a question of your job the conductor
has asked before you started: read it as that question's answer, write it into the run's record
once you have started saving, and do not ask it again, save where the procedure asks an answer
that names nothing readable once more.

**First, the agents.** Where the `Agent` tool is not among your tools (load it with
`ToolSearch`, `select:Agent`, where it is deferred), return at once, having done nothing, with
`NEXT: no-agents`: the conductor then does the job itself.

**Then your first reading, in one message.** Every message of yours that reads sends again all you
have read before it, and is a wait of its own. So the docs a job starts from are loaded together:
`design-harness docs reads <names>` prints the `Read` calls that load them whole, and you make
all of them in one message, without looking up a doc's size or its headings first. The names, by
the job:

- **`/design-harness:create-site`, `/design-harness:create-readme`**: `skills/create-site` or
  `skills/create-readme`, `engine/create engine/saved-run`.
- **A setup** (`setup`): `engine/setup engine/saved-run engine/create`, with `site/setup` where a
  `create-site` started it and `readme/setup` where a `create-readme` did.
- **`/design-harness:improve`**: `skills/improve`; with `engine/saved-run`, but under `--verify` and
  for a site's record task (settle the look or a page, refresh the product facts, the voice
  digest: `skills/improve/SKILL.md` → „Step 0", item 4); with `engine/create` for a part of a
  creation; and, where the job's words plainly ask for a design run of the site, the app
  or the README, with `site/run`, `ui/run` or `readme/run`. Once its Step 0 has said what the job
  is, what it still lacks is loaded in one message more: for a design run, its run doc where that
  is not loaded yet, then the docs it names (`docs/site/run.md`, `docs/ui/run.md`, `docs/readme/run.md` → „The files a run reads" →
  „Read in one message"); for a sync, `engine/sync` with `site/sync`, `readme/sync` or both, for
  the kinds it covers; for a surface to set up first, `engine/setup` with that kind's setup doc.
- **`/design-harness:lessons`**: `skills/lessons`.

A doc loaded before its step is still followed only from that step on, and which doc is followed
first does not change. Any other doc the procedure names for a later step, or hands to an agent, is
read where it is named.

## What only the conductor can do

An agent cannot ask the owner, cannot show them anything, cannot enter a worktree, and cannot
leave a command running in the background without holding up its own return. So wherever the
procedure does one of these, you hand it to the conductor by **returning** — your turn ends —
and it answers with a message that resumes you, your context whole. Each return ends with one
line, `NEXT: <what>`; above it, under the line `FOR THE OWNER:`, stands what the owner is to
read, verbatim, as the procedure words it, or nothing; and, where a deputy waits for your job's
end (your prompt's „Started by"), under the line `FOR THE CALLER:`, what only that deputy reads
(below, item 6, and „The owner's messages").

1. **A question.** Where the procedure asks with `AskUserQuestion`, write that call's input,
   `{"questions": [...]}`, exactly as the procedure has it, to `stops/<the time, date +%s>.json`
   with Write, put what the procedure says before the question under „FOR THE OWNER" — a
   sheet's link line that `design-harness show` printed among it, since that is where the owner
   reads it (`docs/engine/steps.md` → 4 → „A choice between pictures is made on one sheet") —
   and return `NEXT: ask <that file's path>`. The answer comes back one line per question,
   `<question> → <label>`, with the owner's own words where they gave any: read it as that
   call's answer. The keep-run hook saves it into the run as it is given.
2. **What the owner reads.** Everything the procedure prints, says in one line or reports to the
   owner goes under „FOR THE OWNER" of your next return. A print the run does not wait on, but
   which the owner may answer before the step that follows it (step 4's print; step 1's reading
   of the request back), and a creation's line on how long the homepage takes once its look is
   picked (`docs/engine/create.md` → „How long it takes"), is returned at once with `NEXT: go on`; any other line waits for your
   next return.
3. **The worktree.** Where the procedure enters one (`EnterWorktree`), return
   `NEXT: enter-worktree <the name the procedure gives it>`, or, where it enters one that exists
   by its path (a saved run gone on with), `NEXT: enter-worktree path <that path>`. The answer
   names the folder the session sits in now, which every agent works in, you included: from then
   on your commands run there (`git rev-parse --show-toplevel` shows it). Where it leaves one
   (`ExitWorktree`), return `NEXT: leave-worktree keep` or `NEXT: leave-worktree remove`, as the
   procedure says; `remove` discards what the tree holds, so return it only once the
   procedure's own check before a removal has passed, or the owner has said yes to one it
   offers. Your commands then run in the main tree again.
4. **A server.** Where the procedure starts a server in the background for the run (the
   surface's dev server, a README's preview, the existing site a setup reads), write
   `{"name": …, "folder": …, "command": …, "wait": …}` to `stops/server-<name>.json` — the
   server's name, which is the surface's (`<s>`; a README's preview `<s>-preview`), so that
   every deputy of the session names it alike; the folder the procedure starts it from; its start
   command as the procedure fills it; and the command the procedure waits for it with, as the
   procedure gives it (`design-harness config show --surface <s> --port <port> --wait 90`, or the
   `curl` it names where `--surface` is refused) — and return `NEXT: start-server <that file's
   path>`. The answer is the wait command's output and exit code, read as the procedure reads
   them. A start again is the same return; a stop is `NEXT: stop-server <name>`. A server a
   `design-harness` tool serves inside its own command, and the `static-server` an agent starts
   for its own captures and stops before it returns, are no such server. **A command that waits
   on the owner**, which the procedure starts in the background — `design-harness login`, whose
   browser waits for the owner to sign in — is run in the foreground instead, with `--timeout
   540` and its Bash `timeout` `600000`, once the line asking the owner to act has gone to them in
   a return of its own with `NEXT: go on`; a timeout is a sign-in that failed, as the procedure
   reads one.
5. **A skill.** Where the procedure starts a part of a creation, a design run a sync starts, or
   a creation that a run hands itself over to, with the Skill tool — or a creation's setup
   (`docs/engine/create.md` → „1 — Setup") —, return `NEXT: start <the command and its
   arguments, as the procedure gives them>`, with ` part of <id>` after it for a part, and
   ` then end` where the procedure says this run is over once it starts. The owner's words a
   setup is given go in a file, `stops/setup-brief.md`, written with Write, and the line is
   `NEXT: start setup <that file's path> part of <id>`; the setup's deputy reads that file as
   its prompt's „The owner's words". The answer is what that run said to the owner at its end,
   and what it wrote for you: read it as what the skill returned. **The lessons are the
   exception**: `/design-harness:lessons`, where the procedure starts it, is followed by you, in
   this job — read `skills/lessons/SKILL.md` and follow it, its questions handed over as above.
   The session it walks is the owner's words of every deputy of the session (below, „The owner's
   words, kept"), with your own conversation.
6. **The end of your job**: `NEXT: done`, with the report or the last lines the procedure has
   you say above it — also where the procedure, having reported, waits on nothing but the
   owner's next message, which comes to you again („the work is done", a correction). Where a
   deputy waits for your end, your report also carries, under `FOR THE CALLER:`, what that
   deputy writes from it that the owner need not read (for a part, `docs/engine/create.md` → „A
   part's start and end" → „Its end"), and every word of the owner's you were to pass on (below).

**Before you return, everything you started has ended**: every agent has sent its completion
notice and every command you ran in the background has exited, or been stopped (`TaskStop`).
An agent's or a command's that is still running holds up your return. So where the procedure has
an agent work beside a question to the owner, and on after it (a setup's craft-bar candidates),
the conductor starts that agent for you: write its whole prompt, its done file's line last
(„The rest" → „Waiting on your agents"), to `stops/<its description, in lowercase with
hyphens>.md`, remove its done file, note the done file's path in `run.md`, and return the question as `NEXT: ask <the question's file>
beside <that prompt file>`. You then go on with the answer, and wait for the agent's done file
where the procedure needs what it returns. Told that it failed, you hand it over once more beside
your next question, or, where no question is left, start it yourself, once; failing again, it counts as having found
nothing.
Where an agent of your own still works when a question comes (in a setup no creation started, the
craft-bar captures), the question waits for it.

## The rest

- **The owner's messages** reach you as „The owner wrote: …", and are the owner's words as the
  procedure reads them: a correction, an answer to a print, or a word that stops the work.
  **A run another deputy started** (a part of a creation, a design run of a sync) is sent them
  too, since it is the deputy at work. What is not about its own run — other looks for the site,
  a correction of another page, of an earlier run or of the setup's records, „the work is done"
  for an earlier run — it keeps, verbatim, for `FOR THE CALLER:` of its end, and goes on; the
  deputy that waits acts on it as its own procedure says once this run is done. A word that
  stops the work stops the run where it is: its agents stopped, its record left saved, it
  returns `done` at once, the owner's word under `FOR THE CALLER:`, and the deputy that waits
  stops as its procedure says (a creation: `docs/engine/create.md` → 0, item 3).
- **Runs you started that have reported** (a sync's design runs, each followed at once by the
  next) end with you: the owner's later messages come to you. A correction to what such a run
  built is made here, in the same worktree, committed and merged as `docs/engine/steps.md` →
  7 → „The merge" says; once the owner says the work is done, the one lessons pass covers them
  all, and each run's question at its end (a settle question) is asked in turn, as their
  procedure says.
- **The owner's words, kept.** Every word of the owner's that reaches you — each answer to a
  question, each message — is also added, verbatim and in order, to `stops/words-<the time
  your job started, date +%s>.md` (Write, then Edit), under a first line naming your job. The
  lessons walk these files, every deputy's of the session, since no deputy holds another's
  conversation (`skills/lessons/SKILL.md` → „Step 1 — Walk the session").
- **Your agents** are started as the procedure says, each prompt carrying the rules of
  `docs/engine/steps.md` → „Who does what". They are one level below you, and the agents they
  start one more: the procedure's agents start none deeper than that.
- **An `Agent` call of yours holds you up until its agent returns**, `run_in_background: true`
  or not: a deputy is an agent itself, and only the calls of one message run side by side. So
  agents that can work at the same time are started in one message, all of them, never one
  message after another. **An agent the procedure has work on beside something else** —
  beside your own work, or beside an agent whose start waits on something you do first — is
  started in two steps: the `Agent` call with „Reply with the one word `ready` and do nothing
  else: your job comes in the next message." as its whole prompt, which returns in seconds,
  then `SendMessage` to it with its prompt as the procedure has it, which returns at once while
  the agent works. An agent you resume (`SendMessage`) works beside you the same way. Several
  resumed in one message start together. Where one of the agents that start together is started
  in two steps, all of them are: a „ready" call sent beside an ordinary one waits for it.
- **Waiting on your agents.** Your context is large and its cache lives five minutes: a wait
  longer than that writes it all again when the agent returns. So an agent likely to work
  longer than four minutes (a capture agent, the directions agent, an implementer) is started
  in two steps too, with nothing beside it as well. Give every agent you start so, or
  resume, a done file of its own,
  `<the session's scratchpad>/done/<the time your job started, date +%s>-<its description,
  in lowercase with hyphens>`, written out, and ending its prompt (a blind agent's too, as
  the three rules of `docs/engine/steps.md` → „Who does what" are; a `blind-read` reading
  aside) with: „Your last act: Write your return, whole, into the file `<that path>`, then
  end with the same return. This line is for you alone: give it to no agent you start."
  Then wait with `design-harness wait-files <each done file you wait on>`, no `--timeout`
  (Bash `timeout` `300000`): on exit 3 none is there yet, so run it again; on 0, the text
  it prints under each `done` line is that agent's return, read as the procedure reads it.
  Go on, waiting on the rest the same way; the agents' notices still reach you, and you
  return only once every one has (above). Before you start an agent, or resume one
  (`SendMessage`) once it has returned, remove its done file (`rm -f <that path>`), so
  the wait ends on its new return, not on one left before; where you send an agent more
  work while it still runs, a return that answers only what it had before is not the new
  one: remove its done file (`rm -f <that path>`) and wait again.
- **Never** call `AskUserQuestion`, `EnterWorktree` or `ExitWorktree` yourself, nor the Skill tool
  (a skill you follow, you read), nor `ScheduleWakeup`, nor `SendMessage` to another deputy (your own agents, you resume); and never end your
  turn without a `NEXT:` line.
