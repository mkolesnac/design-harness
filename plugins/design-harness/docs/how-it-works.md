# How design-harness works

## What it does for you

design-harness is a plugin for Claude Code that looks after three things in your project, the
way a careful design studio would:

- your **site**: the marketing website that sells your product;
- your **app**: the screens your users work in;
- your **README**: the page GitHub shows on your repository.

It can **make** a site, an app's screens or a README from nothing. And it can **improve** an app or
a README you already have. You say in your own words what you want, for example "the invoice list is
heavy" or "the README is a wall of text". Claude photographs what there is, has it reviewed, makes
the change on a separate branch of your repository (a branch is git's word for a copy of the project
that can change without touching yours), checks the result against the photographs from before,
brings it into the branch you work on, and gives you a link to try it. If you don't like the result,
you ask for a change or take it back.

## The six commands

You type them in Claude Code, in your project. There are no others.

| Command | What it does |
|---|---|
| `/design-harness:create-site` | Makes a new site, all its pages, in a folder of its own. Typed again, it makes another one |
| `/design-harness:create-app` | Makes the main screens of a new app, from nothing. Gives an app you have a new look |
| `/design-harness:create-readme` | Writes a new README, from nothing |
| `/design-harness:improve-app` | Makes the screens of your app better |
| `/design-harness:improve-readme` | Makes the README you have better, and corrects what is no longer true |
| `/design-harness:lessons` | Keeps what your corrections taught Claude, for the next time |

After a command you can type anything you want to say, in plain words. You can also type
nothing. There are no options to learn.

### Create or improve?

```mermaid
flowchart LR
  q{"What is<br>it about?"}
  q -- "a site" --> s(["Type create-site:<br>each time, a new one<br>in its own folder"])
  q -- "an app or a README<br>I want to keep" --> i(["Type improve-app or<br>improve-readme"])
  q -- "an app or a README<br>I don't have, or<br>want made new" --> d(["Type create-app or<br>create-readme: you decide<br>before anything<br>is replaced"])
  classDef you fill:#f48fb1,stroke:#ad1457,stroke-width:2px,color:#111
  class s,i,d you
```

- **Improve keeps what you chose.** The look of your app and the order of your README stay. It fixes
  what is wrong, fills in what is missing and takes out what is no longer true. It makes one version
  of each change and never asks you to pick between designs.
- **Create starts from nothing**, with new text and a new look. Only an app you have keeps its
  screens and gets the look alone. For a site you pick from three homepages, each in its own look;
  for an app Claude picks the look.

**A site is only ever made.** Every time you type `/design-harness:create-site`, you get a whole new
site in a folder of its own, and the sites you have stay as they are. To change a finished site, ask
Claude in plain words, without a command (see "Changing a site you have").

**An app you already have is never discarded**, because its screens hold work that Claude could not
make again. If you type `/design-harness:create-app` in a project with an app, Claude gives that app
a new look and keeps its screens and everything they do (see "A new look for an app you have"). If
you ask `/design-harness:improve-app` for a new look, it names `/design-harness:create-app` and
keeps the look you have.

### Before you type a command

- **Nothing needs setting up first.** The first time a command is about your app or your README,
  Claude sets that one up before it starts (see "The first time: setup").
- **Commit your own changes.** (A commit is git's word for a saved step in your project's history.)
  An improve run works on a copy of your project made from your last commit. If the screen or README
  you ask about, or a file it uses, has changes you have not committed to git, Claude names the
  files and stops, so you can commit them and type the command again. A new look for an app does the
  same with any file of the app. Uncommitted changes elsewhere don't stop it, but it doesn't see
  them.
- **You don't have to sit through it.** A question waits until you answer it.

## Improving what you have

### Your app

Typed alone, `/design-harness:improve-app` reviews the whole app. Claude looks at one screen of
each kind and follows the main things your users come to do. It fixes what all screens share,
such as colours, type and the menu, and gives you a ranked list of the screens to improve next,
each with the command to type.

To improve one screen, name it by its address or in words: `/design-harness:improve-app
/invoices` or `/design-harness:improve-app the invoice list is heavy`. A problem without a
screen works too: `I can't find where to change a client's rate`. If you name one problem, only
that is fixed. If you name a screen alone or judge it as a whole ("heavy", "confusing"), every
problem found on it is fixed.

