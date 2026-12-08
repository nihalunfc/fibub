---
title: "How many cubic feet is a house move? 10, 15, 20 and 26 ft trucks compared"
seoTitle: "How many cubic feet is a house move? Truck sizes compared"
summary: "What a 10, 15, 20 or 26 foot rental truck really holds, how to total your belongings in cubic feet and why a margin keeps you from a second trip."
tools: [moving-truck-size, moving-box-calculator, planner, cleaning-schedule-maker]
updated: 2026-12-08
sources:
  - "Truck cargo space: U-Haul truck rentals page (uhaul.com/Truck-Rentals, opened 2026-12-08): 10 ft 402 cubic feet, 15 ft 764, 20 ft 1,016, 26 ft 1,682. Other companies differ: check the official source."
  - "Room and item volumes and the 15% margin are fibub estimates, not industry standards."
---

Rental trucks are sold by length, but your furniture takes up volume. The way to pick a size is to put both in the same unit: cubic feet. This guide explains how to total your belongings, what each truck holds and why leaving a margin matters. When you are ready to count, try [[moving-truck-size]]; [[moving-box-calculator]] gives your box count, [[planner]] helps with the checklist and [[cleaning-schedule-maker]] covers the clean at both ends.

## What it is

A truck's cargo space is its inside length times width times height. A common US rental fleet holds about 402 cubic feet in a 10 ft truck, 764 in a 15 ft, 1,016 in a 20 ft and 1,682 in a 26 ft. Rental companies suggest a studio or one bedroom for the 10 ft, one to two bedrooms for the 15 ft, two to three for the 20 ft and three to four bedrooms for the 26 ft.

To compare, give each room a volume. In a rough planning scheme a furnished bedroom takes about 110 cubic feet, a living room 150, a kitchen and dining area 80, and a medium box 3. Add big single items (a fridge 45, a washer or dryer 25, an upright piano 60) and then add a margin, because furniture never packs like building blocks.

Why not just count bedrooms? Because bedroom counts hide the real driver, which is how much stuff you own. Two people in a two-bedroom home with a tidy minimalist flat may fit a 15 ft truck with space to spare, while a family with a garage full of tools, bikes and books may fill a 26 ft truck. Volume is also how professional movers price a job, so a total in cubic feet lets you compare a do-it-yourself rental with a quote on equal terms. The 10 ft truck is easy to drive and park but has the smallest door and the lowest ceiling, so tall wardrobes may need laying down.

## How to use it

1. List the rooms and any garage, shed or office.
2. Add big items that are not in a room count: appliances, a piano, an extra mattress.
3. Count boxes, using about 3 cubic feet for a medium one.
4. Add a margin of about 15% for gaps and odd shapes, then pick the smallest truck at or above the total.

## A worked example

A two-bedroom flat with 40 boxes totals 220 (bedrooms) + 150 + 80 + 10 + 120 = 580 cubic feet. With 15% that is 667. The 10 ft truck at 402 is far too small, and the 15 ft at 764 holds it 87% full. Add a fridge, washer and dryer, and the total passes the 15 ft truck's capacity, so a 20 ft truck is the better pick.

## Checked with the tools

The totals came from `total()` and `plan()` in `src/lib/everyday/moving-truck-size.ts`: studio 285 cubic feet raw and 328 with margin, one bedroom 489, two bedrooms 667, three 874 and four 1,242. The chart plots the five home sizes against the four truck capacities.

