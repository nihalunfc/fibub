---
name: Student loan
num: 3210
shelf: money
code: T1191
section: loans
title: "UK student loan calculator: monthly deduction, years to write-off"
summary: "See what Plan 1, 2, 4, 5 or a Postgraduate Loan takes from your pay each month, how much you repay in total with pay rises, and when the rest is written off."
seoTitle: "UK student loan calculator: Plan 1, 2, 4, 5 and PG 2026/27"
status: live
ads: false
order: 3210
icon: calculator
works: offline
updated: 2026-12-05
related: [uk-income-tax, uk-pension-relief, loan-payoff-planner, college-savings-529]
sources:
  - "Repayment thresholds for 2026/27 (Plan 1 £26,900, Plan 2 £29,385, Plan 4 £33,795, Plan 5 £25,000 a year, 9% of pay above; Postgraduate Loan £21,000, 6%): GOV.UK, Repaying your student loan, https://www.gov.uk/repaying-your-student-loan/what-you-pay (checked 2026-12-05). Check the official source."
  - "Interest from 1 September 2026 (RPI 4.1%; Plan 2 and Postgraduate Loan capped at 6%): GOV.UK, Student loans interest rates and repayment threshold announcement, https://www.gov.uk/government/news/student-loans-interest-rates-and-repayment-threshold-announcement--7 (checked 2026-12-05). The page does not give Plan 2's income bands, so the interest box is yours to set; the default for Plan 2 is the lowest rate, 4.1%."
  - "Write-off: GOV.UK, https://www.gov.uk/repaying-your-student-loan/when-your-student-loan-gets-written-off-or-cancelled (checked 2026-12-05): Plan 1 after 25 years, Plan 2 and Postgraduate after 30, Plan 4 after 30, Plan 5 after 40, counted from the April you were first due to repay. Older Plan 1 and Plan 4 loans can be written off at 65; this tool does not model that. Plan 1's threshold rises to £28,005 from April 2027, which the tool does not apply unless you raise the thresholds box."
flow:
  - { icon: pencil, label: "Loan" }
  - { icon: wallet, label: "Salary" }
  - { icon: curve, label: "Repay" }
  - { icon: check, label: "Write-off" }
---

## What it does

Pick your plan, type your balance and salary and the calculator shows how much comes out of your pay each month, how long you keep repaying, how much you repay altogether, and how much is written off at the end. It steps month by month: interest is added, then 9% (6% for a Postgraduate Loan) of your pay above the threshold is taken, until the balance reaches zero or the write-off date arrives.

Student loan repayments depend only on what you earn, not on what you borrowed, so many people repay less than the balance. You can also add a Postgraduate Loan, which is repaid alongside. Your pay after tax is in [[uk-income-tax]], and pension choices that lower pay for the loan are in [[uk-pension-relief]].

## How to use it

1. Choose your plan and type the balance and your yearly salary.
2. Set a yearly pay rise (3% is a typical guess).
3. Open More options to change the interest rate, how fast thresholds rise, or how many years you have already repaid.
4. Read the monthly figure, the total, the years and the amount written off. "Copy result" copies one line.

## What each setting does

- **Interest rate**: added each month to the balance. It fills in the 4.1% RPI figure and 6% for a Postgraduate Loan; Plan 2 is anywhere from 4.1% to 6%, so try both.
- **Pay rise**: your salary grows by this each year.
- **Thresholds rise**: the plan thresholds usually go up each year; 3% is a guess, and 0 freezes them at 2026/27.
- **Years already repaying**: shortens the time left before write-off.

## Worked example

A Plan 2 loan of £45,000 on £40,000 a year: 9% of (£40,000 minus £29,385) is £955.35 a year, which is £79.61 a month. With 3% pay rises and thresholds rising 3% too, 4.1% interest outruns repayments and the loan is never cleared: about £45,000 is repaid over 30 years and about £72,000 is written off. A Plan 5 loan of £10,000 on £60,000 loses £262.50 a month and is cleared in about 3.6 years if pay stays flat. Add a £11,000 Postgraduate Loan and a further 6% of (£60,000 minus £21,000), £195 a month, comes off too.

## FAQs

**Does the loan count as debt for a mortgage?** Lenders see the monthly deduction as lower pay, not as a debt. Ask your lender.

**Will overpaying help?** For many people it only raises what they repay, because the balance is written off anyway. Work out whether you would clear it first.

**Why is my figure different?** Real interest changes on dates, pay changes month to month, and thresholds are set each year.