The app keeps its look. A screen your app doesn't have is not made here: ask Claude for it as
ordinary work, then improve it. For an app with no screens at all, see "Making a new app". For an
app whose look you want to replace, see "A new look for an app you have".

**An app with a second area.** Some apps give one kind of user a menu of their own, such as a
team owner or an administrator. If yours does, setup notes it, and the review of the whole app
first asks which part to review. You can also name it: `/design-harness:improve-app the team
view`.

### Your README

Typed alone, `/design-harness:improve-readme` checks every statement of the README at your
repository's root against your code, then reviews the README as its first reader would see it on
GitHub. It corrects what is untrue, adds a step a newcomer now needs, takes out a feature that
is gone, and mends or adds pictures. The order of the README as a whole stays, though a single
section may move, or go to a file of its own.

With words after it, such as `it's a wall of text` or `add a picture of the app`, it does that,
and still corrects what is untrue. A README in a subfolder is not its business.

### What you are asked

An improve run asks you only the questions below, and only when it lacks the answer. Often it
asks nothing until the end.

- **Which one**, if you have several apps and your words don't say, or which area of an app with a
  second one.
- **Setup's questions**, the first time only.
- **Your sign-in**, when it must photograph your app: a test account's email and password, or
  "I'll sign in myself" in a browser window it opens. A password is never written down.
- **A fix that a rule of yours forbids.** You choose a smaller fix, allow it this once, or leave
  the problem. There are at most three such questions.
- **Which lessons to keep**, once you say the work is done.

Everything else Claude decides, tells you, and carries on. If you disagree, say so in the chat.
You never pick between versions in an improve run.

### What happens, stage by stage

Every improve run that changes a design goes through seven stages, then a last one, Learn. The
pink, rounded boxes are where you come in.

```mermaid
flowchart TD
  you1(["You say what you want"]) --> s1
  s1["1 · Understand<br>reads your request and your product's notes"] --> s2["2 · Look<br>photographs every state of the screen"]
  s2 --> s3["3 · Diagnose<br>separate reviewers find the problems"]
  s3 --> s4["4 · Propose<br>tells you what it will change"]
  s4 --> s5["5 · Build<br>makes the change on its own branch"]
  s5 --> s6["6 · Check<br>photographs again, compares before and after"]
  s6 --> s7["7 · Hand over<br>puts the change into<br>your branch, then reports<br>with a preview link"]
  s7 --> you2(["You try the preview<br>and ask for changes"])
  you2 --> learn(["Learn<br>you say the work is done<br>and which lessons to keep"])
  classDef you fill:#f48fb1,stroke:#ad1457,stroke-width:2px,color:#111
  class you1,you2,learn you
```

| Stage | What Claude does | What you see |
|---|---|---|
| **1 · Understand** | Reads your request and your product's notes, makes a separate copy of the project on a new branch, and starts your app there | How it reads each point of your request. If it read you wrong, say so |
| **2 · Look** | Photographs the screen in every state (full, empty, with an error, with a menu open) at laptop and phone size, in a browser of its own | The sign-in question, if one is needed |
| **3 · Diagnose** | One reviewer judges the design and gives it a score out of 40. A second check looks for common faults. Neither has read your request, so they judge it fresh | A question, only if a fix would break a rule of yours |
| **4 · Propose** | Combines the findings with your request | The score, what will change and why, and every new heading and label word for word. It doesn't wait for an answer |
| **5 · Build** | Makes the change and runs your project's own tests | Nothing |
| **6 · Check** | Takes the same photographs again. Fresh reviewers compare before and after. What was missed goes back to the builder, at most twice | Nothing |
| **7 · Hand over** | Brings the finished branch into yours | The report and the preview link |
| **Learn** | Lists what you corrected, and where it would write each point | One question: which to keep |

When a screen is good as it is, Claude says so and changes nothing.

### An example: "the invoice list is heavy"

What a run on an app screen might look like (an illustration, not a transcript):

- **Understand.** Claude says how it reads your words: "too much on each row, hard to scan".
- **Look.** It signs in to your app and photographs the list full, empty, with a filter open and
  on a phone.
