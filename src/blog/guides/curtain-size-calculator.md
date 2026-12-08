---
title: "How curtain fullness works: why curtains need two times the fabric"
seoTitle: "How curtain fullness works: why 2x the fabric"
summary: "Why curtains need more fabric than the window is wide, how fullness changes with heading style, and how to get the length and fabric right."
tools: [curtain-size-calculator, fabric-calculator, square-footage-calculator, flooring-calculator]
updated: 2026-12-08
sources:
  - "Fullness by heading style, rod and hem allowances are common sewing and window-dressing guidance NOT re-opened on 2026-12-08: check the maker's label or your supplier. Cut length = drop + heading + hem is standard arithmetic."
---

Curtains that look rich and hang in soft folds use much more fabric than the width of the window. This guide explains fullness, how rod width, panel count and drop fit together, and what to buy if you sew them yourself. To get figures for a real window use the [[curtain-size-calculator]]; the [[fabric-calculator]] helps with other fabric sums, the [[square-footage-calculator]] handles the room and [[flooring-calculator]] the floor beneath.

## What it is

**Fullness** is the width of the flat fabric divided by the width of the rod it hangs on. At 1x the curtain would be flat when closed, like a blind; at 2x there is as much fabric again, which falls into folds. Typical fullness: **1.5x** for eyelet or ring tops, **2x** for a rod pocket or wave fold, **2.25x** for pencil or pinch pleats, **2.5x to 3x** for sheer voile that needs many small folds.

The **rod width** is the window plus a few inches at each side (6 in is common) so the curtains can stack beside the glass instead of covering it. The **drop** is measured from the rod: to the sill (ending 0.5 in above it), below the sill (4 in "apron"), to the floor (0.5 in above), or on the floor (a puddle of a few inches).

For sewing, the **cut length** is the drop plus a heading allowance at the top and a hem at the bottom. The number of fabric widths is the flat width (with side hems) divided by the fabric's width, rounded up for each panel.

## How to use it

1. Measure the window width and height, and choose where the rod will go: how far it sticks out and how high it sits.
2. Pick the heading style so the fullness is set.
3. Pick the length: sill, apron, floor or puddle, and give the distance from the sill to the floor if needed.
4. Type the width of one ready-made panel to see how many you need (an even number if you hang pairs).
5. If you sew, set the fabric width, heading, hem and side hem, and read the length to buy.

## A worked example

A window 48 in wide and 54 in high, with the rod 6 in out each side and 6 in above the window. The rod is 48 + 12 = **60 in** wide. At 2x fullness you need **120 in** of fabric across, which is 2.4 panels of 50 in, so 3, and as a pair **4 panels**. To the floor, with 30 in from the sill to the floor, the drop is 6 + 54 + 30 - 0.5 = **89.5 in**. If you sew them as two panels, each needs 60 + 4 in of side hems = 64 in, so 2 widths of 54 in fabric per panel, 4 widths in all. The cut length is 89.5 + 6 + 8 = **103.5 in**, so you buy 414 in, which is **11.5 yards**.

## Checked with the tools

Every number above was run through the tool's own code (`src/lib/everyday/curtain-size-calculator.ts`) in Node: `rodWidth()` gave 60 in, `flatWidth()` gave 120 in, `panels()` gave 4 (3 without pairs), `drop()` gave 89.5 in, and `sewing()` gave 4 widths, a 103.5 in cut and 414 in in total. The chart shows how the panel count changes as fullness grows.

