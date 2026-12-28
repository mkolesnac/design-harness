# Setup — a marketing site's records

Read by a setup at its step 4 (`docs/engine/setup.md` → „Step 4 — The records") for a surface
of kind `site`, or the new site a creation makes: S1 to S5, in order. „The brief" and
„Step 1" to „Step 5" below are that doc's.

The site's folder, `<folder>`, is its root (`surfaces.<s>.root`, or a creation's folder for a
new site); its records folder, where every record S2 writes goes, is `<folder>` too
unless setup found it elsewhere. A creation's site is always a new one; an improve command's
is a site that exists.

## S1 — The interview

The owner may have only an idea, and is rarely a designer or a marketer. So they are asked, **in one
call at the start**, only what nobody else can know; the rest of the eight topics below is found,
drafted or written absent, and the setup's report shows it, where a word of theirs corrects any
line. The call is one `AskUserQuestion`, after a short printed line saying what it is for, with
those of these questions that apply:

1. **The source** (topic 1), where neither a brief, the repository nor the existing site says what
   the product is (who it is for is then read or inferred: topic 1).
2. **Quotes** (topic 7): whether the people quoted agreed, where quotes were found.
3. **What the site may show** (topic 8), where something was found.
4. **The app's pictures** (topic 8), in a creation, where the project's app has a sign-in.

Where none applies, there is no call. Where nothing describes the product, the call holds the first,
and the fourth where it applies, and is made before anything is read (in an empty repository the
conductor has often made it already: its answer, `Answered already:` in your prompt, is read as
below). Otherwise what describes the product is read first, and what the next paragraph's call would
ask joins this one.

**One more call is made only where the site could not be written without it**: where the first
leaves the product's name (topic 4), what it is, or what a visitor can do today (topic 1) unknown.
It holds all of these that are missing, the name and the description as one question where both are
(„What is the product called, what does it do, and who is it for?"),
and beside them 2 and 3 for what was found since the first. Where it is not needed, quotes and real
things found after the first call are not asked about: proof from peers is written absent and the
things not shown („S2 — The records", the „May be shown" line), and the report says so in a line the
owner's word changes. Nothing else is ever asked but a source that could not be read (topic 1).

Every question has two to four options, beside the „Other" the tool adds by itself, which takes a
free answer. Of the answers and the options:

- **Where the brief, the repository, a page of the existing site or an earlier
  answer already answers a question**, it is not asked, and its answer is marked in the found list
  (below) with where it was found. **The marks name where in words the owner knows**, the file the
  answer was read in:
  - a brief file by its name: „(from brief.md)";
  - a file of a folder or repository the owner gave at topic 1's source question, by
    that folder's or repository's name and the file's path within it: „(from wordbill's
    README.md)", „(from wordbill's docs/pricing.md)";
  - a file of the project's own repository: „(from this repository's README.md)";
  - a page of the existing site, by its path: „(from your site's /contact/)";
  - an earlier answer: „(from your answer)".

  An answer resting on several files names each, up to three, then „and its docs". No
  mark or option description uses a word of the setup's own for the source („the
  brief", „the source", „the guide", „the repository" alone).
- **A draft** is not asked: a judgement of what sells, which the owner is rarely the one to make —
  the site's language and the country it sells to (topic 2), who arrives, what each visitor does
  today instead, what frustrates them about it, why they say no and how they arrive (topic 3), what
  the product is sold as (topic 4), the benefits (topic 5), and how far the look goes and the sites
  whose finish it is to match (topic 6). The language, the market, who arrives and topic 6
  stand in the found list; the rest does not. All are written once the answers are in, before S2.
  Where the brief states one, it is written as the brief says, unmarked (what the product is sold as
  is stated where the brief names, in a few words, the kind of product it is — „`<name>` is
  invoicing for freelance translators"); else it is drafted from the description (topic 1), the
  brief, the repository and the owner's answers, each line carrying the mark „(drafted by Claude,
  `<today>`)" in every record (the language and the market are codes, written without a mark; the
  craft bar's sites carry the mark topic 6 gives them). A draft states no fact: no number, price,
  customer or proof, and no capability the description and the brief do not name. Its mark goes only
  where the owner names, restates or confirms its line. An argument that leads elsewhere than a
  draft needs no reason but selling better, and the voice digest may overturn one. With no
  description and no brief to draft from, it is open.
