---
title: "How to arrange guests at tables: groups, keep-apart pairs and spare seats"
seoTitle: "How to arrange guests at tables, and why spare seats help"
summary: "How to plan who sits where at a wedding, party or class: why you seat groups first, how keep-apart wishes fight with groups, and why one spare table helps."
tools: [seating-chart-maker, group-maker, label-maker, planner]
updated: 2026-12-06
sources:
  - "The automatic seating is a simple greedy method written for this page: groups first, keep-apart pairs avoided where seats allow. Layout is fibub own."
  - "Table sizes (a 60 inch / 152 cm round seats about 8, a 72 inch / 183 cm round about 10) are common catering practice, not a standard; check with your venue."
---

Deciding who sits where is one of the slowest jobs in planning a wedding, a family party or a classroom. This article explains how to think about the problem, why a computer seats the biggest groups first, and what happens when "keep together" and "keep apart" wishes collide. To split a class into teams instead of tables, use the [[group-maker]]; for name cards print them with the [[label-maker]]; and to plan the rest of the event, open the [[planner]].

## What it is

A seating plan is a puzzle with three kinds of rule:

- **Capacity.** Each table has a fixed number of seats, set by its size. As a rough guide from caterers, a 60 inch (152 cm) round table seats about 8 and a 72 inch (183 cm) round about 10. Your venue will tell you its own numbers.
- **Together.** Couples, families and friend groups should share a table.
- **Apart.** A few pairs should not: divorced parents, rival teams, two pupils who chat all lesson.

Finding the perfect plan by trying every arrangement is hopeless: even 16 guests at 2 tables of 8 can be split in 6,435 different ways, and real weddings have hundreds of guests. So planners, and the seating chart maker, use a **greedy method**: place one guest at a time in the best table for them right now, and never go back.

The order matters. The tool seats **groups from largest to smallest**, then people with no group last, because big groups are the hardest to fit once tables start filling, and single guests can slip into any gap. For each guest it picks the table that does not break a keep-apart rule, then the table that already holds most of their group, then the table with the most free seats. The last choice spreads people out instead of packing the first table full.

A greedy method is fast and usually good, but it can paint itself into a corner. When a keep-apart pair blocks the only table with room for the rest of a group, the group is split. The way out is almost always **spare seats**.

## How to use it

1. Open the [[seating-chart-maker|table seating planner]] and set the number of tables, seats per table and the shape.
2. Paste the guest list, one per line, and add " | group" after people who belong together, such as "Asha | Family".
3. List keep-apart pairs, one per line, as "Name + Name".
4. Press **Seat everyone automatically**, then drag (on a computer) or tap a name and a seat (on a phone) to adjust.
5. Look for red outlines, which mark keep-apart pairs at the same table, and fix them by hand.
6. Download the PDF with a list per table and an A to Z guest list, or print it.

## A worked example

A dinner for 14 guests at 2 tables of 8 (16 seats). Groups: Family of 5 (Asha, Ben, Chloe, Dev, Esha), College of 4 (Farid, Grace, Hiro, Ines), Work of 3 (Jon, Kim, Leo), plus Mona and Nikhil with no group.

- **No keep-apart pairs.** Family goes to table 1. College goes to table 2, the emptier one. Work joins College at table 2 (7 seated). Mona and Nikhil fill table 1. Result: table 1 has 7, table 2 has 7, every group whole.
- **Add "Jon + Ines" and "Kim + Asha".** Now Work cannot sit with College (Jon and Ines) and cannot sit with Family (Kim and Asha). There is no table where all three fit without a clash, so the tool keeps the rules and splits the group: Jon goes to table 1 and Kim and Leo to table 2. Nobody is seated next to someone they must avoid.
- **Only 2 tables of 6.** 12 seats for 14 guests: Family and College fill 9 seats, Work is split across the 3 left, and Mona and Nikhil are left unseated. The page says 2 more seats are needed.

## Checked with the tools

All three results above come from the tool's own `parseGuests()`, `parseApart()` and `autoSeat()` in `src/lib/docs/seating.ts`, run in Node. For the chart we made up a list of 48 guests in groups of 1 to 6 and seated them at tables of 8 with 0 to 60 random keep-apart pairs, 200 lists for each point, counting how many groups ended up split.

