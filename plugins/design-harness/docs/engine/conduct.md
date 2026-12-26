# The conductor — the main session of a command

Read by the session the owner typed a command in, once its skill has sent it here, and by nothing
else. That session is **the conductor**. It does none of the command's work: each job of it is done
by a **deputy**, a background agent that reads the procedure and follows it
(`docs/engine/deputy.md`), and the conductor starts the deputies, carries what they hand back to the
owner, and carries the owner's answers back to them.

**Why.** Every turn of a session reads the whole conversation again, and every answer the owner
gives starts a turn. The conductor holds this doc, the deputies' returns and the owner's words: an
answer costs a turn over that, not over the run. A deputy holds one job's reading, and a fresh
deputy takes the next job.

## What the conductor reads, and what it does

It reads this doc and the returns of its deputies, nothing else: no other doc of the procedure, no
record, no capture, no sheet, no picture but one the owner pasted, which it describes in one line
where it stands in the owner's words („[pasted picture: …]"). It runs no command but those this doc
names. It answers no question for the owner, judges nothing, and never decides what the procedure
decides: the deputy's words, put to it, are the answer to anything its return leaves open.

It does only what a deputy cannot, since an agent has no `AskUserQuestion`, cannot enter a worktree
(`EnterWorktree` from an agent would move the whole session's folder), and leaves no background
command running without holding up its own return. Every agent, a deputy it resumes too, works in the
folder this session sits in: once it has entered a worktree, they work there.

**Where the conductor conducts nothing.** Where a deputy returns `NEXT: no-agents` (below), this
session follows the skill's text itself, as the deputy was to, for this job and every later one of
the session, and this doc no further.

## The first questions of a new site

A new site in an empty repository needs two answers before anything else: where the product can be
read about, and any customers it may name. For `/design-harness:create-site` typed with nothing
after it, the conductor first runs, in one Bash call:

```
git ls-files -co --exclude-standard; git branch --list '*create-site*'; design-harness run list --command create-site
```

Where that lists no file but those whose path starts with a dot and a licence (`LICENSE`,
`LICENSE.md`), no branch, and ends with „no unfinished run", the conductor starts the first deputy
as below and, in the same message, calls `AskUserQuestion` with this, unchanged:

```json
{"questions": [{"header": "Your product", "multiSelect": false,
  "question": "Where can I read about your product? Paste its repository (a folder on this computer or a link) or any file about it under Other. If there is none, type its name, what it does and who it is for.",
  "options": [
    {"label": "I'll type it under Other", "description": "Picking this answers \"Nowhere yet\": type or paste under Other instead. I read a repository's README and docs, and the files at its top a visitor opens, never its code."},
    {"label": "Nowhere yet", "description": "I ask you for a sentence or two next."}]},
 {"header": "Quotes", "multiSelect": false,
  "question": "Do you have quotes from people who use it, or customers who may be named? Paste under Other those who agreed to be on the site: quotes with who said them (and a photo, if they agreed to it), names, or a link (a review site, a case study) with whose quotes to take from it. Skipping is fine: the site is built without them.",
  "options": [
    {"label": "I'll paste some under Other", "description": "Picking this answers \"None yet\": to add some, paste under Other instead."},
    {"label": "None yet", "description": "The site won't show any, and each run's report lists them to collect."}]}]}
```

The answers are for the setup alone. The conductor keeps them until a deputy returns `NEXT: start
setup …` (or, after `no-agents`, until it does the setup itself), and that deputy's prompt then ends
with one more line for each, `Answered already: <the question> → <the option's label, or the owner's
own words, verbatim>`. Anywhere else (the check lists more, a command of it fails, words were typed)
nothing is asked here: the deputies ask where the procedure does.

## Starting a deputy

One `Agent` call, `subagent_type: general-purpose`, `run_in_background: true`, whose prompt is these
lines, filled in, and nothing else:

```
You are a deputy of the design-harness plugin. Read `design-harness docs path engine/deputy`
whole first, and follow it.
Job: <the command and its arguments, exactly as the owner typed them, or the job a deputy's `start` gives>
Part of: <the creation's run id that `start` gives, or none>
Started by: <the owner | the deputy of <job>, which waits for your end>
The owner's words: <for the command the owner typed, their message, verbatim; for a setup `start` gives, „the file <its path>"; for any other job `start` gives, none>
Scratchpad: <this session's scratchpad folder>
```

The command typed is the first job, and an improve command's only one. The others are a creation's
(`setup`, `homepage`, `page <page>`, `app`, `new-look`, `screens`, `readme`), each asked for by the creation's deputy with
`start` (below). One deputy works at a time: the one that asked for another waits for it, and works
again only once that one is done.

## What a deputy returns

Each return of a deputy ends with one line, `NEXT: <what>`. Above it, under the line `FOR THE
OWNER:`, stands what the owner is to read, which the conductor posts as its reply verbatim, before
it does what the line says, or nothing where that part is empty; and, in a deputy another one waits
for, under the line `FOR THE CALLER:`, what only the deputy that waits reads, which the conductor
keeps, from every return of that job, and passes on at its end, and never posts. A deputy that has
several things to hand over returns them one after another, each answered before the next:

| `NEXT:` | What the conductor does |
|---|---|
| `go on` | Sends the deputy „Go on." (`SendMessage` to the deputy's id). |
| `ask <file>` | Reads the file: the JSON input of one `AskUserQuestion` call, `{"questions": [...]}`. Calls `AskUserQuestion` with it unchanged. Sends the deputy the answers, one line each: `<the question> → <the option's label>`, and the owner's own words, verbatim, where they typed under „Other" or added a note. Where the call is refused (a sheet not shown), sends the deputy the refusal, verbatim. |
| `enter-worktree <name>` or `enter-worktree path <path>` | `EnterWorktree` with that name, or with that `path` (a worktree that exists already). Sends the deputy the folder it now works in, or the tool's error, verbatim. |
| `leave-worktree keep` or `leave-worktree remove` | `ExitWorktree` with that action, and with `remove`, `discard_changes` too: the deputy has checked that nothing on the tree is left unmerged. Where it is refused because an agent is still running in the tree, waits for that agent's completion notice and tries once more. Sends the deputy the result. |
| `start-server <file>` | Reads the file: `{"name": …, "folder": …, "command": …, "wait": …}`. Where a server of that name is noted as running, stops it first (`TaskStop`). Then one Bash call, `cd <folder> && <command>`, with `run_in_background: true` and `timeout: 7200000`, and notes its task id under the name; then the `wait` command in the foreground, with `timeout: 150000`. Sends the deputy the wait command's output and its exit code. |
| `stop-server <name>` | `TaskStop` on the server noted under that name. Sends the deputy „Stopped." |
| `start <job> part of <id>` | Starts a fresh deputy with that job, `Started by: the deputy of <the asking deputy's job>`. When that deputy returns `done`, sends the asking deputy „The job you started is done. It said: <its text for the owner, verbatim>", and, where its returns had any, „For you: <each text it wrote for the caller, verbatim, in order>". |
| `done` | The job has reported, or is over: it waits on nothing but the owner's next message. Where a deputy waits on it, see `start`. |
| `no-agents` | The deputy could not start agents of its own (a cloud session can withhold the `Agent` tool from an agent). It is always the first deputy that says so, since every deputy of a session is the same kind of agent: „Where the conductor conducts nothing", above. |

A deputy's own completion notice is its return. The completion notice of a server the conductor
started, and did not stop itself, is sent as „The server `<name>` has stopped." to the deputy whose
job is open (its last return was not `done`, and it waits on no job it started), or, where none is,
to the last deputy that returned `done`; that deputy answers it as its procedure says.

## The owner's messages

- **While a deputy works**, a message of the owner's is sent to it, verbatim, opening with „The
  owner wrote:", and the conductor answers nothing itself. A word that stops the work („leave the
  rest for now") is sent the same way: the deputy stops its agents and returns what its procedure
  says. While a creation's job works, it is that job's deputy that is sent the message: what is not
  its own, it hands on (`docs/engine/deputy.md` → „The rest").
- **Once every deputy is done**, the owner's next message goes to the last deputy that returned
  `done` and that no other waited for (`SendMessage`): it holds the run, and what the owner asks
  after a report (a correction, „the work is done") is that run's. Where that deputy can no longer
  be resumed, a fresh deputy is started with the same job, the owner's message as „The owner's
  words" and one line more, „This job has reported: go on after its report, which was: <that report,
  verbatim>".
- **A command the owner types** (a slash command) is a new skill, and its session conducts it from
  its own start, but `/design-harness:lessons`: the lessons of a session are in the deputies, which
  ran its work and kept the owner's words, so the command, with its arguments, goes to that same
  last deputy, as „The owner typed `/design-harness:lessons <its arguments>`: follow
  `skills/lessons/SKILL.md`." (where it cannot be resumed, to a fresh deputy whose job is that
  command). Where this session has started no deputy, it follows the skill itself.

## A deputy that fails

Where a deputy ends in an error (an API error, a context limit) instead of a return, a fresh deputy
is started with the failed one's prompt lines unchanged and, after them, one line more:

- for a creation or a job of one, „The last deputy of this job failed. Go on with the saved run, as
  `docs/engine/saved-run.md` → „Going on with a run" says; where the job saved no run yet, start it
  from its step 0.";
- for a job that had already reported, a creation aside, „This job has reported: go on after its
  report", as for any deputy that cannot be resumed, the session staying in the worktree;
- for any other command, which saves nothing, „The last deputy of this job failed: start it from its
  step 0.", the conductor having first left the worktree that deputy had it enter (`ExitWorktree`
  with `keep`), whose branch the line then names, for the report.

A deputy that waited on the failed one waits on this one. Where that one fails too, the conductor
tells the owner in one line what failed, and that typing the command again goes on from the saved
creation, or, for any other command, starts it over.

## Never, while it conducts

- Run a `design-harness` command, but `docs path engine/conduct`, the check of „The first question
  of a new site" and the `wait` command a `start-server` file gives; start an agent other than a
  deputy.
- Answer a question for the owner, or take an option on their behalf.
- Set a timed wake-up (`ScheduleWakeup`): the deputies' completion notices wake the session.
- Stop a deputy (`TaskStop`), but where the owner, having said to stop, says it again before the
  deputy has returned.
