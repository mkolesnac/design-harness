# What {{productName}} does — the product facts every page is written from

{{stamp}}

{{stageLine}}

{{sourceLine}}

{{shownLine}}

Every claim a page of the site makes rests on a line of this file. It is brought up to
date by `/design-harness:improve-site`, typed with nothing after it or with what changed, together
with the pages that state it, on a branch merged into the owner's when it reports;
no other session edits it, save what `/design-harness:create-site` adds: the „Ranking" of the
homepage it builds, and what it found missing here before it wrote a page's arguments, which is
what frustrates a visitor and what the product's own docs say it does, with the owner's own
words where they corrected a draft there, and without one they struck. A line marked „Open — needs the
owner" is a slot no page fills with a stand-in. A line marked „(proposed, picked by the
owner, `<date>`)", an older setup's mark, is a guess the owner chose from the proposals that
setup made: a page treats it as the owner's word.
A line marked „(drafted by Claude, `<date>`)" is a guess design-harness's setup, or a later
run, wrote without asking, where the owner is rarely the one to know: a page builds on it, but it
is not the owner's word; the mark goes when the owner restates or confirms it.
The „Stage" line says what a visitor can do today: start using the product, ask for
early access or join a waitlist. It is the one place the file says so. It decides what a
page's button asks for, never how a page speaks: every page describes the product in the
present tense.
The „May be shown" line names the real things the product made that the site's pictures may show.
Only the owner's word adds one.

## In one paragraph

{{productParagraph}}

## Plans and price

{{facts.price}}

## What it does

One bullet per capability, said as what the customer has, sees or chooses, with the detail
that makes it concrete and the file it was read in; `/design-harness:improve-site` adds each new one here.

{{facts.capabilities}}

## What the product never does — so no page says it does

{{facts.neverDoes}}

## What the visitor has today, and what they believe

What the visitor does today instead of the product, what frustrates them about it,
and the beliefs and objections a page answers, in the brief's or the owner's words, or
drafted by Claude where a line is so marked.

{{facts.visitorToday}}

## The benefits

In order: B1 matters most. The owner's, save a line marked as drafted.

{{facts.benefits}}

### Ranking

Which benefits each page leads with, in order: the owner's, or the order of the
homepage as it was built. For a page with none, the benefits' order stands in.

{{facts.ranking}}

## Checkable numbers

The numbers a page may state besides the price and dates, each with how a visitor could
check it.

{{facts.numbers}}

## Open — needs the owner

{{facts.open}}
