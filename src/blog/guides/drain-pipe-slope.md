---
title: "How much fall does a drain pipe need, and why?"
seoTitle: "How much fall does a drain pipe need, and why?"
summary: "Why a drain needs a steady fall, what 1/4 inch per foot means as a percent, and how the minimum changes with pipe size in the US and Canadian codes."
tools: [drain-pipe-slope, concrete-calculator, unit-converter, square-footage-calculator]
updated: 2026-12-08
sources:
  - "Minimum slopes: IPC 704.1 (1/4 in per ft up to 2.5 in pipe, 1/8 in per ft for 3 to 6 in, 1/16 in per ft for 8 in and larger); UPC 708.1 (1/4 in per ft, with 1/8 in allowed for 4 in and larger where 1/4 is impractical); Canadian National Plumbing Code (1 in 50 up to 75 mm, 1 in 100 above). As commonly published and NOT re-opened on 2026-12-08; check the official source and your local authority."
---

A drain carries water and waste by gravity alone, so the pipe must fall a little for its whole length. Plumbers say a pipe has "fall", "pitch" or "grade", and codes give a smallest value for each pipe size. This guide explains the idea and how the usual figures relate, and how to turn them into an actual number of inches to dig or hang. To do the sums for your own pipe, use the [[drain-pipe-slope]] tool; [[concrete-calculator]] helps with the bedding or slab, [[square-footage-calculator]] with the area, and [[unit-converter]] with other length units.

## What it is

**Slope** is the drop divided by the run, where the run is the horizontal distance. Because it is a ratio it can be written many ways, and trades use all of them:

- inches per foot: 1/4 in per ft;
- percent: drop over run x 100, so 1/4 in per ft is 2.08%;
- ratio: 1 in 48, meaning 1 unit of drop for every 48 of run;
- angle: 1/4 in per ft is only 1.19 degrees.

Too little slope and the water moves slowly and leaves solids behind, which block the pipe. The codes therefore set a minimum, and it depends on the size: a wide pipe carries a bigger flow, so it can work on a gentler slope. The International Plumbing Code asks for 1/4 in per ft up to 2.5 in pipe, 1/8 in per ft for 3 to 6 in, and 1/16 in per ft for 8 in and up. The Uniform Plumbing Code is stricter, with 1/4 in per ft the rule and 1/8 for 4 in and up only where 1/4 is not practical. Canada uses 1 in 50 up to 75 mm and 1 in 100 above that.

## How to use it

1. Measure the horizontal run from the fixture to the point where the drain joins the main.
2. Find the pipe size and which code your local authority uses.
3. Choose a slope at or above the minimum; 1/4 in per ft is a safe everyday choice.
4. Multiply the run by the slope for the total drop and mark that height difference between the two ends.
5. If the pipe is already in, measure the drop over a known run to see the slope it has.

## A worked example

A 4 in drain runs 35 ft. Under the IPC the minimum is 1/8 in per ft, so the least drop is 35 x 1/8 = 4 3/8 in. At the common 1/4 in per ft the drop is 8 3/4 in. In Canada the minimum for a 4 in (100 mm) pipe is 1%, and over 35 ft (10.67 m) that is 107 mm.

## Checked with the tools

The numbers above come from the tool's own code, `src/lib/everyday/drain-pipe-slope.ts`, run in Node: `minSlope('ipc', 4)` times a 35 ft run gave 4.375 in, shown as `inchesText()` 4 3/8, and `describe(1/100)` gave 1 in 100. The chart multiplies run length by the three IPC minimums.

