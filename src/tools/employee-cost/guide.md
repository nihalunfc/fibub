---
name: Employee cost
num: 3510
shelf: money
code: T1410
section: small-business
title: "Employee Cost: the real cost of hiring someone, with payroll taxes and benefits"
summary: "Add employer payroll taxes and benefits to a salary to see the real yearly, monthly and hourly cost of a hire, with editable example rates for Canada, the US, the UK and India."
status: live
ads: false
order: 3510
icon: wallet
works: offline
updated: 2026-12-07
related: [salary-breakdown, hourly-salary, cash-runway]
sources:
  - "Canada Revenue Agency (CPP and EI rates and maximums); IRS Publication 15 and state agencies (FICA, FUTA, SUTA); GOV.UK (employer National Insurance and pension thresholds); EPFO (EPF and EDLI rates). Presets are examples checked 2026-12-07. Check the official source for the rates that apply to you."
flow:
  - { icon: wallet, label: "Salary" }
  - { icon: percent, label: "Add costs" }
  - { icon: clock, label: "Per hour" }
  - { icon: copy, label: "Copy" }
---

## What it does

A salary is not what a hire costs. The employer also pays payroll taxes, pension, insurance and other benefits, and the person is not at work during leave and holidays. This tool adds all of that up to show the real yearly cost, the monthly cost, and the cost per hour actually worked.

Every cost is a line you can edit, as a percent of pay or as a fixed yearly amount, with an optional amount of pay that is not charged and a limit above which nothing is charged. Pick an example to start. See what the employee takes home with [[salary-breakdown]], convert pay to hours with [[hourly-salary]], and check your cash with [[cash-runway]].

## How to use it

1. Type the yearly salary, hours per week, paid weeks and weeks away.
2. Pick an example country, or start blank.
3. Edit any line so it matches your own situation, and add lines for health cover, pension, or bonuses.
4. Read the total cost and the cost per hour worked.

## What each setting does

- **% of pay**: the employer share of a tax or benefit, charged on the salary.
- **Pay not charged up to**: a first slice of pay that is skipped (for example the Canada CPP exemption or the UK secondary threshold).
- **Charged up to**: the limit above which the rate stops applying (a wage base or maximum). 0 means no limit.
- **Fixed per year**: a flat yearly amount such as insurance.

The examples are federal or national only. Provincial, state and local payroll taxes, workers' compensation and sector rules are not included, and every rate changes over time. Check the official source before relying on any number.

## Worked example

Salary 60,000 on the US example, with 6,000 a year of health insurance. Social Security 6.2% = 3,720, Medicare 1.45% = 870, FUTA 0.6% of the first 7,000 = 42, the state unemployment placeholder 2.7% of the first 9,000 = 243. Extras total 10,875 (18.1%), so the cost is 70,875.

At 40 hours a week for 52 paid weeks less 4 weeks away, the person works 1,920 hours, so each hour costs 36.91 against a salary of 31.25 an hour.

## FAQs

**Are these the current rates?** They are examples checked on 2026-12-07 and may be out of date or differ for you. Edit them or check the official source.

**Are contractors the same?** No. Contractors usually do not trigger employer payroll taxes, but rules for classifying them are strict.

**Why divide by hours worked and not hours paid?** Leave and holidays are paid but produce no work, so the cost of an hour of real work is higher.

**Where is the employee's side of the taxes?** Not here. This is the employer's cost only.

**Is anything saved or sent?** No. Edits last only until you leave the page.
