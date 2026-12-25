---
title: "How to count a guest list: plus-ones, maybes and meal numbers"
seoTitle: "How to count a guest list: plus-ones, maybes and meals"
summary: "How to turn replies into numbers you can give a caterer: coming, maybe, plus-ones, meal counts and dietary needs, with a worked example and chart."
tools: [guest-list, seating-chart-maker, party-food-calculator, invitation-maker]
updated: 2026-12-06
sources:
  - "No outside figures: counts are simple sums of the rows you enter. CSV follows RFC 4180 quoting. Standard arithmetic, no outside rates."
---

A guest list sounds like a list of names, but what you really need from it is a few numbers: how many are coming, how many might, and what to tell the caterer. Those numbers go wrong when plus-ones are forgotten or maybes are counted as yeses. This guide shows how to count honestly, using the [[guest-list]] to do the adding. When the headcount is firm, arrange tables with the [[seating-chart-maker]], work out quantities with the [[party-food-calculator]], and send the words with the [[invitation-maker]].

## What it is

Each row is one invited guest. A row has a household, a reply, a number of plus-ones, a meal and any dietary needs. The people a row stands for are the guest plus their plus-ones:

people in a row = 1 + plus-ones

Everything else is a sum over rows, grouped by reply:

- **Coming** is the people in rows marked yes. This is the number for the caterer and the venue.
- **Maybe** is the people in rows marked maybe. They are not in the headcount, but they set the top of the range.
- **Not replied** is the people in rows with no answer yet. Treat them as unknown.
- **Not coming** is dropped from every total except "invited".

The most that can still come is everyone invited minus those who said no. The fewest is the yeses. The distance between the two is exactly the maybes and the silent, and it shrinks only as replies arrive. Meals and dietary needs count coming guests only, and a plus-one is assumed to eat the same meal as the guest, so give a plus-one their own row if they choose differently.

## How to use it

1. Add one row per invited adult or child, and spell each household the same way so family members count as one household.
2. Set the reply as answers arrive. Leave "Not replied" for anyone you have not heard from.
3. Enter the plus-ones as a number, not as a name in the notes.
4. Type meal and dietary choices. Capital letters do not matter: "Fish" and "fish" are one meal.
5. Read the totals, then download a CSV for the caterer or print the list.
6. Tick the remember box only if you want it kept in this browser. Otherwise the list disappears when the tab closes.

## A worked example

Six rows. In the Rao household, Priya is coming with 1 plus-one (Paneer, vegetarian) and Dev is coming (Chicken). In the Berg household, Lena is coming with 2 plus-ones (Chicken, gluten-free) and Tomas is a maybe. Max Cole is not coming, and his 1 plus-one goes with him. Rosa Diaz has not replied and her row has 1 plus-one.

