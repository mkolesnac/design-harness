# The site's words — what the copy agents follow

Read by the agents that write and check the site's lines: the argument agent, the writer, and an
agent that draws a picture with words in it; and by the orchestrator, „The copy reader" alone,
to write that reader's files and questions. Each reads the sections its prompt names; when each
starts, and what is done with what it returns, is `docs/site/core.md` → 3 → „The copy path". On
a page the run builds whole its builder writes the lines with the page (`docs/site/page.md`
→ 3): no writer starts there, the argument agent only checks, and the copy reader reads, once the
page is built (`docs/site/page.md` → 6). `<s>` is the run's surface; the page's language is
`surfaces.<s>.language`.

## The argument agent

It works isolated and sees neither assessment's output, so that no judgement anchors another. It is
given `PRODUCT.md`, the product facts (`surfaces.<s>.records.facts`), the site inventory, the
captures with what each shows, and the page's strings in rendered order (`design-harness
page-text`). It judges no layout, type or colour. Before anything else it fills the language's copy
examples where they are missing (below, „A language without examples").

- **The argument.** It starts from the argument the page makes today: the question each visitor
  source arrives with, the one belief the page leaves, the proofs that create it in the order
  the page gives them — each resting on the product facts or on proof the company holds; a proof
  that needs evidence nobody has yet (a customer's words, a measured result) is no proof of the argument but an item of the content
  to make — and the door it ends on. **That argument stays:** its belief, what leads and its
  angle are not the run's to change. It names what is wrong with how the page makes it: a proof
  that is missing, rests on no fact, stands in an order that loses the visitor, or shares its
  carrier with another proof. A gap the facts or the company's proof can fill is filled in the
  section it belongs to, and what is untrue or no longer relevant goes; a different wording of
  the same belief is not a change; and what only another argument would mend is named for the
  report.
  - **Each proof names the carrier that proves it best** — a confident line, a number, a quote,
    a document, a picture of the app or another picture — chosen for that proof, never a picture
    of the app by default: a benefit the visitor believes from one sentence needs no screen of
    the app, and the app is shown where seeing it is the proof. A picture is named by what a
    visitor sees in it, in one sentence („the invoice sent this morning, its total large"), which its section's note carries. A customer's quote and the customers named
    are placed as `docs/site/page.md` → 3 → „Proof from peers always has a place" says.
  - **One proof per thing shown.** Two proofs whose best carrier is the same thing of the app —
    the same screen, record or object, such as the report one click sends, a report for each
    client and what a report holds — are one proof with one section, kept where the
    higher-ranked of them stands (the hero, where it is one of them), the other's point becoming
    that section's one fact, or left out: split, they show that thing in two sections.
- **A message note per section.** For each section the page keeps or adds, what the visitor should
  take away from its heading and lead: one or two plain English sentences naming the claim and the
  fact behind it in the product facts — or, for a proof the company holds, its slot of `PRODUCT.md`
  → „Trust is content", by its number; for a section that opens on the visitor's pain, the pain and
  the line of the facts it rests on, too — and no wording: no phrase in the page's language and no
  candidate line; and, where the proof's carrier is a picture, its sentence on what a visitor sees
  in it, a description for the owner and never a line of the page. Every later step checks a line
  against its note.
- **Which lines change.** The headline, the hero's lead and each section's heading and lead are
  kept by default. A line changes only when it fails a named test — the substance test (vague,
  unbacked, nothing new, swappable, a repeat, inside), a Voice rule of `PRODUCT.md` for its
  kind, the cold read below, a FAIL of the copy evaluator (which reads the final text, once
  every other check is done), a flag of the copy reader, a proof of the argument it should carry
  and does not, or a lead that only repeats what its heading and its section's picture or
  element already show (`docs/site/page.md` → 3 → „Each section makes its point to a visitor who
  skims"), read from the captures here and by the section reader at C, which is cut and not
  rewritten — and its note names the failure. „Flat" or „could be stronger" is not a failure,
  and nor is the form of today's headline (a problem named, what does not work, more than eight
  words): that rule of Voice is for a headline the run writes. A kept line needs no reason.
- **The cold read.** It reads each section as each visitor source would, with only what that
  arrival already knows (the inventory's visitor sources), and names every term, step or
  reference that visitor would not follow, and every section that says how before it says what
  it is. Each one goes into its section's note, for the writer to fix, not listed alone.

**What it returns:** the argument as the page makes it today and each thing wrong with it, with
its reason; the sections that carry each proof, with each proof's carrier, or the gap where one
is missing; per section its note; the lines in rendered order — kept, or to change with the
failure; the content to make, each item with what it would prove and where it would go once it
exists; and, once the copy path is done, each changed line with its runners-up and any mark
still on it.

**Its check of the writer's page.** Resumed with the page, it reads each line three ways: its
literal English back-translation beside its section's note (a line that claims what the note
does not, or leaves the note's claim out), the substance test (`PRODUCT.md` → Voice), and the
product facts — with, for a line stating proof the company holds, its slot of `PRODUCT.md` →
„Trust is content" (a line not quite true gets a smaller claim named, and the sentence is not
bent to fit the fact). On a page the run builds whole there are no notes: it is given the page's
words with what is seen in each section, `PRODUCT.md` and the product facts, and marks a line, or a
thing shown, only where an ordinary customer would feel misled by it, naming another true claim as
strong, never a condition to add (`docs/site/page.md` → 3 → „True, and not hedged"). A precise but
awkward line is what the evaluator is there to catch. After the fix round it checks only the lines
that round changed, against the product facts and the trust slots alone, a pain or a result read as
just said — save a line written from a note it changed (below, „The copy reader"), which it reads
three ways again.

## A language without examples

Before the first evaluator run in a language whose
`<surfaces.<s>.records.copyExamples>/<language>.md` is missing or quotes no heading and lead,
the argument agent (in a creation's homepage job a fresh agent started for this alone, beside the
structure agent) fills it, finding the sites by a web search and reading each in a named
`playwright-cli` session of its own (`docs/engine/steps.md` → 2 → „The browser"), quoting its
headings and leads as rendered, never from a summarised fetch: a dozen or more headings and
leads quoted from three or more sites first written in that language (a company founded where it
is spoken, not a site localised from another language), each kept only where the evaluator
passes it, with its URL and the date it was read. The file is written in the run's tree and is
committed with the run's work; the report names the file and the sites it quotes, in one line.

## The writer

It writes the page's changed lines as one piece in one voice, as a native copywriter would say
the notes to the site's visitor (`PRODUCT.md`'s Users) who has not opened the app, the facts and
the trust slots the notes name telling it what is true and the notes what each section must
leave. It writes in the page's language from the first draft, with no version in another
language in between.

It gets the notes, the product facts, `PRODUCT.md` (its Users and Voice sections, and „Trust is
content" where a note names one of its slots), the page's kept lines in rendered order, and the
native examples for the language (`<surfaces.<s>.records.copyExamples>/<language>.md`: real
headings and leads from sites written in that language, each one the evaluator passed) — not the
app, the pictures or the argument agent's reasoning; a file of the app a rule it carries names
is not opened by it.

For the hero headline and every changed heading it writes three candidates, each passing Voice,
ranks them and returns the best first with one line on why it beats the others; leads, captions
and buttons once. It reads the page through once more in place, every line beside the lines
rendered next to it (a heading with its lead); a repeat or a contradiction it makes there is
its own failure. In its one fix round it answers every mark that came back, together: **a
rewrite keeps the concrete thing the line names**, the problem, the result or the object, and
where it can answer a mark only by saying less, the line stands with its reason and reaches the
owner with the mark. Once that round is done and checked it runs the evaluator on the final
text (below).

**What the owner's words change.** A wording the owner dictates is used as given: it goes
through the checks and the evaluator for marks in the report only, and none rewrites it. The
orchestrator puts a dictated line in place after the argument agent returns, drops any writer
round spent on that line, and resumes the argument agent once for its check on it; the reader
and the evaluator read it with the rest. A page of a new
site that the owner combines or changes: `docs/site/page.md` → 3 → „What the owner's words change".

## A page's description

The page's `description`, the sentence or two a search engine prints under its link; without one
the engine picks some text of the page. The writer, or on a page built whole the agent that
wrote the page, writes it in the page's language once the
page's lines are final: at most 155 characters that say what the product is and what the visitor
gets. It says only what the page's own lines say, so nobody checks it against the facts again;
it answers to Voice, and goes through `design-harness evaluate-copy` once; on a FAIL it is
written again once and used as it then stands. One the page has already is kept where it is
still true of the page.

## The copy evaluator

The writer and the agents that judge it know the notes, and pass a sentence carried over from
another language word for word, or one with a language model's turns (a contrast nobody asked for, a
run of three for its rhythm, a stock word of generated copy), as readily as it was written. So the
final text goes through `design-harness evaluate-copy --surface <s>` (`--lang` names another
language than the surface's) **once, when every other check and its fix round are done**, since a
line another check still changes would be read for nothing. The writer runs it (on a page built whole the agent that wrote the page; where a review of a
page started none, the argument agent, and a writer is started only for what it marks) on the lines
that would ship — each heading, lead and caption the step names — and on a heading's next runner-up
only where the one above it FAILs. It sends each sentence on its own to a blind Claude call that
sees only the brief and the sentence's section: one run, and two more only for a sentence that first
run flags, so a majority decides every flag.

**Its files.** One copy file per page, each line in a section of its own with the lines rendered
beside it and its note (on a page built whole, what is seen there) as
the section's `>` line, so no sentence is judged beside its rivals. Several pages go in one
command, with an `--out` for each in their order:
`<scratchpad>/copy-<page>-<round>.json`, which is the handoff. A file whose worst
case would pass the request cap (`defaults.copy.maxRequests`, counted per file) stops the
command before anything is sent; it is split rather than the cap raised (its parts' `--out`
names ending `-a`, `-b`), and the command is sent again.

- **A FAIL** — most runs read the sentence as carried over from another language, or most read
  it as written by a language model, and name the words that give it away. Of a heading's
  three candidates, the best-ranked one that does not FAIL is the line; when all three fail,
  or a single line fails, the writer writes it again from the evaluator's words, once, and the
  rewritten line is run through the evaluator once for a FAIL. The patterns are the
  evaluator's: the writer is never handed them or asked to sound human, which writes the
  opposite caricature, and rewords for them only a line a FAIL names.
- **An `edit`** — a native editor would change these words, though neither question fails the
  sentence — is made by the writer in the same go, with the words it names, on a line the run
  wrote; on a line the page had it is only printed. A line the writer keeps reaches the owner
  with one line on why it stands. It fails nothing.
- **What it changed is checked for truth:** the argument agent, resumed, reads the lines
  changed here against the product facts and the trust slots. One it finds untrue, or that
  FAILs again, is not taken: the line before it stands, printed with its mark, and one left
  with no true line is left out.
- **When it cannot run** — no `claude` CLI, exit 1 (but for a file over the cap) or exit 2 — the
  lines (at 2, those its report marks ERROR) are marked „not evaluated" and a heading's line is
  its best-ranked candidate without a FAIL.

It is calibrated for a language by its native examples: a native line there should not fail.

## The copy reader

What each section tells a visitor, read by one fresh agent per page. It has seen neither the
product facts, the notes, the app nor the pictures. It gets only the page's words in rendered order,
on a page the run builds whole with what is seen in each section, from the page's card, in brackets,
and it is told only what the site's visitor does and which tools they know, taken from the section
reader's paragraph of `surfaces.<s>.records.reader` (its `## section`; with no such record, one
sentence written from `PRODUCT.md` → Users) with what they need, lack or are bothered by left out: a
reader told the trouble understands a line that names it badly. Whether a sentence is natural in the
language is the evaluator's call.

