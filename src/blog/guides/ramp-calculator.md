---
title: "How long an access ramp has to be, and why the rule is 1:12"
summary: "Why accessible ramps are 1:12, how rise sets the length, when landings and handrails come in and how the footprint grows. Check local building code."
tools: [ramp-calculator, stair-calculator, slope-calculator, drain-pipe-slope]
updated: 2026-12-08
sources:
  - "US Access Board, guide to the ADA Standards, chapter 4 ramps and curb ramps (section 405), opened 2026-12-08: running slope 1:12 at most, cross slope 1:48 at most, 30 in of rise at most per run, landings, handrails when the rise is over 6 in, 36 in clear width, 1:10 and 1:8 allowed in existing buildings with limited space."
  - "UK Approved Document M landing page (gov.uk) opened 2026-12-08: no ramp numbers on that page. Canadian and Gulf rules not opened. Rules change by place: check the official source and local building code."
---

A ramp looks simple until you measure how much space it takes. For every inch you climb, a standard access ramp needs a foot of length, so a single step of 7 inches asks for 7 feet of ramp. This article explains why, what landings and handrails add, and how to read the numbers the ramp calculator gives. For the steps next to a ramp use the [[stair-calculator]]; to turn two heights and distances into a slope, the [[slope-calculator]]; and for the fall of a drain the [[drain-pipe-slope]] tool. This is a planning estimate, not a design: check local building code.

## What it is

A ramp's **slope** written 1:12 means 1 unit up for every 12 units along, which is 8.33% and an angle of 4.76 degrees. The US ADA Standards (section 405) set 1:12 as the steepest running slope for a new ramp. Two other limits shape the layout:

- No single run may climb more than **30 inches**. A longer climb is split into runs with a level **landing** between them.
- Landings where the ramp turns are at least 60 by 60 inches. A landing is also needed at the top and bottom.

Length of one run = rise × 12, so a 30 in run is 360 in, or 30 feet, the longest straight stretch allowed at 1:12. A **handrail** is expected on both sides when the rise is more than 6 inches, and the clear width between rails is at least 36 inches.

In existing buildings where there is not room, the standard allows 1:10 for a rise up to 6 inches and 1:8 for a rise up to 3 inches.

It helps to picture the footprint. A rise of 12 inches (a typical porch) already needs 12 feet, about the length of a small car and a half. Space is usually the real limit, not the cost, so people often split the ramp into a switchback: an out-and-back ramp with a 60 by 60 inch landing at the turn, which the calculator counts as a landing between runs. Gentler slopes are kinder to people who push themselves or carry loads, which is why many designers go beyond the minimum when space allows.

## How to use it

1. Measure the rise from the lower surface to the finished upper floor.
2. Pick 1:12, or gentler (1:16, 1:20) if you have the space.
3. Type the space you have to see if it fits and what slope would just fit.
4. Read the number of runs, the length of each, the landings and the total floor length.
5. Check the checks list, copy the result, then take the plan to your local code office.

## A worked example

A front step is 18 inches high. At 1:12 the ramp is 18 × 12 = 216 in, or 18 ft, in one run. The surface along the slope is √(18² + 216²) = 216.75 in. A doorway threshold 40 inches up needs 40 × 12 = 480 in of slope in two runs of 20 in rise, with a 60 in landing: 540 in, 45 ft, along the floor. Add the top landing outside the door.

## Checked with the tools

The chart uses `ramp()` in `src/lib/everyday/ramp-calculator.ts`, the same code as the tool, and plots the floor length against the rise for 1:12, 1:16 and 1:20. At 24 in of rise the ramp is 24 ft at 1:12, 32 ft at 1:16 and 40 ft at 1:20. At 60 in of rise, 1:12 needs 65 ft with the landing, because the ramp must be split into two runs.

