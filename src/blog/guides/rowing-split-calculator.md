---
title: "How rowing machine splits, watts and 2,000 m times fit together"
seoTitle: "Rowing splits, watts and 2,000 m times explained"
summary: "How a rowing machine's 500 m split becomes watts and a finishing time, why power rises with the cube of speed, and what a calorie count really measures."
tools: [rowing-split-calculator, ergometer-link, pace-calculator, heart-rate-zones]
updated: 2026-12-08
sources:
  - "Concept2 watts calculator (concept2.com, checked 2026-12-08): watts = 2.80 / pace^3 with pace in seconds per metre; worked example 2:05 per 500 m is 179.2 W."
  - "Calories here are fibub's estimate: watts x seconds / 4,184 / body efficiency (25% default, an assumption, not confirmed). Concept2's own calorie formula was not found on the page opened."
  - "Time for a distance = split x distance / 500 (arithmetic)."
---

Rowing machine screens show a split, a stroke rate and a number of watts, and coaches mix all three when they set targets. This guide explains how they relate, why a few seconds on the split costs so much power, and how to plan a race piece. Link your machine to a training log with [[ergometer-link]], compare paces with running in the [[pace-calculator]] and keep effort in check with [[heart-rate-zones]].

## What it is

The **split** is the time the machine predicts for 500 m at your current speed. It is a pace, like minutes per mile for runners. **Watts** measure the power you put into the flywheel. Concept2 links the two with a simple formula: watts = 2.80 ÷ pace³, where pace is seconds per metre (the split divided by 500). To go back, pace = the cube root of (2.80 ÷ watts).

Because pace is cubed, the relationship is steep. Rowing 10% faster needs about 37% more power. That is why the last seconds of a 2,000 m test feel so hard.

The **time for a distance** is plain proportion: time = split × distance ÷ 500. A 2:00 split over 2,000 m is four lots of 500 m, so 8:00.

**Calories** are different. The flywheel receives the mechanical work, watts × seconds in joules. The body needs several times that in food energy, because muscle turns only a fraction of its fuel into work. The page divides by an efficiency you can edit (25% by default) and by 4,184 joules per kilocalorie. A machine's own display uses its own formula, so the totals will differ.

## How to use it

1. Type a split as minutes:seconds, such as 2:05, or type watts instead.
2. Type the distance, for example 2,000 m, 5,000 m or 6,000 m.
3. Leave body efficiency at 25% or enter another figure from 10 to 40.
4. Read the watts, the time and the calorie line.
5. Use the table of splits five seconds either side to choose a target for the piece.

## A worked example

You can hold 150 watts for an hour. The split is the cube root of (2.80 ÷ 150) × 500 = 132.6 seconds, 2:12.6 per 500 m. A 5,000 m piece takes 22:06.4 and 6,000 m takes 26:32. A friend who rows 2:00 per 500 m produces 202.5 W, which is 35% more power than you for a pace only 10% faster.

To plan a 2,000 m test at 110 seconds per 500 m, the formula gives 263 W, and the finishing time is 7:20.0.

## Checked with the tools

The numbers come from `src/lib/everyday/rowing-split-calculator.ts`, the module the page uses. It gave 202.5 W for 2:00, 159.3 W for 2:10 and 263.0 W for 1:50, and reproduced Concept2's own example of 2:05 equal to 179.2 W. The chart plots watts for splits from 100 to 160 seconds. The curve drops steeply and flattens: 350 W at 1:40, 202.5 W at 2:00 and 103.7 W at 2:30.

