---
name: PTO calculator
num: 4222
shelf: money
code: T1922
section: pay
title: "PTO accrual calculator: your paid time off balance on a future date"
summary: "Enter your accrual rate, pay schedule and balance to see how much paid time off you will have on any future date, with a cap, carry-over limit and days."
seoTitle: "PTO accrual calculator: future balance, cap, carry-over"
seoDescription: "Work out how much paid time off you will have on a future date from your accrual rate, pay periods, cap and year-end carry-over, in hours and days. Free."
status: live
ads: false
order: 4222
icon: calendar
works: offline
updated: 2026-12-08
related: [timesheet, vacation-pay-calculator, hourly-salary]
sources:
  - "Standard arithmetic on the rule you type in (hours per pay period, or hours earned per hours worked). Employers set their own policies, so there are no outside rates; some jurisdictions regulate carry-over, payout and use-it-or-lose-it rules: check your handbook and the official source for your state or province. Pay periods are counted every 365.25 divided by periods-a-year days from the balance date, an approximation. Not confirmed against any official page 2026-12-08."
flow:
  - { icon: sliders, label: "Rate" }
  - { icon: calendar, label: "Dates" }
  - { icon: calculator, label: "Balance" }
  - { icon: download, label: "CSV" }
---

## What it does

Paid time off (PTO) usually builds up a little each pay period, so it is hard to know what you will have by the date of a trip, a leave or the end of the year. Enter how you earn it, your pay schedule, today's balance and a future date. The tool counts the pay periods in between, adds the hours, applies any cap on your balance and any year-end carry-over limit, subtracts time you plan to take, and shows the answer in hours and in work days.

You can also see the balance after every pay period and download it as a CSV. To check your pay for the time off, use the [[vacation-pay-calculator]]; to track the hours you actually work, use the [[timesheet]].

## How to use it

1. Pick how you earn PTO: a set number of hours each pay period, or hours earned per hours worked (for example 1 hour for every 30 worked).
2. Choose how often you are paid and type your balance and its date, then the date to work out.
3. Set the hours in a work day to convert hours to days.
4. Open **Limits** to add a cap, a carry-over limit or time you plan to take.

## What the limits do

- **Cap**: you stop earning once your balance reaches it. Hours you would have earned beyond it are shown as lost.
- **Carry-over**: on each 1 January, hours above the limit disappear.
- **Time you plan to take**: subtracted from the end balance.

## Worked example

You have 20 hours and earn 4 hours every two weeks. From 8 December 2026 to 30 June 2027 there are 14 pay periods: 20 + 14 x 4 = 76 hours, or 9.5 eight-hour days. With a cap of 50 hours you would stop at 50 and lose 26 hours of accrual. With 100 hours and a carry-over limit of 40, the pay date on 5 January 2027 trims the balance to 40 first, ending at 92.

## FAQs

**Is it exact to my payslip?** No. Your payroll may accrue on different dates or by hours actually worked, so treat it as an estimate.

**What if I earn by hours worked?** Pick the second option: the tool turns your weekly hours into an amount for each pay period.

**Is my data stored?** No. Nothing leaves this page.
