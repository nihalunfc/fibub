---
name: RMD calculator
num: 4443
shelf: money
code: T2143
section: retirement
title: "RMD calculator: required minimum distribution by age"
summary: "Find your required minimum distribution from your balance and age (IRS Uniform Lifetime Table), see when RMDs start (73 or 75) and the first-year deadline."
seoTitle: "RMD calculator: required minimum distribution"
status: live
ads: false
order: 4335
icon: piggy
works: offline
updated: 2026-12-08
related: [ira-calculator, 401k-calculator, retirement-planner, roth-vs-traditional]
sources:
  - "IRS Publication 590-B, Distributions from Individual Retirement Arrangements, https://www.irs.gov/publications/p590b (opened 2026-12-08: Table III age 73 divisor 26.5, age 75 divisor 24.6 in 2026, and the first RMD may wait until April 1 of the following year; the fetched text stopped before Appendix B, so the rest of the Uniform Lifetime Table is not re-read: check the official source)."
  - "IRS, Retirement plan and IRA required minimum distributions FAQs, https://www.irs.gov/retirement-plans/retirement-plan-and-ira-required-minimum-distributions-faqs (opened 2026-12-08: first RMD for the year you reach 73, delay to April 1 of the next year; the 75 start age for those born in 1960 or later is SECURE 2.0 and was not shown on that page, check the official source)."
  - "Not included: inherited accounts, a spouse more than 10 years younger as sole beneficiary (Joint Life table), working past the start age in a workplace plan, Roth IRAs (no RMD in the owner's life), pre-1987 403(b) amounts."
flow:
  - { icon: calendar, label: "Birth year" }
  - { icon: wallet, label: "Balance" }
  - { icon: calculator, label: "Divide" }
  - { icon: check, label: "RMD" }
---

## What it does

A required minimum distribution (RMD) is the least you must take out of a traditional IRA or workplace retirement plan each year once you reach a set age. It is taxed as income, and missing it brings a tax penalty, so people plan for it. The amount is your balance on 31 December of the year before, divided by a number from the IRS Uniform Lifetime Table that gets smaller as you age. For 2026, age 73 uses 26.5 and age 75 uses 24.6.

The age RMDs start depends on when you were born: 73 if you were born from 1951 to 1959, and 75 if you were born in 1960 or later. This tool works out your age, your RMD, the first-year deadline, and a table of the next years. To plan before that age, see the [[ira-calculator]], the [[401k-calculator]] and the [[retirement-planner]].

## How to use it

1. Type the year you were born.
2. Choose the year of the withdrawal (2026 or later).
3. Type your balance on 31 December of last year, adding together all your traditional IRAs, or the one workplace plan.
4. Type a growth rate for the table, and the age you want the table to reach.
5. Read the RMD, the divisor and the dates; download the table as CSV.

## What each setting does

- **Birth year:** decides your age in the year and when RMDs start.
- **Balance:** the account value at the end of the year before the withdrawal.
- **Growth for the table:** used only for the years below the answer, where each year's RMD comes out and the rest grows.
- **Table up to age:** how far the table runs.

## Worked example

You were born in 1953, so you turn 73 in 2026, and your balance on 31 December 2025 was $500,000. The divisor for age 73 is 26.5, so the RMD is $500,000 / 26.5 = $18,867.92, about 3.77% of the balance. Your first RMD can wait until April 1, 2027, but then your 2027 RMD is also due by December 31, 2027, so you would take two in one year, which can push you into a higher tax bracket.

## FAQs

**Does a Roth IRA have an RMD?** Not while you are alive. A Roth 401(k) no longer does either from 2024, but check the official source for your plan.

**Which table applies?** This tool uses the Uniform Lifetime Table. If your only beneficiary is your spouse and they are more than 10 years younger, a different table gives a smaller RMD, and this tool does not cover it.

**Do I add several IRAs?** Add all traditional IRAs for the balance; you may take the total from any one of them. Workplace plans are worked out one by one.

**Is this tax advice?** No. Check the official source (irs.gov) or ask a tax professional.
