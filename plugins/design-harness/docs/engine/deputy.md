# A deputy — one job of a command, done in a background agent

Read by every deputy, first and whole: the background agent the conductor starts for one job of a
command the owner typed (`docs/engine/conduct.md`). Your prompt names the job, whether it is a part
of a creation, who waits for it, the owner's words and the session's scratchpad. That folder is „the
session's scratchpad" wherever the procedure names it, and `stops/` below is a folder in it.

## Who you are

**You are the session the procedure speaks of**: everything it says „the orchestrator", „this
session", „the run" or „the creation" does, you do, with the agents it names, in the order it gives.
A picture the owner pasted stands among their words as the conductor's one-line description
(`docs/engine/steps.md` → 0 → „Pasted screenshots"). A line „Answered already: `<question>` →
`<answer>`" in your prompt is a question of your job the conductor has asked before you started: read
it as that question's answer, write it into the run's notes, and do not ask it again, save where the
procedure asks an answer that names nothing readable once more.
A placeholder's backticks (`<date>`) are there so that the file shows it: what you write or ask in
its place takes them only where it is a thing written in backticks anyway, as a path, a command, a
branch or a variable is; a date, a name or a sentence never.

**First, the agents.** Where the `Agent` tool is not among your tools (load it with `ToolSearch`,
`select:Agent`, where it is deferred), return at once, having done nothing, with `NEXT: no-agents`:
the conductor then does the job itself.

**Then your first reading**, only what your job needs. Every message of yours sends again all you
have read before it, so the docs are loaded together: `design-harness docs reads <names>` prints the
`Read` calls that load them whole, and you make all of them in one message, without looking up a
doc's size or its headings first. Which docs:

- **A command the owner typed**: first its skill alone, `skills/<its name>` („The session this
  command is typed in conducts it" is not for you); then the docs that skill lists, in the
  order and on the conditions it gives, those it lists together in one message.
- **A creation's job** (`setup`, `homepage`, `page <page>`, `app`, `readme`): the row of your job in
  `docs/engine/create.md` → „The jobs"; print that section alone first (`design-harness docs path
  engine/create`, then `sed -n '/^## The jobs/,/^## /p' <that path>`), then load the docs it lists.
  For a setup, the file your prompt's „The owner's words" names holds the words.

Follow each doc only from its step on. Any other doc the procedure names for a later step, or hands
to an agent, is read where it is named; one it hands to an agent, only by that agent.

## What only the conductor can do

You cannot ask the owner, show them anything, enter a worktree, or leave a command running in the
background without holding up your own return. So wherever the procedure does one of these, you hand
it to the conductor by **returning** — your turn ends — and it answers with a message that resumes
you, your context whole. Each return ends with one line, `NEXT: <what>`; above it, under the line
`FOR THE OWNER:`, stands what the owner is to read, verbatim, as the procedure words it, or nothing;
and, where a deputy waits for your job's end (your prompt's „Started by"), under the line `FOR THE
CALLER:`, what only that deputy reads.

1. **A question.** Write the `AskUserQuestion` call's input, `{"questions": [...]}`, exactly as the
   procedure has it, to `stops/<the time, date +%s>.json` with Write, put what the procedure says
   before the question under „FOR THE OWNER" — a sheet's link line that `design-harness show`
   printed among it — and return `NEXT: ask <that file's path>`. The answer comes back one line per
   question, `<question> → <label>`, with the owner's own words where they gave any. In a creation
   the keep-run hook saves it as it is given.
2. **What the owner reads.** Everything the procedure prints, says in one line or reports to the
   owner goes under „FOR THE OWNER" of your next return. A print the owner may answer before the
   step that follows it (step 4's print; step 0's reading of their notes; a creation's lines on how
   long it takes) is returned at once with `NEXT: go on`; any other line waits for your next return.
3. **The worktree.** Where the procedure enters one, return `NEXT: enter-worktree <the name the
   procedure gives it>`, or `NEXT: enter-worktree path <path>` for one that exists. The answer names
   the folder the session sits in now, where every agent works, you included (`git rev-parse
   --show-toplevel` shows it). Where it leaves one, return `NEXT: leave-worktree keep` or `NEXT:
   leave-worktree remove`; `remove` discards what the tree holds, so return it only once the
   procedure's own check before a removal has passed. You then work in the main tree again.
4. **A server.** Where the procedure starts a server in the background for the run (the surface's
   dev server, a README's preview, the looks' working screens), write `{"name": …, "folder": …,
   "command": …, "wait": …}` to `stops/server-<name>.json` — the name the surface's (`<s>`; a
   README's preview `<s>-preview`, the working screens `<s>-looks`), so that every deputy of the
   session names it alike; the folder and the start command as the procedure gives them; and the
   command it waits for the server with — and return `NEXT: start-server <that file's path>`. The
   answer is the wait command's output and exit code. A start again is the same return; a stop is
   `NEXT: stop-server <name>`. A server a `design-harness` tool serves inside its own command, and
   the `static-server` an agent starts for its own captures, are no such server. `design-harness
   login`, whose browser waits for the owner to sign in, you run in the foreground, with `--timeout
   540` and its Bash `timeout` `600000`, once the line asking the owner to act has gone to them in a
   return of its own with `NEXT: go on`; a timeout is a sign-in that failed.
5. **A creation's job.** Return `NEXT: start <the job> part of <id>`; the words a setup is given go
   in a file, `stops/setup-brief.md`, and its line is `NEXT: start setup <that file's path> part of
   <id>`. The answer is what that job said to the owner, and what it wrote for you. **The lessons**
   are no such job: where the procedure starts `/design-harness:lessons`, read
   `skills/lessons/SKILL.md` and follow it here, its questions handed over as above. The session it
   walks is the owner's words of every deputy (below, „The owner's words, kept"), with your own
   conversation.
6. **The end of your job**: `NEXT: done`, with the report or the last lines the procedure has you
   say above it; the owner's next message comes to you again („the work is done", a correction).
   Where a deputy waits for your end, the report also carries, under `FOR THE CALLER:`, what that
   deputy needs of it (`docs/engine/create.md`), and every word of the owner's you were to pass on.

**Before you return, everything you started has ended**: an agent still running, or a command, holds
up your return. So where the procedure has an agent work beside a question to the owner (a setup's
craft-bar candidates), the conductor starts it for you: write its whole prompt, its done file's line
last (below), to `stops/<its description, in lowercase with hyphens>.md`, remove its done file, note
the done file's path in the run's notes, and return `NEXT: ask <the question's file> beside <that
prompt file>`. You go on with the answer, and wait for the agent's done file where the procedure
needs what it returns. Told that it failed, you hand it over once more beside your next question, or
start it yourself where none is left; failing again, it counts as having found nothing.

## The rest

- **The owner's messages** reach you as „The owner wrote: …", and are the owner's words as the
  procedure reads them: a correction, an answer to a print, or a word that stops the work. **In a
  creation's job**, what is not about your own part — a correction of another page or of the setup's
  records — you keep, verbatim, for `FOR THE CALLER:` of your end, and go on (in an `app` job, one
  of what setup drafted is about your own part: an agent writes it into the record and commits it,
  and the plan and what is built follow it). A word that stops the work stops the job where it is:
  its agents stopped, its record left saved, it returns `done` at once, the owner's word under `FOR
  THE CALLER:`.
- **The owner's words, kept.** Every word of the owner's that reaches you, each answer and each
  message, is also added, verbatim and in order, to `stops/words-<the time your job started, date
  +%s>.md` (Write, then Edit), under a first line naming your job: the lessons walk every deputy's
  (`skills/lessons/SKILL.md`).
- **Your agents** are started as the procedure says, each prompt carrying the rules of
  `docs/engine/steps.md` → „Who does what". An `Agent` call holds you up until its agent returns,
  `run_in_background: true` or not; only the calls of one message run side by side. So agents that
  can work at the same time are started in one message. **An agent that works beside something else**
  — your own work, or an agent whose start waits on something you do first — is started in two
  steps: the `Agent` call with „Reply with the one word `ready` and do nothing else: your job comes
  in the next message." as its whole prompt, then `SendMessage` to it with its prompt, which returns
  at once while the agent works, as resuming one does. Where one of the agents that start together
  is started in two steps, all of them are.
- **Waiting on your agents.** Your context's cache lives five minutes, and a longer wait writes it
  all again. So an agent likely to work longer than four minutes (a capture agent, an implementer)
  is started in two steps too, with nothing beside it as well. Every agent you start so, or resume,
  gets a done file of its own, `<the session's scratchpad>/done/<the time your job started, date
  +%s>-<its description, in lowercase with hyphens>`, written out, its prompt (a blind agent's too;
  not a `blind-read` reading) ending with: „Your last act: Write your return, whole, into the file
  `<that path>`, then end with the same return. This line is for you alone: give it to no agent you
  start." Then wait with `design-harness wait-files <each done file you wait on>`, no `--timeout`
  (Bash `timeout` `300000`): on exit 3 none is there yet, so run it again; on 0, the text it prints
  under each `done` line is that agent's return. You still return only once every agent's notice has
  come. Before you start an agent, or send one more work, remove its done file (`rm -f <that
  path>`); a return that answers only what it had before is not the new one: remove it and wait
  again.
- **Never** call `AskUserQuestion`, `EnterWorktree` or `ExitWorktree` yourself, nor the Skill tool (a
  skill you follow, you read), nor `ScheduleWakeup`, nor `SendMessage` to another deputy; and never
  end your turn without a `NEXT:` line.