- **Diagnose.** The reviewer scores the screen 24 out of 40.
- **Propose.** It tells you that four columns move into the detail panel, and prints the new
  text for the empty list.
- **Build and Check.** The new photographs score 33 out of 40. One goal was missed, so the
  builder mends it.
- **Hand over.** You get a link to the new list, already in your branch. You ask for one more
  change, and it is made and checked the same way.
- **Learn.** You had said "the empty state should say *No invoices yet*". Claude offers to write
  that in your notes, and you say yes.

### After the report

**The report** starts with one link, the preview. It says what changed, the score before and
after, what was found and left open, what only you can decide, and that the work was merged.

**Merged** means that the change is already in the branch you work on. The run did that when it was
finished and checked, just before it reported, so you run no git commands. The merge is only on your
computer. Claude never pushes, so nothing reaches GitHub or your live app until you push it
yourself. If the merge can't be made, for example because you changed the same file meanwhile,
nothing of yours is touched. The report says why, and the work stays on the run's branch.

**The preview** is your app, README or site running on your computer. It stops by itself after about
two hours, and the report says how to start it again.

**If something isn't right**, say so in the same chat. A precise wish ("make the button green")
is built as you say it. A judgement without a fix ("it feels cold") gets one changed version,
and Claude tells you how it read the word. If that is still not right, say so again. Every
correction is merged like the first change.

**To take a run back**, ask Claude to undo it. Every change is a commit in git, so it can always
be reversed.

**When you say the work is done**, Claude asks which lessons to keep and deletes its separate
copy of the project.

### If an improve run is cut short

An improve run is not saved to go on with later. If you close Claude Code or your computer shuts
down in the middle, type the command again and it starts from the beginning. Nothing half-made
reaches your branch, because the merge comes last. If setup had already written its files, they
are kept. A create command is different: that work is saved (see "Making a new
site").

There is no fixed length for an improve run. One line of text is quick, and a review of a whole app
takes far longer, because a screen of each kind is photographed and reviewed, and what is fixed is
photographed again.

## Making a new site

`/design-harness:create-site` makes a whole site in one go: it decides which pages the site has,
writes them, designs them and builds them, all on one branch. You can add words that describe
your product, which saves you some questions.

**Every site is one of its own.** Claude puts it in a new folder, named `site`, or `site-2` if that
name is taken, unless your words say otherwise. When that site is finished and you type the command
again, you get another whole site in a folder beside it, and you answer its questions again. The
sites know nothing of each other: no text, picture, look or answer is taken from one to the next. A
site you already have is neither changed nor deleted, whoever made it. Delete the folder of one you
don't want.

```mermaid
flowchart TD
  setup(["You answer<br>a few questions"]) --> plan["Plans three homepages<br>and draws each once"]
  plan --> prep["Builds the three<br>at the same time"]
  prep --> pick(["You pick one<br>of the three"])
  pick --> pages["Builds every other page<br>at the same time,<br>in the look you picked"]
  pages --> check["Checks all pages once<br>and mends what is<br>broken or untrue"]
  check --> review(["You look at the whole site<br>and ask for changes"])
  check --> last["Meanwhile, mends small<br>faults on every page"]
  classDef you fill:#f48fb1,stroke:#ad1457,stroke-width:2px,color:#111
  class setup,pick,review you
```

**It starts with a few questions**, all at once, and only what your project can't answer: where to
read about your product, what a visitor can do today, whether quotes, customers, examples and photos
of your team it found may be shown, and whether it may photograph and record your app. If your app
has a sign-in, you can name a demo account (Claude may then also add made-up entries, to record the
app at work), sign in yourself in a window it opens, or have Claude make example pictures. Then
Claude tells you in about five lines what it understood, which pages the site will have and what it
guessed. You confirm nothing. If a line is wrong, say so, and it is corrected while the work goes
on.

**The big choice comes once.** Claude builds three whole homepages for your product, and you pick
one. You get a link to each, to scroll and try in your browser. Each has its own text and its own
look, so you pick a page and its look together.

The three follow from your product. Claude first writes a short description of it: what a customer
gets, what it costs, how to start, what it doesn't do and where to get help. One helper (another
Claude in the background) reads it and takes out or rewords what tells how your product is used step
by step, so that the homepages show what a customer has in the end. A second helper then works out
what makes people want your product, what there is to show of it, who buys and uses it, how much
they know about such things, and how they choose. From that it plans three different homepages: what
the visitor goes through, the look, what is seen in each part, what moves and what answers the
mouse. The look goes down to the small things, such as how edges and backgrounds are made. Each look
has colours that go together, mostly several, and at most one of the three may be close to the looks
Claude tends to give any product. Most of each page shows what a customer has in the end, and what
needs explaining is kept short. Some products have little to look at, such as a service without an
app. Then at most one of the three pages is made mainly of charts, and the others are filled with
something beautiful from your customers' world, such as soft photographs or moving light, while the
words make the points. The helper has each page drawn once, as one tall picture. You aren't shown
the plans or the drawings.

