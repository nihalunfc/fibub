---
title: "How to keep pupils apart in a seating plan, and why random seating works"
seoTitle: "How to keep pupils apart in a seating plan"
summary: "What counts as sitting next to someone, how often two pupils land together by chance, why trying hundreds of random layouts works, and who sits at the front."
tools: [classroom-seating-plan, group-maker, classroom-timer, rubric-maker]
updated: 2026-12-06
sources:
  - "No outside data: the plan is worked out from the class list, rows, columns, keep-apart pairs and front-row names you type. Seating advice in this article is general classroom practice, not a published standard."
---

Every teacher knows the pairs who cannot sit together. A good seating plan keeps them apart, puts the pupils who need the board at the front, and still feels fair to the class. This article explains what "next to" means on a grid of desks, how often two pupils land together by pure chance, and why a computer that tries hundreds of random layouts almost always finds one that works. It is for teachers, tutors, exam invigilators and anyone running a room of desks. To split the same class into working teams, use the [[group-maker]]; to time the activity once everyone is seated, run the [[classroom-timer]]; and to mark the work afterwards, build a [[rubric-maker|marking rubric]].

## What it is

The plan is a grid: **rows** of desks from the front of the room, with a number of **desks in each row**. A desk has up to **eight neighbours**: left, right, in front, behind and the four diagonals. A pupil in a corner has only three, at the edge five, in the middle eight. Two pupils "sit next to each other" if either is one of the other's eight neighbours, because diagonal neighbours can talk and copy just as easily.

How likely is a pair to land together if you seat everyone at random? On a grid of 4 rows of 6 desks, the 24 desks have 5.67 neighbours on average. Seat one pupil anywhere; the other can be in any of the 23 remaining desks, and on average 5.67 of those are neighbours:

chance a pair sits together ≈ average neighbours ÷ (desks − 1) = 5.67 ÷ 23 ≈ 25%

So one pair is together in about one shuffle in four. With several pairs the chances multiply, so a single shuffle that keeps **every** pair apart gets rarer: roughly 0.75 × 0.75 × 0.75 ≈ 42% for three pairs.

That is why the tool does not trust one shuffle. **Random** tries up to **400** shuffles and keeps the first one with no pair together (or, if none exists, the one with the fewest). The **front row** names go into the front desks first, in random order, and the empty desks, if any, are spread around the room rather than all left at the back.

## How to use it

1. Paste your **Class list**, one name per line (commas also work). Repeated names get (2), (3).
2. Set **Rows of desks** and **Desks in each row**.
3. Under **Keep apart**, type one pair per line, such as "Asha - Ben", "Asha & Ben" or "Asha and Ben".
4. Under **Front row**, list pupils who need to sit at the front.
5. Press **Random** or **A to Z**. Pairs that end up together are outlined in red.
6. Tap one desk, then another, to swap or move pupils (or drag on a computer). Then **Print**, **Download CSV** or **Copy result**.

## A worked example

A class of **24** sits in **4 rows of 6 desks**. The teacher adds three pairs, **Ethan - Owen**, **Hugo & Sami** and **Bella and Rosa**, and puts **Isla** and **Wen** in the front row.

- **A to Z** seats Isla and Wen first, then fills the rest row by row: Aarav, Bella, Carlos, Dina, and so on. Here none of the three pairs happens to touch, so nothing is outlined.
- **Random** shuffles. With three pairs, a single shuffle keeps all of them apart a bit under half the time, so the tool usually finds a good plan within the first few tries. In our run Isla and Wen sat in row 1, and Ethan and Owen, Hugo and Sami, and Bella and Rosa each ended at least two desks apart.
- If **30** names were pasted into these 24 desks, six would be listed as not seated until a row is added.

## Checked with the tools

`scripts/blog-figures/classroom-seating-plan-guide.mjs` runs the tool's own functions (`parseNames`, `parsePairs`, `arrange` and `conflicts` in `src/lib/classroom-seating-plan.ts`) in Node with a fixed random seed, so the results can be repeated. It gave the worked example above. The chart then measures, for 0 to 12 keep-apart pairs on the same 4 × 6 grid, how often **one** random shuffle keeps every pair apart, and how often the tool's **Random** button does. One shuffle succeeds less and less as pairs are added; the button, with its 400 tries, kept every pair apart in every run up to 12 pairs.

