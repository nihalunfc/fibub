---
title: "How siding is measured: squares, exposure and waste explained"
seoTitle: "How siding is measured: squares, exposure and waste"
summary: "How installers turn walls, gables, doors and windows into squares of siding, why piece coverage depends on exposure, and how much waste to allow."
tools: [siding-calculator, square-footage-calculator, roof-calculator, paint-calculator]
updated: 2026-12-08
sources:
  - "Wall area = perimeter x height + gable triangles (1/2 x width x rise) - openings; one roofing/siding square = 100 sq ft. Plain geometry and fibub's own working."
  - "Piece coverage = length x exposure: vinyl double-4 panel 12 ft x 8 in = 8 sq ft, fibre cement 12 ft plank with 6.25 in showing = 6.25 sq ft, wood lap 12 ft x 6 in = 6 sq ft. These are typical examples NOT checked against a maker's page on 2026-12-08: the pack label and maker's instructions rule. Check the official source."
  - "10% waste, 12.5 ft J-channel and starter pieces and 10 to 12.5 ft corner posts are common rules of thumb, all editable."
---

Siding is ordered in "squares" and sold in pieces that look bigger than they cover, which is why first-time buyers often come up short. This guide explains how the numbers fit together, for homeowners pricing a re-clad and anyone checking a quote. Measure the walls with the [[square-footage-calculator]], compare with [[roof-calculator]] for the roof above them, and see [[paint-calculator]] if you will paint rather than clad.

## What it is

A **square** is 100 square feet of wall. Wall area is the distance around the house times the wall height, plus any gable triangles (half the width times the rise), minus doors and windows. Then add waste.

A piece does not cover its full size. Boards overlap, and only the visible part, the **exposure**, counts. A 12 ft vinyl panel showing 8 inches covers 12 × 8 ÷ 12 = 8 sq ft. A fibre cement plank with 6.25 inches showing covers 6.25 sq ft per 12 ft. The pack label gives the real figure.

Trim is counted separately: outside corner posts as tall as the wall, J-channel around each door and window, and a starter strip along the bottom edge.

## How to use it

1. Measure the distance around the house and the wall height (use the full height for two storeys).
2. Add the gable ends with their width and rise.
3. Count doors and windows and give their sizes.
4. Pick the siding type, then adjust the coverage per piece if your product differs.
5. Read squares, pieces and trim, then round up to whole boxes.

## A worked example

A two-storey house with 108 ft around and 18 ft walls has 1,944 sq ft of wall. Two gables 24 ft wide and 8 ft tall add 192. Two doors (3 by 6.67 ft) and 12 windows (3 by 5 ft) remove 220, leaving 1,916 sq ft. With 12% waste you order 2,146 sq ft, which is 21.5 squares. In fibre cement at 6.25 sq ft a piece that is 344 pieces; trim comes to 6 corner posts, 18 J-channel pieces and 9 starter strips.

## Checked with the tools

All of the above came from `siding()` in `src/lib/everyday/siding-calculator.ts`: wall 1,944, gable 192, openings 220.02, net 1,915.98, order 2,145.9, 21.5 squares, 344 pieces, 6 corners, 18 J-channel and 9 starter pieces.

The chart shows how many squares the same house needs as the waste allowance rises.

<!-- fig:waste -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 300" role="img" aria-label="The example house needs 19.2 squares with no waste, 21.5 squares at 12% and 23 squares at 20%." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Siding squares to order, by waste allowance</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Siding squares to order, by waste allowance</text><line x1="58" x2="546" y1="231.8" y2="231.8" style="stroke:var(--line)"/><text x="52" y="235.8" text-anchor="end" style="fill:var(--muted)">16</text><line x1="58" x2="546" y1="187.4" y2="187.4" style="stroke:var(--line)"/><text x="52" y="191.4" text-anchor="end" style="fill:var(--muted)">18</text><line x1="58" x2="546" y1="143" y2="143" style="stroke:var(--line)"/><text x="52" y="147" text-anchor="end" style="fill:var(--muted)">20</text><line x1="58" x2="546" y1="98.6" y2="98.6" style="stroke:var(--line)"/><text x="52" y="102.6" text-anchor="end" style="fill:var(--muted)">22</text><line x1="58" x2="546" y1="54.2" y2="54.2" style="stroke:var(--line)"/><text x="52" y="58.2" text-anchor="end" style="fill:var(--muted)">24</text><line x1="58" x2="58" y1="254" y2="258" style="stroke:var(--muted)"/><text x="58" y="271" text-anchor="middle" style="fill:var(--muted)">0</text><line x1="180" x2="180" y1="254" y2="258" style="stroke:var(--muted)"/><text x="180" y="271" text-anchor="middle" style="fill:var(--muted)">5</text><line x1="302" x2="302" y1="254" y2="258" style="stroke:var(--muted)"/><text x="302" y="271" text-anchor="middle" style="fill:var(--muted)">10</text><line x1="424" x2="424" y1="254" y2="258" style="stroke:var(--muted)"/><text x="424" y="271" text-anchor="middle" style="fill:var(--muted)">15</text><line x1="546" x2="546" y1="254" y2="258" style="stroke:var(--muted)"/><text x="546" y="271" text-anchor="middle" style="fill:var(--muted)">20</text><line x1="58" x2="546" y1="254" y2="254" style="stroke:var(--muted)"/><text x="302" y="292" text-anchor="middle" style="fill:var(--ink)">Waste (%)</text><text transform="translate(14 143) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Squares (100 sq ft)</text><path d="M58 161.6L180 140.3L302 119L424 97.9L546 76.6" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><text class="fibub-mark" x="546" y="292" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Squares to order for the worked-example house from siding() in src/lib/everyday/siding-calculator.ts as the waste percentage rises. Each extra 5% adds about one square.</figcaption></figure>
<!-- /fig:waste -->

## Where it is used

- **Re-cladding a house**: getting a supplier quote that you can check.
- **Sheds and garages**: the same wall maths on a smaller scale.
- **Comparing materials**: pieces needed differ because exposure differs.
- **Insurance and repairs**: estimating a damaged wall's replacement.

## Why exposure matters, and how to choose a material

Exposure is the strip of each board left showing after the next course overlaps it. Two products that are both "12 feet long" can cover very different areas, so compare them by coverage per piece and by price per square, not per piece. Vinyl is light, cheap to buy and quick to hang, fibre cement is heavier and takes paint well, and wood needs the most upkeep but is easy to cut and repair. Each has its own rules for nailing, gaps and clearance above the ground, which come from the maker's installation instructions, so check them before you order. For a long wall, plan where the joints will fall so that they are staggered and not lined up in the middle of a window. Waste is not just offcuts: it also covers pieces damaged on site and the spare you want to keep for a future repair, because colours can change between production runs.

## Common mistakes

- **Using piece length as coverage.** Only the exposed part counts.
- **Forgetting gables.** They can be a tenth of the total.
- **Under-allowing waste.** Diagonals and many windows need more than 10%.
- **Skipping trim.** Corners and J-channel are bought separately.
- **Not rounding up.** Order whole boxes and keep a spare for repairs.

## Questions people ask

**Do I subtract small windows?** You can leave them in as free waste.

**How much waste is typical?** About 10%; 15% for complex walls.

**Is fibre cement sold the same way?** By the plank, so exposure again decides coverage; check the maker's page.
