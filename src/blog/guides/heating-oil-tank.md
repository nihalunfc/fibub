---
title: "Why a quarter on the oil gauge is not a quarter of the oil"
seoTitle: "Why a 1/4 oil gauge is not a quarter of the oil"
summary: "How oval and round heating oil tanks hold oil by depth, why gauges mislead, how to use a dipstick and how to plan the next delivery."
tools: [heating-oil-tank, heating-btu-calculator, propane-tank-calculator, heat-pump-cost]
updated: 2026-12-08
sources:
  - "Tank volume by depth is geometry: a stadium-shaped cross-section for oval tanks (44 in high by 27 in wide, 60 or 75 in long), the circle-segment formula for a round tank lying down, a straight cylinder for one standing. Common tank sizes from tank makers' catalogues, NOT re-opened on 2026-12-08: check the official source and the label on your tank."
  - "1 US gallon = 231 cubic inches = 3.785 litres. Daily use and order lines are your own numbers."
---

A heating oil gauge shows quarters, halves and three-quarters on a little dial, and it is natural to read them as fractions of the oil. They are fractions of the depth, and on most home tanks depth and oil do not move together. This guide explains why, how to check with a dipstick, and how to turn a reading into days of heat. To plan a delivery with numbers, use the [[heating-oil-tank]] tool; the [[heating-btu-calculator]] helps you see how much oil a winter takes, and [[propane-tank-calculator]] and [[heat-pump-cost]] cover other ways to heat.

## What it is

The standard home tank is an oval lying on its long side: about 44 inches high, 27 inches wide and 60 inches long for 275 gallons, or 75 inches long for 330 gallons. Its end is a stadium shape, two half circles joined by straight sides. Near the bottom and top the tank narrows, so the first few inches of oil hold little, and the middle inches hold the most.

For a round tank lying down the effect is stronger. The volume at a depth d in a circle of radius r follows the circle-segment formula, which rises slowly, then fast through the middle, then slowly again. A tank standing upright has straight sides, so depth and oil are directly proportional.

A float gauge reads the depth of the oil, not its volume, so the same quarter on the dial means different amounts of oil on each tank shape. Gauges can also stick, and the arm bends over the years.

## How to use it

1. Find your tank's size and shape on the label or from your supplier. An oval of 275 gallons is the most common.
2. Read the gauge, or push a dipstick straight down to the bottom, pull it out and measure the wet part.
3. Type the reading, or the depth, into the tool.
4. Type how much oil you burn on an average winter day. Divide your last two fills by the days between them if you are not sure.
5. Set the level at which you want to order, then read the days left and the date to phone for a delivery.
6. Re-check every week or two in the cold months; use rises in a cold snap.

## A worked example

On a 275 gallon oval tank (44 in high), oil at 11 in, a quarter of the depth, is 58 gallons, about 21% of the tank, not 69. At 22 in, half the depth, it is 137.5 gallons, exactly half. At 33 in, three-quarters of the depth, it is 217 gallons or 79%.

For a 330 gallon oval tank, 18 inches of oil comes to about 130 gallons. A round tank 36 inches across and 72 inches long lying down holds about 317 gallons when full, and 12 inches of oil is 93 gallons. At 3 gallons a day the first tank's 58 gallons lasts 19 days; with a 25-gallon reserve you would call in about 11 days.

## Checked with the tools

The numbers above were run through `fillFraction()` and `geometricGallons()` in `src/lib/everyday/heating-oil-tank.ts`, the same code as the tool, then scaled to the tank's stated size. The chart compares the three shapes.

