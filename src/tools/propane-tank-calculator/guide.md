---
name: Propane tank
num: 4152
shelf: everyday
code: T1852
section: heating-cooling
title: "Propane tank calculator: how much propane is left and how long it lasts"
summary: "Work out how much propane is left from the gauge or by weighing the tank, in gallons, litres, kg and lb, and how many hours it lasts on a BBQ or heater."
status: live
ads: false
order: 4152
icon: scale
works: offline
updated: 2026-12-08
related: [heating-btu-calculator, generator-size-calculator, electricity-cost, heating-oil-tank, pellet-stove-calculator, gas-cylinder-tracker]
sources:
  - "Propane density (about 4.24 lb per US gallon, 0.508 kg per litre) and energy (about 91,500 BTU per gallon, about 21,580 BTU per lb) are commonly published figures. Not re-opened against an official page on 2026-12-08; check the official source (for example your supplier or the US Department of Energy Alternative Fuels Data Center)."
  - "Tank sizes (20 lb BBQ tank about 17 lb empty, 30 lb about 25, 40 lb about 29, 100 lb about 68) are typical, not a standard: the tare weight (TW) stamped on your tank's collar is the one to use. Not re-opened 2026-12-08."
  - "Hours left are fibub's own arithmetic: BTU left divided by the appliance's BTU per hour rating. It assumes full burn; real use is lower."
flow:
  - { icon: scale, label: "Set" }
  - { icon: curve, label: "See" }
  - { icon: check, label: "Check" }
---

## What it does

This calculator tells you how much propane is left in a tank from either the gauge reading or the weight on a bathroom scale. It shows the answer in gallons, litres, pounds and kilograms, then divides the energy left by the BTU per hour on your barbecue or heater to give the hours of cooking or heat you have in hand.

It is an estimate: gauges are rough and scales differ. Nothing you type leaves your browser. To find the BTU rating you need for a room, try [[heating-btu-calculator]]; for running a generator on the same tank, see [[generator-size-calculator]].

## How to use it

1. Pick the tank (a 20 lb BBQ tank is the default) and whether you read a gauge or weigh the tank.
2. For a gauge, type the percent shown. To weigh, put the whole tank on the scale and type the weight; the page subtracts the empty weight.
3. Choose the appliance or type its BTU per hour rating from its label.
4. Read the gallons left and the hours at full burn. Use "Copy result" to paste it in a note, and "Reset" to start again.

## What each setting does

- **Tank**: sets the full capacity and typical empty weight; both can be changed under "Tank details".
- **Units**: pounds or kilograms for weights. Changing it converts what you typed.
- **Gauge or weigh**: a stick-on or built-in gauge gives a percent; weighing gives gross weight, and left = gross minus empty (TW).
- **Appliance rating**: BTU per hour on the label. Burning at low uses less, so hours are the shortest case.

## Worked example

A 20 lb BBQ tank on a scale shows 27 lb. The empty weight stamped on the collar is 17 lb, so 10 lb of propane is left. That is 10 / 4.24 = 2.36 US gallons, 4.5 kg or 8.9 litres, and about 215,800 BTU. A 30,000 BTU/h barbecue at full burn uses it in 7 hours 12 minutes.

## FAQs

**Is a full tank 20 lb of propane?** Yes: a "20 lb" tank holds about 20 lb (about 4.7 gallons) of propane, filled to about 80% of its volume.

**Why does my gauge say a different amount?** Gauges are approximate and can stick. Weighing is usually more reliable.

**How do I find the tare weight?** Look for TW on the collar, followed by a number in pounds.

**Is this safe advice?** It only estimates fuel. Follow your appliance and tank instructions, and never use a damaged tank.
