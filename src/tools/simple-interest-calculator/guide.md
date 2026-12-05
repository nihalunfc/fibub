---
name: Simple interest
num: 3126
shelf: money
code: T1107
section: interest
title: "Simple interest calculator: find interest, principal, rate or time"
summary: "Work out simple interest, or solve backwards for the principal, the rate or the time (in days, months or years), and compare the result with compound interest."
status: live
ads: false
order: 3126
icon: sliders
works: offline
updated: 2026-12-05
related: [compound-interest, fd-calculator, loan-comparison]
sources:
  - "Simple interest formula I = P × R × T ÷ 100 (R a yearly percentage, T in years) and the compound formula A = P(1 + r/n)^(nT) are standard; the arithmetic is fibub's own. Days are counted as 365 to a year. Banks and lenders may count days differently: check the official source or your own loan or deposit terms."
flow:
  - { icon: coin, label: "Pick unknown" }
  - { icon: calculator, label: "Fill three" }
  - { icon: chart, label: "Result" }
  - { icon: scale, label: "Compound" }
---

## What it does

Simple interest is charged only on the original amount (the principal), so it grows by the same sum every year. This calculator uses the formula I = P × R × T ÷ 100 and lets you solve for any one of its four parts: the interest, the principal, the rate or the time. Fill in the other three and the answer appears at once, with the working shown.

Below the answer it compares the same money and time under compound interest, where interest is added to the balance and earns interest itself, so you can see how much compounding adds. For deeper compound sums use [[compound-interest]], for fixed deposits use [[fd-calculator]], and for loans compare offers with [[loan-comparison]].

## How to use it

1. Choose what to work out from the first box.
2. Fill the other three boxes. Pick years, months or days for the time.
3. Read the result, the total at the end, and the compound comparison. Pick how often the compound interest is added (yearly, half-yearly, quarterly or monthly).

## What each setting does

- **Work out**: the box you are solving for turns dashed and fills itself in.
- **Time unit**: months are one twelfth of a year and days one 365th. When you solve for time, the answer also shows in years, months and days.
- **Compounded**: how often compound interest is added; more often means slightly more.

## Worked example

Lend 1,000 at 6% a year for 5 years. Simple interest is 1,000 × 6 × 5 ÷ 100 = 300, so you end with 1,300. Compounded yearly it would be 1,338.23, which is 38.23 more. Going backwards: interest of 300 on 1,000 over 5 years means a rate of 6%; with a 6% rate and 5 years it means a principal of 1,000; and with 6% on 1,000 it takes 5 years.

## FAQs

**When is simple interest used?** Many short loans, some car and personal loans, and school problems. Most savings accounts and credit cards use compound interest.

**How are days counted?** As 365 to a year here. Some lenders use 360 or the actual days: check your terms.

**Why does the tool say the time cannot be worked out?** Time needs a principal and a rate above zero, otherwise any time would give no interest.

**Does anything get uploaded?** No. All sums happen in your browser.
