---
name: Grow light calculator
num: 4534
shelf: everyday
code: T2234
section: garden-pool
title: "Grow light calculator: PPFD to DLI and how many hours to run it"
summary: "Turn a grow light reading (PPFD, lux or foot-candles) into a daily light integral, then see how many hours a day your plant needs at that brightness."
status: live
ads: true
order: 4534
icon: sliders
works: offline
updated: 2026-12-08
related: [plant-watering-schedule, hydroponic-nutrient-calculator, electricity-cost, watts-to-lumens]
seoTitle: "Grow light calculator: PPFD to DLI and hours a day"
seoDescription: "Turn PPFD, lux or foot-candles into DLI, find how many hours a day to run a grow light for lettuce, herbs, tomatoes or seedlings, and what it costs."
sources:
  - "DLI = PPFD x hours x 3,600 / 1,000,000, and target DLI ranges for seedlings, microgreens, lettuce, spinach, parsley, basil, geranium, begonia and tomato: Virginia Tech Extension SPES-720 (Table 3), checked 2026-12-08."
  - "Lux to PPFD factors for sunlight (0.0185), HPS (0.0122), metal halide (0.0141) and 3100 K ceramic metal halide (0.0170): Apogee Instruments table, as reprinted in Hydrofarm's PPF conversion tables, checked 2026-12-08. Cool white fluorescent 0.0135 is worked out from the foot-candle factors in the same table (0.146) and in SPES-720 (6.87 fc per umol), checked 2026-12-08."
  - "White LED factor (0.015 umol/m2/s per lux) and houseplant DLI ranges are fibub's estimates, not from an opened source. Both are editable; a PAR meter or the maker's PPFD map is better. Check the official source for your light."
flow:
  - { icon: sliders, label: "Light level" }
  - { icon: clock, label: "Hours on" }
  - { icon: target, label: "Plant target" }
  - { icon: check, label: "Hours needed" }
---

## What it does

Plants care about how much light they get over a whole day, not how bright the lamp is for a moment. That daily total is the DLI (daily light integral), in moles of light per square metre per day. This calculator turns a reading at the leaves (PPFD in µmol/m²/s, or lux or foot-candles from a cheap meter or phone app) into a DLI, compares it with the range your plant likes, and tells you how many hours to run the light, or how bright it should be for the hours you want.

It also works out what the light costs to run. To plan the rest of an indoor garden, set reminders with the [[plant-watering-schedule]], mix feed with the [[hydroponic-nutrient-calculator]], and check other appliances with the [[electricity-cost]] tool.

## How to use it

1. Measure at the height of the leaves and type the reading. Pick the unit: PPFD (from a PAR meter or the maker's chart), lux or foot-candles.
2. For lux and foot-candles, pick the light type. Its factor fills in; edit it if you know a better one.
3. Type how many hours a day the light is on.
4. Pick the plant. Its target DLI (the middle of its range) fills in; edit it if you like.
5. Read the DLI, whether it is enough, and the hours or brightness needed.

## What each setting does

- **Reading at the leaves**: light falls off fast with distance, so measure where the plant is.
- **PPFD per lux**: lux meters weigh light the way eyes see it. Each kind of lamp needs its own factor, and the white LED one is only an estimate.
- **Hours on a day**: the photoperiod. Some plants flower only with short or long days, so check that too.
- **Target DLI**: the daily light the plant grows well with.
- **Lamp power and price**: the wattage from the label and your electricity price, for the running cost.

## Worked example

A white LED gives 20,000 lux at the top of a tray of lettuce. 20,000 × 0.015 = 300 µmol/m²/s. Over 14 hours that is 300 × 14 × 3,600 ÷ 1,000,000 = 15.1 mol/m²/day, inside lettuce's 12 to 17. To hit the middle (14.5) you would need 14.5 × 1,000,000 ÷ (300 × 3,600) = 13.4 hours. A 100 W lamp for 14 hours uses 1.4 kWh, 0.21 a day at 0.15 a kWh.

## FAQs

**Can I use my phone as a light meter?** Phone lux apps are rough, and lux to PPFD is rough too, so treat the answer as a guide. A PAR meter is better.

**Is more light always better?** No. Past the top of the range, leaves can bleach and you pay for light the plant cannot use.

**What about sunlight through a window?** Pick Sunlight and measure at the plant at midday; the DLI will change a lot with season and weather.

**Is anything stored?** No. Nothing leaves your device.
