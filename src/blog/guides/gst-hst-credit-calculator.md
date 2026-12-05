---
title: "How the GST/HST credit is calculated: base amounts, the single supplement and the income cut"
seoTitle: "How the GST/HST credit is calculated (2026-27)"
summary: "The GST/HST credit (now the Canada Groceries and Essentials Benefit) explained: adult and child amounts, the single supplement, the 5% cut and Ontario's credit."
tools: [gst-hst-credit-calculator, canada-child-benefit-calculator, canada-income-tax, ei-calculator]
updated: 2026-12-05
sources:
  - "Amounts for July 2026 to June 2027 ($445 individual, $445 spouse or first child of a single parent, $234 per child, $234 more for a single person phased in at 2% over $11,564, reduction from $46,432) and the payments chart: Canada Revenue Agency, Canada Groceries and Essentials Benefit (formerly the GST/HST credit), https://www.canada.ca/en/revenue-agency/services/child-family-benefits/canada-groceries-essentials-benefit/how-much/payment-amounts.html and .../how-much/payments-chart.html (checked 2026-12-05). The 5% reduction rate is not printed on those pages; it is the rate that reproduces every example amount in the CRA payments chart."
  - "Ontario Sales Tax Credit (up to $378 for each adult and child; reduced by 4% of income over $29,047 for a single person with no children, $36,309 for others), and how the Ontario Trillium Benefit is paid: Canada Revenue Agency, Province of Ontario / Ontario Trillium Benefit, https://www.canada.ca/en/revenue-agency/services/child-family-benefits/provincial-territorial-programs/province-ontario.html (checked 2026-12-05). The ontario.ca pages (https://www.ontario.ca/page/ontario-trillium-benefit) could not be opened for this check. Check the official source."
---

The GST/HST credit gives back part of the sales tax that people with low and modest incomes pay on everyday spending. In 2026 the Canada Revenue Agency (CRA) renamed it the **Canada Groceries and Essentials Benefit**, but most people still search for the old name, and the sum is built the same way. This article explains the pieces of that sum (amounts for adults and children, the extra amount for single people, and the cut as income rises) and Ontario's matching sales tax credit; the GST/HST credit calculator puts them together for July 2026 to June 2027. It is general information, not tax advice: check the official source. Families with children should also look at the [[canada-child-benefit-calculator|Canada Child Benefit]], which uses the same income figure, and anyone between jobs at the [[ei-calculator]].

## What it is

The credit is worked out once a year from your tax return (and your spouse's or partner's), then paid in four parts: July, October, January and April. The July 2026 to June 2027 amounts use 2025 **adjusted family net income** (AFNI): both partners' net incomes, line 23600, with small adjustments.

**1. The base amounts.** Each piece is a fixed yearly amount:

- **$445** for you.
- **$445** for a spouse or common-law partner, or, for a single parent, for the first child.
- **$234** for each child under 19.

**2. The single supplement.** A single person with no children can get up to **$234** more, but it builds up with income: 2% of income above **$11,564**, until it reaches $234 at $23,264.

**3. The income cut.** Above **$46,432**, the credit falls by **5%** of the income over that line until it reaches zero. The CRA does not print the 5% rate on its pages; it is the rate that reproduces every amount in the CRA's own payments chart (for example, a single parent with one child at $50,000 gets $945.60).

**Credit = base amounts (+ supplement) − 5% × (AFNI − $46,432), never below 0.**

**Ontario Sales Tax Credit.** Ontario adds up to **$378** for each adult and child, cut by 4% of income over $29,047 for a single person with no children, or $36,309 for everyone else. It is one of three parts of the Ontario Trillium Benefit; the other two depend on rent, property tax and energy costs, so the calculator does not estimate them.

## How to use it

1. Type your 2025 family income.
2. Choose single or married or common-law, and the number of children under 19.
3. Choose Ontario if you live there, to add the Ontario Sales Tax Credit.
4. Read the yearly amount, each quarterly payment, and the most your family could get.
5. Check the table of other incomes to see where the cut starts and ends.
6. Press **Copy result** or download the table.

## A worked example

**Leila, a single parent in Ontario** with one child and a 2025 income of **$48,000**.

- Base: $445 (Leila) + $445 (first child, as a single parent) + $234 (the child) = **$1,124**.
- Cut: 5% × ($48,000 − $46,432) = 5% × $1,568 = **$78.40**.
- Credit: **$1,045.60** a year, or **$261.40** each quarter.
- Ontario Sales Tax Credit: 2 people × $378 = $756, minus 4% × ($48,000 − $36,309) = $467.64, leaves **$288.36** a year.
- Her federal credit runs out at $46,432 + $1,124 ÷ 0.05 = **$68,912**.

**Tom, a single student in Ontario** with no children and an income of **$15,000**.

- Base: $445. Supplement: 2% × ($15,000 − $11,564) = 2% × $3,436 = **$68.72**.
- Credit: **$513.72** a year, $128.43 a quarter. No cut, as he is below $46,432.
- Ontario Sales Tax Credit: the full **$378**, as he is below $29,047.

## Checked with the tools

Both examples were run through the calculator's own maths (`src/lib/money/gst-credit.ts`) in Node with `gstCredit()`, which returned the amounts above to the cent. We then compared the tool with the CRA payments chart on canada.ca on 2026-12-05: a married couple with one child at $48,000 ($1,045.60), a single parent with one child at $50,000 ($945.60) and a single person at $15,000 ($513.72) all match.

## Where it is used

- **Students and first jobs**: a low income in your first years still earns the credit, but only if you file.
- **Newcomers**: you can apply in your first year in Canada, before you have a full Canadian return.
- **Planning a raise or extra shifts**: above $46,432, five cents of each extra dollar goes from the credit.
- **Building a full benefits picture** with the Canada Child Benefit and [[canada-income-tax]].

## Common mistakes

- **Not filing because income was low.** No return means no credit, even with zero income.
- **Forgetting a partner's income.** The credit uses family income, so both returns must be filed and counted.
- **Counting a child who has turned 19.** Only children under 19 count, so the family amount drops after a 19th birthday.
- **Expecting the Ontario energy and property credit here.** It depends on rent or property tax; claim it on your Ontario form.

## Questions people ask

**Why did my payment change in July?** The year resets every July using the previous year's income and family.

**Does a change in marital status matter?** Yes. Tell the CRA, as it changes both the amounts and the income used.

**Is the credit taxable?** No. It is tax-free and you do not report it.
