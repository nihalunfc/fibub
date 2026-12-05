---
name: RRIF calculator
num: 3191
shelf: money
code: T1172
section: retirement
title: "RRIF minimum withdrawal calculator: how much must you take out each year"
summary: "Work out the minimum you must withdraw from your RRIF this year from your age and balance, see a yearly schedule with assumed growth, and the tax held back on anything above the minimum."
seoTitle: "RRIF minimum withdrawal calculator, free online tool"
status: live
ads: false
order: 3191
icon: calculator
works: offline
updated: 2026-12-05
related: [retirement-planner, rrsp-tfsa, cpp-oas-age, canada-income-tax]
sources:
  - "Minimum percentage factors by age (1 / (90 minus age) under 71; 5.28% at 71 up to 20% at 95 and over): Canada Revenue Agency, Chart of prescribed factors, https://www.canada.ca/en/revenue-agency/services/tax/businesses/topics/completing-slips-summaries/t4rsp-t4rif-information-returns/payments/chart-prescribed-factors.html (checked 2026-12-05)"
  - "Tax held back on withdrawals (10% up to $5,000, 20% to $15,000, 30% above; 5%, 10%, 15% federal in Quebec): Canada Revenue Agency, Tax rates on withdrawals, https://www.canada.ca/en/revenue-agency/services/tax/individuals/topics/rrsps-related-plans/making-withdrawals/tax-rates-on-withdrawals.html (checked 2026-12-05). That page covers RRSP withdrawals; for RRIFs the same bands apply to the part above the minimum, so check the official source or your bank."
flow:
  - { icon: wallet, label: "Balance, age" }
  - { icon: percent, label: "Factor" }
  - { icon: calculator, label: "Minimum" }
  - { icon: table, label: "Years" }
---

## What it does

A registered retirement income fund (RRIF) is where an RRSP usually ends up. Once it is open you must take out a minimum amount each year. This calculator multiplies your balance on 1 January by the percentage the Canada Revenue Agency sets for your age, shows the amount per year and per month, and lays out a year-by-year schedule with the growth you assume.

You can use a younger spouse's age to lower the minimum, take extra above the minimum, and see how much tax a bank holds back on that extra. It uses the table for the usual RRIF (opened after 1992 with RRSP money). Everything runs in your browser.

Plan the rest of your retirement income with the [[retirement-planner]], the [[cpp-oas-age|CPP and OAS age tool]] and the [[canada-income-tax|Canada income tax calculator]].

## How to use it

1. Type your RRIF **balance on 1 January** and your **age** on that day.
2. If your spouse is younger, type their age and choose "Yes" to use it.
3. Set the **growth** you assume and any **extra** you plan to take each year.
4. Read the minimum at the top and the schedule below. **Copy result** or download the table.

## What each setting does

- **Younger spouse's age**: you may base the factor on a younger spouse, which gives a lower percentage. Decide when the RRIF is set up.
- **Yearly growth**: a guess, not a promise. The schedule shows how long the money lasts.
- **Extra**: taken on top of the minimum. Tax is held back on it as it is paid.
- **Quebec**: the federal part of the tax held is half as large; Quebec holds its own tax too.

## Worked example

You are 71 with 500,000 in your RRIF on 1 January. The factor is 5.28%, so the minimum is 500,000 × 0.0528 = 26,400, or 2,200 a month. At age 65 the factor would be 1 / (90 − 65) = 4%, or 20,000. If you took 10,000 above the minimum in one payment, the bank would hold back 20%, which is 2,000.

## FAQs

**When must I start?** By the end of the year you turn 71 your RRSP has to be closed or turned into a RRIF. There is no minimum in the year the RRIF is opened; the first minimum is the next year.

**Is the minimum taxed?** Tax is not held back on the minimum, but it counts as income when you file.

**Can I take more?** Yes, any amount, but extra has tax held back and is taxed as income.

**Are these numbers official?** The factors are copied from the CRA table (checked 2026-12-05). Check the official source and your plan's statement before you rely on them.