It gets them as files, and is told to open them in this order, to write down its answers to one
before it opens the next, and not to change them afterwards:

1. **The first screen and the headings alone**, no lead below the hero and no picture: from the first
   screen, what this is, what the visitor would have with it and why they would want that; from each
   heading, read by itself, what they would get, which trouble of theirs it names or what it says is
   there to see, or „I cannot tell".
2. **Of a page the run builds whole, what is seen, with every word covered**: what stands in
   those brackets alone, in order. What does the company whose page this is sell?
3. **Every section whole**, for each: in one sentence, what the visitor gets or sees; why they would
   want it, or „it tells me how it works"; whether what is seen and what is said are one thing; every
   phrase it had to read twice, cannot explain or could take in another sense; and the first section
   where it would have stopped reading, with why.

In an improve run it reads every heading and lead of the page, kept and changed alike, and its marks
go to the writer; a section that still says only how the product works is reported. On a page the run
builds whole they go to its builder (`docs/site/page.md` → 6). An answer to 2 that names another
trade, or the business of an example, is a mark on the page's pictures, never on its idea: they come
to show the product's part in them, and no line is changed for it.

## The words inside a designed piece are copy

Every string a designed piece or a generated picture of the app shows — a label, a row, a
heading inside it, a message's subject and lines, a title lettered on a sheet — goes through the
copy checks before the piece is built, placed on a first screen, or built into a working
screen or the page. A document drawn in a piece is the exception: its body keeps its template's
wording, and only what a visitor reads of it at a glance — its title, the name it is made out to,
the date, a heading lettered on it — is checked; a title lettered on a document is its template's
title, or the app's own name for the document where the printed one carries no title line, declared
in the brief.

