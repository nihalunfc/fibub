---
name: EV charging calculator
num: 3286
shelf: vehicles
code: T1267
section: fuel-use
title: "EV charging calculator: how long to charge and what it costs"
summary: "Work out charging time and cost from battery size, start and target charge, charger power and losses, at your home price and a public price, with cost per 100 km against petrol. The fast-charging slowdown above 80% is a labelled rule of thumb."
status: live
ads: false
order: 3286
icon: calculator
works: offline
updated: 2026-12-05
related: [ev-range, ev-vs-petrol, fuel-cost, cost-per-mile]
sources:
  - "Energy added = battery kWh x (target % - start %). Energy drawn from the grid = energy added / (1 - losses). Time = energy / charger power. This is plain arithmetic."
  - "Charging losses of about 10% are a typical figure for AC charging used as a starting default; real losses vary with the car, charger, temperature and current. Charger sizes (Level 1 about 1.4 kW at 120 V or 2.3 kW at 230 V, Level 2 7.4 kW, DC 50 and 150 kW) are common nominal ratings, not guaranteed speeds. Checked 2026-12-05: no single official figure; editable."
  - "The DC taper (charging above 80% takes about three times as long per kWh) is fibub's rule of thumb, not a measured curve. Real cars follow their own charging curve, shown in the manual or app. Prices and fuel use are what you type; nothing is looked up. Check the official source for your car."
flow:
  - { icon: pencil, label: "Battery" }
  - { icon: sliders, label: "Charger" }
  - { icon: calculator, label: "Time, cost" }
  - { icon: scale, label: "vs petrol" }
---

## What it does

This calculator tells you how long an electric car takes to charge from one level to another, and what that costs at your home electricity price and at a public charger. Enter the battery size, where you start and where you want to finish, and choose a charger power. It allows for charging losses, so the energy from the wall is a bit more than what reaches the battery.

For fast DC charging it can slow the last part above 80%, as real cars do, using a simple rule of thumb that is labelled as such. It also shows cost per 100 km next to a petrol car. Nothing leaves your browser. To check how far a charge takes you, try [[ev-range]]; for a full comparison, use [[ev-vs-petrol]].

## How to use it

1. Type the battery size (usable kWh) and the start and target percentages.
2. Pick a charger type; the power box fills in and you can change it. Set losses.
3. Type your home price and the public price per kWh, plus the car's use (kWh per 100 km) and, for the petrol comparison, price per litre and litres per 100 km.
4. Read time, cost and cost per 100 km. "Copy result" copies a summary.

## What each setting does

- **Charger power**: kW the charger can deliver. The car may accept less; the slower of the two sets the time.
- **Losses**: energy lost as heat; raises both time and cost.
- **Slow down above 80%**: treats the charge from 80% to the target as taking three times as long per kWh. A rule of thumb for DC fast charging.

## Worked example

A 60 kWh battery from 20% to 80% adds 36 kWh. With 10% losses 40 kWh comes from the grid. On a 7.4 kW home charger that takes 40 / 7.4 = 5.4 hours (5 h 24 min). At 0.15 per kWh at home it costs 6.00; at a public 0.45 it is 18.00. The car uses 16 kWh per 100 km, so that charge adds 225 km. On a 150 kW DC charger from 20% to 100% with the slowdown on it takes about 32 minutes.

## FAQs

**Why is my real charging time different?** Cars limit power by battery temperature, state of charge and charger. This is an estimate.

**Do public chargers bill with losses?** Some bill energy delivered to the car, so the real public cost may be slightly lower.

**Should I charge to 100%?** Follow your manual; many advise 80% for daily use.
