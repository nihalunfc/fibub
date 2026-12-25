---
name: BNPL cost
num: 3187
shelf: money
code: T1168
section: debt
title: "BNPL calculator: what does buy now pay later really cost?"
summary: "Work out what a buy now pay later plan costs once fees, interest and late fees are counted: the instalments, the total, the effective APR from the cash flows, and a comparison with putting it on a card."
status: live
ads: false
order: 3187
icon: calendar
works: offline
updated: 2026-12-05
related: [credit-card-payoff, loan-comparison, budget-calculator, debt-snowball]
sources:
  - "Fibub's own arithmetic. Instalments on a plan with interest use the standard amortising formula A = F × i ÷ (1 − (1 + i)^−n) with i = APR × days between payments ÷ 365. The effective APR is the yearly rate that makes the item's price equal to the present value of every payment (an internal rate of return on actual days, 365-day year). Fees and terms differ by provider and country: check the official source for the plan you are offered."
flow:
  - { icon: wallet, label: "Price" }
  - { icon: calendar, label: "Plan" }
  - { icon: percent, label: "Fees" }
  - { icon: check, label: "True cost" }
---

## What it does

Buy now, pay later (BNPL) splits a purchase into instalments, often "pay in 4" every two weeks or a monthly plan. Many are interest-free, but some charge a fee or interest, and a missed payment usually adds a late fee. This calculator lists every payment, adds up the total and works out the effective APR, the single yearly rate that all the fees and interest are equal to, so you can compare it with a card or a loan.

It also estimates what the same purchase would cost on a credit card at your card's APR, paying the same principal on the same dates. Nothing you type leaves your browser. To pay off a card balance, use [[credit-card-payoff]]; to compare real loans, try [[loan-comparison]]; to see if the instalments fit, check [[budget-calculator]].

## How to use it

1. Pick a preset (Pay in 4, 6 months or 12 months) or type the price, the percent paid at checkout, the number of instalments after that and the gap between them.
2. Open "Fees and interest" to add the plan's interest rate, an upfront fee, a fee on each instalment, and any missed payments with their late fee.
3. Read the extra cost, the effective APR, the card comparison and the list of payments. Copy the result or download the payments as a CSV.

## What each setting does

- **Paid at checkout**: the first payment as a percent of the price (25% for pay in 4).
- **Instalments after checkout**: how many more equal payments follow, spaced by the gap you choose.
- **Interest rate on the plan**: spreads interest over the instalments with the usual amortising formula. 0 means interest-free.
- **Upfront fee and fee on each instalment**: flat money amounts added to the payments.
- **Missed payments and late fee**: added after the last instalment as one extra charge.
- **Card APR**: used only for the comparison line.

## Worked example

A 200 item on pay in 4: 25% (50) at checkout, then three payments of 50 every 14 days. The total is 200, the effective APR is 0%, and the same purchase on a 24.99% card paid in the same way would cost about 2.88 in interest. Add a 10 upfront fee and you pay 210, which is 5% more, and the effective APR is 147.1% because you borrow a small amount for only six weeks. A single 7 late fee on the original plan gives about 78.2%.

## FAQs

**Why is a small fee such a big APR?** APR is a yearly rate. A fee on a short loan, repeated over a year, is a large percentage.

**Is BNPL always a bad idea?** An interest-free plan paid on time costs nothing. Fees, missed payments and spending more because it feels small are the risks.

**Does it affect credit scores?** It depends on the provider and country, so check the plan's terms.

**What if I return the item?** Refund rules differ by provider; the calculator does not model returns.