<!-- fig:watts -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 280" role="img" aria-label="A 110 second split needs 263 watts and a 150 second split needs 104 watts." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Power needed at each 500 m split</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Power needed at each 500 m split</text><line x1="58" x2="546" y1="234" y2="234" style="stroke:var(--line)"/><text x="52" y="238" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="183.5" y2="183.5" style="stroke:var(--line)"/><text x="52" y="187.5" text-anchor="end" style="fill:var(--muted)">100</text><line x1="58" x2="546" y1="133" y2="133" style="stroke:var(--line)"/><text x="52" y="137" text-anchor="end" style="fill:var(--muted)">200</text><line x1="58" x2="546" y1="82.5" y2="82.5" style="stroke:var(--line)"/><text x="52" y="86.5" text-anchor="end" style="fill:var(--muted)">300</text><line x1="58" x2="546" y1="32" y2="32" style="stroke:var(--line)"/><text x="52" y="36" text-anchor="end" style="fill:var(--muted)">400</text><line x1="58" x2="58" y1="234" y2="238" style="stroke:var(--muted)"/><text x="58" y="251" text-anchor="middle" style="fill:var(--muted)">100</text><line x1="139.3" x2="139.3" y1="234" y2="238" style="stroke:var(--muted)"/><text x="139.3" y="251" text-anchor="middle" style="fill:var(--muted)">110</text><line x1="220.7" x2="220.7" y1="234" y2="238" style="stroke:var(--muted)"/><text x="220.7" y="251" text-anchor="middle" style="fill:var(--muted)">120</text><line x1="302" x2="302" y1="234" y2="238" style="stroke:var(--muted)"/><text x="302" y="251" text-anchor="middle" style="fill:var(--muted)">130</text><line x1="383.3" x2="383.3" y1="234" y2="238" style="stroke:var(--muted)"/><text x="383.3" y="251" text-anchor="middle" style="fill:var(--muted)">140</text><line x1="464.7" x2="464.7" y1="234" y2="238" style="stroke:var(--muted)"/><text x="464.7" y="251" text-anchor="middle" style="fill:var(--muted)">150</text><line x1="546" x2="546" y1="234" y2="238" style="stroke:var(--muted)"/><text x="546" y="251" text-anchor="middle" style="fill:var(--muted)">160</text><line x1="58" x2="546" y1="234" y2="234" style="stroke:var(--muted)"/><text x="302" y="272" text-anchor="middle" style="fill:var(--ink)">Split per 500 m (seconds)</text><text transform="translate(14 133) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Watts</text><path d="M58 57.3L98.7 81.3L139.3 101.2L180 117.8L220.7 131.7L261.3 143.5L302 153.6L342.7 162.1L383.3 169.6L424 176L464.7 181.6L505.3 186.5L546 190.9" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><text class="fibub-mark" x="546" y="272" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>From wattsFromSplit() in the rowing split tool: watts = 2.80 / (split / 500)^3. The curve falls steeply because power follows the cube of speed. 2:00 (120 s) gives 202.5 W, matching the Concept2 formula.</figcaption></figure>
<!-- /fig:watts -->

## Where it is used

Rowers use watts to compare people of different sizes and sessions on different machines, since splits can differ with drag settings and conditions while watts stay comparable on one calibrated machine. Coaches set steady-state targets as a split range and sprint targets as a power. Gym users convert a split into a finish time for a goal such as a 5,000 m piece, and cross-trainers compare rowing effort with a run.

## Common mistakes

- **Chasing split alone.** A small gain in split needs a big gain in power, so check both.
- **Mixing up average and current split.** Plan from the average over the piece.
- **Expecting calories to match the screen.** The page shows an estimate based on work and efficiency; the machine uses its own formula.
- **Using it for other machines.** SkiErg and BikeErg use different pace formulas.
- **Starting too fast.** Pick one split and hold it; hard starts cost more time than they save.

## Questions people ask

**What drag factor should I use?** The formulas work from the displayed split and watts, so the drag factor does not change this page's results.

**Is 25% efficiency right for me?** It is a common round figure, not a measurement. Edit it to see the effect: 20% gives 25% more calories than 25%.

**Why does the pace table step by five seconds?** It lets you see the next target split and what power and time it implies.
