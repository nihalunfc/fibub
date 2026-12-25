---
name: Battery pack calculator
num: 3533
shelf: everyday
code: T1433
section: electrical
title: "Battery pack calculator: series and parallel cells, voltage, Wh and runtime"
summary: "Work out the voltage, capacity, watt-hours, maximum current and runtime of a battery pack built from cells in series and parallel, with Li-ion, LiFePO4, NiMH and lead-acid presets."
status: live
ads: false
order: 3533
icon: sliders
works: offline
updated: 2026-12-07
related: [battery-solar-sizing, home-battery-sizing, solar-panel-calculator, power-bank-calculator, ebike-range-calculator, ups-runtime-calculator]
sources:
  - "Typical cell voltages: manufacturer cell datasheets and charge limits for Li-ion (NMC), LiFePO4, NiMH and lead-acid cells, checked 2026-12-07. Check the official source and your own cell datasheet."
  - "Series and parallel rules: standard circuit theory. Voltage adds in series, capacity adds in parallel."
flow:
  - { icon: sliders, label: "Pick cells" }
  - { icon: calculator, label: "Pack" }
  - { icon: check, label: "Runtime" }
---

## What it does

A battery pack is made of many small cells wired in series (to add voltage) and parallel (to add capacity). This battery pack calculator takes the layout, written S x P, and the cell you plan to use, and gives the pack's nominal, full and empty voltage, its capacity in amp-hours and watt-hours, and the most current it can safely deliver from the cell's C-rating.

It also tells you how long the pack can run a load once you allow for depth of discharge and inverter losses, and it can plan a layout from a wanted voltage and capacity. Nothing you type leaves your browser. To go further with a whole system, try [[battery-solar-sizing]], [[home-battery-sizing]] or [[solar-panel-calculator]].

## How to use it

1. Choose the chemistry. The volts per cell and a usual depth of discharge fill in, and you can edit them.
2. Type the cells in series (S), cells in parallel (P) and the capacity of one cell in amp-hours.
3. Type the cell's maximum discharge as a C-rate from its datasheet to see the maximum current and power.
4. Type your load in watts, how deep you will discharge, and the inverter efficiency to see the runtime.
5. Or type a wanted voltage and capacity in the plan box and press Use this layout above.

## What each setting does

- **Series (S)**: more cells in a chain. Voltage adds up, capacity stays the same.
- **Parallel (P)**: chains side by side. Capacity adds up, voltage stays the same.
- **C-rate**: the highest steady current as a multiple of capacity. 2C on a 10 Ah pack means 20 A.
- **Depth of discharge**: the share of the energy you plan to use. Lead-acid is usually kept near 50%, lithium types 80 to 90%.
- **Inverter efficiency**: an inverter wastes some power as heat, so the battery has to supply more than the load.

## Worked example

Take four LiFePO4 cells in series and two such strings in parallel, 100 Ah per cell: a 4S2P pack of 8 cells. Nominal voltage is 4 x 3.2 = 12.8 V (14.6 V full, 10 V empty), capacity is 2 x 100 = 200 Ah, and energy is 12.8 x 200 = 2560 Wh. At 1C it can give 200 A.

Run a 500 W load through a 90% efficient inverter with 80% depth of discharge. Usable energy is 2560 x 0.8 = 2048 Wh, and runtime is 2048 x 0.9 / 500 = 3.69 hours, or 3 h 41 min.

## FAQs

**What does 13S4P mean?** 13 cells in series and 4 in parallel, so 52 cells. With 3.6 V, 3 Ah cells that is 46.8 V and 12 Ah.

**Should I mix old and new cells?** No. Cells in one pack should match in chemistry, capacity and age.

**Do I need a BMS?** Yes for lithium packs. A battery management system balances cells and protects against over-charge, over-discharge and short circuits. This tool does not design one.

**Why is full voltage higher than nominal?** Nominal is an average over the discharge. A full Li-ion cell sits at 4.2 V and an empty one near 3.0 V.

**Is this safe to build from?** It is only for planning. Building packs involves fire risk. Follow the cell maker's limits and local rules, and get help if unsure.
