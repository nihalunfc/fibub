---
title: "How much space do I need in a storage unit? Sizes from 5x5 to 10x30"
seoTitle: "How much space do you need in a storage unit"
summary: "What fits in a 5x5 to 10x30 ft storage unit, how to count cubic feet from boxes and furniture, and why you should never plan to fill it completely."
tools: [storage-unit-size, moving-box-calculator, moving-truck-size, volume-calculator]
updated: 2026-12-08
sources:
  - "Volumes from typical item sizes (length x width x height in inches / 1,728 = cubic feet); standard moving boxes of 1.5, 3 and 4.5 cu ft are common retail sizes. The common unit sizes 5 x 5 to 10 x 30 ft and the 8 ft ceiling are typical of US and Canadian self-storage; fibub did not re-open a storage company page on 2026-12-08, so check the official source, your storage company's own size guide."
  - "No rent is built in: the cost is the price per square foot you type."
---

Renting too small a unit means a second trip and a second rental; renting too big means paying for air. This guide shows how to count what you own in cubic feet and match it to the standard sizes. To do the sums for your own pile, use the [[storage-unit-size]] tool. [[moving-box-calculator]] tells you how many boxes a home needs, [[moving-truck-size]] covers the vehicle to carry it, and [[volume-calculator]] handles odd shapes.

## What it is

A storage unit is a box with a floor area and a ceiling height, usually about 8 ft. Its volume is length x width x height, so a 5 x 10 ft unit holds 5 x 10 x 8 = 400 cubic feet. You will never fill all of that: you need an aisle, furniture leaves gaps and boxes cannot go into the corners of doorways. A realistic share is 60 to 80 percent, so the 5 x 10 holds about 280 cu ft at 70 percent.

Your belongings have a volume too. A standard medium box is 3 cu ft. Larger items are counted as the box around them: a queen mattress, 80 x 60 x 10 in, is 27.8 cu ft; a three-seat sofa, 84 x 36 x 34 in, is 59.5 cu ft. Add them up, then pick the smallest unit whose usable volume covers the total.

Floor area is also how most companies price a unit, so to compare quotes, work out the price per square foot: divide the rent by length x width. Bigger units often have a lower rate per square foot, but not always.

## How to use it

1. List your items and boxes with a count for each.
2. Add odd items as length x width x height in feet.
3. Choose how full you can pack: 60% if you want to walk in, 80% if you will stack neatly.
4. Find the smallest unit whose usable volume covers the total.
5. Compare the rent of that unit and the next size up.

## A worked example

20 medium boxes (60 cu ft), a queen mattress (27.8), a dresser (21.3) and a sofa (59.5) make **168.5 cu ft**. At 70 percent, a 5 x 5 unit holds 140 cu ft (25 x 8 x 0.7), too small. A 5 x 10 holds 280, so it fits, with the load filling about 42 percent of the unit's volume. Add a fridge (34.4), two dining tables (75) and 40 more boxes (120) and the load is 397.9 cu ft, which needs a **10 x 10 ft** (560 cu ft).

## Checked with the tools

The totals above come from the tool's own code (`src/lib/everyday/storage-unit-size.ts`): `totalCuFt()` gave 168.53 and `pickUnit()` chose 5 x 10 ft. The chart is `usable()` for the six standard sizes at three fill shares, with the example load drawn across it.