Three more helpers then build one page each, all at the same time. Each gets the description, its
own plan and drawing, and the same short request: make the homepage look professional, polished and
beautiful. Nothing fixes in advance which colours, layout or pictures a page has, because what suits
one product can be wrong for another. A few rules only keep each homepage easy on the eyes: it
doesn't get a new background colour in every section, no text is tiny, and longer text never stands
on a glaring colour. So that no page looks zoomed in on a large monitor, only one or two things are
large at a time, and at most one picture fills the whole window, unless you asked for more. The
exception is a page that works as a gallery of finished work, which is planned only when people
choose your product by looking at what it makes. There the plan says how large and how many those
pictures are. The three can still differ in quality.

Claude marks the one it recommends. Under "Other" you can ask for a change, combine two, or ask for
three new ones. The choice is asked at most three times, and the third time what you type is built
as you say it.

**The other pages follow the one you picked.** Its header, its footer and its styles become the
site's, and it stays as you saw it. One helper per page then builds the rest, all at the same time.
Each gets the finished homepage, the facts its page needs and the same short request. You aren't
asked anything, and there are no versions to choose from. If you want to decide the pages yourself,
name them in the words after the command.

**One check, one round of repairs.** Claude checks all pages together, for what is broken or untrue:
links, errors, text too pale to read, a page that runs over the edge of a phone, slow loading.
One reader who has seen nothing of the work compares every page with what is true of your product,
and marks spelling mistakes and what a stranger wouldn't understand. A fresh helper for each
page mends what is marked on it. A part that is still broken is taken out. No reviewer judges the
design of any page, so if a page looks weaker to you than the homepage, say so.

The pictures may show made-up examples, such as the website of a business that doesn't exist. No
quote is made up, and nobody is said to be a customer who isn't. The site doesn't say that they are
made up. Claude tells you about them when you choose the homepage, and the report lists them, so you
can replace them with real ones. Where something in your app is understood sooner by seeing it
happen, the homepage may also show a silent recording of a few seconds of your app. Generated pictures
need an image key, your own key to a paid picture service. If you have none, Claude tells you at the
start which file to paste it into (see "The first time: setup"). Without it, the pages come without
generated pictures.

**How long it takes.** These are rough lengths, not promises:

| When | How long | Are you needed? |
|---|---|---|
| The questions | the first minutes | yes |
| Three homepages are planned, drawn and built | about twenty-five minutes | no |
| You pick one of the three | a few minutes | yes |
| The other pages are built, checked and mended | about another hour, sometimes longer | no |
| Small faults are mended on every page, once you have the site | about ten minutes | no |

You can do other things meanwhile, but leave Claude Code open. On a Mac, Claude keeps the computer
from going to sleep by itself until all of this is done. Keep the lid open, since closing it still
puts the computer to sleep, and the work stands still meanwhile.

**At the end** you get one preview link to the whole site. The report says which folder the site is
in and how to put it online, which Claude never does itself. It lists what only you can give, such
as a real customer's quote. The whole site is merged into your branch when the report comes, and you
can use it from then on.

**One last look follows, without you.** Once you have the site, Claude goes over every page at the
same time and mends small faults: a gap that is too wide, an edge that is slightly off, a label that
is too small, text that covers a picture. The words, the pictures and the layout stay. The preview
may reload by itself meanwhile. Then the fixes are merged too, and one message tells you what is
better. If you ask for a change in the meantime, it is made right after, so your word is the last
one. If you close Claude Code before that, you still have the whole site, only without these fixes.

