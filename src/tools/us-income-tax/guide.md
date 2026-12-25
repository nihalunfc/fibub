---
name: US income tax
num: 4320
shelf: money
code: T2020
section: income-tax
title: "US federal income tax calculator 2026: brackets, refund or amount owed"
summary: "Estimate your 2026 US federal income tax by filing status: standard deduction, tax bracket by bracket, marginal and effective rate, and refund or amount owed."
seoTitle: "US income tax calculator 2026: free federal estimate"
status: live
ads: false
order: 4320
icon: calculator
works: offline
updated: 2026-12-08
related: [us-paycheck, self-employment-tax-calculator, uk-income-tax, hsa-calculator, tax-document-checklist]
sources:
  - "2026 federal brackets (single, married filing jointly, head of household, married filing separately), standard deduction (16,100 single or married filing separately, 32,200 joint, 24,150 head of household) and extra 1,650 (2,050 if single or head of household) for each person 65 or older or blind: IRS Rev. Proc. 2025-32, https://www.irs.gov/pub/irs-drop/rp-25-32.pdf (checked 2026-12-08)"
  - "Child tax credit 2,200 a child, reduced 50 for each 1,000 over 200,000 (400,000 joint): same figures as the US paycheck calculator, IRS (checked 2026-11-10; not re-opened on 2026-12-08, check the official source)"
  - "Not included: the 2025 law's new deductions for seniors, tips and overtime, which the IRS page opened did not describe; other credits; capital gains rates; AMT; self-employment tax; state tax."
flow:
  - { icon: wallet, label: "Income" }
  - { icon: flag, label: "Status" }
  - { icon: calculator, label: "Brackets" }
  - { icon: coin, label: "Refund?" }
---

## What it does

US income tax is worked out in layers. Part of your income is taxed at 10%, the next part at 12%, then 22% and so on, so a raise never makes you take home less. This calculator works out your tax for the 2026 tax year (the return you file in early 2027). It takes your wages and other income, subtracts adjustments such as a pre-tax 401(k), subtracts the larger of the standard deduction and your itemized deductions, and then applies the 2026 brackets for your filing status.

It then shows the tax in each bracket, your **marginal rate** (what the next dollar costs) and your **effective rate** (the average), and compares the answer with the tax already withheld from your pay to show a likely refund or amount owed. It is an estimate: it covers ordinary income only, so self-employment tax, capital gains and extra credits are not in it. Check the official source (irs.gov) before filing.

For what lands in your bank account each payday, use the [[us-paycheck]] calculator; if you work for yourself, the [[self-employment-tax-calculator]] covers the extra tax; and to compare with another country, try the [[uk-income-tax]] calculator.

## How to use it

1. Choose your filing status.
2. Type your yearly wages and any other taxable income.
3. Add pre-tax 401(k), IRA or HSA money, itemized deductions if you have more than the standard amount, and the number of children under 17.
4. Type the tax withheld (box 2 of your W-2) to see the refund or amount owed.

## What each setting does

- **Filing status**: picks the bracket table and the standard deduction (16,100 single, 32,200 joint, 24,150 head of household).
- **Pre-tax contributions**: lower your taxable income, so they save tax at your marginal rate.
- **Itemized deductions**: used only if larger than the standard deduction.
- **65 or older or blind**: adds an extra 1,650 each to the standard deduction (2,050 if single or head of household).
- **Children**: a 2,200 credit each, which cuts the tax itself.

## Worked example

A single person earns 80,000 with 10,000 withheld. Standard deduction 16,100 leaves **63,900** taxable. Tax is 10% of 12,400 (1,240), plus 12% of the next 38,000 (4,560), plus 22% of the remaining 13,500 (2,970): **8,770**. The marginal rate is 22% but the effective rate is 13.7% of taxable income and 11.0% of all income. With 10,000 withheld, the refund is about **1,230**.

## FAQs

**Why is my effective rate lower than my bracket?** Only the income inside the top bracket is taxed at that rate; the rest was taxed at lower rates.

**Does this include state tax?** No. Use the [[us-paycheck]] calculator for some states.

**Is it filing advice?** No. It is an estimate; check the official source or a tax preparer.
