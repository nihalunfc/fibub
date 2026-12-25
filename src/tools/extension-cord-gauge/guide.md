---
name: Extension cord gauge
num: 4312
shelf: everyday
code: T2012
section: electrical
title: "Extension cord gauge: what wire size (AWG) do you need?"
summary: "Find the wire gauge (AWG) an extension cord needs for your amps or watts and its length, with voltage drop for 120 V or 230 V and safety notes."
seoTitle: "Extension cord gauge: wire size by amps and length"
seoDescription: "Free extension cord gauge calculator: the AWG wire size for your amps or watts and cord length, with voltage drop for 120 V and 230 V."
status: live
ads: false
order: 4312
icon: sliders
works: offline
updated: 2026-12-08
related: [wire-size-calculator, circuit-load-calculator, electricity-cost, amps-to-watts]
sources:
  - "Wire resistance: standard AWG copper table, ohms per 1,000 ft at about 20 C. Voltage drop = 2 × length × resistance × amps. Cord ratings per gauge (18 AWG 7 A, 16 AWG 10 A, 14 AWG 15 A, 12 AWG 20 A, 10 AWG 25 A, 8 AWG 35 A) follow the NEC flexible-cord table from memory and were not re-opened: always use the rating printed on the cord. Length and gauge chart compared with the University of Texas EHS Extension Cords page, checked 2026-12-08. Check the official source and your local electrical code."
flow:
  - { icon: sliders, label: "Load" }
  - { icon: ruler, label: "Length" }
  - { icon: curve, label: "Drop" }
  - { icon: check, label: "Gauge" }
---

## What it does

This extension cord gauge tool tells you how thick a cord has to be. Enter the load in amps (or watts), the supply voltage and the cord length. It shows, for each common wire size from 18 AWG to 8 AWG, the cord's rating, the voltage drop and whether it fits, and picks the thinnest cord that passes both tests.

A thinner wire has more resistance. Over a long run that wastes power as heat in the cord and starves the tool at the far end. A smaller AWG number means thicker wire. For house wiring and fixed circuits use [[wire-size-calculator]], and add up what else shares the circuit with [[circuit-load-calculator]]. To convert a rating given in amps, see [[amps-to-watts]].

## How to use it

1. Choose amps or watts and type the load from the tool's label.
2. Choose 120 V or 230 V.
3. Type the cord length in feet or metres.
4. Keep the 5% voltage drop limit or change it (3% is stricter).
5. Tick the box if the load runs 3 hours or more, which derates the cord to 80%.
6. Read the gauge in the answer and the table.

## What each setting does

- **Voltage drop limit**: the share of the supply voltage you are willing to lose in the cord.
- **Continuous**: long runs heat the cord more, so only 80% of its rating is used.
- **Cord rating**: the most amps that gauge should carry, whatever the length.

## Worked example

A 10 A tool on a 50 ft, 120 V cord: 16 AWG has 4.016 ohms per 1,000 ft, so the drop is 2 × 50 × 4.016 ÷ 1,000 × 10 = 4.0 V, 3.3%, and it is rated 10 A, so 16 AWG passes. At 100 ft the drop doubles to 6.7%, so you need 14 AWG (4.2%). A 1,800 W heater is 15 A at 120 V: 14 AWG at 25 ft passes with 1.6% drop.

## FAQs

**Why does the chart on another site say 16 AWG is fine for 100 ft at 10 A?** Many charts tolerate a larger drop (about 7%). Set the limit to 7 to match; 5% is stricter.

**Is a longer cord more dangerous?** A cord that is too thin for the load heats up. Unroll it fully, and never run a heater through a thin cord.

**Can I use an indoor cord outside?** No. Use an outdoor-rated cord outside.

**Is this advice from an electrician?** No. Follow the cord's label and your local electrical code.
