---
title: "Square versus staggered planting: how spacing decides how many plants fit"
seoTitle: "Square vs staggered planting: spacing and plant counts"
summary: "How spacing, edge gaps and a square or staggered grid change how many plants fit in a bed, why area over spacing overcounts and when staggering pays."
tools: [plant-spacing-calculator, garden-planner, raised-bed-calculator, mulch-calculator]
updated: 2026-12-08
sources:
  - "Grid maths is plain geometry: square grid rows one spacing apart; triangular rows 0.866 of a spacing apart with every other row shifted half a spacing."
  - "Typical crop spacings are rounded from seed-packet and extension guidance and were not re-checked on 2026-12-08: the packet for your variety comes first, and you should check the official source."
---

How far apart plants should be is one of the first questions a new gardener asks, and how many plants fit in a bed is the second. This guide shows how the second depends on more than the first. Use the [[plant-spacing-calculator]] for your own bed, [[raised-bed-calculator]] to size the bed and soil, [[garden-planner]] to arrange the whole plot, and [[mulch-calculator]] for the covering after planting.

## What it is

**Spacing** is the distance from the centre of one plant to the centre of the next, set so that mature plants get enough light, water and air without crowding each other. The packet or tag gives it for each variety.

How you lay plants out on that spacing is the **pattern**:

- A **square grid** puts plants in rows and columns, one spacing apart both ways. Each plant takes spacing squared.
- A **triangular (staggered) grid** shifts every second row by half a spacing so each plant has six equally distant neighbours. Rows are only 0.866 of a spacing apart, so each plant takes 0.866 times spacing squared: about 15.5 percent more plants in the same big area.

And there is the **edge gap**, the distance from the first plants to the border, usually half a spacing so that neighbouring beds still keep the right distance.

## How to use it

1. Measure the bed length and width, in feet or metres.
2. Look up the spacing on the packet and decide the pattern.
3. Divide the bed into rows along its length; count plants per row after taking the edge gaps off both ends.
4. Add the rows: plants per row times rows. A staggered pattern alternates two row counts.

## A worked example

An 8 ft by 4 ft bed with lettuce at 12 in and a 6 in edge gap leaves 7 ft by 3 ft. A square grid has 8 plants per row and 4 rows: 32 plants. The area shortcut, 32 sq ft divided by 1 sq ft, agrees at 32. The staggered pattern gives 8, 7, 8 and 7: 30 plants, since the narrow bed fits only 4 rows either way and half the rows lose a plant to the shift. In an 8 ft by 8 ft bed the staggered grid wins: 9 rows of 8 and 7 plants make 68, against 64 for the square grid.

## Checked with the tools

Every count was run through `grid()` in `src/lib/everyday/plant-spacing-calculator.ts`. The chart shows how many plants fit in the 8 ft by 4 ft bed as the spacing changes from 4 to 24 inches, in both patterns, with the quick area estimate dashed.

