# How design-harness works

## What it does for you

design-harness is a plugin for Claude Code that redesigns your product's **marketing
site** and your **app**, one page or screen at a time, the way a careful design studio
would. It can also rewrite your repository's **README**, the page GitHub shows on your
repository, so a newcomer understands it in a glance. If your project has no site or no
README yet, it can make either from nothing.

You say what feels wrong, for example "the invoice list is heavy" or "the pricing page
doesn't convince", and Claude takes it from there. It photographs the page in every state,
has it reviewed by two reviewers who work separately, shows you alternatives when
there is a real choice to make, builds the change on a separate branch of your
repository, checks the result against what it photographed before, merges the branch into the one
you work on, and hands you a preview to try. If you don't like it, ask for changes, or
undo the merge. Along the way it learns your taste,
so the next run starts closer to what you want.

## How you use it

Everything goes through four commands, typed in Claude Code, in your project:

```mermaid
flowchart LR
  site(["/design-harness:<br>create-site<br>when you have no website,<br>or want to start it over"]) --> improve(["/design-harness:<br>improve<br>each time you want something improved,<br>or brought up to date"])
  readme(["/design-harness:<br>create-readme<br>when you have no README,<br>or want to start it over"]) --> improve
  improve --> lessons(["/design-harness:<br>lessons<br>when you are done:<br>keep what you taught it"])
  lessons -. "next request" .-> improve
  classDef you fill:#f48fb1,stroke:#ad1457,stroke-width:2px,color:#111
  class site,readme,improve,lessons you
```

- **`/design-harness:create-site`** makes a marketing website, all its pages in one go, on one
  branch (see "Making a new website"). You type it alone. It leaves your README as it is. If you
  already have a website, it asks whether to improve it, replace it with a new one, or leave it.
- **`/design-harness:create-readme`** writes the README at your repository's root (see "Making a
  new README"). You type it alone too, and it leaves your website as it is. If you already have a
  README, it asks the same question.

  If you want both a website and a README, run one command, then the other.
  The order is up to you.
- **`/design-harness:improve`** is for what you have and want better. Followed by what you want in your own words, it is a
  **design run**: one request carried all the way to a finished, checked change.
  Examples: `/design-harness:improve the invoice list is heavy`, or name the page:
  `/design-harness:improve web/pricing`.

  Typed alone, with nothing after it, it first asks about any work that was cut short (see
  "If a run is cut short", below). With none, it is a **catch-up**: it finds what changed in your
  app's code and corrects your site and your README where they no longer match it (see
  "Keeping the site and the README in step with your app").

  If you ask for something on a site or a README you don't have, it offers to create one and
  then carries on as `/design-harness:create-site` or `/design-harness:create-readme`.
- **`/design-harness:lessons`** turns what you rejected or corrected into notes the next
  run reads. You rarely type it: a run starts it for you when you say the work is done.

**There is no setup to run first.** The first time you ask for something on your site, your
app or your README, Claude sets that one up before it starts. It checks your computer, asks
what your project can't tell it, and writes a few text files that describe your product (see
"The first time: setup"). Then it goes on with what you asked for.

Claude runs everything else behind the scenes: the screenshots, the measurements and
the reviewers. Nothing needs configuring by hand.

**Work outside a design run.** Most work on your site or app is not a design run: a new
feature, a fix, a component. For that work you ask Claude as usual. Setup adds a short
section to the `CLAUDE.md` file in your site's folder and in your app's folder. Claude
Code reads that file whenever it works on files there. The section tells Claude to read
your product's notes first and to stay within the look they describe. It also says which
requests are design runs. A request about how something should look, read or work goes
through `/design-harness:improve`, and on the site so do a new page and any new text you have not dictated word for word.
What the site says about your app is kept up to date by a catch-up.
Claude builds everything else directly, and tells you when a change needs a design
decision your notes don't settle. When you correct a design along the way, the reply that
makes the correction offers `/design-harness:lessons`, so your corrections are kept.

In your app, Claude also looks at what it built before it says it is done. It opens each
screen it changed at laptop and phone size, presses the new buttons that are safe to
press, and looks at the empty and error states. It fixes the faults it finds, and its
reply says what it looked at and what it could not. This catches things like cut-off text
or a button that does nothing. Whether you like the design is still for you to say.

With README runs set up, the `CLAUDE.md` at your repository's root gets a section too: it
tells Claude who the README is written for, and that a rewrite or a new picture is a
README run while a changed command or a broken link is fixed directly.

**Commit your work first.** A design run works on a copy of your project made from your last
commit, so it can't see changes you haven't committed to git. Before it starts, Claude checks the
page, screen or README you ask about, the parts it uses, and the notes in your `PRODUCT.md`,
`DESIGN.md` and `IDENTITY.md`. If any of them has such changes, it names the files, tells you what
to type once you have committed them, and stops. Other uncommitted changes don't stop a run, but
it doesn't see them either.

**If a run is cut short.** A design run is long, and you don't have to sit through it.
Claude saves its work on your computer as it goes: your request, each finished part, your
answers in your own words, and its screenshots and mock-ups. So nothing finished is lost
when you close Claude Code, your laptop shuts down, or you answer a question days later.

To go on, type `/design-harness:improve` alone, or the same request again. Claude says what
is done, what you picked and what is left, and asks what to do:

- **Continue** goes on from there, on the same branch of your project. Only the part that
  was interrupted is done again. What you picked stands, and you are not asked about it
  again. If your project changed in the meantime, Claude takes new screenshots of what the
  change touches.
- **Start fresh** begins the same request again. It deletes the unfinished run with its
  mock-ups and its branch, including anything already built on that branch. Your product's
  notes stay.
- **Bring everything up to date**, offered when you typed no request, keeps the unfinished run
  for later and starts a catch-up instead. To work on something else, type it under "Other".
  Where the unfinished work is itself a catch-up, or you have no site and no README that is set up and has
  something in it yet, this answer is
  called **Something else** and asks what to work on.

A request about another page starts as usual, and the unfinished run stays saved. An
unfinished setup is the exception: the site, app or README it is for has to be set up before
any work on it, so Claude asks about it first. You can
have several. If the run is still open in another Claude window, Claude says so, and you
choose whether to go on there or here. A window that crashed or was closed doesn't count as
open. Your app's password is never saved, so if your sign-in has expired meanwhile, you
sign in again.

A catch-up, a setup and the two create commands are saved too, and you are asked the
same question when you type the command again, or for a setup `/design-harness:improve` alone.
**Continue** on a setup keeps the answers you gave, asks the rest, then goes on
with what you had asked for. **Start fresh** asks its questions from the beginning,
with your earlier answers in its list of what it found, and keeps the files it already wrote.

## What happens in a design run

Every run goes through the same seven stages, then a last step, Learn. The pink,
rounded boxes are where you come in.

```mermaid
flowchart TD
  you1(["You describe the problem"]) --> s1
  s1["1 · Understand<br>reads your request and your product's notes"] --> s2["2 · Look<br>screenshots every state of the page"]
  s2 --> s3["3 · Diagnose<br>two separate reviewers find the problems"]
  s3 --> s4["4 · Propose<br>says what it will change"]
  s4 --> you2(["You pick an option —<br>only when there is a real choice"])
  you2 --> s5["5 · Build<br>makes the change on its own branch"]
  s5 --> s6["6 · Check<br>photographs again, compares before and after"]
  s6 --> s7["7 · Hand over<br>a report and a preview link"]
  s7 --> you3(["You try the preview<br>and ask for changes"])
  you3 --> learn(["Learn<br>you keep them all,<br>or name those to leave"])
  notes[("Your product's notes")] -. "read at the start" .-> s1
  learn -. "written on your yes" .-> notes
  classDef you fill:#f48fb1,stroke:#ad1457,stroke-width:2px,color:#111
  class you1,you2,you3,learn you
```

The diagram shows the usual moments. A run can also stop to ask you about settings it
can't work out, your app's sign-in, or a fix that a rule of yours forbids; the full list
is under "When a run stops and waits for you", at the end. The notes Learn writes go on
the run's branch, and reach your branch the same way as the rest of the run's work.

### The stages, and your part in each

