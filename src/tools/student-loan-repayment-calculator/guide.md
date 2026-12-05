---
name: Student loan calculator
num: 3206
shelf: money
code: T1187
section: loans
title: "Student loan repayment calculator: standard, IBR and RAP plans compared"
summary: "Compare US federal student loan repayment plans side by side: monthly payment, years, total paid and what is forgiven, including the new Repayment Assistance Plan."
status: live
ads: false
order: 3206
icon: sliders
works: offline
updated: 2026-12-05
related: [loan-payoff-planner, us-paycheck, retirement-planner, mortgage-calculator, roth-vs-traditional]
seoTitle: "Student loan repayment calculator: IBR, RAP, standard"
sources:
  - "Repayment Assistance Plan (up to 10% of adjusted gross income divided by 12, $50 off per dependent, minimum $10 a month, forgiveness after 30 years), Income-Based Repayment (10% or 15% of discretionary income, 20 or 25 years, never more than the 10-year standard payment) and plan changes after 1 July 2026: Federal Student Aid, https://studentaid.gov/announcements-events/one-big-beautiful-bill-act and https://edfinancial.studentaid.gov/Lower-Payment-Options (checked 2026-12-05)"
  - "RAP percentage bands (1% for each $10,000 of income above $10,000, up to 10%) and the principal match of up to $50 a month: Congressional Research Service, The Repayment Assistance Plan in P.L. 119-21, https://www.everycrsreport.com/files/2025-07-31_IF13075_d08bd35bed70265ba5facbc55c4135b864a1f534.html (checked 2026-12-05). The match is modelled as CRS describes it: when a payment cuts the principal by less than $50, the government makes up the difference to $50, never more than the payment. Check the official source."
  - "2026 poverty guideline ($15,960 for one person, $5,680 for each more): HHS ASPE, https://aspe.hhs.gov/topics/poverty-economic-mobility/poverty-guidelines (checked 2026-12-05)"
  - "Standard plan length for new loans by balance (10, 15, 20 and 25 years at $25,000, $50,000 and $100,000) comes from the 2025 law; studentaid.gov says only that terms vary by balance, so these lengths are not confirmed there. Graduated and extended plans are estimates. Rules are changing, so check studentaid.gov."
flow:
  - { icon: wallet, label: "Balance" }
  - { icon: percent, label: "Rate + AGI" }
  - { icon: table, label: "Plans" }
  - { icon: check, label: "Compare" }
---

## What it does

Federal student loan repayment is changing: from 1 July 2026 new loans use either a standard plan with a length that depends on the balance or the Repayment Assistance Plan (RAP), and older plans such as Income-Based Repayment (IBR) are being phased out for new borrowers. This calculator puts the options next to each other so you can see the first monthly payment, years to pay off, total paid and any balance forgiven.

Type your balance, interest rate and income. The tool estimates the standard 10-year plan, the new standard plan, a graduated plan, the extended 25-year plan, IBR and RAP. Income-driven plans use your adjusted gross income, household size and dependents.

Once you pick a plan, see how extra payments change it in the [[loan-payoff-planner]], work out how much you take home in the [[us-paycheck]] tool, and balance debt against saving in the [[retirement-planner]].

## How to use it

1. Type your **balance** and **interest rate** (a weighted average if you have several loans).
2. Type your **AGI**, **household size** and **dependents**.
3. Set your expected **income growth**.
4. Tick the box if you borrowed before 1 July 2014 (IBR then uses 15% and 25 years).
5. Compare the plans in the table and read the notes below it.

## What each plan does

- **Standard**: a fixed payment that pays off the loan; the lowest total interest.
- **Graduated and extended**: lower early payments, more interest later.
- **IBR**: a share of income above 150% of the poverty line, never above the 10-year payment; the rest is forgiven after 20 or 25 years.
- **RAP**: a percent of income (1% to 10%), at least $10, with $50 off per dependent; unpaid interest is not added and forgiveness is after 30 years.

## Worked example

$30,000 at 6.5%, AGI $50,000, one person. The 10-year standard payment is $340.64 and you pay $40,877.27 in total. RAP charges 4% of $50,000, $166.67 a month, for 30 years ($60,000 total) with about $4,899 forgiven (pay held flat). IBR at 10% with a 20-year term costs $217.17 a month.

## FAQs

**Does it cover private loans?** No, federal loans only.

**Is forgiven debt taxed?** It may be. Check the official source.

**Why do my numbers differ from my servicer?** Servicers use exact dates, capitalization and your own certified income. Use this for comparison, not for your bill.
