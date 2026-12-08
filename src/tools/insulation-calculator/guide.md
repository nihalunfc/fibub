---
name: Insulation calculator
num: 3232
shelf: everyday
code: T1213
section: heating-cooling
title: "Insulation calculator: R-value of a wall or attic, heat loss and savings from adding insulation"
summary: "Build a wall or attic from its layers to get the total R-value (RSI) and U-value, compare it with the usual target for your climate zone, and see the heat loss and yearly savings from adding more insulation."
seoTitle: "Insulation calculator: R-value, U-value and savings"
status: live
ads: false
order: 3232
icon: sliders
works: offline
updated: 2026-12-05
related: [heating-btu-calculator, ac-size-calculator, hvac-room-load, energy-savings, drywall-calculator, heat-pump-cost, siding-calculator, stud-calculator]
sources:
  - "Series R-values add: R total = sum of each layer's R, where a layer's R = R per inch x thickness in inches (RSI = R / 5.678263; U = 1 / R). Heat loss in watts = U x area x temperature difference; yearly heat = U x area x degree days x 24 / 1000 kWh. Standard building physics, as in the ASHRAE Handbook of Fundamentals."
  - "R per inch of common materials (fibreglass batt about 3.2, blown fibreglass 2.5, cellulose loose-fill 3.7, mineral wool 3.3, EPS 4.0, XPS 5.0, polyiso 6.0, closed-cell spray foam 6.0, open-cell spray foam 3.7, softwood and plywood 1.25, gypsum board 0.9) are rounded mid-range values from the US Department of Energy, Energy Saver, Types of Insulation and Insulation Materials (energy.gov, checked 2026-12-05) and Natural Resources Canada, Keeping the Heat In (natural-resources.canada.ca, checked 2026-12-05). Products vary and so do the figures on the label: use the label when you have it. Inside and outside air films (0.68 and 0.17) are the ASHRAE still-air and 15 mph wind values for walls."
  - "Recommended R by climate zone is a rounded summary of the DOE Energy Saver insulation recommendations by IECC climate zone and the 2021 International Energy Conservation Code prescriptive table. Your local building code and Canada's provincial codes decide the real minimum, and NRCan's guidance for Canadian attics is about R-50 and above, so check the official source. Estimates, not engineering advice."
flow:
  - { icon: ruler, label: "Layers" }
  - { icon: calculator, label: "R-value" }
  - { icon: chart, label: "Heat loss" }
  - { icon: coin, label: "Savings" }
---

## What it does

R-value tells you how well a wall, roof or floor resists heat flow: the higher the number, the less heat leaks. A wall is made of layers (plasterboard, insulation, sheathing, siding, and thin films of still air on each face), and their R-values simply add up. This calculator lets you list the layers and their thickness, gives the total R-value, the RSI (metric R) and the U-value, and compares the answer with the usual target for your climate zone.

Then it estimates how much heat the area loses in a year and how much money you would save by adding another layer of insulation, using your heating degree days, the efficiency of your heating and your fuel price. Nothing leaves your browser. For sizing the furnace use [[heating-btu-calculator]], for the cooling side [[ac-size-calculator]], and for the cost of running things [[energy-savings]].

## How to use it

1. Choose metric or imperial, then load a wall or attic example or build your own layer by layer.
2. Type each layer's thickness. Air films and air spaces have a fixed R.
3. Pick your climate zone to see the usual target, then fill in the area, degree days, heating efficiency and price per kWh.
4. Choose the insulation you would add and its thickness, and read the new R-value, heat loss and yearly saving.

## What each setting does

- **Material**: sets R per inch. Pick the closest, and use the figure on the product label if you have it.
- **Added insulation**: an extra layer on top of the assembly, such as 50 mm of XPS board.
- **Degree days**: how cold your winters are; ask your weather service or look up "heating degree days" for your town.
- **Efficiency**: how much of the fuel's energy becomes heat (90% for a modern furnace, 100% for resistance heat, over 250% for a heat pump).

## Worked example

A 50 m2 wall: still-air film 0.68, 13 mm plasterboard 0.46, 89 mm fibreglass batt 11.21, 12 mm plywood 0.59 and outside film 0.17 give R 13.11 (RSI 2.31, U 0.433 W/m2K). Adding 50 mm of XPS adds R 9.84, making R 22.96 (U 0.247). With 3,000 degree days, 90% efficiency and 0.12 per kWh, the wall loses 1,559 kWh a year before and 890 after, a saving of 668 kWh of heat, about 89 a year.

## FAQs

**Do studs matter?** Yes. Wood framing carries more heat than the insulation between it, so a real wall is a bit below this layered total. It is an upper estimate.

**Why is the table of R per inch only a range?** Brands differ; use the label when you can.

**Is more always better?** Returns shrink as R rises; the code targets are a sensible level.
