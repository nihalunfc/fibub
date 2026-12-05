---
title: "How electricity slab tariffs work in India, and why one extra unit can cost so much"
seoTitle: "How electricity slab tariffs work in India, explained"
summary: "What telescopic slabs, fixed charges and duty mean on an Indian power bill, with Kerala's 250-unit jump and Odisha's slabs worked through unit by unit."
tools: [electricity-bill-calculator-india, electricity-cost, power-bill, solar-pv-yield]
updated: 2026-12-05
sources:
  - "Kerala: KSEB Ltd. tariff revision circular dated 22.03.2025 (KSERC order of 5 December 2024), domestic LT-1A single phase, rates from 1 April 2025 for 2025-26 and 2026-27; duty 10% of energy charges. Checked 2026-12-05."
  - "Odisha: OERC common tariff order and notification of 24 March 2026 (Case Nos. 124 to 139 of 2025), domestic others, in force from 1 April 2026: 290, 470, 570 and 610 paise a unit. Fixed charge and duty not confirmed from the notification, so they start at 0. Checked 2026-12-05."
  - "Other states change tariffs every year and some bills add fuel surcharge, meter rent and taxes; copy the slabs from your own bill or your board's current tariff order. Check the official source."
---

An Indian electricity bill is rarely "units × one price". Domestic tariffs are cut into slabs, each with its own rate, and then a fixed charge and electricity duty are added. Some states also change the rules once you cross a set number of units. This guide explains how those pieces fit together and works through real slabs for the two states the calculator has built in, **Kerala and Odisha**. For any other state the tool has no built-in tariff: you type the slabs from your own bill or your board's tariff order, and the same ideas apply. Tariffs change often, so check the official source. To find what one appliance adds to the bill, use [[electricity-cost]]; to budget all your monthly bills, [[power-bill]]; and to see how much rooftop solar could cover, [[solar-pv-yield]].

## What it is

A **unit** on your bill is one kilowatt-hour (kWh): a 1,000 W heater running for one hour.

**Telescopic slabs** charge each band of units at its own rate. With slabs of 0–50, 51–100 and so on, the first 50 units are always at the lowest rate, the next 50 at the next rate, and only the units above that at higher rates. Using more never makes your earlier units dearer.

**Non-telescopic** (sometimes called "all units at the band rate") works differently: once your total passes a set point, every unit is charged at the rate of the band you reached. Kerala does this above 250 units a month. That creates a jump: one extra unit moves the whole bill to a new rate.

The **fixed charge** is a monthly amount that does not depend on units used. In Kerala it rises with the band your total falls in. **Electricity duty** is a state tax worked as a percentage of the energy charge (10% in Kerala).

So: bill = energy charge + fixed charge + duty, and energy charge = the sum of units × rate over the slabs.

## How to use it

1. Choose Kerala, Odisha or "Any other state" from the list. The source line shows which tariff order the numbers come from.
2. Type the units for one month. If your board bills every two months, as KSEB does, type half the units and double the total.
3. Read the table: one row per slab used, then the fixed charge and duty, and the total.
4. For another state, or a newer tariff, edit the slab table, the extra fixed charge, the duty percentage and the "charged for their own units up to" limit to match your bill.
5. Copy the result or download a CSV to keep with your bills.

## A worked example

A Kerala home uses **180 units** in a month.

- 50 × ₹3.35 = ₹167.50
- 50 × ₹4.25 = ₹212.50
- 50 × ₹5.35 = ₹267.50
- 30 × ₹7.20 = ₹216.00

Energy charge ₹863.50. The total falls in the 151–200 band, so the fixed charge is ₹140. Duty is 10% of ₹863.50 = ₹86.35. **Bill: ₹1,089.85.**

Now the 250-unit jump. At **250 units** the slabs still apply: energy ₹1,432.50, fixed ₹160, duty ₹143.25, total **₹1,735.75**. At **251 units** every unit is charged at the 251–300 rate of ₹6.75: energy ₹1,694.25, fixed ₹220, duty ₹169.43, total **₹2,083.68**. One more unit adds ₹347.93. At 260 units the bill is ₹2,150.50.

The same 180 units in **Odisha**: 50 × ₹2.90 = ₹145, plus 130 × ₹4.70 = ₹611, energy **₹756**. The tool starts Odisha's fixed charge and duty at zero because they could not be confirmed from the notification, so add them from your bill.

## Checked with the tools

Each figure above came from the calculator's own `bill()` function and its built-in tariffs (`src/lib/india/elecbill.ts`), run with Node: Kerala 180 units gave ₹863.50 energy, ₹140 fixed, ₹86.35 duty and ₹1,089.85; 250 units gave ₹1,735.75; 251 units, charged as one row at ₹6.75, gave ₹2,083.68; 260 units gave ₹2,150.50; Odisha 180 units gave ₹756.

## Where it is used

- **Household budgeting.** Estimating next month's bill before it arrives, especially in summer when fans and air conditioners push units up.
- **Checking a bill.** Comparing the board's energy charge with your own sum to spot meter-reading or billing slips.
- **Deciding on appliances.** Seeing whether a new air conditioner will push you over a slab or a jump.
- **Rooftop solar.** Solar units come off the top of your usage, which are the most expensive units, so savings per unit are higher than the average rate suggests.
- **Landlords and shared homes.** Splitting a bill fairly when one meter serves several people.

## Common mistakes

- **Dividing the bill by units to get "the rate".** That average hides the slab structure and the fixed charge.
- **Typing two months of units as one.** For bi-monthly bills, halve the units first and double the result.
- **Assuming every state works like Kerala.** Other boards use different slabs, fixed charges and rules; type your own from your bill.
- **Leaving out extra items.** Fuel surcharge, meter rent, subsidies and arrears are not in this estimate.
- **Using an old tariff.** Commissions revise tariffs most years. Check the official source and the date on the tariff order.

## Questions people ask

**Why did my bill jump when my usage only rose a little?** You may have crossed a non-telescopic limit, like Kerala's 250 units, or moved into a band with a higher fixed charge.

**Is it worth cutting a few units at the end of the month?** Near a jump, yes. In Kerala, staying at 250 instead of 251 saves ₹347.93.

**Why does my state not appear in the list?** Only Kerala and Odisha are built in so far. Choose "Any other state" and type your tariff.
