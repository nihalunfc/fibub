---
name: Race predictor
num: 3220
shelf: everyday
code: T1201
section: running
title: "Race time predictor: predict your 5K, 10K, half and marathon time"
summary: "Type one race time and see predicted times for 1 mile to the marathon using Riegel's formula (with an adjustable exponent) and the Cameron model, with pace per km and per mile."
status: live
ads: false
order: 3220
icon: clock
works: offline
updated: 2026-12-05
related: [pace-calculator, running-plan-maker, vo2max-estimator, heart-rate-zones, pace-band]
sources:
  - "Riegel PS (1981). Athletic records and human endurance. American Scientist 69(3): 285–290 (T2 = T1 × (D2/D1)^1.06)."
  - "Cameron model: T2 = T1 × (D2/D1) × a(D1)/a(D2), a(D) = 13.49681 − 0.000030363 D + 835.7114 / D^0.7905, D in metres; a published running-pace model attributed to David Cameron (1998), checked 2026-12-05. It is an estimate, not an official standard."
  - "1 mile = 1609.344 m (international mile); half marathon 21,097.5 m; marathon 42,195 m (World Athletics)."
flow:
  - { icon: pencil, label: "Your race" }
  - { icon: clock, label: "Your time" }
  - { icon: table, label: "Predicted" }
  - { icon: copy, label: "Copy" }
---

## What it does

You ran a 10 km in 50 minutes. What could you run for a half marathon, or a 5 km? This page predicts it from one result. It uses two published models side by side: **Riegel's formula** (a runner slows down in a steady way as the race gets longer; the slowing is set by an exponent, 1.06 in the paper) and the **Cameron model**, which uses a different curve and usually predicts slightly slower marathons.

You get a table from 1 mile to the marathon with the time from each model and the pace per kilometre and per mile. The goal is to choose a sensible target. A prediction assumes you have trained for the longer distance; it is an estimate, not a promise.

Work out a pace for one distance with the [[pace-calculator]], then turn the goal into a schedule with the [[running-plan-maker]]; check effort with [[heart-rate-zones]].

## How to use it

1. Pick the **race you ran**, or choose "Other distance" and type it in km or miles.
2. Type your **time** as h:mm:ss, mm:ss or minutes.
3. Read both columns. The row for the race you ran is highlighted.
4. Use **Copy result** or **Download CSV** to keep the table.

## What each setting does

- **Riegel exponent**: 1.06 is the published value. Raise it (1.07 to 1.10) if you are a fast, speed-type runner who fades over long distances; lower it (1.04 to 1.05) if you are strong at endurance.
- **Cameron**: needs no setting. It gives a second opinion, so you see a range.
- **Pace columns**: follow the Riegel time.

## Worked example

You ran 10 km in 50:00. Riegel gives 50:00 × (21.0975 ÷ 10)^1.06 = **1:50:19** for the half marathon and **3:50:01** for the marathon; the Cameron model says 1:50:14 and 3:54:16. For a 5 km Riegel predicts **23:59**, a pace of 4:48 per km. With an exponent of 1.08 the marathon prediction for a 50:00 10 km becomes 3:56:44.

## FAQs

**Why is my marathon slower than predicted?** Predictions from short races are optimistic unless you did long runs. The longer the target, the more training matters.

**Which model is better?** Neither always. Riegel is the classic; Cameron tends to be more cautious at the marathon. Treat the gap between them as the uncertainty.

**Can I predict from a 1 mile time?** The page allows it, but results from very short races (under 1.5 km) are rough.

**Does it save my time?** No. Nothing leaves your device.
