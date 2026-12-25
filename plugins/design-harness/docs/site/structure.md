# The site procedure — the structure and the page queue

Read by a creation's `homepage` job (`docs/engine/create.md`), after `docs/engine/steps.md` and
`docs/site/core.md`. It settles which pages the new site has and what each carries, before the
homepage is argued, says what the homepage's build makes of that structure, and gives the creation
the list of pages still to build. It joins the steps of those files under the same numbers.

## The structure pass — which pages the site has, and what each carries

Joins step 3. **The structure is never asked**: a new site has no public address to lose and no
visitor used to its pages, so a wrong page set costs a later change, not a visitor.

- **What it reads of the craft bar.** The capture agent, at step 2, reads each craft-bar site's
  page set from the header and footer of its homepage in the run's craft-bar snapshot
  (`docs/site/core.md` → 2b, item 7): how many pages the site splits its product across, and
  whether its homepage carries the product or sends the visitor elsewhere for it. It returns them
  first, before the rest of the craft bar's reading, since the structure waits for nothing else.
  With „The craft bar" empty there are none, and the structure rests on the records alone.
- **The structure agent** starts once those page sets are back, isolated, seeing none of the other
  agents' output. Prompt: `PRODUCT.md` (Users, Product Purpose with the one-subject rule,
  Positioning, „Trust is content" and „Capabilities and Constraints" → „Who runs the site"), the
  product facts (`surfaces.<s>.records.facts`: the benefits and their ranking, what the visitor
  has today and believes), the craft-bar sites' page sets, `docs/site/page.md` → 3 → „What convinces
  a buyer of such a thing" (it opens no site for it), `docs/engine/methods.md` → „The way
  around" (its navigation patterns, taxonomy, labels and wayfinding), and what the owner said
  about the site's pages, where they said anything.
- **What it asks of every page** it would give the site: would a visitor arrive at it on their own
  — from a search, an e-mail, a shared link, or a navigation label naming a question they have (a
  named topic, a free tool and a reference entry are searched for; a page listing other pages is
  not); does it carry something the visitor needs that only this page carries; does it pass the
  one-subject rule. A structure is built from the proof the company holds: a trust slot
  `PRODUCT.md` marks absent gets no page and no navigation item of its own, and a page whose only
  content would be proof the company lacks is not proposed (`docs/site/records.md` → „Trust is
  content"); who runs the site may have a page of its own, set where a visitor looks for it, never
  as a proof. A page that only lists other pages earns its place where visitors arrive at it or
  where it compares what no single page can.
- **What it asks of the site as a whole:** how many pages the site's visitor (`PRODUCT.md` →
  Users) opens before meeting the argument's leading proofs; whether the homepage carries them, as
  what convinces a buyer, or sends the visitor elsewhere for them; whether the pages split the product the way the visitor
  thinks of their own work or the way the app is built; whether pages that share one layout differ
  in what they prove.
- **It returns** two or three structures for the site, ranked by the outcome `PRODUCT.md` names.
  They differ in what the homepage carries and how many pages the product is split across, not in
  their labels alone. Each is a site map — the navigation's items, every page with its path, its
  depth and what it carries, and what the homepage carries —, with what the visitor gains by it
  and what it costs to build and keep.
- **The first in its ranking is taken.** Where the owner has said which pages the site is to have,
  before the argument agent is resumed with the structure, that is what is built: a structure
  among those returned that answers it is taken, and where none does the agent is resumed once
  with their words and what it then returns is taken. The run prints the site map it takes,
  indented (the navigation, every page, what the homepage carries), with what it gains the
  visitor, and the report names it and the runner-up it passed over.

**Where it goes.** The structure is settled as soon as its agent has returned:

- to the **argument agent**, when it is resumed with the hooks, so that the homepage is argued for
  the pages the site will have (`docs/site/page.md` → 3 → „Several arguments");
- to the **looks**, as what the homepage carries and the header's items (`docs/site/look.md` → 3 →
  „B. The language");
- to the **copy path**: the structure's own lines — each navigation label, and the head and the
  lead of every page but the homepage — are written, read and fixed once, together, with the notes
  the argument agent gives for them when it is resumed (`docs/site/core.md` → 3 → „The copy
  path"), by one writer of their own, given what `docs/site/copy.md` → „The writer" lists with those
  notes, whose lines and readings never reach the writers of the homepage's arguments. Step 4 prints
  them;
- to the **build** (below).

## 5 — What the homepage's build makes of the structure

The homepage, the site's look and its structure are built through one plan (the shared step 5 →
„Then route", Route B), so that they land together and the site is in one look from the first
commit:

- **The look on every page's frame.** The tokens, the header, the footer and the close carry the
  picked look, on the homepage and on every other page of the structure.
- **Every other page of the structure exists**, with its frame, its head and its lead, at the
  address the site map gives it, its body still to come: the navigation leads to it, and the
  `page` job that builds it finds the look in place. Pages of one kind (an article, a tag) share
  one body template and one frame.
- **`IDENTITY.md` → „Pages"** gets a row per page: the page, its path, what it argues or, where
  its job has yet to argue it, what the structure has it carry.

The plan's brief names `docs/site/core.md` → 5 for the implementer's reading, and the surface's
checks (`surfaces.<s>.checks`) run after each phase, or each group of phases built side by side.

**At step 6** the state list holds each of these pages whole, at the judging and the phone
viewport, so the checks of every built page read it too, and the implementer's detector run takes
its path in `--pages`. Of what they find there, this run mends a certain slip of language, a link
that leads nowhere, a loading target missed, and whatever stands in the frame, which every page
shares. A finding that is only the body still to come is no miss: its own job builds the page and
judges it.

## 7 — The page queue

The report gives the creation, under `FOR THE CALLER:`, the pages still to build: every page of
the structure but the homepage, in the order a visitor needs them, the pages the homepage sends
them to first. Each entry is:

- the page, by its file's name under `surfaces.<s>.pagesDir`, and what the structure has it carry;
- the owner's words about that page, where they said any (something to use on it among them:
  `docs/site/interactive.md` → „When it runs"), verbatim.

Pages that share one body template are one entry. The queue stands in no other record: the
creation writes it into its `run.md` and starts one `page` job per entry
(`docs/engine/create.md`).