<!-- fig:fall -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 318" role="img" aria-label="Over a 20 foot run the least fall is 5 inches for a pipe up to 2.5 inches, 2.5 inches for a 3 to 6 inch pipe and 1.25 inches for an 8 inch pipe; over 100 feet the figures are 25, 12.5 and 6.25 inches." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Least drop over a run, IPC minimums</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Least drop over a run, IPC minimums</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--line)"/><text x="52" y="276" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="227.6" y2="227.6" style="stroke:var(--line)"/><text x="52" y="231.6" text-anchor="end" style="fill:var(--muted)">5</text><line x1="58" x2="546" y1="183.2" y2="183.2" style="stroke:var(--line)"/><text x="52" y="187.2" text-anchor="end" style="fill:var(--muted)">10</text><line x1="58" x2="546" y1="138.8" y2="138.8" style="stroke:var(--line)"/><text x="52" y="142.8" text-anchor="end" style="fill:var(--muted)">15</text><line x1="58" x2="546" y1="94.4" y2="94.4" style="stroke:var(--line)"/><text x="52" y="98.4" text-anchor="end" style="fill:var(--muted)">20</text><line x1="58" x2="546" y1="50" y2="50" style="stroke:var(--line)"/><text x="52" y="54" text-anchor="end" style="fill:var(--muted)">25</text><line x1="58" x2="58" y1="272" y2="276" style="stroke:var(--muted)"/><text x="58" y="289" text-anchor="middle" style="fill:var(--muted)">0</text><line x1="155.6" x2="155.6" y1="272" y2="276" style="stroke:var(--muted)"/><text x="155.6" y="289" text-anchor="middle" style="fill:var(--muted)">20</text><line x1="253.2" x2="253.2" y1="272" y2="276" style="stroke:var(--muted)"/><text x="253.2" y="289" text-anchor="middle" style="fill:var(--muted)">40</text><line x1="350.8" x2="350.8" y1="272" y2="276" style="stroke:var(--muted)"/><text x="350.8" y="289" text-anchor="middle" style="fill:var(--muted)">60</text><line x1="448.4" x2="448.4" y1="272" y2="276" style="stroke:var(--muted)"/><text x="448.4" y="289" text-anchor="middle" style="fill:var(--muted)">80</text><line x1="546" x2="546" y1="272" y2="276" style="stroke:var(--muted)"/><text x="546" y="289" text-anchor="middle" style="fill:var(--muted)">100</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--muted)"/><text x="302" y="310" text-anchor="middle" style="fill:var(--ink)">Run length (ft)</text><text transform="translate(14 161) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Drop (in)</text><path d="M58 272L106.8 249.8L155.6 227.6L204.4 205.4L253.2 183.2L302 161L350.8 138.8L399.6 116.6L448.4 94.4L497.2 72.2L546 50" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 272L106.8 260.9L155.6 249.8L204.4 238.7L253.2 227.6L302 216.5L350.8 205.4L399.6 194.3L448.4 183.2L497.2 172.1L546 161" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round;stroke-dasharray:5 4"/><path d="M58 272L106.8 266.5L155.6 260.9L204.4 255.4L253.2 249.8L302 244.3L350.8 238.7L399.6 233.2L448.4 227.6L497.2 222.1L546 216.5" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round;stroke-dasharray:2 3"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">up to 2.5 in pipe, 1/4 in per ft</text><line x1="314.4" x2="326.4" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2;stroke-dasharray:5 4"/><text x="330.4" y="40" style="fill:var(--muted)">3 to 6 in pipe, 1/8 in per ft</text><line x1="549.2" x2="561.2" y1="36" y2="36" style="stroke:var(--ink);stroke-width:2;stroke-dasharray:2 3"/><text x="565.2" y="40" style="fill:var(--muted)">8 in and larger, 1/16 in per ft</text><text class="fibub-mark" x="546" y="310" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Minimum drop = run x minimum slope, from dropOver() and minSlope('ipc', size) in src/lib/everyday/drain-pipe-slope.ts. Other codes use other minimums: check the official source for your area.</figcaption></figure>
<!-- /fig:fall -->

## Where it is used

- **House drains and sewer laterals**, where the run is long and the total drop adds up.
- **Under-slab and basement plumbing**, where the trench depth must be right before concrete is poured.
- **Shower and floor drains**, which need a fall in the floor to the outlet.
- **Gutters and downpipes to a drain**, and land drainage trenches, which use the same idea with their own figures.

## Common mistakes

- **Measuring the pipe, not the run.** Use the horizontal distance; on gentle slopes the difference is small.
- **Mixing units.** A drop in millimetres over a run in feet gives nonsense; keep both in one system or use the tool.
- **Too steep to look safe.** Steeper is not always better; very steep runs are noisy and put strain on joints.
- **Dips and sags.** A low spot holds water even if the average slope is fine; support the pipe along its length.
- **Assuming one code.** Local rules change; check the official source for your area.

## Questions people ask

**Is 1% the same as 1/8 in per ft?** Close but not equal: 1/8 in per ft is 1.04%, and 1% is 0.12 in per ft.

**Does the same slope apply to vent pipes?** No. Vents and fixture traps have their own distance and slope rules.

**What if the site is too flat?** Use a shallower slope where the code allows it for large pipes, add a drop at the start, or ask a plumber about a pump.