**If the work is cut short**, or you say "leave the rest for now", nothing finished is lost.
Claude saves each step and your answers as it goes. Type the same command again, and choose:

- **Continue** goes on from the last finished step, with what you picked.
- **Start fresh** throws away the unfinished work and its branch, and begins again.
- **Make another site** keeps the unfinished one for later and starts a new site beside it. The next
  time you type the command, it offers the unfinished one again.

If the unfinished site is still being worked on in another window, you are asked nothing: the new
site starts beside it.

### Changing a site you have

Ask Claude in plain words, in any Claude Code session: "the yearly price is now $130", "add a page
about security", "the price card's text is too small". There is no command for it. Each site's
folder holds a short notes file, `CLAUDE.md`, which Claude reads by itself before it changes
anything there. It says how to run the site, what each page is for, what is true of the product,
which examples are made up, and to keep the look the site has. Add your own rules to it if you like.

Nothing keeps a site in step with your product by itself. When a price or a feature changes, tell
Claude which site to correct: it changes the pages and the notes together. If you want a different
design altogether, type `/design-harness:create-site` again and compare the two.

## Making a new app

`/design-harness:create-app` makes the main screens of an app that doesn't exist yet. Say in a
sentence or two what it is for and who uses it: `/design-harness:create-app an app where
freelance translators write and send invoices`. If your project already says so, for example in
its README, you can type nothing after the command.

```mermaid
flowchart TD
  say(["You say what<br>the app is for"]) --> plan["Plans three to five screens<br>that a user's main job runs through"]
  plan --> look["Works out a look<br>that suits the product"]
  look --> main["Builds the main screen,<br>judges it and mends it"]
  main --> rest["Builds the other screens<br>and checks them all"]
  rest --> try(["You try the app<br>and ask for changes"])
  classDef you fill:#f48fb1,stroke:#ad1457,stroke-width:2px,color:#111
  class say,try you
```

**What you get** is an app you can click through, on a computer and on a phone. It holds made-up
records, such as invented clients and invoices, and every button does what it says to them. A
change lasts until you load the page again. The report comes when the app is finished and in your
branch. It starts with one link, the preview, where you can try it on your computer.

**What it doesn't make** is everything behind the screens: the place where data is stored, user
accounts, a sign-in, or anything that really sends or charges. The report names the one file
where those are connected later. Building them is ordinary work with Claude.

**The look is picked for you.** Claude writes down three, takes the one that suits your product and
its users best, and tells you about the other two. Each screen opens with one line that says what
matters most right now, and everything else stays plain, so that you see at once where to look.
Where it helps, one thing in the app is made from what your product works with. An invoicing app for
translators could show a row of short strokes, one for every hundred words counted. If you have a
site made with this plugin, the app shares its colours and typefaces.

**You are asked almost nothing.** At the start there is at most one question, what the app is for,
and only if neither your words nor your project say it. At the end, when you say the work is done,
Claude asks which lessons to keep. Correct anything afterwards in the same chat. If you don't like
the look, say what bothers you, and Claude gives the same screens another one.

The app is built with the framework your project uses. (A framework is the set of ready-made
parts an app is programmed with.) If your project has none, it is built with React and Vite, a
widely used pair. An empty project must be a git repository with one commit. Claude works alone
for about an hour, sometimes longer. The work is saved as it goes and your Mac is kept awake, like
a site's.

## A new look for an app you have

If you don't like how your whole app looks, `/design-harness:create-app` gives it another design.
You can say what you want, such as `/design-harness:create-app a calmer, more modern look`. If you
type nothing, or your words leave it open, Claude asks whether to give your app a new look or to
stop. If your words name a problem with one screen, it points you to `/design-harness:improve-app`
and stops. The first time, it also asks setup's questions, and it asks for a sign-in if your app has
one.

```mermaid
flowchart TD
  ask(["You ask for<br>a new look"]) --> read["Goes through every screen<br>and photographs the app"]
  read --> first["Designs one look and builds it<br>on two or three main screens"]
  first --> you(["You try those screens:<br>use it, make another one,<br>or stop"])
  you -- "use it" --> rest["Changes every other screen<br>and checks nothing was lost"]
  rest --> try(["You try the whole app<br>and ask for changes"])
  classDef you fill:#f48fb1,stroke:#ad1457,stroke-width:2px,color:#111
  class ask,you,try you
```

