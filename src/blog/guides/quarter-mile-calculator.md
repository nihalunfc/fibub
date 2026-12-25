---
title: "How quarter-mile times relate to weight and horsepower"
seoTitle: "Quarter-mile times, weight and horsepower: how they link"
summary: "Why a car's drag-strip time depends on the cube root of weight per horsepower, how the Hale and Fox rules differ, and why real runs miss the estimate."
tools: [quarter-mile-calculator, horsepower-torque-converter, stopping-distance, engine-cc]
updated: 2026-12-08
sources:
  - "Fox (2001): time = 6.269 x (weight/hp)^(1/3), trap = 230 x (hp/weight)^(1/3). Hale (1986): time = 5.825 x (weight/hp)^(1/3), trap = 234 x (hp/weight)^(1/3). Stealth316, 'Calculators for 1/4-mile ET and MPH vs HP and weight' (stealth316.com, checked 2026-12-08)."
  - "These are empirical estimates. The 0-60 mph figure in the tool is fibub's own rough fit (0.83 x quarter-mile time - 5.2 s), not a published formula and not confirmed against data."
---

The quarter mile is the standard drag-racing distance, and its time is a handy way to compare cars. People ask whether a given weight and horsepower will give a 12-second or a 14-second pass. This guide explains the rule of thumb behind that, and the [[quarter-mile-calculator]] applies it. If you only know torque, start with [[horsepower-torque-converter]]; the other end of a fast car's performance is in [[stopping-distance]], and [[engine-cc]] covers engine size.

## What it is

Physics says a car's acceleration is power divided by weight and speed, so the ratio of weight to power rules everything. Racing writers fitted curves to real results and found that the time follows the cube root of weight per horsepower. Two well-known fits are:

- **Hale (1986):** time = 5.825 x (weight / hp)^(1/3).
- **Fox (2001):** time = 6.269 x (weight / hp)^(1/3).

The speed at the finish line (trap speed) follows the same cube root, upside down: 234 x (hp / weight)^(1/3) for Hale and 230 for Fox. Weight is the car with the driver, in pounds, and power is the peak at the engine.

The cube root has a useful meaning. To cut a 14-second pass to 12 seconds you need about 59% more power at the same weight, because 14/12 cubed is 1.59. Gains get expensive fast.

## How to use it

1. Weigh the car, add the driver and fuel.
2. Use the engine's rated hp.
3. Pick a formula and read the time, trap speed and a rough 0-60.
4. Reverse it: give a time and a weight to estimate the power a car must have.

## A worked example

A 3,300 lb car with 300 hp: Hale gives 12.95 s at 105 mph and a rough 5.6 s to 60 mph. Fox gives 13.94 s at 103 mph, because Fox is a more cautious fit. With 400 hp, Hale gives 11.77 s. Run backwards, a 3,300 lb car that really runs 13.0 s on the Hale rule needs about 297 hp.

## Checked with the tools

The chart is made by the tool's own code. It shows the Hale and Fox time against horsepower for a 3,300 lb car. Going from 200 to 300 hp saves about 1.9 s (Hale), but 400 to 500 saves only about 0.8 s. The two fits stay about one second apart in the middle of the range.

