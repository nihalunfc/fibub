---
name: Quarter mile
num: 4324
shelf: vehicles
code: T2024
section: driving
title: "Quarter mile calculator: estimated time, trap speed and 0-60 from weight and hp"
summary: "Estimate a car's quarter-mile time, trap speed and rough 0-60 mph from weight and horsepower (Hale or Fox), or find the hp from a time."
status: live
ads: false
order: 4324
icon: sliders
works: offline
updated: 2026-12-08
related: [horsepower-torque-converter, stopping-distance, engine-cc]
sources:
  - "Fox (2001): time = 6.269 x (weight/hp)^(1/3), trap = 230 x (hp/weight)^(1/3). Hale (1986): time = 5.825 x (weight/hp)^(1/3), trap = 234 x (hp/weight)^(1/3). Weight with driver in lb, engine hp. Stealth316, 'Calculators for 1/4-mile ET and MPH vs HP and weight' (stealth316.com, checked 2026-12-08)."
  - "These are empirical rules of thumb, so every result is an estimate. The 0-60 mph figure (0.83 x quarter-mile time - 5.2 s) is fibub's own rough straight-line fit, not a published formula, and is not confirmed against a data set: treat it as plus or minus half a second. Drawings are fibub's own."
flow:
  - { icon: sliders, label: "Weight" }
  - { icon: calculator, label: "Power" }
  - { icon: clock, label: "Time" }
  - { icon: check, label: "Speed" }
---

## What it does

For a car that gets its power down well, the quarter-mile time depends mostly on the ratio of weight to power. Two simple formulas, named after Hale and Fox, capture this: the time grows with the cube root of weight divided by horsepower. Type your car's weight with the driver and its peak engine power, and this page gives the estimated time, the speed at the finish line (trap speed) and a rough 0-60 mph.

You can also run it backwards: give a real time and the weight, and it estimates how much engine power the car must have. It is a way to check a claim, not a promise. Start from [[horsepower-torque-converter]] if you only know torque, and see [[stopping-distance]] for the other half of a fast car's story.

## How to use it

1. Choose time from hp, or hp from a time.
2. Type the weight with the driver, and pick pounds or kilograms.
3. Type the engine power and its unit, or the time in seconds.
4. Pick Hale or Fox. Hale gives slightly quicker times.
5. Read the time, trap speed, rough 0-60 and pounds per hp.

## What each setting does

- **Hale or Fox**: two published fits. They differ by about half a second at ordinary car weights.
- **Weight with driver**: add the driver and fuel to the curb weight.
- **Engine power**: use the peak figure at the engine, not at the wheels.

## Worked example

A 3,300 lb car with 300 hp: Hale gives 12.95 s at 105 mph and a rough 5.6 s to 60 mph; Fox gives 13.94 s at 103 mph. A 3,900 lb car with 500 hp in Fox gives 12.43 s. Run backwards, a 3,300 lb car that runs 13.0 s needs about 297 hp by Hale.

## FAQs

**Why does the real car differ?** Tyres, launch, gears, traction, air density and track all move the time. All-wheel drive and quick-shifting gearboxes are often quicker than the formula, heavy rear-drive cars with poor tyres slower.

**Is the 0-60 reliable?** No. It is a rough rule of thumb based on the time.

**Can I use kW?** Yes. Pick kW or PS as the power unit.
