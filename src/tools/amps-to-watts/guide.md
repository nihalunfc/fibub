---
name: Amps to watts
num: 4081
shelf: everyday
code: T1781
section: electrical
title: "Amps to watts converter: DC, single-phase and three-phase"
summary: "Convert amps to watts, watts to amps and kVA for DC, single-phase AC and three-phase AC, with power factor and the working shown."
seoTitle: "Amps to watts converter with kVA and 3-phase"
seoDescription: "Convert amps to watts or watts to amps for DC, single-phase and three-phase AC with power factor and kVA. Working shown. Free."
status: live
ads: false
order: 4081
icon: sliders
works: offline
updated: 2026-12-08
related: [wire-size-calculator, ohms-law-lab, power-calculator, electricity-cost]
sources:
  - "Standard electrical formulas: DC P = V × I; single-phase AC P = V × I × PF; three-phase AC P = √3 × V (line to line) × I × PF; kVA = V × I ÷ 1000 (× √3 for three-phase). No outside rates or limits."
flow:
  - { icon: sliders, label: "System" }
  - { icon: pencil, label: "Volts" }
  - { icon: calculator, label: "Convert" }
  - { icon: check, label: "Check" }
---
## What it does

This amps to watts converter turns a current in amps into power in watts (and kilowatts and kVA), or works backwards from watts or kVA to amps. It handles DC (batteries, cars, solar), single-phase AC (a home socket) and three-phase AC (workshops and industry), with a power factor for AC.

Every answer shows the formula with your numbers, so you can follow the working. Nothing you type leaves your browser. After you know the current, pick a cable with [[wire-size-calculator]], explore the relationship in [[ohms-law-lab]], or price the energy with [[electricity-cost]].

## How to use it

1. Choose the system: single-phase AC, three-phase AC or DC.
2. Type the volts (the page fills a usual value for each system).
3. Set the power factor for AC (leave 1 if unknown).
4. Choose what you know (amps, watts or kVA) and type it.
5. Read the other values and the working line, then press "Copy result".

## What each setting does

- **Power factor**: the share of the current that does useful work. Heaters and lamps are about 1; motors are often 0.8 to 0.9.
- **Three-phase volts**: line to line, for example 400 V.
- **kVA**: apparent power, volts times amps, before the power factor.

## Worked example

A 230 V single-phase appliance draws 10 A at power factor 0.9: P = 230 × 10 × 0.9 = 2,070 W, and apparent power is 2.3 kVA. A three-phase motor on 400 V drawing 20 A at power factor 0.8: P = √3 × 400 × 20 × 0.8 = 11,085 W (13.856 kVA). A 100 W load on a 12 V DC system draws 100 ÷ 12 = 8.333 A.

## FAQs

**Can I convert amps to watts without volts?** No. Watts need both amps and volts.

**Why is there no kVA for DC?** DC has no reactive power, so watts and VA are the same thing.

**Is the three-phase voltage line to line?** Yes: the page uses the voltage between any two lines, for example 400 V, with the √3 factor.
