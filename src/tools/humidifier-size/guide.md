---
name: Humidifier size
num: 4290
shelf: everyday
code: T1990
section: heating-cooling
title: "Humidifier size calculator: how many gallons a day do I need?"
seoTitle: "Humidifier size calculator: gallons a day for your home"
seoDescription: "Find the humidifier output in gallons or litres a day for your home from its area, ceiling height, how tight it is and the cold outside. Free, no sign-up."
summary: "Work out the humidifier output you need in gallons or litres a day from your floor area, ceiling height, how leaky the house is and the outdoor cold, then see the next common size up."
status: live
ads: false
order: 4290
icon: sliders
works: offline
updated: 2026-12-08
related: [dehumidifier-size, heating-btu-calculator, air-purifier-size, ac-size-calculator, heat-pump-cost]
sources:
  - "The moisture need is fibub's own arithmetic: air changes per hour × air volume × the difference in humidity ratio between your target indoor air and the outdoor air. Humidity ratio comes from the Magnus formula for saturation vapour pressure at sea-level pressure."
  - "The air-change numbers (0.35 tight, 0.6 average, 1.0 loose per hour) and the 20% spare margin are rounded rules of thumb chosen by fibub, editable in effect through the tightness choice and the margin box. They were NOT re-opened against a standard on 2026-12-08: check the official source."
  - "The usual advice of 30 to 50% indoor relative humidity is common public guidance (for example from the US EPA); not re-opened on 2026-12-08, check the official source. The common sizes (1 to 18 gallons a day) are typical product ranges, not a standard. 1 US gallon = 3.785 litres."
flow:
  - { icon: ruler, label: "Home" }
  - { icon: sliders, label: "Air" }
  - { icon: calculator, label: "Gal a day" }
  - { icon: check, label: "Size" }
---

## What it does

A humidifier has to replace the water your house loses. In winter, cold outdoor air leaks in through gaps and vents, warms up, and becomes very dry. The tool works out how much water that dry air soaks up each day when you hold your target humidity, then shows the output in gallons and litres a day and the next common size up.

It is an estimate for the whole space you enter, not a product recommendation. Nothing you type leaves your browser. If the opposite problem is yours, try the [[dehumidifier-size]] tool; to see what warming that air costs, use the [[heating-btu-calculator]], and for clean air the [[air-purifier-size]] tool.

## How to use it

1. Choose US or metric units. Type the floor area you want to humidify and the ceiling height.
2. Pick how tight the house is. New, well-sealed homes are tight; older homes with leaky windows and doors are loose.
3. Type the indoor temperature and target humidity (30 to 50% is the usual range), then the outdoor temperature on a cold day and the outdoor humidity.
4. Read the gallons a day, the litres, and the size to look for. "Copy result" copies one line; "Reset" brings back the example.

## What each setting does

- **Tightness**: sets how many times an hour the indoor air is swapped for outdoor air (0.35, 0.6 or 1.0). More swaps means more dry air to moisten.
- **Target indoor humidity**: the humidity you want to hold. Higher targets need more water and, in cold weather, can make windows wet.
- **Outdoor temperature and humidity**: colder air holds far less water, so a colder day raises the need. Use a typical cold day, not the record low.
- **Extra room to spare**: added on top so the unit is not running flat out all the time. Set 0 to see the bare need.

## Worked example

A 1,500 sq ft home with 8 ft ceilings (about 340 m³), average tightness, kept at 70 °F and 35%, on a 20 °F day with 60% outdoor humidity. Indoor air at that target holds about 5.4 g of water per kg of air; the outdoor air holds about 1.4 g. At 0.6 air changes an hour the house loses roughly 0.98 L an hour, so about 23.5 L or 6.2 US gallons a day. With 20% to spare that is 7.5 gallons, so the tool points to an 8 gallon a day unit. A tight house of the same size needs about 3.6 gallons; a loose one about 10.4.

## FAQs

**Is the number on the box what I will get?** Not always. Ratings come from lab tests at set conditions, and real output falls as filters scale up. That is why the tool adds a spare share.

**Why does a bigger house not always need a bigger humidifier?** Leakage matters as much as size. A small leaky house can lose more moisture than a large tight one.

**Why are my windows wet?** Humidity is too high for the outdoor cold. Lower the target toward 30%.

**Does cooking and showering count?** Yes, they add moisture, so this is a cautious estimate. Use a hygrometer to see the real humidity and adjust.
