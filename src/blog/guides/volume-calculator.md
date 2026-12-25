---
title: "Volume of shapes and part-filled tanks explained"
seoTitle: "Volume of shapes and part-filled tanks explained"
summary: "How the volume of a box, cylinder, cone, sphere and pyramid is worked out, and why a round tank filled to a quarter of its depth is not a quarter full."
tools: [volume-calculator, concrete-calculator, pool-calculator, unit-converter]
updated: 2026-12-08
sources:
  - "Standard geometry formulas (box, cylinder, cone, sphere, pyramid, circle segment); no outside rates. Unit sizes are exact definitions: 1 inch = 25.4 mm, 1 foot = 0.3048 m, 1 US gallon = 3.785411784 L, 1 imperial gallon = 4.54609 L."
---

Volume is the space a solid fills, or what a container holds. It matters whenever you order material by the cubic metre or yard, fill a tank, or work out how much water a pond holds. This guide shows where each formula comes from, how to move between litres, cubic metres, cubic feet and gallons, and why a depth reading on a round tank misleads. To work out your own sizes, use the [[volume-calculator]]; [[concrete-calculator]] and [[pool-calculator]] apply the same ideas to specific jobs, and [[unit-converter]] changes units.

## What it is

For any shape with the same cross-section all the way up (a box or a cylinder), the volume is the **base area x height**. A box has base length x width; a cylinder has base pi x r^2, where r is the radius, half the diameter. A **cone** and a **pyramid** come to a point and hold exactly one third of the box or cylinder with the same base and height. A **sphere** has 4/3 x pi x r^3.

The units follow the cube: 1 m3 is 1,000 litres, 1 ft3 is 28.32 litres, 1 US gallon is 3.785 litres and an imperial gallon 4.546 litres. Cubing is why mixed units go wrong so fast: a mistake of 10% in one size is a mistake of 33% in the volume if it is in all three.

A **horizontal tank** is a cylinder on its side. When partly filled, the liquid fills the bottom slice (a circle segment) along the whole length, and the segment's area is r^2 x arccos((r - d) / r) - (r - d) x sqrt(2rd - d^2), where d is the depth. The volume is that area times the length.

## How to use it

1. Choose the shape and the unit you measured in.
2. Type each size, using the inside size for what a container holds.
3. For a tank, type the liquid depth from the bottom, or the percent full.
4. Read the volume in litres, cubic metres, cubic feet and gallons.
5. Copy the result, or change a size to see how sensitive it is.

## A worked example

A tank on its side is 1.5 m across and 4 m long, so it holds pi x 0.75^2 x 4 = 7.069 m3, which is 7,069 litres. The liquid is 0.45 m deep, 30% of the diameter. The segment area is 0.446 m2, so the liquid is 1.784 m3, or 1,784 litres. That is 25.2% of the tank, not 30%.

A conical pile of gravel 2 m across and 1.5 m high is one third of pi x 1^2 x 1.5 = 1.571 m3, or 1,571 litres.

## Checked with the tools

The numbers above come from the tool's own code, `src/lib/everyday/volume-calculator.ts`, run in Node: `volume('tank', 1.5, 4, 0.45)` gave 1,783.5 litres and 25.2%, and `volume('cone', 2, 0, 1.5)` gave 1,570.8 litres. The chart runs the tank formula for depths from 0 to 100% of the diameter.