- Coming: Priya and her plus-one (2), Dev (1), Lena and her 2 (3) = 6 people.
- Maybe: Tomas = 1. Not replied: Rosa and her plus-one = 2. Not coming: Max and his plus-one = 2.
- Invited in all: 11 people in 4 households. Right now between 6 (the yeses) and 9 (everyone who has not said no) could come. If Rosa says no, the top falls to 7.
- Meals: Chicken 4 (Dev plus Lena's three), Paneer 2. Dietary needs: gluten-free 3, vegetarian 2.

Then Rosa replies yes and chooses chicken. Coming rises to 8, Chicken becomes 6 and the dietary counts are unchanged. Notice the gluten-free count is 3, not 1: Lena's plus-ones are counted with her. If they do not all need gluten-free food, give them their own rows.

## Checked with the tools

To see how the uncertainty narrows, the script builds a made-up party of 24 invited guests with 0 to 2 plus-ones each (36 people) and lets the replies arrive one at a time through the tool's own counting code. At each step it records the people coming and the most that could still come.

<!-- fig:range -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 308" role="img" aria-label="With no replies the headcount could be anything from 0 to 36 people. After all 24 replies it is 26 people coming, with 5 still maybe, so between 26 and 31." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>What the headcount can still be as replies come in</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">What the headcount can still be as replies come in</text><line x1="58" x2="546" y1="262" y2="262" style="stroke:var(--line)"/><text x="52" y="266" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="209" y2="209" style="stroke:var(--line)"/><text x="52" y="213" text-anchor="end" style="fill:var(--muted)">10</text><line x1="58" x2="546" y1="156" y2="156" style="stroke:var(--line)"/><text x="52" y="160" text-anchor="end" style="fill:var(--muted)">20</text><line x1="58" x2="546" y1="103" y2="103" style="stroke:var(--line)"/><text x="52" y="107" text-anchor="end" style="fill:var(--muted)">30</text><line x1="58" x2="546" y1="50" y2="50" style="stroke:var(--line)"/><text x="52" y="54" text-anchor="end" style="fill:var(--muted)">40</text><line x1="58" x2="58" y1="262" y2="266" style="stroke:var(--muted)"/><text x="58" y="279" text-anchor="middle" style="fill:var(--muted)">0</text><line x1="159.7" x2="159.7" y1="262" y2="266" style="stroke:var(--muted)"/><text x="159.7" y="279" text-anchor="middle" style="fill:var(--muted)">5</text><line x1="261.3" x2="261.3" y1="262" y2="266" style="stroke:var(--muted)"/><text x="261.3" y="279" text-anchor="middle" style="fill:var(--muted)">10</text><line x1="363" x2="363" y1="262" y2="266" style="stroke:var(--muted)"/><text x="363" y="279" text-anchor="middle" style="fill:var(--muted)">15</text><line x1="464.7" x2="464.7" y1="262" y2="266" style="stroke:var(--muted)"/><text x="464.7" y="279" text-anchor="middle" style="fill:var(--muted)">20</text><line x1="58" x2="546" y1="262" y2="262" style="stroke:var(--muted)"/><text x="302" y="300" text-anchor="middle" style="fill:var(--ink)">Replies received (of 24 guests)</text><text transform="translate(14 156) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">People</text><line x1="58" x2="546" y1="71.2" y2="71.2" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="542" y="66.2" text-anchor="end" style="fill:var(--muted)">36 invited</text><path d="M58 71.2L78.3 71.2L98.7 71.2L119 76.5L139.3 76.5L159.7 76.5L180 76.5L200.3 76.5L220.7 76.5L241 87.1L261.3 87.1L281.7 87.1L302 87.1L322.3 87.1L342.7 87.1L363 92.4L383.3 92.4L403.7 92.4L424 92.4L444.3 92.4L464.7 92.4L485 97.7L505.3 97.7L525.7 97.7L546 97.7" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 262L78.3 251.4L98.7 246.1L119 246.1L139.3 230.2L159.7 230.2L180 219.6L200.3 214.3L220.7 209L241 209L261.3 203.7L281.7 203.7L302 187.8L322.3 182.5L342.7 171.9L363 171.9L383.3 166.6L403.7 166.6L424 161.3L444.3 156L464.7 140.1L485 140.1L505.3 129.5L525.7 129.5L546 124.2" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round;stroke-dasharray:5 4"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">At most (everyone left says yes)</text><line x1="314.4" x2="326.4" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2;stroke-dasharray:5 4"/><text x="330.4" y="40" style="fill:var(--muted)">At least (only the yeses)</text><text class="fibub-mark" x="546" y="300" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>A made-up party of 24 guests with 0 to 2 plus-ones each (36 people invited). After each reply, summarize() from the Guest list gives the people coming (the lower line) and the most that could still come, which is everyone invited minus those who said no (the upper line). The gap is the unanswered and maybe guests; it closes only as replies land. No real guest data.</figcaption></figure>
<!-- /fig:range -->

At the start the headcount could be anything from 0 to 36. After all 24 replies, 26 are coming, 5 are maybes and 5 have declined, so the final range is 26 to 31. The upper line falls whenever someone declines and the lower line rises whenever someone accepts; neither moves for a maybe.

## Where it is used

- **Weddings and showers**, where the caterer needs a firm number and a meal split by a deadline.
- **Birthday parties and school events**, where a simple "who is coming" count decides how many chairs to borrow.
- **Community dinners and reunions**, where households matter more than individuals.
- **Workplace events**, where a CSV goes straight to the venue.
- **Spreadsheet users** can export a CSV, sort and filter there, and import it back.

## Common mistakes

- **Counting maybes as yeses.** Plan a range and set a date by which maybes must decide.
- **Forgetting plus-ones in the meal count.** Put a number in the plus-ones box rather than a note.
- **Spelling a household two ways.** "Patel" and "Patels" are two households.
- **Leaving the meal blank.** A coming guest with no meal shows up as "no choice yet", which is easy to miss.
- **Importing twice.** An import adds to the current list, so clear it first.

## Questions people ask

**Do children count as guests?** Count anyone who needs a seat or a plate. Use a note or a meal such as "Kids' meal" so the caterer sees them.

**How many people usually decline?** It varies too much to give a rule. Use your own replies.

**Can I keep the list private?** Yes. Nothing is uploaded, and nothing is stored unless you tick the remember box.