<!-- fig:need -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 320" role="img" aria-label="The cubic feet needed grow with the number of bedrooms: about 328 for a studio, 489 for one bedroom, 667 for two, 874 for three and 1,242 for four. The four truck sizes are marked: 402, 764, 1,016 and 1,682 cubic feet." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Cubic feet needed by home size</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Cubic feet needed by home size</text><line x1="58" x2="546" y1="274" y2="274" style="stroke:var(--line)"/><text x="52" y="278" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="206.8" y2="206.8" style="stroke:var(--line)"/><text x="52" y="210.8" text-anchor="end" style="fill:var(--muted)">500</text><line x1="58" x2="546" y1="139.6" y2="139.6" style="stroke:var(--line)"/><text x="52" y="143.6" text-anchor="end" style="fill:var(--muted)">1e+3</text><line x1="58" x2="546" y1="72.3" y2="72.3" style="stroke:var(--line)"/><text x="52" y="76.3" text-anchor="end" style="fill:var(--muted)">1.5e+3</text><line x1="58" x2="58" y1="274" y2="278" style="stroke:var(--muted)"/><text x="58" y="291" text-anchor="middle" style="fill:var(--muted)">0</text><line x1="180" x2="180" y1="274" y2="278" style="stroke:var(--muted)"/><text x="180" y="291" text-anchor="middle" style="fill:var(--muted)">1</text><line x1="302" x2="302" y1="274" y2="278" style="stroke:var(--muted)"/><text x="302" y="291" text-anchor="middle" style="fill:var(--muted)">2</text><line x1="424" x2="424" y1="274" y2="278" style="stroke:var(--muted)"/><text x="424" y="291" text-anchor="middle" style="fill:var(--muted)">3</text><line x1="546" x2="546" y1="274" y2="278" style="stroke:var(--muted)"/><text x="546" y="291" text-anchor="middle" style="fill:var(--muted)">4</text><line x1="58" x2="546" y1="274" y2="274" style="stroke:var(--muted)"/><text x="302" y="312" text-anchor="middle" style="fill:var(--ink)">Bedrooms (0 = studio)</text><text transform="translate(14 153) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Cubic feet with 15% margin</text><line x1="58" x2="546" y1="220" y2="220" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="542" y="215" text-anchor="end" style="fill:var(--muted)">10 ft truck 402</text><line x1="58" x2="546" y1="171.3" y2="171.3" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="542" y="166.3" text-anchor="end" style="fill:var(--muted)">15 ft truck 764</text><line x1="58" x2="546" y1="137.4" y2="137.4" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="542" y="132.4" text-anchor="end" style="fill:var(--muted)">20 ft truck 1016</text><line x1="58" x2="546" y1="47.9" y2="47.9" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="542" y="42.9" text-anchor="end" style="fill:var(--muted)">26 ft truck 1682</text><circle cx="58" cy="229.9" r="2.2" style="fill:var(--c-blog);opacity:1"/><circle cx="180" cy="208.3" r="2.2" style="fill:var(--c-blog);opacity:1"/><circle cx="302" cy="184.3" r="2.2" style="fill:var(--c-blog);opacity:1"/><circle cx="424" cy="156.5" r="2.2" style="fill:var(--c-blog);opacity:1"/><circle cx="546" cy="107" r="2.2" style="fill:var(--c-blog);opacity:1"/><path d="M58 229.9L180 208.3L302 184.3L424 156.5L546 107" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><text class="fibub-mark" x="546" y="312" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Totals from total() in src/lib/everyday/moving-truck-size.ts for the five presets, including the 15% safety margin, against the truck capacities (402, 764, 1,016, 1,682 cubic feet, U-Haul figures checked 2026-12-08). Each dot sits under the line of the truck that fits it.</figcaption></figure>
<!-- /fig:need -->

Every home size falls just below a truck line, which is the point: the margin and rounding decide the size, not just the bedroom count.

If the total lands just over a truck's capacity, you have three choices: go up a size, make a second trip, or shed things before the move. Selling or donating a bulky sofa or a rarely used cupboard can drop the whole move into a smaller, cheaper truck, and fewer items also means fewer boxes to carry. Check the load limit and the date and time you can return the truck as well; a late return can cost more than the size difference.

## Where it is used

- **Do-it-yourself moves** when you drive the truck yourself.
- **Quotes from movers**, which are also priced by volume.
- **Deciding between one big truck and two trips.**

## Common mistakes

- **Choosing by bedrooms alone.** A bedroom full of books fills far more than an empty one.
- **Skipping the margin.** A truck at 95% full by the sum is a second trip in practice.
- **Forgetting weight.** Cubic feet are volume; a load of books or tools can hit the truck's weight limit first.
- **Leaving out the garage, shed and patio.**
- **Forgetting boxes.** Fifty boxes is 150 cubic feet before any furniture.

## Questions people ask

**Is a bigger truck harder to drive?** A 26 ft truck is longer and needs more room to turn, but most drivers manage with care.

**Can I move a one-bedroom in a 10 ft truck?** Sometimes, if you have few big items and pack tightly; check the total.

**Does the tool count weight?** No. Check the load limit in the rental company's own listing.
