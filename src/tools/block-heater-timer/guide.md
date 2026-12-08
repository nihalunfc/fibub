---
name: Block heater timer
num: 4500
shelf: vehicles
code: T2200
section: tyre-weather
title: "Block heater timer: when to plug in your car by the cold"
seoTitle: "Block heater timer: when to plug in your car"
seoDescription: "Find when to plug in an engine block heater from the outside temperature, set a timer start time and see the kWh and cost saved versus overnight."
summary: "Enter the outside temperature and when you leave to see when to plug in the block heater and how much power a timer saves versus plugging in all night."
icon: clock
works: offline
related: [winter-tyres, electricity-cost, fuel-cost, plug-tyre-puncture]
sources:
  - "Cut-offs, heating hours and heater wattage are fibub's editable estimates (about 2 hours of heating is widely advised; the -15 and -25 degrees C cut-offs and 600 W are examples). Natural Resources Canada publishes block heater and winter driving guidance (natural-resources.canada.ca): not re-opened on 2026-12-08, check the official source and your owner's manual."
flow:
  - { icon: sliders, label: "Cold" }
  - { icon: clock, label: "Leave time" }
  - { icon: calculator, label: "Plug in at" }
  - { icon: coin, label: "Saving" }
status: live
ads: false
order: 4500
updated: 2026-12-08
---

## What it does

Type tomorrow's low and the time you leave and the tool says whether to plug in the block heater, at what time to start it, and how much electricity it uses. It then compares that with plugging in all night.

A block heater warms the engine's coolant so the car starts easier and warms faster. Heating for about 2 hours is enough for most cars, so a plug-in timer saves power. All the cut-offs, hours and the wattage are estimates you can edit. Costs follow your own price; see [[electricity-cost]] for more on that, [[winter-tyres]] for the rest of winter readiness and [[fuel-cost]] for what a cold start costs.

## How to use it

1. Enter the outside temperature and choose C or F.
2. Set the time you leave.
3. Read the plug-in time and set your outlet timer to it.
4. Open the settings to put in your heater's watts and your electricity price.
5. Copy the result if you want it on a note.

## What each setting does

- **Plug in at or below**: the temperature where a heater is worth using. Default -15 C.
- **Hours of heating**: default 2. In **very cold** weather (default -25 C or lower) it uses 3.
- **Hours plugged in all night**: the comparison, default 10.
- **Cold mornings in a winter**: scales the saving to a season, default 40.

## Worked example

At -22 C, leaving 07:30, with a 600 W heater and 0.15 per kWh: plug in at 05:30 for 2 hours, using 1.2 kWh (0.18). All night for 10 hours would use 6 kWh (0.90), so the timer saves 4.8 kWh (0.72) that morning, or 192 kWh (28.80) over 40 mornings.

## FAQs

**Is it safe to leave it plugged in all night?** Usually yes, but it wastes power. Use an outdoor-rated cord.

**Does an electric car need this?** No, this is for engine block heaters in petrol and diesel cars.

**Why 2 hours?** It is a common rule of thumb; check your manual.