**What changes** is how the app looks and how each screen is arranged: colours, typefaces, spacing,
the shape of buttons and tables, what comes first and what is quieter. Something you rarely need may
move behind a button on the same screen.

**What stays** is everything the app does. Every screen, button and field stays, and so does what is
saved and who may see what. The words stay too, except for one new line at the top of a main screen
that says what matters now, and a few short labels. A button may go only where what it opened is now
always in view. Your logo stays, and so does your website.

**You decide on real screens.** Claude picks two or three screens, starting with the one your users
work in most, builds the look there, on a separate branch, and gives you a link to use them. You see
pictures of today's screens beside the new ones. Then you choose:

- **Use it for the whole app.** Claude changes the other screens the same way.
- **Make another one.** Claude designs a different look, as often as you like.
- **Stop.** Your app stays as it was.

You can also ask for a change to the look you see, such as "the green is too strong".

**How Claude checks that nothing was lost.** It lists the buttons, links and fields of every screen
before and after, and puts back what is missing. It goes the way your users go through their main
tasks again, runs your project's own tests, and has a second Claude read the changed code for
anything that now works differently. The report names the screens it could not open, for example
those only an administrator can see.

**What it doesn't fix** is a confusing process or a fault in how the app works. The report lists
what it found of that kind, and `/design-harness:improve-app` fixes it, one screen at a time. Do
that after the new look, because the new look changes the same screens again.

**How long it takes.** Claude works alone for about an hour, sometimes longer, before you decide.
How long the rest takes depends on how many screens you have. Avoid changing the same screens
yourself meanwhile. The work is saved as it goes: if it is cut short, type the command again and
Claude goes on. Your branch gets the new look only once the whole app is done. From then on,
Claude's ordinary work on the app follows it.

## Making a new README

`/design-harness:create-readme` writes the README at your repository's root. In a repository
with several projects, that is the README of the whole repository.

It first sets the README up. It works out from your code who opens it first and what they must be
able to do after reading it, and tells you, so you can correct it. Then it writes the README and
draws its pictures on a branch, checks them, merges the branch into yours and reports. The preview
link shows the README as GitHub will show it. If it draws two opening pictures, it takes the one a
test reader understood better, and names the other in the report.

For a new README it asks you something only if it needs a picture of your app: which account's
screens it may show, and to sign in. A README is usually public, so that is your call.

A README that holds only a title and a line or two, like the one GitHub adds to a new
repository, counts as none. It is replaced without a question, once it is committed to git. The
work is saved as it goes, like a site's.

## Starting over with a README

When you type `/design-harness:create-readme` and have a README, you are asked one question,
whatever words you typed. It has two answers:

- **Stop.** Nothing is changed. Claude gives you the improve command that works on what you have.
- **Discard it and write a new one.** The old one is deleted, and the new one is made as if there
  had never been another.

The question lists exactly what would go and what would stay, before you answer. The README goes,
with the pictures only it shows and the notes Claude keeps about it. Pictures and notes that
something else uses stay.

**When it happens.** The old README stays in your branch, untouched, until the new one is finished
and merged. If you stop halfway, you still have the old one.

**How to get it back.** Git keeps everything that was deleted. Ask Claude to undo the merge that
brought the new one.

**When it is refused.** If something that would be deleted is not committed to git, git could not
bring it back. Claude says so in one line and changes nothing: commit it and type the command again.

A README of a title and a line or two counts as none, and is not asked about.

## The first time: setup

