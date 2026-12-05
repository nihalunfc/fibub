---
title: "How the Canada Child Benefit is calculated: maximums, income steps and reduction rates"
seoTitle: "How the Canada Child Benefit is calculated (2026-27)"
summary: "The Canada Child Benefit formula in plain words: the maximum per child, the two income steps, why the cut depends on family size, and the disability top-up."
tools: [canada-child-benefit-calculator, gst-hst-credit-calculator, canada-income-tax, resp-calculator]
updated: 2026-12-05
sources:
  - "CCB amounts for July 2026 to June 2027 (up to $8,157 a year per child under 6, $6,883 for 6 to 17; income thresholds $38,237 and $82,847; reduction rates 7%, 13.5%, 19%, 23% and the second-step amounts $3,123 + 3.2%, $6,022 + 5.7%, $8,476 + 8%, $10,260 + 9.5%): Canada Revenue Agency, Canada child benefit: How much you can get, https://www.canada.ca/en/revenue-agency/services/child-family-benefits/canada-child-benefit/how-much.html (checked 2026-12-05)."
  - "Child Disability Benefit (up to $3,480 a year per eligible child; reduced by 3.2% for one child, 5.7% for two or more, of income over $82,847): Canada Revenue Agency, Child disability benefit, https://www.canada.ca/en/revenue-agency/services/child-family-benefits/child-disability-benefit.html (checked 2026-12-05). Check the official source."
---

The Canada Child Benefit (CCB) is a tax-free monthly payment from the Canada Revenue Agency (CRA) to families raising children under 18. It is one formula applied to three facts: your family's income, the number of children and their ages. This article walks through that formula, explains why the benefit falls in two steps as income rises, and shows how the Child Disability Benefit sits on top; the CCB calculator does the arithmetic for July 2026 to June 2027. It is general information, not tax advice: check the official source. The same tax return also sets your [[gst-hst-credit-calculator|GST/HST credit]], and [[canada-income-tax]] shows the tax side of the same income.

## What it is

**Step 0: the maximum.** Each child earns a maximum yearly amount: **$8,157** for a child under 6 and **$6,883** for a child aged 6 to 17. Add them up for the family's maximum.

**Which income.** The CRA uses **adjusted family net income** (AFNI): your net income plus your spouse's or common-law partner's, from line 23600 of each return, with small adjustments. The payment year runs from July to June and uses the income of the calendar year before, so July 2026 to June 2027 uses 2025 income.

**Step 1: the first reduction.** Income up to **$38,237** gets the full maximum. Between $38,237 and **$82,847**, the benefit is cut by a percentage of the income above $38,237. The percentage depends on the number of children:

| Children | Step 1 rate | Step 2 |
|---|---|---|
| 1 | 7% | $3,123 + 3.2% of income over $82,847 |
| 2 | 13.5% | $6,022 + 5.7% |
| 3 | 19% | $8,476 + 8% |
| 4 or more | 23% | $10,260 + 9.5% |

**Step 2: the second reduction.** Above $82,847, the cut is the full step 1 cut for the whole band (for example 19% × $44,610 ≈ $8,476 for three children) plus a smaller percentage of income over $82,847.

**Reduction = rate₁ × (AFNI − $38,237)** for incomes between the two thresholds, and **fixed amount + rate₂ × (AFNI − $82,847)** above.

Why the rates rise with the number of children: a larger family has a larger maximum, so a steeper cut is needed to phase it out over a similar income range. The benefit never goes below zero.

**Child Disability Benefit (CDB).** For each child who qualifies for the disability tax credit, up to **$3,480** a year is added. It is not touched by step 1, and above $82,847 it is cut by 3.2% of the extra income (one such child) or 5.7% (two or more).

## How to use it

1. Type your adjusted family net income for 2025.
2. Enter the number of children under 6 and aged 6 to 17.
3. If any child qualifies for the disability tax credit, enter how many.
4. Read the monthly and yearly CCB, the amount of the reduction, and the income at which your CCB would reach zero.
5. Read the per-child share and the CDB line, then scan the table of other incomes.
6. Press **Copy result** or download the table as CSV.

## A worked example

The Okafor family has a 2025 family income of **$95,000** and three children: one aged 4 and two aged 9 and 12. The 12-year-old qualifies for the disability tax credit.

- Maximum: $8,157 + 2 × $6,883 = **$21,923** a year.
- Income is above $82,847, so step 2 applies for three children: $8,476 + 8% × ($95,000 − $82,847) = $8,476 + 8% × $12,153 = **$9,448.24**.
- CCB: $21,923 − $9,448.24 = **$12,474.76** a year, or **$1,039.56 a month**.
- CDB: $3,480 − 3.2% × $12,153 = **$3,091.10** a year.
- Together: **$15,565.86** a year, about **$1,297.16 a month**.

**What a raise does.** At $96,000 the CCB falls by $80 and the CDB by $32, so $112 of each extra $1,000 is lost: an 11.2% claw-back on top of income tax. At $45,000 they would get $20,638.03 of CCB and the full $3,480 CDB. Their CCB only runs out at about **$250,935**.

## Checked with the tools

The numbers above were run through the calculator's own maths (`src/lib/money/ccb.ts`) in Node: `ccb()` returned the reduction, yearly and monthly CCB and CDB for $95,000, $96,000 and $45,000, and `zeroPoint()` returned $250,935. We also checked that each second-step fixed amount equals the step 1 rate times the $44,610 band ($3,123, $6,022, $8,476 and $10,260 after rounding), which is why the formula has no jump at $82,847.

## Where it is used

- **Budgeting**: knowing the July amount helps plan the year; the payment changes every July.
- **Returning to work or a raise**: the claw-back rate shows what part of extra income the family keeps.
- **Separation and shared custody**: with equal custody, each parent gets half of what they would get with full custody, based on their own household income.
- **Saving for school**: many families put part of the CCB into an RESP; the [[resp-calculator]] shows what that grows to.

## Common mistakes

- **Not filing a return.** Both partners must file every year, even with no income, or payments stop.
- **Using this year's income.** The benefit uses last year's income, so a pay cut shows up only from the next July.
- **Forgetting the birthday switch.** A child moves from the under-6 to the 6-to-17 amount the month after turning 6.
- **Expecting provincial money here.** Provinces add their own child benefits, paid with the CCB; they are not in this estimate.

## Questions people ask

**Does RRSP saving raise my CCB?** Yes. RRSP contributions lower net income, which lowers AFNI.

**Is the CCB counted as income?** No. It is tax-free, so you do not report it on your return.

**Can newcomers get it?** Yes, once resident and eligible; the CRA needs income for the period before arrival. Check the official source.
