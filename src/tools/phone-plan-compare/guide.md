---
name: Phone plan compare
num: 4537
shelf: money
code: T2237
section: budgeting
title: "Phone plan comparison calculator: total cost over the contract"
summary: "Compare up to 4 mobile phone plans over the same months: plan fee, phone payments, activation, extra data and tax, with the total, the cost a month and the cost per GB you use."
status: live
ads: true
order: 4537
icon: phone
works: offline
updated: 2026-12-08
related: [data-usage-calculator, subscription-tracker, budget-calculator, unit-price]
seoTitle: "Phone plan comparison calculator: total contract cost"
seoDescription: "Compare up to 4 mobile plans over the contract: monthly fee, phone payments, activation, extra data and tax. See the total, cost a month and cost per GB."
sources:
  - "Standard arithmetic, no outside rates. The example plans are made up and name no company; type the prices from the offers you are comparing and check each offer's terms (the official source) for price rises and fees."
flow:
  - { icon: phone, label: "Your plans" }
  - { icon: sliders, label: "Data use" }
  - { icon: calculator, label: "Total cost" }
  - { icon: check, label: "Cheapest" }
---

## What it does

Phone plans are hard to compare because the costs are spread out: one has a low monthly fee but charges for the phone up front, another bundles the phone into monthly payments, a third has less data and charges for every extra gigabyte. This tool puts up to 4 plans on the same footing. It adds every cost over the same number of months, adds tax, and shows the total, the cost a month and the cost per GB of data you actually use. The cheapest plan is marked, and the others show how much more they cost.

You type every price yourself from the offers in front of you; fibub has no company prices. To find how much data you need, start with the [[data-usage-calculator]]; once you pick a plan, add it to the [[subscription-tracker]] and your [[budget-calculator]].

## How to use it

1. Set the months to compare. Use the contract length, or 24 for a fair test of plans with different lengths.
2. Type the data you use a month (your phone's settings show it) and the tax rate, or 0 if the prices already include tax.
3. For each plan, type the monthly fee, the data included (leave it blank for unlimited), the price of each extra GB, the phone payments, anything paid up front for the phone, and any activation or SIM fee.
4. Read the cheapest plan and the table. Copy the result or download a CSV.

## What each setting does

- **Months to compare**: every plan is costed over this many months.
- **Data you use**: plans with less data are charged extra GB at their price, every month.
- **Price per extra GB**: leave 0 if the plan slows down instead of charging.
- **Phone payment a month and months of payments**: only the months inside the comparison are counted.
- **Paid up front for the phone**: use this for a phone you buy outright with a SIM-only plan.
- **Tax**: added to every cost.

## Worked example

Over 24 months, using 8 GB a month, with 13% tax. Plan A: 45 a month for 10 GB, a phone at 30 a month and a 50 activation fee: (45 + 30) × 24 + 50 = 1,850, plus tax 2,090.50, or 87.10 a month. Plan B: 35 a month for 5 GB, 10 per extra GB, and a phone bought for 700: 35 × 24 + 3 × 10 × 24 + 700 = 2,260, plus tax 2,553.80. Plan C: 60 a month unlimited plus a phone at 20 a month: 80 × 24 = 1,920, plus tax 2,169.60. Plan A is cheapest; C costs 79.10 more and B 463.30 more.

## FAQs

**Should I count the phone?** Yes, if one plan includes it and another does not: put the outright price of the same phone in "Paid up front" for the SIM-only plan.

**What about price rises during the contract?** Many contracts allow them. Use the average fee you expect, and check the offer's terms.

**Is anything stored?** No. Nothing you type is kept or sent anywhere.