<!-- fig:et -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 318" role="img" aria-label="A 3,300 lb car runs 13.0 s with 300 hp by the Hale formula and 13.9 s by the Fox formula." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Quarter-mile time by horsepower (3,300 lb)</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Quarter-mile time by horsepower (3,300 lb)</text><line x1="58" x2="546" y1="267.8" y2="267.8" style="stroke:var(--line)"/><text x="52" y="271.8" text-anchor="end" style="fill:var(--muted)">10</text><line x1="58" x2="546" y1="213.4" y2="213.4" style="stroke:var(--line)"/><text x="52" y="217.4" text-anchor="end" style="fill:var(--muted)">12</text><line x1="58" x2="546" y1="158.9" y2="158.9" style="stroke:var(--line)"/><text x="52" y="162.9" text-anchor="end" style="fill:var(--muted)">14</text><line x1="58" x2="546" y1="104.5" y2="104.5" style="stroke:var(--line)"/><text x="52" y="108.5" text-anchor="end" style="fill:var(--muted)">16</text><line x1="58" x2="546" y1="50.1" y2="50.1" style="stroke:var(--line)"/><text x="52" y="54.1" text-anchor="end" style="fill:var(--muted)">18</text><line x1="58" x2="58" y1="272" y2="276" style="stroke:var(--muted)"/><text x="58" y="289" text-anchor="middle" style="fill:var(--muted)">150</text><line x1="220.7" x2="220.7" y1="272" y2="276" style="stroke:var(--muted)"/><text x="220.7" y="289" text-anchor="middle" style="fill:var(--muted)">300</text><line x1="383.3" x2="383.3" y1="272" y2="276" style="stroke:var(--muted)"/><text x="383.3" y="289" text-anchor="middle" style="fill:var(--muted)">450</text><line x1="546" x2="546" y1="272" y2="276" style="stroke:var(--muted)"/><text x="546" y="289" text-anchor="middle" style="fill:var(--muted)">600</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--muted)"/><text x="302" y="310" text-anchor="middle" style="fill:var(--ink)">Engine horsepower</text><text transform="translate(14 161) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Time (seconds)</text><path d="M58 95.7L112.2 136.4L166.4 165.3L220.7 187.4L274.9 205L329.1 219.6L383.3 231.9L437.6 242.6L546 260.1" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 61.9L112.2 105.6L166.4 136.7L220.7 160.5L274.9 179.5L329.1 195.2L383.3 208.5L437.6 219.9L546 238.8" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round;stroke-dasharray:5 4"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">Hale</text><line x1="112.8" x2="124.8" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2;stroke-dasharray:5 4"/><text x="128.8" y="40" style="fill:var(--muted)">Fox</text><text class="fibub-mark" x="546" y="310" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Made with etFrom() in src/lib/everyday/quarter-mile-calculator.ts. Estimates from the Hale and Fox formulas.</figcaption></figure>
<!-- /fig:et -->

That gap is a reminder that these are estimates. Pick the one that matches your kind of car, or treat the two as a range.

## Reading the trap speed

Trap speed is often the better clue to real power than the time. The time depends on launch, tyres and shifting, but the speed at the line comes mostly from power and weight, so a car that runs a slow time with a high trap speed lost its time at the start. In the tool a 3,300 lb car with 300 hp reaches about 105 mph by Hale. If a car of that weight and power really trapped at 95 mph, either the power is lower than claimed or something is holding it back, such as a clutch slipping or a tall gear.

## Why real results differ

- **Traction.** A powerful rear-drive car on street tyres spins, and loses time.
- **Gearing and shifts.** Quick gearboxes and all-wheel drive often beat the formula.
- **Air.** Heat and altitude thin the air and cut power by several percent.
- **Rated hp.** Makers quote crank power, and some engines make more or less.
- **Drivers.** A good launch is worth tenths.

## Where it is used

- **Car shopping.** Comparing two cars from weight and power.
- **Checking claims.** A car with 150 hp and 3,500 lb does not run 11 s.
- **Planning a build.** How much power gets to a target time.
- **Track days**, to know what to expect before the first run.

## Common mistakes

- **Using curb weight only.** Add the driver.
- **Using wheel hp in a formula built for engine hp.**
- **Trusting the 0-60 estimate.** It is a rough fit.
- **Driving at speed on public roads.** Use a track.

## Questions people ask

**Which is better, Hale or Fox?** Neither. Hale is optimistic, Fox more conservative.

**Do electric cars fit?** Not well, since power delivery and traction differ.

**Is the estimate safe to rely on?** Only as a guide. This is general information, not a promise.
