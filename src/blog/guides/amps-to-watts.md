---
title: "Why 10 amps is not always 2,300 watts: voltage, power factor and phases"
seoTitle: "Amps, watts, volts and power factor explained"
summary: "How current, voltage and power factor combine for DC, single-phase and three-phase supplies, and why kVA and kW differ, with checked examples."
tools: [amps-to-watts, wire-size-calculator, ohms-law-lab, electricity-cost]
updated: 2026-12-08
sources:
  - "Standard electrical formulas: DC P = V × I; single-phase AC P = V × I × PF; three-phase AC P = √3 × V (line to line) × I × PF. No outside rates or limits."
---

An amp is a measure of flow, not of work done. The same 10 amps can be 120 watts on a car battery or 6,900 watts on an industrial supply, depending on the voltage pushing it. This guide explains how amps, volts and watts relate, what power factor and kVA are, and why three-phase supplies have a square root of 3 in the formula. To size the cable that carries the current, use [[wire-size-calculator]]; to see the basic law behind it all, play with [[ohms-law-lab]]; and to turn watts into a bill, use [[electricity-cost]].

## What it is

Power is the rate of doing work. Electrically it is voltage times current.

- **DC**: P = V × I. A 12 V battery supplying 8 A delivers 96 W.
- **Single-phase AC**: P = V × I × PF. The extra factor, power factor (PF), is between 0 and 1.
- **Three-phase AC**: P = √3 × V × I × PF, where V is the voltage between two lines (such as 400 V) and √3 is about 1.732.

**Power factor** describes how much of the current does useful work. A heater or old light bulb is about 1. Motors and some power supplies draw current that sloshes back and forth without doing work, so their PF can be 0.8 or lower. **Apparent power**, volts times amps, is measured in **VA** or **kVA**. **Real power** in watts or kW equals kVA times PF. Cables and breakers must carry the amps, so they care about kVA; your meter bills the kW.

## How to use it

1. Decide whether the supply is DC, single-phase or three-phase.
2. Read the voltage on the label, or use your region's standard (for example 230 V single-phase or 400 V three-phase).
3. Pick the power factor from the label; use 1 for heaters and lamps, 0.8 or 0.9 for motors.
4. Enter the number you know: amps, watts or kVA.
5. Read the rest, and the formula showing the working.

## A worked example

A workshop has a 230 V single-phase welder drawing 10 A at PF 0.9. Real power: 230 × 10 × 0.9 = 2,070 W. Apparent power: 230 × 10 = 2,300 VA = 2.3 kVA. The breaker sees 10 A, the bill sees 2.07 kW.

Next to it is a three-phase 400 V motor drawing 20 A at PF 0.8: P = 1.732 × 400 × 20 × 0.8 = 11,085 W, and apparent power is 1.732 × 400 × 20 = 13.856 kVA.

Working backwards: a 100 W LED panel on a 12 V DC system draws 100 ÷ 12 = 8.333 A, so a 10 A fuse is the nearest sensible choice.

## Checked with the tools

All of these came from `solve()` in `src/lib/everyday/amps-to-watts.ts`, the same function the page uses: 2,070 W and 2.3 kVA, 11,085.1 W and 13.856 kVA, and 8.333 A. The chart runs `solve()` for 0 to 20 A on three supplies to show how much the voltage matters: at 20 A, 12 V DC is only 0.24 kW, a 230 V socket at PF 0.9 is 4.14 kW and three-phase 400 V at PF 0.8 is 11.09 kW.

