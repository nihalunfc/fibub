---
name: E-bike range calculator
num: 4284
shelf: vehicles
code: T1984
section: two-wheelers
title: "E-bike range calculator: how far will my battery go?"
summary: "Estimate e-bike range from battery Wh, assist level, rider and bike weight, hills and temperature, with the charging cost. An estimate, not a promise."
status: live
ads: false
order: 4284
icon: mountain
works: offline
updated: 2026-12-08
related: [battery-pack-calculator, bike-size-calculator, fuel-cost]
sources:
  - "A simple physics model by fibub: rolling resistance Crr x m x g, air drag 0.5 x 1.2 x CdA x v squared, hill climb energy m x g x height, motor and battery efficiency 75%, 5 W of electronics. Assist shares, speeds and the cold-weather capacity table (100% at 20 C, 95% at 10 C, 85% at 0 C, 70% at -10 C) are rounded rules of thumb, not measured standards and not from a maker. Real range varies."
flow:
  - { icon: wallet, label: "Battery" }
  - { icon: sliders, label: "Ride" }
  - { icon: calculator, label: "Range" }
  - { icon: check, label: "Cost" }
---

## What it does

This calculator estimates how far an e-bike goes on one charge. Type the battery size in watt-hours, pick an assist level, the total weight of rider, bike and luggage, the terrain and the temperature. It shows the distance, the watt-hours used per kilometre and what a charge costs if you add your electricity price.

It is an estimate from simple physics, not a promise from the maker. To work out a battery size from volts and amp-hours, use [[battery-pack-calculator]]; [[bike-size-calculator]] helps with fit and [[fuel-cost]] compares running costs.

## How to use it

1. Type the battery size in Wh (volts x amp-hours, for example 36 V x 14 Ah = 504 Wh).
2. Pick Eco, Tour, Sport or Turbo.
3. Type the total weight in kg and choose flat, rolling, hilly or steep terrain.
4. Type the air temperature.
5. Under More options, set battery health, the usable part of the battery, air drag, tyre resistance and your electricity price.
6. Read the range and press Copy result.

## What each setting does

- **Assist level**: more assist means more battery use. Here the motor supplies about 25, 50, 70 and 85% of the work.
- **Terrain**: metres climbed per kilometre. Hills cost far more than flat road.
- **Temperature**: cold reduces the battery's usable capacity.
- **Battery health**: an old battery holds less than its label.

## Worked example

A 500 Wh battery, Tour mode, 100 kg total, rolling terrain, 20 C: about 6.0 Wh per km from 450 Wh usable gives about 75 km (47 miles). At 0 C the same ride gives about 64 km. In Turbo it is about 40 km, in Eco about 164 km, on hilly terrain about 52 km. A charge costs about 0.08 at 0.15 per kWh.

## FAQs

**Why is my range lower than the maker's?** Makers quote best cases: light rider, flat road, Eco mode, warm weather.

**Does speed matter?** Yes. Air drag grows with the square of speed, so slower rides go much further.

**How accurate is it?** Treat it as a rough guide, within perhaps 20 to 30%. Your own ride log gives the best figure.

**Does regeneration help?** Few e-bikes recover much on descents, so the tool gives no credit for downhill.
