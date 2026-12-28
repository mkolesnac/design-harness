# How design-harness works

## What it does for you

design-harness is a plugin for Claude Code that looks after three things in your project, the
way a careful design studio would:

- your **site**: the marketing website that sells your product;
- your **app**: the screens your users work in;
- your **README**: the page GitHub shows on your repository.

It can **make** a site, an app's screens or a README from nothing. And it can **improve** a site,
an app or a README you already have. You say in your own words what you want, for example "the
invoice list is heavy" or "the pricing page doesn't convince". Claude photographs the page, has
it reviewed, makes the change on a separate branch of your repository (a branch is git's word for
a copy of the project that can change without touching yours), checks the result against the
photographs from before, brings it into the branch you work on, and gives you a link to try it.
If you don't like the result, you ask for a change or take it back.

## The seven commands

You type them in Claude Code, in your project. There are no others.

| Command | What it does |
|---|---|
| `/design-harness:create-site` | Makes a new site, all its pages, from nothing |
| `/design-harness:create-app` | Makes the main screens of a new app, from nothing. Gives an app you have a new look |
| `/design-harness:create-readme` | Writes a new README, from nothing |
| `/design-harness:improve-site` | Makes the site you have better, and brings it up to date with your product |
| `/design-harness:improve-app` | Makes the screens of your app better |
| `/design-harness:improve-readme` | Makes the README you have better, and corrects what is no longer true |
| `/design-harness:lessons` | Keeps what your corrections taught Claude, for the next time |

After a command you can type anything you want to say, in plain words. You can also type
nothing. There are no options to learn.

### Create or improve?

```mermaid
flowchart LR
  q{"Do you have one<br>already?"}
  q -- "no" --> c(["Type create-site,<br>create-app or<br>create-readme"])
  q -- "yes, and I want<br>to keep it" --> i(["Type improve-site,<br>improve-app or<br>improve-readme"])
  q -- "yes, but I want<br>to start over, or<br>a new look" --> d(["Type create-site,<br>create-app or<br>create-readme: you decide<br>before anything<br>is replaced"])
  classDef you fill:#f48fb1,stroke:#ad1457,stroke-width:2px,color:#111
  class c,i,d you
```

- **Improve keeps what you chose.** The look of your site, what each page argues and the order
  of its sections all stay. It fixes what is wrong, fills in what is missing and takes out what
  is no longer true. It makes one version of each change and never asks you to pick between
  designs.
- **Create starts from nothing**, except for an app you already have (below). It writes new text and
  draws a new look. For a site you pick from three homepages, each in its own look; for an app
  Claude picks the look. It takes nothing over from an older site or README.