<!-- fig:power -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 298" role="img" aria-label="At 20 A: 11.085 kW on three-phase 400 V (PF 0.8), 4.14 kW on single-phase 230 V (PF 0.9), 0.24 kW on 12 V DC." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Power drawn by 0 to 20 amps</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Power drawn by 0 to 20 amps</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--line)"/><text x="52" y="256" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="209.9" y2="209.9" style="stroke:var(--line)"/><text x="52" y="213.9" text-anchor="end" style="fill:var(--muted)">2.5</text><line x1="58" x2="546" y1="167.8" y2="167.8" style="stroke:var(--line)"/><text x="52" y="171.8" text-anchor="end" style="fill:var(--muted)">5</text><line x1="58" x2="546" y1="125.8" y2="125.8" style="stroke:var(--line)"/><text x="52" y="129.8" text-anchor="end" style="fill:var(--muted)">7.5</text><line x1="58" x2="546" y1="83.7" y2="83.7" style="stroke:var(--line)"/><text x="52" y="87.7" text-anchor="end" style="fill:var(--muted)">10</text><line x1="58" x2="58" y1="252" y2="256" style="stroke:var(--muted)"/><text x="58" y="269" text-anchor="middle" style="fill:var(--muted)">0</text><line x1="180" x2="180" y1="252" y2="256" style="stroke:var(--muted)"/><text x="180" y="269" text-anchor="middle" style="fill:var(--muted)">5</text><line x1="302" x2="302" y1="252" y2="256" style="stroke:var(--muted)"/><text x="302" y="269" text-anchor="middle" style="fill:var(--muted)">10</text><line x1="424" x2="424" y1="252" y2="256" style="stroke:var(--muted)"/><text x="424" y="269" text-anchor="middle" style="fill:var(--muted)">15</text><line x1="546" x2="546" y1="252" y2="256" style="stroke:var(--muted)"/><text x="546" y="269" text-anchor="middle" style="fill:var(--muted)">20</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--muted)"/><text x="302" y="290" text-anchor="middle" style="fill:var(--ink)">Current (amps)</text><text transform="translate(14 151) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Power (kW)</text><path d="M58 252L82.4 242.7L106.8 233.3L131.2 224L155.6 214.7L180 205.4L204.4 196L228.8 186.7L253.2 177.4L277.6 168L302 158.7L326.4 149.4L350.8 140L375.2 130.7L399.6 121.4L424 112L448.4 102.7L472.8 93.4L497.2 84.1L521.6 74.7L546 65.4" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 252L82.4 248.5L106.8 245L131.2 241.5L155.6 238.1L180 234.6L204.4 231.1L228.8 227.6L253.2 224.1L277.6 220.6L302 217.2L326.4 213.7L350.8 210.2L375.2 206.7L399.6 203.2L424 199.7L448.4 196.2L472.8 192.8L497.2 189.3L521.6 185.8L546 182.3" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><path d="M58 252L82.4 251.8L106.8 251.6L131.2 251.4L155.6 251.2L180 251L204.4 250.8L228.8 250.6L253.2 250.4L277.6 250.2L302 250L326.4 249.8L350.8 249.6L375.2 249.4L399.6 249.2L424 249L448.4 248.8L472.8 248.6L497.2 248.4L521.6 248.2L546 248" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">3-phase 400 V, PF 0.8</text><line x1="235.2" x2="247.2" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="251.2" y="40" style="fill:var(--muted)">1-phase 230 V, PF 0.9</text><line x1="412.4" x2="424.4" y1="36" y2="36" style="stroke:var(--ink);stroke-width:2"/><text x="428.4" y="40" style="fill:var(--muted)">DC 12 V</text><text class="fibub-mark" x="546" y="290" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Power from 0 to 20 A, from solve() in the amps to watts converter. Voltage is what separates the lines: the same 20 A is 0.24 kW on a 12 V battery, 4.14 kW at a 230 V socket and 11.09 kW on three-phase 400 V.</figcaption></figure>
<!-- /fig:power -->

## Where it is used

- **Choosing cable and breakers** from the current of a load.
- **Sizing a generator or UPS**, which are rated in kVA as well as kW.
- **Solar and battery systems**, where DC amps at 12, 24 or 48 V become inverter watts.
- **Reading appliance labels** that give only amps.

## Common mistakes

- **Using 230 V for a 12 V system.** Always match the voltage to the circuit.
- **Ignoring power factor on motors.** Using PF 1 understates the current and over-states the efficiency.
- **Mixing line and phase voltage.** The three-phase formula uses line-to-line volts; if you have phase voltage (about 230 V), the line value is 400 V.
- **Treating kVA as kW.** They are equal only at PF 1.
- **Forgetting efficiency.** Output watts of a motor are less than the input watts.

## Questions people ask

**Can I convert amps to watts without volts?** No; the same current can mean very different power at different voltages.

**Why is three-phase power not three times the single-phase power?** Because the three lines are 120 degrees apart, the combined effect is √3 times a line-to-line pair, not 3.

**Does a bigger PF mean a bigger bill?** No: a higher PF means less current for the same watts.
