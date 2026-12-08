---
title: "How long should a kayak or paddleboard paddle be?"
summary: "Why paddle length depends on your height, your boat's width and your stroke, with a chart check, a worked example and the mistakes that cause sore shoulders."
tools: [paddle-length-calculator, ski-size-calculator, bike-size-calculator, helmet-size]
updated: 2026-12-08
sources:
  - "Kayak paddle length chart (low angle, by paddler height and boat width) from Werner Paddles, as printed by REI Expert Advice, Kayak Paddles: How to Choose, https://www.rei.com/learn/expert-advice/kayak-paddle.html (checked 2026-12-08)"
  - "High-angle paddles about 10 cm shorter: rule of thumb; NRS paddle sizing guide (https://www.nrs.com/learn/paddle-sizing-guide, checked 2026-12-08) lists high-angle sizes 5 to 10 cm shorter. Not confirmed against one official chart."
  - "SUP paddle: height plus 10 to 15 cm for surf, 15 to 25 cm all-round, 20 to 30 cm touring or race: common retailer rule of thumb, not confirmed against an opened source page. Check the official source, your paddle maker."
---

Buying a paddle online feels like guessing: the same paddle comes in lengths from 190 to 260 cm and nobody tells you which one is yours. This guide explains what makes a paddle too long or too short, so the number from the [[paddle-length-calculator]] makes sense. If you are kitting out for other sports, the [[ski-size-calculator]], the [[bike-size-calculator]] and the [[helmet-size]] guide use the same idea of starting from your body measurements.

## What it is

A paddle works as a lever. Your top hand stays roughly at shoulder height while the blade does its work in the water. Three things set the best length.

**Your height** matters because it fixes how far your shoulders sit above the seat. Taller paddlers need a longer shaft to reach the water without bending.

**The width of your boat** matters even more. A boat 30 inches wide holds your hands further from the water on each side than a boat 22 inches wide, so the paddle has to reach out and down. That is why makers' charts have one row per height band and one column per boat width.

**Your stroke** is the last piece. A **low-angle** stroke is relaxed: hands low, paddle nearly flat, sweeping out to the side. It suits touring and fishing and uses a longer paddle. A **high-angle** stroke is sporty: hands high, paddle near vertical and close to the hull, which wants a shorter paddle, about 10 cm less by the usual rule. For a stand-up paddleboard, the paddle stands taller than you: about 10 to 15 cm above your head for surf, 15 to 25 cm for all-round, 20 to 30 cm for touring and race.

## How to use it

1. Measure your height and look up your boat's width on its spec sheet (the widest point).
2. Pick kayak or paddleboard.
3. For a kayak, decide on low or high angle. If you are unsure, start with low angle.
4. Read the length and check whether you sit close to a chart line.
5. If you are close, choose by how you paddle: shorter for fast and steep, longer for easy and wide.
6. Compare with the maker's own chart and, if you can, try an adjustable paddle.

## A worked example

Take a paddler 5 ft 10 in tall (178 cm) in a recreational kayak 24 inches wide. The chart row for 5 ft 6 to 6 ft and the column for 23 to 28 inches gives **220 cm** (86.6 in). Paddling high angle the calculator uses a cut of 10 cm, so **210 cm**. The same person on an all-round board: 178 + 20 = **198 cm** (78 in), with a range of 193 to 203 cm. Move the boat to 29 inches wide and the low-angle answer steps up to 230 cm.

## Checked with the tools

Every number above was run through the tool's own code, `src/lib/everyday/paddle-length-calculator.ts`: `kayakPaddle()` returned 220 and 210 cm, and `supPaddle()` returned a best length of 198 cm and a range of 193 to 203 cm. The chart plots `kayakPaddle()` for boat widths of 20 to 36 inches, for two heights, and shows how the answer changes in steps rather than smoothly, because the source chart only has four width bands.

