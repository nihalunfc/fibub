---
title: "How TDS on salary is worked out each month, and why it can jump"
seoTitle: "How TDS on salary is worked out each month in India"
summary: "How an employer estimates your year's tax, spreads it over the months left and corrects it after a new declaration or a job change, with a FY 2026-27 example."
tools: [tds-on-salary-calculator, india-income-tax, hra-exemption, epf-calculator]
updated: 2026-12-05
sources:
  - "Slabs, Rs 75,000 / Rs 50,000 standard deduction, Section 87A rebate, surcharge and 4% Health and Education Cess for FY 2026-27: Income Tax Department, Tax rates, https://www.incometaxindia.gov.in/w/tax-rates%E2%80%8B; PIB, Summary of Union Budget 2026-27 (no change to individual slabs; Income-tax Act, 2025 in force from 1 April 2026), https://www.pib.gov.in/PressReleasePage.aspx?PRID=2221416 (figures taken from fibub's India income tax calculator, checked 2026-11-10; no later change known on 2026-12-05). Check the official source."
  - "Employer deduction of tax on salary at the average rate for the year (section 192 of the Income-tax Act, 1961; section 392 of the Income-tax Act, 2025): Income Tax Department, https://www.incometax.gov.in (checked 2026-12-05). Check the official source."
---

TDS, tax deducted at source, is the income tax your employer takes from your salary each month and pays to the government in your name. It is not a separate tax: it is your yearly income tax, collected in instalments. This article explains how an employer arrives at the monthly figure, why it sometimes jumps in the last months of the year, and what you can do to keep it smooth; the TDS on salary calculator does the same sum for FY 2026-27. It is general education, not tax advice. To choose a regime first, compare both in [[india-income-tax]]; if you rent, work out your exempt HRA with [[hra-exemption]] before you declare it.

## What it is

The law (section 192, now section 392 of the Income-tax Act, 2025) asks the employer to deduct tax at the **average rate** on your estimated salary for the year. In practice payroll does four steps:

1. **Estimate the year's income**: salary for the financial year (April to March), plus any other income you have told them about.
2. **Take off deductions** for your regime. The new regime gives a ₹75,000 standard deduction. The old regime gives ₹50,000 plus what you declare: HRA exemption, 80C, 80D, home loan interest, NPS and so on.
3. **Work out the year's tax**: slab tax, minus the section 87A rebate if you qualify, plus any surcharge, plus 4% health and education cess.
4. **Spread what is left**: subtract the TDS already cut this year and divide by the months of salary left.

**Monthly TDS = (tax for the year − TDS already cut) ÷ months left**

The rebate matters a lot in the new regime. If taxable income is ₹12,00,000 or less, the rebate wipes out the tax, so a salary of ₹12,75,000 has no TDS at all. Just above the line, **marginal relief** stops the tax from being more than the income above ₹12 lakh: a salary of ₹12,85,000 (taxable ₹12,10,000) pays ₹10,000 plus cess, ₹10,400 for the year, not the ₹61,500 the slabs alone would give.

Because step 4 divides by the months **left**, any change during the year lands on the remaining months. A late declaration, a raise or a bonus can make March's TDS much bigger or smaller than April's.

## How to use it

1. Type your yearly gross salary and choose the regime your employer uses, and your age group.
2. Add other income only if you have declared it to your employer.
3. In the old regime, open **Declarations** and fill in HRA exemption, 80C, 80D (self and parents), home loan interest and extra NPS.
4. If you joined late, changed jobs or are checking mid-year, set the months of salary left and the TDS already cut.
5. Read the monthly TDS, the year's tax, take-home a month and taxable income, plus the line saying which regime is cheaper.
6. Open the breakdown to see each deduction, then copy the result or download the month table as CSV.

## A worked example

Meera earns **₹14,40,000** a year (₹1,20,000 a month) and stays in the **new regime**.

- Taxable income: 14,40,000 − 75,000 = **₹13,65,000**.
- Slab tax: 5% of ₹4,00,000 (₹20,000) + 10% of ₹4,00,000 (₹40,000) + 15% of ₹1,65,000 (₹24,750) = **₹84,750**. No rebate, as she is above ₹12 lakh and well past the marginal relief zone.
- Cess at 4%: ₹3,390. Tax for the year: **₹88,140**.
- Over 12 months: **₹7,345 TDS a month**; take-home before PF and other deductions about ₹1,12,655.

**Would the old regime help?** She rents (₹1,80,000 HRA exemption) and claims ₹1,50,000 under 80C, ₹25,000 under 80D and ₹50,000 of extra NPS. Old-regime taxable income is ₹9,85,000 and the tax is **₹1,13,880**: the new regime is still cheaper by ₹25,740. Add ₹2,00,000 of home loan interest and the old regime drops to ₹72,280, now cheaper by ₹15,860.

**Mid-year catch-up.** Suppose only ₹40,000 has been cut by the end of September. With 6 months left, payroll needs (88,140 − 40,000) ÷ 6 = **₹8,023** a month from October.

## Checked with the tools

Every figure was run through the tool's own maths (`src/lib/money/tds-salary.ts`, which calls `src/lib/money/india-income-tax.ts`) in Node with `tds()`: ₹88,140 and ₹7,345 for the new regime, ₹1,13,880 and ₹72,280 for the two old-regime cases, ₹8,023 for the catch-up, and ₹0 and ₹10,400 for the two rebate examples.

## Where it is used

- **Checking a payslip**: if your TDS is far from the estimate, ask payroll which income and declarations they used.
- **Choosing a regime at the start of the year**: employers ask in April; this shows the monthly effect of each choice.
- **Changing jobs**: give the new employer your income and TDS so far (Form 12B), or set them here, to avoid too little tax in total.
- **Planning investments**: proof submitted in January changes the last three months' TDS; [[epf-calculator]] shows what your PF adds to 80C.

## Common mistakes

- **Not telling a new employer about the old job.** Each employer applies the rebate and lower slabs again, so too little is deducted and a bill arrives when you file.
- **Declaring but not proving.** In the old regime, missing proof by the deadline means the deductions are dropped and the last months' TDS jumps.
- **Forgetting other income.** Interest and rent are taxable too. If you do not declare them, pay advance tax or expect to pay when filing.
- **Reading TDS as the final tax.** Your return decides the final figure; extra TDS comes back as a refund.

## Questions people ask

**Why did my TDS rise in January?** Usually because investment proofs fell short of declarations, or because a bonus or raise was added.

**Can I ask for less TDS now and pay later?** Not as a choice. The employer must deduct on the estimate; giving correct declarations is the way to get it right.

