---
name: Shower cost calculator
num: 4540
shelf: everyday
code: T2240
section: heating-cooling
title: "Shower cost calculator: how much does a shower cost"
summary: "Work out what one shower costs in water and in energy to heat it (electric, gas or heat pump), per week and per year, and what a low-flow head or a shorter shower saves."
status: live
ads: true
order: 4540
icon: coin
works: offline
updated: 2026-12-08
related: [water-heater-size-calculator, water-usage-calculator, electricity-cost, laundry-cost-calculator]
seoTitle: "Shower cost calculator: cost per shower and per year"
seoDescription: "What one shower costs in water and heating energy (electric, gas or heat pump), per week and per year, and the savings from a low-flow head or a shorter shower."
sources:
  - "Specific heat of water 4.186 kJ per kg per kelvin (standard physics value): energy = litres x 4.186 x temperature rise / 3600 kWh."
  - "WaterSense labelled showerheads use at most 2.0 US gallons (7.6 litres) a minute, 20% below the US federal standard (2.5 gal/min): EPA WaterSense showerheads tech sheet, checked 2026-12-08. Check the official source where you live."
  - "Starting flow 9 L/min, 8 minutes, mains water 12 C, shower 40 C, efficiencies (electric 90%, gas 80%, heat pump 300%) and prices are round estimates by fibub, not re-opened on 2026-12-08. Every one is editable: measure your shower and use your own bills."
flow:
  - { icon: clock, label: "Your shower" }
  - { icon: coin, label: "Your prices" }
  - { icon: calculator, label: "Cost" }
  - { icon: chart, label: "Savings" }
---

## What it does

It adds up what one shower costs: the water and sewer charge for every litre that goes down the drain, plus the energy to heat that water from the cold mains up to shower temperature. You get the cost per shower, per week and per year for your whole home, and three savings lines: a low-flow showerhead, a shorter shower, and both together.

The heating cost is worked out from physics, so it holds for any heater: it takes 4.186 kJ to warm a litre of water by one degree. That heat then comes from electricity, gas or a heat pump, each with its own efficiency. To check your hot water tank is big enough, use the [[water-heater-size-calculator]]; to see the whole home's water use, try the [[water-usage-calculator]], and for the cost of other appliances, the [[electricity-cost]] tool.

## How to use it

1. Measure your shower's flow: hold a bucket under it for 10 seconds, measure the water and multiply by 6 for litres (or gallons) a minute.
2. Type how long a shower lasts and how many showers your home takes a week.
3. Pick how the water is heated. The efficiency fills itself in; change it if you know better.
4. Replace the prices with your own from your bills.
5. Read the cost and the savings lines, and open "Show the working" to see each step.

## What each setting does

- **Flow measured in**: litres or US gallons a minute; the low-flow figure follows the same unit.
- **Water temperatures**: the cold mains (colder in winter) and the water at the head. The bigger the gap, the more energy.
- **Heater efficiency**: electric about 90 to 100%, gas about 80%, a heat pump about 300% (three units of heat for one of electricity).
- **Gas priced**: per kWh or per therm (29.3 kWh).
- **Water priced**: per 1,000 litres (a cubic metre) or per 1,000 US gallons. Include the sewer charge.

## Worked example

A 9 L/min shower for 8 minutes uses 72 litres. Heating it from 12 to 40 °C takes 72 × 4.186 × 28 ÷ 3,600 = 2.34 kWh, or 2.60 kWh from a 90% electric heater, which at 0.15 a kWh is 0.39. The water at 4 per 1,000 litres is 0.29, so one shower costs 0.68. Seven showers a week is 247.04 a year. A 7.6 L/min head saves 38.43 a year, two minutes less saves 61.76, and both save 90.58. With gas at 0.06 a kWh the year is 168.83, and with a heat pump 147.50.

## FAQs

**Why is heating the biggest part?** Warming 72 litres by 28 degrees takes about as much energy as running a 2 kW heater for over an hour.

**Does a low-flow head feel weaker?** Good ones mix air into the spray so it still feels full. Try one before you judge.

**Is it exact?** No. It is an estimate; check your own meter readings and the official source for local rules.

**Is anything stored?** No. Nothing you type leaves this device.