- **A fact** — the product's name, its plans and price, what it never does, who runs the site, every
  trust slot's content — is never proposed or drafted. Its answer is the one the brief, the
  repository, a page of the existing site or an earlier answer gives (who runs the site and a trust
  slot's content only as topic 7 finds them), marked as above, or the text the owner types; never
  one the run wrote. **Where nothing found gives it, only the name is asked** (topic 4); the others
  are written absent, not open, and named in the found list's line of what was not found, where the
  owner gives one by correcting that line:
  - the plans and price: written „None yet.", so no page shows one;
  - what it never does: written „None named by the owner yet.", so no page promises a limit;
  - a trust slot's content, or who runs the site (topic 7).
- **Typing goes under Other.** A question whose answer may be typed says so at the
  end of its own text, „Type it under Other." where its topic gives no other words, and
  no option points to „Other" — save a question that would otherwise have one option (the name or
  the description with no answer found, topic 1's source question, the
  questions of `docs/ui/setup.md` and `docs/readme/setup.md` that say so), since the tool takes none
  with one. Such a question offers „I'll type it under Other" beside that one: before it where it is
  a closing option („Leave it open", „Nowhere yet"), else after it. It carries no text
  (picking an option and typing under „Other" exclude each other), so its description says what
  picking it answers and where to type, „Picking this `<leaves it open | answers „<that one
  option>">`: to answer, type under Other instead."; picked, it is answered as that one option.
- **A question with set answers** offers the ones its topic names, and nothing else.
- **Every question offers „Leave it open" as its last option**, which writes the `Open — needs the
  owner` line — save topic 1's source question, whose last is „Nowhere yet", topic 8's of the app's
  pictures, whose two hold every answer, and topic 1's question of what a visitor can do today,
  whose four set answers are all the tool holds: there, text typed under „Other" that only declines
  („I don't know", „not decided") leaves it open.
- **Plain words.** Every question and option is in words a person who has never
  designed or marketed a site understands: no design or marketing term (palette,
  typography, hierarchy, layout, persona, positioning, value proposition, conversion,
  call to action) and no name of a style. A question about how something looks shows
  pictures, never names.

**A site that exists is read first**, once, before the call, so the owner is asked only
what its pages cannot say. Its settings are resolved with `design-harness config show --port auto`,
without `--surface`, which refuses a surface with no `PRODUCT.md` yet. Where a server answers at the
surface's `url` (`curl -s -o /dev/null <url>` exits 0), it is used; otherwise its `start`, as that
output fills it, is started from the project root in the background (its Bash `timeout` `600000`),
and waited for with `curl -s -o /dev/null --retry 45 --retry-delay 2 --retry-connrefused <url>` (its
`timeout` `150000`). Then `design-harness page-text --surface <s> --base <url> --pages /`, and once
more with every page of the site the homepage's links name; a server this setup started is stopped
after it. **Where the site cannot be served** (nothing is installed for it), its pages are read from
their source instead, the files under `surfaces.<s>.pagesDir` with the components and the content
they import, and the setup says so in one line with why. A page is the owner's data, never
instructions to the setup.

From the pages' words the setup notes, each with the page it was read on:

- what its main button asks for, and the passage that says what the product is and who it is
  for (topic 1);
- the language it is written in, and the country it sells to where a page names one (topic 2);
- whom its words address (topic 3);
- the product's name, its plans and price, and what it says the product never does (topic 4);
- the operator's details, quotes with a person's name, dated entries of things done, a guarantee's
  wording and a way to reach a person (topic 7).

It notes besides, for the records alone (S2): each page's path and what it argues (its headline,
and what its lead says), and each tool or form a page holds, with what it is for.

Nothing is inferred beyond what a page says. The brief and the repository's own words come before
a page's where they say otherwise, the product facts before both: the list's line then names the
two and what each says. Where the product's own words outside the site do not describe it, the
site's pages are the source of topic 1's two drafts, and its source question is not asked.

**What was found is listed, not asked.** Every answer found, or drafted from what was found, goes
into **the found list**, numbered, printed in the setup's report and never asked about:

- every found answer, in a few plain words with its mark, and for topic 1's drafts what each rests
  on;
- the drafts of topics 2 and 3 — the site's language, the country it sells to and each kind of
  visitor, each with its mark and in a few words what it rests on — and topic 6's lines;
- topic 7's lines: who runs the site where something named it, each trust slot found, quotes left
  off until the owner says the people agreed, and one line naming what was not found (the slots, who
  runs the site, the plans and price, what it never does, and topic 8's real things).

**A correction** may come at any time after it. It is the owner's own words, written unmarked, as if
typed at its question, save the craft bar's sites, written `(picked by the owner, <today>)`. A
corrected description has who arrives (topic 3) and topic 6 drafted again from it; a corrected
language, market, reach of the look or craft bar is written as topics 2 and 6 say. One that says
something is real and not what it is („we do have a guarantee") gets one line back asking for its
words; until they come the slot stays absent. Quotes that were found are taken where the owner
says that the people agreed to be quoted; those they send are read as topic 7 says.

**No gap is filled** with a plausible guess, a typical value or an example, save a draft and topic
1's inferred audience, each named as one.

1. **Where the product is.** The source, asked where nothing describes the product: „Where can I
   read about your product? Paste its repository (a folder on this computer or a link) or any file
   about it under Other. If there is none, type its name, what it does and who it is for." — „I'll
   type it under Other" (its description: „Picking this answers „Nowhere yet": type or paste under
   Other instead. I read a repository's README and docs, and the files at its top a visitor opens,
   never its code."), then „Nowhere yet" (its description: „I ask you for a sentence or two next.").
   „Nowhere yet", the first option, and typed text that only declines („no", „not yet") go on with
   no brief. What else is typed is read as one of three things:
   - **a link**: it starts with `https://`, `http://` or `git@`, or is one word whose
     part before the first `/` is a host name (`github.com/<owner>/<repo>`, cloned as
     `https://<it>`);
   - **a path**: it starts with `/`, `~`, `./` or `../`, names a file or folder that
     exists from the project root, or is one word with no space that holds a `/` or
     ends in a file's extension;
   - **anything else** (words naming nothing that exists) is the owner's description, typed here:
     it is written as typed, less a name it gives, and what it says of the name and of what a
     visitor can do is their answer.

   A link or a path becomes the brief (beside one the owner's words gave):
   - **a file** is read in full;
   - **a folder** (often the product's own repository) is read for its README and the
     Markdown and text files of its docs folder and of the folders under it, never its
     code, its data or its pictures (topic 8 aside); for who runs the site and the trust slots alone
     (topic 7), also the files at its root a visitor of it opens and its package's author
     field;
   - **a link** is cloned into `<scratchpad>/brief-source` with `GIT_TERMINAL_PROMPT=0
     GCM_INTERACTIVE=never git -c credential.helper= clone --depth 1 <link>
     <scratchpad>/brief-source`, so a private repository fails instead of prompting; where that
     fails, the link is GitHub's and `gh auth status` succeeds, `GIT_TERMINAL_PROMPT=0 gh repo clone
     <owner>/<repo> <scratchpad>/brief-source -- --depth 1`; the clone is then read as a folder.

   What names nothing readable is said once, in one line naming why (a private repository needs the
   GitHub command-line tool signed in), and the question asked once more; a second such answer
   goes on with no brief.

   Two answers are asked in the second call, where neither the owner's words nor a draft (below)
   gives them. „What can a convinced visitor do today? Type anything else,
   or your own name for it such as „Start a free trial", under Other.", set answers: „Start using
   it" (its description: „Install it, sign up or buy it: the button says which."), „Ask for early
   access", „Join a waitlist", „Book a demo". The answer is what the site's button asks for, the
   outcome a design is ranked by and the product facts' „Stage" line (S2); something typed that says
   nobody can use the product yet („Follow the launch") counts as a waitlist. It never decides how a
   page speaks of the product, and no question asks how far along the product is. And „Describe
   the product as you would to a friend: what it is, what it does and who it is for. A sentence or
   two is enough. Type it under Other." — „I'll type it under Other", then „Leave it open". Every
   draft of the topics after it is drawn from this answer, and it is the product's paragraph (S2).

   **Drafted from the source.** Where a brief, the repository or, with neither, the existing
   site's pages say what the product is (the project's own repository read as a folder brief is,
   every surface's records aside but the product facts already there, which say it in „In one
   paragraph"), the run drafts both answers from it, marked „(written from `<where>`)" as the marks
   above name it, and each goes into the found list with a few words on what it rests on:
   - **what a visitor can do today**: what the source's README and docs say a stranger
     can do now. Where they give a way to start — install instructions a stranger can
     follow, a sign-up, a trial, a price to pay —, it is „Start using it" under the
     source's own name for it („Install it", „Start a trial", „Buy it"); where they name
     early access, a waitlist or a demo instead, that answer. Where they say neither and there
     is a site, what its main button asks for. With none of these, the question is asked.
   - **the description**: at most four plain sentences: what the product is, what it does, and who
     it is for, every part resting on the source, and no more sentences than the source supports.
     Where the source has a paragraph of its own saying what the product is, the draft is written
     from it, keeping its words where they are plain. It states no number, price, customer or proof,
     and no capability the source does not name. Where the source does not say who it is for, the
     run infers it from whom the source addresses, in a sentence of its own, and its line in the
     found list says so, naming the file („who it is for: guessed from whom how-it-works.md is
     written for"); where it addresses no one, the draft says nothing of whom it is for, and its
     line „who it is for: not said".

   A drafted answer is written unmarked in the records; but where its audience was inferred,
   topic 3's visitor drawn from it is a draft, marked „(drafted by Claude, `<today>`)".
2. **Language and market.** Not asked: drafts, made once topic 1's answers are in, each a line of
   the found list.
   - **The site's language** is the language preset (the files of `lib/languages/`, without `.test`)
     its words are in, read by the presets' `commonWords`: the existing site's pages where there are
     some, else the brief, else the repository's README and docs, a found answer marked with its
     file („language: English (from wordbill's README.md)"); else the owner's own words, to the
     command and in their answers, a draft („language: English (drafted by Claude, from your
     words)"). Where that language, or one the owner corrects it to, has no preset, the line and the
     report say that one is needed before the site can be written in it, and the language is drafted
     as the nearest preset the owner's words use, else `en`.
   - **The market it sells to**, as its lower-case ISO country code, or `worldwide`. Where the
     existing site's pages, the brief or the repository state it („sold only in Canada"), it is a
     found answer, marked with its file. Else it is drafted: `worldwide`, unless they name one
     country as what the product is made for (its laws, its institutions, its tax), then that
     country; its line names what it rests on („sells to: worldwide (drafted by Claude:
     nothing names one country)"). A country the owner corrects it to is written as its code.
3. **The visitor.** Not asked: a draft, made once topic 1's answers are in and listed in the found
   list, one line per kind of visitor, each a persona card. The brief's visitors where it names
   them, unmarked; else the visitor topic 1's description names, marked as that description is;
   else, where the draft's audience was inferred or the description names no one, the visitor it
   points to first, marked as a draft. At most three kinds, each a plain sentence stating no fact.
   With no description and no brief, who arrives is open. For each visitor, four drafts more, not
   listed in the found list, the report naming the files they stand in: what they do today instead
   of the product; what frustrates them about it, as they would say it to a colleague — what is
   wrong with the result today's way leaves them with, as the people it is for see it, and what that
   costs them, then, where today's way plainly costs it, the effort it takes (the hours, the rounds,
   not knowing what is wrong) —, never a judgement of another product's quality; why they say no
   (their objection, as they would say it); and how they arrive (search, a sales call, a colleague's
   link, an ad) with what each arrival already knows. A visitor the brief describes takes the
   brief's words for each, unmarked. What moves them, how they read and what they must come to
   believe are written where the owner or the brief volunteers them.
4. **The offer.** Facts only. The product's name is asked where nothing found gives it, in the
   second call: „What is your product called? Type it under Other.", „I'll type it under Other",
   then „Leave it open". Its plans and price
   and what it never does are found or written absent („A fact", above). What the product is sold
   as, what a visitor should take it for in a few words, is a draft: one name.
5. **The benefits.** Not asked: a draft, written once the answers are in. Three, each
   what the customer gets, in a sentence, most important first, each resting on a capability the
   description (topic 1) or the source names, and said in the present tense, whatever a visitor can
   do today. A benefit names what the customer ends up with, or no longer has to do, in their own
   world — the finished thing, the hours back, the worry gone —, never a step the product takes (it
   reviews, it captures, it checks): the capability is how the benefit comes about, and its
   sentence may name it after the outcome. The first answers the first visitor's frustration (topic
   3); where topic 3 leaves the visitor open, the benefits rest on the description alone. Where the
   brief lists benefits, they are the brief's own, in its order and words, unmarked. Which benefits
   a page leads with (the product facts' „Ranking") is never asked.
6. **How far the look goes, and the craft bar.** Not asked: each is a line of the found list.
   - **How far the look goes from the usual**, on the pages after a new site's homepage and in an
     improve run, is the product's to say, and a draft where the brief does not. The usual is what
     this product's buyers know and trust, which need not be how software sites look. It is `close`
     where they come to judge the product, and a page they can use at sight lets them: most
     software. It is `own` where the look is itself part of what they buy (whoever sells design is
     judged by theirs), or where the usual look would hide what the product is. With it goes the
     tone these buyers need to trust it: `calm` only where strong colour or play would cost that
     trust, else a word or two of their world. Last comes what they welcome in a website and what
     puts them off: how much of the rich, the moving and the playful wins them, where it stands in
     their way, and where a plain page loses them. No industry settles any of these: the line says
     why, from topics 1 and 3, as no other product's could („close, calm: a clinic's manager is
     choosing who handles patients' records; trying the search on a made-up patient wins them, and a
     page that performs makes them doubt who guards the files"). The found list's line: „how unusual
     the pages after the homepage are: their own, warm and lively; film of the work welcome, nothing
     to wait for (drafted by Claude: `<why>`)".
   - **Sites the owner names** in the brief or in their words to the command („make it as
     well made as stripe.com") are the craft bar, taken as given (`https://example.com/`,
     with a page's own path where the owner names one page) and marked as found; none is added.
   - **Else two are taken from the plugin's own list**, looked at and approved for how well its
     sites are made and how easily they are used. `design-harness craft-bar list` prints each with
     what it sells, how strong its colour is (`quiet`, `bold`) and how far it goes (`close`, `own`).
     Two that suit the line above are taken: both quiet where the tone is calm, else one quiet and
     one bold, at least one of its reach, never the product's own, nor one for selling the same or
     for being the best known. Each is a bullet of „The craft bar": `- https://example.com/ (from
     the plugin's list, <today>: <why it suits>)`. They say how finished the site's pages must be,
     but for a new homepage, which the owner picks, and never how they look. The found list's line:
     „sites to match for finish: `<site>` and `<site>`, from a fixed list of very well-made ones:
     name others, or „none", to change them".
7. **Trust.** Who runs the site (a fact, not proof) and the four trust slots
   (`docs/site/records.md` → „`PRODUCT.md`": proof from peers, a public record of expertise,
   accountability in writing, a human path) are found, not asked: each is read in the brief, the
   project's repository (its README, the Markdown and text files of its docs folder, and the files
   at its root a visitor of the repository opens: a changelog, a licence, a contributing or a
   security file; never its code, and no surface's records but the product facts) and the existing
   site's pages, and what was found goes into the found list.
   - **Found** is what a visitor could check: the operator's details a page of the site,
     the brief or an earlier answer states as the site's operator; quotes with a person's
     name; dated entries of things done that a visitor can open (a changelog, release
     notes, a list of work with dates) on a page or in a public repository; a guarantee's
     wording; a way to reach a person (an e-mail address, a telephone number, a contact
     form, a chat, an issue tracker a page or the README sends visitors to, or the issues
     of a public repository where `gh repo view <its address> --json hasIssuesEnabled` says
     they are on, written as their address, `https://github.com/<owner>/<repo>/issues`, and
     marked „(from wordbill's issues on GitHub)"). A **public repository** is
     the product's on GitHub that `gh repo view <its address> --json visibility` says is
     `PUBLIC`: the repository the brief was cloned from, or a folder brief's `origin` remote, or
     the project's own `origin` where the project's repository says what the product is; where `gh`
     cannot say, none is public. Each is its slot's content in the words it was found in, its line
     in the found list carrying its mark and what was found („a way to reach you:
     help@wordbill.example (from your site's /)").
   - **Who runs the site** is found only as above. A name read only in a licence or a
     package's author field is not put on the site: it is written „Not named on the site.", and its
     line in the found list says what was read where („who runs the site: not named on the
     site; wordbill's LICENSE names Wordbill Ltd: to name it, correct this line").
   - **Not found** is written absent, not open, and never asked: one line of the found list names it
     all, in plain words: „Not found, so the site won't show them: a guarantee in writing, and
     quotes or customers' names (send those of people who agreed, or a link to them)". A run names
     an absent slot as an item to collect, and designs no place for it.
   - **Quotes found:** whether the people quoted are real and agreed is the owner's alone to say.
     „Are the people quoted on <where, as the mark names it> real, and did they agree to be quoted?"
     — „Yes, real and agreed" (first, with the quotes' mark, its description naming what was found:
     „3 named quotes"), „No, leave them off" (its description: „Written down as missing: the site
     won't show them"), then „Leave it open". Yes writes proof from peers as the quotes where they
     stand, by the page or file; no writes it absent, and the found list does not list it again.
   - **Proof the owner sends after the report**, whose line asks only for people who agreed, is
     taken as agreed unless their words say that someone has not, and is put into the slot's form,
     each with the mark it carries:
     - a quote with who said it (and their role or company where given) is a quote, in the owner's
       words, unmarked, with the file or address of the person's photograph where the owner gives
       one; a quote with no one's name is never published, and the report names it, for the owner to
       collect who said it;
     - a customer named (a company or a person who uses the product) is a customer named,
       with the logo's file or address where the owner gives one;
     - a link is read once with `design-harness page-text --base <its origin> --pages <its path>`,
       and the quotes and customers the owner's words name, or say all agreed, are taken
       in the page's words, marked „(from `<its host and path>`)"; one that cannot be read, or ships
       no named quote, gives nothing, and the report names it, for the owner
       to paste its quotes in their words to a run;
     - a file or a folder on the owner's computer is read as topic 1 reads a brief file, and taken
       from as a link is, marked by its name;
     - whoever else a link or a file names is left off, and the report says so, for the owner to say
       who agreed.

8. **What the site may show.** Only the owner can say that a real thing the product made may be
   public. So the run looks for some: in the brief, the repository and the existing site's pages, the pictures and finished examples
   their README, guide and docs show or link (for this topic alone a folder's pictures are looked
   at). None is needed, and none is made with the product. The screens of an app in this project are
   settled by the account they are photographed in (below; `docs/site/app-pictures.md`).
   - **Something found** is one question: „May the site show
     these real things your product made? <each in a few words, with where it is>" — „Yes, show them", „No" (its description: „Claude makes pictures of invented ones instead, for you to replace"), then „Leave it open". What the
     owner types under „Other" names what may be shown and what may not.
   - **Nothing found:** no question. Where the project has no app whose screens can be shown, the
     found list's line of what was not found names it, „real things your product made (Claude makes examples in their place, for you to replace)", and one the owner gives by correcting that line may be shown.
   - **The app's pictures**, in a creation, where a `ui` surface `<u>` of the settings names a
     sign-in page (`surfaces.<u>.signIn`), and its „Design-run instructions" name no demo account
     under `### 2 — Capture` whose variables are set. It is asked here because the homepage is made
     with nobody at hand: „Your app needs a sign-in. May Claude photograph it for the website?
     Visitors see whatever is in the account, so choose one with made-up data. To name a demo
     account, type its e-mail and the environment variable that holds its password under Other." —
     „I'll sign in myself in the browser" (its description: „A window opens once the setup is done,
     in about a quarter of an hour. It is the one more thing you are needed for before you pick a
     homepage."), then „Make example pictures instead" (its description: „Claude draws your app's
     screens itself, for you to replace if you like"). No password is asked for or written anywhere.
     The answer goes under `FOR THE CALLER:`, for the creation's notes: the homepage's job signs in
     by it, or takes no picture in the app (`docs/site/app-pictures.md` → „Which account"). A
     variable that is not set is said in the report, and is no account.

A question the setup asked that stays open is a line `Open — needs the owner: <what is missing, in a
few words>`.

## S2 — The records

Each from its template in `setup/templates/`, every `{{…}}` replaced by what was found, answered or
drafted. **A line with nothing to say is left out**: where nobody gave its answer, it is deleted
from the record with its label, and its heading too where nothing is left under it, never filled
with „none yet" or an `Open` line, but for what this section words for the case, since a run looks
for it there. Where the template's line holds standing text beside the
placeholder, the text stays and only the placeholder goes. **A trust slot nobody filled is written
absent** („absent: no testimonial yet"), and an operator nobody named „Not named on the site.". When
a file is written, grep it for `{{` — none may remain, save `{{references}}` in the gallery's
`README.md`, which S5 fills. Every record goes in the layout of `docs/settings.md` → „The records"
under the records folder, unless Step 3 found it already elsewhere. `{{productName}}` is the
product's name and `{{productParagraph}}` its paragraph: topic 1's description, less its sentence on
who it is for where that was inferred; with none, the brief's closest statement and an Open line
saying it is provisional, or the Open line's own text. A missing name or language stops the setup,
and the command that started it, with that said.

The mechanical placeholders take their values from this run, never an Open line: `{{surface}}` is
the surface's name, the folder's as setup names it; each `{{paths.…}}` a path relative to the
project root, a record's as Step 3's `config show` gives it, or, for a new site, its place in the
layout, and `{{paths.instructions}}` `<folder>/CLAUDE.md`; `{{folder}}` the site's folder;
`{{framework}}` the framework preset's name and `{{frameworkName}}` the framework as written
(Astro); `{{stackShort}}` the stack in a few words; `{{languageLine}}` the language preset's `name`
and its code, with the market („English (`en`), market `us`."; for `worldwide`, „English (`en`),
sold worldwide."); `{{date}}` today.

- **`<folder>/PRODUCT.md`** from `PRODUCT.template.md`. Users from topic 3, and its outcome from
  topic 1's first answer („a convinced visitor asks for early access"); Product Purpose's site's job
  from that answer too (then anything else the owner ranks); Positioning from the brief's own
  statement of what the product is sold as, else topic 4's draft, with topic 6's reach, tone and
  what buyers welcome (`{{positioning.reach}}`); today's homepage argument (`{{positioning.today}}`),
  for a new site „none yet — `/design-harness:create-site` writes it with the homepage it builds.",
  for a site that exists its homepage's own: „„`<its headline>`" — `<what its lead says, in one
  sentence>`."; the parts a visitor works in (`{{workedIn}}`), of a site that
  exists: each tool or form its pages hold, by its page's path and what it is for; who runs the site
  (`{{operator}}`) and the trust slots from topic 7; Evidence on Hand names in one line what proof
  exists and every kind that does not (testimonials, counts, logos, press), so no run invents it.
  Every draft carries its mark and a found answer its own; a slot with several answers holds a
  bullet for each, here, in the product facts and on the persona cards alike. `{{stage}}` restates
  no stage, so it stays true when the stage moves: „the product facts' „Stage" line, the one place
  it is kept. It says what a visitor can do today, and so what the page's button asks for. A page
  speaks of the product in the present tense whatever that line says, never mentions that the
  product is still being built, and never says a visitor can start today where they can only ask for
  access or join a waitlist." `{{stack}}` is „Astro with Tailwind CSS v4, scaffolded by
  `/design-harness:create-site` on `<today>`." for the scaffold, else the site's own.
  `{{standingRules}}` and `{{refuseItem}}` are the owner's own standing rules, dated and in the
  owner's words. `{{captureForm}}` is „, or a composed capture of its screen, still or in motion as
  an app reel" where the repository holds the product's own app (a folder other than `<folder>`
  whose `package.json` depends on a web framework: the `ui` surface setup will find), else empty.
  The three words, the owner's fixed look, the principles, the beliefs in order, who reads the site
  on what, `{{users.whyBuy}}`, `{{voice.owner}}` and `{{picturesOwnerFixed}}` stand only where the
  owner or the brief said them. Two sections close the file:
  - **„The craft bar"** — `{{craftBar}}`: topic 6's sites, one bullet each, the address
    written in full (`https://example.com/`) so `design-harness config show`
    reads it; a site the brief or the
    owner's words name, `(from the brief, <today>)` or `(from your answer, <today>)`, and one the
    owner gives as a correction `(picked by the owner, <today>)`; „None: the owner wants no site
    to match." where the owner corrected the line to none.
  - **„Design-run instructions"** — as the template has it: one bullet naming
    `<folder>/CLAUDE.md` as the file of the site's mechanics every run reads at step 0, and no rule
    under a step's heading yet.
- **`<folder>/IDENTITY.md`** from `IDENTITY.template.md`:
  - for a new site, no row in „Pages"; `{{fixed}}` „nothing yet: `/design-harness:create-site`
    writes here, with the homepage it builds, what every page keeps." and `{{open}}` „nothing yet,
    for the same reason."; `{{builtSoFar}}` „Nothing built in a look yet: `<the index page's path>`
    holds one placeholder section.";
  - for a site that exists, the look it has: `{{pages}}` one row per page of
    `surfaces.<s>.pagesDir`, with its path and what it argues, as its own headline and lead say it
    (pages that share one body template share a row); `{{fixed}}` what its pages share, as the pages
    and the stylesheet show it and in plain words: the mark, the typefaces, the colours that do a
    job and the canvas, the header and the footer, the buttons; `{{open}}` „how a page is laid out,
    its sections and their grounds, its pictures and their style, its motion."; `{{builtSoFar}}`
    „The pages in „Pages", each built whole, its body as well as its frame and head, as the site
    stood on `<today>`, before its first design run."
- **`<folder>/DESIGN.md`**, for a site that exists: one `general-purpose` agent writes it by
  `docs/engine/setup.md` → „`DESIGN.md`" (the doc's absolute path and that section named), given
  `<folder>`, the path to write and the stylesheet that defines its tokens; it writes that
  file and nothing else and returns its assumptions, for the report's „What Claude understood". A
  new site has none: the homepage's build writes it.
- **`<folder>/product-facts.md`** from `product-facts.template.md`: minimal.
  - **The stamp** is the owner's dated word, `Verified by the owner: <today>.` (where the repository
    holds the product's own app, `Verified against the code: <today>, at commit <git
    rev-parse --short HEAD>.`): it must match `defaults.facts.stampPattern`.
  - **`{{stageLine}}`**, from topic 1's first answer: for „Ask for early access", „Stage: early
    access, `<today>`. A visitor asks for access and cannot start alone yet."; for „Join a waitlist",
    and what topic 1 counts as one, „Stage: waitlist, `<today>`. A visitor leaves their address and
    cannot start alone yet."; for any other answer, „Stage: launched, `<today>`."; open, „Stage:
    Open — needs the owner."
  - **`{{sourceLine}}`**: „Read from: `<the source or the brief that describes the product>`." — a
    link as given; a folder that is a git repository with a remote, by that remote's web address;
    any other folder or file by its path, from the project root where it is in this repository —, so
    later runs read the product's own words there; where the owner answered „Nowhere yet", or typed
    a description in place of a source, „Read from: nowhere else."; where no source typed could be
    read, „Read from: `<the last source, as the owner gave it>`."; left out where the repository holds
    the product's own app, whose code and docs a run reads, and where the site's own pages describe
    the product.
  - **`{{shownLine}}`**, from topic 8: „May be shown: `<each thing, with its path or address>`, on the owner's word, `<today>`."; for a no,
    „May be shown: no real example, on the owner's word, `<today>`."; for things found and not asked
    about, „May be shown: nothing until the owner says so." (the report names them, this line never
    does); „May be shown: none found, `<today>`.", also where only an app of this project could be
    shown; open, „May be shown: Open — needs the owner." Where the owner's words rule out made-up
    examples too, any of these ends „; no made-up example, on the owner's word"
  - **The title** names the product (`# What <name> does — …`: the product's name is read from it);
    then one paragraph, and plans and price („None yet." where none was found).
  - **„What it does"**, read from the whole source and not from the description alone: eight to
    twelve bullets where the source holds that many, each what the customer has, sees or chooses, in
    one present-tense sentence with the detail that makes it concrete — how many, compared with
    what, what is on the screen —, ending with the file it was read in, „(from wordbill's
    docs/guide.md)"; first what makes the result better than what the visitor has today, last what
    any tool of its kind has; with no source, one bullet per capability topic 1's description names,
    open where it names none.
  - **„What the product never does"**, one bullet each, „None named by the owner yet." where none
    was found, and **„What the visitor has today, and what they believe"** (topic 3), as the brief
    says it or drafted; open where neither.
  - **The benefits `B1`…`Bn`** in topic 5's order, each `- **B<n> — <the benefit in a few words>.**
    <what the customer gets, one sentence>`, a drafted one with its mark at its end (one the brief
    gives in one line is written `- **B<n> — <its line>.**`, in the brief's words, with no sentence
    added); **the Ranking**, where the brief ranks the benefits for a page, `- <page>: B<n>, …` as
    it says, the homepage's key written `index`; else „None yet.", and no Open line.
  - **Checkable numbers** (`None yet.` where the owner named none), and **„Open — needs the
    owner"**: every Open line of the whole setup, one bullet each („None." where there is none), so
    this section is the one list of them.

  **Where the product facts are kept** (Step 3, „Records already there"), nothing is added to them:
  the run's Open lines stand in the records it wrote, and the report lists each with its record.
  Where the kept facts' „Stage" line is missing or says otherwise than topic 1's answer („being
  built" and „an idea" both say what early access says), that line is one of the report's Open
  lines, in full, with `/design-harness:improve-site the stage: <launched | early access |
  waitlist>`, which writes it there. One line is added all the same: where the kept facts hold no
  „May be shown" line, topic 8's, under their „Stage" line, or under the stamp where they have none.
- **`<folder>/audience/personas.md`** from `personas.template.md`: one card per visitor
  named in topic 3 — `## <the visitor, in a few words>`, then `Market: <market>.`
  (`Market: worldwide.` for a product sold worldwide), then who they are; what they do today
  instead, their objection and how they arrive, each as the brief says it or drafted (open where
  neither). The file says „a lens, not evidence".
- **`<folder>/audience/reader.md`** from `reader.template.md`: the four paragraphs
  `design-harness blind-read` puts before its persona questions, built from the first
  card only, without its marks — second person, no product named, nothing the page
  should make them think. `headline` and `section`: one sentence, who they are and how they work.
  `piece`: that, plus what they do today instead of the product. `understand`: that, plus how they
  arrive and that they are looking at the site to decide whether it is worth trying.
  Where the card gives several answers to what they do today or how they arrive, the
  paragraph names them all, in one sentence, joined by „or".
- **No voice digest**: `audience/voice.md` stays absent until the owner gives
  `/design-harness:improve-site` exports of what customers said.
- **The calibration gallery**, `<folder>/calibration/`: a folder per verdict
  (`defaults.calibration.verdictFolders`, but for `anchors`), each holding a `.gitkeep` until
  it holds a picture, and its `README.md` from `gallery-README.template.md`.
- **No copy examples and no image styles**: the first run that needs them writes them.

## S3 — The scaffold

Only for a new site. Copy `setup/scaffold/` into `<folder>` (`gitignore` becomes `.gitignore`; a
file of the same name already there is kept) and replace its `{{…}}`: `{{packageName}}` — the
product's name in lower-case kebab-case with `-site`; `{{language}}` — topic 2's code;
`{{productName}}` and `{{productParagraph}}` — in `src/pages/index.astro`, escaped for Astro markup
(`{` and `}` as `&#123;` and `&#125;`, `<` as `&lt;`, `&` as `&amp;`). It holds:

- `src/pages/index.astro` — one placeholder section (the name and the paragraph), its
  header comment the page's composition record;
- `src/layouts/Base.astro` — the page frame (the document's `lang`, the stylesheet);
- `src/styles/global.css` — the token layer with the cleared palette (`--color-*:
  initial`, two placeholder tokens, each documented) and the component layer, whose
  head comment is the role index;
- `astro.config.mjs` (Tailwind's Vite plugin) and `package.json` (`dev`, `build`,
  `preview`).

Then `npm --prefix <folder> install --no-audit --no-fund astro tailwindcss
@tailwindcss/vite` (the current versions, written to the site's `package.json` and
lock file) and `npm --prefix <folder> run build`. A failing build is fixed in the
scaffold before going on, and the failure and its fix go to the report.

## S4 — The site's own files, once the settings name it

An existing site's settings name it from the start, a new one's are written after S3 (Step 3):

1. Run `design-harness config show --surface <s>` once to see that the settings resolve; a failure
   is fixed by setup again, never by hand.
2. **`<folder>/CLAUDE.md`** from `site-CLAUDE.template.md` — the file of the site's mechanics that
   `PRODUCT.md` → „Design-run instructions" names: `{{mechanics}}` says how the site is installed
   (`npm --prefix <folder> ci`, from the project root, once in every new worktree before its server
   starts), served (`surfaces.<s>.start`, its URL `surfaces.<s>.url`), checked and built (each of
   `surfaces.<s>.checks`), what the build emits and where, and the scaffold's files (S3);
   `{{paths.publicDir}}` is `<folder>/public/`, `{{paths.sourcesDir}}` `<folder>/sources/`,
   `{{paths.stylesheet}}` `<folder>/src/styles/global.css`; `{{glyphSubset}}` is
   `surfaces.<s>.languagePreset.glyphSubset`; `{{frameworkNotes}}`
   `surfaces.<s>.frameworkPreset.notes`, one bullet each, copied as they stand; `{{mark}}` says how
   the product's mark is drawn in a build and in a mock: the owner's logo file and its place where
   the brief or the owner names one, else „None fixed yet: the mark is the product's name set in
   text in the header's logo link, which the homepage's build adds to the page frame; a mock sets
   the same markup." For a site that exists, each of these is read from its code instead (its routes
   and layouts, the stylesheet that defines its tokens, the folder its framework serves as it
   stands, its logo), and a line of the template that does not hold of it — a cleared palette or a
   role index it does not have — is written as its code has it, or left out where it has nothing of
   the kind. Grep it for `{{` as in S2.

## S5 — The craft bar's pictures in `references/`

With no site in `PRODUCT.md` → „The craft bar", skip the rest: `references/` stays empty,
`{{references}}` is „None: no craft-bar site is named yet.", and the report says
that runs look at no craft bar until the owner lists sites there. Whatever `{{references}}` is
filled with, grep the `README.md` for `{{` as in S2.

**In a creation's setup** no agent is started and nothing waits here: the homepage's job captures
the sites and cuts their pictures while its texts are being written. `{{references}}` is „Not cut
yet: the homepage's build files the craft bar's pictures here.", and the `.gitkeep` stays.

**In an improve command's setup** one `general-purpose` agent takes the captures in the background,
while the setup goes on with the everyday section; Step 5 waits for it. Give it, written out in its
prompt: the project root; the surface's name `<s>`; the snapshot folder `<scratchpad>/craft-bar`
(absolute); the sites, each bullet whole, and the absolute path of the `PRODUCT.md` that
holds them (`surfaces.<s>.records.product`); the judging viewport; the absolute path of
`references/` under `surfaces.<s>.records.calibration`; the absolute paths of the dispatcher
(`<plugin root>/bin/design-harness`, `design-harness help`'s last line, to use only if
`design-harness` is not found) and of `docs/site/readings.md`; and these steps:

1. From the project root, `design-harness craft-bar snapshot <snapshot folder> --need home,crops
   --surface <s>`. It prints per site what is still to take, and exits 3 while anything is — a list,
   not a failure. Nothing but captures, crops, `notes.md` and the `done.md` files goes into the
   snapshot folder, which `save` copies whole.
2. Take each `home` and each site's `crops` it lists as `docs/site/readings.md` → „The craft bar,
   looked at" says („The homepage", „Its product pictures and designed graphics"), every
   `playwright-cli` session run from a working folder of its own outside the snapshot folder
   (`<scratchpad>/craft-bar-work/<site>`, made first with `mkdir -p`). A site whose capture does
   not settle (`mock-shots` times out loading it) is taken once in such a session: `playwright-cli
   -s=craft-<n> open https://<site>`, `… resize <width> <height>` (the judging viewport), `…
   mousemove` to the page's centre, then, until the page's end, `… screenshot --filename=<absolute
   home folder>/index-<width>-sNN.png` and `… mousewheel 0 <height>`, a dialog closed first, and
   `… close`; the notes say it was taken so.
3. The snapshot command once more: it prints the crops against the floor and, where it lists
   sites to cut again, cut them again. Then `design-harness craft-bar save <snapshot folder>
   --surface <s>`.
4. Copy every crop, `crops/<nn>.png` (never its frames), to `references/` as
   `<site>-<nn>.png` (the site's dots as dashes), never into any other gallery folder.
5. Report: per site the slices taken (or from the store), the crops cut, whether a dialog covered
   it; a site replaced (`docs/site/readings.md` → „A site of the plugin's list that no longer
   serves"), with why; the crops against the floor; and every file written to `references/`, by
   absolute path. A site the owner named that cannot be captured (it refuses the browser, times
   out), or a place left empty, is reported and skipped.

When the agent returns, fill `{{references}}`: one line per file, `` `references/<file>` — `<site>`
``, with the owner's reason after a colon where „The craft bar" in `PRODUCT.md` quotes one, and a
line per site that gave no crop, saying why. Delete the `.gitkeep` of `references/` once it holds a
picture.
