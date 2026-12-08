---
name: Watts to lumens
num: 4024
shelf: everyday
code: T1724
section: electrical
title: "Watts to lumens calculator: how bright is my bulb, and what LED matches it?"
summary: "Turn bulb watts into lumens, find the LED, CFL or halogen that matches an old incandescent, see how many lumens a room needs and what each bulb costs a year."
status: live
ads: false
order: 4024
icon: calculator
works: offline
updated: 2026-12-08
related: [electricity-cost, led-resistor-calculator, energy-savings, solar-panel-calculator]
sources:
  - "Incandescent watts to lumens use the brightness table printed on bulb packs in the US and Canada (40 W = 450 lm, 60 W = 800, 75 W = 1,100, 100 W = 1,600, 150 W = 2,600), in line with the US Department of Energy's lighting guidance (energy.gov, Lumens and the Lighting Facts label). The page was not re-opened on 2026-12-08; check the official source."
  - "Other types use rounded average efficacy in lumens per watt: halogen 17, CFL 60, LED 90. Real bulbs range widely (LED roughly 70 to 130), so the lumens on the box beat these figures."
  - "Room light levels in lux (lumens per square metre of floor) are rounded from common lighting guides (such as EN 12464-1 and IES recommendations for homes). They are guidance, not a legal rule; check the official source for workplaces."
  - "Running cost = watts x hours x 365 / 1000 x price per kWh. Your price comes from your bill."
flow:
  - { icon: sliders, label: "Bulb" }
  - { icon: calculator, label: "Lumens" }
  - { icon: ruler, label: "Room" }
  - { icon: coin, label: "Cost" }
---

## What it does

Watts tell you how much power a bulb uses; lumens tell you how much light it gives. This tool turns the watts on an old bulb into lumens, then shows the watts an LED, CFL or halogen needs for the same brightness. It also works out how many lumens a room needs from its size and use, and what each kind of bulb costs to run for a year.

Type the bulb type and watts, pick a room and its area, and add your electricity price and daily hours. Everything updates as you type, and nothing leaves your browser. To price a whole home's appliances, use [[electricity-cost]]; to see what the savings add up to over the years, use [[energy-savings]]; and for the resistor that drives a single LED, see [[led-resistor-calculator]].

## How to use it

1. Choose the bulb type and type the watts printed on it. Read the lumens and the equivalent watts for each type.
2. Pick the room type. The light level in lux fills in; you can type your own.
3. Type the floor area (square feet or square metres) and the lumens of the bulb you plan to buy. See the total lumens and the number of bulbs.
4. Type your price per kWh, the hours the light is on each day and the number of bulbs. Read the yearly cost for each type and the saving from LED.

## What each setting does

- **Bulb type**: sets how many lumens each watt gives. LED is the most efficient, incandescent the least.
- **Light level (lux)**: lumens needed per square metre of floor. A hallway needs less than a kitchen or a workbench.
- **Lumens of each bulb**: used only to count bulbs; the lumens are on the box (800 lm is the usual "60 W" bulb).
- **Hours a day**: how long the light is on; a hallway light might be 5 hours, a cupboard 15 minutes.

## Worked example

A 60 W incandescent bulb gives about 800 lumens. The same light needs about 8.9 W of LED (800 / 90), 13.3 W of CFL or 47 W of halogen. A 200 sq ft living room is 18.6 m2; at 200 lux it needs 18.6 x 200 = 3,716 lumens, which is 5 bulbs of 800 lm and about 41 W of LED. One bulb on 3 hours a day at 0.15 per kWh costs 65.7 kWh x 0.15 = 9.86 a year as incandescent and 9.73 kWh x 0.15 = 1.46 as LED, a saving of 8.40 (85%).

## FAQs

**Can I just use watts to compare LED bulbs?** Only roughly. Different LEDs give different lumens per watt, so compare lumens on the packaging.

**What about colour?** Lumens say nothing about colour; warm white is about 2700 K, daylight about 5000 K.

**Why is my room still dim?** Dark walls, shades and a few bright spots instead of even light all lower the light you actually get; add lamps at different heights.
