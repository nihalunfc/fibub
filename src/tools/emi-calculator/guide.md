---
name: EMI calculator
num: 3126
shelf: money
code: T1107
section: loans
title: "EMI calculator: monthly loan payment, total interest and prepayment savings"
summary: "Work out the monthly EMI, total interest and a full amortisation schedule for any loan. Try part prepayments, one-off or yearly, and see the interest you save and whether to cut the EMI or the tenure."
status: live
ads: false
order: 3126
icon: sliders
works: offline
updated: 2026-12-05
related: [loan-comparison, loan-payoff-planner, car-loan, mortgage-calculator, home-loan-prepayment-calculator, home-loan-eligibility]
sources:
  - "The EMI formula is the standard reducing-balance loan formula (EMI = P r (1+r)^n / ((1+r)^n - 1)). fibub's own arithmetic; prepayment handling follows how banks apply a part payment to the outstanding principal. Your lender's statement is the final word: check the official source."
flow:
  - { icon: coin, label: "Loan" }
  - { icon: sliders, label: "Prepay" }
  - { icon: chart, label: "Schedule" }
  - { icon: download, label: "Save" }
---

## What it does

An EMI (equated monthly instalment) is the fixed amount you pay each month on a loan. This calculator takes the amount, the yearly interest rate and the length, and shows the EMI, the total interest over the whole loan, the total you pay back and a month-by-month or year-by-year schedule of how each payment splits into interest and principal.

You can also test part prepayments: a one-off lump sum, a yearly top-up, or both, and choose what happens next. "Cut tenure" keeps your EMI and ends the loan sooner; "lower the EMI" keeps the end date and shrinks the monthly payment. It shows the interest you save and draws the balance falling, with and without prepayments. Compare lenders with [[loan-comparison]], or plan paying a loan off early with [[loan-payoff-planner]].

## How to use it

1. Pick a currency, type the loan amount, the interest rate per year and the length (in years or months). The answer shows straight away.
2. Open "Part prepayments" to add a one-off amount and the EMI number after which you pay it, and/or a yearly amount that repeats every 12 EMIs from a start month.
3. Switch the schedule between Yearly and Monthly, copy the result, or download the schedule as a CSV file for a spreadsheet.

## What each setting does

- **Interest rate**: the yearly rate. The calculator uses one twelfth of it each month on what you still owe (reducing balance). A rate of 0 works: you just repay the amount in equal parts.
- **Cut tenure**: after a prepayment the EMI stays the same, so the loan ends earlier. This usually saves the most interest.
- **Lower the EMI**: after a prepayment the EMI is recalculated for the remaining months, so the end date stays and the monthly burden falls.
- **Yearly prepayment**: paid every 12 EMIs starting from the month you choose, for as long as the loan runs.

## Worked example

A loan of 10,00,000 at 8.5% a year for 20 years has an EMI of 8,678.23. Over 240 months you pay 20,82,775.76 in total, of which 10,82,775.76 is interest. If you prepay 1,00,000 after the 12th EMI and keep the EMI, the loan ends after 192 months (16 years) instead of 240, and total interest drops to 7,62,037.61, a saving of 3,20,738.15.

## FAQs

**Why is so much of the early EMI interest?** Interest is charged on the balance you owe, which is highest at the start. Each payment first covers that month's interest, and the rest reduces the loan. That is why prepaying early saves the most.

**Does it match my bank's figure?** Usually to within a few units. Banks may round the EMI, count days instead of months, add processing fees or change a floating rate over time. Use your lender's schedule as the final word.

**Does this include fees or insurance?** No. Add them yourself if you want the full cost.

**Is my data sent anywhere?** No. Everything is worked out in your browser and nothing is stored.
