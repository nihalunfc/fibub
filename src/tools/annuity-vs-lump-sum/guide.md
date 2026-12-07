---
name: Annuity or lump sum
num: 3570
shelf: money
code: T1470
section: retirement
title: "Annuity or lump sum: pension vs lump sum calculator"
summary: "Compare a monthly pension or annuity offer with taking a lump sum: present value, break-even age, how long the lump sum lasts and a balance chart."
status: live
ads: false
order: 3570
icon: piggy
works: offline
updated: 2026-12-07
related: [retirement-planner, tvm-calculator, rrif-minimum-withdrawal-calculator]
sources:
  - "Present value and compound growth are standard finance formulas worked by fibub (monthly payments at the end of each month, yearly rates converted to monthly equivalents). Tax and survivor rules differ by country, plan and provider: check the official source (your tax authority and the pension provider) or ask a financial adviser."
flow:
  - { icon: coin, label: "Offer" }
  - { icon: piggy, label: "Lump sum" }
  - { icon: chart, label: "Compare" }
---

## What it does

Some pensions let you choose between a monthly income for life and one big payment now. They are hard to compare because the money arrives at different times. This tool turns the monthly offer into one value today (its present value) so it can sit next to the lump sum, and it also tests the other way round: if you took the lump sum, invested it and drew the same monthly amount, how long would it last?

You get a verdict in today's money, a break-even age (how long the lump sum can match the pension), the yearly return the lump sum would need, and a chart of the lump sum balance. For wider planning try [[retirement-planner]], for single present and future value sums use [[tvm-calculator]], and for registered fund withdrawals see [[rrif-minimum-withdrawal-calculator]].

## How to use it

1. Enter the monthly payment, any yearly increase and how many years you expect to be paid.
2. Optionally enter the age the pension starts, to see a break-even age.
3. Enter the lump sum, the return you expect on it and a discount rate for the annuity.
4. Read the verdict, then change the rates to see how sensitive it is.

## What each setting does

- **Yearly increase**: the pension goes up by this percentage once a year. The lump sum withdrawals rise by the same amount, so it is a fair comparison.
- **Years you expect to be paid**: the horizon for the present value and the chart. Nobody knows this, so try several.
- **Yearly return**: what the lump sum earns while you draw from it, after fees.
- **Discount rate**: how much you value money now over money later. A safe rate such as a bond yield is common. A higher rate makes the annuity look smaller.
- **Break-even age**: start age plus the years the lump sum lasts. Live longer and the annuity wins.

## Worked example

A pension offers 1,000 a month for 20 years with no increase, or a lump sum of 150,000. At a 5% discount rate the annuity is worth 152,943 today, so it is better by about 2,943. Invested at 5% the lump sum pays 1,000 a month for 19.4 years, so from a start age of 65 the break-even age is about 84. The lump sum would need about 5.24% a year to last the full 20 years.

## FAQs

**Which is better?** It depends on how long you live, what you can earn and your taxes. The annuity protects you from living a long time and from market falls. The lump sum gives you control and something to leave behind.

**What discount rate should I use?** Many people use a safe long-term rate, such as a government bond yield. Higher rates favour the lump sum.

**Does it include tax?** No. Taxes and survivor benefits can change the answer a lot. Check the official source for your country and ask an adviser.

**Is inflation included?** Only if you add a yearly increase. If the pension is fixed, an increase of 0 shows that its buying power shrinks; try your own inflation rate on the lump sum side by lowering the return.

**Is anything sent anywhere?** No. It all runs in your browser, offline.
