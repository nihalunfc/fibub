---
name: Heat pump cost
num: 4033
shelf: everyday
code: T1733
section: heating-cooling
title: "Heat pump running cost: heat pump vs gas, oil and electric heating"
summary: "Compare a year of heating a home with a heat pump, a gas furnace, an oil boiler and electric baseboards, from its heat load, your climate and your local prices."
status: live
ads: false
order: 4033
icon: coin
works: offline
updated: 2026-12-08
related: [heating-btu-calculator, electricity-cost, insulation-calculator, fuel-cost, pellet-stove-calculator, space-heater-cost]
sources:
  - "Yearly heat = heat loss per degree (design load / (indoor - design outdoor temperature)) x 24 h x heating degree days. A standard engineering estimate that ignores solar and internal gains; your degree days come from a weather service (for example NOAA or Environment Canada)."
  - "Energy contents (US Energy Information Administration energy units): 1 therm = 100,000 BTU, heating oil 138,500 BTU per US gallon (36,588 per litre), natural gas about 1,036 BTU per cubic foot (36,589 per cubic metre), 1 kWh = 3,412 BTU, 1 GJ = 947,817 BTU. The pages were not re-opened on 2026-12-08; check the official source."
  - "Heat pump COP = HSPF / 3.412. A seasonal COP of 2.5 (HSPF2 about 8.5) is a placeholder for a modern air-source unit; cold-climate models differ, so use the maker's data for your climate. Default prices are rounded placeholders near recent US residential averages (EIA); type your own from your bills."
flow:
  - { icon: ruler, label: "Heat need" }
  - { icon: coin, label: "Prices" }
  - { icon: calculator, label: "Compare" }
  - { icon: check, label: "Payback" }
---

## What it does

A heat pump moves heat instead of making it, so each unit of electricity gives 2 to 4 units of heat. Whether that is cheaper than gas or oil depends on the three prices and on how cold your winter is. This tool takes your home's heat loss, the heating degree days of your climate and local prices, and shows the yearly cost for a heat pump, a gas furnace, an oil boiler and electric baseboards side by side.

If you do not know your heat loss, get it from [[heating-btu-calculator]]. To see what other appliances add, use [[electricity-cost]]; to cut the heat needed first, see [[insulation-calculator]]; and [[fuel-cost]] compares fuel for vehicles in the same way.

## How to use it

1. Type the home's heat loss on the coldest design day, the design outdoor and indoor temperatures and your yearly heating degree days.
2. Type your electricity price per kWh and the heat pump's seasonal COP, or switch to HSPF2.
3. Type the gas price and unit, the furnace AFUE, the oil price and unit and the boiler AFUE.
4. Read the cost table, the cheapest option and the comparison. Optionally type the extra install cost for a payback time.

## What each setting does

- **Degree days**: how many degrees below 65 °F each day was, added up over the year. More degree days means more heat.
- **COP**: units of heat per unit of electricity over a winter. HSPF2 is the US label; COP is HSPF2 divided by 3.412.
- **AFUE**: the share of a furnace's fuel turned into heat.
- **Units**: gas by therm, cubic metre, gigajoule or kWh; oil by gallon or litre.

## Worked example

A home with a 50,000 BTU/h heat loss at 10 °F outside and 70 °F inside, in a climate with 6,000 degree days, needs 50,000 / 60 x 24 x 6,000 = 120 million BTU a year (35,168 kWh). At COP 2.5 and 0.17 per kWh a heat pump uses 14,067 kWh and costs 2,391. A 95% gas furnace at 1.50 per therm uses 1,263 therms and costs 1,895. An 85% oil boiler at 4.00 per gallon costs 4,077, and electric baseboards at COP 1 cost 5,979. Here gas is cheapest; at 0.10 per kWh the heat pump would win.

## FAQs

**Why is gas cheaper in the example?** Gas is cheap per BTU where it is sold; a heat pump wins where electricity is cheap or gas is dear.

**Does a heat pump work in the cold?** Yes, but its COP falls as it gets colder; use the maker's cold-climate figures.

**Are rebates included?** No. Type the extra install cost net of rebates in the payback box.
