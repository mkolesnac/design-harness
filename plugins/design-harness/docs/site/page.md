# The site procedure — a page made whole

Read after `docs/engine/steps.md` and `docs/site/core.md`, whose steps it joins under the same
numbers, by a creation's `homepage` job („the homepage" below, which also reads
`docs/site/structure.md` and `docs/site/look.md`), by its `page` jobs, and by an `improve-site`
run whose owner asks for a page the site does not have (both „any other page").

**Nothing stands there yet**: the starter page, a frame and head, or nothing. So no argument,
layout or line is kept or compared with, and the diagnosis reviews no page (`docs/site/core.md` →
3 → „A page built whole is not reviewed at the diagnosis").

**What each asks.** The homepage's message is the owner's, picked with the look in one call. Any
other page asks nothing: the run writes one argument and draws one composition, and what only the
owner can give or decide goes under what needs the owner: in a `page` job's `FOR THE CALLER:`
part, in the improve run's report.

## Where a site run stops

- **The arguments, as text** — on the homepage alone, in one call with „Which look should your site
  have?" (`docs/site/look.md` → „Where a site run stops"): „Which version should your homepage
  use?". Its options are the arguments in their order (3 → „The arguments, compared"), the one the
  run took marked „(Recommended)", or none marked where its first screen did not pass even after its
  round and no real evidence puts it first. Every option carries the number and the name its column
  has on the sheet; its description is one plain sentence on what speaks for it — the real evidence
  that backs it, or what decided it for the comparison readers who put it first — and what against
  it, which repeats no line of the page and no place the readers gave it. The tool holds four
  options. The question's text says, each only where it holds:
  - that the one the looks are drawn in is polished already, and another is polished once it is
    picked;
  - that every reader would have closed every argument; where none is marked, what the taken
    version's first screen still leaves unsaid, and that a new round is asked for under „Other";
  - each capability that is not published yet or that the run doubts, and each frustration the run
    drafted, with what the owner can do about it (3 → „Nothing is left out without asking"; 4 →
    „What the owner corrects or strikes").

  Another argument picked as it stands is the run's from C on, once its own round is done; the
  look's two screens keep the words they were drawn in. One combined or changed under „Other" is
  taken as the pick and asked no more (3 → „What the owner's words change"). All of them turned
  down is a new round, asked alone on a sheet of its own, the look picked in the same call
  standing. The question is asked at most three times in all: a third „Other" answer is written as
  the owner words it and taken.

## Build paths

The drawn first screens are checked against comps before they are built
(`docs/engine/directions.md` → „The comp check"): the look's pair on the homepage, the
composition's on any other page. Without image generation (`docs/site/graphics.md`) these are HTML
sketches of the same screens, a composition's section comps are skipped and the builder draws from
the card.

## 2b — The site inventory

7. **The craft bar's sections, listed** (`docs/site/core.md` → 2b, item 7). For a page other than
   the homepage each site's nearest page of that kind (a product page, a pricing page, an about
   page) is taken and listed the same way (`design-harness craft-bar snapshot` with `--need
   page:product`, `page:pricing` or `page:about`, its slices and sections.md in the site's
   snapshot folder under `pages/<kind>/`; where the site has none, a none.md there says so).

## 3 — Diagnose

- **A visitor with no frustration in the facts is given one first.** Before the hooks agent starts
  (below, „Hooks"), the orchestrator reads the product facts' „What the visitor has today, and
  what they believe". For each visitor it gives a line of today's way and no complaint about it,
  neither of the result it leaves them with nor of the effort it takes (the rounds, the hours, not
  knowing what is wrong), the orchestrator drafts that line as `docs/site/facts.md` → „A visitor
  with no frustration" drafts it; where the facts give no line of today's way either, from
  `PRODUCT.md` → Users and that visitor's persona card; and where these say nothing of it, or no
  visitor is known, none: the arguments then answer, in their first section, what the facts'
  benefits put an end to. So too for a visitor whose frustration the owner struck at this
  creation's message question: none is drafted in its place. The drafts go into
  `<scratchpad>/frustrations.md`, one per visitor, each marked „(drafted by Claude, `<date>`)". The
  hooks agent and the argument agent are given them beside the facts and read them as lines of the
  facts. Nothing stops for them: step 4 prints them, and the build writes them into the facts (5,
  below).
- **The material — what a customer has once the product has done its work.** An argument written
  from a few bare capabilities retells them, whatever its angle, and one written from a guide's
  account of how the product works tells a visitor the way and never why they would want it. So
  once the site inventory is back, and before the hooks agent and the argument agent start, a
  fresh **material agent** reads the product's own words in full:
  - **Where they are:** the words written for whoever uses the product: its README, its guide and
    its help pages, never what is written for those who build it (specifications, internal
    procedures, changelogs, comments in the code), whose exceptions and steps end up on the page.
    With a `ui` surface they are this repository's, with the app's screens beside them (its routes
    and their strings); with none, this repository's where they describe the product, and what the
    product facts' „Read from" line names — a folder, a file or a link, read as
    `docs/site/setup.md` → S1 → topic 1 reads one, never its code, and of it only those words.
    Where nothing can be read there, or what is read holds no words for whoever uses the product,
    it writes its list from the product facts alone: each benefit, then each gain no benefit
    states, each a point with its line of the facts as its passage, by the same rules as from any
    source (below), and no more points than the facts hold. Nobody is asked for a source: step 4
    says so, and the run names it among what needs the owner.
  - **What it returns:** the **selling points**, one for each different thing the customer gains,
    eight at most: often four or five, and none is split or padded to make more. Each is *the
    point*, in one plain sentence, in the present tense: what the customer ends up with, can now
    do, or no longer has to do, wait for or worry about, said so that someone who has never used
    the product and is told nothing of how it works would want it; *what makes it believable*, the
    one or two concrete facts of the source that back it (how many, compared with what, who judges
    it, what is on the screen); *the passage* it rests on, by file and line; and *the frustration,
    belief or objection it answers*. A point is true by the one test of „True, and not hedged"
    (below), and carries no list of its exceptions. Every objection of the facts is searched for
    in the source before it is called unanswered. What the source says is still to be built, or
    gone, is no point; what it says is built and not released yet is one (below). Where the source
    and the product facts disagree, the facts hold, and the report names both.
  - **What is not published yet is used like the rest.** A capability the product facts state, or
    the source says the product has, may be missing from the version a customer gets today (the
    release is behind the code). It is a point, or a point's fact, all the same, in its place in
    the order and with no mark, it may lead an argument, and no agent's prompt, the structure
    agent's included, says to leave it out or to rest nothing on it, until the owner leaves it out
    (below). **How the run knows:** beside its list, and never on a point, the material agent
    returns each capability the source says is built and not released yet, with the passage that
    says so; the orchestrator adds each one that the product facts, the unreleased part of the
    product's changelog, the owner's words or what the run or its creation has already found say
    is missing from the published version. Nothing else is looked up for this, and where nothing
    says so, none is named. While the product is not open yet (`docs/site/records.md` → „A product
    not open yet") there is no published version to lack one, and none is named below for that.
  - **Built, but switched off, is no point.** A capability no customer could reach once it is
    published (behind a switch that is off by default, for the company's own staff, a placeholder
    in its place) stays off the page, unless the product facts state it. The material agent
    returns it with the unreleased ones, marked so, and it is named as left out where the next
    bullet names the others: „`<Capability>` is switched off for your customers, so the page does
    not use it."
  - **Nothing is left out without asking.** A capability of the facts or a point that the run
    would keep off the page for a doubt of its own (too new, not checked) stays in too. Each
    capability that is not published yet, or that the run doubts, is named to the owner. On the
    homepage the message question names it in its own text, with what they can do: „`<Capability>`
    is not in the published version yet: publish that before the site goes live, or type under
    Other which version you pick and that it is to be left out." One that no argument carries,
    because others sell better, is named there as left out for that reason, to be asked for. An
    answer that only leaves one out, or only asks for one, picks no argument: the lines are
    changed and the question is asked again, within the stop's three; where it was the third, the
    argument the run took stands with that change. On any other page it stays, and is named among
    what needs the owner. One that stays is named again in the report, right under its first link.
    One the owner leaves out is from then on on no page of the creation: the lines that carry it
    change as for a struck point (4, below), and every agent started or resumed after the answer
    that writes a line, a brief or a picture is told so.
  - **A step is no point.** What the customer picks, types, reads or waits for on the way, and
    what the product does on the way (how many drafts it makes, who reads them, what it scores or
    checks, where it keeps its work) is how they get there, however clever it is and however much
    of the guide it fills. The test: take away everything the customer no longer has once the work
    is done; where nothing is left, it is a step. It goes to the point it helps a visitor believe,
    as its fact („every invoice lists its files and their words" backs „an invoice the client has
    no reason to question"), or is left out. A step the product takes over is a point only as the
    work the customer is rid of. The product facts' „What it does" is read the same way: a line
    there that states a step is a fact for a point.
  - **What it looks for first:** what the finished thing is like beside what today's way leaves;
    what the customer can do with it that they could not; what work, cost or waiting is gone; what
    can no longer go wrong. Then, since a guide often says them in passing, the facts that make
    those believable: what the result is held to or measured against, who judges it, what the
    customer chooses between, what is kept out of it.
  - **Their order** is how much the visitor wants the result, not how clever the mechanism is:
    would they want it if nobody told them how it is done? First what makes the outcome itself
    better than today's way gives; then what saves them work; last, marked „expected", what any
    tool of its kind has (a preview, an export, an undo). Two points whose customer ends up with
    the same thing are one.
  - **What joins the list without being read there**, each an entry that rests on its line of the
    product facts or its slot of „Trust is content", marked „expected": the price, where the facts
    state one; and, on the homepage, each thing the site's structure has it carry from the start
    (its prices, its questions), which has a section of its own there. The orchestrator adds them.
    A capability the owner's words ask the page to carry is a point too, never marked „expected":
    where the agent did not return it, the orchestrator adds it, resting on its line of the facts
    or on the passage of the source that states it. Where neither states it, or it is switched off
    (above), it is no point, and is named among what needs the owner with why. On a page that is
    there to give one thing, the price on a pricing page, that thing is not marked: it stands in
    the hero of every argument, under the lead.
  - **Proof from peers always has a place.** Where the first slot of „Trust is content" holds a
    named quote or customers named, every new argument for the homepage carries it, and so does
    one for another page where a quote speaks of what that page is about. It is what a visitor
    believes before anything the company says of itself, so it is never left out for want of room.
    The argument agent picks **one quote**, the one in which the customer says what they now have,
    or that ends the doubt the visitor is likeliest to bring, and places it in the section whose
    point it backs, under the lead, with who said it and what they do; where it backs no section's
    point, in a section of its own right before the close, its heading what that customer now has.
    A second quote is used only where it backs another section's point, and a quote whose section
    is taken out or given another point is placed again. **Customers named** stand in one row
    under the hero's button, by their logos where the company holds them, else by their names; the
    row is a line of the hero and no section, and says nothing but that they use the product. A
    quote is given in the customer's own words, cut only at a sentence's end and never reworded,
    and the person's photograph stands with it where the slot holds one: without one there is no
    picture of a person, no drawn or generated face and no empty circle in its place. The slot
    absent, nothing of this is on the page.

  The list goes into `<scratchpad>/material.md`; the hooks agent, the argument agent and the facts
  checks are given it beside the facts and read its points as lines of the facts. Step 4 names the
  points the facts lack, and the build writes them there (5, below).
- **Hooks — what moves this audience, before any argument.** A hooks agent starts with the
  argument agent, once the material is back, not seeing its output. Prompt: the material (above);
  the voice digest (`surfaces.<s>.records.voice` — what the audience said, on calls, in demos or
  interviews, counted, its export day in its stamp; absent until the owner has given
  `/design-harness:improve-site` exports of it), the product facts (`surfaces.<s>.records.facts`:
  what the visitor has today and believes, the benefits with their ranking, what the product never
  does, and how strongly a page may sell and what it may not promise where the file says),
  `PRODUCT.md` → Users, and the persona cards of the page's market
  (`surfaces.<s>.records.personas`; the cards whose `Market:` line names the market
  `surfaces.<s>.records.product` → „Capabilities and Constraints" → „The site's language" gives,
  or reads `worldwide`; every card where that line names none or the cards name one market). It
  writes ten to fifteen hooks that differ from one another, each numbered and:
  - the pain it opens on, one plain sentence in the site's language (`surfaces.<s>.language`):
    what today's way does to the product or the work of the site's visitor (`PRODUCT.md` → Users),
    or what it takes from them to get there (the rounds, the hours, working out alone what is
    wrong), as a fact and not as how they feel;
  - the promise, one sentence in the same language: what that product or work is once the pain is
    gone — the result, never a step of using the product (what they type, what it reviews, where
    it puts the change);
  - the benefit it rests on, by its number in the product facts, or the selling point, by its
    number in the material, and nothing the facts forbid, said as „The promise first, said
    plainly" (below) says, which the prompt carries;
  - the frustration, belief or objection it answers, with its evidence: a theme of the digest with
    its count, or one the product facts name (their „What the visitor has today, and what they
    believe");
  - the cards it is for.

  A frustration, belief or objection of the digest that a hook cites goes to the argument agent
  and the facts checks beside the facts, its theme and its count, and is read as a line of the
  facts about the visitor, never as one about the product.

  Where the digest is missing (`surfaces.<s>.records.voice` absent), or the export day in its
  stamp is more than `defaults.voice.maxAgeMonths` months back, the hooks are written with the
  product facts as their only evidence — a frustration, belief or objection they name — the
  persona cards still naming who each is for, and step 4 says so (4, below).
- **Several arguments.** The argument agent (`docs/site/copy.md` → „The argument agent"), started
  once the inventories and the material are back, writes three or four arguments for the homepage
  that differ from one another, and **for any other page one**: nobody picks there, so what makes it
  good is its own round, not a choice among drafts. Before it writes that one, the agent lists in a
  line each the angles it sees (below), and takes the one real evidence backs best or, without any,
  the one whose promise the page's visitor wants most; its return gives the list and why. What is
  said below of several holds for one wherever it is not about how they differ. **Every argument
  promises one result, wide enough for everyone who comes for it.** On the homepage it is about the
  one thing the product is mainly for: what the first visitor of `PRODUCT.md` → Users comes for, and
  what the first benefit gives or, where that benefit is a saving or a quality, the thing it is
  about. On another page it is the one thing that page is about, from the angle that fits it best.
  Everyone who wants that thing wants the promise, whoever has none yet and wants a first one
  included, where the product gives them one, and not only who has a trouble with the one they have.
  The headline names that one thing; the page goes on to what is in the way of it today, what the
  product does about it and the proof. What else the product does, for another visitor or with
  another thing, is a section further down or the argument of the page that is about it. **A
  capability the owner's words ask the page to carry** has a section of its own in every argument,
  high among its proofs: the orchestrator gives it to the argument agent with the hooks. It does not
  change what the homepage is about. A headline and a lead that list every part of the product, or
  take a word wide enough to cover them all („your pages", „your product"), name nothing. **What
  bothers the visitors comes after the promise, never before it**: each argument answers a
  frustration of the product facts, of the result they have or of the effort it takes them, or what
  they settle for today, in its first section; a visitor who has not met that trouble still wants
  what the headline gives. A doubt about the product (an objection or a belief of the facts, „my
  spreadsheet already does it") is answered by a section further down. Each leaves a different
  belief and takes a different angle on the one finished thing (the angles below), or gives another
  reason to believe in it, and chooses and orders its own proofs and their carriers. The promise is
  the finished thing, never a better way to get there: a page that improves their process makes
  visitors understand the product and not want it. How soon or how easily they have it may be part
  of it, where the facts say so. Two arguments may lead with the same benefit where their angles
  differ; two whose only difference is which benefit comes first, or which part of the product they
  show, are one argument, and the second is rewritten from another angle. An argument whose headline
  says how the product is used (what the visitor asks it, how many screens at a time, that it
  reviews its work, what it reads to make the thing) has no angle yet: it is rewritten from the
  result that use gives, and the use is at most the fact in the lead of the section it makes
  believable. Each has its own notes and its part of the brief (below, „The stranger's brief"), from
  which the writer writes its headline (three ranked candidates, `docs/site/copy.md` → „The
  writer"), hero lead and section headings and leads, each through the copy path
  (`docs/site/core.md` → 3 → „The copy path"). They are written from the hooks (above, „Hooks"): the
  agent's first prompt leaves them out, and it is resumed with the hooks once its first return is
  in. On the homepage that resume also carries the site's structure (`docs/site/structure.md`):
  which proofs the homepage carries, as far as „How much is said" (below) holds them, and which have
  a page of their own to send the visitor to. Each argument takes one hook, named: its frustration
  is answered in the first section, its belief or objection in a section further down. Each also
  starts from the audience (`PRODUCT.md` → Users, and what the product facts say the visitor has
  today and believes) and from everything the product facts and the material say the product does.
  **The owner meets it by its name**, so it is named by its angle, in two to six plain words that
  need nothing of the run to be understood — for example „From job to invoice", „Professional
  invoices" —, with one sentence on what it promises („A finished job becomes a sent invoice.").
  Both are in the language the run speaks with the owner, and neither is a line for the page.
  - **The one test of an argument is how well it sells the product (named in the product facts'
    title) to this audience.** The product facts' ranking for the page — the homepage's order, or
    its area's lead benefit — is one candidate for the order of its proofs; an argument that
    proves something else first says so in one line.
  - **Real evidence ranks them first.** Real evidence is what real visitors and customers did or
    said — a count from the voice digest — or a figure the owner gives (a free tool's runs,
    sign-ups); how a model reading as a visitor answers a sentence is not evidence. With no voice
    digest, or one past `defaults.voice.maxAgeMonths`, it is the figures the owner gives, or none.
    The agent ranks its arguments by that evidence, leaving two that it backs alike, or that it
    does not back, unranked between them („The arguments, compared", below, orders those).
  - **Honesty binds every argument as it binds the page:** whatever a visitor could check comes
    only from the product facts and the proof `PRODUCT.md` → „Trust is content" holds, a guarantee
    only in its own words, no invented testimonial, count or number, no promise the product facts
    or `PRODUCT.md` rule out, and no threat.
  - **The stranger's brief — the writer is not told how the product works.** A writer who has read
    the product's docs explains the product, whatever its rules forbid. So the notes stay with the
    argument agent and its check, and from them it writes one brief, `<scratchpad>/stranger.md`,
    which is all the writer is given of the product. It says, in everyday words and in one
    sentence each:
    - the product's name, and what the visitor ends up with;
    - who comes, what they really want it for (the wish behind the thing: the client pays,
      visitors want to try it), what they have today and what is wrong with it, and what they are
      not good at or have no time for;
    - for each argument, its angle, no two with the same one; the reason it leads with; the
      trouble its first section names; and, where a section answers a doubt, the doubt and the
      answer;
    - the reasons to want the product, one for each selling point the pages use, in their order,
      each as what the visitor has, can do or is rid of; beside any of them, a **plain fact**
      about what they end up with that makes it easier to believe, where there is one that someone
      who has never heard of the product understands with no explanation;
    - which arguments use which reasons; what the site's structure or the material's „expected"
      brings; the price where the facts state one; whether starting is free, and on what terms;
      the door's words, and when they can start; what someone must have before they start (what it
      runs in or on); and each link a section sends the visitor on by, with what they find there;
    - each guarantee, testimonial or record an argument uses, in its own words, copied as „Trust
      is content" holds it, with the section it stands in, and the customers named, as one row
      under the hero's button that says only that they use the product: the one part of the brief
      that is not reworded.

    Nothing in it says how the product does its work: not what it reads, checks, compares, scores
    or asks, not what it has the customer pick on the way or from how many, not who or what judges
    it inside, and no word its docs give a meaning of their own. The orchestrator reads the brief
    before the writers get it, as someone who has never seen the product, and sends back once each
    line it could not repeat to a friend. **The brief is how anything of the product reaches the
    writer, later too.** Where the argument agent's own mark, an argument's changed notes, a
    combined or changed argument, a point the owner struck or asked for, or a section a
    composition creates asks for new lines, the argument agent changes that part of the brief
    first, and the writer gets the part as it now reads, never the note. The marks of the
    evaluator, the copy reader and the register reader, and the words another argument's headline
    has taken, go to it as they are.
  - **The promise first, said plainly.** The writer is given this passage whole, its example
    included. The promise is the one finished thing the page's visitors come for.
    - **Who reads it.** Someone who has never heard of the product, is not technical, is a little
      bored, and gives the page a few seconds before closing it. They scroll fast, read headings
      and work nothing out. They read a line or two of a section at most, and less the further
      they are down the page. Every line has one job: they want to try the product.
    - **How much is said.** Below the first screen a section, or each part of one that sets two or three points side by side,
      is its heading and one sentence; the
      problem's and the one after it may take two. No section says more than the one above it, and
      the last ones may be a heading alone. It has no other line, but for what this leaves out of
      the count: the close's commands, a price, a link, a guarantee or testimonial in its own
      words with who said it, and the questions and answers the site's structure brings. The close is a heading and at most one sentence,
      whatever stands above it. A page holds the problem, at most five sections after it, what the
      material marks „expected" among them, and the close; only what the site's structure has the
      homepage carry, what the owner's words ask for, or a quote that backs no section's point
      (above, „Proof from peers always has a place") may add one. A reason that finds no place is
      left out: the visitor who wants more finds it after they have started.
    - **How a line is said.** A sentence holds one idea in at most fourteen words, its subject
      first, in words a twelve-year-old uses, with nothing hung on after a comma or a full stop to
      add, limit or contrast. Said aloud to a friend it sounds like speech; it is plain and not
      childish, a confident company talking to an adult in a hurry. Nothing in it says how the
      product does its work.
    - **The headline, read alone, tells a stranger in a few seconds what they get.** It is
      positive: it names the good thing the visitor ends up with, never the trouble („Stop …"),
      what does not work („… won't …") or what they are doing wrong. It holds the concrete thing
      it is about, in three to eight everyday words, a sentence or a phrase, and may praise that
      thing in a plain word („professional", „polished"); one that would fit a product of another
      kind („properly finished", „made to work") says nothing, however well it sounds. It voices
      no doubt about the product, and it never promises only that the visitor can tell whether the
      product worked („See if your invoices got better"): that says it may not have. **It promises
      the finished thing itself**, whole: not one quality of it, not how it compares with someone
      else's, and not what the product is („a bookkeeper in your browser"); those are a lead's or
      a section's. The angles a homepage's argument takes on it (the examples sell invoicing to
      freelance translators: the angle is taken, never the words), one each, its three candidates
      wording the same one:
      - what it is good for, the wish behind it: „An invoice your client understands at once";
      - from what they have to the finished thing: „From finished job to sent invoice". What they
        have is their own work, what they would name if asked what they have made; never something
        the product reads or asks for on the way (a file, a form, an answer);
      - how good it is: „Get professional invoices for your translations";
      - made for them: „Invoices made for translation work";
      - done for them: „Your invoices, written and sent for you".
    - **The hero's lead** answers what the visitor asks next, „what is this, and why is that good
      for me?", in one or two sentences, twenty-five words at most. One says in a plain verb what
      the product does for them (it makes, writes, sends, keeps); the other says what that gets
      them, or what they no longer have to do or be good at. With the headline they could tell a
      friend what they would be getting. Neither says the headline again in other words: where the
      headline already names the thing and who it is for, the lead goes on from there.
    - **What someone must have before they start** (what it runs in or on) is a short note beside
      the button, eight words at most, a `Text` line of the hero, where the brief names it: never
      a sentence of the lead. **A free start is said there too**: where the facts' „Plans and
      price" state a free plan, a free trial or that the product is free, and a visitor can start
      today, a note of its own beside the button says so in the facts' terms, six words at most
      („Free for your first three invoices"), with „no card needed" after it, not counted, only
      where the facts say it. A visitor who wants to try it learns at the button that trying costs
      nothing. Any other price is not there: it stands once on the page, in its own place, and
      this note is no second statement of it. While the product is not open yet there is no such
      note (`docs/site/records.md` → „A product not open yet").
    - **The first section is the problem**, in things the visitor can see in what today's way
      gives them, or in what they go through to get it, and what it costs their product or their
      work. It may name the tool they use today and what comes out of it, as they see it
      themselves. Its heading says what goes wrong, as a whole statement, in up to two short
      sentences: read with nothing round it, it is the visitor's trouble, and never only the name
      of what today's way produces („A page of loose totals"), which reads as something this page
      offers.
    - **Every section after it, but one that holds a customer's quote alone, carries one selling point of the material (one under each heading, where it sets two or three side
    by side)** (above, „The material"), one of the brief's reasons, and no other
      section carries it, in their order as far as the argument allows. Its heading is what the
      visitor gains, in two to eight words, never the mechanism, and says it alone: a visitor who
      reads the page's headings and nothing else knows what they would get and has a reason to
      want it. Its lead makes the gain real, in as few words as „How much is said" (above) allows:
      what is different in the visitor's day, or in what they have in their hands, or the brief's
      plain fact where that says more. A section a visitor would sum up as how the product works
      carries no point, and a weak section is left out rather than written. Where an objection of
      the facts is about how it works, one section near the end may answer it, its heading still
      what the visitor can count on. What the material marks „expected" shares one section near
      the end, but for what the site's structure has the homepage carry, which keeps its own
      there, and for the one thing a page is there to give, which stands in its hero (above, „The
      material").
    - **The close** says where to start, in a heading and at most one sentence, and holds the
      button.
    - **Direct, and professional.** The page speaks to the visitor („you", „stop", „get"), may
      name the problem bluntly and may quote a complaint of a few words. It leaves out their
      evenings, moods, pride and embarrassment, mocks nothing they made, and does not plead
      („finally", „at last"), joke or chat. A frustration the facts hold in the visitor's own
      spoken words gives the page its fact, never its tone.

    **A page that does this**, for the invented product of the examples. Its build is taken, never
    its words:

    > **From finished job to sent invoice**
    > Wordbill writes the invoice for your translation job and sends it. You never type one by hand
    > again.
    >
    > **Your client asks where the number comes from**
    > You have a spreadsheet and nothing to show them. The invoice waits.
    >
    > **An invoice your client can check**
    > Every file and its words stand under the total.
    >
    > **Send the bill the day you finish**
    > It is ready a minute later.
    >
    > **You never look up a price again**
    >
    > **Nothing goes out until you say so**
    >
    > **Start with the job you just finished**
    > Your first invoice can go out today.
  - **What the lines rest on** is the argument agent's to keep, in the notes, the brief and its
    check; the writer is not given it.
    - **What it rests on.** The problem rests on a frustration of the facts or on what a benefit
      puts an end to in the visitor's way today; the result on a benefit or a selling point; the
      section that answers a doubt on the selling point it carries and the objection or the belief
      it answers. None need quote them. The substance test (`PRODUCT.md` → Voice) is read by this:
      where it asks for a frustration, a belief, an objection or a benefit of the facts, each line
      answers for the one its kind rests on here, and a selling point counts as a benefit does;
      the lead that answers an objection about how the product works, or the material's
      „expected", is not „inside" for saying it. A benefit the facts word as a step of the product
      (it reviews, it checks) is read for its result. A result is never left out because nothing
      proves it yet: the missing proof (a real before and after, a customer's words) is an item of
      the content to make (step 4).
    - **True, and not hedged.** A line is true where an ordinary customer who reads it and then
      uses the product for what it is for gets what it says. A case it does not cover, a setting
      it needs, a step that can fail or be repeated is no part of the page, as it is none of the
      pages on the register sheet: the docs say it. Nor is a line untrue because the version that
      has the capability is not published yet (above, „The material"). So no line carries a
      qualifier („when there is a real choice to make") or reports what the product may leave
      undone („any that still fail are listed"). Where an ordinary customer would feel misled, the
      line makes another claim that is true and as strong, or goes; it is never mended with a
      condition.
    - **What a visitor could check** — a capability, a number, a price, a customer, a testimonial,
      a guarantee, a date, when they can start — rests on the product facts, the material or
      „Trust is content"; a number the product's own docs state is one a visitor could check.

    None of it holds any other number, a result promised as measured or certain („doubles your
    sign-ups"), a standard told as a result reached (a product that checks its count against the
    agency's says „checked against the agency's own count", never „always the agency's count"), a
    claim that a named product is bad or worse than this one, or a threat.
- **The register — how the craft bar's sites word theirs.** A rule about tone swings from flat to
  shouting; lines well-made sites publish do not. So:
  - **The register sheet**, `<scratchpad>/register.md`, is made before the writers start. For each
    site of „The craft bar" (`surfaces.<s>.craftBar`) the orchestrator takes the homepage's words
    (`design-harness page-text --surface <s> --base https://<site> --pages /`) and copies its
    headline, its headings and their leads as they stand, one group per site, without the words
    inside its pictures of the product, its menus and its footer. Lines the owner has said they
    would publish (`PRODUCT.md` → Voice, the owner's own voice) head the sheet. A site whose words
    that does not give is read from its slices in the run's craft-bar snapshot. With the craft bar
    empty, or no site readable, the copy examples (`surfaces.<s>.records.copyExamples`) stand in,
    one group per site. The sheet is the reading's alone: the writer does not get it, since
    established sites write for visitors who know them.
  - **The register reading** judges each argument's page as its copy reader does, once its writer
    has returned: one fresh agent per argument that has seen nothing of the run gets one file, the
    argument's words and two groups of the register sheet (the one there is, where it holds one)
    as separate pages under neutral labels, the argument's in a place that differs per argument.
    It is told that it edits homepages for established companies of the site's kind, that these
    speak directly to the visitor, name a problem bluntly and use imperatives and short quoted
    complaints, none of which is a fault, and that a line it would merely word differently is no
    finding. It names only a line such a company would be embarrassed to publish, with one word
    and a reason:
    - *chatty*: a friend talking, a joke, a shrug;
    - *sentimental*: about the visitor's evenings, moods, pride or embarrassment;
    - *pushy*: pleading, or a salesman's urging;
    - *vague*: the headline read alone, or a heading read with its lead, does not tell what the
      visitor gets (a heading: or which problem is solved), and would fit a product of another
      kind.
  - **What it changes.** The lines it names in the argument taken, a customer's quote aside, go to
    that argument's round with the other marks („The picked argument's round", below). A line
    rewritten until nobody objects says nothing: **a rewrite, for this mark or any other, keeps
    the concrete thing the line names**, the problem, the result or the object; where the writer
    can answer a mark only by saying less, the line stands and is printed with the mark. A mark of
    the evaluator or the copy reader is never answered by starting to chat.
- **The arguments, compared — which one makes this visitor read on** (on the homepage; elsewhere
  there is one, and nothing to compare). An argument read alone gets a polite yes. So three fresh
  agents start together, each a **comparison reader** that has seen nothing of the run. Each gets
  one file and the site's visitor's paragraph (the one `docs/site/copy.md` → „The copy reader" →
  „Each argument read whole" gives). The file holds the arguments' words alone, as a visitor would
  read them, under neutral labels: first every argument's first screen (headline, lead, button),
  then every argument whole; no angle, no hook, no ranking, no name. The order differs per reader:
  the first reads them as written, the second in reverse, the third starting from the middle. Each
  reader, as that visitor with all of them open in tabs and a minute to spare, answers:
  - from the first screens alone: for each, would I read on or close it, and what made me, in a
    sentence;
  - from the whole pages: all of them ranked by how much each makes me want the product, none
    tied, with what decided the first place and what the first still leaves me doubting. A page
    that describes my trouble well has given me nothing yet: what counts is what I would have.

  **The order of the arguments** is real evidence's where there is any („Several arguments",
  above); those it does not separate stand by the sum of their places with the three readers, a
  tie by the first places, then by how many would read on, then by the argument agent's own
  reading. The product facts' ranking and the benefits' order decide nothing here. Nothing is
  rewritten for the readers' places, which stand under each argument on the sheet, with its weak
  spot (4, below).
- **Taken before it is picked, an argument is mended alone.** Every argument is read once, as it
  was written, and only the one taken is mended, since the others are dropped:
  - **All the readings start in one message**, once every writer is back and the `Picture` lines
    are in (`docs/site/copy.md` → „The writer"): the argument agent's check of every page, each
    argument's copy reader (`docs/site/copy.md` → „The copy reader") and its register reader, and, on
    the homepage, the three comparison readers.
  - **The run takes the first in the order** and goes on in it: on the homepage the looks are
    drawn in it and the owner picks afterwards. On any other page the one written is the page's.
  - **The one taken gets its round** (next). It is recommended where its first screen passes, if
    only after that round, or where real evidence puts it first, its description then saying what
    its first screen leaves unsaid. Otherwise no argument is marked: the run goes on in it, and
    its report says why.
  - **The others reach the owner as they were written**, their places and their weak spots under
    them. A new round of arguments the owner asks for is read the same way, and none of it is
    mended before they have picked.
- **The picked argument's round — one, on the lines that will ship.** The argument the run took
  has it at once, before a look or a composition is rendered in it; another the owner then picks
  has its own before C.
  - **The argument agent answers first**, in the one the run took: a point nobody wants, a no and
    a first screen that leaves an answer out (`docs/site/copy.md` → „The copy reader"). In one the
    owner picked it changes no point, since they picked these sections: a section still marked as
    how the product works goes to the writer with the rest, and is printed with its mark where it
    stands.
  - **Every line a check marks goes to its writer**, with the check's words: a FAIL or an `edit`
    of the evaluator with its rewrites, a flag of the copy reader, a mark of the argument agent's
    check (as a changed line of the brief), a word of the register reading. A line is a heading, a
    lead or a caption, written and taken whole. A phrase the copy reader could not explain is more
    than an `edit`. **What is not sent:** a line the owner worded or said to keep; and a mark no
    wording can answer — a doubt that asks for proof nobody has made yet, which is an item of the
    content to make (step 4), or an `edit` the product facts or their „Stage" line rule out. The
    writer answers as „The register" → „What it changes" says.
  - **The new lines are read once,** by all the copy path's checks together: the evaluator, the
    argument agent's check, the copy reader on their sections and a fresh register reader on the
    page. The comparison is not made again. A new headline or hero's lead is read as a first
    screen too (`docs/site/copy.md` → „The copy reader" → „What a first screen must pass").
  - **A new line is taken only where no check marks what it changed.** A mark on words, or for a
    reason, the two lines share speaks against neither: the new line is taken and the mark
    printed. Where the line it replaces carried more than an `edit`, an `edit` on the new one does
    not keep it out. A new headline or lead is taken only where the first screen passes with it,
    or did not pass without it. Otherwise, and where the evaluator could not read the new line,
    the line it was to replace stands, with its mark. A line written for a replaced point or a
    changed note of the hero has no earlier line to fall back on, and is left out only where it
    FAILs or is untrue. An untrue line does not stand on its mark: a new one the argument agent
    finds untrue is not taken, and an earlier one it finds untrue, with no new line to take its
    place, is left out. A wording the owner dictated is used as given, its mark in the report.
  - **The argument's file changes once a new line is taken**: the orchestrator puts it there, the
    line it replaced first among its runners-up, and takes out one left out. A combined or changed
    argument gets a file of its own.
  - **It is printed and not asked.** One message prints each line taken with its runners-up, each
    mark that stands, each line left out as untrue, the headline's two other candidates, and the
    run goes on. A line the owner asks to have back is a runner-up swapped in afterwards.
- **What the owner's words change.** An argument the owner combines or changes gets its new lines
  through the copy path, from the writer of the argument most of it comes from, before a screen is
  drawn in it, and the lines it keeps that a check marks join that path's fix round: which of
  them, when a new one is taken and how it is printed is as „The picked argument's round" (above)
  says. A runner-up swapped in afterwards is read once more beside its lead.
- **The stages.** Each is settled before the next is drawn: the homepage's structure, its
  argument, its look on two screens, its first screens; any other page's argument, then its
  composition, inside the site's look.

  **C. The page's first screens** (`docs/site/core.md` → 3 → „C. The page's first screens"), one
  per section, in the picked argument. **Every section is built in the one look** — its type,
  palette, shape and depth — and a section may bring a module of its own kind (a number, a quote,
  a timeline, an accordion) drawn in it. What the homepage's are drawn from: `docs/site/look.md` →
  3 → „The homepage's first screens".

  **On any other page, C deals one composition of the whole page, comps it, and draws it.** The
  directions agent starts once the taken argument's round is done and runs `design-harness
  concept-seed` from the site's root (`surfaces.<s>.root`), as `docs/engine/directions.md` → „The
  deal" says. Its candidates are structures that tell the taken argument, each a grouping of the
  proofs into sections, what carries each section, the rhythm of grounds down the page and how the
  app is staged. A structure may give a proof another real thing to show, and never a made-up one (`docs/site/copy.md` → „The argument agent"). A candidate whose sections share their
  carriers and order with a page the site has built is replaced by another before the deal.

  **The argument and the structure split the page.** The argument fixes the belief, the proofs and
  their ranking, and the lines. The dealt structure sets the rest: how the proofs are grouped into
  sections and in what order, what carries each, its density, how its grounds alternate down the
  page, how large its product stands and how it is staged. A grouping keeps to „How much is said"
  (above). A section it creates or merges, whose heading or lead the argument does not hold, and
  one its order leaves saying more than the one above it, go through the copy path (the argument
  agent's note, the writer, the checks) before the screen is drawn. **The craft bar lends
  ambition, not a skeleton:** the card reads from its captures what each site leads with, how
  strong its colour is, its materials, how its product stands and how finished its pictures are,
  and takes no site's section list as its own.

  **What carries each section's finish is on the card.** A section looks finished because of how it
  is staged far more than because of its order. For each section the card names its ground (a
  photograph, footage — a video section, only where `docs/site/pictures.md` → „Video sections" →
  „When a run proposes one" lets a run propose one, for a product that is software its app at work,
  its visitors' own world, or scenery whose card names what it tells this audience —, an art
  picture, a texture, a light field, a colour field), how its product or graphic stands on that
  ground (framed, tilted, overlapping, at what size against it), what of it moves or answers the
  visitor and what that adds, where anything does (`docs/site/graphics.md` → „Graphics built in the
  page, and their motion": no form is ruled out) and how much each picture holds — in the site's
  look, or as a new treatment with its one job (`docs/site/core.md` → 3 → „The identity's open
  layer"). An arrangement drawn without what carries its finish reads unfinished — three numbers on
  a grainy art picture drawn as one number on a bare gradient, product windows framed in a
  photograph drawn as cards centred alike on a plain panel — and pictures in different sections
  standing alike on alike grounds read as one repeated module, whatever their content.

  **It starts blank.** Its card carries the argument's proofs, ranking and lines with their
  notes, the owner's words where they are about the page as a whole, what the site's structure has
  the page carry and the navigation's items, the fixed core (`IDENTITY.md` → „Fixed and open"),
  the dealt structure with what carries each section's finish, the pictures' briefs, `PRODUCT.md`
  → „What binds every design direction" copied whole, and the whole-run bullets of the site's
  „Design-run instructions" with the rules under the steps the card's builder works in, verbatim
  (`docs/engine/steps.md` → 0 → „The surface's own rules"). The other pages' header comments,
  `DESIGN.md`'s compositions, `IDENTITY.md`'s „Built so far" and its open layer's examples stay
  out of it. The frame (header, heads, close, footer) is the site's as built.

  **The comps.** The card is shown first as two comps — its hero and the body section the card names
  as its signature — each one screen at the judging viewport at full fidelity, made with
  `design-harness generate-image --size 1536x864 --quality high` into the scratchpad under
  `docs/engine/directions.md` → „Drawing a direction" and the DRAWING rules the deal printed. Each
  prompt carries what the product is in one paragraph (the product facts → „In one paragraph"), the
  two screens' copy from the taken argument, the card's structure and finish for those sections,
  each picture of the app described from its brief (below, „A picture of the app on a language
  pair"), and the fixed core's values — its faces, the canvas, its action colour — with a screenshot
  of a built page of the site (its head) as `--ref`, the prompt saying the reference gives the
  faces, the colours and the finish of the photographs and the type, and leaves the arrangement and
  each piece's surface to the card's briefs. At most two renders per comp; a comp that shrinks the
  app to a small floating card is rendered again within them.

  **The two comps are judged before the rest is drawn.** The orchestrator opens them together and
  asks of them what the page is for: does the hero say at a glance what the page is about, and do
  both look as finished as the homepage does. Where one does not, the card is mended with the
  reason in words and its comps are made once more; where they fail again on a fact it can name (the
  structure hides the argument's first proof, say), the run deals again (`docs/engine/directions.md`
  → „The deal"), once. The report names the composition by its structure in a few words.

  **Its other sections are comped before any is drawn.** Before any is
  rendered, every section of the composition whose heading or lead the argument does not hold goes
  through the copy path once, together (above). Then the directions agent comps every section its
  two comps do not show, the same way. A staging written on a card and drawn from words alone
  comes out flat — a large number alone at one end of an empty gradient — so every section the
  builder draws has a picture of its finish to reach for. A section goes uncomped only where its
  finish is its type alone: its card names its carrier as type alone and gives it no ground, panel
  or picture of its own (the questions' accordion, the footer); a number, a quote or a staging on
  a ground is comped. Such a section is drawn in the comps' finish. The `--ref` stays the page
  head, not the hero's comp: a reference image anchors its own layout, and every section would
  come back arranged as the hero.

  **The composition is drawn.** One builder draws it as C draws a page — one screen at the
  judging viewport per section in its own order, its real copy in the site's language and its
  pictures from their briefs, the whole page also at the phone width — in a scratchpad mock whose
  CSS is the site's own design tokens, without the component layer, with the card's new treatments
  written in the mock. A section whose card gives it footage has its loop placed as
  `docs/site/pictures.md` → „Video sections" says, that passage, „App reels" and „Photographs" →
  „A stock photograph" given to the directions agent with the card and to this builder: its comps
  draw the loop's poster frame; the builder places the owner's footage, else, for software where
  the card asks for its app at work, an app reel, else a stock clip, else a generated loop, each
  as those passages say, else its still. Its comps are its target: each comped section is drawn to
  match its comp. A builder that meets a section without lines returns it for the copy path and
  resumes on the lines (past ~250k `subagent_tokens` a fresh one, handed the first one's prompt
  and passages, the card, the comps and what was drawn). Every check and reader of C runs on it.

  **One round, for defects and for the comps.** Once drawn, the page is read once: the gallery
  reader on its screens, the picture reader on each piece, the headline reader on the hero, the
  section reader on each screen (`docs/site/readings.md`), the copy checks on the words inside its
  pieces (for a generated picture, already before its render), the measured checks (every ground
  at 1.3 : 1 against its parent, small text at 4.5 : 1, no screen whose loud colour
  `design-harness glare` marks ✗ (a loud ground the owner's words, `PRODUCT.md` → „What binds
  every design direction" or `IDENTITY.md`'s fixed core pin aside) and no running text on a loud
  ground, `contrast`'s `running text ✗` (`docs/site/look.md` → 3a → „Loud colour is spent, never
  spread"), nothing inside a piece under 14 px but the lettering inside a generated picture, whose
  legibility the picture reader judges, and the small lines of a thing made of text
  (`docs/site/graphics.md` → „How much a screen asks the visitor to read"), each capture's scale,
  no horizontal scroll at the phone width, the page holding its composition on a wide window,
  `design-harness measure <the mock's folder> --pages <its page> --viewports <the wide viewport>
  --hold` printing `holds ✓` (`docs/site/verification.md` → „Wide windows"), the sections
  countable on the thumbnail), and the directions agent beside the comps, naming for each comped
  section what its comp dared that the drawn screen did not (`docs/engine/directions.md` → „The
  comp check"). The builder answers all of it in one redraw. Then the pieces, the sections and the
  whole page are put beside the craft bar and the gallery (`docs/site/readings.md`), which send
  nothing back.

  **The drawn composition's review.** The readers above each answer one narrow question, and a
  page can pass all of them and still look unfinished. So once the round is done, a fresh
  Assessment A reviews the drawn composition as it reviews a page (`docs/site/core.md` → 3 →
  „Assessment A"). It reads the fixed core (`IDENTITY.md` → „Fixed and open"; „Built so far" and
  the open layer's examples stay out of it as they stay out of the card), the craft bar's slices
  and cut-out pictures, the composition's comps, and the composition's own captures, which the
  capture agent makes — its first screens and whole page at the judging and the phone width, each
  section and each picture cropped alone, its first screen once more with the logo hidden — with
  its words in rendered order, markup and comments stripped, so no note of the card's or the
  builder's reaches it. The argument is settled: what it would change in it, it lists apart,
  marking nothing. Beside its return (`docs/engine/assessments.md`) and its section verdicts it
  says, with the logo covered, whether the page reads as an established company, and whether, held
  beside the craft bar, it looks as finished as those sites, naming exactly what makes it less so
  (the ground, the object, the type, the spacing, the amount of text, how the pieces are staged).

  **What a check still finds** after the redraw, and what the review faults, is drawn or written
  again before the build, never passed on marked, on every page (`docs/engine/create.md` → „No
  flaw is left for the owner" → „1 — Before the build"); a place beside the craft bar or in the
  gallery is no fault. The page is then built from its screens, the build's targets.
- **Pages may cut.** Its argument ranks the proofs; the page carries the belief and the leading
  proofs, and which of the rest get a section of their own, become the one fact of a neighbour
  they make believable, or move to the page that is about that part of the product: its card names
  each proof it leaves off the page and where it goes instead. It never carries a proof it gives
  no form of its own just to keep the list complete. The proofs the site's structure gives the
  homepage stay on it as far as „How much is said" (above) holds them, the most wanted first; a
  cut moves the rest only to a page that structure has, or leaves them out. A capability the
  owner's words ask the page to carry keeps its section: „One proof per thing shown"
  (`docs/site/copy.md` → „The argument agent") and a picture that repeats another's neither merge
  nor cut it; the other proof gives way, or the picture is redrawn. The customer's quote and the
  customers named keep their place too (above, „Proof from peers always has a place").
- **A picture of the app on a language pair**, and on a comp, is described in the prompt from its
  brief — the screen, its records, the names, numbers and states the model is to draw; where the
  project has a `ui` surface, the brief's capture may go in as a reference image (`--ref`), the
  prompt saying it gives the screen's content and structure, not the look
  (`docs/site/app-pictures.md`). The pair sets where the app stands, how large, and the ambition
  of its treatment — its surface, depth, density, ground and crop. An image model tends to draw
  the app as a small floating card; the prompt asks for the app at the scale and in the treatment
  the screen wants, and a pair that shrinks it to a card is rendered again. Lettering in a pair or
  a comp is never read as copy: image models garble it. In the coded pair and on a first screen:
  `docs/site/graphics.md` → „A picture of the app on a first screen".
- **Each section makes its point to a visitor who skims, in about three seconds.** A visitor
  scrolls past a section in a few seconds and reads its prose only where those seconds won them:
  its heading states its point, and its picture or element shows it at a glance; the lead and the
  body are for the visitor who stopped, never needed to get the point, and a lead that repeats
  what the heading and the picture already say goes, cut and not rewritten, taking no evaluator
  run or check since it only leaves; the orchestrator takes it out of the argument's file. A
  section that needs its paragraph read, its picture studied or its element watched through to be
  understood fails the section reading (`docs/site/readings.md` → „Every section is read blind,
  whole"); one that carries two points gives the second a heading of its own or moves it. A
  section of type alone — a heading and a paragraph, no picture, number, quote or element — is
  planned on a page built whole only where `docs/site/copy.md` → „The argument agent" lets it
  stand as words. Wherever there is one, it stands
  only where its heading makes the point at a glance on its own and it fills the measure as the sections around it do;
  otherwise its point goes into a neighbour's lead, where it is the fact that makes that neighbour
  believable, written by the writer as a changed line on the copy path (the neighbour's heading
  kept), and is left out where it is not, and the section goes. One the gallery reader places too quiet at C is drawn again as `docs/site/readings.md` → „Judged against the calibration gallery, not counted" says, and gets no picture made up for it. A section keeps the page's alignment
  and measure unless its card names why it leaves them. Assessment A, which sees the whole page,
  marks a section of type alone that fails these tests and a section that leaves the page's
  alignment or measure with no reason its card names; the section reader, reading one crop, marks
  neither.
- **Length is judged.** A page carries the argument in the fewest sections that hold its proofs,
  each a selling point of its own: as many as „The promise first, said plainly" → „How much is
  said" (above) allows, and fewer where fewer sell; the report states the built page's height.

## 4 — The recommendation

On the homepage the owner chooses between whole pages:

- **The sheet.** Once the arguments are in their order (3 → „The arguments, compared"), run
  `design-harness copy-sheet --out <scratchpad>/messages.png --title "Which version should your
  homepage use?" --note "Colours, pictures and layout are chosen apart from this."`. One
  `--option` per version, in the order the question names them, the recommended one with
  `--recommended`: each argument by its name and its file (`docs/site/copy.md` → „The writer"),
  with `--for`, its sentence on what it promises; `--readers`, its three places with the
  comparison readers and whether the copy reader would take the door („Ranked 1st, 1st and 3rd; a
  fourth would try it"); and `--weak`, in a few plain words, what its first screen left unsaid to
  the copy reader, where it did not pass; else what held that reader back; where nothing did, the
  doubt left with a comparison reader who ranked it first; where none did, what made one close it;
  with none of these, the flag is left out. Look at the picture before it is linked: a line cut
  off or a word of the run's own in it is mended in its file (a picture box's sentence aside,
  which is the run's). Before each time the question is asked it is drawn again from the files as
  they then stand, as `messages-2.png`, then `messages-3.png`; a new round's arguments get files
  of new names.
- **The message** goes out as soon as the arguments are in their order, and asks nothing: it says
  that the looks are drawn in the first of them and that the message is picked with the look. It
  holds, in a line or two each and in this order:
  1. what the owner will choose: what the page says, each column a version of its whole text;
  2. the sheet's link line, as `design-harness show` printed it (`docs/engine/steps.md` → 4 → „A
     choice between pictures is made on one sheet");
  3. what the owner may have to correct, only where there is any: each frustration the run drafted
     (3 → „A visitor with no frustration in the facts is given one first"), and each one a version
     answers that the product facts mark „(drafted by Claude, `<date>`)", in full and called a
     guess; in one sentence, the selling points of the material the product facts lack, used by an
     argument or not (3 → „The material"), each in a few words, with the doc they were read in and
     that the build adds them to the facts; and, by its number, each version with a line the
     argument agent finds untrue, which is written again or left out if that version is picked.
     Where no source could be read, that the versions rest on the facts alone;
  4. where there was no voice digest, or its export day is more than `defaults.voice.maxAgeMonths`
     months back, that the versions rest on the product facts and no customer's words, and that
     `/design-harness:improve-site` takes exports of what customers said.

  It repeats no line of a version, links none of the files behind the sheet, and prints no hook,
  note, runner-up or mark. The message before the call links both sheets, this one and the looks'.
- **What the owner corrects or strikes** comes beside their pick, under „Other", or as a word of
  theirs before it. A corrected frustration replaces the draft, the run's own or the facts'; a
  struck one is dropped, and the argument then rests on what a benefit puts an end to. Either way
  the picked argument's lines that rest on it are written again as a changed argument's are (3 →
  „What the owner's words change"); a struck point leaves the arguments' lines as a correction
  changes them. An answer that only corrects or strikes picks no argument: every argument's lines
  that rest on it are written again and the question is asked again, within the stop's three.

**On any other page** no sheet is made and nothing is asked. Once the taken argument's round is
done, step 4 prints its name and what it promises, why that angle was taken, its lines with the marks that
stand, and items 3 and 4 of the message, but for item 3's untrue
lines.

## 5 — Build

**The facts the run found go into the product facts** in the build's commit: a drafted frustration
as the owner left it, in „What the visitor has today, and what they believe", after what that
visitor does today, in the form the section's other lines take, with its mark, or without one
where the owner worded it. A line the facts already held as a draft, which the owner corrected at
the message question, is replaced there by the owner's words, without the mark; one they struck is
taken out. The selling points the facts lacked (3 → „The material") go in „What it does", one
bullet each: the point with the facts that make it believable, then „(from <its file, as the
source's name and the path within it>)"; a point whose gain and facts the file holds already, in
whatever words, is none of them, and a point the owner struck stays out. An Open line for any of
these leaves the facts' „Open" list. The stamp stays, since nothing else was checked, and the
report names the lines, for the owner to correct by asking.

**The homepage's order of the benefits** goes into the facts' „Ranking" too, where it has no line
for the homepage (`- index: …`): `- index: B<n>, B<n>, … (from the homepage built at
/design-harness:create-site on the argument and the look the owner picked, <today>)`, the order in
which the page first states each benefit, read from the hero's headline and lead down through its
sections, by its number in the facts; a headline that states no one benefit is passed over, a
benefit the page never states is left out, and any „None yet" sentence goes. Where the facts hold
an order of the owner's already and the page's differs, nothing is written and the report names
the difference.

**The records are written from the built site**: by the homepage's build `DESIGN.md` whole and
`IDENTITY.md` (`docs/site/look.md` → 3a → „Recorded when the homepage is built"); by any other
page's, its composition in `DESIGN.md` and, in `IDENTITY.md`, its row in „Pages" with what it
argues and its line in „Built so far".

**The implementer** (`docs/site/core.md` → 5 → „The implementer"). On the homepage the picked look
— its card and its coded pair's CSS — and the first screens are the design record: `DESIGN.md` and
`IDENTITY.md` describe nothing built yet and bind nothing. On any other page `IDENTITY.md`'s fixed
core binds, and the composition's screens and card are the design record for everything above it.
A change to the frame is built on every page.

## 7 — Report

- **What was chosen**: the argument, what it promises in one line, and on the homepage the runner-up;
  on any other page the composition too, and the angle it would have taken next.
- **The built page is recorded.** Its first screens and the page itself go into the calibration
  gallery's `approved/` folder with a row each in its `README.md`, committed as
  `docs/site/core.md` → 7 → „What the run files after the build's commit" says.