<!-- fig:depth -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 318" role="img" aria-label="On a standing round tank depth and oil go together. On an oval tank 25% of the depth holds 21.2% of the oil; on a round tank lying down it holds 19.6%." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Share of oil in the tank by share of depth</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Share of oil in the tank by share of depth</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--line)"/><text x="52" y="276" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="227.6" y2="227.6" style="stroke:var(--line)"/><text x="52" y="231.6" text-anchor="end" style="fill:var(--muted)">20</text><line x1="58" x2="546" y1="183.2" y2="183.2" style="stroke:var(--line)"/><text x="52" y="187.2" text-anchor="end" style="fill:var(--muted)">40</text><line x1="58" x2="546" y1="138.8" y2="138.8" style="stroke:var(--line)"/><text x="52" y="142.8" text-anchor="end" style="fill:var(--muted)">60</text><line x1="58" x2="546" y1="94.4" y2="94.4" style="stroke:var(--line)"/><text x="52" y="98.4" text-anchor="end" style="fill:var(--muted)">80</text><line x1="58" x2="546" y1="50" y2="50" style="stroke:var(--line)"/><text x="52" y="54" text-anchor="end" style="fill:var(--muted)">100</text><line x1="58" x2="58" y1="272" y2="276" style="stroke:var(--muted)"/><text x="58" y="289" text-anchor="middle" style="fill:var(--muted)">0</text><line x1="155.6" x2="155.6" y1="272" y2="276" style="stroke:var(--muted)"/><text x="155.6" y="289" text-anchor="middle" style="fill:var(--muted)">20</text><line x1="253.2" x2="253.2" y1="272" y2="276" style="stroke:var(--muted)"/><text x="253.2" y="289" text-anchor="middle" style="fill:var(--muted)">40</text><line x1="350.8" x2="350.8" y1="272" y2="276" style="stroke:var(--muted)"/><text x="350.8" y="289" text-anchor="middle" style="fill:var(--muted)">60</text><line x1="448.4" x2="448.4" y1="272" y2="276" style="stroke:var(--muted)"/><text x="448.4" y="289" text-anchor="middle" style="fill:var(--muted)">80</text><line x1="546" x2="546" y1="272" y2="276" style="stroke:var(--muted)"/><text x="546" y="289" text-anchor="middle" style="fill:var(--muted)">100</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--muted)"/><text x="302" y="310" text-anchor="middle" style="fill:var(--ink)">Oil depth as a share of tank height (%)</text><text transform="translate(14 161) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Share of the oil (%)</text><path d="M58 272L82.4 260.9L106.8 249.8L131.2 238.7L155.6 227.6L180 216.5L204.4 205.4L228.8 194.3L253.2 183.2L277.6 172.1L302 161L326.4 149.9L350.8 138.8L375.2 127.7L399.6 116.6L424 105.5L448.4 94.4L472.8 83.3L497.2 72.2L521.6 61.1L546 50" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round;stroke-dasharray:5 4"/><path d="M58 272L82.4 267.3L106.8 258.9L131.2 248.7L155.6 237.1L180 224.9L204.4 212.1L228.8 199.4L253.2 186.5L277.6 173.9L302 161L326.4 148.1L350.8 135.5L375.2 122.6L399.6 109.9L424 97.1L448.4 84.9L472.8 73.3L497.2 63.1L521.6 54.7L546 50" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><path d="M58 272L82.4 267.8L106.8 260.5L131.2 251.1L155.6 240.5L180 228.5L204.4 216.1L228.8 202.7L253.2 189L277.6 175.2L302 161L326.4 146.8L350.8 133L375.2 119.3L399.6 105.9L424 93.5L448.4 81.5L472.8 70.9L497.2 61.5L521.6 54.2L546 50" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2;stroke-dasharray:5 4"/><text x="74" y="40" style="fill:var(--muted)">Straight sides (standing)</text><line x1="264" x2="276" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="280" y="40" style="fill:var(--muted)">Oval (275 or 330 gal)</text><line x1="441.2" x2="453.2" y1="36" y2="36" style="stroke:var(--ink);stroke-width:2"/><text x="457.2" y="40" style="fill:var(--muted)">Round, lying down</text><text class="fibub-mark" x="546" y="310" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Volume share from fillFraction() in src/lib/everyday/heating-oil-tank.ts, with the oval at 44 in high by 27 in wide. The oval and the lying round tank curve because they are narrower near the top and bottom; the dashed line is a straight-sided tank. All three cross at half depth and full.</figcaption></figure>
<!-- /fig:depth -->

At a quarter of the depth the oval holds about 21% of the oil and the lying round tank about 20%. At three-quarters they hold about 79% and 80%. The standing tank is the straight dashed line. All curves meet at empty, half and full, which is why the middle of the dial can be read fairly well while the bottom quarter misleads: the gauge looks one-quarter full, yet you are only a fifth of the way up in oil.

## Where it is used

- **Home heating oil tanks** in basements, garages and yards.
- **Farm and workshop tanks** of diesel or kerosene, if the shape matches.
- **Landlords and property managers** who track several tanks for deliveries.
- **Planning a switch to a heat pump** by knowing how much oil you really burn in a winter.

## Common mistakes

- **Reading a quarter as a quarter.** It is closer to a fifth on oval and lying round tanks.
- **Running to empty.** Sludge and air can stop the burner; keep a reserve.
- **Using one daily-use figure for the whole winter.** Cold weeks burn far more than mild ones.
- **Measuring a tilted tank.** A tank that leans reads wrong; dip near the middle and check the level.

## Questions people ask

**Why does the driver's number differ from mine?** Trucks measure with their own dipstick and chart, which allows for the real tank shape.

**Do I need to fill to the brim?** Usually not; most suppliers leave a little space for expansion.

**What about an underground tank?** Use the dipstick and chart from the installer; this tool's shapes are for the common above-ground ones.