<!-- fig:apart -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 298" role="img" aria-label="With 60 keep-apart pairs the automatic seating splits about 2.9 groups when all 48 seats are full, 1.85 with one spare table and 1.44 with two." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>48 guests in groups: what keep-apart pairs cost</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">48 guests in groups: what keep-apart pairs cost</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--line)"/><text x="52" y="256" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="201.5" y2="201.5" style="stroke:var(--line)"/><text x="52" y="205.5" text-anchor="end" style="fill:var(--muted)">1</text><line x1="58" x2="546" y1="151" y2="151" style="stroke:var(--line)"/><text x="52" y="155" text-anchor="end" style="fill:var(--muted)">2</text><line x1="58" x2="546" y1="100.5" y2="100.5" style="stroke:var(--line)"/><text x="52" y="104.5" text-anchor="end" style="fill:var(--muted)">3</text><line x1="58" x2="546" y1="50" y2="50" style="stroke:var(--line)"/><text x="52" y="54" text-anchor="end" style="fill:var(--muted)">4</text><line x1="58" x2="58" y1="252" y2="256" style="stroke:var(--muted)"/><text x="58" y="269" text-anchor="middle" style="fill:var(--muted)">0</text><line x1="139.3" x2="139.3" y1="252" y2="256" style="stroke:var(--muted)"/><text x="139.3" y="269" text-anchor="middle" style="fill:var(--muted)">10</text><line x1="220.7" x2="220.7" y1="252" y2="256" style="stroke:var(--muted)"/><text x="220.7" y="269" text-anchor="middle" style="fill:var(--muted)">20</text><line x1="302" x2="302" y1="252" y2="256" style="stroke:var(--muted)"/><text x="302" y="269" text-anchor="middle" style="fill:var(--muted)">30</text><line x1="383.3" x2="383.3" y1="252" y2="256" style="stroke:var(--muted)"/><text x="383.3" y="269" text-anchor="middle" style="fill:var(--muted)">40</text><line x1="464.7" x2="464.7" y1="252" y2="256" style="stroke:var(--muted)"/><text x="464.7" y="269" text-anchor="middle" style="fill:var(--muted)">50</text><line x1="546" x2="546" y1="252" y2="256" style="stroke:var(--muted)"/><text x="546" y="269" text-anchor="middle" style="fill:var(--muted)">60</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--muted)"/><text x="302" y="290" text-anchor="middle" style="fill:var(--ink)">Keep-apart pairs</text><text transform="translate(14 151) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Groups split (average)</text><path d="M58 252L98.7 235.8L139.3 222.2L180 207.1L220.7 189.9L302 160.1L383.3 134.3L464.7 115.1L546 105.6" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 252L98.7 243.4L139.3 234.8L180 228.3L220.7 225.7L302 206.6L383.3 189.4L464.7 174.2L546 158.6" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><path d="M58 252L98.7 248.5L139.3 237.9L180 232.3L220.7 222.2L302 209.6L383.3 205.5L464.7 189.4L546 179.3" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">6 tables (no spare seats)</text><line x1="264" x2="276" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="280" y="40" style="fill:var(--muted)">7 tables (8 spare)</text><line x1="419.6" x2="431.6" y1="36" y2="36" style="stroke:var(--ink);stroke-width:2"/><text x="435.6" y="40" style="fill:var(--muted)">8 tables (16 spare)</text><text class="fibub-mark" x="546" y="290" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>A made-up list of 48 guests in 16 groups, seated at tables of 8 by the tool's own autoSeat(), with random keep-apart pairs (200 lists per point). Spare seats let the seating honour both kinds of wish.</figcaption></figure>
<!-- /fig:apart -->

With every seat full (6 tables), 60 keep-apart pairs split almost 3 groups on average and a few clashes remain because there is simply nowhere else to go. One spare table (8 empty seats) removes every clash and cuts the splits to under 2; two spare tables bring them to about 1.4.

## Where it is used

- **Weddings and milestone birthdays**, where families, friends and colleagues mix.
- **Classrooms**, to separate chatty pairs and mix reading levels at each table.
- **Conferences and gala dinners**, to seat sponsors with their guests and spread out competitors.

## Common mistakes

- **Booking exactly enough seats.** Full tables leave no room to move anyone. Plan about one spare seat per table.
- **Too many keep-apart pairs.** Each one removes choices. List only the pairs that truly matter.
- **Forgetting couples are a group.** Give partners the same group name, or the tool may seat them apart.
- **Printing before the replies are in.** Late changes ripple across tables; fix the list first.

## Questions people ask

**Should the top table be seated first?** Yes. Place the people with fixed seats by hand, then let the automatic seating fill the rest around them.

**More small tables or fewer large ones?** Small tables give more ways to keep wishes; large ones save floor space.

**What if two guests share a name?** Write them so they differ, such as "Sam K" and "Sam P", so keep-apart pairs and the A to Z list point to the right person.
