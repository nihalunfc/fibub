---
name: Fuel cost
num: 1718
shelf: vehicles
code: T752
section: fuel-use
title: "Fuel cost calculator: trip cost from distance, mpg or L/100 km and fuel price"
summary: "Work out what a drive will cost in fuel, split it between passengers, and convert fuel economy between L/100 km, km/L, US mpg and UK mpg."
status: live
ads: false
order: 1718
icon: calculator
works: offline
updated: 2026-11-16
related: [pump-prices, percentage-calculator, budget-calculator, firewood-calculator, heat-pump-cost, fuel-economy-converter, towing-capacity-calculator, ebike-range-calculator, carpool-cost-split]
sources:
  - "Conversions: 1 mile = 1.609344 km, 1 US gallon = 3.785411784 L, 1 UK (imperial) gallon = 4.54609 L (international standard definitions)."
flow:
  - { icon: ruler, label: "Distance" }
  - { icon: sliders, label: "Economy" }
  - { icon: coin, label: "Price" }
  - { icon: wallet, label: "Cost" }
---

## What it does

Enter how far you are going, how much fuel your vehicle uses and what fuel costs, and the page tells you the fuel for the trip and the money it will cost. It understands the four ways the world measures fuel economy and both gallons, so you can use the figures exactly as they appear on your dashboard, in your manual or at the pump. It works for a car, a motorbike or a truck.

To see what each station near you charges right now in the UK or Quebec, use [[pump-prices]].

A second box converts between the four economy units, handy when comparing a UK car with a US one. If the trip shares the cost, the [[percentage-calculator]] helps with rounding up a fair extra for the driver, and the [[budget-calculator|budget planner]] with the month's travel.

## How to use it

1. Type the **distance** and choose km or miles.
2. Type the **fuel economy** and pick its unit.
3. Type the **fuel price** and say whether it is per litre, per US gallon or per UK gallon.
4. Tick **round trip** to double the distance, and enter how many people share the cost.

## What the units mean

- **L/100 km**: litres used per 100 km. Lower is better.
- **km/L**: kilometres per litre. Higher is better.
- **mpg (US) and mpg (UK)**: miles per gallon. A UK gallon is bigger, so the same car shows a bigger UK number.

## More options

The distance box has quick presets (10, 25, 50, 100, 250 and 500) so the common trips take one tap. Under the answer you also get the cost per km, per mile and per 100 km, and the fuel in US and UK gallons, so you can compare with a quote in any unit. Open "More options" to turn a trip into a weekly, monthly and yearly cost (type the trips a week), to compare a second vehicle on the same trip (its economy, and its own fuel price if it uses a different fuel), and to work out your real economy from a fill-up: fill the tank, reset the trip meter, drive, fill again, then type the distance and the fuel added. One tap on "Use this economy above" puts the answer into the trip. Blank, zero or negative boxes give a plain message, never a broken number.

## Worked example

A 100 km trip in a car that uses 8 L/100 km needs 8 litres. At 1.50 a litre the fuel costs 12.00. As a round trip it is 24.00, or 12.00 each for two people. In the converter, 8 L/100 km is 29.4 mpg (US), 35.3 mpg (UK) or 12.5 km/L.

## FAQs

**Why does my mpg look different from my friend's?** US and UK gallons are different sizes. Check which one the figure uses.

**How accurate is it?** It is an estimate. Speed, load, hills, weather and traffic all change real fuel use, so add a little margin.

**Does it include tolls or wear?** No, only fuel.