<!-- fig:capacity -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 318" role="img" aria-label="Cubic feet you can fill grows in a straight line with the unit floor area. At 70 percent full a 5 by 10 holds 280 and a 10 by 10 holds 560. The 169 cubic foot example load is above the 5 by 5 line and below the 5 by 10." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>What fits, by unit floor area (8 ft high)</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">What fits, by unit floor area (8 ft high)</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--line)"/><text x="52" y="276" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="216.5" y2="216.5" style="stroke:var(--line)"/><text x="52" y="220.5" text-anchor="end" style="fill:var(--muted)">500</text><line x1="58" x2="546" y1="161" y2="161" style="stroke:var(--line)"/><text x="52" y="165" text-anchor="end" style="fill:var(--muted)">1e+3</text><line x1="58" x2="546" y1="105.5" y2="105.5" style="stroke:var(--line)"/><text x="52" y="109.5" text-anchor="end" style="fill:var(--muted)">1.5e+3</text><line x1="58" x2="546" y1="50" y2="50" style="stroke:var(--line)"/><text x="52" y="54" text-anchor="end" style="fill:var(--muted)">2e+3</text><line x1="58" x2="58" y1="272" y2="276" style="stroke:var(--muted)"/><text x="58" y="289" text-anchor="middle" style="fill:var(--muted)">0</text><line x1="139.3" x2="139.3" y1="272" y2="276" style="stroke:var(--muted)"/><text x="139.3" y="289" text-anchor="middle" style="fill:var(--muted)">50</text><line x1="220.7" x2="220.7" y1="272" y2="276" style="stroke:var(--muted)"/><text x="220.7" y="289" text-anchor="middle" style="fill:var(--muted)">100</text><line x1="302" x2="302" y1="272" y2="276" style="stroke:var(--muted)"/><text x="302" y="289" text-anchor="middle" style="fill:var(--muted)">150</text><line x1="383.3" x2="383.3" y1="272" y2="276" style="stroke:var(--muted)"/><text x="383.3" y="289" text-anchor="middle" style="fill:var(--muted)">200</text><line x1="464.7" x2="464.7" y1="272" y2="276" style="stroke:var(--muted)"/><text x="464.7" y="289" text-anchor="middle" style="fill:var(--muted)">250</text><line x1="546" x2="546" y1="272" y2="276" style="stroke:var(--muted)"/><text x="546" y="289" text-anchor="middle" style="fill:var(--muted)">300</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--muted)"/><text x="302" y="310" text-anchor="middle" style="fill:var(--ink)">Floor area (sq ft)</text><text transform="translate(14 161) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Cubic feet you can fill</text><path d="M98.7 258.7L139.3 245.4L220.7 218.7L302 192.1L383.3 165.4L546 112.2" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round;stroke-dasharray:5 4"/><path d="M98.7 256.5L139.3 240.9L220.7 209.8L302 178.8L383.3 147.7L546 85.5" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><path d="M98.7 254.2L139.3 236.5L220.7 201L302 165.4L383.3 129.9L546 58.9" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round"/><path d="M98.7 253.2L546 253.2" style="fill:none;stroke:var(--muted);stroke-width:2;stroke-linejoin:round;stroke-dasharray:2 3"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2;stroke-dasharray:5 4"/><text x="74" y="40" style="fill:var(--muted)">60% full</text><line x1="141.6" x2="153.6" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="157.6" y="40" style="fill:var(--muted)">70% full</text><line x1="225.2" x2="237.2" y1="36" y2="36" style="stroke:var(--ink);stroke-width:2"/><text x="241.2" y="40" style="fill:var(--muted)">80% full</text><line x1="308.8" x2="320.8" y1="36" y2="36" style="stroke:var(--muted);stroke-width:2;stroke-dasharray:2 3"/><text x="324.8" y="40" style="fill:var(--muted)">Example load, 169 cu ft</text><text class="fibub-mark" x="546" y="310" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Usable cubic feet from usable() in src/lib/everyday/storage-unit-size.ts for the six common unit sizes (25 to 300 sq ft) at three fill shares. The dotted line is the 168.5 cu ft example load.</figcaption></figure>
<!-- /fig:capacity -->

The 168.5 cu ft line sits above the 5 x 5 at every fill share, so that size is too small even if you pack to 80 percent. It sits below the 5 x 10 line even at 60 percent.

## Where it is used

- **Moving between homes.** Storing furniture while a new home is ready.
- **Students.** Holding a room's contents over the summer.
- **Renovations.** Moving a room's contents out for a few weeks.
- **Small businesses.** Spare stock, trade show kit and paperwork.

## Common mistakes

- **Counting floor area only.** A tall stack of boxes uses the height too.
- **Planning for 100 percent.** Leave an aisle or you will have to unload everything to reach one box.
- **Ignoring the door width.** Large pieces must fit through the door and any lift.
- **Forgetting the little extras.** Bikes, garden tools and lamps add up quickly.
- **Buying by price alone.** A cheaper unit that is too small costs more if you need a second one.

## Questions people ask

**What fits in a 10 x 10?** At 70 percent it holds about 560 cu ft, which is a lot of furniture and boxes; add up your own list to see.

**How do I measure in metres?** Multiply cubic feet by 0.0283 for cubic metres, and square feet by 0.0929 for square metres.

**Is a climate-controlled unit smaller?** Often the unit is the same size; the rent is higher. Ask the company for its own dimensions.