<!-- fig:tank -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 318" role="img" aria-label="A tank lying on its side is 19.6 percent full at a quarter of its diameter, 50 percent full at half and 80.4 percent full at three quarters, so a depth reading is not a straight measure of volume." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>How full a lying round tank is by depth</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">How full a lying round tank is by depth</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--line)"/><text x="52" y="276" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="227.6" y2="227.6" style="stroke:var(--line)"/><text x="52" y="231.6" text-anchor="end" style="fill:var(--muted)">20</text><line x1="58" x2="546" y1="183.2" y2="183.2" style="stroke:var(--line)"/><text x="52" y="187.2" text-anchor="end" style="fill:var(--muted)">40</text><line x1="58" x2="546" y1="138.8" y2="138.8" style="stroke:var(--line)"/><text x="52" y="142.8" text-anchor="end" style="fill:var(--muted)">60</text><line x1="58" x2="546" y1="94.4" y2="94.4" style="stroke:var(--line)"/><text x="52" y="98.4" text-anchor="end" style="fill:var(--muted)">80</text><line x1="58" x2="546" y1="50" y2="50" style="stroke:var(--line)"/><text x="52" y="54" text-anchor="end" style="fill:var(--muted)">100</text><line x1="58" x2="58" y1="272" y2="276" style="stroke:var(--muted)"/><text x="58" y="289" text-anchor="middle" style="fill:var(--muted)">0</text><line x1="155.6" x2="155.6" y1="272" y2="276" style="stroke:var(--muted)"/><text x="155.6" y="289" text-anchor="middle" style="fill:var(--muted)">20</text><line x1="253.2" x2="253.2" y1="272" y2="276" style="stroke:var(--muted)"/><text x="253.2" y="289" text-anchor="middle" style="fill:var(--muted)">40</text><line x1="350.8" x2="350.8" y1="272" y2="276" style="stroke:var(--muted)"/><text x="350.8" y="289" text-anchor="middle" style="fill:var(--muted)">60</text><line x1="448.4" x2="448.4" y1="272" y2="276" style="stroke:var(--muted)"/><text x="448.4" y="289" text-anchor="middle" style="fill:var(--muted)">80</text><line x1="546" x2="546" y1="272" y2="276" style="stroke:var(--muted)"/><text x="546" y="289" text-anchor="middle" style="fill:var(--muted)">100</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--muted)"/><text x="302" y="310" text-anchor="middle" style="fill:var(--ink)">Liquid depth (% of the tank diameter)</text><text transform="translate(14 161) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Volume (% of full)</text><path d="M58 272L82.4 267.9L106.8 260.4L131.2 251.1L155.6 240.4L180 228.6L204.4 216L228.8 202.8L253.2 189.1L277.6 175.1L302 161L326.4 146.9L350.8 132.9L375.2 119.2L399.6 106L424 93.4L448.4 81.6L472.8 70.9L497.2 61.6L521.6 54.1L546 50" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 272L82.4 260.9L106.8 249.8L131.2 238.7L155.6 227.6L180 216.5L204.4 205.4L228.8 194.3L253.2 183.2L277.6 172.1L302 161L326.4 149.9L350.8 138.8L375.2 127.7L399.6 116.6L424 105.5L448.4 94.4L472.8 83.3L497.2 72.2L521.6 61.1L546 50" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round;stroke-dasharray:5 4"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">real tank</text><line x1="148.8" x2="160.8" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2;stroke-dasharray:5 4"/><text x="164.8" y="40" style="fill:var(--muted)">straight line</text><text class="fibub-mark" x="546" y="310" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Volume share from volume('tank', ...) in src/lib/everyday/volume-calculator.ts. The dashed line is what a straight reading of the depth would suggest.</figcaption></figure>
<!-- /fig:tank -->

## Where it is used

- **Ordering materials**: soil, sand, gravel and concrete are sold by the cubic metre or yard.
- **Tanks and drums**: fuel, water and chemical tanks are read by a dipstick of depth.
- **Cooking and crafts**: how much a bowl, a mould or a candle jar holds.
- **Gardens and ponds**: how much soil a raised bed takes or how much water a round pond holds.
- **School and science**: finding the density of an object from its mass and volume.

## Common mistakes

- **Using the radius as the diameter.** The formula needs radius; the tool asks for diameter and halves it.
- **Slant instead of height.** For a cone or pyramid, use the straight-up height.
- **Mixed units.** Keep every size in one unit, then convert the answer.
- **Reading a tank by depth only.** Near the bottom or top the volume changes slowly with depth; in the middle it changes fastest.
- **Forgetting the walls.** Use the inside size for capacity.

## Questions people ask

**Why is 50% depth exactly 50% full?** The tank is symmetrical, so half the depth splits the circle into equal halves.

**Is a US gallon the same as an imperial gallon?** No. The US gallon is about 17% smaller.

**What about a tank with rounded ends?** Domed or dished ends add a little to the capacity. Use the maker's stated figure when it matters and this tool for a close estimate.

**How do I find volume of an odd shape?** Split it into boxes, cylinders and cones and add the parts.
