---
title: "How to measure for baseboard, crown and casing without overbuying"
summary: "Measuring for trim: take doors out for baseboard, none for crown, count legs and heads for casing, add waste and plan the cuts so each stock board is used well."
tools: [trim-calculator, cut-list, board-foot-calculator, paint-calculator]
updated: 2026-12-08
sources:
  - "Standard geometry of room perimeters and openings; the layout is fibub's own simple model. Measure your real walls."
  - "Stock lengths (8, 10, 12, 16 ft or 2.4 m and up) are what stores commonly sell. The 10% waste allowance, 1/4 in reveal and 1/8 in saw cut are common trade allowances, not standards: check the official source of your supplier if it matters."
---

Trim is sold by the stick, but rooms are measured in walls, so buying it is part geometry and part packing. The [[trim-calculator]] does both. When you also need the rest of the wood, [[board-foot-calculator]] prices boards by volume and [[cut-list]] plans the cuts; once the trim is up, [[paint-calculator]] sizes the paint.

## What it is

**Baseboard** (skirting) runs along the bottom of each wall. Its length is the room's perimeter, 2 x (length + width), minus the width of every door opening, where the trim stops at the frame. **Crown** (ceiling trim) runs along the top of every wall, with no doors to deduct, so it is the full perimeter. **Casing** frames doors and windows: two legs and one head per opening on each side of the wall. A mitred head is about the opening width plus twice the casing width and reveal.

Then comes **packing**. Trim comes in fixed lengths, so you cannot buy 92.66 ft. A wall of 12 ft needs a 12 ft board or a joined 8 ft and 4 ft. The tool places the pieces on stock lengths longest first (first-fit decreasing), counts the boards, and compares that with the count from a plain waste allowance. It shows the larger of the two.

## How to use it

1. Choose feet or metres, the trim type and the length of one stock piece.
2. Set the waste percentage (10% is a common start).
3. Add each room's length, width and doors, or the counts and sizes of doors and windows for casing.
4. Read the length, the number of pieces and the cut list. Type a piece price for the cost.

## A worked example

Two rooms, 15 x 12 ft and 12 x 10 ft, one 2.67 ft (32 in) door each. Perimeters are 54 ft and 44 ft, less 2.67 ft for each door: 92.66 ft of baseboard, about 92 ft 7 7/8 in. In 8 ft pieces the cut list needs 13 boards. A 10% allowance gives 92.66 x 1.1 / 8 = 12.7, so 13 as well. The same rooms in crown need the full 98 ft, which is 14 boards at 10% waste. Three 2.67 x 6.67 ft doors on both sides with 0.27 ft trim need 99.8 ft of casing.

## Checked with the tools

The numbers were run through `src/lib/everyday/trim-calculator.ts`: `baseRuns()` gave 92.66 ft, `crownRuns()` 98 ft, `casingRuns()` 99.8 ft, and `plan()` gave 13 packed boards and 13 by waste. The chart asks `plan()` for the baseboard job with the waste allowance from 0 to 25%.

