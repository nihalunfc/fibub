---
name: Treadmill pace
num: 4339
shelf: everyday
code: T2039
section: running
title: "Treadmill pace calculator: mph and km/h to min per mile, with incline"
summary: "Turn a treadmill speed into pace per mile and per km, turn a pace into a treadmill speed, see an incline as an equivalent flat pace, and estimate calories."
status: live
ads: false
order: 4339
icon: sliders
works: offline
updated: 2026-12-08
related: [pace-calculator, calories-burned, heart-rate-zones]
sources:
  - "ACSM running equation, VO2 (ml/kg/min) = 3.5 + 0.2 × speed (m/min) + 0.9 × speed × grade (grade as a decimal), about 5 kcal per litre of oxygen; engramkinetics.com, ACSM-EP Metabolic Calculations (checked 2026-12-08). It is most accurate above about 134 m/min (5 mph). Not re-opened at the ACSM Guidelines themselves; check the official source."
  - "1 mile = 1,609.344 m (exact); 1 mph = 26.8224 m/min. The flat-equivalent speed is fibub's own algebra from the equation: speed × (1 + 4.5 × grade)."
  - "Calories are an estimate for an average person, not a measurement of you."
flow:
  - { icon: sliders, label: "Speed" }
  - { icon: ruler, label: "Incline" }
  - { icon: clock, label: "Pace" }
  - { icon: copy, label: "Copy" }
---

## What it does

Treadmills show speed (mph or km/h), but runners think in pace, minutes per mile or per kilometre. This page converts both ways. Type the treadmill speed and you get the pace and your 5 km and 10 km times. Type a pace and you get the speed to set.

It also turns an incline into an equivalent flat pace using the running equation from the American College of Sports Medicine (ACSM), and gives a rough calorie figure from your body weight. After the run, check your effort in [[heart-rate-zones]] and your total in [[calories-burned]], or compare with outdoor times in the [[pace-calculator]].

## How to use it

1. Pick mph or km/h and type the speed on the treadmill.
2. Type the incline in percent (0 for flat) and your body weight.
3. Read the pace and the flat-equivalent line. Use the second box to turn a goal pace into a speed.

## What each setting does

- **Speed unit**: whether the speed you type is mph or km/h.
- **Incline**: the treadmill's grade. The page shows the flat pace that costs the same oxygen.
- **Body weight**: only used for calories.
- **Pace per mile or km**: for turning a goal pace into a speed.

## Worked example

6 mph at 5% incline, 70 kg. 6 mph is 160.9 m/min, a pace of 10:00 per mile or 6:13 per km. The equation gives 3.5 + 0.2 × 160.9 + 0.9 × 160.9 × 0.05 = 42.9 ml/kg/min, the same as running flat at 197 m/min, or 8:10 per mile. At 70 kg that is about 15.0 kcal a minute, 451 kcal in 30 minutes (414 above resting). A goal pace of 9:00 per mile is 6.67 mph.

## FAQs

**Does 1% incline make up for a treadmill having no wind?** Some coaches say so. This page does not use that rule because we did not confirm a source; it shows only the ACSM equation.

**Why is the walking result less exact?** The equation was built for running speeds, above about 5 mph. The page warns when you go below that.

**Are the calories right for me?** They are an average-person estimate. Fitness, technique and holding the rails all change the real number.