| Stage | What Claude does | Your part |
|---|---|---|
| **1 · Understand** | Reads your request and your product's notes. Repeats each point of your request back, saying how it reads it. Creates a separate copy of your project (a git worktree) on a new branch and starts your site or app on your computer. | Type the request. It doesn't wait for you: if it read you wrong, say so in the chat. |
| **2 · Look** | Screenshots every state of the page (full, empty, with an error, with a menu open) at fixed screen sizes, in its own browser, never yours. Finds related screens and pop-ups. | Sign in to your app, once, if it can't sign in by itself. |
| **3 · Diagnose** | Two reviewers work separately: one judges the design and scores the page out of 40 (the higher, the better, with a band such as Acceptable or Good), and an automatic checker looks for common faults. When the page needs a redesign rather than fixes, it draws complete alternative designs: two for a README, three on an app or a site. | Nothing, unless a fix would break a rule you wrote down: then you decide. |
| **4 · Propose** | Prints the score, what it will change and why, every new line of text, and any assumptions it made. | Pick an alternative, only if it drew several. On a site there are more decisions here (see below). |
| **5 · Build** | Writes a plan with 3–7 measurable goals, then builds it, commits it to its branch and runs your project's tests. | Nothing. |
| **6 · Check** | Takes the same screenshots again; fresh reviewers compare before and after; every earlier problem is checked one by one. On a site it also checks speed, spelling, links and how a page looks elsewhere, such as in a search result. A missed goal goes back to the builder, at most twice. | Nothing. |
| **7 · Hand over** | Reports the score before and after, each goal met or missed, anything still open, and gives you the preview link (your site or app, or for a README the README as GitHub will show it, running on your computer from the run's branch) and the branch name. Before it reports, it merges the run's branch into the branch your project has checked out (see "Merged when it reports"). | Try the preview, ask for more changes. |
| **Learn** | Collects what you rejected or corrected and proposes each as a note. A design you picked or reacted to is kept as a picture in your gallery (a README keeps none). | "Write them all", or type the numbers of those to leave. |

### Who does the work

The conversation you type a command in does none of the work itself. It hands each job to a
helper: another Claude, started in the background, that reads the plugin's instructions and
does that one job. A job is the setup, one design run, or one page of a new website. One
helper works at a time, and you never talk to a helper directly.

When a helper has a question for you, a sheet of designs to choose from, or its report, it
hands that to your conversation, which shows it to you. Your answer goes back to the same
helper, which still holds everything it has read and goes on where it stopped. When a job is
done, the next job gets a fresh helper. So a new website's pages are built one after another,
each by a helper that starts clean instead of carrying the pages before it. Where the helpers
can't start helpers of their own, as in a Claude Code session in the cloud, the conversation you
type in does the work itself, as it did before.

This is about time and cost. Each time you answer, Claude reads the whole conversation again
before it replies, and the plugin's instructions are long. Because the helpers do that
reading, your conversation holds only the questions, the sheets, the reports and your
answers, so each answer is quick and cheap. What you type and what you get back stay the same.

### Merged when it reports

A run makes its change on a branch of its own, in a separate copy of your project. When it
is finished and checked, and before it shows you its report, it merges that branch into the
branch your project has checked out. You don't run any git commands. The report says "Merged",
with the name of the run's branch and of yours. If you then ask for a change, the same helper makes it on the
run's branch and merges it the same way. When you say the work is done, the separate copy is deleted, since everything on it is in
your branch.

The merge stays on your computer. Claude never pushes, so nothing reaches GitHub or your
live site until you push it yourself. To take a run's work back, ask Claude to undo the
merge, or revert the run's commits with git. The merge is not put to you as a question first: you look at
the result on your own branch.

If the merge can't be made, for example because you changed one of the same files in the
meantime, nothing is merged. The report says why, and the run's branch keeps the work. A
file of yours that you changed and that the branch changes in exactly the same way is no
obstacle: Claude takes the branch's copy.

A run that runs on its own, with `auto`, merges nothing: it leaves its branch, and the
separate copy, for whoever started it, such as your own script.

### An example: "the invoice list is heavy"

What a run on an app screen might look like, stage by stage (an illustration, not a
transcript):

| Stage | What happens |
|---|---|
| **1 · Understand** | Claude says how it reads your note, "too much on each row, hard to scan", so you can correct it. It reads what your notes say about who uses the app. |
| **2 · Look** | It signs in to your app (running on your computer) and screenshots the invoice list full, empty, with a filter open, and on a phone-sized screen. It also finds the pop-ups and similar screens the list shares a design with. |
| **3 · Diagnose** | Reviewer A judges the design from the screenshots; Reviewer B is an automatic checker for common faults. Neither sees the other's work or your note. Their findings are combined, and Reviewer A scores the screen: 24/40. |
| **4 · Propose** | It prints what it will change, with every new line of text word for word: move four columns into the detail panel, and a clearer empty state. There is one obvious fix, so nothing is asked. |
| **5 · Build** | It writes the change on a new branch, `improve-invoices`, and runs your project's own tests. |
| **6 · Check** | It takes the same screenshots again. Fresh reviewers compare before and after: 33/40. One goal was missed, so the builder fixes it (at most two such rounds). |
| **7 · Hand over** | You get a preview link to try the new list, and the branch name. You ask for one more change; it is made and checked the same way. |
| **Learn** | You said "the empty state should say *No invoices yet*". It lists that, and on your "Write them all" saves it in your notes, and that is merged too. |

Behind the scenes, the helper doing the run plans and decides. It hands the legwork
(screenshots, reviewing, drawing and building) to agents of its own. Each of those sees only
what it is given, which is what keeps the reviewers independent.

## Site runs and app runs

A project can have a marketing site, an app, or both. Setup gives each a short name,
usually its folder's name, such as `web` or `app`. You can put that name in front of a
request, or one of three words that work in every project: `site`, `app` and `readme`.
Without one, Claude finds the page your request describes and tells you which it chose.
The examples below are for a project whose site is called `web`. Typing `site` instead does
the same.

| You type | What it does |
|---|---|
| `/design-harness:improve app/invoices` | One screen of the app: the screen at `/invoices` |
| `/design-harness:improve app/earnings what each client owes me this month` | A new screen of the app, designed from what you describe (below) |
| `/design-harness:improve app` | The whole app, a full design review: fixes what all screens share (colours, type, navigation) and gives you a ranked list of screens to improve next |
| `/design-harness:improve web/pricing` | One page of the site |
| `/design-harness:improve web review the whole design` | The whole site, in the same spirit as the whole app |
| `/design-harness:improve web` | No design run: a catch-up of the site alone. An app has no catch-up yet, so there its name alone starts the full review |
| `/design-harness:improve the price card's text is too small` | No name: Claude finds the page and says which one it chose |

**An app run** usually asks you nothing beyond picking an alternative, when there is one.

**The e-mails your app sends.** Many apps send e-mails, such as an invoice to a client or
an invitation to a team. An app run reads them as text, straight from your code. Your
rules for runs ("Design-run instructions" in `PRODUCT.md`, described under "What it keeps
in your project") say where that code is. If they don't, Claude searches your code and
gives you the line to add. A run checks that each e-mail tells its reader what happened,
uses the same words as the screens, and links to a screen that exists.

- **A run on one screen** reads the e-mails that screen sends and the e-mails that link
  to it. It can rewrite an e-mail's text and links like any other text of the screen.
- **A run on the whole app** reads every e-mail. It rewrites e-mails only when it renames
  something on every screen and in the e-mails alike. It lists every other e-mail
  problem in its ranked list of screens to improve next, under the screen that sends
  that e-mail.

A run never sends an e-mail, but for the reader finishing a task on a throwaway test
account, whose e-mails reach no one. It doesn't judge how an e-mail looks, because no run
opens one in a mail program. An e-mail whose text isn't in your code, such as one kept in
your mail provider's dashboard, is listed as not checked.

**Motion.** In an app, motion is there to explain a change: a panel that slides open
from the row you pressed, a new row that eases into its list, a total that briefly lights
up when it changes. An app run looks for changes your screens make without showing them,
such as a saved row that lands out of sight. When it draws alternatives, each one says
where it moves and what that tells your users, or that it stays still. Motion that only
decorates is left out. Claude can't watch a screen move, so it films each motion frame by
frame and judges it from those frames. It also films it as someone sees it who has asked
their computer for less motion: they get the end of the motion at once. The run tells you
in one line what moves and on which press, with a link to the mock-up where you can try
it. After the build, the run films each motion again in your app, normally and with less
motion asked for. A motion that doesn't show what it was meant to, or that still plays
for someone who asked for less motion, counts as a miss of the build and is fixed like
any other. The report lists each motion with its frames.

**Forms and pop-ups.** A screenshot can't show how a form behaves. So a run on one screen
also reads your code for four faults: an error that appears before someone has finished typing, an
error that stays after they have corrected it, an error message that disappears by itself,
and a pop-up that loses the place of someone who uses the keyboard when it opens or closes.
After the build, the run tries out the forms and pop-ups it fixed or changed, without
sending or saving anything. If it can't try one safely, the report says that it only read
the code.

**Can people find it?** A screen can be well designed and still never be reached. So an
app run also takes one to three things your users come to do, from your request or from
your notes: what they enter in their first days with the app, what they repeat, and a
rarer moment the app exists for, such as a warning it gives. Each task says how much the
user has to do, from your usage figures: "you have about forty clients to add, each with
a rate". The run gives each task to a fresh Claude who has never seen your app. This reader
starts on the first page a signed-in user sees. It gets only a picture of the window and
the task in everyday words, says what it would press, and gets the next picture. It stops
when it believes it has found the right place, or the task is done if it is finishing
it, or when it would ask for help. The run
does this while it diagnoses, and again after the build.

- **Finishing the task.** Finding the place is not the same as getting the job done. If
  your notes name two throwaway test accounts, one for before the build and one for
  after, the reader also does up to two of the tasks start to finish, saving as it goes.
  It tells you where it got stuck and which questions it couldn't answer, things a
  reader that only finds the place never meets. The accounts must be made fresh for each
  run and hold no real person's address, so nothing it sends reaches anyone. A finished
  task costs about $17 in model use; finding the place costs about $2. Without such
  accounts, the reader only finds the place, and the report tells you what to add.
- **Nothing is saved when it only finds the place.** The plugin stops every attempt to
  save or send before it leaves the browser. It can't do that for an app that saves in an
  unusual way: over a permanently open connection (a WebSocket), or just by opening an
  address. So it doesn't run on an account or records that belong to other people.
- **Getting lost is worth a look.** You hear about wrong turns, giving up, steps the
  reader found very confusing, questions it couldn't answer while finishing a task, and a
  way to enter many things at once that the reader missed.
- **Finding the way proves little.** This reader is better at it than most people. If a
  customer tells you they couldn't find something, believe the customer: put it in your
  request, and it becomes the first thing the reader looks for.

**A new screen of the app.** Name a route the app doesn't have yet and say what the
screen is for: who uses it, what it shows and what they can do there. That description
is the screen's brief. You can also leave the route out and ask for "a screen where…";
Claude then proposes the route. Claude first checks the code for each part of the brief.
It finds where the data comes from and which screens already show it. If existing
screens already do the whole job, Claude tells you where instead of building a second
one. It then draws three alternatives in your app's existing colours, type and
menu. One of them is laid out like the app's nearest similar screen. If a screen already
shows the main thing you asked for, another alternative adds the job to that screen
instead of making a new one. You pick one, and Claude
builds the screen and adds a link to it in the menu. Two things it never does. It never
invents data the app doesn't store: that part is left out and listed as a question for
you. And it never changes the look of the whole app: such a change is proposed as a
whole-app run. A run on a new screen has no "before" score, only a score after the
build.

**An app with a second area.** Some apps give one kind of user a separate area with its
own menu. Examples are a team owner who oversees several members' workspaces, or an
admin console. It is the same app and the same sign-in, but that person sees a different
sidebar and different screens. If your app has such an area, setup notes it, and
`/design-harness:improve app` first asks which part to review: the main app, or that
area. You can also name it in words, such as `/design-harness:improve app the team view`.
Reviewing the area signs in as someone who can use it and also checks that they can do
what they came for. If your app has one menu for everyone, you never see this question.

**A site run asks you more**, because a marketing page has to persuade. Before it draws a
new design of a page, Claude agrees with you on the page's *message*: what it claims, to
whom, in what order. And it lets you choose the site's *look*.

### The page's message

A run that redesigns a page writes three or four versions of the page's whole text, each
built on a different message. Claude opens one picture that shows them side by side, links
it above the question, and you pick one. If your page already has a text of its own, it stands beside
them and you can keep it. If you like none, choose "Other" in the question and type what
you want instead, such as two versions combined or a new set. A small fix never asks.

In the picture each version is a column: the whole page from top to bottom as a plain grey
sketch, with the words a visitor would read and grey boxes where pictures will go, each
saying in a line what its picture will show. Above
each column stand its name and what it promises. Below it stands what the *test readers*
said: other Claudes who read the versions as your visitor would (step 4). The sketches all
look alike on purpose, because you are choosing only the words. You choose the look or the
layout next, from designs drawn with the words you picked.

**1. Claude gathers what there is to say.** It reads your product's README and the guides
written for your customers, and lists what your customers end up with: what they have, what
they can now do, and what they no longer have to do. The steps that get them there are not on the
list. A step is kept only as a fact that makes one of these easier to believe. It sets this
beside your **product facts**, the file that says what your product does, costs and never
does (`product-facts.md`). If your site lives in another repository than your product,
Claude asks where it can read about the product, unless you already said so at setup. It
asks once and remembers the answer.

**2. It fills the gaps and shows you.** Two things may be missing from your product facts:
something your product's own docs say it does, and what bothers your visitors about the
way they manage today. Claude takes the first from your docs and drafts the second as its
own guess. You see both next to the link to the picture. If a version answers something Claude guessed earlier, such as at setup, you see that guess there too. To refuse or correct one, choose
"Other" in the question and type it beside your pick. Claude then rewrites the lines that
rested on it. What you leave standing is written into your product facts when the page is
built, the guesses marked as guesses. Like the page itself it is on the run's branch, and
reaches your branch when the run reports.

**3. It writes the versions.** Each promises your visitors the main thing your product gives them (or, on a page about one
part of it, that part),
from a different side: how good it is, for example, or that it is done for them. The headline
names that one thing in a few words, so it also speaks to someone who has nothing of the kind yet. What bothers
your visitors today comes right below, in the first section. Each version has a writer of its own, so they
are written at the same time. A writer is a Claude that is never told how
your product works, only what your visitors want and what they get, because a writer who knows the
workings explains them. It writes for someone who has never heard of your product and is
about to leave: short sentences, everyday words. The text under the headline says what your
product does for them and why that is good. It is kept to
about 25 words, because most visitors give a page only a few seconds. If your product has a free plan
or trial, a short note beside the button says so. Each section then makes one of the
points Claude gathered, never a step of how the product works, and its heading makes sense
to someone who reads nothing else. A section is a heading and a line, two at most, and the
page says less the further down it goes, because visitors read less the further they scroll. Whatever a visitor could check,
such as a feature, a number or a guarantee, comes from your product facts or your
product's docs.

**4. The test readers read them.** They are other Claudes, and none of them has seen the
run.

- An **editor** gets the words of each version mixed in with the words of two *sites to match*,
  the well-made sites Claude picked at setup, not knowing which are yours. It marks every line an established company would
  be embarrassed to publish, because it is chatty, pushy, sentimental or vague. Claude
  rewrites those lines once before you see them.
- A **first-time reader** for each version starts with the top of the page and the headings
  alone. It is told what your visitor does for a living, but not what they need or what
  bothers them. It says what the product is, what it would have with it and why it would
  want that. Where it can't, or where a section only tells it how the product works, Claude
  puts another point there or drops the section. It rewords the line only where the point is good and the words hid it.
- The same reader is then told how your visitor manages today, and reads its version whole as a **test visitor**. It says what
  it would remember, and whether it would take the page's next step, such as asking for
  access, or carry on as it does now. A "yes" must quote the line that convinced it, and
  one that quotes nothing counts as a "no". After a "no", Claude reworks that version
  once. You see the final answer below its column.
- **Three more test visitors** each rank all the new versions side by side. Their ranking
  decides the order you see them in, after the first-time reader has had its say: a version it
  understood stands before one it did not. Below each column you see the three places it
  got.

**5. It recommends one.** If your page has no text of its own yet, the version the three
test visitors preferred is recommended, among those whose top of the page a first-time reader
understood and saw a reason to want. If there is none, Claude tells you so and recommends no new version. If your page already has a text,
Claude recommends keeping it,
unless real evidence speaks for another: a count of what your customers and prospects
actually said, or figures you give it, such as sign-ups. There is one other exception: if
you asked for the page to carry a feature your text leaves out, Claude recommends the best new
version that has it. Claude playing a visitor is a
guess, not evidence. Then you pick.

**6. It polishes the one you pick.** The test readers may still object to some of its
lines after the first rewrite, such as a sentence that sounds stiff. Claude rewrites those
lines once more and has them read again. A new line is used only if it does better than
the one you picked. Claude then shows you each change beside the old line, any objection
that is left, and two other headlines it wrote for the page. It goes on without waiting
for an answer, and you can ask for an old line or another headline whenever you like. It
never rewrites a line you dictated or said to keep. A line that doesn't match your product
facts is left out. If you dictated that line, Claude uses it as you wrote it and warns you
in the report.

`/design-harness:create-site` does steps 4 to 6 in a shorter way, so that you wait less. The test
readers read each version once, as it was first written. The version the three test visitors
rank first is then polished, even if the first-time reader said "no" to it, and the looks are
drawn with it. The others stand beside it as first
written. If you pick one of those, it is polished before the page is built.

**To give Claude real evidence**, export your conversations from wherever they live:
calls, demos, interviews, support messages or sales notes, as a CSV file or as text. Leave
out the columns with names, e-mails and phone numbers. Then run
`/design-harness:improve web voice <the files>`. Claude shows you how it will read the export, and after your yes
it writes a summary to `audience/voice.md`: what bothers people about the way they manage
today, the reasons they gave for saying no, and what made others buy, each with counts.
Each export replaces the whole summary, so export the whole period you want counted, not
only what is new. After two months a run's report says the summary is too old, and you
make it again from a fresh export.

### The site's look: still being chosen, or settled

Your site's overall look is its type, its colours and the way its pages are composed.
It is either still being chosen or settled. Only you decide when it is settled: a run asks at its end,
`/design-harness:create-site` settles the look you pick for the new site, and merging a branch never
settles anything.

- **While the look is still being chosen**, a run on a page offers three complete new
  directions to choose from. The look you built most recently is shown beside them for
  comparison. Each direction is Claude's own design, and the three differ at a glance:
  in the background, the colours, the type and where the colour comes from, not only in
  layout. A direction may open with your product, a photograph, an illustration,
  a gradient, type alone, or a pattern the page draws itself that drifts slowly behind the
  words, such as a gradient made of text characters. Claude picks what opens each
  direction from what suits your visitors, and nothing makes it use any one of them. Each
  direction also picks a texture for its pictures and backgrounds, such as clean and flat,
  a film grain or a soft focus. Pictures of your product always stay readable. At most two
  of the three directions are clean and flat, unless you have ruled textures out for your
  product or Claude has no image generator to draw them with. The sites to match, the well-made ones
  Claude picked at setup, set how much
  it must carry: how strong its colour is, how much depth it has, how finished its
  pictures are. They never set what it looks like, nor how much of it moves: each moving
  part has to add something to the page's story, to using the page or to how the screen is
  composed, and Claude leaves out any part the page would not miss. A design may stand
  completely still. At most one
  of the three is the calm one. No direction spreads a strong, bright colour, such as a
  vivid blue or a lime, over the whole screen. Such a colour fills one block or band of
  at most half a screen, or picks out a few details. The rest of the screen sits on a
  calmer background: a soft neutral, a deep dark or a muted tone. Paragraphs and lists
  always sit on that calmer background, because long text on a vivid colour tires the eye
  even when it is easy to tell apart. Every picture of a direction is checked for this,
  and one that breaks it is drawn again before you see it. If it still breaks it, the
  choice you are asked says so. Another reader looks at each picture for a few seconds and
  says how much it asks a visitor to read, counting the words inside the pictures. One
  that asks for a lot is drawn again with fewer words to read. A separate reader compares
  each direction with your gallery, the pictures from the sites to match and from designs you reacted to. A
  direction it finds too quiet, unfinished or more like print than software is redrawn
  before you see it, and replaced by a new one if that does not help. Up to two directions
  are replaced this way. After that, one that still falls short is shown with what the
  reader said about it. Each
  direction that moves also gets its first screen built as a working page, linked beside
  the pictures, so you can watch its motion and try what responds to the pointer before
  you pick. `/design-harness:create-site` skips that, so that you choose sooner: it shows still
  pictures, says what will move in each look, and builds the motion only for the look you pick. Before you see a working page, it is checked for the slips that would make a
  good idea look worse than it is: a font that failed to load, text too faint to read,
  long text on a vivid colour, a screen that is cut off or scrolls sideways, and a layout
  that stretches or falls apart on a large monitor. What it finds is fixed, and anything
  left is named under the direction. What a picture dares on its own, such as a page shown
  tilted, is part of the look you pick, and the build keeps it. Where the built page must
  differ from a picture, because the picture shows the product doing something it does not
  do, the picture is drawn again; if it still differs, the choice you are asked says so in
  plain words. The step that invents the directions never sees those
  sites, and a separate reader checks that no direction is one of them with your words
  swapped in. Two kinds of request skip the three directions. One asks only for a small fix.
  The other asks to build on the look you have, such as `/design-harness:improve web/pricing
  build on the current look`: the page is then designed in the look you built last.
- **Once the look is settled**, runs work within it: they rework a page's layout, or fix
  a section, a picture or a line. Saying "new design language" in a request reopens the
  look.

Which kind of site run your request gets:

```mermaid
flowchart LR
  req(["Your request on the site"]) --> q{"Is the look<br>settled?"}
  q -- "still being chosen" --> a1{"What does<br>your request say?"}
  q -- settled --> b1{"What does<br>your request say?"}
  a1 -- "only a page, or the look:<br>dull, loud, busy" --> A["Three new directions"]
  a1 -- "names a small change" --> B["Fixes and parts"]
  a1 -- "build on the current look" --> C["New screens in today's look"]
  b1 -- "the page as a whole,<br>or asks for a new layout" --> D["Page rework:<br>3 layouts to choose from"]
  b1 -- "names one part:<br>a section, a picture, a line" --> E["Fixes and parts"]
  b1 -- "new design language" --> F["Three new directions:<br>the look reopens"]
```

A page whose layout you have already settled gets fixes and parts unless you ask for a
new layout in so many words.

### What you decide in each kind of site run

Each column below is one kind of site run. The pink, rounded boxes are questions for
you; those between Diagnose and Build all belong to stage 4, Propose.

```mermaid
flowchart TD
  L1["Three new directions"] ~~~ d1["3 · Diagnose"] --> d2(["Agree the<br>page's message"]) --> d3(["Pick 1 of<br>3 looks"]) --> d4["Draws each section<br>and checks it"] --> d5["5 · Build<br>6 · Check"] --> d6(["7 · Hand over:<br>settle the look?"])
  L2["Page rework"] ~~~ r1["3 · Diagnose"] --> r2(["Agree the<br>page's message"]) --> r3(["Pick 1 of<br>3 layouts"]) --> r4["Draws each section<br>and checks it"] --> r5["5 · Build<br>6 · Check"] --> r6(["7 · Hand over:<br>settle the layout?"])
  L3["Fixes and parts"] ~~~ f1["3 · Diagnose"] --> f2(["Pick 1 of 2 versions<br>of a section, if drawn"]) --> f3(["Pick redrawn<br>pictures"]) --> f5["5 · Build<br>6 · Check"] --> f6["7 · Hand over"]
  L4["New screens in<br>today's look"] ~~~ t1["3 · Diagnose"] --> t4["Draws each section<br>and checks it"] --> t5["5 · Build<br>6 · Check"] --> t6["7 · Hand over"]
  classDef you fill:#f48fb1,stroke:#ad1457,stroke-width:2px,color:#111
  classDef label fill:none,stroke:none,font-weight:bold
  class d2,d3,d6,r2,r3,r6,f2,f3 you
  class L1,L2,L3,L4 label
```

"Draws each section and checks it" means Claude draws a mock-up of each section, then
builds the page from them without asking you. You judge the finished page, and anything
you want changed is changed after the build. Claude asks first only in a page rework where it recommends your current page, since
building would then mean replacing a page that read better. "Pick 1 of 2 versions of a section" comes up when you ask for a new
layout of a section: Claude draws two and you choose. When Claude itself spots a section
that needs a new layout, it draws one and builds it if its checks pass, without asking.

**Something to use on the page.** Some products have something real that a visitor would
like to look through: a report, a night's work, a parcel's journey. Once the sections are
drawn, a fresh Claude looks for such a thing in your product, your app and your
repository. If it finds one, it turns one section of the page into something the visitor can
use. If it finds none, the page gets none, and that is a normal result.

What it looks like depends on what there is to show. Hundreds of databases checked overnight
become a field of small marks, and pointing at one says which it is and how it did. A journey
becomes a line the visitor moves along. A few findings become a list with the detail beside
it. This part of the page may also play by itself when something in the content happens by
itself, such as invoices being paid one by one. It plays that and nothing else, and each
step moves smoothly from one item to the next, never switching abruptly. It starts within
half a second of coming into view, so a visitor who scrolls past quickly still sees it move,
and it tells one point in two to four states, each readable at a glance. Every section is
held to the same test: a visitor who only skims should get its point in about three seconds.
A section of text alone is allowed only where its heading makes the point by itself, never
as a half-empty block just above another section's heading, and every section keeps the
page's alignment unless there is a stated reason. It stops as soon as a visitor clicks or taps it or
reaches it with the keyboard, so they always know whether it is playing or following them, and
it has a pause button. A mouse that only passes over it or rests on it does not stop it. For a visitor who asked for less motion or to save data, it stands still. It stays in its
own frame, and nothing jumps out at a visitor who only passes over it. Claude tries it with a mouse, by touch on a phone and with the
keyboard, checks that it plays when a visitor scrolls to it, and measures how much it changes at a time. You are not asked. The report says what
was made and where its content came from, or why there is nothing. You can also ask for one
yourself, or ask for a page to stay still.

**A video section.** Some products have a real place, thing or people worth seeing in
motion: where it is made or grown, the thing in use, the people who do the work. For such a
product, a run may suggest a section that stands on a silent looping video, often as wide as
the window, with the page's words over it or beside it. It and a painting with depth (below) are the only moving
pictures that may fill the window's width, beside the patterns the page draws itself (above), and the edges and first screens it draws from them (below). For a product with a real place or people, your own footage comes first, and Claude uses it without asking.
You name the file in your request or keep it in the site's repository. Without it, a run may
use a licensed stock clip or a generated loop. Either one shows only a general scene, such as
water or a street, and never claims to be your own place or people. Claude makes a generated
loop during the run without asking you, for one to two dollars, from a still photograph it
makes first. Only what moves in the scene by itself moves, such as steam, a curtain or
shifting light, at its natural pace, so a visitor sees it move at a glance. Where nothing
suitable exists yet, the section gets a photograph, and the report tells you what footage to
film.

A software product never gets a scenery video such as a landscape or a street, because it
says nothing about the work your app serves. It can get two other kinds of video. The first
is your visitors' own world: their desk, their workplace, the people at their work, from a
stock clip or a generated loop. Such a video never claims to show your customers, and the
screen it stands on still shows your app, for example as a panel of it on the same
background. The second is the app at work: your own screen recording if you have one,
otherwise an "app reel". To make an app reel, Claude plays one short task in your real app, signed in as
the demo account, the account you name the first time Claude needs a picture of your app.
It records the screen frame by
frame, then sets it in a window on a background in the site's colours. It zooms in on what
each moment is about and fades from one moment to the next. Nothing on the screens is
invented or drawn over. Where the app's own words would mean little to a visitor, or the
page's words sit on top of the video, the screen's words are blurred into soft smudges, so
the app is recognisable but only the page's words are read. Claude can make one only when
it can sign in to your app, and only where your product's rules for pictures let your app be
shown. An app reel costs nothing, so Claude makes one without asking, and you see it playing
on the comparison page where you pick the design, beside everything else on it.

Claude cuts the footage into a loop with no visible jump, in a wide version for computers and
a tall one for phones, each small enough to load quickly. The video plays only while the
section is on screen. Visitors who asked their computer for less motion, or to save data,
see a still picture instead. Every visitor who sees it move gets a pause button. Claude checks that the words
over the video stay readable on every part of the loop.

**A painting with depth.** When a design leads its first screen with a generated painting,
illustration or photograph of your visitors' world, Claude draws it with depth. A second
service works out which parts of the picture are near and which are far, for a few cents.
As a visitor moves the mouse, the near parts shift more than the far ones, as a view does
when you move your head, while the words stay still. The picture also plays its own quiet
motion: water flowing, mist drifting, smoke rising. Claude makes that short looping video
during the run without asking you, for one to two dollars, because without it the painting
barely moves. The camera stays still, nothing crosses the picture and nothing tells a
made-up story, since motion like that looks false. On a phone the picture plays its loop
without following anything; for a visitor who asked for less motion it stays a still picture.
A picture of your app is never drawn this way: it stays sharp and still.

**An edge that flows between sections.** Where a dark section meets a light one, a
direction may join them with an edge the page draws itself instead of a straight line. The
dark background dissolves into the light one through a short band of small marks (blocks,
letters or dots, like the pattern behind the first screen) in the two sections' own solid
colours: dark marks scatter into the light section and light marks into the dark one,
thinning out on each side, so one section seems to give way to the next with no sharp line
and no muddy in-between shades. The band is between an eighth and a quarter of the screen
deep. Its shape shifts a little only while the visitor scrolls, gliding after the scroll
instead of jumping, so it never moves on its own and needs no pause button. It stays clear
of the words and pictures on either side, and the screen never shows two such edges at
once. A visitor who asked for less motion sees one still shape. Claude uses it only where
it adds something a straight line can't, such as carrying the first screen's pattern on
down the page, and makes it of a material the page already shows; otherwise the sections
meet at a straight line. It films it while scrolling, to check that it holds still when
the page does, and scrolls through it with a simulated mouse wheel, timing every frame, to
check that it plays smoothly.

**A first screen that opens as you scroll.** When a direction opens with a pattern the
page draws itself, and the pattern already has a centre or a gap to open from, its first
screen may open into the next section as the visitor scrolls. Claude does this only where
the opening tells part of the story, such as the pattern's letters opening onto what your
product makes of them, and never by laying a panel over the picture. The first screen
fills the whole window. A window in the pattern shows the next section's picture of your
product, large enough to read. Scrolling widens that window at an even pace until the next
section fills the screen, and the picture settles into its place there. The first screen's
words stay until the window's edge comes near them, and the next section's heading appears
before the window is fully open. The first screen stays in place for one and a half to two
screens of scrolling, so one turn of the mouse wheel never rushes through it, and the next
section can be read before that ends. The pattern is drawn from letters prepared once, so
it keeps up with the window's edge on a large screen; Claude times every frame while
scrolling through it to check that it never stutters (where the browser has no graphics
processor, as in a cloud session, the frame times are not judged and the report says so).
It plays the same way on a phone, where the window opens below the words so they are never
hidden. Scrolling keeps its normal speed and feel. A visitor who asked for less motion, or
whose browser runs no scripts, sees the first screen and the next section as two ordinary
sections. On the comparison page where you pick the design, you scroll the working first
screen to see it open.

"Settle the look?" offers two answers: settle it, or keep choosing. Before any of this, a whole-site run asks you to
pick the site's structure, meaning which pages there are and how they link, from 2–3
proposals. The one exception is a site made by `/design-harness:create-site` where there was none:
there Claude picks the structure itself.

### Last checks on a finished page

Every site run that changes something makes four more checks at stage 6, Check, before it
hands the result over. The first three cover the pages the run took screenshots of. The
fourth covers your whole site. Where this section says that a run only reports a problem,
`/design-harness:create-site` fixes it instead on the pages it builds, unless the words are
yours, a customer's, your app's or those of a legal page or dated article it keeps. It still lists links to other sites that refuse
automatic visits, for you to try (see "Making a new website").

- **Speed.** Claude loads each page the way a mid-range phone on a slow connection would.
  It uses two limits from Google: the largest picture or block of text should appear
  within 2.5 seconds, and the page should barely move while it loads (a shift score under
  0.1). If something the run added breaks a limit, Claude shrinks the file or has it load
  after the rest. It never drops a picture or typeface you picked. If the cause was there
  before the run, Claude names it in the report and leaves it alone; ask for a fix if you
  want one.
- **Spelling.** A fresh Claude reads every word on the page, including menus, the footer
  and the hidden descriptions of pictures that blind visitors hear. It marks only definite
  mistakes: a misspelling, a missing or doubled word, wrong grammar, or one name spelled
  two ways. Claude corrects these, also in text that was there before the run, and the
  report lists what it corrected there. Five kinds are only reported: a customer's own
  words; wording that is yours, such as your guarantee or a line you dictated during the
  run; text copied from your app; lettering that is part of a generated picture; and, when you
  replace a site, the text of its legal pages and dated articles.
- **How the page looks elsewhere.** People also meet a page in a search result, in a
  browser tab and as a link in a message. So a page the run designed as a whole gets a
  description, the one or two sentences a search engine can show under its link. Claude
  prints it for you with the page's other text. If your site has no tab icon, the run makes
  one from your logo, or from the first letter of your product's name. A shared link shows
  a picture of the top of the page, but only when your site's files or notes say what its
  public web address is. Otherwise the report says that shared links show no picture yet.
  A smaller run adds none of
  these, and its report names what is missing. It only takes the picture of a shared link
  again where it changed the top of the page.
- **Links.** Claude follows every link on every page of your site, because renaming one
  page can break a link on another. It repairs the links the run broke. The report lists
  links that were already broken, and dead links to other sites. Some sites refuse
  automatic visits, so a link to one of them may work even though Claude couldn't open it.
  The report lists those separately, for you to try in your browser.
  Claude checks links to other sites only when your site's files or notes say what its own
  web address is, or that it has none yet, so that it never mistakes your live site for someone else's. Otherwise
  the report says those links weren't checked.

**If the report says speed wasn't measured**, nothing is wrong with the page: Claude
couldn't test it. The preview on your computer is a working version that loads differently
from what visitors get. The speed check needs the version you would publish, which a
site's build command makes. A run uses that command when your project has a script called
`build`. If yours has none, ask Claude to add one and to write the plugin's settings again,
so that later runs use it.

## Keeping the site and the README in step with your app

Your app goes on changing after the site and the README are written. A feature is added,
works differently or goes, and they still describe the old one. A **catch-up** brings both up
to date, on one branch. You type `/design-harness:improve` with nothing after it: you don't
need to know what changed. To catch up only one of them, add its name:
`/design-harness:improve site` or `/design-harness:improve readme`. Your app's own screens are
not checked.

Some changes never reach your code, such as a price you set at your payment provider or a
feature you switched on from a dashboard. If you know of one, say it after the command in
your own words: `/design-harness:improve the yearly price is now $130`. Claude corrects it on
the site and in the README, and checks everything else as usual. It tells such news from a
design request, such as "the pricing page doesn't convince", which starts a design run.

### The site

A catch-up of the site also updates the **product facts** (`product-facts.md`, in your site's folder unless your
project keeps it elsewhere). Every claim on the site rests on that file.

It looks for what changed in your app since the last catch-up or, the first time, since the
product facts were last checked. The list of commits and changed files tells it where to
look, and it then reads the code there to see what is true now. Your commit messages need no
special form: clear ones only make it quicker. This works when the app's code is in the
same repository as the site. If it is in another one, Claude can't read it: it shows you
what the product facts say today, and asks you what is no longer true.

```mermaid
flowchart TD
  a["Reads what changed<br>in your app's code"] --> c["A separate Claude checks<br>what is really gone or new"]
  b["Reads every page<br>of your site"] --> c
  c --> d["Decides what each change<br>means for the site"]
  d --> e(["You answer at most<br>four questions, often none"])
  e --> f["Updates the pages<br>and the product facts"]
  f --> r["Checks every page again<br>and writes a report"]
  r --> g(["You read the report<br>and try the preview"])
  classDef you fill:#f48fb1,stroke:#ad1457,stroke-width:2px,color:#111
  class e,g you
```

| What changed in your app | What happens on the site |
|---|---|
| A feature is gone, or switched off for everyone | What the site says about it is corrected or taken out |
| A feature isn't in your code yet, and your product isn't open to everyone | The site keeps it, and the report asks you whether it is still coming |
| A feature works differently, or has a new name or price | The text that describes it is rewritten |
| A new feature supports something a page already promises | It gets one line there, where the page has room for it |
| Any other new feature | It is added to the product facts only, and the site stays as it is |
| A new feature is worth more than a line | You are asked whether to redesign the page to give it a place of its own |
| A page is about nothing but a feature that is gone | You are asked whether to take the page down. Recommended: yes, sending its visitors to the nearest page |
| A customer's quote praises something that is gone | You are asked whether to take the quote off the page. Recommended: yes. It is also taken off the list of proof in your `PRODUCT.md`, so no later run puts it back |
| A picture, or a part of the page visitors can use, shows the app as it no longer is | A wrong word in one drawn in the page's code is corrected. Otherwise you are asked whether to have it redrawn. Recommended: yes |

The questions come together, before anything is changed, and each marks the answer Claude
recommends. What doesn't fit into four is listed in the report, and you can answer it in the
chat. If you choose to redesign a page or have something redrawn, Claude starts
that design run for you once the catch-up's own updates are done, on the same branch, with the
request already written. That run may then ask you things of its own, like any other.
The catch-up's updates are merged when it reports, and that run's work when it reports in
turn.

### The README

The README is checked as a whole against your code, and corrected without asking you
anything.

| What Claude finds | What happens in the README |
|---|---|
| A command, a file name, a version, a link or a feature's description that is no longer true | It is corrected everywhere the README states it |
| A step a newcomer now needs, such as a new setting | It is added where it is taken |
| A feature that is gone | What the README says about it is taken out |
| A new feature | It is added only if the README already lists your features. The first time, there is no earlier check to compare with, so the report names what the list lacks instead |
| A picture that shows the old app | A wrong word in a drawn diagram is corrected. A screenshot is left as it is, and the report gives you the command that redraws it |
| Something that needs a new section or a new order | It is left as it is, and the report gives you the command for a README run |

Claude never runs the commands your README prints. It reads the code they rely on.

### For both

**When to run it.** After a release that matters, or whenever you wonder whether the site
or the README is still right. Nothing starts it for you, and nothing interrupts your other work to
suggest it. A design run that finds the product facts older than your app says so in its
report.

**The report** lists each change with the
old words, the new words and what changed in the app; what went into the product facts
only; and what was left alone, and why. If a line is wrong, say so in the chat, and Claude
corrects it and merges the correction the same way.

- **It holds the site and the README to your main branch, released or not.** A feature you
  have merged and not released yet is added like any other. Where your project says it isn't
  released, the report tells you to publish it before you publish the site. A new feature that is
  switched off, or that customers couldn't reach even once it is released, is listed in the
  report and added neither to the site nor to the product facts. One your product facts already name is left where it is, if
  your product isn't open to everyone yet.
- **It leaves your text alone when it isn't sure.** Code that has moved can look like a
  feature that was removed. So a separate Claude is asked of each change what a customer can
  do today, without being told what is suspected. Where it can't tell, the site or
  the README keeps its text and the report says so.
- **It never rewrites** a customer's quote, an article or another page with a date, or a legal
  page. If a change made an article or a legal page untrue, the report names it. Only a link
  in one of them that the catch-up itself broke is repaired, and the words stay as they are.
- **It leaves no broken links behind.** Taking out a section or rewording a heading can
  break a link on another page. So the catch-up follows every link within your site at the end
  and repairs the ones it broke. Links that were already broken are listed in the report.
- **It asks nothing about each line.** The pages, the README and the product facts are
  merged together when the catch-up reports. Read the report before you publish them, and
  ask for a correction or undo the merge where a line is wrong.

## README runs

A **README run** rewrites your repository's README, the file GitHub shows on your
repository's page, for the person who opens it first. Where there is no README yet,
`/design-harness:create-readme` writes the first one. Where there is one, the same command can
start it over (see "If you already have one"). To improve the one you have, you type
`/design-harness:improve readme review the whole design`, or describe the problem in your own words, such as
`/design-harness:improve the README is a wall of text`.

The run goes through the same stages as any design run, scored by the same reviewers,
with these differences:

- **It looks at the README as GitHub shows it.** It sends the README's text to GitHub,
  which turns it into the page your visitors see. The run shows that page on your
  computer, with its pictures taken from your copy of the repository, so new pictures
  appear before anything is pushed. It takes screenshots on a laptop and on a phone, in
  GitHub's light mode and its dark mode. Sending the text to GitHub is what pushing it
  would do anyway, and it works the same for a private repository. The preview link at
  the end is this page.
- **A separate reader gives it the 30-second test.** This reader is a fresh Claude that
  sees only the screenshots, nothing of your code or the run. From the README's first
  screen alone, they say what the project is, who it is for, why they would use it and
  how to start. Then they read the whole README and say whether they could do the first
  useful thing with only what it says, and where they had to guess. The run's report
  shows their answers before and after.
- **It checks every fact against your code.** A command, a path or a script name that
  the README states and your code no longer has is reported as a problem to fix.
- **It makes the pictures, drawn in code**, with no image keys. A diagram drawn for your
  project replaces a default Mermaid chart, whose small boxes are hard to read on
  GitHub. A real screenshot of your app shows what it does. A picture of a terminal
  shows a command and its output, copied from output your repository already holds or
  that you paste: a run never runs your README's commands. Each picture comes in a light
  and a dark version in the colours of the README's notes, and GitHub shows the one that
  matches the reader's mode. A picture can move where it shows steps the reader follows
  in order: a terminal types each command and then shows its output, or a diagram adds
  one box at a time. Its last frame is the whole picture, and readers who have asked
  their computer for less motion see that still picture instead. Its source, the drawing it is made from, is kept beside
  it, so both versions can be made again together.
- **It asks you almost nothing.** It asks which of two versions of the README's first
  screen to build only when it drew two, which happens only when the README's notes
  don't say what the top picture should be. It asks which test account's screens the
  README may show only when it needs a screenshot of your app and the README's notes
  name no account; the README is public, so this is your call. It then signs in as
  that account, the way an app run does.
- **What it doesn't take:** `--spec` and `--verify`. `auto` works as for any run.

The README's notes live in `docs/readme/` at your repository's root: its `PRODUCT.md`
(who reads the README, what they must be able to do after reading, what may be claimed,
which pictures it shows) and its `DESIGN.md` (the pictures' colours and fonts). The
pictures live in `docs/readme/pictures/`. A README run works on the README at your
repository's root.

## Making a new website

`/design-harness:create-site` makes a marketing website where your project has none. A site that
is still the starter site counts as none. The starter site is a single placeholder page with your
product's name and description and no design yet, which the command makes first and then builds
on. You type the command alone. You can add words that describe your product, which saves you some
of the questions. If you already have a website, it asks what to do with it first (see "If you
already have one", below).

It works in this order:

```mermaid
flowchart TD
  setup(["Set the project up<br>only where needed"]) --> home(["Build the homepage<br>you pick the message and the look"])
  home --> pages["Keep that look and build<br>each other page in it, by itself"]
  pages --> review(["Look at the whole site<br>and ask for changes"])
  classDef you fill:#f48fb1,stroke:#ad1457,stroke-width:2px,color:#111
  class setup,home,review you
```

The pink, rounded boxes are where you answer questions.

- **Setup** prepares the site, and your app too if it isn't set up yet, so the new
  site can show its screens (see "The first time: setup"). It commits the files it writes on
  the branch you are on, because the build starts from them.
- **The homepage** comes from a design run on the whole site. That run decides which
  pages the site has, then designs and builds the homepage, and lists the other pages to
  build. On a new site it decides the pages without asking you, because nothing is public yet
  and a page is easy to add or remove later. When you replace a site, you pick them. You pick the page's message and one of three
  looks in one set of questions: the looks are still pictures, drawn with the message the test visitors ranked first,
  and you can pick another message beside the look. Where the run draws a picture or a
  screen in several versions, Claude takes the one it recommends, and the report names the
  one it passed over, so you can ask for that instead. Then it builds the homepage and checks it.
- **The look is kept.** Once the homepage is built, you get a preview link to it, and the
  look you picked is settled for every page without a question: you already chose it. If you
  want other looks after all, say so at any time. Claude then draws three new designs for the
  homepage beside the one built, you pick one, and every page is built in it, the ones already
  built included. To stop, say so: what is built stays on its branch, and typing
  `/design-harness:create-site` again goes on from there.
- **The other pages** are each built in the settled look without a question. Claude
  picks each page's text and layout itself, following the message and the look you chose.
  After each page it tells you which is next. You can stop at any point. What is built
  stays on its branch, and typing the command again goes on from there.
- **Claude fixes what its checks find.** You get no list of flaws to correct. A drawing of a
  section that fails its check is changed, or drawn another way, before the section is built.
  A flaw found on a finished page is fixed, even where the fix changes the picture or the
  background of one section. The colours, typefaces and overall style you picked stay. If two
  rounds of fixes don't solve it, Claude replaces that part with a simpler version that passes
  the check, such as a still picture in place of an animation, or takes the part out. Your
  headline changes only as a last step, if it fails a check itself or a reader can't tell from the top of the page what your product does.
  Two fresh readers also go through each finished page from top to bottom, as a visitor would. They say what the
  product does for them, where they got lost, what the page wants them to do next, and which
  pictures and effects told them nothing. Claude fixes that too.
- **At the end** you get one preview link to the whole site. The report lists, for each
  page, the text and layout Claude chose and the alternative it passed over, so you can
  ask for that one instead. It also names what only you can give, such as a price
  it could not find or a customer's quote, and any page it could not finish. It names a flaw
  only if Claude couldn't fix it, for example because a key for making pictures is missing.
  You can still ask for changes in the chat.
- **When you say the work is done**, it asks which lessons to keep, and keeps the pages'
  layouts as they are from now on, without a question. A kept layout is improved within itself
  by later runs, as with any settled page (see "The site's look: still being chosen, or
  settled"). To get three new layouts for a page later, ask for a new layout of it with
  `/design-harness:improve`. To leave a page's layout open now, say so when you say the work is done.

Everything is built on one branch, and it is merged into yours when the report comes, so
the site reaches your branch whole. Changes you ask for after that are merged the same way.

Building a whole site takes hours, and you are needed for only a few minutes of them. Setup's
questions come in the first quarter of an hour. Claude then works alone for about an hour,
sometimes longer, before it asks you to pick the message and the look (when it replaces a site, it asks about the pages
before that), and for another two to three hours until the homepage
is done. The other pages follow by themselves. It tells you at each of these points how long the next
stretch takes. A new site's homepage has no "before" score, only a score for what was built. You don't have to sit through
it: a question waits until you answer. If your app has a sign-in, Claude may also ask which account
to use when it first needs a picture of a screen. If the work is cut short, type `/design-harness:create-site` again. As with any run (see "If a
run is cut short"), it asks whether to continue or start fresh. Continue goes on where it
stopped, with your picks kept. Start fresh throws away the branch with everything built on
it, but keeps the files setup wrote, which are already committed.

## Making a new README

`/design-harness:create-readme` writes the README at your repository's root where there is none.
In a repository that holds several projects, that is the README of the whole repository, never
the one of a single project's folder. A README with only a title and a line or two, like the one
GitHub adds to a new repository, counts as none: Claude writes a real one without asking,
once that file is committed to git. You type the command alone. You can add words that describe your project.

It works in two steps:

- **Setup** writes the README's notes, where there are none yet. You confirm or correct what
  Claude read in your code about who reads the README and what they must be able to do after
  reading it. It may also ask how the pictures should look (see "The first time: setup"). It
  commits the notes on the branch you are on.
- **A README run** then writes the README itself, on a branch of its own that is merged into
  yours when it reports (see "README runs").
  It asks at most which of two opening pictures you prefer, and which test account's screens of
  your app the README may show.

If it is cut short, type the same command again.

## If you already have one

Nothing is overwritten. When you type `/design-harness:create-site` and have a website, or
`/design-harness:create-readme` and have a README, the command asks what you want. It doesn't ask
where the words you added already say so, as in `/design-harness:create-site start my site over`.

If your project has none yet, but an earlier run of the same command made one that was never
merged, the command tells you which branch holds it. You can keep that one, or have another one made.

When you already have one in your project, you choose between three answers:

- **Improve it** keeps what is there and makes it better. Claude starts a design run on the
  whole site or README right away, with the questions such a run asks.
- **Replace it with a new one** starts over. The new one is built on a branch, so the old one
  stays as it is until the new one is merged, and git keeps it after that. Claude first lists what the old
  one says, such as a price, a licence, a contact address or where a form sends its answers.
  What is still true goes into the new one. The report lists what was left out and what Claude
  could not check. A new README asks you as little as any README run. If you
  have never committed the old one to git, or have changed it since, Claude asks you to commit it
  and type the command again, because the new branch holds only what is committed.
- **Leave it as it is** changes nothing.

**Replacing a site** changes its text, its layouts and its look. These things stay:

- **Its folder, its technology and how it is published**, so your hosting keeps working.
- **The words of your legal pages and of dated ones**, such as articles and release notes. They
  get the new look's header, footer and page titles.
- **Links that lead to it.** You pick which pages the new site has, from two or three proposals
  or today's own set of pages. When a page goes, its old address leads to the page that takes
  its place.

You then pick a new message and a new look, as for a new site. Keeping today's message or look
is not offered, because you asked to start over. If you stop before every page is built again,
the remaining pages keep their old text under the new header and footer. They work, but
the site is half old and half new. If you don't want to publish it like that, let Claude build
the rest before you publish.

To keep your pages and what they say and change only the look, don't replace the site. Type
`/design-harness:improve site new design language` instead.

## The first time: setup

Setup is no command of its own. `/design-harness:improve` does it for the site, the app or the
README you ask about, the first time you ask, and the two create commands do it for what they
make, even in an empty project or for a product that is still only an idea. Typing
`/design-harness:improve` alone in a project where nothing is set up asks what you want to
improve, where there is more than one thing, then sets that up. Setup asks only what it cannot read from your code. You can
leave any interview question open, and Claude then leaves it open too. What it drafts by
itself, without asking you, is marked as its guess (see "Claude drafts what sells", below).

```mermaid
flowchart LR
  m["Check your computer<br>installs what it can"] --> k(["Image keys<br>optional"])
  k --> s["Look at the project<br>find how your site or app is started"]
  s --> r(["Write your product's notes<br>site: read first,<br>or a short interview<br>app and README:<br>drafted from the code"])
  r --> c["Check and commit,<br>then go on with your request"]
  classDef you fill:#f48fb1,stroke:#ad1457,stroke-width:2px,color:#111
  class k,r you
```

- **Your computer needs** Node 24 or later, git, `playwright-cli` (the browser Claude
  takes screenshots with) and the `claude` command-line tool, signed in: the plugin uses
  it to start separate Claude readers. README runs also need GitHub's command-line tool,
  `gh`, signed in. ffmpeg is needed only for
  video, and python3 only for a detail of the log of image spending. Setup installs
  what it can.
- **Image keys**, asked for once in a project, let runs generate pictures: an OpenAI key for design mock-ups, a fal.ai
  key for paintings, photographs, short clips and the depth of a painting. You paste them into one file on your
  computer, `~/.config/design-harness/keys.env`; Claude never reads it and never asks
  for a key in the chat. Without keys, runs draw pictures in code instead.
- **What is set up.** Only what your request is about. Asking about the invoice list sets up
  your app and nothing else; your site and your README wait until you first ask about them.
  `/design-harness:create-site` also sets up an app that is there, so the new site can show its
  screens.
  Claude finds a site or an app by its code, and asks only what the code can't say, such as
  which folder holds the site. With `auto`, which means nobody is there to answer, a run on
  something that isn't set up ends with one line that says so.
- **For a site that exists**, setup reads its pages before it asks you anything. It takes the
  language, the product's name, price and description, and any contact details from there, and
  shows you what it found in one numbered list to confirm. What your pages can't say, such as
  who your visitors are, Claude drafts and adds to the same list. It asks a question of its own
  only about customers' quotes: where it finds some, whether the people quoted agreed, and
  where it finds none, whether you have any to paste. So a small request isn't held up by a long interview. The points
  below on answers, drafts and sites to match hold for an existing site and a new one alike.
- **For a new site**, setup interviews you. It starts with what a convinced
  visitor can do today (start using the product, ask for early access, join a waitlist or
  book a demo) and a short description of the product: what
  it is, what it does and who it is for. This is the only time it asks what the product
  does. If it finds no description, it first asks where it can read about the product
  (see below).
  Everything else is drafted or looked up, not asked: the site's language, the country you
  sell to (worldwide unless your files name one), who visits, the price and the sites to
  match. You check it all in the numbered list at the end. Only the product's name is asked,
  and only when no file gives it. You're also offered a place to paste customers' quotes
  (below). The questions use plain words, with no design or marketing terms.
- **Proof is looked up first.** Proof is what a visitor can check for themselves:
  customers' quotes, a dated track record, a guarantee in writing or a way to reach a person.
  Setup looks for it in your files and on your pages, and also notes who runs the site.
  What it finds goes into the numbered list at the end, with where it was found. What it
  doesn't find gets one line in that list, such as "Not found, so the site won't show them:
  quotes from people who use it". If you do have one, you type it there.
- **Setup offers to take customers' quotes when it finds none.** Few people keep quotes in
  the repository that holds their app, so the numbered list comes with one more question
  beside it. You can paste quotes with who said them, the customers who agreed to be named,
  or a link to where your quotes already are, such as a review site or a case study. A photo of the
  person goes with a quote if you have one. Every new version of your homepage then shows
  the quote that says most, and the customers you named. You
  don't need any format: Claude reads what you paste or link and writes it down the way the
  site needs it. "None yet" skips it, and the site is built without them. Setup asks one question
  only when it finds customers' quotes, on your pages or in your files, or you add some:
  whether those people are real and agreed to be quoted or named. A name found only in a licence or a package file stays off
  the site unless you say otherwise in the list. Proof you don't have yet is never invented
  or given an empty place on the page: a design run lists it in its report as something to
  collect.
- **Setup can read about your product elsewhere.** A site often lives in its own
  repository, apart from the product it sells. When setup finds no description of the
  product, on a site's pages or in the project's files, its first question asks where it can read about the product. In an empty
  repository, `/design-harness:create-site` asks that right away, before it does anything else. You paste a
  folder on your computer, a file, or a link to the product's repository, or answer
  "Nowhere yet". Setup reads the
  README and docs it finds there, and the files at its top a visitor opens, such as a
  licence or a change log, never the code. A private repository on GitHub can be
  read only when GitHub's command-line tool is signed in. From what it read, setup
  writes a short paragraph describing the product, built from the product's own
  description where the README or docs have one. Where it can tell, it also suggests
  what a visitor can do today, such as install it. Each suggestion names the
  files it was written from, such as "written from wordbill's README.md", and says what
  it rests on, such as "who it is for: guessed from whom how-it-works.md is written
  for". For the rest of the interview, setup doesn't ask what it finds there. It shows you
  everything it found in one numbered list at the end of the interview, each answer
  marked with the file it was found in, and you answer once: all correct, or the numbers
  to correct, with the right answer. If
  you type the description itself at that first question instead, setup takes it as your description and doesn't ask for it again.
- **You don't need every answer.** Where you may not know yet, such as who your visitors
  are, Claude takes the answer from your description, or drafts it where your description
  doesn't say, and marks a draft "drafted by Claude", with the date. That note tells you and later runs that it is Claude's guess, not
  something you said. Facts, such as the price or what the product never does, are never
  drafted. Setup takes them from your files, or writes them down as none yet, so no page
  shows a price or promises a limit you didn't give. Either way they stand in the numbered
  list, where you give the real one by typing its number and the answer. You type an
  answer under "Other", which every question offers; where a question expects you to type,
  it says so.
- **A product that isn't open yet gets a normal site.** The pages describe your product in
  the present tense, like any other product's site, and never say that it is still being
  built. The button tells visitors where things stand: it asks them to request early
  access or join the waitlist, and no page says they can start today. Real screens and
  results are shown wherever you have them. Where you have none yet, pictures show what
  the product makes for the visitor, such as a finished invoice, and never
  look like a screenshot of an app in use. Where such a picture would promise too much,
  the run uses a photograph, an illustration or an abstract shape instead. A customer
  invented for a picture is called an example beside it. A section with words alone that a
  separate reader finds too empty gets a small picture of its point.
- **Claude drafts what sells.** Some questions are judgements about selling, not
  things you should have to know: what your visitors do today instead of using your
  product, what frustrates them about it, why they might say no, how they find you,
  what they should take the product for, and what customers gain from it. Setup doesn't
  ask them. Claude writes the answers itself, from your description, the visitors it drafted and
  what the product does, with three benefits among them. Each benefit says what the
  customer ends up with, such as the finished thing or the hours saved, not a step the
  product takes. The first benefit answers the frustration. It marks each with the note "drafted by Claude" and the
  date. If your product's docs already say these things, setup uses their
  words instead, without the note. A drafted line never states a number, a price, a
  customer or a feature you didn't name. The end of setup lists every drafted line, so
  you can correct any of them in your next message (see "At the end", below). Runs build on the
  drafts but also try other angles on real pages. When you approve a homepage, the order of benefits it
  leads with is written down for later runs.
- **Sites to match.** You don't need to know any sites: if you name none in your words,
  Claude finds up to six well-made ones and picks the three that look most finished. It does
  that while you check the numbered list, which has a line where you can name your own instead,
  or say none. The end of setup shows you their homepages on pictures, and you can still swap in others. Runs hold your site to their finish, and check that none of its words would embarrass a company like theirs. You are
  never asked why you like a site, and you can add sites to the list later.
- **For an app**, setup drafts the notes from your code and lists them for you to
  confirm or correct in one answer. The notes include where your app's e-mails are built, and which e-mails
  keep their text outside your code. Setup doesn't ask for usage figures (how much a new
  user brings to enter, how often the main job is done): when a run needs one, its report
  gives you the line to add.
- **For the README**, setup reads your code and your README, if there is one, and
  lists what it reads there about who opens the README first and what they must be able
  to do after reading it, for you to confirm or correct in one answer. It asks how the
  README's pictures should look only when your site's notes name no colour to borrow. A project with no
  README yet starts with `/design-harness:create-readme`, which writes one.
- **At the end**, setup commits what it wrote on the branch you are on, because a design run
  works on a copy of your project made from a commit. It pushes nothing. It lists what it
  drafted and what is still open, then goes on with your request without waiting. On a site,
  correct what Claude drafted about your visitors and your product's benefits as soon as you
  can, and answer what is open: a page's message is built from them. You can do it while the
  run works: Claude writes the correction into the notes on the run's branch, and the rest of
  the run reads it.

## What it keeps in your project

The plugin's knowledge of your product lives in a few plain text files that setup
creates in your repository: `design-harness.json` at its root, and the others in the
folder of your site or of your app (the README's in `docs/readme/`). You can read and edit all of them except
`design-harness.json` and the section setup writes into `CLAUDE.md`. Once setup has written
them, runs update some of them as part of their work, on the run's
branch, merged with the rest of the run. Your own rules change only when you say yes.

| File | What it holds | For |
|---|---|---|
| `design-harness.json` | Where your site and app live, how to start them, their language. Written by the plugin, never by hand: if something in it is wrong, tell Claude and it corrects it through the plugin's setup | both |
| `CLAUDE.md` | Your own instructions file for Claude Code. Setup adds one section to it, between two marker lines, telling everyday sessions how to keep to your notes (see "Work outside a design run"). The rest of the file stays yours. When a new version of the plugin words that section differently, the next run that builds something rewrites it on its branch, so edits inside it don't last | both |
| `PRODUCT.md` | Who the product is for, what may be claimed, the tone of voice, the sites to match, for an app how much its users enter and how often, and your own rules for runs | both |
| `DESIGN.md` | The look as built: colours, type, components. Rewritten by a run that changes the look, to match what ships | both |
| `IDENTITY.md` | Whether the site's look is still being chosen or settled, and each page's status | site |
| `product-facts.md` | What the product does, costs and never does, its benefits, what your visitors do today and what bothers them about it. Runs warn when it is out of date; a catch-up brings it up to date together with the site | site |
| `audience/` | Short portraits of typical visitors; optionally a summary of what customers said | site |
| `calibration/` | A gallery of pictures you reacted to, in folders such as liked, approved, too-loud. On a site, new pictures are judged against it | both |
| `copy-examples/` | Real headings written natively in your language, and for an app real buttons and labels from apps first built in it, so new text doesn't sound translated. The first run that needs them collects them from public websites | both |
| `image-styles/` | A saved style for each kind of generated picture | both |
| `docs/readme/` | The README's own `PRODUCT.md` (who reads it, what they must be able to do after reading, what may be claimed) and `DESIGN.md` (its pictures' colours and fonts), and its pictures | README |

Three parts of `PRODUCT.md` are yours to grow: **"The craft bar"**, the sites to match, which Claude
picks at setup and you can swap, with a reason wherever you care to add one, which new work is measured
against and never copied from; for an app, **"Usage figures"**, how much a new user brings to enter and how
often the main job is done, which runs weigh a screen's work by; and **"Design-run
instructions"**, your project's own rules for runs — for example which test account to
sign in with. A rule there applies to every run; a rule under a heading such as
"3 — Diagnose" applies to that stage only.

## How it learns your taste

When you say the work is done, the run lists what you rejected or corrected in the
session, including changes you asked for after the build, and the designs you reacted
to, numbered, each with where it would be written. You answer once: "Write them all",
"Leave them all", or the numbers of those to leave or to word differently. Only what you
approve is written, in your words and dated.

| What you said | Where it goes | Example |
|---|---|---|
| A reaction to a picture | The gallery, as the picture itself, in a folder named after your verdict | "too loud" → `calibration/too-loud/` |
| On a site, calling a section or a picture of the app cheap or unfinished | The gallery's anchors, as the picture itself (explained below) | "this section looks cheap" → `calibration/anchors/sections/` |
| A way to judge | `PRODUCT.md`, in your words | "every claim needs a number" |
| A colour, size or value | `DESIGN.md` (for the README, `docs/readme/DESIGN.md`) | "the background is pure white" |
| A rule for how runs go | `PRODUCT.md` → "Design-run instructions" | "sign in as the demo account" |

On a site, the screens you had built, and any sheet of pictures you pointed it to, go
into the gallery without a question. A design you pick among alternatives never becomes
a written rule: it applies to that run only, and at most its picture joins the gallery.
The README keeps no gallery, so your reactions to its pictures stay with the run.

**How a site run compares its work with the craft bar.** Separate Claude readers, who
see only pictures, rank each section and each picture of the app on a page beside
sections and pictures cut from the craft-bar sites, from the most finished to the least.
The run tells you whether each of yours stands in the better or the worse half of the
craft bar's, and what the readers would change. This is information for you: it never
sends anything back to be redrawn. Hidden among the pictures are a few that you once
called cheap or unfinished, called **anchors**. If a reader ranks an anchor in the
better half, the run doesn't trust that reader. Until you have filed some anchors, the
run gives no such places and says so.

## Reference

### When a run stops and waits for you

A run makes most decisions on its own, such as which fixes to make and how to word new
text. It prints each decision as a recommendation and carries on. You can read it
whenever you like, and if you disagree, say so in the chat afterwards.

A run stops and waits for your answer only at the moments below. Each time, it offers up
to four ready-made answers to pick from, plus "Other", where you can type your own
answer or ask for something different.

When the answers are pictures, such as looks, layouts or versions of a screen, Claude opens
one picture per question that shows them all in your computer's image viewer, and puts a
link to it in the message just above the question. When Claude works in a cloud session,
on a machine in the cloud instead of your computer, it attaches the picture to that message
instead, and it gives you a page to look at as a private page that only you can open, by its
link. The options stand side by side, or one
under the other where that shows the screens larger, and every screen is drawn in
proportion to the others, so a phone screen stays narrower than a desktop screen. Each
option is numbered, with its name and one sentence that says what it is and, where that is already decided, how it moves. The question uses the same
numbers and adds what speaks for and against each. To see one at full size, ask for it.

| Stage | What you are asked | In which runs |
|---|---|---|
| 1 · Understand | Settings it can't work out, only if `design-harness.json` is missing or out of date | all |
| 1 · Understand | Setup's questions, about your product and what Claude found, only the first time you ask about that site, app or README (see "The first time: setup") | all |
| 1 · Understand | Whether to continue an unfinished run or start fresh, only when you typed no request, or one about the same page, screen or README. A catch-up of one part asks only about an earlier catch-up. An unfinished setup is asked about whatever you ask for on that site, app or README | all |
| 1 · Understand | What to improve (the site, the app or the README), only when you have more than one and your words could mean more than one of them, or when you typed none and have no site and no README that is set up and has something in it to bring up to date | all |
| 1 · Understand | Whether to create a site or a README you asked about and don't have | site, README |
| 1 · Understand | Which part of the app to review, the main app or a second area, only in a whole-app run on an app that has one | app |
| 2 · Look | Your app's sign-in: an email and password, or "I'll sign in myself" in a browser it opens. A password is never written down | app; also a site run or a README run that shows screenshots of your app |
| 3 · Diagnose | Where to read about your product, only before a page's message, when it isn't in this repository and you haven't said | site |
| 3 · Diagnose | A fix that a rule of yours forbids, or a part of a new screen's brief that one forbids: the narrower fix, "allow it this run only", or leave it (at most three per run) | all |
| 4 · Propose | Which alternative, only when it drew several, with "keep today's" as an answer too, except on a site or a README being replaced | all |
| 4 · Propose | The site's structure (whole-site runs, but in `/design-harness:create-site` only when it replaces a site), the page's message, the look or layout, whether to build a new layout when Claude recommends your current page, which of two versions of a section, redrawn pictures and photographs | site |
| 4 · Propose | Which account's screens the README may show, only when it needs a screenshot of your app and your notes name no account | README |
| After the build | If you correct the result in vague terms ("too cold"), which of 2–3 variants to keep | all |
| 7 · Hand over | Settle the look (or this page's layout), or keep choosing | site |
| At the start | Improve, replace or leave the site or README that already exists, or keep one you haven't merged yet or make another. For a site you replace, then also which pages it has | `/design-harness:create-site`, `/design-harness:create-readme` |
| Learn | Which lessons to keep, all in one answer | all |

The two create commands also ask the questions of setup and of the runs they start, as
listed above, except the site's structure where there was no site before, the settle question at the end of a run, and
anything in the pages `/design-harness:create-site` builds by itself. In the homepage's run,
`/design-harness:create-site` asks the page's message together with the look, and takes Claude's
pick for pictures, photographs and screens drawn in several versions, and the narrower fix
where a rule of yours forbids one.

A catch-up is not a design run. It has one such moment of its own, the questions listed
under "Keeping the site and the README in step with your app", and it asks first about work that was cut
short.

### Other ways to run it

| Command | What it does |
|---|---|
| `/design-harness:improve app/invoices auto` | **Unattended.** Asks nothing and takes each recommended option. You get the branch, its commits and a couple of screenshots. Anything only you can decide comes back as a list of decisions. If it is cut short, the same command continues it, also without asking. |
| `/design-harness:improve app/invoices --spec plan.md` | **Design only.** Goes up to stage 4, then writes the plan for your own team to build. Builds nothing. Not available while a site's look is still being chosen, nor on the README, which a run always builds itself. |
| `/design-harness:improve auto` | **Unattended**, for a catch-up: asks nothing, makes the updates it is sure of, and returns its questions as a list of decisions. |
| `/design-harness:improve --verify plan.md` | **Check someone's build** of such a plan: stage 6 only, returning a list of fixes with pictures. Makes no changes. |
| `/design-harness:improve web settle` | Settle the site's look. |
| `/design-harness:improve web refresh the facts` | Updates the product facts alone, line by line with your yes, and leaves the pages as they are. If your site has no such file yet, it writes one and shows you all of it first. For when the facts need your own words; when the app has changed, use a catch-up. |
| `/design-harness:improve web voice <the files>` | Summarises what customers said, from messages you exported. |

### Safety rails

Some rules are part of the procedure; others are enforced by small guards that watch
Claude's own actions in your project (and do nothing in projects without the plugin).

- **Merges only its own branch, and never pushes.** Every design run and every catch-up
  works on a branch of its own, and merges it into the branch your project has checked out when it
  reports. A design run that a catch-up starts shares its branch. Claude never pushes, so
  nothing reaches GitHub or your live site until you push. A run that runs on its own
  (`auto`, see "Other ways to run it") merges nothing.
- **Never uses your browser.** Screenshots come from a separate browser at fixed sizes,
  without your extensions or sign-ins; a guard blocks your own Chrome.
- **Never reads your keys or writes down passwords.** A saved sign-in keeps only browser
  cookies, outside git.
- **Runs only the commands you set up**: starting your site or app, installing its
  dependencies, and the tests you listed. Test accounts and sample data are yours to
  prepare and name in your rules.
- **Sends GitHub only your README's text**, to see it as GitHub shows it, as pushing it
  would. No other file of your project goes to GitHub.
- **Never changes shared live data.** Test data is made only on an empty test account
  and removed afterwards; nothing that can't be undone is ever pressed, but by the
  reader finishing a task on a throwaway test account.
- **Measures with proper tools**, not improvised scripts — a guard enforces it.
- **Keeps your typography**: a guard warns when an edit loses the non-breaking spaces
  your language needs.
- **Keeps image spending visible**: every OpenAI image is logged; generated video clips
  are made only on your word, at most two per picture, except the loop of a painting with
  depth and the loop of a video section, which a run makes itself, at most two each. Your own footage costs nothing.

### Which files each stage reads and writes

For a site run; an app run reads fewer (no `IDENTITY.md`, product facts or audience
notes), and a README run reads only its own `PRODUCT.md` and `DESIGN.md`, the README and
your code, and writes the README and its pictures. **R** reads, **W** writes, **RW**
reads and may write.

| File | 1 · Understand | 2 · Look | 3 · Diagnose | 4 · Propose | 5 · Build | 6 · Check | 7 · Hand over | Learn |
|---|---|---|---|---|---|---|---|---|
| `design-harness.json` | RW | | | | | | | |
| `PRODUCT.md` | R | R | R | R | R | R | | W |
| `DESIGN.md` | R | | R | | RW | | | W |
| `IDENTITY.md` | R | | R | | RW | | W | |
| `product-facts.md` | R | R | R | R | W | | W | |
| `audience/` | | | R | R | | R | | |
| `calibration/` | | | RW | | | | W | W |
| `copy-examples/` | | | RW | R | | | | |
| `image-styles/` | | | R | | RW | | | |
| Your code | | R | | | W | | | |

Your code changes on the run's own branch, and reaches yours by the merge when the run reports. Run state lives in a `.design-harness/`
folder that git ignores: saved sign-ins, unfinished runs, a picture cache, the spending
log, and a run's saved critiques and random draws of layouts.
The folder is in your project and only on your computer. An unfinished run can take a few
hundred megabytes there. It goes when you say the work is done or choose Start fresh, and a
run that gave you its report and was never finished goes after two weeks, or once its branch
is gone.

### The tools behind it

One command, `design-harness`, gives Claude exact, repeatable tools; you never call
them yourself.

| Job | What the tools do | Tools |
|---|---|---|
| Screenshots | Pages and mock-ups at set sizes, and a picture as the mouse crosses it; app screens state by state while signed in; walks through forms and menus; a section a visitor can use, tried with the mouse, by touch and with the keyboard; a README as GitHub shows it, in light and dark mode | `mock-shots`, `app-shots`, `site-walks`, `interaction-check`, `md-preview` |
| Measuring | Sizes, styles and lines of text; overflow at every width; whether a page keeps its layout on a large monitor; colour contrast; how much of a screen is in strong, bright colour; a page as it looks in shades of grey and to colour-blind eyes; how fast a site's finished pages load on a phone with a slow connection | `measure`, `contrast`, `glare`, `lightest-pixel`, `vision`, `load-speed` |
| Reading | A page's words in reading order, with its description, tab icon and shared picture; a site's links, followed one by one; lost non-breaking spaces; a README's writing rules, links and pictures | `page-text`, `link-check`, `nbsp-diff`, `doc-rules` |
| Comparing | A copy of a live page with sections swapped for alternatives; sheets that compare options, every screen drawn in proportion to the others, and sheets of versions of a page's text; a sheet opened on your screen before you are asked about it | `page-mock`, `option-sheet`, `copy-sheet`, `show` |
| Blind reading | Fresh Claude readers that see only pictures and one question; screenshots of the sites to match; a native-speaker check for text, and for an app's labels read screen by screen, which also catches text that reads as written by AI; a reader who looks for the place where a task is done, with nothing it presses being saved unless it finishes the task on a throwaway test account | `blind-read`, `blind-set`, `craft-bar`, `evaluate-copy`, `find-path` |
| Pictures | Generated pictures in saved styles, cropping, web-ready files; a map of what is near and far in a picture, for a painting drawn with depth; footage cut into a looping video for a page; an app reel recorded from your app; a README's diagrams and terminal pictures in a light and a dark version, still or moving | `image`, `crop`, `depth`, `prepare-web`, `footage`, `app-reel`, `readme-pictures` |
| Keeping up | Whether your app changed since the site and the README were last checked against it | `sync-check` |
| Saving | Saves a run's work as it goes, so you can continue it later | `run` |
| Setup | Saves an app sign-in; checks your computer; writes and shows the settings | `login`, `doctor`, `setup`, `config` |
| Design judgement | The plugin's own design review, score and final polish, its checks of flows, states and navigation, and its own ways of proposing new designs and of making each kind of fix, with tools first made for the Impeccable design skill: the project's context, the dealt directions, the saved critiques, the picture maker and the automated page check, which runs in the browser on your pages | `context`, `concept-seed`, `critique-storage`, `generate-image`, `detect-overlay` |

For those working on the plugin: the procedure behind each stage is
`docs/engine/steps.md`, with `docs/site/`, `docs/ui/` and `docs/readme/` adding what is
particular to sites, apps and READMEs. Its numbered steps map to the stages above: 0 and 1 to Understand, 2 to
2d to Look, 3 to Diagnose, 4 to Propose, 5 to Build, 6 to Check, 7 to Hand over and 8 to
Learn.
