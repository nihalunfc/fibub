---
title: "How to work out how much water a garden pond holds, and what size liner it needs"
seoTitle: "How much water does a pond hold? Liner and pump sizing"
summary: "How pond volume depends on shape and average depth, why the liner is longer than the pond, and how pump flow and fish numbers follow from the gallons."
tools: [pond-calculator, pool-calculator, aquarium-calculator, gravel-calculator]
updated: 2026-12-08
sources:
  - "Volume, surface and weight are geometry: 7.48052 US gallons per cubic foot, 28.3168 litres per cubic foot, 8.345 lb per US gallon."
  - "The irregular-pond 70 percent factor, the liner formula, the once-an-hour pump rule and the fish-per-gallon rules are common hobby rules of thumb, not standards, and were not re-checked on 2026-12-08. Check the official source and local rules on pond depth and fencing."
---

Almost everything you buy for a pond depends on how much water it holds: the liner, the pump, the treatments and the number of fish. This guide shows how to find that figure by hand. The [[pond-calculator]] does it for any shape, and the same ideas work for [[pool-calculator]] and [[aquarium-calculator]]; [[gravel-calculator]] sizes the stones for the edge and the bottom.

## What it is

**Volume** is length times width times average depth for a rectangle. An oval or round pond fills pi over 4, or 0.785, of its bounding box, and an irregular kidney shape about 0.7. The answer is in cubic feet or cubic metres; multiply cubic feet by 7.48 for US gallons or 28.3 for litres.

Use the **average** depth. A pond with a 1 ft shelf and a 3 ft deep end averages about 2 ft; using the deepest point would overstate the water by half.

The **liner** has to line the bottom, climb both sides and still have a bit to spare under the edge stones. So each dimension is length (or width) plus two depths plus two overlaps, usually 1 ft each. The **pump** is picked so that it moves the pond's volume in an hour, or about every half hour for koi.

## How to use it

1. Measure the longest length and widest width of the water, then the depths at a few points and average them.
2. Pick the shape factor: 1 for a rectangle, 0.785 for an oval or round, 0.7 for free-form.
3. Multiply, then convert to gallons or litres.
4. Work out the liner from the length and width, the depth and the overlap.
5. Pick a pump by gallons an hour at your lift height, and plan fish by adult size.

## A worked example

A 10 ft by 6 ft rectangle with a 2 ft average depth holds 120 cubic feet: 898 US gallons or 3,398 litres, and about 7,490 lb of water. The liner is 10 + 4 + 2 = 16 ft by 6 + 4 + 2 = 12 ft. A pump for one turnover an hour moves 898 gallons per hour. The same dimensions as a free-form pond hold 628 gallons, and an 8 ft round pond of the same depth holds 752. At 1 inch of fish per 10 gallons (small fish) the pond suits about 90 inches; at 1 inch per 25 gallons (koi) about 36 inches.

## Checked with the tools

These figures came from `pondCuFt()`, `liner()` and `pumpGph()` in `src/lib/everyday/pond-calculator.ts`, run in Node. The chart shows how the volume of three rectangular ponds grows with average depth.

