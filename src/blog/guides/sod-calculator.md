---
title: "How sod is sold, and how much extra to order for a new lawn"
seoTitle: "How sod is sold: rolls, pallets and how much extra"
summary: "How sod rolls, slabs and pallets are sized in different regions, how to measure an odd-shaped lawn and why you order 5 to 10 percent more than the area."
tools: [sod-calculator, lawn-seed-calculator, mulch-calculator, square-footage-calculator]
updated: 2026-12-08
sources:
  - "Areas are plain geometry. Roll sizes (US and Canada 2 ft x 5 ft, UK 1 m2) and pallet areas (about 450 sq ft or 50 m2) are typical figures that vary by grower and were not re-checked on 2026-12-08; the waste percentages are common landscaping rules of thumb. Check the official source or ask the grower."
---

Sod gives you a lawn in a day, but you pay for every roll, so ordering the right amount matters. This guide explains how sod is packaged, how to measure a lawn that is not a neat rectangle and how much extra to allow. The [[sod-calculator]] does the sums; [[lawn-seed-calculator]] is the alternative if you would rather grow grass from seed, [[square-footage-calculator]] helps with the measuring and [[mulch-calculator]] covers the beds around the lawn.

## What it is

**Sod** is grass grown on a farm and cut with a layer of soil and roots so that it can be laid like a carpet. It arrives as:

- **Rolls.** A common size in the US and Canada is 2 ft by 5 ft, or 10 sq ft. In the UK and Europe a turf roll is often 1 m2, 0.4 m by 2.5 m. Big rolls of about 10 m2 are laid with machines.
- **Slabs.** Small rectangles, such as 16 in by 24 in (2.67 sq ft), often used for warm-season grasses.
- **Pallets.** A pallet holds about 450 sq ft, or 50 m2, and many growers sell by the pallet.

Growers differ, so the supplier's quote always wins over a general figure.

## How to use it

1. Sketch the lawn and split it into rectangles, circles and triangles.
2. Work out each area: length times width, 0.785 times diameter squared, or half base times height.
3. Add the pieces and subtract anything inside the lawn that will not get sod.
4. Add 5 percent for a simple shape or 10 percent for curves and corners.
5. Divide by the area of one roll and round up.

## A worked example

A 30 ft by 40 ft lawn is 1,200 sq ft. With 5 percent extra that is 1,260 sq ft, so 126 rolls of 10 sq ft, which is 2.8 pallets: 2 pallets and 36 loose rolls. Add a circle 10 ft across (78.5 sq ft) and a triangle 12 ft by 8 ft (48 sq ft) and take off a 20 ft by 10 ft house (200 sq ft): 1,126.5 sq ft, or 119 rolls at 5 percent. At 10 percent waste the same lawn needs 124 rolls, which at 6.50 a roll costs 806.

## Checked with the tools

All of these came from `netArea()` and `sod()` in `src/lib/everyday/sod-calculator.ts`, run in Node. The chart shows the rolls needed for lawns of 200 to 2,000 sq ft with 5 and 10 percent extra, using 10 sq ft rolls.

<!-- fig:rolls -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 318" role="img" aria-label="Rolls grow in a straight line with area. A 2,000 sq ft lawn needs 200 rolls with no extra, 210 with 5 percent and 220 with 10 percent." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Rolls to order by lawn area</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Rolls to order by lawn area</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--line)"/><text x="52" y="276" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="225.8" y2="225.8" style="stroke:var(--line)"/><text x="52" y="229.8" text-anchor="end" style="fill:var(--muted)">50</text><line x1="58" x2="546" y1="179.5" y2="179.5" style="stroke:var(--line)"/><text x="52" y="183.5" text-anchor="end" style="fill:var(--muted)">100</text><line x1="58" x2="546" y1="133.3" y2="133.3" style="stroke:var(--line)"/><text x="52" y="137.3" text-anchor="end" style="fill:var(--muted)">150</text><line x1="58" x2="546" y1="87" y2="87" style="stroke:var(--line)"/><text x="52" y="91" text-anchor="end" style="fill:var(--muted)">200</text><line x1="139.3" x2="139.3" y1="272" y2="276" style="stroke:var(--muted)"/><text x="139.3" y="289" text-anchor="middle" style="fill:var(--muted)">500</text><line x1="274.9" x2="274.9" y1="272" y2="276" style="stroke:var(--muted)"/><text x="274.9" y="289" text-anchor="middle" style="fill:var(--muted)">1e+3</text><line x1="410.4" x2="410.4" y1="272" y2="276" style="stroke:var(--muted)"/><text x="410.4" y="289" text-anchor="middle" style="fill:var(--muted)">1.5e+3</text><line x1="546" x2="546" y1="272" y2="276" style="stroke:var(--muted)"/><text x="546" y="289" text-anchor="middle" style="fill:var(--muted)">2e+3</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--muted)"/><text x="302" y="310" text-anchor="middle" style="fill:var(--ink)">Lawn area (sq ft)</text><text transform="translate(14 161) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Rolls of 10 sq ft</text><path d="M58 252.6L112.2 233.2L166.4 213.7L220.7 194.3L274.9 174.9L329.1 155.5L383.3 136L437.6 116.6L491.8 97.2L546 77.8" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 251.7L112.2 231.3L166.4 211L220.7 190.6L274.9 170.3L329.1 149.9L383.3 129.5L437.6 109.2L491.8 88.9L546 68.5" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round"/><path d="M58 253.5L112.2 235L166.4 216.5L220.7 198L274.9 179.5L329.1 161L383.3 142.5L437.6 124L491.8 105.5L546 87" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round;stroke-dasharray:5 4"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">5% extra (simple shape)</text><line x1="249.6" x2="261.6" y1="36" y2="36" style="stroke:var(--ink);stroke-width:2"/><text x="265.6" y="40" style="fill:var(--muted)">10% extra (curves)</text><line x1="405.2" x2="417.2" y1="36" y2="36" style="stroke:var(--ink);stroke-width:2;stroke-dasharray:5 4"/><text x="421.2" y="40" style="fill:var(--muted)">No extra</text><text class="fibub-mark" x="546" y="310" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Rolls from sod() in src/lib/everyday/sod-calculator.ts for lawns of 200 to 2,000 sq ft and 10 sq ft rolls, with no extra, 5 percent and 10 percent.</figcaption></figure>
<!-- /fig:rolls -->

The gap between the lines grows with the lawn: on 2,000 sq ft, the extra 5 percent is 10 more rolls, which is why the shape matters.

## Where it is used

- **New-build lawns.** An instant lawn before the house is sold.
- **Repairing bare patches.** A few rolls cut to shape, with the roll size known first.
- **Slopes and ditches.** Sod holds soil better than seed in the first rain.
- **Sports and play areas.** A sturdy surface in a week or two.

## Common mistakes

- **Using the area without waste.** Cutting around curves leaves offcuts.
- **Forgetting to subtract the house.** You would pay for sod you never lay.
- **Mixing units.** Check whether the roll area is in sq ft or m2.
- **Ordering too early.** Stacked rolls heat and spoil within a day or two.
- **Laying on hard ground.** Loosen the soil first; follow the grower's advice.

## Questions people ask

**How long can sod wait?** Lay it within about 24 hours of delivery in warm weather; keep it shaded and damp.

**Is sod better than seed?** It costs more but gives a lawn at once. Seed is cheaper and slower.

**How many rolls per pallet?** About 45 to 50 rolls of 10 sq ft, so 450 to 500 sq ft; ask the grower.

**Does sod need watering?** Yes, daily at first, so the roots grow into the soil beneath.