<!-- fig:grid -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 318" role="img" aria-label="The number of plants falls quickly as spacing grows: at 12 inches a square grid fits 32 and a staggered one 30, at 6 inches 128 and 140, at 24 inches 8 and 7." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Plants in an 8 ft by 4 ft bed</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Plants in an 8 ft by 4 ft bed</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--line)"/><text x="52" y="276" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="225.8" y2="225.8" style="stroke:var(--line)"/><text x="52" y="229.8" text-anchor="end" style="fill:var(--muted)">25</text><line x1="58" x2="546" y1="179.5" y2="179.5" style="stroke:var(--line)"/><text x="52" y="183.5" text-anchor="end" style="fill:var(--muted)">50</text><line x1="58" x2="546" y1="133.3" y2="133.3" style="stroke:var(--line)"/><text x="52" y="137.3" text-anchor="end" style="fill:var(--muted)">75</text><line x1="58" x2="546" y1="87" y2="87" style="stroke:var(--line)"/><text x="52" y="91" text-anchor="end" style="fill:var(--muted)">100</text><line x1="82.4" x2="82.4" y1="272" y2="276" style="stroke:var(--muted)"/><text x="82.4" y="289" text-anchor="middle" style="fill:var(--muted)">5</text><line x1="204.4" x2="204.4" y1="272" y2="276" style="stroke:var(--muted)"/><text x="204.4" y="289" text-anchor="middle" style="fill:var(--muted)">10</text><line x1="326.4" x2="326.4" y1="272" y2="276" style="stroke:var(--muted)"/><text x="326.4" y="289" text-anchor="middle" style="fill:var(--muted)">15</text><line x1="448.4" x2="448.4" y1="272" y2="276" style="stroke:var(--muted)"/><text x="448.4" y="289" text-anchor="middle" style="fill:var(--muted)">20</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--muted)"/><text x="302" y="310" text-anchor="middle" style="fill:var(--ink)">Spacing (in)</text><text transform="translate(14 161) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Plants</text><path d="M58 -260.8L82.4 -44.4L106.8 35.2L131.2 127.7L155.6 138.8L180 179.5L204.4 205.4L228.8 212.8L253.2 212.8L277.6 233.2L302 238.7L326.4 238.7L350.8 238.7L375.2 253.5L399.6 253.5L424 253.5L448.4 257.2L472.8 257.2L497.2 257.2L521.6 257.2L546 257.2" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 -294.1L82.4 -70.2L106.8 13L131.2 103.7L155.6 144.4L180 161L204.4 188.8L228.8 212.8L253.2 216.5L277.6 223.9L302 238.7L326.4 240.6L350.8 240.6L375.2 244.3L399.6 255.4L424 255.4L448.4 257.2L472.8 257.2L497.2 259.1L521.6 259.1L546 259.1" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round"/><path d="M58 -260.8L82.4 -69L106.8 35.2L131.2 98.1L155.6 138.8L180 166.7L204.4 186.7L228.8 201.5L253.2 212.8L277.6 221.5L302 228.5L326.4 234.1L350.8 238.7L375.2 242.6L399.6 245.7L424 248.3L448.4 250.7L472.8 252.8L497.2 254.4L521.6 255.9L546 257.2" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round;stroke-dasharray:5 4"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">Square grid</text><line x1="163.2" x2="175.2" y1="36" y2="36" style="stroke:var(--ink);stroke-width:2"/><text x="179.2" y="40" style="fill:var(--muted)">Staggered</text><line x1="254" x2="266" y1="36" y2="36" style="stroke:var(--ink);stroke-width:2;stroke-dasharray:5 4"/><text x="270" y="40" style="fill:var(--muted)">Area estimate (no edges)</text><text class="fibub-mark" x="546" y="310" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Plant counts from grid() in src/lib/everyday/plant-spacing-calculator.ts for an 8 ft by 4 ft bed with the edge gap at half a spacing, spacing 4 to 24 inches. The dashed line is area divided by spacing squared.</figcaption></figure>
<!-- /fig:grid -->

The counts fall quickly, roughly with the square of the spacing: halving the spacing from 12 to 6 inches multiplies the plants by about four (32 to 128). The two patterns trade places, because whole rows and the edge gaps matter in a small bed.

## Where it is used

- **Vegetable beds.** Carrots at 3 in, lettuce at 8 in and tomatoes at 24 in all use the same maths.
- **Flower borders.** Mass planting at the tag spacing fills in within a season.
- **Orchards and hedges.** Hedge plants are often planted in a staggered double row for a thick screen.
- **Bulbs and strawberries.** Staggering makes the best use of a bed.

## Common mistakes

- **Dividing the area by spacing squared and buying that many.** Edges cost whole plants, so the real number is often lower.
- **Measuring from the edge of the plant.** Spacing is centre to centre.
- **Using young plant size.** Plant for the grown size, not the size on the shelf.
- **Staggering in a narrow bed.** One or two rows gain nothing and cost you the half-row.
- **Ignoring the edging.** The border needs about 2 x (length + width) of edging.

## Questions people ask

**Is closer always more crop?** No. Crowded plants compete and can give less each and more disease.

**What is the 15 percent?** Staggering saves 13.4 percent of the space per plant, so you fit 1 / 0.866 = 1.155 times as many in a large area.

**How many seeds per hole?** Sow two or three and thin to one, so the tag spacing is what remains.