<!-- fig:panels -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 318" role="img" aria-label="Panels needed, hung in pairs, as fullness rises from 1.5 to 3 times. A 48 in window (60 in rod) needs 2 panels at 1.5x fullness and 4 from 1.75x up to 3x; a 72 in window needs 4 until 2.75x and then 6." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Panels (50 in wide, in pairs) by fullness</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Panels (50 in wide, in pairs) by fullness</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--line)"/><text x="52" y="276" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="227.6" y2="227.6" style="stroke:var(--line)"/><text x="52" y="231.6" text-anchor="end" style="fill:var(--muted)">2</text><line x1="58" x2="546" y1="183.2" y2="183.2" style="stroke:var(--line)"/><text x="52" y="187.2" text-anchor="end" style="fill:var(--muted)">4</text><line x1="58" x2="546" y1="138.8" y2="138.8" style="stroke:var(--line)"/><text x="52" y="142.8" text-anchor="end" style="fill:var(--muted)">6</text><line x1="58" x2="546" y1="94.4" y2="94.4" style="stroke:var(--line)"/><text x="52" y="98.4" text-anchor="end" style="fill:var(--muted)">8</text><line x1="58" x2="546" y1="50" y2="50" style="stroke:var(--line)"/><text x="52" y="54" text-anchor="end" style="fill:var(--muted)">10</text><line x1="58" x2="58" y1="272" y2="276" style="stroke:var(--muted)"/><text x="58" y="289" text-anchor="middle" style="fill:var(--muted)">1.5</text><line x1="139.3" x2="139.3" y1="272" y2="276" style="stroke:var(--muted)"/><text x="139.3" y="289" text-anchor="middle" style="fill:var(--muted)">1.75</text><line x1="220.7" x2="220.7" y1="272" y2="276" style="stroke:var(--muted)"/><text x="220.7" y="289" text-anchor="middle" style="fill:var(--muted)">2</text><line x1="302" x2="302" y1="272" y2="276" style="stroke:var(--muted)"/><text x="302" y="289" text-anchor="middle" style="fill:var(--muted)">2.25</text><line x1="383.3" x2="383.3" y1="272" y2="276" style="stroke:var(--muted)"/><text x="383.3" y="289" text-anchor="middle" style="fill:var(--muted)">2.5</text><line x1="464.7" x2="464.7" y1="272" y2="276" style="stroke:var(--muted)"/><text x="464.7" y="289" text-anchor="middle" style="fill:var(--muted)">2.75</text><line x1="546" x2="546" y1="272" y2="276" style="stroke:var(--muted)"/><text x="546" y="289" text-anchor="middle" style="fill:var(--muted)">3</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--muted)"/><text x="302" y="310" text-anchor="middle" style="fill:var(--ink)">Fullness (times the rod width)</text><text transform="translate(14 161) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Panels</text><path d="M58 227.6L98.7 227.6L98.7 227.6L139.3 227.6L139.3 227.6L180 227.6L180 227.6L220.7 227.6L220.7 227.6L261.3 227.6L261.3 183.2L302 183.2L302 183.2L342.7 183.2L342.7 183.2L383.3 183.2L383.3 183.2L424 183.2L424 183.2L464.7 183.2L464.7 183.2L505.3 183.2L505.3 183.2L546 183.2L546 183.2" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round;stroke-dasharray:5 4"/><path d="M58 227.6L98.7 227.6L98.7 227.6L139.3 227.6L139.3 183.2L180 183.2L180 183.2L220.7 183.2L220.7 183.2L261.3 183.2L261.3 183.2L302 183.2L302 183.2L342.7 183.2L342.7 183.2L383.3 183.2L383.3 183.2L424 183.2L424 183.2L464.7 183.2L464.7 183.2L505.3 183.2L505.3 183.2L546 183.2L546 183.2" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><path d="M58 183.2L98.7 183.2L98.7 183.2L139.3 183.2L139.3 183.2L180 183.2L180 183.2L220.7 183.2L220.7 183.2L261.3 183.2L261.3 183.2L302 183.2L302 183.2L342.7 183.2L342.7 183.2L383.3 183.2L383.3 138.8L424 138.8L424 138.8L464.7 138.8L464.7 138.8L505.3 138.8L505.3 138.8L546 138.8L546 138.8" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2;stroke-dasharray:5 4"/><text x="74" y="40" style="fill:var(--muted)">36 in window</text><line x1="170.4" x2="182.4" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="186.4" y="40" style="fill:var(--muted)">48 in window</text><line x1="282.8" x2="294.8" y1="36" y2="36" style="stroke:var(--ink);stroke-width:2"/><text x="298.8" y="40" style="fill:var(--muted)">72 in window</text><text class="fibub-mark" x="546" y="310" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Number of 50 in ready-made panels, rounded up to an even number, for three window widths with a rod 6 in past each side, from panels() in src/lib/everyday/curtain-size-calculator.ts. The count rises in steps of two, so moving from 1.5x to 2x fullness often costs one more pair.</figcaption></figure>
<!-- /fig:panels -->

Because ready-made panels come in a fixed width, the count rises in steps of two: choosing 1.75x instead of 1.5x for the 48 in window doubles the number of panels from 2 to 4.

## Where it is used

- **Living rooms and bedrooms.** Floor-length curtains frame the window and add warmth.
- **Kitchens.** Sill-length curtains keep fabric away from the sink and stove.
- **Sheers and voile.** High fullness diffuses light without blocking it.
- **Sewing projects.** The same sums tell you how much fabric to buy, and in what widths.

## Common mistakes

- **Measuring the window, not the rod.** The rod should be wider than the glass.
- **Too little fullness.** Flat curtains look skimpy and strain on the hooks.
- **Forgetting the hems.** Heading, bottom hem and side hems add 20 in or more to the cut length and width.
- **Hanging too short.** A curtain that stops several inches above the floor looks like a mistake; either clear the floor by half an inch or puddle on purpose.
- **Ignoring the pattern repeat.** Patterned fabric needs one repeat more for each width.

## Questions people ask

**Do lined curtains need more fullness?** Heavier fabrics fall in good folds at 1.5x to 2x; lining does not change the sums, but it adds weight.

**Can I trim ready-made panels?** Yes, a hem is easy to shorten; a width cannot be changed, so choose panels that give enough fullness.

**Why do the panels come in pairs?** So each side of the window matches; pairs also let a two-way draw open in the middle.
