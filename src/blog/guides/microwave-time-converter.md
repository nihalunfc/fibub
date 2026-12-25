---
title: "Why a weaker microwave needs longer, and how much longer"
seoTitle: "Microwave Wattage and Cooking Time Explained"
summary: "How microwave power sets cooking time, why the time scales with watts, how to find your wattage, and why standing time and uneven heating matter."
tools: [microwave-time-converter, kitchen-timers, recipe-scaler, oven-temperature]
updated: 2026-12-08
sources:
  - "Time at the new wattage = time x package watts / your watts: a plain proportion (energy = power x time), fibub's own working. Real microwaves vary with the food and the oven, so it is an estimate. Check the official source: the package and your microwave's manual."
---

Frozen-meal packages assume one microwave power, usually 1,000 or 1,100 watts. If yours is smaller, following the printed time leaves the middle cold. This guide explains the simple idea behind the adjustment and where it stops being reliable. The [[microwave-time-converter]] does the sum for you, [[kitchen-timers]] counts it down, and the [[recipe-scaler]] and [[oven-temperature]] tools help when you move a dish to the oven instead.

## What it is

A microwave oven heats food by delivering energy. The energy is the power (in watts) multiplied by the time (in seconds). To deliver the same energy at a lower power, you need proportionally more time:

time at your power = package time × package watts ÷ your watts

An 800 W microwave delivers 800 joules each second, against 1,100 for an 1,100 W one, so it needs 1,100 ÷ 800 = 1.375 times as long. The proportion is the same whether the package says 30 seconds or 30 minutes, but the amount of time you add is not: 1.375 times 30 seconds adds 11 seconds, while 3 minutes adds over a minute. That is why "just add a minute" fails for short jobs and falls short for long ones.

Two things make the proportion approximate. The label power is not always the heating power: some labels give the power drawn from the wall, which is higher. And food heats unevenly, with hot and cold spots, so stirring and standing time matter as much as the number of seconds.

## How to use it

1. Find the time and wattage on the package. If it lists several wattages, use the one closest to yours.
2. Find your own wattage on the label inside the door, on the back, or in the manual.
3. Put both into the converter and read the new time.
4. Heat for most of the time, stir or turn, then heat the rest.
5. Let it stand for the time on the package and check it is hot all the way through.

## A worked example

A frozen meal says 3 minutes 30 seconds at 1,100 W. That is 210 seconds.

- At 800 W: 210 × 1,100 ÷ 800 = 289 seconds, which is 4:49.
- At 1,000 W: 3:51. At 700 W: 5:30. At 1,200 W: 3:13.
- A 30 second package at 1,100 W becomes 47 seconds at 700 W, while a 3 minute one becomes 4:43.

## Checked with the tools

All times above were run through the converter's own code (`src/lib/everyday/microwave-time-converter.ts`) in Node: 4:49, 3:51, 5:30, 3:13, 0:47 and 4:43 came out as written, each rounded to the nearest second. The chart plots the same function.

