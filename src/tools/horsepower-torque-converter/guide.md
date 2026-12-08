---
name: Horsepower converter
num: 4323
shelf: vehicles
code: T2023
section: vehicle-running
title: "Horsepower to torque converter: hp, kW, PS, lb-ft and Nm at any rpm"
summary: "Turn horsepower into torque and back at a chosen rpm, change between hp, PS and kW and between lb-ft and Nm, and estimate wheel power from crank power."
status: live
ads: false
order: 4323
icon: sliders
works: offline
updated: 2026-12-08
related: [engine-cc, quarter-mile-calculator, unit-converter, fuel-cost]
sources:
  - "Standard engineering relations: hp = torque (lb-ft) x rpm / 5252. 1 hp (mechanical) = 745.6999 W, 1 PS (metric horsepower) = 735.49875 W, 1 lb-ft = 1.3558179 Nm. Standard arithmetic, no outside rates."
  - "Drivetrain loss (about 12% manual, 17% automatic, 22% all-wheel drive) is a common rule of thumb, not a measured value and not re-opened for this page: a dynamometer gives the real figure. Drawings are fibub's own."
flow:
  - { icon: sliders, label: "Value" }
  - { icon: clock, label: "Rpm" }
  - { icon: calculator, label: "Convert" }
  - { icon: check, label: "Check" }
---

## What it does

Power and torque describe the same engine in two ways. Torque is the twisting push at the crankshaft; power is how fast that push does work, which depends on how fast the engine spins. The link is simple: horsepower equals torque in pound-feet times rpm, divided by 5252. This page does that sum both ways at the rpm you choose, and also changes units: hp, PS (the metric horsepower on European and Indian spec sheets), kW, lb-ft and Nm.

Enter a figure measured at the wheels and it estimates the engine's (crank) figure, or the reverse, using a drivetrain loss. Once you know the power, [[quarter-mile-calculator]] turns it into a drag time, and [[engine-cc]] gives the size of the engine that makes it.

## How to use it

1. Choose whether you know the power or the torque.
2. Type the value and pick its unit.
3. Type the rpm where that figure is made. Spec sheets quote it, such as "300 hp at 6,000 rpm".
4. Say whether the figure is at the crank (engine) or at the wheels and pick a loss.
5. Read power in three units, torque in two and the matching figure at the other end of the drivetrain.

## What each setting does

- **Rpm**: the converted answer is only true at this rpm. Peak power and peak torque happen at different rpm, so do not mix them.
- **Crank or wheels**: crank is the engine on a stand; wheel figures from a dyno are lower.
- **Drivetrain loss**: percent of power lost between engine and wheels. Wheel = crank x (1 - loss).

## Worked example

300 hp at 5,252 rpm gives 300 lb-ft, which is 406.7 Nm and 223.7 kW. A 400 Nm engine at 4,000 rpm makes 295.0 lb-ft, 224.7 hp. A 300 hp automatic engine with 17% loss puts about 249 hp to the wheels. A wheel figure of 250 hp on the same car points to about 301 hp at the crank.

## FAQs

**Why 5252?** It is 33,000 divided by 2 pi, rounded. At 5,252 rpm the lb-ft and hp numbers are the same, so every hp and torque curve crosses there.

**Is PS the same as hp?** Nearly. 1 PS is 0.986 hp.

**Why do wheel numbers look low?** Gearbox, driveshaft and axles lose power as heat. Dynos also differ, so compare numbers from the same one.