<!-- fig:length -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 308" role="img" aria-label="A 24 in rise needs 24 ft at 1:12, 32 ft at 1:16 and 40 ft at 1:20. Past 30 in a 5 ft landing is added." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Ramp length along the floor by rise</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Ramp length along the floor by rise</text><line x1="58" x2="546" y1="262" y2="262" style="stroke:var(--line)"/><text x="52" y="266" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="211.5" y2="211.5" style="stroke:var(--line)"/><text x="52" y="215.5" text-anchor="end" style="fill:var(--muted)">25</text><line x1="58" x2="546" y1="161" y2="161" style="stroke:var(--line)"/><text x="52" y="165" text-anchor="end" style="fill:var(--muted)">50</text><line x1="58" x2="546" y1="110.6" y2="110.6" style="stroke:var(--line)"/><text x="52" y="114.6" text-anchor="end" style="fill:var(--muted)">75</text><line x1="58" x2="546" y1="60.1" y2="60.1" style="stroke:var(--line)"/><text x="52" y="64.1" text-anchor="end" style="fill:var(--muted)">100</text><line x1="58" x2="58" y1="262" y2="266" style="stroke:var(--muted)"/><text x="58" y="279" text-anchor="middle" style="fill:var(--muted)">0"</text><line x1="139.3" x2="139.3" y1="262" y2="266" style="stroke:var(--muted)"/><text x="139.3" y="279" text-anchor="middle" style="fill:var(--muted)">10"</text><line x1="220.7" x2="220.7" y1="262" y2="266" style="stroke:var(--muted)"/><text x="220.7" y="279" text-anchor="middle" style="fill:var(--muted)">20"</text><line x1="302" x2="302" y1="262" y2="266" style="stroke:var(--muted)"/><text x="302" y="279" text-anchor="middle" style="fill:var(--muted)">30"</text><line x1="383.3" x2="383.3" y1="262" y2="266" style="stroke:var(--muted)"/><text x="383.3" y="279" text-anchor="middle" style="fill:var(--muted)">40"</text><line x1="464.7" x2="464.7" y1="262" y2="266" style="stroke:var(--muted)"/><text x="464.7" y="279" text-anchor="middle" style="fill:var(--muted)">50"</text><line x1="546" x2="546" y1="262" y2="266" style="stroke:var(--muted)"/><text x="546" y="279" text-anchor="middle" style="fill:var(--muted)">60"</text><line x1="58" x2="546" y1="262" y2="262" style="stroke:var(--muted)"/><text x="302" y="300" text-anchor="middle" style="fill:var(--ink)">Rise (inches)</text><text transform="translate(14 156) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Length (feet)</text><path d="M58 262L106.8 249.9L155.6 237.8L204.4 225.7L253.2 213.5L302 201.4L350.8 179.2L399.6 167.1L448.4 155L497.2 142.9L546 130.8" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 262L106.8 245.8L155.6 229.7L204.4 213.5L253.2 197.4L302 181.2L350.8 155L399.6 138.8L448.4 122.7L497.2 106.5L546 90.4" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><path d="M58 262L106.8 241.8L155.6 221.6L204.4 201.4L253.2 181.2L302 161L350.8 130.8L399.6 110.6L448.4 90.4L497.2 70.2L546 50" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">1:12</text><line x1="112.8" x2="124.8" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="128.8" y="40" style="fill:var(--muted)">1:16</text><line x1="167.6" x2="179.6" y1="36" y2="36" style="stroke:var(--ink);stroke-width:2"/><text x="183.6" y="40" style="fill:var(--muted)">1:20</text><text class="fibub-mark" x="546" y="300" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>From ramp() in the ramp calculator code: floor length including a 5 ft landing between runs. The small step at 30 in of rise is the first landing, added when the ramp has to be split into two runs.</figcaption></figure>
<!-- /fig:length -->

## Where it is used

- **Homes**: a porch or a garage step for a wheelchair, walker or a heavy trolley.
- **Shops and offices**: the entrance, with the length driving where the ramp can go.
- **Loading and sheds**: a gentler slope than 1:12 is easier for hand trucks.
- **Event access**: temporary ramps over a kerb or cable.

## Common mistakes

- **Measuring the rise to the wrong level.** Use the finished surfaces, with the door sill or deck board included.
- **Forgetting the landing.** A landing at the top and bottom adds floor length that the sums for the slope alone do not include.
- **Running one long ramp over 30 inches of rise.** Split it and add a landing.
- **Assuming one country's numbers apply elsewhere.** Check the official source for your place.
- **Skipping handrails and edge protection.** They are expected when the rise is over 6 inches.

## Questions people ask

**Is 1:12 too steep for some people?** Yes. The Access Board's guide suggests a gentler 7.5% for exterior ramps where there is room.

**Is a ramp the same as a walkway?** A path gentler than 1:20 is treated as a walkway.

**Can I use a prefabricated ramp?** Yes, and use the same sums to pick its length.