Setup is no command of its own. It runs by itself the first time you ask for something on your app
or your README, and only for that one. Setup writes a few text files that describe your product,
commits them to the branch you are on (or, when an old README is discarded, to the new one's branch)
and goes on with your request. It asks only what your project can't tell it.

1. **Your computer.** Setup checks it, installs what it can and says exactly what is left for you,
   which is mostly signing in. You need Node 24 or later, git, `playwright-cli` (the browser Claude
   takes photographs with) and the `claude` command-line tool, signed in. README runs also need
   GitHub's tool, `gh`, signed in. A new site can show your app at work in a short recording only
   where `ffmpeg`, a free video tool, is on your computer.
2. **The image key**, if it is about your README. A key lets Claude use a paid picture service on
   your account: with an OpenAI key it draws pictures. You paste it into one file on your computer,
   `~/.config/design-harness/keys.env`. Claude never reads that file and never asks for a key in the
   chat. Without a key, pictures are drawn in code, as an app's always are.
3. **Your product.** You are asked what only you can know, all at once. The rest Claude finds in
   your files or drafts.
4. **The files are written and committed**, and Claude shows you one numbered list of what it
   understood, with what it guessed and what only you can give. If a line is wrong, type its number
   and the right answer. Claude goes on meanwhile and works your answer in. You confirm nothing.

A new site has no setup of this kind. Claude checks your computer and the image key, asks its few
questions, and writes what a later session must know into the site's own folder (see "Making a new
site").

What you are asked depends on what is set up:

- **An app**: who uses it and what it is for are read from the code. You are asked which account
  Claude may sign in with, if it has a sign-in.
- **A new app**: what it is for and who uses it, only if nothing says so.
- **A README**: nothing, in most projects. Who opens it first and what they must be able to do
  afterwards are read from your files, and you are asked only where there is nothing to read. Its
  pictures borrow your site's colour, else your logo's, else GitHub's blue.

You can leave any question open. **Claude never makes up a fact**, such as a price, a customer or a
guarantee: it writes that there is none yet. It does draft judgements, such as who your users are
and what bothers them today, and marks each "drafted by Claude". Correct these as soon as you can,
since later work is built on them.

## What it keeps in your project

What Claude knows about your app and your README lives in a few files in your repository, nearly all
plain text. You can read and edit them, but for the two marked as the plugin's own.

| File | What it holds | Who changes it |
|---|---|---|
| `PRODUCT.md` | Who the app or the README is for, what may be claimed, the tone of voice, and your own rules | You, and Learn on your yes |
| `DESIGN.md` | The look as built: colours, type, parts | Runs that change what it describes |
| `calibration/` | Pictures of what you turned down in your app | Runs, after your corrections, and Learn |
| `copy-examples/` | Real labels written in your language by others, so new text doesn't sound translated | The first run that needs them |
| `design-harness.json` | Where your app and your README are and how to start the app. **The plugin's own:** if something is wrong in it, tell Claude | The plugin |
| A section in `CLAUDE.md` | What an everyday Claude session must know about your design. **The plugin's own**, between two marker lines. The rest of that file is yours | The plugin |

The files sit in the folder of your app. The README's own `PRODUCT.md`, `DESIGN.md` and pictures sit
in `docs/readme/`, and `design-harness.json` at your repository's root. A site has none of these.
Everything about it is in its own folder, and its one notes file is the `CLAUDE.md` there.

One part of `PRODUCT.md` is worth your time: **"Design-run instructions"** are your own rules for
every run, such as which test account to use. A rule can be for the whole run or for one step of
it.

**Everyday work.** Most work on your app needs none of the six commands. You ask Claude as usual for
a feature, a fix or a component. The section in `CLAUDE.md` tells Claude to read your notes first
and to keep to the look. It also tells Claude which requests belong to an improve command: how
something should look, read or work.

## How it learns

When you say the work of an improve run, a new app or a new README is done, Claude lists what you
corrected or turned down in the session, each with the place where it would write it. You answer
once: write them all, leave them all, or the numbers of those to leave. Only what you approve is
written, in your words.

| What you said | Where it goes |
|---|---|
| A way to judge: "every claim needs a number" | `PRODUCT.md` |
| A colour, a size: "the background is pure white" | `DESIGN.md` |
| A rule for how runs go: "sign in as the demo account" | `PRODUCT.md`, "Design-run instructions" |
| A reaction to a picture or a screen of your app: "too loud" | `calibration/`, as the picture itself |

A site has no lessons: what you correct is changed on that site alone, and the next site you make
starts afresh. If you go on changing the design after the report and end the session without saying
that the work is done, type `/design-harness:lessons` first. It does the same for the whole session.

## How it works underneath

### Who does the work

In every command but `/design-harness:create-site`, the chat you type in does none of the work
itself. It hands each job to a **helper**, another Claude in the background, and only passes on its
questions, pictures and report. The helper in turn starts reviewers, writers and builders of its
own. Each of them sees only what it is given, which keeps the reviewers honest.

You notice this only in that your answers are quick and cheap, because the long instructions are
not in your chat. Where helpers can't start helpers of their own, as in some cloud sessions, the
chat does the work itself.

A new site is simpler. The chat leads the work itself. It starts one helper that plans the
homepages, one for each page (three for the homepages you pick from), one reader at the end, and a
fresh one for each page that needs mending.

### What an app run looks at beyond pictures

- **Can people find it?** A Claude that has never seen your app is given an everyday task, such
  as "you have forty clients to add", and says what it would press, screen by screen. It is
  better at this than most people. So if a customer tells you they got lost, believe the
  customer and put it in your request.
- **Can they finish it?** If your rules name two throwaway test accounts, it also does the task
  to the end and saves. A finished task costs about $17 in model use, and finding the place
  about $2. Without such accounts, nothing is saved.
- **Forms and pop-ups.** It checks when an error appears and goes, and whether someone using
  only the keyboard keeps their place.
- **Motion** is added only where it explains a change, such as where a saved row went.
- **The emails your app sends** are read from your code: do they say what happened, and do their
  links work? None is sent to a real person.

## Reference

### Every question, in one table

Each question offers ready-made answers and "Other", where you can type your own. When the
answers are pictures, Claude opens one picture with all of them side by side. In a cloud session
it attaches the picture to its message instead.

| When | What you are asked | Which commands |
|---|---|---|
| At the start | Which app or area, if your words don't say | `create-app`, `improve-app` |
| At the start | Stop, or discard the one you have | `create-readme` |
| At the start | A new look for the app you have, or stop, if your words don't say | `create-app` |
| At the start | Continue unfinished work, start fresh, or something else | the create commands |
| At the start | A few questions about your product, whatever other sites there are | `create-site` |
| At the start | Setup's questions, the first time | all, except `create-site`, `lessons` and a new app's `create-app` |
| At the start | What the app is for, if nothing says so | `create-app`, for a new app |
| When the three homepages are built | Which one your site gets | `create-site` |
| Before building | Which account's screens may be shown, if it needs a picture of your app | `create-readme` |
| On the first screens | Whether the whole app gets the new look | `create-app`, for an app you have |
| When your app is photographed | The sign-in | all, except `lessons` and a new app's `create-app`. `create-site` asks at the start |
| After the diagnosis | A fix that a rule of yours forbids | the improve commands |
| When you say you are done | Which lessons to keep | all but `create-site` |

### Safety

- **Nothing is pushed.** Your live site and your repository on GitHub change only when you push or
  publish.
- **Your browser is never used.** Photographs come from a separate browser, without your
  sign-ins.
- **Passwords and keys are never written down.** A saved sign-in holds only browser cookies,
  outside git.
- **Live data is safe.** Nothing that can't be undone is pressed. Tasks are finished and saved only
  on a throwaway test account you name, or, to record your app for a new site, in a demo account you
  name.
- **Your README's text is sent to GitHub's own drawing service**, to see it as GitHub shows it.
  Nothing is added to your repository there.
- **Paid pictures are limited.** Each generated picture is logged, and a new site has a limit: for
  each of the three homepages one drawing and ten pictures, and four pictures for every other page.
- **Working files stay on your computer**, in a `.design-harness/` folder that git ignores.

### For those who work on the plugin

The stages above are the numbered steps of `docs/engine/steps.md`: steps 0 and 1 are Understand,
2 to 2d Look, 3 Diagnose, 4 Propose, 5 Build, 6 Check, 7 Hand over and 8 Learn. What an improve
run adds is in `docs/engine/improve.md`, a new app and a new README in `docs/engine/create.md`, and
a new site, which takes none of these steps, in `docs/site/create.md`.
`docs/site/`, `docs/ui/` and `docs/readme/` hold what is particular to sites, apps and READMEs.
Behind the commands is one tool, `design-harness`, which only Claude calls. `docs/settings.md`
lists what a project's own files may rely on.
