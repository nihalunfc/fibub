---
name: Water heater size calculator
num: 3235
shelf: everyday
code: T1216
section: heating-cooling
title: "Water heater size calculator: what size water heater do I need?"
summary: "Find the first hour rating a storage water heater needs from your busiest hour of hot water use, or the flow rate and temperature rise a tankless heater needs, using the US Department of Energy method."
status: live
ads: false
order: 3235
icon: sliders
works: offline
updated: 2026-12-05
related: [heating-btu-calculator, electricity-cost, insulation-calculator, pool-heater-size, water-usage-calculator, shower-cost-calculator]
sources:
  - "US Department of Energy, Energy Saver, Sizing a New Water Heater (energy.gov/energysaver/sizing-new-water-heater, checked 2026-12-05): choose a first hour rating at least equal to the busiest hour; average gallons per use (shower 20, shave 2, hand dishwashing 3, automatic dishwasher 7, clothes washer 25 top-loader or 15 H-axis); for tankless, add the flow of the fixtures run together, assume 50 F (10 C) incoming water and 120 F (49 C) output (a 70 F rise); a 70 F rise is usually possible at about 5 gpm for gas and 2 gpm for electric units. Check the official source."
  - "Heat needed (BTU/h) = gallons per minute x 60 x 8.34 lb per gallon x temperature rise in F (1 BTU warms 1 lb of water by 1 F); 3,412 BTU/h = 1 kW. This is physics, not a DOE figure. The 92% gas efficiency is an editable example."
  - "Incoming water temperature varies by place and season: DOE gives 50 F as the default, and it does not publish a groundwater table, so measure your own cold tap."
flow:
  - { icon: sliders, label: "Heater type" }
  - { icon: calculator, label: "Hot use" }
  - { icon: check, label: "Size" }
---

## What it does

This calculator sizes a water heater the way the US Department of Energy's Energy Saver page describes. For a storage tank it adds up the hot water your household uses in its busiest hour and gives the first hour rating to look for on the label. For a tankless (on-demand) heater it adds the flow of the taps you run together, works out the temperature rise from your cold water to the hot water you want, and gives the heat output needed in BTU/h and kW.

The result is a shopping target, not a final choice: a plumber or electrician must check gas, venting, power supply and local codes. To size the heating of a whole home use [[heating-btu-calculator]]; to see what heating water costs try [[electricity-cost]]; and [[insulation-calculator]] helps cut heat losses.

## How to use it

1. Choose Storage tank or Tankless, and US or metric units.
2. Tank: enter how many showers, shaves, dishes and laundry loads happen in your busiest hour. Read the first hour rating needed.
3. Tankless: enter the showers and taps that run at once, their flow, the cold water temperature and the hot water you want. Read the flow, the temperature rise and the kW or BTU/h.
4. "Copy result" saves the summary.

## What each setting does

- **Uses in the busiest hour**: each use has an average number of gallons from DOE (a shower is 20).
- **First hour rating**: the gallons a tank heater can deliver in an hour starting full. It is on the EnergyGuide label, and is not the tank size.
- **Flow per tap**: gallons (or litres) per minute. Catch the water in a bucket for one minute to measure it.
- **Cold water coming in**: colder water means a larger rise. DOE assumes 50 F (10 C).
- **Hot water wanted**: 120 F (49 C) is the usual setting; above 140 F (60 C) the page warns of scalding.
- **Efficiency**: turns the heat needed into gas input.

## Worked example

A DOE-style example: three showers (60 gallons), one shave (2) and one hand dishwashing (3) in the peak hour is 65 gallons (246 litres), so look for a first hour rating of 65 gallons or more (DOE's page uses this same mix of uses). For tankless, a 0.75 gal/min tap plus a 2.5 gal/min shower is 3.25 gal/min. At 50 F in and 120 F out the rise is 70 F: 3.25 x 60 x 8.34 x 70 = 113,841 BTU/h, or 33.4 kW of electric power, or 123,740 BTU/h of gas input at 92%.

## FAQs

**Is the first hour rating the tank size?** No. It counts the hot water in the tank plus what it heats during the hour, so it is usually bigger than the tank.

**Why does an electric tankless heater need so much power?** Heating water fast takes energy: 33 kW is more than most homes' wiring can supply, which is why DOE notes electric units usually manage about 2 gal/min at a 70 F rise.

**Does colder ground water matter?** Yes. At 30 F in, the rise is 90 F and the heat needed goes up by almost 30%.
