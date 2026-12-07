---
name: Rule of 72
num: 3185
shelf: money
code: T1166
section: interest
title: "Rule of 72 calculator: how long to double your money?"
summary: "Find how many years money takes to double at a yearly rate using the rule of 72, 70, 69.3 and the exact formula. Also shows tripling (rule of 114), the rate needed to double in a set time, and how far each rule is off."
status: live
ads: false
order: 3185
icon: percent
works: offline
updated: 2026-12-05
related: [compound-interest, fd-calculator, return-calculator, inflation-calculator, simple-interest-calculator]
sources:
  - "The rules of 72, 70, 69.3 and 114 are standard shortcuts for compound growth. The exact figures use years = ln(2) ÷ ln(1 + rate) for doubling and ln(3) ÷ ln(1 + rate) for tripling, with the rate compounding once a year. Calculations are fibub's own arithmetic. No rates are quoted; real returns vary."
flow:
  - { icon: percent, label: "Rate" }
  - { icon: calculator, label: "Rules" }
  - { icon: curve, label: "Exact" }
  - { icon: check, label: "Compare" }
---

## What it does

The rule of 72 says that money growing at a steady yearly rate doubles in about 72 divided by that rate, in years. At 8% a year, 72 ÷ 8 = 9 years. This calculator shows that shortcut next to the rule of 70, the rule of 69.3 and the exact answer from a logarithm, and tells you how far each rule is off.

It also works backwards: type the years you have and it shows the yearly rate you need to double, or to triple (the rule of 114 is the tripling cousin). Rates compound once a year, and nothing you type leaves your browser. To grow a real sum year by year, use [[compound-interest]]; to see what inflation does to the same money, try [[inflation-calculator]] or [[fd-calculator]].

## How to use it

1. Type the yearly growth rate in percent, for example 8.
2. Read the headline: years to double. The table below it lists each rule and its error against the exact answer.
3. Type the years you have to see the rate needed to double or triple in that time.
4. Open the table of common rates to see where the rules are close, then copy the result or download the table as a CSV.

## What each setting does

- **Yearly growth rate**: the rate of return, interest or inflation you want to test. It must be more than 0.
- **Years you have**: used only for the "rate needed" lines.
- **Rule of 72**: 72 ÷ rate. Easy to divide in your head, and most accurate near 8%.
- **Rule of 70 and 69.3**: 70 works better at low rates (2 to 4%); 69.3 is closest for very small rates because ln 2 is about 0.693.
- **Exact**: ln 2 ÷ ln(1 + rate), the true doubling time for yearly compounding.

## Worked example

At 8% a year the rule of 72 gives 72 ÷ 8 = 9 years. The exact answer is ln 2 ÷ ln 1.08 = 9.01 years, so the rule is off by only 0.07%. Tripling: the rule of 114 gives 14.25 years against an exact 14.27. To double in 10 years you need (2^(1/10) − 1) = 7.18% a year, and the rule says 7.2%. At a low 1% the rule of 72 gives 72 years, but the exact answer is 69.66 years, which is why the rule of 70 or 69.3 is better there.

## FAQs

**Why 72?** It is close to 69.3 (100 × ln 2) and divides evenly by 2, 3, 4, 6, 8, 9 and 12, which makes mental sums easy.

**Does it work for inflation or debt?** Yes. At 3% inflation prices double in about 24 years; a debt growing at 18% doubles in about 4 years.

**Does it work for monthly compounding?** The rule is built for yearly rates. For other compounding, use the exact formula with the yearly equivalent rate, or [[compound-interest]].

**Is the result a promise?** No. Returns change from year to year; this assumes a steady rate.
