# The methods the assessments use

Four methods the design judgement takes beyond the assessments
(`docs/engine/assessments.md`): the state
catalogue, the cognitive walkthrough, a task across surfaces, and the way around. Each is
read by the section the step that uses it names (`docs/engine/steps.md`, `docs/site/`,
`docs/ui/`), and only there, together with the three rules below, which hold for every
section: whoever is handed a section is handed them with it. Nothing here is a step of
its own.

- **What a method finds goes into the return the passage that hands it asks for**:
  Assessment A's as a finding in its return like any other; the structure agent's as
  its site maps and ranked structures (`docs/site/whole-site.md` → „The structure pass");
  the state catalogue's as states the orchestrator writes onto the capture list
  (`docs/engine/steps.md` → 2). The design health score stays the before → after measure. No method here
  writes a file into the project or gives a severity of its own: the walkthrough's
  „passes", „hesitates" and „fails" say which steps are findings, and how much each
  matters is its severity (`docs/engine/assessments.md` → „Severity").
- **`PRODUCT.md` and the standing decisions it records outrank every rule here** they
  contradict.
- **A page is looked at only as the rules every agent prompt carries say**: through the
  `design-harness` tool that does the job, or `playwright-cli` (`docs/engine/steps.md` →
  „Who does what").

The methods are adapted from Intent (github.com/ghaida/intent, v1.7.4, CC0-1.0): its
fortify, evaluate, journey and organize skills, cut to what a design run can do and
reworded to agree with the procedure.

## The state catalogue

Every screen, part and flow has states beyond the one a design shows. The catalogue finds
the ones the capture list lacks; a state already on it needs nothing more.

- **Default** — the everyday state, with the data a user has on most days: how much of
  it, in what form.
- **Empty** — nothing yet: a first use, a search that found nothing, a list cleared, a new
  account. It says what will be here, how to start, and what the feature does, and shows
  sample data or a preview of the filled state where it can.
- **Loading** — a first load, a refresh, more content fetched, a form sent. A first load
  shows a skeleton or a progress indicator; a refresh does not interrupt the user; a sent
  form confirms at once that it was received; a long task shows its progress and how
  long is left.
- **Partial** — some of it there, some still coming, some failed: three of five panels
  loaded, one loading, one failed. The most overlooked state, and one of the most common.
- **Error** — the user's input was wrong, the system failed, permission is missing, the
  request took too long. Each says what happened and how to recover, in its own words;
  „Something went wrong" is never enough.
- **Success** — what exactly happened, and what comes next: the invoice sent and to whom,
  the file uploaded and where, the item deleted and whether it can be restored. A success
  that leaves the user asking „now what?" is unfinished.
- **Disabled** — what is unavailable, why, and what makes it available. A disabled
  button with no reason is a dead end.
- **Overflow** — too much: ten thousand items in a list drawn for fifty, a name of two
  hundred characters, five hundred unread notifications, a table of forty columns.
  Paging, truncation, progressive disclosure, a virtualised list.

Offline and network states are not captured: a state reached only by slowing, cutting or
failing the network, an answer that comes late or never among them, is named not captured
in the capture list, with its reason. A wait the product makes by itself (a long task, a
count still running) is reached as it is.

Each state the catalogue adds goes onto the capture list with how it is reached, as every
state does (`docs/engine/steps.md` → 2), and its capture is judged as every capture is.
Its capture shows what the user sees in it, what they can do, and how they recover or go
on. For a new invoice made from a job's source files, some states and what each shows:

| State | What the user sees | What they can do | How they go on |
|---|---|---|---|
| Loading | The file's name, its progress, a cancel button | Cancel the upload | Cancelling returns to the empty form |
| Partial | Two of three files counted, one still uploading | Cancel the rest, remove a counted file, add more | Wait, or cancel |
| Error | The file's name, „This file type has no word count", retry | Retry, remove it, choose another | The invoice goes on with the other files |
| Disabled | „Send" greyed, „Add a client's rate to send" | Open the client's rate | Sending opens once the rate is set |

**Time and the user's behaviour.** They are part of the catalogue, so a page a procedure doc
leaves out of the catalogue gets none of them. Ask each of them of every flow on the
capture list that stands on a page the catalogue applies to; each
state one of them leads to goes onto the list where the surface can reach it, and one it
cannot reach is named not captured, with its reason:

- the answer comes in a fifth of a second, in five seconds, in thirty, or never;
- the user leaves mid-flow and comes back tomorrow, or next month;
- the session expires during a flow of several steps;
- two actions start at once;
- the user double-clicks where one click was meant;
- the user presses the browser's back button mid-flow;
- the same flow is open in two tabs;
- the user pastes instead of typing, drags instead of clicking;
- the user walks away mid-task and the screen locks;
- the user shares a link to a state that needs signing in.

## The cognitive walkthrough

For a task walked step by step (a wizard, a form or a check, screen by screen), list every
step it takes, and ask four questions of each:

1. **Will the user try to do the right thing here?** Do they know what this step is for,
   or that they must act at all?
2. **Will the user notice that the right action is there?** Is the button, link or field
   visible and recognisable, or below the fold, in a menu, styled as body text?
3. **Will the user connect the action with what they want?** Do its label, icon and form
   say what will happen, or could it reasonably be taken for something else?
4. **Once they act, will they see that it worked?** Does the screen confirm what happened?

A „no" is a finding, located at its step. A „no" to the first question means the
user will not even try; a „no" to the fourth, that they act without knowing whether it
worked: what each costs the user is what severity weighs. Each step is rated: **passes** (four „yes"), **hesitates** (one „no", likely
recovered from) or **fails** (two or more, the user likely gives up or errs). Every step
that hesitates or fails is a finding.

## A task across surfaces

For a task that starts on one surface and ends on another, walk it whole, from where the
user comes in to what they reach:

- **The way in** — where the user arrives from, what they expect from there, and what they
  came to do.
- **The middle** — every choice and branch, and the way back from each error.
- **The end** — what being done looks like, and where the user goes next. No screen is
  judged alone: what precedes it and what follows it are judged with it.

**A task left and taken up again.** Users stop halfway — interrupted, unsure, on purpose:

- **Saved and resumed** — is the work kept on its own, or must the user save it; how do
  they find their way back to it; and what do they see on return: their choices so far,
  where they stopped, what is left.
- **How long it is kept** — how long a draft lives, what the user is told of it, and what
  the system does with what is left: a clean-up, a reminder that brings the user back.
- **Coming back** — the user who returns sees that they had started, can go on in one
  step, or start over; nothing they entered is asked again, and nothing is left to their
  memory.

## The way around

### Navigation patterns

How the user moves between the surface's parts. Each pattern fits some content and fails
other content:

- **A tree** — fits content with clear parents and children and little overlap; fails
  where an item belongs in several places, and the user is left asking „where would I
  find …?".
- **A hub with spokes** — fits a product of separate tasks, each complete in itself, with
  a home to return to; fails when the tasks overlap or the user must go from one spoke to
  another.
- **Flat** — fits a few items of about equal weight; past seven to ten, the user can no
  longer scan, rank or remember them.
- **Facets** — fits a large collection whose items have several independent properties,
  filtered in combination; fails when the facets depend on each other or the collection
  is too small to need filtering.
- **A dashboard** — fits watching a state and drilling into it; fails as the way into a
  task: it shows, it does not lead.
- **A sequence** — fits a process whose every step needs the one before; fails when the
  user must go back, skip ahead, or the process is not in fact linear.
- **Global and local** — most products of any size need both: the global for where the
  user is overall, the local for what is at hand within one part. The question is how
  they relate: does the local replace the global, nest in it, or stand beside it?

A pattern is proposed with its cost for this product, named: „a tree fits the help pages,
whose topics nest, but the integrations belong under several products and need a second
parent."

### Taxonomy

The groups and subgroups under the navigation: the navigation is what the user sees, the
taxonomy the logic beneath it.

- **Each item has one home, and every item has a home.** Some overlap is normal; the aim
  is little overlap and no orphans.
- **An item with two homes** is placed in both on purpose, never to make up for unclear
  groups. Where most items need two homes, the groups are wrong.
- **Room to grow** — a structure built for three groups today and thirty in two years
  takes the thirtieth as one more of the same, not as a rebuild.

### Labels

The labels are the one part of the structure the user meets: a sound grouping under
labels the user cannot read fails whole.

- **A label names what lies under it**, never only the kind of container. „Resources"
  says nothing; „Guides, examples and the API" says what is there. „Account" could be
  billing, the profile or the settings.
- **The two readings.** Read a label alone and say what should lie under it; then read
  what lies under it and name it. Where the two do not meet, the label fails.
- **The common failures**: the team's word for a thing where the user has another
  („Workspace" for „My projects"); labels whose difference no one can say in one sentence
  („Dashboard", „Overview", „Home"); groups that overlap („Tools", „Features",
  „Products"); container names („Library", „Hub") that send the user in to find out.

### Wayfinding

The four questions a user always asks of where they are:

1. **Where am I?** — the active navigation entry, the screen's title, a breadcrumb, a
   section heading say so without the user thinking about it.
2. **Where can I go?** — the main ways on are always in view; the others when asked for.
3. **Am I on the right track?** — progress, confirmation, the same patterns throughout:
   a click on „Billing" lands on a screen whose heading, content and look confirm it.
4. **Have I arrived?** — what the user finds is what the label promised.

The user gets lost where there are too many choices at once (more than seven to nine at
the top), the navigation works differently in different parts, nothing stays put to
steer by, there is no home to go back to, the nesting is deep with no breadcrumb, or a
label does not match what it leads to. Breadcrumbs, active states, titles and the local
navigation all say the same thing about where the user is and what is there.
