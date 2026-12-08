---
name: Rowing split
num: 4448
shelf: everyday
code: T2148
section: running
title: "Rowing split calculator: 500 m split to watts and time"
summary: "Turn a rowing machine 500 m split into watts and back with the Concept2 formula, get the time for any distance, a pace table and a calorie estimate."
status: live
ads: false
order: 4340
icon: wave
works: offline
updated: 2026-12-08
related: [ergometer-link, pace-calculator, calories-burned, heart-rate-zones]
sources:
  - "Concept2 watts calculator (concept2.com, checked 2026-12-08): watts = 2.80 ÷ pace³ and pace = ³√(2.80 ÷ watts), pace in seconds per metre; worked example 2:05 per 500 m is 179.2 W."
  - "Calories are fibub's estimate: mechanical work (watts × seconds ÷ 4,184 J per kcal) divided by a body efficiency you can edit (25% default, a round figure, not confirmed). Concept2's own calorie formula was not found on the page opened, so the machine's number will differ."
  - "Time for a distance = split × distance ÷ 500 (arithmetic)."
flow:
  - { icon: pencil, label: "Split" }
  - { icon: sliders, label: "Watts" }
  - { icon: clock, label: "Time" }
  - { icon: copy, label: "Copy" }
---

## What it does

A rowing machine shows your split, the time it would take to row 500 metres at your current effort. Coaches also talk in watts, the power you are putting in. The two are linked by the Concept2 formula, and this page converts either way. It also gives the time for a distance such as 2,000 m, a table of nearby splits, and an estimate of calories.

Watts rise very fast as splits drop: a split 10 seconds quicker needs far more power. Pair this with [[ergometer-link]] for rowing sessions, [[heart-rate-zones]] for effort, and [[calories-burned]] for totals.

## How to use it

1. Type a split like 2:05, or type watts instead (watts win if filled in).
2. Type a distance for the finishing time.
3. Read the line at the top, the time and calories, then the table of splits five seconds apart.

## What each setting does

- **Split per 500 m**: m:ss, from 0:40 to 10:00.
- **Watts**: the average power. Clear it to go back to the split.
- **Distance**: metres, for the finishing time.
- **Body efficiency**: how much of your food energy becomes rowing work. Lower efficiency means more calories. 25% is a round assumption.

## Worked example

A 2:05 split is 125 s per 500 m, 0.25 s per metre. Watts = 2.80 ÷ 0.25³ = 179.2, matching Concept2's own example. 2,000 m at 2:05 takes 8:20.0. The 500 m piece uses 179.2 W × 500 s = 89,600 J, about 21.4 kcal of work, or 85.7 kcal at 25% efficiency (617 kcal an hour). A 2:00 split is 202.5 W and 8:00.0 for 2,000 m.

## FAQs

**Does this match my machine?** Splits and watts should. Calories may not; the monitor uses its own formula.

**Why do watts jump so much?** Power goes with the cube of speed, so small speed gains cost a lot of power.

**Does it work for a SkiErg or BikeErg?** Their pace formulas differ, so no.
