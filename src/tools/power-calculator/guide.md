---
name: Power calculator
num: 3530
shelf: everyday
code: T1430
section: electrical
title: "Power calculator: kW, kVA, amps, power factor and motor current"
summary: "Work out kW, kVA, kVAR, amps, volts and power factor for single-phase and three-phase supplies from any two known values. Also finds motor full-load current and the capacitors needed to correct power factor."
status: live
ads: false
order: 3530
icon: sliders
works: offline
updated: 2026-12-07
related: [circuit-load-calculator, wire-size-calculator, transformer-calculator]
sources:
  - "AC power triangle and three-phase relations (kVA = 1.732 x V x A / 1000): standard electrical engineering textbooks, checked 2026-12-07. Check the official source (your local electrical code) before sizing wiring or protection."
  - "Horsepower: 1 mechanical hp = 745.7 W (NIST Guide to the SI, checked 2026-12-07)."
flow:
  - { icon: sliders, label: "Enter two" }
  - { icon: calculator, label: "Solve" }
  - { icon: check, label: "Motor, pf" }
---

## What it does

Electrical power has three sides. Real power (kW) does the work, reactive power (kVAR) is the back-and-forth energy that motors and transformers need, and apparent power (kVA) is the two added as a triangle. Power factor is kW divided by kVA. This power calculator joins them with volts and amps for single-phase and three-phase supplies. Fill in any values you know, leave the rest blank, and it works out everything it can.

It also has two extras for everyday plant and workshop jobs: the full-load current of a motor from its horsepower or kilowatt rating, efficiency and power factor, and the capacitor size (kVAR) needed to lift a poor power factor to a target. Nothing you type leaves your browser. For the next step try [[circuit-load-calculator]] to check a breaker, [[wire-size-calculator]] to choose a cable, or [[transformer-calculator]] for the supply side.

## How to use it

1. Choose single-phase or three-phase and type the values you know. Volts and amps give kVA. Any two of kW, kVA, kVAR and power factor give the others.
2. Read all six values in the Result box. Press Copy result to paste them somewhere.
3. For a motor, type its size in hp or kW, the volts, efficiency and power factor to see the current it draws at full load.
4. For power factor correction, type the real power, the present and target power factor and see the capacitor kVAR.

## What each setting does

- **Supply**: three-phase uses the factor 1.732 (the square root of 3) with line voltage and line current.
- **Power factor**: real power divided by apparent power. Motors are usually lagging, which this tool assumes.
- **Efficiency**: shaft power out divided by electrical power in, so a 90% motor draws more than its rated output.
- **Target power factor**: the value you want after correction. Many utilities ask for 0.90 to 0.95 or better.
- **Voltage and frequency (correction)**: used only to turn kVAR into microfarads.

## Worked example

A three-phase 400 V load draws 50 A at power factor 0.8. Apparent power is 1.732 x 400 x 50 / 1000 = 34.64 kVA. Real power is 34.64 x 0.8 = 27.71 kW and reactive power is 20.78 kVAR.

A 10 hp three-phase motor at 400 V, 90% efficient with power factor 0.85, delivers 7.457 kW, takes 8.29 kW from the supply and draws about 14.07 A. To lift 100 kW from power factor 0.80 to 0.95 you need 100 x (0.75 - 0.3287) = 42.13 kVAR of capacitors.

## FAQs

**Why is kVA bigger than kW?** kVA includes the reactive part. They are equal only when the power factor is 1.

**Is the voltage line-to-line for three-phase?** Yes. Use the line-to-line voltage (for example 400 V) and the current in one line.

**Which horsepower does it use?** Mechanical horsepower, 745.7 W. Metric horsepower is about 735.5 W, so enter kW if your motor is rated that way.

**Can I use it to size a cable or breaker?** It gives the current, but cables and protection depend on local codes, temperature and installation. Check the official source and a qualified electrician.

**Does it handle leading power factor?** No. It treats the load as lagging, which is the normal case for motors and transformers.