<!-- fig:apart -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 278" role="img" aria-label="One shuffle keeps 3 pairs apart 42.6% of the time and 12 pairs 3.1%; the Random button managed 100% and 100%." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Keeping pairs apart on 4 rows of 6 desks</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Keeping pairs apart on 4 rows of 6 desks</text><line x1="58" x2="546" y1="232" y2="232" style="stroke:var(--line)"/><text x="52" y="236" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="195.6" y2="195.6" style="stroke:var(--line)"/><text x="52" y="199.6" text-anchor="end" style="fill:var(--muted)">20</text><line x1="58" x2="546" y1="159.2" y2="159.2" style="stroke:var(--line)"/><text x="52" y="163.2" text-anchor="end" style="fill:var(--muted)">40</text><line x1="58" x2="546" y1="122.8" y2="122.8" style="stroke:var(--line)"/><text x="52" y="126.8" text-anchor="end" style="fill:var(--muted)">60</text><line x1="58" x2="546" y1="86.4" y2="86.4" style="stroke:var(--line)"/><text x="52" y="90.4" text-anchor="end" style="fill:var(--muted)">80</text><line x1="58" x2="546" y1="50" y2="50" style="stroke:var(--line)"/><text x="52" y="54" text-anchor="end" style="fill:var(--muted)">100</text><line x1="58" x2="58" y1="232" y2="236" style="stroke:var(--muted)"/><text x="58" y="249" text-anchor="middle" style="fill:var(--muted)">0</text><line x1="139.3" x2="139.3" y1="232" y2="236" style="stroke:var(--muted)"/><text x="139.3" y="249" text-anchor="middle" style="fill:var(--muted)">2</text><line x1="220.7" x2="220.7" y1="232" y2="236" style="stroke:var(--muted)"/><text x="220.7" y="249" text-anchor="middle" style="fill:var(--muted)">4</text><line x1="302" x2="302" y1="232" y2="236" style="stroke:var(--muted)"/><text x="302" y="249" text-anchor="middle" style="fill:var(--muted)">6</text><line x1="383.3" x2="383.3" y1="232" y2="236" style="stroke:var(--muted)"/><text x="383.3" y="249" text-anchor="middle" style="fill:var(--muted)">8</text><line x1="464.7" x2="464.7" y1="232" y2="236" style="stroke:var(--muted)"/><text x="464.7" y="249" text-anchor="middle" style="fill:var(--muted)">10</text><line x1="546" x2="546" y1="232" y2="236" style="stroke:var(--muted)"/><text x="546" y="249" text-anchor="middle" style="fill:var(--muted)">12</text><line x1="58" x2="546" y1="232" y2="232" style="stroke:var(--muted)"/><text x="302" y="270" text-anchor="middle" style="fill:var(--ink)">Keep-apart pairs</text><text transform="translate(14 141) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Plans with every pair apart (%)</text><path d="M58 50L98.7 50L139.3 50L180 50L220.7 50L261.3 50L302 50L342.7 50L383.3 50L424 50L464.7 50L505.3 50L546 50" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 50L98.7 96L139.3 127.4L180 154.5L220.7 172.1L261.3 187.6L302 198.5L342.7 206L383.3 215.8L424 218.9L464.7 222L505.3 224.2L546 226.4" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round;stroke-dasharray:5 4"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">Random button (up to 400 tries)</text><line x1="307.2" x2="319.2" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2;stroke-dasharray:5 4"/><text x="323.2" y="40" style="fill:var(--muted)">One random shuffle</text><text class="fibub-mark" x="546" y="270" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>For 0 to 12 keep-apart pairs chosen at random from 24 pupils on 4 rows of 6 desks: the share of single shuffles (2,000 each) and of Random button plans (200 each) with no pair in neighbouring desks, diagonals included. Worked out with the tool's own functions and a fixed seed.</figcaption></figure>
<!-- /fig:apart -->

## Where it is used

- **Classrooms**: a fresh plan each half term mixes friendships while keeping known problem pairs apart.
- **Exams and tests**: invigilators keep friends or siblings off neighbouring desks, diagonals included.
- **Training rooms and workshops**: mixing teams from different departments.
- **Supply teachers**: a printed plan with names on desks makes learning a new class much faster.

## Common mistakes

- **Only checking side by side.** Pupils behind and diagonally can talk and copy too. The tool checks all eight neighbours.
- **Too many pairs for the room.** In a full, small room some layouts cannot keep everyone apart. Add a row with spare desks, or move one pupil by hand.
- **Spelling a name differently in the pair list.** "Sam - Ben" will not match "Samuel". The tool lists any names it cannot find.
- **Putting every quiet pupil at the front.** The front row is for pupils who need to see or hear the board, or to be near you.

## Questions people ask

**Is random seating fair?** Pupils usually accept it more easily than a teacher's choice, because nobody picked them. Keep-apart pairs and front-row names stay private to your screen.

**How often should I change the plan?** Many teachers change it every half term or after a test, which keeps pairs from settling in.

**Can I keep the plan for next lesson?** Tick "Remember my class on this device". It stays in this browser only, and the Clear button removes it.
