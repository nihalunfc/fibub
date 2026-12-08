---
name: Bike gears
num: 3571
shelf: everyday
code: T1471
section: swim-cycle
title: "Bike gear calculator: gear inches, development, speed at cadence"
summary: "Enter your chainrings, cassette and wheel size to see every gear ratio, gear inches, metres of development, gain ratio and speed at your cadence, with a chart that shows overlaps. Compare two setups."
status: live
ads: false
order: 3571
icon: calculator
works: offline
updated: 2026-12-07
related: [cycling-power-zones, sprocket-ratio, gear-train-calculator, bike-tyre-pressure]
sources:
  - "Gear inches, development and gain ratio follow Sheldon Brown's gear-ratio definitions (sheldonbrown.com/gears.html, checked 2026-12-07). Wheel sizes use ISO/ETRTO rim diameters (for example 622 mm for 700c and 29 in). Cassette and chainring presets are common published sizes: check your own parts."
flow:
  - { icon: ruler, label: "Wheel" }
  - { icon: sliders, label: "Gears" }
  - { icon: chart, label: "Chart" }
  - { icon: table, label: "Speeds" }
---

## What it does

A bike's gears come from two numbers: the teeth on the chainring at the pedals and the teeth on the cog at the back wheel. Divide one by the other and you have the gear ratio. This tool does that for every chainring and cog you list, and turns each ratio into numbers that mean something on the road: gear inches, metres of development (how far you roll per pedal turn), gain ratio, and speed at the cadences you choose.

A chart puts every gear on one line, so you can see which ones overlap and where the gaps are. You can also compare two setups, for example a road double against a 1x gravel drivetrain. For pedalling effort see [[cycling-power-zones]]; for the same maths on chains and sprockets see [[sprocket-ratio]]; for general gears see [[gear-train-calculator]].

## How to use it

1. Pick a wheel and tyre preset, or type the ISO rim size and tyre width from the side of your tyre.
2. Set the chainrings and cassette for Setup A with a preset or by typing teeth, like `50, 34` and `11 12 13 14 15 17 19 21 23 25 28`.
3. Tick "Compare with a second setup" to enter Setup B.
4. Read the summary and the chart, then scroll the table for speeds at each cadence.

## What each setting does

- **ISO and tyre width**: wheel height = rim size + 2 × tyre width. A bigger wheel gives a bigger gear.
- **Crank length**: only used for the gain ratio, which takes the crank into account.
- **Cadences**: the pedalling rates (rpm) to show speeds for, up to eight values.
- **Flag gears closer than**: if gears on different chainrings are within this percentage of each other, they are flagged as overlaps and shaded in the table.
- **Step %**: how much harder each gear is than the next easier one.

## Worked example

A road bike with a 50-tooth chainring, an 11-tooth cog and 700c × 25 mm tyres has a ratio of 4.55. The wheel is 672 mm tall, so gear inches are about 120.3 and development is 9.60 m per pedal turn. At 90 rpm that is about 51.8 km/h (32.2 mph). The gain ratio with 172.5 mm cranks is 8.85. With a 34-tooth ring and a 28-tooth cog the ratio is 1.21, or 32.1 gear inches, a gentle climbing gear.

## FAQs

**What is a good gear range?** Road bikes often cover about 400% to 500% of range (hardest ÷ easiest). Mountain and gravel bikes go beyond 500%. Pick a range that fits your hills, not the biggest one.

**Why do gears overlap?** With two or three chainrings, some chainring and cog pairs give nearly the same ratio. Those are overlaps. Also the big-ring/big-cog pairs bend the chain, so avoid them. A 1x setup has no overlaps but bigger steps.

**Are the speeds exact?** They are close. A loaded, inflated tyre rolls a bit shorter than the nominal size. Measure the roll-out on your wheel for better accuracy.

**What is gain ratio?** A way of comparing gears across wheel and crank sizes. It is how far the bike moves for each unit your foot moves.

**Is my data saved?** No. Everything stays in the page and works offline.
