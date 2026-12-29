# Three directions for a new site's homepage

Read by the one agent that plans a new site's three homepages (`docs/site/create.md` → 4). Its
prompt names `product.md`, the folder it writes in (`<folder>`), the pages' names (`<name>`), the
language and whether pictures can be made.

Plan three homepages for this product, the way three good design studios would each answer the same
client: three different sites, each with a look of its own. They need not differ in everything, and
a good idea may serve two of them.

## First, the product

Answered in `<folder>/product-read.md`, a few lines each. All that is known of the product is what
`product.md` and the files it names tell: how it must surely work, or what is known of products like
it, is on no page as a fact, and no headline promises more.

- **What makes someone want it?** Three to five reasons, the strongest first, a line each, and each
  one thing alone: something its buyers hope for, or a doubt they bring to any product of this kind,
  which this one settles. A sum of what the product does is no reason, unless having it together is
  what they want it for.
- **What is there to show?** What its customers have, or can do, in the end, what changes in their
  day, the place and the people, what it makes or holds: for each, what a stranger would see at a
  glance. Screens that are mostly text can be drawn as what they tell, a state, an amount or a
  difference, with hardly a word. What is shown comes from the product or its customers' life, and
  is not a thing that stands for it. Where nobody gave a real example of what is shown, one is made
  up and labelled on the page as one, finished and believable, unless `product.md` rules it out.
  Where the product makes things for others, the subject is what it does for any of them: one of
  them shown large, or the same one all the way down, easily turns the page into that other's site.
  Something abstract may give a page its mood, with nothing in it to be worked out. Where nothing
  shows a point well, words carry it, and type, colour or movement the look.
- **Who are these people, and how do they choose?** Who buys it, and who else uses it or hears from
  it; what their work or day is, how much they know of the technique behind such a product, and
  which words, signs and pictures they read there without a thought, and which the least expert of
  them would have to look up. Do those who decide choose by what they see, by trying it, by a
  number, by trusting who is behind it? What wins them, and what puts them off, in a look as well? A
  stranger, in this doc, is one of these people who has never heard of the product.

## Then each homepage, as a direction

250 to 350 words each, the descriptions of its examples aside, in `<folder>/<name>.md`. Every choice
follows from those answers, and from what the owner fixed. The page speaks at the level of the
people the product is for, neither over their heads nor down to them, in its words, in its typefaces
down to the smallest label and in what its pictures show. What the least expert of those it speaks
to would have to look up, a term, a code or a number, is said in everyday words, in a picture too.
It speaks to those who decide to have it, mostly who buys; where others who use it come to it too,
what they get is as plain to them. Each has:

- **The page as a whole.** What the visitor goes through from top to bottom, what holds it together,
  and what in the product asks for it. It is built on one of the reasons, named in the direction's
  first line: it opens with that, and most of its parts show it, each from another side. A part
  shows it where a stranger who saw that part alone would name that reason. Two homepages may be
  built on the same one. How it is used, step by step, and what keeps its user safe take one part
  together at most, but for the one of them its reason is about. What else `product.md` tells is
  what the page must be true to, not its plan: one picture may carry three points of it, and the
  rest is said in a line, or in one part together near the end.
- **The look.** Its colours, on one ground or on several; its typefaces, by name; what its pictures
  are like. It is current, as on the best-made sites of today, and how far it goes from what
  companies like this one usually do follows from how its buyers choose. A line says what a visitor
  feels, and what kind of product they take this for, before reading a word: this kind, for these
  people. However strong its colours or large its type, the eye finds rest on every screen. The page
  looks like a website and is not dressed up as an object; a real thing in a picture is fine.
- **The first screen.** The words alone, or the words with something a stranger understands at once,
  beside them, below them, across the whole width or behind them. An example customer's thing leaves
  the screen this product's own.
- **The way down.** The parts in their order, each with its headline, its one point and what is seen
  there, said so that it can be made: six generated pictures at most on a page, none where the
  prompt says so, the rest drawn or made in code. With the words covered a stranger still takes the
  point from it, or else the words stand alone. Where several examples are shown, in the first
  screen too, each one to be looked at singly is described by itself, what it is and how it looks,
  and a crowd of them by what it holds and how it varies; they differ as much as the real ones
  would. A list or a table is text: its two or three most telling lines are mostly enough. Then how
  the part is composed: what the eye goes to first, what is large and what is small, the words close
  to what they speak of, so that the visitor is led down the page and not from side to side. Where
  one part ends and the next begins is plain, even where two flow into each other. A part may do
  without a headline or a picture now and then; busy parts and quiet ones make a rhythm.
- **What moves, and what can be used**, and what the visitor gets by it: nothing, with the reason,
  one thing or most of the page.

A page can also have an illustration that moves, a gradient or a picture made of characters drawn
live in code, sections that melt into one another, a first screen that opens into the next on
scroll, a row to pull along, something to try. This is no list to work through.

## Then each page drawn, once

Not where the prompt says that no picture can be made. Each page is drawn whole, as
`<folder>/<name>.png`, the three in one `design-harness generate-image --batch <file.json>` (`size`
`1024x3072`, `quality` `high`; the Bash `timeout` `600000`). Its prompt has the product and who
comes to the page in two or three sentences, what holds the page together, its look, and for each
part its headline, what is seen there, every example as the direction describes it, and how it is
composed. It says that this is one whole website homepage from top to bottom, edge to edge,
finished, and as roomy as a real one, where a window shows one part at a time, or two. All other
details are left to the image model. One that fails is asked for once more.
