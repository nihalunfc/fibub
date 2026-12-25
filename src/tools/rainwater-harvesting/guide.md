---
name: Rainwater harvesting
num: 3534
shelf: everyday
code: T1434
section: garden-pool
title: "Rainwater harvesting calculator: roof yield and tank size"
summary: "Work out how much water your roof can collect each month from roof area, rainfall, roof type and first flush loss, and how big a tank you need for your daily use. Litres or gallons."
status: live
ads: false
order: 3534
icon: sliders
works: offline
updated: 2026-12-07
related: [runoff-calculator, garden-planner, rain-gauge-average, water-usage-calculator, gutter-size-calculator]
sources:
  - "Yield = roof area x rainfall x runoff coefficient, less first flush. Runoff coefficients: typical values in the Texas Water Development Board, Texas Manual on Rainwater Harvesting (3rd ed., 2005), and Indian CGWB and BIS rainwater harvesting guidance, checked 2026-12-07. Check the official source for your region."
  - "1 mm of rain on 1 square metre = 1 litre; 1 US gallon = 3.785 litres."
flow:
  - { icon: ruler, label: "Roof" }
  - { icon: chart, label: "Monthly" }
  - { icon: check, label: "Tank size" }
---

## What it does

A roof is a rain catcher. The water you can collect from it depends on how big it is, how much rain falls, how much of that rain runs off into the gutter, and how much you throw away at the start of each shower. This rainwater harvesting calculator does that sum for each month of the year, compares it with the water you plan to use, and suggests a tank size.

It works in litres or US gallons, and in square metres and millimetres or square feet and inches. Nothing you type leaves your browser. For the next step, [[runoff-calculator]] covers larger catchments, [[garden-planner]] helps decide what the water is for, and [[rain-gauge-average]] helps you work out your own rainfall figures.

## How to use it

1. Type your roof area (the flat footprint) and choose the roof type. The runoff coefficient fills in and can be changed.
2. Set the first flush per rain. 1 mm (1 litre per square metre) is a common starting point, and many systems use 0.5 to 2 mm.
3. Enter the rain and the number of rain events for each month, using figures from your weather service.
4. Type your daily water use. Read the monthly table, the yearly yield and the suggested tank size. Type your own tank size to see how much of your use it would meet.

## What each setting does

- **Roof area**: plan area in square metres or square feet. A sloping roof catches rain over its footprint, not its surface.
- **Runoff coefficient**: the share of rain that reaches the tank. Metal is about 0.95, tile about 0.75 and a green roof about 0.3.
- **First flush**: rain diverted away at the start of each shower to wash the roof. More events means more water lost.
- **Rain events**: the number of separate rainy days. Each one loses the first flush.
- **Suggested tank**: the volume needed to carry you through the longest run of months where use is more than collection.

## Worked example

A 100 square metre metal roof (coefficient 0.95) in a month with 100 mm of rain and 10 rainy days. Rain on the roof is 100 x 100 x 0.95 = 9,500 litres. The first flush of 1 mm on each of 10 days loses 10 x 100 x 0.95 = 950 litres, leaving 8,550 litres collected. If you use 300 litres a day (9,300 litres in a 31-day month), that month is about even, and the dry months decide how big the tank must be.

## FAQs

**Is collected rainwater safe to drink?** Not without filtering and disinfecting it. It is fine for gardens, washing and flushing. Check your local health guidance for drinking water.

**Why is my tank estimate bigger than my yearly yield?** It should not be. If use is more than the yield, the tank cannot fill and no tank size can cover all of it.

**Does it handle several roofs?** Add the plan areas together if they are the same material. Otherwise run it once for each roof.

**Why monthly and not daily?** Monthly figures are easy to find. A long dry spell inside a wet month can empty a tank sooner than this shows, so leave some margin.

**Are the example rainfall numbers real?** No. They are only a shape to show how it works. Replace them with your own.
