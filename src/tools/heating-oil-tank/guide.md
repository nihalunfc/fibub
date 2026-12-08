---
name: Heating oil tank
num: 4291
shelf: everyday
code: T1991
section: heating-cooling
title: "Heating oil tank calculator: how much oil is left and how many days?"
seoTitle: "Heating oil tank calculator: gallons left and days to empty"
seoDescription: "Find how much heating oil is left from your gauge or dipstick for 275 and 330 gallon tanks, round tanks too, and how many days it will last. Free, no sign-up."
summary: "Turn a float gauge reading or a dipstick depth into gallons and litres left for 275 and 330 gallon oval tanks and round tanks, then see how many days it lasts and when to order."
status: live
ads: false
order: 4291
icon: sliders
works: offline
updated: 2026-12-08
related: [heating-btu-calculator, heat-pump-cost, propane-tank-calculator, firewood-calculator, electricity-cost]
sources:
  - "Tank volume at each depth is fibub's own geometry: an oval tank is treated as a stadium shape (two half circles joined by straight sides) 44 in high and 27 in wide with a length of 60 in (275 gal) or 75 in (330 gal), a horizontal round tank by the circle-segment formula, and a vertical round tank as a straight cylinder. Volumes are scaled to the stated 275 or 330 gallons. Common tank sizes from tank makers' catalogues; not re-opened on 2026-12-08, check the official source and the label on your tank."
  - "1 US gallon = 231 cubic inches = 3.785 litres. Days left is gallons left divided by your own daily use."
flow:
  - { icon: ruler, label: "Tank" }
  - { icon: sliders, label: "Reading" }
  - { icon: calculator, label: "Gallons" }
  - { icon: calendar, label: "Days" }
---

## What it does

Float gauges on oil tanks read in rough fractions, and a quarter on the dial is not a quarter of the oil. This tool takes your gauge reading or a dipstick depth, works out the shape of the tank, and shows the oil left in gallons and litres, the percent full, how many days it lasts at your daily use, and the day to call for a delivery.

It covers the common 275 and 330 gallon oval tanks and round tanks lying down or standing up. Nothing you type leaves your browser. To estimate how much oil a winter takes, see the [[heating-btu-calculator]]; to compare other ways to heat, try [[heat-pump-cost]] and [[propane-tank-calculator]].

## How to use it

1. Pick your tank type. For round tanks, type the diameter and the length (lying down) or height (standing).
2. Choose float gauge or dipstick. With the gauge, pick the fraction it shows. With a dipstick, type the depth of oil in inches or centimetres, measured from the inside bottom.
3. Type how much oil you burn a day, and the level at which you want to order.
4. Read the gallons left, the days, and the date to call. Add a price to see what a top-up costs.

## What each setting does

- **Tank type**: sets the shape. An oval tank is narrow at the top and bottom, so equal steps in depth are not equal steps in oil.
- **Oil used per day**: your winter average; a cold snap can double it.
- **Order when it falls to**: the reserve you want in the tank when the truck arrives. A common choice is a quarter tank.
- **Measure in**: switches between inches with US gallons and centimetres with litres.

## Worked example

A 275 gallon oval tank with the gauge at 1/2 holds about 138 gallons (half the depth is half the oil in a symmetrical oval). At 3 gallons a day that lasts about 46 days, and with an order line of 50 gallons you would call in about 29 days. The same tank with the gauge at 1/4 holds only about 58 gallons (21%), not 69. A 330 gallon tank at 1/4 holds about 70 gallons.

## FAQs

**Can I trust the float gauge?** Only roughly. Floats stick and arms bend; a dipstick or your supplier's reading is better.

**Why not wait until the gauge says empty?** The last inch can pull sludge and air into the burner and stop the heat.

**Does the tank really hold 275 gallons?** Usually a little less is safe to fill; ask your supplier. The tool scales to the stated size.

**Is this for the oil in a basement tank only?** It works for any tank of these shapes, inside or outside.