<!-- fig:trim-calculator -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 270" role="img" aria-label="Number of 8 ft baseboard pieces for 92.66 ft of wall runs against the waste allowance from 0 to 25 percent." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Pieces to buy as waste allowance grows</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Pieces to buy as waste allowance grows</text><line x1="58" x2="546" y1="224" y2="224" style="stroke:var(--line)"/><text x="52" y="228" text-anchor="end" style="fill:var(--muted)">10</text><line x1="58" x2="546" y1="176" y2="176" style="stroke:var(--line)"/><text x="52" y="180" text-anchor="end" style="fill:var(--muted)">12</text><line x1="58" x2="546" y1="128" y2="128" style="stroke:var(--line)"/><text x="52" y="132" text-anchor="end" style="fill:var(--muted)">14</text><line x1="58" x2="546" y1="80" y2="80" style="stroke:var(--line)"/><text x="52" y="84" text-anchor="end" style="fill:var(--muted)">16</text><line x1="58" x2="546" y1="32" y2="32" style="stroke:var(--line)"/><text x="52" y="36" text-anchor="end" style="fill:var(--muted)">18</text><line x1="58" x2="58" y1="224" y2="228" style="stroke:var(--muted)"/><text x="58" y="241" text-anchor="middle" style="fill:var(--muted)">0</text><line x1="155.6" x2="155.6" y1="224" y2="228" style="stroke:var(--muted)"/><text x="155.6" y="241" text-anchor="middle" style="fill:var(--muted)">5</text><line x1="253.2" x2="253.2" y1="224" y2="228" style="stroke:var(--muted)"/><text x="253.2" y="241" text-anchor="middle" style="fill:var(--muted)">10</text><line x1="350.8" x2="350.8" y1="224" y2="228" style="stroke:var(--muted)"/><text x="350.8" y="241" text-anchor="middle" style="fill:var(--muted)">15</text><line x1="448.4" x2="448.4" y1="224" y2="228" style="stroke:var(--muted)"/><text x="448.4" y="241" text-anchor="middle" style="fill:var(--muted)">20</text><line x1="546" x2="546" y1="224" y2="228" style="stroke:var(--muted)"/><text x="546" y="241" text-anchor="middle" style="fill:var(--muted)">25</text><line x1="58" x2="546" y1="224" y2="224" style="stroke:var(--muted)"/><text x="302" y="262" text-anchor="middle" style="fill:var(--ink)">Waste allowance (%)</text><text transform="translate(14 128) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">8 ft pieces to buy</text><path d="M58 152L77.5 152L97 152L116.6 152L136.1 152L155.6 152L175.1 152L194.6 152L214.2 152L233.7 152L253.2 152L272.7 152L292.2 152L311.8 128L331.3 128L350.8 128L370.3 128L389.8 128L409.4 128L428.9 128L448.4 128L467.9 104L487.4 104L507 104L526.5 104L546 104" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><circle cx="58" cy="152" r="3" style="fill:var(--c-tools);opacity:1"/><circle cx="77.5" cy="152" r="3" style="fill:var(--c-tools);opacity:1"/><circle cx="97" cy="152" r="3" style="fill:var(--c-tools);opacity:1"/><circle cx="116.6" cy="152" r="3" style="fill:var(--c-tools);opacity:1"/><circle cx="136.1" cy="152" r="3" style="fill:var(--c-tools);opacity:1"/><circle cx="155.6" cy="152" r="3" style="fill:var(--c-tools);opacity:1"/><circle cx="175.1" cy="152" r="3" style="fill:var(--c-tools);opacity:1"/><circle cx="194.6" cy="152" r="3" style="fill:var(--c-tools);opacity:1"/><circle cx="214.2" cy="152" r="3" style="fill:var(--c-tools);opacity:1"/><circle cx="233.7" cy="152" r="3" style="fill:var(--c-tools);opacity:1"/><circle cx="253.2" cy="152" r="3" style="fill:var(--c-tools);opacity:1"/><circle cx="272.7" cy="152" r="3" style="fill:var(--c-tools);opacity:1"/><circle cx="292.2" cy="152" r="3" style="fill:var(--c-tools);opacity:1"/><circle cx="311.8" cy="128" r="3" style="fill:var(--c-tools);opacity:1"/><circle cx="331.3" cy="128" r="3" style="fill:var(--c-tools);opacity:1"/><circle cx="350.8" cy="128" r="3" style="fill:var(--c-tools);opacity:1"/><circle cx="370.3" cy="128" r="3" style="fill:var(--c-tools);opacity:1"/><circle cx="389.8" cy="128" r="3" style="fill:var(--c-tools);opacity:1"/><circle cx="409.4" cy="128" r="3" style="fill:var(--c-tools);opacity:1"/><circle cx="428.9" cy="128" r="3" style="fill:var(--c-tools);opacity:1"/><circle cx="448.4" cy="128" r="3" style="fill:var(--c-tools);opacity:1"/><circle cx="467.9" cy="104" r="3" style="fill:var(--c-tools);opacity:1"/><circle cx="487.4" cy="104" r="3" style="fill:var(--c-tools);opacity:1"/><circle cx="507" cy="104" r="3" style="fill:var(--c-tools);opacity:1"/><circle cx="526.5" cy="104" r="3" style="fill:var(--c-tools);opacity:1"/><circle cx="546" cy="104" r="3" style="fill:var(--c-tools);opacity:1"/><text class="fibub-mark" x="546" y="262" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Stock pieces for the worked example (92.66 ft of baseboard from plan()). The cut list alone needs 13 pieces, so 0 to 12% waste still buys 13; the count rises to 14 at 13% and keeps climbing.</figcaption></figure>
<!-- /fig:trim-calculator -->

Two things shape the answer more than most people expect. First, long walls: a wall longer than one stock board has to be joined, and the tool counts the extra length of that joint as part of the next board. Second, the order of cuts: starting with the longest runs and filling the gaps with short ones is what keeps the leftovers small. The same idea is used by sheet-goods cutting and by pipe and cable planners.

## Where it is used

- **Renovations.** Pricing a room refresh before going to the store.
- **New builds.** Ordering trim for a whole floor, one room at a time.
- **Landlords and painters.** Quoting prime and paint time per foot of trim.
- **Woodworkers.** Turning long runs into a cut list that wastes little.

## Common mistakes

- **Counting doors on crown.** There are no door openings at the ceiling.
- **Ignoring offcuts.** A 2 ft scrap cannot fill a 3 ft gap; the cut list shows what really fits.
- **Joining in the open.** Make joints over a stud with angled scarf joints, not butt joints.
- **Skipping the spares.** Mitres go wrong; a plain waste allowance is cheap insurance.

## Questions people ask

**Why is the answer higher than my total divided by the stock length?** Because walls rarely add up to whole boards; each leftover is usually too short for the next wall.

**Does a profile matter?** Not for the length. Wide casing makes the head longer, which the casing width box covers.

**Should I paint first?** Painting the boards before they go up is faster; touch up the nail holes afterwards.