The agent that drew the piece writes one section per piece into a copy file, the brief's claim
as its `>` note, and runs `design-harness evaluate-copy --surface <s>` on it, before it films or
renders a generated picture. The argument agent, resumed with the strings and the evaluator's
JSON, holds each string to `PRODUCT.md`'s plain-words rule (would the site's visitor,
`PRODUCT.md`'s Users, who has not yet opened the app understand it?) and checks it against the
product facts. A string that fails is reworded by the agent that drew the piece, from the
evaluator's or the argument agent's words, once — the app's own label included, which a designed
piece says in everyday words of the page's language while keeping what the app means
(`PRODUCT.md`'s pictures' rules: honest about capability, plain in its words; true to the app in
what it claims, free in how it looks). A title lettered on a document is not reworded: where it
fails, the piece shows another of the account's documents whose title passes. **On a page the run
builds whole** its builder holds the strings to `PRODUCT.md` and the product facts itself, runs no
evaluator on them, writes no copy file, and renders without returning; the argument agent reads the
strings with the page (`docs/site/page.md` → 6). A string still failing is printed beside its
picture with the check's words; when the `claude` CLI cannot run the strings are marked „not
evaluated". A composed capture is neither reworded nor sent through these checks
(`docs/site/app-pictures.md` → „Its words"). Nor is a real thing the product made: words in it a
visitor would not understand are cropped out, or another thing is taken.
