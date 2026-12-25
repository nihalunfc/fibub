---
name: Heating BTU
num: 3137
shelf: everyday
code: T1118
section: heating-cooling
title: "Heating BTU calculator: what size furnace or heat pump do I need?"
summary: "Estimate the heating a home or room needs in BTU/h and kW from its area, ceiling height, insulation and climate zone or coldest winter temperature, then see the furnace and heat pump size to ask for."
status: live
ads: false
order: 3137
icon: sliders
works: offline
updated: 2026-12-05
related: [ac-size-calculator, hvac-room-load, electricity-cost, insulation-calculator, water-heater-size-calculator, firewood-calculator, heat-pump-cost, ceiling-fan-size, propane-tank-calculator, radiator-size-calculator, humidifier-size, heating-oil-tank, pellet-stove-calculator, space-heater-cost, thermostat-setback-savings]
sources:
  - "BTU per square foot by climate zone (30 for zone 1 up to 55 for zone 6) are rounded mid-points of the ranges published in common US and Canadian heating-sizing guides; there is no single official table, so treat them as a starting point. Check the official source: US Department of Energy, Furnaces and Boilers (energy.gov, checked 2026-12-05), which says to have a contractor do a proper load calculation (ACCA Manual J) rather than size by rule of thumb."
  - "The design-temperature method (volume x temperature difference x 0.05, 0.07 or 0.10 BTU/h per cubic foot per degree F for good, average and poor insulation) is fibub's own simplified heat-loss rule, chosen to land in the same range as the zone bands. Insulation factors 0.85 and 1.25 and the height scaling above 8 ft are also fibub's."
  - "Unit sizes: furnaces are sold by input BTU/h (40,000 to 140,000 in steps), efficiency is the AFUE on the label, 1 ton of heat pump capacity = 12,000 BTU/h, and 1 W = 3.41214 BTU/h."
flow:
  - { icon: ruler, label: "Home" }
  - { icon: sliders, label: "Climate" }
  - { icon: calculator, label: "BTU/h" }
  - { icon: check, label: "Equipment" }
---

## What it does

This heating BTU calculator estimates the heat your home or a single room loses on a cold day, which is the heat your furnace or heat pump must put back. It shows the answer in BTU per hour, kilowatts and tons, then turns it into the furnace input size for your furnace's efficiency and the nearest heat pump size.

You can pick a climate zone, or type your own coldest normal winter night and the indoor temperature you want. It is a quick estimate for planning and for checking a quote, not a full heat-loss calculation. Nothing you type leaves your browser. For cooling the same space use [[ac-size-calculator]]; for a detailed room-by-room load from walls and windows, try [[hvac-room-load]], and to see what the heat costs to run, [[electricity-cost]].

## How to use it

1. Pick feet or metres, type the ceiling height and choose the insulation level.
2. Choose how cold your winter is: a climate zone from 1 (mild) to 6 (coldest), or switch to "Type my design temperature" and enter the coldest normal night and the indoor temperature.
3. Type the floor area. Use one row called Whole home, or press Add a room to list each room and see its share.
4. Read the BTU/h, kW and tons. Then type your furnace's AFUE to see the input BTU/h to ask for.

## What each setting does

- **Climate zone**: sets the BTU per square foot, from 30 (zone 1) to 55 (zone 6), in steps of 5.
- **Design temperature**: the coldest night you expect most winters. The bigger the gap from your indoor temperature, the more heat is needed.
- **Insulation**: good takes 15% off the zone figure, poor adds 25%. In temperature mode it changes the heat-loss factor.
- **Ceiling height**: above 8 ft (2.44 m) the figure is scaled by height divided by 8 ft.
- **AFUE**: the share of the fuel the furnace turns into heat. A 95% furnace needs less input than an 80% one for the same heat.

## Worked example

A 1,500 sq ft home with 8 ft ceilings, average insulation, in zone 4 (45 BTU/h per sq ft): 1,500 x 45 = 67,500 BTU/h, which is 19.78 kW or 5.63 tons. A 95% AFUE furnace needs 67,500 / 0.95 = 71,053 BTU/h of input, so the next common size is 80,000 BTU/h. In design-temperature mode with the same house, 10 °F outside and 70 °F inside: 12,000 ft³ x 60 °F x 0.07 = 50,400 BTU/h.

## FAQs

**Why not just buy the biggest unit?** An oversized furnace heats the house in short bursts, wears out sooner and can be noisier and less comfortable. A contractor's load calculation is the way to size it properly.

**Does a heat pump need the same size?** The size in tons is the same, but a heat pump gives less heat the colder it gets, so check the maker's capacity at your design temperature.

**How do I turn BTU/h into kW?** Divide by 3,412.
