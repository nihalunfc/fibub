---
title: "How countertops are measured and priced: depth, overhang and slabs"
seoTitle: "How countertops are measured: depth, overhang, slabs"
summary: "How fabricators measure straight, L and U countertops, why corners are counted once, what overhang and cut-outs do to the price, and how slabs are estimated."
tools: [countertop-calculator, square-footage-calculator, tile-calculator, flooring-calculator]
updated: 2026-12-08
sources:
  - "Area = outside length of each run x depth, with the shared corner counted once; depth = cabinet depth + front overhang; backsplash = height x length of the runs. Plain geometry and fibub's own working."
  - "Defaults are common examples NOT checked against a standard on 2026-12-08: 24 in base cabinets, 1.5 in overhang (25.5 in deep), 4 in backsplash, a 126 x 63 in slab, 85% of a slab usable, 10% waste, a 30 x 18 in sink cut-out. Slab sizes, edge details and seam rules vary by stone and fabricator: ask yours. Check the official source (your fabricator)."
  - "Prices are editable examples, not quotes. 1 sq ft = 144 sq in = 0.0929 m2."
---

A countertop quote is a number of square feet times a price, so being able to check the square feet puts you in control. This guide explains how stone and solid-surface tops are measured, for homeowners planning a kitchen and anyone comparing fabricators. Start from room dimensions with the [[square-footage-calculator]], and see [[tile-calculator]] if the backsplash will be tile and [[flooring-calculator]] for the floor beneath.

## What it is

A countertop is a set of rectangles. A straight run is its length times its depth. An L or U shape is the same rectangles, but the corner square where two runs meet is only counted once, which is why you give **outside lengths**: the L's runs A and B are measured to the outer edges, and the area is A × depth + (B − depth) × depth.

**Depth** is the cabinet depth plus the overhang: typically 24 + 1.5 = 25.5 inches. A **backsplash** adds a strip of its height along the length of the runs.

**Cut-outs** for a sink or cooktop are removed from the stone, but fabricators normally charge for the full area, because the piece cut out is not usable. Waste for seams and offcuts is added on top, and the order area is compared with the usable part of a slab to estimate how many slabs are needed. Slab sizes vary; 126 by 63 inches is a common size for engineered quartz.

## How to use it

1. Pick straight, L or U and type each run's outside length.
2. Set cabinet depth, overhang and backsplash height.
3. Add sink or cooktop cut-outs and the slab size.
4. Type a price per square foot from your quote.
5. Read the finished area, order area, slabs and cost.

## A worked example

A U-shaped kitchen with legs of 96 inches, a back run of 144 inches and 25.5 inch depth: the back is 144 × 25.5 = 3,672 sq in, and each leg adds (96 − 25.5) × 25.5 = 1,797.75 sq in. In total 7,267.5 sq in, or 50.5 sq ft. Adding 10% waste gives 55.5 sq ft. A slab of 126 by 63 inches with 85% usable gives 46.9 sq ft, so you need 2 slabs. At an example 70 per sq ft the finished top is about 3,533.

## Checked with the tools

The example comes from `countertop()` in `src/lib/everyday/countertop-calculator.ts`: gross 50.47 sq ft, order 55.52 sq ft, 2 slabs and a cost of 3,532.81.

The chart compares the area of straight, L and U layouts as the overhang increases, with the same run lengths.

