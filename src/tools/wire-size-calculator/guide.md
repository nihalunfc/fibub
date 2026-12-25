---
name: Wire size
num: 3123
shelf: everyday
code: T1104
section: electrical
title: "Wire size calculator: what wire gauge (AWG and mm²) for my current and distance?"
summary: "Find the smallest copper or aluminium wire in AWG and mm² for a given current, voltage and one-way length, by allowed voltage drop, with an ampacity check against NEC 310.16 and IEC 60364-5-52 tables. Single-phase, three-phase and DC."
seoTitle: "Wire size calculator: AWG and mm² by voltage drop"
status: live
ads: false
order: 3123
icon: ruler
works: offline
updated: 2026-12-05
related: [led-resistor-calculator, home-battery-sizing, solar-pv-yield, electricity-cost, circuit-load-calculator, generator-size-calculator, amps-to-watts, extension-cord-gauge]
sources:
  - "Voltage drop: V = k × I × L × ρ ÷ A, k = 2 for DC and single-phase and √3 for three-phase; resistivity of copper 0.017241 and aluminium 0.028264 Ω·mm²/m at 20 °C with temperature coefficients 0.00393 and 0.00403 per °C (IEC 60028 / standard handbook values)."
  - "AWG ampacity: National Electrical Code (NFPA 70) Table 310.16, 60 °C and 75 °C columns, 30 °C ambient, not more than 3 current-carrying conductors; copper 14, 12 and 10 AWG limited to 15, 20 and 30 A by 240.4(D). The 125% rule for continuous loads is from NEC 210.19 and 215.2. Entered by fibub, checked 2026-12-05."
  - "Metric ampacity: IEC 60364-5-52 Table B.52.4, reference method C (clipped direct), PVC insulation, 2 loaded conductors (DC, single-phase) or 3 (three-phase), 30 °C ambient. Entered by fibub from the standard's tables; the standard itself is sold by IEC, so compare with your national code (for example BS 7671 or IS 732). Check the official source and use a licensed electrician."
flow:
  - { icon: pencil, label: "Load" }
  - { icon: ruler, label: "Length" }
  - { icon: calculator, label: "Drop" }
  - { icon: check, label: "Wire size" }
---

## What it does

This wire size calculator picks the smallest standard copper or aluminium wire for a circuit. It works out the cross-section needed to keep the voltage drop within your limit (usually 3%), then rounds up to the next standard size in AWG and in mm², and checks the size can carry the current in the NEC (US) and IEC (metric) ampacity tables. It handles DC, single-phase and three-phase.

It is a planning estimate: check your local electrical code and use a licensed electrician. Bundling, heat, conduit and breaker size can all call for a bigger wire. For the other half of a small circuit, see [[led-resistor-calculator]]; to size what feeds a battery system use [[home-battery-sizing]], and for solar try [[solar-pv-yield]].

## How to use it

1. Choose the circuit type and the conductor material.
2. Type the current, the voltage and the one-way length (the wire goes there and back; the tool counts both).
3. Set the allowed voltage drop. Under More options set the temperature, the US terminal rating and whether the load is continuous.
4. Read the smallest size in mm² and AWG, the current it can carry, and the actual drop.

## What each setting does

- **Circuit**: DC and single-phase double the length (out and back); three-phase uses √3.
- **Copper or aluminium**: aluminium needs about 1.6 times the area for the same drop, and special terminals.
- **Allowed voltage drop**: 3% is common for branch circuits; 2% for sensitive loads; 5% for the total from the supply.
- **Temperature**: wire resistance rises when hot; 75 °C is the safe side.
- **US column**: 60 °C or 75 °C terminals decide which NEC ampacity applies.
- **Continuous load**: US rule of sizing for 125% of the current.

## Worked example

A 20 A, 230 V single-phase copper circuit, 30 m one way, 3% drop. The allowed drop is 6.9 V, and the area needed is 2 × 20 × 30 × 0.02097 ÷ 6.9 = 3.65 mm². The next standard sizes are 4 mm² (carries 36 A in the IEC table) and 10 AWG (35 A at 75 °C). The real drop of a 4 mm² wire is 6.29 V, 2.73%.

## FAQs

**Why is the length "one way"?** The current travels there and back, so the formula doubles it for you.

**Is the biggest requirement used?** Yes: the size shown satisfies both the voltage drop and the current rating.

**Can I use this for house wiring?** As a first estimate. Houses need a qualified electrician and local rules.
