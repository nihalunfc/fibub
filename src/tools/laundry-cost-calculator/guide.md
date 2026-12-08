---
name: Laundry cost calculator
num: 4504
shelf: everyday
code: T2204
section: moving-cleaning
title: "Laundry cost calculator: what one load of washing really costs"
summary: "Work out the cost of a laundry load from washer and dryer energy, hot water, water and detergent, then see what cold washing, line-drying and a laundromat would change."
status: live
ads: true
order: 4504
icon: coin
works: offline
updated: 2026-12-08
related: [electricity-cost, energy-savings, cleaning-schedule-maker, budget-calculator, stain-removal-guide]
seoTitle: "Laundry cost calculator: cost per load"
seoDescription: "Work out the cost of a laundry load from washer, dryer, hot water, water and detergent, then see savings from cold washing, line-drying and a laundromat."
sources:
  - "Specific heat of water 4.186 kJ per kg per kelvin (standard physics value), used to work out the energy to heat the wash water."
  - "Washer motor 0.3 kWh, 50 litres of water, vented electric dryer 2.5 kWh, heat pump dryer 1 kWh and gas dryer 3 kWh of gas per load, and all prices and laundromat fees, are round typical estimates entered by fibub, not from one official table and not re-opened on 2026-12-08. Every one is editable: check your machine label, your bills and the official source, such as the ENERGY STAR or EU energy label."
flow:
  - { icon: sliders, label: "Your wash" }
  - { icon: coin, label: "Your prices" }
  - { icon: check, label: "Cost a load" }
---

## What it does

It adds up what a load of washing costs you: the washer's electricity, the energy to heat the water, the water itself, detergent, and the dryer. You get the cost per load, per week, per month and per year, and a line showing how much you would save by washing cold, by drying on a line, or both. A last line compares the same laundry at a laundromat.

Every starting number is a typical estimate, and every box can be edited to match your own machine and bills. Nothing is sent anywhere. To find your own electricity price, use the [[electricity-cost]] tool, to see what other changes at home could save, try [[energy-savings]], and to drop the result into your monthly plan use the [[budget-calculator]].

## How to use it

1. Type how many loads you do a week.
2. Choose cold, warm or hot. Warm means half the water is heated, hot means all of it.
3. Pick how you dry: electric, heat pump, gas, or a line or rack.
4. Replace the prices with the ones on your bills, and your money sign.
5. Read the cost per load and the savings lines. Open "Show the working" to see every step.

## What each setting does

- **Water heated by**: electricity costs your electricity price per kWh; gas uses the gas price and divides by the heater efficiency (80% by default for gas).
- **Loads that use the dryer**: set 50 if half your laundry is hung up.
- **Dryer energy**: changes by itself when you pick a dryer, and you can overwrite it with the figure from your machine.
- **Laundromat**: the price of one wash and one dry.

## Worked example

Five loads a week, warm wash with 50 litres, electric water heating and an electric vented dryer, at 0.15 a kWh, 3 per 1,000 litres of water and 0.25 of detergent. The motor is 0.3 x 0.15 = 0.045. Heating 25 litres by 35 degrees takes 25 x 4.186 x 35 / 3600 = 1.02 kWh, which is 0.153. Water is 0.15, detergent 0.25 and the dryer 2.5 x 0.15 = 0.375. That is 0.97 a load, 4.86 a week and 252.88 a year. Washing cold saves 39.68 a year, line-drying saves 97.50, and both save 137.18. A laundromat at 3.50 plus 2.50 would be 6.00 a load, 1,560 a year.

## FAQs

**Does cold water clean as well?** Modern detergents are made to work in cold water for everyday dirt; use warm or hot for heavy soil, towels or sickness, as the label says.

**Why is the dryer the biggest cost?** Drying turns water into steam, which takes a lot of heat. That is why a heat pump dryer or a line saves the most.

**Are the numbers exact?** No. They are estimates; check the official source and your own bills.

**Is anything stored?** No.