**An app you already have is the exception.** It is never discarded, because its screens hold work
that Claude could not make again. If you type `/design-harness:create-app` in a project with an app,
Claude gives that app a new look and keeps its screens and everything they do (see "A new look for an
app you have").

You choose from three homepages only when you make a new site. If you have a site and want a
different look, `/design-harness:create-site` makes a new site in place of the old one, and the
old one is discarded with all its text. There is no command that keeps a site's text and
changes only its look. If you ask `/design-harness:improve-site` for a new look, it says so in
one line and changes nothing.

If you ask `/design-harness:improve-app` for a new look, it names `/design-harness:create-app` and
keeps the look you have.

### Before you type a command

- **Nothing needs setting up first.** The first time a command is about your site, your app or
  your README, Claude sets that one up before it starts (see "The first time: setup").
- **Commit your own changes.** (A commit is git's word for a saved step in your project's history.)
  An improve run works on a copy of your project made from your last commit. If the page you ask
  about, or a file it uses, has changes you have not committed to git, Claude names the files and
  stops, so you can commit them and type the command again. A new look for an app does the same with
  any file of the app. Uncommitted changes elsewhere don't stop it, but it doesn't see them.
- **You don't have to sit through it.** A question waits until you answer it.

## Improving what you have

### Your site

Typed alone, `/design-harness:improve-site` does two things in one go. First it brings the site
back in step with your product, which this guide calls the **catch-up** (see "The catch-up",
below). Then it reviews the whole site and fixes what it finds.

With words after it, it does only what the words ask:

| You type after `/design-harness:improve-site` | What happens |
|---|---|
| nothing | The catch-up, then a review of the whole site |
| `review the whole site` | The review, without the catch-up |
| `the yearly price is now $130` | The catch-up alone: your news is put right everywhere, together with anything else that changed in your app's code. No review |
| `pricing`, or `the pricing page doesn't convince` | That page is reviewed, and every problem found on it is fixed |
| `the price card's text is too small` | Only that is changed. Claude finds the page and says which one it chose. Anything else it notices goes into the report |
| `let people try the two prices` | Claude makes something on the page that visitors can click and try |
| `add a pricing page` | The page is written, designed in your site's look, built and linked from the menu, without a question. If there is too little to say on it, such as a price list with no price, it is not built, and the report says what it needs from you |
| `take down the old beta page` | The page goes, and its visitors are sent to the nearest page |
| the path of a file with what customers said | The customers' words are counted and summarised (see "Give it your customers' words") |

You can put several of these in one request. A review of the whole site looks at one page of
each kind, such as the homepage, the price page and one article. A fix to something all pages
share reaches every page. The report names the pages that were not looked at one by one.

**What improve-site leaves alone.** It never changes what a page argues, its sections as a whole
or the look. If it finds a problem there, or thinks two pages should become one, it tells you in
the report and changes nothing. It redraws at most three weak sections in one run, besides those
you name, and the report names any others with the words to type for each. Where a redrawn
section or picture still fails its checks after one more try, today's stays, and the report
shows the one that failed.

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
ordinary work, then improve it. For an app with no screens at all, see "Making a new app". For an app
whose look you want to replace, see "A new look for an app you have".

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

- **Which one**, if you have several sites or several apps and your words don't say, or which
  area of an app with a second one.
- **Setup's questions**, the first time only.
- **Your sign-in**, when it must photograph your app: a test account's email and password, or
  "I'll sign in myself" in a browser window it opens. A password is never written down.
- **A fix that a rule of yours forbids.** You choose a smaller fix, allow it this once, or leave
  the problem. There are at most three such questions.
- **In a catch-up**, whether to take down a page whose subject is gone, or a customer's quote
  that is no longer true.
- **Whether it reads your file right**, if you gave it a file of what customers said.
- **Which lessons to keep**, once you say the work is done.

Everything else Claude decides, tells you, and carries on. If you disagree, say so in the chat.
You never pick between versions in an improve run.

### What happens, stage by stage

Every improve run that changes a design goes through seven stages, then a last one, Learn. The
pink, rounded boxes are where you come in.

```mermaid
flowchart TD
  you1(["You say what you want"]) --> s1
  s1["1 · Understand<br>reads your request and your product's notes"] --> s2["2 · Look<br>photographs every state of the page"]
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
| **1 · Understand** | Reads your request and your product's notes, makes a separate copy of the project on a new branch, and starts your site or app there | How it reads each point of your request. If it read you wrong, say so |
| **2 · Look** | Photographs the page in every state (full, empty, with an error, with a menu open) at laptop and phone size, in a browser of its own | The sign-in question, if one is needed |
| **3 · Diagnose** | One reviewer judges the design and gives it a score out of 40. A second check looks for common faults. Neither has read your request, so they judge the page fresh | A question, only if a fix would break a rule of yours |
| **4 · Propose** | Combines the findings with your request | The score, what will change and why, and every new heading and label word for word. It doesn't wait for an answer |
| **5 · Build** | Makes the change and runs your project's own tests | Nothing |
| **6 · Check** | Takes the same photographs again. Fresh reviewers compare before and after. What was missed goes back to the builder, at most twice | Nothing |
| **7 · Hand over** | Brings the finished branch into yours | The report and the preview link |
| **Learn** | Lists what you corrected, and where it would write each point | One question: which to keep |

News of your product, such as a new price, skips the review and the score. The lines it changes are
corrected and checked, and you get the report. When a page is good as it is, Claude says so and
changes nothing.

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

**Merged** means that the change is already in the branch you work on. The run did that when it
was finished and checked, just before it reported, so you run no git commands. The merge is only
on your computer. Claude never pushes, so nothing reaches GitHub or your live site until you
push it yourself. If the merge can't be made, for example because you changed the same file
meanwhile, nothing of yours is touched. The report says why, and the work stays on the run's
branch.

**The preview** is your site, app or README running on your computer. It stops by itself after
about two hours, and the report says how to start it again.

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

There is no fixed length for an improve run. One line of text is quick, and a review of a whole
site or app takes far longer, because a page of each kind is photographed and reviewed, and what
is fixed is photographed again.

## The catch-up: your site in step with your product

Your product goes on changing after the site is written. A feature is added, works differently
or goes, and the site still describes the old one. The catch-up finds what changed in your app's
code since the last time and corrects the site. You don't need to remember what changed. It
starts whenever you type `/design-harness:improve-site` with nothing after it, or with a piece
of news.

| What changed in your product | What happens on the site |
|---|---|
| A feature is gone | What the site says about it is corrected or taken out |
| A feature works differently, or has a new name or price | The text that describes it is rewritten |
| A new feature makes a promise of the page more believable | It gets one line there, where the page has room |
| A new feature is a strong reason to want the product | It gets a section of its own, at most two in one catch-up |
| Any other new feature | It is written into the product facts only (the file that says what your product does; see "What it keeps in your project") |
| A picture shows the app as it was | It is corrected or redrawn |
| A page is about nothing but a feature that is gone | You are asked whether to take the page down |
| A customer's quote is no longer true | You are asked whether to take it off the page. It is never reworded |

It leaves your text alone when it isn't sure. Before it calls anything gone or new, a second,
separate Claude checks the code without being told what is suspected. What stays unclear goes
into the report. Articles, legal pages and other dated texts are never rewritten: the report
names what a change made untrue there. A feature that is in your code and not released yet is
written like any other, and the report tells you to publish it before the site.

If your app's code is in another repository, Claude can't see its changes. Then tell it the news
in words. A price you set at your payment provider is news of that kind too.

Run it after a release that matters. Nothing starts it for you. It covers the site alone: for
the README, type `/design-harness:improve-readme` as well, with the same news after it if you
had any.

## Making a new site

`/design-harness:create-site` makes a whole site in one go: it decides which pages the site has,
writes them, designs them and builds them, all on one branch. You can add words that describe
your product, which saves you some questions. If you have a site already, it first asks whether
to discard it (see "Starting over").

```mermaid
flowchart TD
  setup(["Setup<br>you say where to read<br>about your product"]) --> prep["Builds three homepages,<br>each designed on its own"]
  prep --> pick(["You pick one<br>of the three"])
  pick --> home["Checks its words<br>and mends what is broken"]
  home --> pages["Builds every other page,<br>one after another, asking nothing"]
  pages --> review(["You look at the whole site<br>and ask for changes"])
  pages --> last["Meanwhile, mends small<br>faults on every page"]
  classDef you fill:#f48fb1,stroke:#ad1457,stroke-width:2px,color:#111
  class setup,pick,review you
```

**The big choice comes once.** Claude builds three whole homepages for your product, and you pick
one. You get a link to each, to scroll and try in your browser, and one picture with all three side
by side. Each has its own text and its own look, so you pick a page and its look together.

The three are designed freely. Claude first writes a short description of your product: what a
customer gets, what it costs, how to start, what it doesn't do and where to get help. Three separate
helpers (other Claudes in the background) then each get that description and the same short request:
make the homepage look professional, polished and beautiful. They get no rules about colours, layout
or pictures, because in our tests such rules made homepages worse. If you asked for something
yourself, such as a brand colour, they get your words as you wrote them. Because the three work
apart, two of them may turn out alike, and they can differ in quality. If none suits you, ask for
three new ones.

Before you see them, Claude checks only that each page loads and that nothing is missing or sticks
out at the side. **The one you pick keeps its design:** Claude rearranges and redraws nothing in it,
and no reviewer judges its look. It then checks that every line is true and easy to understand, adds
what a visitor needs and the page lacks, such as the price, and mends what is broken: text that is
too pale to read, a link that leads nowhere, a part that is cut off.

The pictures may show made-up examples, such as the website of a business that doesn't exist. No
customer or quote is made up. The report lists them, so you can replace them with real ones. Without
an image key, the homepages come without generated pictures.

Claude marks the one it recommends. You can also type under "Other": combine two, ask for a change,
or ask for three new ones. The choice is asked at most three times, and the third time what you type
is built as you say it. The look you pick is your site's look from then on, for every page and every
later improve run.

The question also names what Claude guessed about your visitors, and any feature that customers
can't get yet. If a guess is wrong, or a feature should stay off the site, type that beside your
pick.

**What Claude decides without asking.** It decides which pages the site has, each other page's text
and layout, and every picture. The homepage you picked becomes your site's, and the other two are
deleted. Each other page is planned with more rules than the homepage, so that it matches the look
you picked. It is built once, straight in that look, then checked and mended, without versions to
choose from. A fault found on one page is also mended on the finished pages that have the same
fault. The report says what it chose for each page and what else it thought of, so you can ask for
that instead. If you want to decide the pages yourself, name them in the words after the command.

**How long it takes.** These are rough lengths, not promises:

| When | How long | Are you needed? |
|---|---|---|
| Setup's questions | the first minutes | yes |
| Setup's notes are written, then three homepages are built | up to an hour, sometimes longer | no |
| You pick one of the three | a few minutes | yes |
| The homepage you picked is checked and mended | up to an hour, sometimes longer | no |
| Each other page | about an hour, sometimes longer, one page after another | no |
| Small faults are mended on every page, once you have the site | about ten minutes | no |

On a Mac, Claude keeps the computer from going to sleep by itself until all of this is done. Keep
the lid open, since closing it still puts the computer to sleep, and the work stands still
meanwhile.

If your app has a sign-in, setup asks whether Claude may photograph it for the site. You can name a
demo account, sign in yourself, or have Claude make example pictures. If you sign in yourself, a
window opens once setup is done, before the long wait starts.

**No list of flaws to correct.** What Claude's checks find on a page is fixed before the site is
handed to you. Each page is checked once, when it is built. One test reader (a Claude that knows
nothing of your product) reads its words, and a second Claude compares them with what is true of
your product. Claude measures the rest: links, contrast, loading, and how the page holds on a phone
and on a wide screen. After that only a part that failed is changed.

Every page but the homepage gets two checks more, since you haven't chosen its design yourself. One
reviewer judges the design. Two more test readers go through the page and say what the product does,
where they got lost and which pictures told them nothing. If one fix doesn't solve a fault there,
that part gets a simpler version, such as a still picture in place of an animation, or is taken out.
If such a page still looks less finished than the well-made sites it is measured by, the report says
so.

**At the end** you get one preview link to the whole site. The report says what to publish
before the site goes live, and lists what only you can give, such as a real customer's quote.
The whole site is merged into your branch when the report comes, and you can use it from then on.

**One last look follows, without you.** Once you have the site, Claude goes over every page at the
same time and mends small faults: a gap that is too wide, an edge that is slightly off, a label that
is too small, text that covers a picture. The words, the pictures and the layout stay. It takes about
ten minutes. The preview may reload by itself meanwhile. Then the fixes are merged too, and one
message tells you what is better. If you ask for a change in the meantime, it is made right after,
so your word is the last one. If you close Claude Code before that, you still have the whole site,
only without these fixes. A page that an improve run adds to your site gets the same look before
that run's report.

**If the work is cut short**, or you say "leave the rest for now", nothing finished is lost.
Claude saves each step and your answers as it goes. Type the same command again, and choose:

- **Continue** goes on from the last finished step, with what you picked.
- **Start fresh** throws away the unfinished work and its branch, and begins again.
- **Something else** keeps the unfinished work for later and starts another creation.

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

**You are asked almost nothing.** The one question is what the app is for, and only if neither
your words nor your project say it. When you say the work is done, Claude also asks which lessons
to keep. Correct anything afterwards in the same chat. If you don't like the look, say what
bothers you, and Claude gives the same screens another one.

The app is built with the framework your project uses. (A framework is the set of ready-made
parts an app is programmed with.) If your project has none, it is built with React and Vite, a
widely used pair. An empty project must be a git repository with one commit. Claude works alone
for about an hour, sometimes longer. The work is saved as it goes and your Mac is kept awake, like
a site's.

## A new look for an app you have

If you don't like how your whole app looks, `/design-harness:create-app` gives it another design.
You can say what you want, such as `/design-harness:create-app a calmer, more modern look`. If you
type nothing, or your words leave it open, Claude asks whether to give your app a new look or to
stop. If they name a problem with one screen, it points you to `/design-harness:improve-app` and
stops. The first time, it also asks setup's questions, and it asks for a sign-in if your app has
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
draws its pictures on a branch, checks them, merges the branch into yours and reports. The preview link shows the README as
GitHub will show it. If it draws two opening pictures, it takes the one a test reader understood
better, and names the other in the report.

It asks you something only if the README needs a picture of your app: which account's screens it may
show, and to sign in. A README is usually public, so that is your call.

A README that holds only a title and a line or two, like the one GitHub adds to a new
repository, counts as none. It is replaced without a question, once it is committed to git. The
work is saved as it goes, like a site's.

## Starting over: what happens to the old one

When you type `/design-harness:create-site` and have a site, or `/design-harness:create-readme`
and have a README, you are asked one question, whatever words you typed. It has two answers:

- **Stop.** Nothing is changed. Claude gives you the improve command that works on what you
  have.
- **Discard it and make a new one.** The old one is deleted, and the new one is made as if there
  had never been another.

The question lists exactly what would go and what would stay, before you answer:

| | A site | A README |
|---|---|---|
| **Goes** | Every page, **your legal pages (terms, privacy) included**, with all texts and pictures, and the notes Claude keeps about the site: its look, its visitors, its customers' words and the pictures of earlier versions | The README, the pictures only it shows, and its notes |
| **Stays** | The files that say how the site is published and on which address, and notes that describe your app or that it uses too, such as the list of product facts | Pictures and notes something else uses |

The new site uses nothing of the old one. No text, price, picture or layout is carried over.
Setup asks about your product again. The old addresses stop working, unless a new page has the
same address. If you sell something, you need your terms and privacy pages again: ask Claude to
bring those two back from the old site, or write new ones, before you publish.

**When it happens.** The old one stays in your branch, untouched, until the new one is finished
and merged. Your live site changes only when you publish. If you stop halfway, you still have
the old one.

**How to get it back.** Git keeps everything that was deleted.

- To have the whole old site or README back, ask Claude to undo the merge that brought the new
  one.
- To have one page back, such as your terms, ask Claude to fetch it from the commit before the
  discard. The report names that commit, in the command that brings the old one back.

**When it is refused.** Claude says so in one line and changes nothing in two cases. The first
is when something that would be deleted is not committed to git, because git could not bring it
back: commit it and type the command again. The second is when the site shares its folder with
your app or another package: Claude can't tell safely what belongs to the site, so you take the
old one out yourself.

A site that is only the placeholder page setup made counts as none, and so does a README of a
title and a line or two. Neither is asked about.

## The first time: setup

Setup is no command of its own. It runs by itself the first time you ask for something on your
site, your app or your README, and only for that one. `/design-harness:create-site` also sets up
an app that is there, so the new site can show its screens. Setup writes a few text files that
describe your product, commits them to the branch you are on (or, when an old site or README is
discarded, to the new one's branch) and goes on with your request. It asks only what your
project can't tell it.

1. **Your computer.** Setup checks it, installs what it can and says exactly what is left for you,
   which is mostly signing in. You need Node 24 or later, git, `playwright-cli` (the browser Claude
   takes photographs with) and the `claude` command-line tool, signed in. README runs also need
   GitHub's tool, `gh`, signed in.
2. **Image keys**, asked for once in a project. A key lets Claude use a paid picture service on your
   account. With an OpenAI key Claude draws pictures for the pages, and with a fal.ai key it makes
   paintings, photographs and short clips. You paste them into one file on your computer,
   `~/.config/design-harness/keys.env`. Claude never reads that file and never asks for a key in the
   chat. Without keys, pictures are drawn in code.
3. **Your product.** You are asked what only you can know, all at once. A second question comes only
   if the site can't be written without it. The rest Claude finds in your files or drafts.
4. **The files are written and committed**, and Claude shows you one numbered list of what it
   understood, with what it guessed and what only you can give. If a line is wrong, type its number
   and the right answer. Claude goes on meanwhile and works your answer in. You confirm nothing.

What you are asked depends on what is set up:

- **A site that exists** is read first: its language, product, price and contact details.
  You are asked only whether the people quoted on it agreed to that, if it quotes any.
- **A new site**: where Claude can read about your product (a folder, a file or a link), if your
  project doesn't say. If your app has a sign-in, you are also asked whether its screens may be
  photographed. If what you gave doesn't say it, you are
  asked once more for the product's name, what it is and what a visitor can do today (start using
  it, ask for early access, join a waitlist or book a demo).
- **Customers' quotes**: Claude doesn't ask for any. If it finds none, the site is built without
  them and the list says so. Send some whenever you like, from people who agreed to be on the site.
- **What the site may show**: if Claude finds real things your product made, such as a
  finished document, it asks whether the site's pictures may show them. If it finds them only after
  you have answered its questions, it leaves them out and the list says so: one word from you puts
  them in. You never have to provide
  any. Where there are none, or too few, Claude makes pictures of invented examples to stand in
  their place, such as an image of a finished screen. The report lists each example and recommends putting real ones in before
  the site goes live. That is your decision.
- **An app**: who uses it and what it is for are read from the code. You are asked which
  account Claude may sign in with, if it has a sign-in.
- **A new app**: what it is for and who uses it, only if nothing says so. The image keys are not
  asked for, since its pictures are drawn in code.
- **A README**: nothing, in most projects. Who opens it first and what they must be able to do
  afterwards are read from your files, and you are asked only where there is nothing to read. Its
  pictures borrow your site's colour, else your logo's, else GitHub's blue.

You can leave any question open. **Claude never makes up a fact**, such as a price, a customer
or a guarantee: it writes that there is none yet. It does draft judgements, such as who your
visitors are, what bothers them today and what your product gives them, and marks each "drafted
by Claude". Correct these as soon as you can, in your next message, since the pages are built on
them.

For a site, Claude also judges how unusual its pages after the homepage may be laid out, from what
your visitors need to see to trust you. Most software gets pages they find familiar. A product that
sells design, for example, may get more unusual ones. Claude judges in the same way how much film,
movement, strong colour and other rich design your visitors would welcome, and what would put them
off. The list you are shown says what it decided, and why, so you can change it.

Claude then takes two well-made sites that suit your product from a fixed list the plugin carries.
The same list names them, and you can name others instead. They set how finished your pages must be,
apart from the homepage, which you pick yourself. They are never copied, and a page fails even if it
holds up beside them where it looks unfinished or ready-made, is dressed up as an object, is hard to
use or says nothing about your product.

## What it keeps in your project

What Claude knows about your product lives in plain text files in your repository. You can read
and edit all of them, but for the two marked as the plugin's own.

| File | What it holds | Who changes it |
|---|---|---|
| `PRODUCT.md` | Who the product is for, what may be claimed, the tone of voice, the well-made sites or apps to match, and your own rules | You, and Learn on your yes. A catch-up takes out a quote you said to remove, and corrects what a visitor can do today when that has changed. A run replaces a well-made site it chose itself, if that site is gone or no longer well made |
| `DESIGN.md` | The look as built: colours, type, parts | Runs that change what it describes |
| `IDENTITY.md` | For a site: its pages, and what every page keeps | The build of a new site, and runs that add or remove a page |
| `product-facts.md` | For a site: what the product does, costs and never does, and what your visitors have today. It is called the **product facts** in this guide | The catch-up, and the build of a new page |
| `audience/` | For a site: short portraits of typical visitors, and the summary of what customers said, if you gave any | Setup, and a run you give a file to |
| `calibration/` | Pictures from the well-made sites yours is measured against, and of what you turned down | The build of a new site, and Learn |
| `copy-examples/` | Real headings and labels written in your language by others, so new text doesn't sound translated | The first run that needs them |
| `image-styles/` | A saved style for each kind of generated picture | Runs that make pictures |
| `design-harness.json` | Where your site and app are and how to start them. **The plugin's own:** if something is wrong in it, tell Claude | The plugin |
| A section in `CLAUDE.md` | What an everyday Claude session must know about your design. **The plugin's own**, between two marker lines. The rest of that file is yours | The plugin |

The files sit in the folder of your site or app. The README's own `PRODUCT.md`, `DESIGN.md` and
pictures sit in `docs/readme/`, and `design-harness.json` at your repository's root.

Two parts of `PRODUCT.md` are worth your time. **"The craft bar"** is the list of well-made
sites yours is measured against. **"Design-run instructions"** are your own rules for
every run, such as which test account to use. A rule can be for the whole run or for one step of
it.

**Everyday work.** Most work on your site or app needs none of the seven commands. You ask Claude
as usual for a feature, a fix or a component. The section in `CLAUDE.md` tells Claude to read
your notes first and to keep to the look. It also tells Claude which requests belong to an
improve command: how something should look, read or work, and on a site any new page or new text
you have not dictated word for word.

## How it learns

When you say the work is done, Claude lists what you corrected or turned down in the session,
each with the place where it would write it. You answer once: write them all, leave them all, or
the numbers of those to leave. Only what you approve is written, in your words.

| What you said | Where it goes |
|---|---|
| A way to judge: "every claim needs a number" | `PRODUCT.md` |
| A colour, a size: "the background is pure white" | `DESIGN.md` |
| A rule for how runs go: "sign in as the demo account" | `PRODUCT.md`, "Design-run instructions" |
| A reaction to a picture or a screen of your app: "too loud" | `calibration/`, as the picture itself |
| A section or picture of your site you called cheap or unfinished | `calibration/wireframe-like/`, as the picture itself. Later runs use it as an example of what is not good enough |

Picking one of the homepages never becomes a rule about design in general. If you go on changing the
design after the report and end the session without saying that the work is done, type
`/design-harness:lessons` first. It does the same for the whole session.

## How it works underneath

### Who does the work

The chat you type in does none of the work itself. It hands each job to a **helper**, another
Claude in the background, and only passes on its questions, pictures and report. The helper in
turn starts reviewers, writers and builders of its own. Each of them sees only what it is given,
which keeps the reviewers honest. A new site's homepage and each of its other pages get a fresh
helper.

You notice this only in that your answers are quick and cheap, because the long instructions are
not in your chat. Where helpers can't start helpers of their own, as in some cloud sessions, the
chat does the work itself.

### How a new page's text is made

This is how a page made from nothing gets its text. The homepage is written freely by the helper
that designs it, so for the homepage you pick only steps 3 and 4 apply:

1. **Claude thinks of the whole page first.** It asks who comes, what they judge such a product by,
   and what they would have to see or try to want it. It writes down several ideas for the page and
   keeps the best one. Most of what your product does is left off, so the page doesn't become a list
   of features.
2. **It writes the page from top to bottom**, the words and what is seen together, so that each
   picture and its text say one thing. It does this while it builds the page.
3. **Test readers read the built page.** One reads the words alone and says what the product is and
   why they would want it, then says what the company sells from a list of what the pictures show.
   Another checks every line against your product facts. Claude mends what they mark, once.
4. **It gets one last check**, which marks sentences that sound translated or written by an AI.

A test reader is a guess at a visitor, not evidence. What your real customers said counts for more,
where you give any.

#### Give it your customers' words

Export your calls, demos, interviews or support messages as a CSV file or text, without names and
phone numbers. Then type `/design-harness:improve-site` and the path of the file. Claude shows you
how it reads the file, and after your yes counts what bothers people, why they said no and what made
them buy. The summary holds no names. Claude commits it and brings it into your branch, like any
other change. Each new file replaces the summary, so export the whole period each time. After two
months a report tells you it is too old.

### What a page can hold

Claude uses the things below only where they make the page clearer or more appealing, and a page may
stand completely still. For each place, and for the way each section shows its pictures, it first
thinks of several unusual forms beside the plain one, and takes whichever suits your product. It
writes down why, also where it leaves something still. When a new site is made, Claude decides on
them itself, and on the homepage without these steps. An improve run adds one only where it draws a
section or you ask for it.

| Element | What it is |
|---|---|
| Something to use | A section visitors can try, made from what your product does or makes, such as a report they can look through |
| A video section | A silent loop behind or beside the words. Your own footage comes first, then a stock clip or a generated one. For software it can be a short film of your real app at work. A drawing or a piece of your product can move over the film |
| A picture you are drawn into | The first screen's photograph or painting and its words made into one scene. Its near parts may move more than the far ones as the mouse moves, or the words may stand behind something in it |
| Something to pull or scroll through | Things in a row that visitors drag along, or a picture that changes as they scroll. Claude can also invent a form of its own |
| Sections that flow into each other | One section giving way to the next without a hard edge, in a form that suits your product: a soft change of light, a pattern running on, an edge that answers the scroll. |
| A drawn pattern | A slow pattern behind the first screen |
| A first screen that opens up | As you scroll, something in it grows until you stand in the next section |

Everything that plays by itself can be paused. Visitors who asked their computer for less motion
see a still. A generated film never claims to show your place or your customers.

### The last checks on a page

Before a site's page is handed over, Claude also checks:

- **Spelling**, in every word on the page. Your customers' words, and words you dictated, are
  reported and never changed.
- **Links**, on every page of the site. It mends what the run broke and lists the others.
- **Speed**, as a phone on a slow connection loads the page. This needs a `build` script in your
  project. Without one the report says that speed wasn't measured, which doesn't mean anything
  is wrong.
- **Wide windows and contrast**, and, in an improve run, how the page looks to colour-blind eyes.
  Each look says what the page does in a wide window: it can stay in the middle, spread to its edges
  or give its pictures more room. Its letters usually stay the same size. The page is looked at up
  to the full width of a 4K monitor, so that nothing drifts apart or looks zoomed in there. Text,
  links and buttons that stand on a picture or a film are checked in windows of several sizes,
  because the picture shifts behind them.
- **How the page looks elsewhere**: its description in a search result, its tab icon and the
  picture of a shared link. A page made from nothing gets all three, the picture only where your
  site says what its public address is.

A creation fixes what these find. An improve run fixes what it caused and spelling mistakes, and
reports the rest.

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
| At the start | Which site, app or area, if your words don't say | `create-site`, `create-app`, `improve-site`, `improve-app` |
| At the start | Stop, or discard the one you have | `create-site`, `create-readme` |
| At the start | A new look for the app you have, or stop, if your words don't say | `create-app` |
| At the start | Continue unfinished work, start fresh, or something else | the create commands |
| At the start | Setup's questions, the first time | all, except `lessons` and a new app's `create-app` |
| At the start | What the app is for, if nothing says so | `create-app`, for a new app |
| Before building | Which of three homepages | `create-site` |
| Before building | Which account's screens may be shown, if it needs a picture of your app | `create-readme` |
| On the first screens | Whether the whole app gets the new look | `create-app`, for an app you have |
| When your app is photographed | The sign-in | all, except `lessons` and a new app's `create-app`. `create-site` asks at the start |
| After the diagnosis | A fix that a rule of yours forbids | the improve commands |
| In a catch-up | Whether to take down a page or a quote | `improve-site` |
| Before counting | Whether a file of customers' words is read right | `improve-site` |
| When you say you are done | Which lessons to keep | all |

### Safety

- **Nothing is pushed.** Your live site and your repository on GitHub change only when you push or
  publish.
- **Your browser is never used.** Photographs come from a separate browser, without your
  sign-ins.
- **Passwords and keys are never written down.** A saved sign-in holds only browser cookies,
  outside git.
- **Live data is safe.** Nothing that can't be undone is pressed. Tasks are finished and saved
  only on a throwaway test account you name.
- **Your README's text is sent to GitHub's own drawing service**, to see it as GitHub shows it.
  Nothing is added to your repository there.
- **Paid pictures are limited.** Each generated picture is logged. A short clip costs one to two
  dollars. One is made without your word only for a video section or a first-screen picture whose
  near parts move, at most two tries for each.
- **Working files stay on your computer**, in a `.design-harness/` folder that git ignores. Pictures
  of the well-made sites are kept once for all your projects, in a cache folder of your user
  account.

### For those who work on the plugin

The stages above are the numbered steps of `docs/engine/steps.md`: steps 0 and 1 are Understand,
2 to 2d Look, 3 Diagnose, 4 Propose, 5 Build, 6 Check, 7 Hand over and 8 Learn. What an improve
run adds is in `docs/engine/improve.md`, and a creation in `docs/engine/create.md`.
`docs/site/`, `docs/ui/` and `docs/readme/` hold what is particular to sites, apps and READMEs.
Behind the commands is one tool, `design-harness`, which only Claude calls. `docs/settings.md`
lists what a project's own files may rely on.
