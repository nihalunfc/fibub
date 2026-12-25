---
name: Time value of money
num: 3501
shelf: money
code: T1401
section: investing
status: live
ads: false
order: 3501
icon: sliders
works: offline
updated: 2026-12-07
related: [compound-interest, sip-calculator, npv-irr-calculator]
title: "Time Value of Money Calculator: Solve PV, FV, Payment, Rate or Years"
summary: "Solve present value, future value, payment, rate or number of years from the other numbers, with payments at the start or end of each period."
sources:
  - "Time value of money formulas, same sign rules and results as the PV, FV, PMT, RATE and NPER functions of spreadsheets. Checked 2026-12-07."
flow:
  - { icon: sliders, label: "Pick unknown" }
  - { icon: pencil, label: "Fill others" }
  - { icon: calculator, label: "Solve" }
---

## What it does

Money now is worth more than the same money later. This tool links five numbers: the present value (money today), the future value (money at the end), the payment each period, the yearly rate and the number of years. Fill in any four and it works out the fifth, using the same formulas and sign rules as the PV, FV, PMT, RATE and NPER functions in a spreadsheet.

It answers questions like "how much will 100 a month grow to?", "what payment repays a 200,000 loan in 30 years?", "what rate do I need to reach a goal?" and "how long until I get there?". A year-by-year balance table shows how it builds up. Go further with [[compound-interest]], [[sip-calculator]] and [[npv-irr-calculator]].

## How to use it

1. Choose what to work out. That box is filled in for you.
2. Fill in the other boxes. Money you pay out is negative, money you receive is positive.
3. Set payments per year (12 for monthly) and whether payments come at the start or end of each period.
4. Read the answer and the table below it.

## What each setting does

- **Present value**: the amount at the start.
- **Payment each period**: what you pay or receive every period.
- **Yearly rate**: the nominal yearly rate, split across the periods.
- **Years**: the length of time.
- **Future value**: the amount at the end.
- **Payments and compounding per year**: both use the same count.
- **Start or end**: payments at the start earn one more period of interest (an annuity due).

## Worked example

Saving 100 a month (enter -100) at 6% a year for 10 years, payments at the end: the future value is 16,387.93, the same as FV(0.005,120,-100) in a spreadsheet. A 200,000 loan at 5% for 30 years has a payment of -1,073.64 a month.

## FAQs

**Why are some numbers negative?** It is a cash direction. Money leaving you is negative, money arriving is positive. The pot you save is positive when your deposits are negative.

**Why does it say no rate or years fit?** Usually the signs do not make sense, for example paying in and also expecting to pay in at the end. Flip one sign.

**Can I use different compounding and payment counts?** Not here. Both use the same number per year, which covers most loans and savings plans.