<!-- fig:overhang -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 318" role="img" aria-label="More overhang adds a little area on every run. The U-shape example grows from 48 sq ft at no overhang to 52.9 sq ft at 3 inches." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Countertop area by overhang (24 in cabinets)</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Countertop area by overhang (24 in cabinets)</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--line)"/><text x="52" y="276" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="198" y2="198" style="stroke:var(--line)"/><text x="52" y="202" text-anchor="end" style="fill:var(--muted)">20</text><line x1="58" x2="546" y1="124" y2="124" style="stroke:var(--line)"/><text x="52" y="128" text-anchor="end" style="fill:var(--muted)">40</text><line x1="58" x2="546" y1="50" y2="50" style="stroke:var(--line)"/><text x="52" y="54" text-anchor="end" style="fill:var(--muted)">60</text><line x1="58" x2="58" y1="272" y2="276" style="stroke:var(--muted)"/><text x="58" y="289" text-anchor="middle" style="fill:var(--muted)">0</text><line x1="139.3" x2="139.3" y1="272" y2="276" style="stroke:var(--muted)"/><text x="139.3" y="289" text-anchor="middle" style="fill:var(--muted)">0.5</text><line x1="220.7" x2="220.7" y1="272" y2="276" style="stroke:var(--muted)"/><text x="220.7" y="289" text-anchor="middle" style="fill:var(--muted)">1</text><line x1="302" x2="302" y1="272" y2="276" style="stroke:var(--muted)"/><text x="302" y="289" text-anchor="middle" style="fill:var(--muted)">1.5</text><line x1="383.3" x2="383.3" y1="272" y2="276" style="stroke:var(--muted)"/><text x="383.3" y="289" text-anchor="middle" style="fill:var(--muted)">2</text><line x1="464.7" x2="464.7" y1="272" y2="276" style="stroke:var(--muted)"/><text x="464.7" y="289" text-anchor="middle" style="fill:var(--muted)">2.5</text><line x1="546" x2="546" y1="272" y2="276" style="stroke:var(--muted)"/><text x="546" y="289" text-anchor="middle" style="fill:var(--muted)">3</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--muted)"/><text x="302" y="310" text-anchor="middle" style="fill:var(--ink)">Front overhang (in)</text><text transform="translate(14 161) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Area (sq ft)</text><path d="M58 94.4L139.3 91.3L220.7 88.3L302 85.3L383.3 82.3L464.7 79.3L546 76.3" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 138.8L139.3 136.4L220.7 133.9L302 131.5L383.3 129L464.7 126.6L546 124.2" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><path d="M58 212.8L139.3 211.6L220.7 210.3L302 209.1L383.3 207.9L464.7 206.6L546 205.4" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round;stroke-dasharray:5 4"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">U-shape 96/144/96 in</text><line x1="228" x2="240" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="244" y="40" style="fill:var(--muted)">L-shape 96 and 144 in</text><line x1="405.2" x2="417.2" y1="36" y2="36" style="stroke:var(--ink);stroke-width:2;stroke-dasharray:5 4"/><text x="421.2" y="40" style="fill:var(--muted)">Straight 144 in</text><text class="fibub-mark" x="546" y="310" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Area from area() in src/lib/everyday/countertop-calculator.ts for three layouts as the overhang grows. Overhang adds area along every run, so the biggest layout gains the most.</figcaption></figure>
<!-- /fig:overhang -->

## Where it is used

- **Kitchen remodels**: budgeting before quotes arrive.
- **Bathroom vanities and laundry rooms**: small straight runs.
- **Bars and islands**: one more rectangle, with overhang on the seating side.
- **Comparing materials**: laminate, quartz and granite are priced per square foot.

## Edges, seams and the fabricator's layout

The simple area is only the start. A fabricator lays the pieces out on a slab like a jigsaw, trying to keep the grain and pattern flowing and to put seams in the least visible places, usually near the sink or at the corner of an L. A very long run may need a seam, and a U-shape often needs two. Edge profiles such as a square, rounded or bevelled edge can be priced by the linear foot, and a thicker edge detail may cost extra. Some fabricators charge a minimum area even for a small vanity top, and many charge separately for the sink cut-out, a faucet hole or a cooktop. Leftover pieces from the slab can sometimes be made into a backsplash or a shelf, so ask. Because slabs are sold whole, you may pay for the entire slab even if you use most of it, which is why the slab count in this tool is worth comparing with the quote.

## Common mistakes

- **Adding the corner twice.** Use outside lengths.
- **Forgetting the overhang.** It adds area on every run.
- **Deducting cut-outs from the price.** Most fabricators do not.
- **Assuming one slab.** Seams, patterns and slab size change the count.
- **Leaving out the backsplash.** It is priced as stone too.

## Questions people ask

**Why do quotes differ from my numbers?** Edge profiles, seams and minimum charges add cost.

**Does a thicker slab change area?** No, but it can change the price per square foot.

**Can I use metric?** Yes, the tool switches to centimetres and square metres.