<!-- fig:volume -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 318" role="img" aria-label="Volume grows in a straight line with depth. At 2 ft deep an 8 by 5 ft pond holds about 600 gallons, a 10 by 6 ft pond 898 and a 12 by 8 ft pond about 1,436." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Pond volume by average depth</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Pond volume by average depth</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--line)"/><text x="52" y="276" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="198" y2="198" style="stroke:var(--line)"/><text x="52" y="202" text-anchor="end" style="fill:var(--muted)">1e+3</text><line x1="58" x2="546" y1="124" y2="124" style="stroke:var(--line)"/><text x="52" y="128" text-anchor="end" style="fill:var(--muted)">2e+3</text><line x1="58" x2="546" y1="50" y2="50" style="stroke:var(--line)"/><text x="52" y="54" text-anchor="end" style="fill:var(--muted)">3e+3</text><line x1="58" x2="58" y1="272" y2="276" style="stroke:var(--muted)"/><text x="58" y="289" text-anchor="middle" style="fill:var(--muted)">1</text><line x1="139.3" x2="139.3" y1="272" y2="276" style="stroke:var(--muted)"/><text x="139.3" y="289" text-anchor="middle" style="fill:var(--muted)">1.5</text><line x1="220.7" x2="220.7" y1="272" y2="276" style="stroke:var(--muted)"/><text x="220.7" y="289" text-anchor="middle" style="fill:var(--muted)">2</text><line x1="302" x2="302" y1="272" y2="276" style="stroke:var(--muted)"/><text x="302" y="289" text-anchor="middle" style="fill:var(--muted)">2.5</text><line x1="383.3" x2="383.3" y1="272" y2="276" style="stroke:var(--muted)"/><text x="383.3" y="289" text-anchor="middle" style="fill:var(--muted)">3</text><line x1="464.7" x2="464.7" y1="272" y2="276" style="stroke:var(--muted)"/><text x="464.7" y="289" text-anchor="middle" style="fill:var(--muted)">3.5</text><line x1="546" x2="546" y1="272" y2="276" style="stroke:var(--muted)"/><text x="546" y="289" text-anchor="middle" style="fill:var(--muted)">4</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--muted)"/><text x="302" y="310" text-anchor="middle" style="fill:var(--ink)">Average depth (ft)</text><text transform="translate(14 161) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">US gallons</text><path d="M58 249.9L139.3 238.8L220.7 227.7L302 216.6L383.3 205.5L464.7 194.5L546 183.4" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round;stroke-dasharray:5 4"/><path d="M58 238.8L139.3 222.2L220.7 205.5L302 189L383.3 172.4L464.7 155.7L546 139.2" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><path d="M58 218.9L139.3 192.3L220.7 165.7L302 139.2L383.3 112.6L464.7 86L546 59.4" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2;stroke-dasharray:5 4"/><text x="74" y="40" style="fill:var(--muted)">8 x 5 ft</text><line x1="141.6" x2="153.6" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="157.6" y="40" style="fill:var(--muted)">10 x 6 ft</text><line x1="232.4" x2="244.4" y1="36" y2="36" style="stroke:var(--ink);stroke-width:2"/><text x="248.4" y="40" style="fill:var(--muted)">12 x 8 ft</text><text class="fibub-mark" x="546" y="310" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>US gallons from pondCuFt() in src/lib/everyday/pond-calculator.ts for three rectangular ponds with average depth 1 to 4 ft. Doubling the depth doubles the water; the liner grows by 2 ft in each direction for every extra foot.</figcaption></figure>
<!-- /fig:volume -->

Volume rises in a straight line with depth, so deepening a pond by half adds half as much water again. The liner grows too: each extra foot of depth adds 2 ft to both dimensions.

## Where it is used

- **Wildlife and plant ponds.** Shelves at different depths host marginal plants.
- **Koi and goldfish ponds.** Deeper water stays cooler in summer and ice-free in winter.
- **Fountains and water features.** The pump is sized for the water in the basin, plus the lift.
- **Rain gardens and swales.** The same volume maths shows how much runoff they store.

## Common mistakes

- **Using the deepest point as the average.** Sloped sides and shelves reduce the real volume.
- **Buying an exact-size liner.** Allow the overlap; liners settle and shrink.
- **Trusting the pump label.** It is for zero lift; pick by flow at your height.
- **Overstocking.** Fish grow; plan for adult length.
- **Skipping local rules.** Deep water may need fencing or permits.

## Questions people ask

**How deep should the pond be?** For fish, usually at least 2 ft (60 cm) in part of the pond; check local advice for frozen winters.

**Why is my water turning green?** Too much sun, too many nutrients and too little filtration. Shade, plants and a filter help.

**Can I use tap water?** Most people do and add a dechlorinator if the supply is chlorinated; follow the product label.

**How many gallons is a litre?** One US gallon is 3.785 litres.
