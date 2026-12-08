---
name: Pool heater size
num: 4282
shelf: everyday
code: T1982
section: garden-pool
title: "Pool heater size: how many BTU does my pool need?"
summary: "Size a gas heater or heat pump from your pool area and the temperature rise you want. See the heat-up time, the cost of one warm-up and what a cover saves."
status: live
ads: false
order: 4282
icon: sliders
works: offline
updated: 2026-12-08
related: [pool-calculator, water-heater-size-calculator, heating-btu-calculator, electricity-cost]
sources:
  - "Sizing rule and cover saving: US Department of Energy, Energy Saver, Heat Pump Swimming Pool Heaters and Swimming Pool Covers (energy.gov/energysaver, opened and checked 2026-12-08): output Btu/h = area (sq ft) x temperature rise (F) x 12, where the rise is the wanted water temperature minus the average air temperature of the coldest month you swim; multiply by 1.5 or 2 for a faster rise; a cover saves 50% to 70% of heating cost; heat pump COP typically 3 to 7; common heat pump sizes 75,000 / 100,000 / 125,000 Btu. Check the official source."
  - "Gas efficiency 82%, the heat-up loss allowance of 20%, the 50,000 Btu/h small heat pump and the gas input sizes (150,000 to 400,000 Btu/h) are common values chosen by fibub, editable on the page. Energy: 8.34 lb per US gallon, 1 Btu per lb per F, 1 therm = 100,000 Btu, 1 kWh = 3,412.14 Btu. A pool professional should do the final sizing."
flow:
  - { icon: ruler, label: "Pool" }
  - { icon: calculator, label: "Btu/h" }
  - { icon: coin, label: "Cost" }
---

## What it does

Pool heater size uses the US Department of Energy rule of thumb: heater output in Btu per hour equals the pool's surface area in square feet, times the temperature rise you want, times 12. The rise is your wanted water temperature minus the average air temperature in the coldest month you plan to swim. The page then shows what that means for a gas heater (which is rated by input, so it divides by efficiency) and for a heat pump (rated by output).

It also estimates how long a warm-up takes from today's water temperature, the cost of one warm-up if you add your prices, and what a pool cover could save. Work out the pool's water first with the [[pool-calculator]], compare the household hot water with [[water-heater-size-calculator]], and price the power with [[electricity-cost]].

## How to use it

1. Choose a shape and type its length, width (or diameter) and average depth.
2. Set the water temperature you want and the average air temperature of the coldest month you will swim.
3. Add today's water temperature for the heat-up time and pick how fast it should warm.
4. Open "Efficiency, running cost and cover" for efficiency, prices and your current monthly heating bill.

## What each setting does

- **Temperature rise**: wanted water temperature minus coldest-month air temperature. A bigger rise needs a bigger heater.
- **Warm speed**: the rule assumes about 1 F an hour; faster options multiply the size by 1.5 or 2.
- **Gas efficiency**: a heater with 82% efficiency needs more input than the heat it delivers.
- **Heat pump COP**: heat delivered per unit of electricity. Between 3 and 7 is typical in mild weather.
- **Heat lost while heating**: a share of the heat that escapes while the pool warms, so the warm-up takes longer than the plain sum.

## Worked example

A 32 by 16 ft rectangular pool is 512 sq ft and holds about 19,150 gallons at a 5 ft average depth. You want 80 F and the coldest swim month averages 60 F, a 20 F rise: 512 x 20 x 12 = 122,880 Btu/h. A gas heater at 82% needs 149,854 Btu/h input, so the next common size is 150,000; the heat pump match is 125,000 Btu/h output. Warming from 65 to 80 F takes 2.4 million Btu: about 24 hours with either unit once 20% heat loss is allowed. At 1.50 a therm that is about 43.82 with gas, or about 21.06 with a COP 5 heat pump at 0.15 a kWh.

## FAQs

**Why is the size based on area, not volume?** Most heat leaves through the surface, mainly by evaporation, so area drives how much heat you must add to hold the temperature. Volume affects only how long the first warm-up takes.

**Gas or heat pump?** A heat pump costs more to buy and less to run and needs warm air; gas heats fast in any weather. Check the official source and get quotes.

**How much does a cover help?** The US DOE says 50% to 70% of heating cost when it is on whenever nobody swims.

**Should I buy exactly this size?** Treat it as a starting point for a pool professional, who also considers wind and shade.