<!-- fig:width -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 298" role="img" aria-label="Low angle, 5 ft 3: 215 cm in a 20 inch boat, 240 cm in a 36 inch boat. 6 ft 3 low angle: 220 to 250 cm; high angle is 10 cm less." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Kayak paddle length by boat width</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Kayak paddle length by boat width</text><line x1="58" x2="546" y1="223.1" y2="223.1" style="stroke:var(--line)"/><text x="52" y="227.1" text-anchor="end" style="fill:var(--muted)">200</text><line x1="58" x2="546" y1="165.4" y2="165.4" style="stroke:var(--line)"/><text x="52" y="169.4" text-anchor="end" style="fill:var(--muted)">220</text><line x1="58" x2="546" y1="107.7" y2="107.7" style="stroke:var(--line)"/><text x="52" y="111.7" text-anchor="end" style="fill:var(--muted)">240</text><line x1="58" x2="546" y1="50" y2="50" style="stroke:var(--line)"/><text x="52" y="54" text-anchor="end" style="fill:var(--muted)">260</text><line x1="58" x2="58" y1="252" y2="256" style="stroke:var(--muted)"/><text x="58" y="269" text-anchor="middle" style="fill:var(--muted)">20</text><line x1="210.5" x2="210.5" y1="252" y2="256" style="stroke:var(--muted)"/><text x="210.5" y="269" text-anchor="middle" style="fill:var(--muted)">25</text><line x1="363" x2="363" y1="252" y2="256" style="stroke:var(--muted)"/><text x="363" y="269" text-anchor="middle" style="fill:var(--muted)">30</text><line x1="515.5" x2="515.5" y1="252" y2="256" style="stroke:var(--muted)"/><text x="515.5" y="269" text-anchor="middle" style="fill:var(--muted)">35</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--muted)"/><text x="302" y="290" text-anchor="middle" style="fill:var(--ink)">Boat width (inches)</text><text transform="translate(14 151) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Paddle length (cm)</text><path d="M58 179.9L88.5 179.9L119 179.9L149.5 165.4L180 165.4L210.5 165.4L241 165.4L271.5 165.4L302 136.6L332.5 136.6L363 136.6L393.5 136.6L424 107.7L454.5 107.7L485 107.7L515.5 107.7L546 107.7" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 165.4L88.5 165.4L119 165.4L149.5 136.6L180 136.6L210.5 136.6L241 136.6L271.5 136.6L302 107.7L332.5 107.7L363 107.7L393.5 107.7L424 78.9L454.5 78.9L485 78.9L515.5 78.9L546 78.9" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><path d="M58 194.3L88.5 194.3L119 194.3L149.5 165.4L180 165.4L210.5 165.4L241 165.4L271.5 165.4L302 136.6L332.5 136.6L363 136.6L393.5 136.6L424 107.7L454.5 107.7L485 107.7L515.5 107.7L546 107.7" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">5 ft 3 in, low angle</text><line x1="228" x2="240" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="244" y="40" style="fill:var(--muted)">6 ft 3 in, low angle</text><line x1="398" x2="410" y1="36" y2="36" style="stroke:var(--ink);stroke-width:2"/><text x="414" y="40" style="fill:var(--muted)">6 ft 3 in, high angle</text><text class="fibub-mark" x="546" y="290" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>From kayakPaddle() in the Paddle length calculator. The length steps up at 23, 28 and 32 inches of boat width, the lines of the published chart; a taller paddler needs about 10 cm more, and a high-angle paddle about 10 cm less.</figcaption></figure>
<!-- /fig:width -->

## Where it is used

- **Recreational and touring kayaking.** Rental shops fit a paddle by height and boat in a few seconds with exactly this chart.
- **Whitewater and racing.** Paddlers there go shorter, with a steep stroke, and often 10 cm or more below touring lengths.
- **Stand-up paddleboarding.** Surf paddlers pick shorter paddles for quick turns; touring paddlers choose longer ones for a smooth, efficient reach.
- **Families and clubs.** Adjustable-shaft paddles let one paddle fit several people while you work out what suits each of them.

## Common mistakes

- **Using height alone for a kayak.** Boat width changes the answer by up to 30 cm in the chart, so always type it.
- **Measuring the wrong width.** Use the widest point of the boat (the beam), not its length or the cockpit.
- **Copying a friend's length.** Their stroke and boat may differ. Check yours.
- **Going long "to be safe".** Too-long paddles tire your shoulders and slap the water at a flat angle.
- **Treating the number as exact.** Makers differ by 5 to 10 cm, so check the official source from your paddle's maker.

## Questions people ask

**Does paddle length change if I switch boats?** Yes, if the width changes. A narrow sea kayak and a wide fishing kayak can call for paddles 20 cm apart.

**Should a child use the same chart?** Not really. Kids' paddles are lighter and shorter, so ask the maker for a youth size.

**Is a longer paddle always easier to turn?** The opposite: a longer shaft moves more water per stroke and is slower to turn, so surf and whitewater go short.
