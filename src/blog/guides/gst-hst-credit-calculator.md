---
title: "How the GST/HST credit is calculated: base amounts, the single supplement and the income cut"
seoTitle: "How the GST/HST credit is calculated (2026-27)"
summary: "The GST/HST credit (now the Canada Groceries and Essentials Benefit) explained: adult and child amounts, the single supplement, the 5% cut and Ontario's credit."
tools: [gst-hst-credit-calculator, canada-child-benefit-calculator, canada-income-tax, ei-calculator]
updated: 2026-12-07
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

The chart runs three households through the same function at every $1,000 of income. Each line reaches its full amount (a single person's only once income passes $23,264), then falls by 5 cents for each dollar over $46,432 until it reaches zero: at $60,012 for a single person, $68,912 for a single parent with one child and $73,592 for a couple with two children.

<!-- fig:income -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 288" role="img" aria-label="A single person gets $445, rising to $679 between $11,564 and $23,264; a single parent with one child gets $1,124 and a couple with two children $1,358. Every line falls by 5 cents a dollar above $46,432." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Federal GST/HST credit by family income, July 2026 to June 2027</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Federal GST/HST credit by family income, July 2026 to June 2027</text><line x1="58" x2="546" y1="242" y2="242" style="stroke:var(--line)"/><text x="52" y="246" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="178" y2="178" style="stroke:var(--line)"/><text x="52" y="182" text-anchor="end" style="fill:var(--muted)">500</text><line x1="58" x2="546" y1="114" y2="114" style="stroke:var(--line)"/><text x="52" y="118" text-anchor="end" style="fill:var(--muted)">1e+3</text><line x1="58" x2="546" y1="50" y2="50" style="stroke:var(--line)"/><text x="52" y="54" text-anchor="end" style="fill:var(--muted)">1.5e+3</text><line x1="58" x2="58" y1="242" y2="246" style="stroke:var(--muted)"/><text x="58" y="259" text-anchor="middle" style="fill:var(--muted)">0</text><line x1="155.6" x2="155.6" y1="242" y2="246" style="stroke:var(--muted)"/><text x="155.6" y="259" text-anchor="middle" style="fill:var(--muted)">20</text><line x1="253.2" x2="253.2" y1="242" y2="246" style="stroke:var(--muted)"/><text x="253.2" y="259" text-anchor="middle" style="fill:var(--muted)">40</text><line x1="350.8" x2="350.8" y1="242" y2="246" style="stroke:var(--muted)"/><text x="350.8" y="259" text-anchor="middle" style="fill:var(--muted)">60</text><line x1="448.4" x2="448.4" y1="242" y2="246" style="stroke:var(--muted)"/><text x="448.4" y="259" text-anchor="middle" style="fill:var(--muted)">80</text><line x1="546" x2="546" y1="242" y2="246" style="stroke:var(--muted)"/><text x="546" y="259" text-anchor="middle" style="fill:var(--muted)">100</text><line x1="58" x2="546" y1="242" y2="242" style="stroke:var(--muted)"/><text x="302" y="280" text-anchor="middle" style="fill:var(--ink)">2025 family net income ($ thousand)</text><text transform="translate(14 146) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Credit a year ($)</text><line x1="284.6" x2="284.6" y1="50" y2="242" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="288.6" y="62" text-anchor="start" style="fill:var(--muted)">$46,432</text><path d="M58 185L62.9 185L67.8 185L72.6 185L77.5 185L82.4 185L87.3 185L92.2 185L97 185L101.9 185L106.8 185L111.7 185L116.6 183.9L121.4 181.4L126.3 178.8L131.2 176.2L136.1 173.7L141 171.1L145.8 168.6L150.7 166L155.6 163.4L160.5 160.9L165.4 158.3L170.2 155.8L175.1 155.1L180 155.1L184.9 155.1L189.8 155.1L194.6 155.1L199.5 155.1L204.4 155.1L209.3 155.1L214.2 155.1L219 155.1L223.9 155.1L228.8 155.1L233.7 155.1L238.6 155.1L243.4 155.1L248.3 155.1L253.2 155.1L258.1 155.1L263 155.1L267.8 155.1L272.7 155.1L277.6 155.1L282.5 155.1L287.4 158.7L292.2 165.1L297.1 171.5L302 177.9L306.9 184.3L311.8 190.7L316.6 197.1L321.5 203.5L326.4 209.9L331.3 216.3L336.2 222.7L341 229.1L345.9 235.5L350.8 241.9L355.7 242L360.6 242L365.4 242L370.3 242L375.2 242L380.1 242L385 242L389.8 242L394.7 242L399.6 242L404.5 242L409.4 242L414.2 242L419.1 242L424 242L428.9 242L433.8 242L438.6 242L443.5 242L448.4 242L453.3 242L458.2 242L463 242L467.9 242L472.8 242L477.7 242L482.6 242L487.4 242L492.3 242L497.2 242L502.1 242L507 242L511.8 242L516.7 242L521.6 242L526.5 242L531.4 242L536.2 242L541.1 242L546 242" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 98.1L62.9 98.1L67.8 98.1L72.6 98.1L77.5 98.1L82.4 98.1L87.3 98.1L92.2 98.1L97 98.1L101.9 98.1L106.8 98.1L111.7 98.1L116.6 98.1L121.4 98.1L126.3 98.1L131.2 98.1L136.1 98.1L141 98.1L145.8 98.1L150.7 98.1L155.6 98.1L160.5 98.1L165.4 98.1L170.2 98.1L175.1 98.1L180 98.1L184.9 98.1L189.8 98.1L194.6 98.1L199.5 98.1L204.4 98.1L209.3 98.1L214.2 98.1L219 98.1L223.9 98.1L228.8 98.1L233.7 98.1L238.6 98.1L243.4 98.1L248.3 98.1L253.2 98.1L258.1 98.1L263 98.1L267.8 98.1L272.7 98.1L277.6 98.1L282.5 98.1L287.4 101.8L292.2 108.2L297.1 114.6L302 121L306.9 127.4L311.8 133.8L316.6 140.2L321.5 146.6L326.4 153L331.3 159.4L336.2 165.8L341 172.2L345.9 178.6L350.8 185L355.7 191.4L360.6 197.8L365.4 204.2L370.3 210.6L375.2 217L380.1 223.4L385 229.8L389.8 236.2L394.7 242L399.6 242L404.5 242L409.4 242L414.2 242L419.1 242L424 242L428.9 242L433.8 242L438.6 242L443.5 242L448.4 242L453.3 242L458.2 242L463 242L467.9 242L472.8 242L477.7 242L482.6 242L487.4 242L492.3 242L497.2 242L502.1 242L507 242L511.8 242L516.7 242L521.6 242L526.5 242L531.4 242L536.2 242L541.1 242L546 242" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><path d="M58 68.2L62.9 68.2L67.8 68.2L72.6 68.2L77.5 68.2L82.4 68.2L87.3 68.2L92.2 68.2L97 68.2L101.9 68.2L106.8 68.2L111.7 68.2L116.6 68.2L121.4 68.2L126.3 68.2L131.2 68.2L136.1 68.2L141 68.2L145.8 68.2L150.7 68.2L155.6 68.2L160.5 68.2L165.4 68.2L170.2 68.2L175.1 68.2L180 68.2L184.9 68.2L189.8 68.2L194.6 68.2L199.5 68.2L204.4 68.2L209.3 68.2L214.2 68.2L219 68.2L223.9 68.2L228.8 68.2L233.7 68.2L238.6 68.2L243.4 68.2L248.3 68.2L253.2 68.2L258.1 68.2L263 68.2L267.8 68.2L272.7 68.2L277.6 68.2L282.5 68.2L287.4 71.8L292.2 78.2L297.1 84.6L302 91L306.9 97.4L311.8 103.8L316.6 110.2L321.5 116.6L326.4 123L331.3 129.4L336.2 135.8L341 142.2L345.9 148.6L350.8 155L355.7 161.4L360.6 167.8L365.4 174.2L370.3 180.6L375.2 187L380.1 193.4L385 199.8L389.8 206.2L394.7 212.6L399.6 219L404.5 225.4L409.4 231.8L414.2 238.2L419.1 242L424 242L428.9 242L433.8 242L438.6 242L443.5 242L448.4 242L453.3 242L458.2 242L463 242L467.9 242L472.8 242L477.7 242L482.6 242L487.4 242L492.3 242L497.2 242L502.1 242L507 242L511.8 242L516.7 242L521.6 242L526.5 242L531.4 242L536.2 242L541.1 242L546 242" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">Single, no children</text><line x1="220.8" x2="232.8" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="236.8" y="40" style="fill:var(--muted)">Single parent, 1 child</text><line x1="405.2" x2="417.2" y1="36" y2="36" style="stroke:var(--ink);stroke-width:2"/><text x="421.2" y="40" style="fill:var(--muted)">Couple, 2 children</text><text class="fibub-mark" x="546" y="280" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>gstCredit() run every $1,000 of income from $0 to $100,000 for three households. Federal credit only, no provincial amounts. Rates for July 2026 to June 2027 as entered in the tool; check the official source.</figcaption></figure>
<!-- /fig:income -->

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
