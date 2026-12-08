---
title: "How the Canada Child Benefit is calculated: maximums, income steps and reduction rates"
seoTitle: "How the Canada Child Benefit is calculated (2026-27)"
summary: "The Canada Child Benefit formula in plain words: the maximum per child, the two income steps, why the cut depends on family size, and the disability top-up."
tools: [canada-child-benefit-calculator, gst-hst-credit-calculator, canada-income-tax, resp-calculator]
updated: 2026-12-07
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

The chart runs the same `ccb()` for the Okafor family at every income from $0 to $260,000. The benefit is flat, falls fastest between the two thresholds (19% for three children), then more slowly (8%) above $82,847, with no jump at either threshold.

<!-- fig:curve -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 288" role="img" aria-label="For one child under 6 and two aged 6 to 17, the CCB is the full $21,923 up to $38,237, $12,475 at $95,000 and zero at about $250,935. The disability top-up stays at $3,480 until $82,847." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>The Okafor family: yearly benefit by family income</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">The Okafor family: yearly benefit by family income</text><line x1="58" x2="546" y1="242" y2="242" style="stroke:var(--line)"/><text x="52" y="246" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="202" y2="202" style="stroke:var(--line)"/><text x="52" y="206" text-anchor="end" style="fill:var(--muted)">5e+3</text><line x1="58" x2="546" y1="162" y2="162" style="stroke:var(--line)"/><text x="52" y="166" text-anchor="end" style="fill:var(--muted)">1e+4</text><line x1="58" x2="546" y1="122" y2="122" style="stroke:var(--line)"/><text x="52" y="126" text-anchor="end" style="fill:var(--muted)">1.5e+4</text><line x1="58" x2="546" y1="82" y2="82" style="stroke:var(--line)"/><text x="52" y="86" text-anchor="end" style="fill:var(--muted)">2e+4</text><line x1="58" x2="58" y1="242" y2="246" style="stroke:var(--muted)"/><text x="58" y="259" text-anchor="middle" style="fill:var(--muted)">0</text><line x1="151.8" x2="151.8" y1="242" y2="246" style="stroke:var(--muted)"/><text x="151.8" y="259" text-anchor="middle" style="fill:var(--muted)">50</text><line x1="245.7" x2="245.7" y1="242" y2="246" style="stroke:var(--muted)"/><text x="245.7" y="259" text-anchor="middle" style="fill:var(--muted)">100</text><line x1="339.5" x2="339.5" y1="242" y2="246" style="stroke:var(--muted)"/><text x="339.5" y="259" text-anchor="middle" style="fill:var(--muted)">150</text><line x1="433.4" x2="433.4" y1="242" y2="246" style="stroke:var(--muted)"/><text x="433.4" y="259" text-anchor="middle" style="fill:var(--muted)">200</text><line x1="527.2" x2="527.2" y1="242" y2="246" style="stroke:var(--muted)"/><text x="527.2" y="259" text-anchor="middle" style="fill:var(--muted)">250</text><line x1="58" x2="546" y1="242" y2="242" style="stroke:var(--muted)"/><text x="302" y="280" text-anchor="middle" style="fill:var(--ink)">Adjusted family net income ($ thousand)</text><text transform="translate(14 146) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Per year ($)</text><line x1="129.8" x2="129.8" y1="50" y2="242" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="133.8" y="62" text-anchor="start" style="fill:var(--muted)">step 1</text><line x1="213.5" x2="213.5" y1="50" y2="242" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="217.5" y="62" text-anchor="start" style="fill:var(--muted)">step 2</text><path d="M58 66.6L67.4 66.6L76.8 66.6L86.2 66.6L95.5 66.6L104.9 66.6L114.3 66.6L123.7 66.6L133.1 69.3L142.5 76.9L151.8 84.5L161.2 92.1L170.6 99.7L180 107.3L189.4 114.9L198.8 122.5L208.2 130.1L217.5 135.8L226.9 139L236.3 142.2L245.7 145.4L255.1 148.6L264.5 151.8L273.8 155L283.2 158.2L292.6 161.4L302 164.6L311.4 167.8L320.8 171L330.2 174.2L339.5 177.4L348.9 180.6L358.3 183.8L367.7 187L377.1 190.2L386.5 193.4L395.8 196.6L405.2 199.8L414.6 203L424 206.2L433.4 209.4L442.8 212.6L452.2 215.8L461.5 219L470.9 222.2L480.3 225.4L489.7 228.6L499.1 231.8L508.5 235L517.8 238.2L527.2 241.4L536.6 242L546 242" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 214.2L67.4 214.2L76.8 214.2L86.2 214.2L95.5 214.2L104.9 214.2L114.3 214.2L123.7 214.2L133.1 214.2L142.5 214.2L151.8 214.2L161.2 214.2L170.6 214.2L180 214.2L189.4 214.2L198.8 214.2L208.2 214.2L217.5 214.7L226.9 216L236.3 217.3L245.7 218.6L255.1 219.8L264.5 221.1L273.8 222.4L283.2 223.7L292.6 225L302 226.2L311.4 227.5L320.8 228.8L330.2 230.1L339.5 231.4L348.9 232.6L358.3 233.9L367.7 235.2L377.1 236.5L386.5 237.8L395.8 239L405.2 240.3L414.6 241.6L424 242L433.4 242L442.8 242L452.2 242L461.5 242L470.9 242L480.3 242L489.7 242L499.1 242L508.5 242L517.8 242L527.2 242L536.6 242L546 242" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round;stroke-dasharray:6 4"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">CCB</text><line x1="105.6" x2="117.6" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2;stroke-dasharray:6 4"/><text x="121.6" y="40" style="fill:var(--muted)">Disability top-up (CDB)</text><text class="fibub-mark" x="546" y="280" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Yearly CCB and Child Disability Benefit for the worked-example family (one child under 6, two aged 6 to 17, one with the disability tax credit) at incomes from $0 to $260,000, from the calculator's ccb(). The dashed lines mark the two income thresholds. July 2026 to June 2027 amounts; check the official source.</figcaption></figure>
<!-- /fig:curve -->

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