<!-- fig:watts -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 298" role="img" aria-label="A 3:30 package at 1,100 W takes 4:49 at 800 W and 6:25 at 600 W; a 1:00 package takes 1:23 at 800 W." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Time for packages written for 1,100 W</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Time for packages written for 1,100 W</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--line)"/><text x="52" y="256" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="201.5" y2="201.5" style="stroke:var(--line)"/><text x="52" y="205.5" text-anchor="end" style="fill:var(--muted)">100</text><line x1="58" x2="546" y1="151" y2="151" style="stroke:var(--line)"/><text x="52" y="155" text-anchor="end" style="fill:var(--muted)">200</text><line x1="58" x2="546" y1="100.5" y2="100.5" style="stroke:var(--line)"/><text x="52" y="104.5" text-anchor="end" style="fill:var(--muted)">300</text><line x1="58" x2="546" y1="50" y2="50" style="stroke:var(--line)"/><text x="52" y="54" text-anchor="end" style="fill:var(--muted)">400</text><line x1="58" x2="58" y1="252" y2="256" style="stroke:var(--muted)"/><text x="58" y="269" text-anchor="middle" style="fill:var(--muted)">600</text><line x1="139.3" x2="139.3" y1="252" y2="256" style="stroke:var(--muted)"/><text x="139.3" y="269" text-anchor="middle" style="fill:var(--muted)">700</text><line x1="220.7" x2="220.7" y1="252" y2="256" style="stroke:var(--muted)"/><text x="220.7" y="269" text-anchor="middle" style="fill:var(--muted)">800</text><line x1="302" x2="302" y1="252" y2="256" style="stroke:var(--muted)"/><text x="302" y="269" text-anchor="middle" style="fill:var(--muted)">900</text><line x1="383.3" x2="383.3" y1="252" y2="256" style="stroke:var(--muted)"/><text x="383.3" y="269" text-anchor="middle" style="fill:var(--muted)">1e+3</text><line x1="464.7" x2="464.7" y1="252" y2="256" style="stroke:var(--muted)"/><text x="464.7" y="269" text-anchor="middle" style="fill:var(--muted)">1.1e+3</text><line x1="546" x2="546" y1="252" y2="256" style="stroke:var(--muted)"/><text x="546" y="269" text-anchor="middle" style="fill:var(--muted)">1.2e+3</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--muted)"/><text x="302" y="290" text-anchor="middle" style="fill:var(--ink)">Your microwave (watts)</text><text transform="translate(14 151) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Seconds</text><path d="M58 57.6L139.3 85.4L220.7 106.1L302 122.2L383.3 135.3L464.7 146L546 154.5" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 196.5L139.3 204.5L220.7 210.1L302 215.1L383.3 218.7L464.7 221.7L546 224.2" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">3:30 package</text><line x1="170.4" x2="182.4" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="186.4" y="40" style="fill:var(--muted)">1:00 package</text><text class="fibub-mark" x="546" y="290" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Seconds needed at 600 to 1,200 watts for a 3:30 and a 1:00 package written for 1,100 W, from the converter's own code. The curve bends because time is in proportion to one over the watts.</figcaption></figure>
<!-- /fig:watts -->

The curves bend because time depends on one divided by the watts: going from 1,200 W down to 600 W doubles the time, but the first 100 W lost costs far less than the last. The longer package line is simply three and a half times the shorter one.

Finding your own wattage is the part most people skip. It is printed on a label inside the door frame, on the back panel or in the manual, often as "output 900 W" or as a separate, larger "input" figure. If only the input figure is given, the heating power is usually a few hundred watts lower, so treat the result as a first guess and check early. If you cannot find any label, a rough guide is that compact models are about 700 W, mid-size ones 900 to 1,000 W and large ones 1,100 to 1,200 W. A simple test is to heat a cup of water and see how long it takes to boil, compared with a microwave of known power.

## Where it is used

- **Frozen meals and ready meals**, which print one wattage.
- **Recipes** that give "on high for 2 minutes".
- **Shared kitchens**, where the microwave is weaker than the one at home.
- **Dorm and office microwaves**, which are often 700 to 900 W.

## Common mistakes

- **Using the wrong wattage.** Check the label, not the size of the oven. A big oven can still be 800 W.
- **Skipping stirring.** Microwaves leave cold spots, so stir or turn halfway.
- **Skipping standing time.** The heat spreads during standing, so do not shorten it.
- **Adding the whole time at once.** Heat for most of it, then check and add 20 to 30 seconds.
- **Trusting the time over the temperature.** If the middle is not steaming hot, keep going.

## Questions people ask

**What if the package lists a range?** Convert the lower time, heat, check, and add more if needed.

**Does it work for a power level other than high?** Roughly, if you treat the level as a fraction of the watts. Ovens differ, so check early.

**Is a higher wattage better?** It is faster, but food can overheat at the edges. Lower power for longer can heat more evenly.
