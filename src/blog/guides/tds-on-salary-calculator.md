---
title: "How TDS on salary is worked out each month, and why it can jump"
seoTitle: "How TDS on salary is worked out each month in India"
summary: "How an employer estimates your year's tax, spreads it over the months left and corrects it after a new declaration or a job change, with a FY 2026-27 example."
tools: [tds-on-salary-calculator, india-income-tax, hra-exemption, epf-calculator]
updated: 2026-12-07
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

The chart runs the same function for salaries from ₹8 lakh to ₹16 lakh in the new regime, with no other income or deductions. TDS is zero up to ₹12.75 lakh, then climbs steeply through the marginal relief zone (₹1.04 of tax and cess for each extra rupee of salary) until about ₹13.46 lakh, where the ordinary slab rate takes over.

<!-- fig:salary -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 260" role="img" aria-label="No TDS up to a salary of ₹12.75 lakh; marginal relief then lets the year's tax rise ₹1.04, with cess, for each extra rupee until it meets the normal slab line at about ₹13.46 lakh; at ₹16 lakh it is ₹9,425 a month." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Monthly TDS in the new regime, ₹8 to ₹16 lakh</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Monthly TDS in the new regime, ₹8 to ₹16 lakh</text><line x1="58" x2="546" y1="214" y2="214" style="stroke:var(--line)"/><text x="52" y="218" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="176.1" y2="176.1" style="stroke:var(--line)"/><text x="52" y="180.1" text-anchor="end" style="fill:var(--muted)">2.5e+3</text><line x1="58" x2="546" y1="138.2" y2="138.2" style="stroke:var(--line)"/><text x="52" y="142.2" text-anchor="end" style="fill:var(--muted)">5e+3</text><line x1="58" x2="546" y1="100.3" y2="100.3" style="stroke:var(--line)"/><text x="52" y="104.3" text-anchor="end" style="fill:var(--muted)">7.5e+3</text><line x1="58" x2="546" y1="62.3" y2="62.3" style="stroke:var(--line)"/><text x="52" y="66.3" text-anchor="end" style="fill:var(--muted)">1e+4</text><line x1="58" x2="58" y1="214" y2="218" style="stroke:var(--muted)"/><text x="58" y="231" text-anchor="middle" style="fill:var(--muted)">8</text><line x1="180" x2="180" y1="214" y2="218" style="stroke:var(--muted)"/><text x="180" y="231" text-anchor="middle" style="fill:var(--muted)">10</text><line x1="302" x2="302" y1="214" y2="218" style="stroke:var(--muted)"/><text x="302" y="231" text-anchor="middle" style="fill:var(--muted)">12</text><line x1="424" x2="424" y1="214" y2="218" style="stroke:var(--muted)"/><text x="424" y="231" text-anchor="middle" style="fill:var(--muted)">14</text><line x1="546" x2="546" y1="214" y2="218" style="stroke:var(--muted)"/><text x="546" y="231" text-anchor="middle" style="fill:var(--muted)">16</text><line x1="58" x2="546" y1="214" y2="214" style="stroke:var(--muted)"/><text x="302" y="252" text-anchor="middle" style="fill:var(--ink)">Yearly salary (₹ lakh)</text><text transform="translate(14 123) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">TDS a month (₹)</text><line x1="347.8" x2="347.8" y1="32" y2="214" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="343.8" y="44" text-anchor="end" style="fill:var(--muted)">₹12.75 lakh</text><path d="M58 214L61.1 214L64.1 214L67.2 214L70.2 214L73.3 214L76.3 214L79.3 214L82.4 214L85.4 214L88.5 214L91.6 214L94.6 214L97.7 214L100.7 214L103.8 214L106.8 214L109.8 214L112.9 214L115.9 214L119 214L122.1 214L125.1 214L128.2 214L131.2 214L134.3 214L137.3 214L140.3 214L143.4 214L146.4 214L149.5 214L152.6 214L155.6 214L158.7 214L161.7 214L164.8 214L167.8 214L170.8 214L173.9 214L176.9 214L180 214L183.1 214L186.1 214L189.2 214L192.2 214L195.3 214L198.3 214L201.3 214L204.4 214L207.4 214L210.5 214L213.6 214L216.6 214L219.7 214L222.7 214L225.8 214L228.8 214L231.8 214L234.9 214L237.9 214L241 214L244.1 214L247.1 214L250.2 214L253.2 214L256.3 214L259.3 214L262.3 214L265.4 214L268.4 214L271.5 214L274.6 214L277.6 214L280.7 214L283.7 214L286.8 214L289.8 214L292.8 214L295.9 214L298.9 214L302 214L305.1 214L308.1 214L311.2 214L314.2 214L317.3 214L320.3 214L323.3 214L326.4 214L329.4 214L332.5 214L335.6 214L338.6 214L341.7 214L344.7 214L347.8 214L350.8 207.4L353.8 200.9L356.9 194.3L359.9 187.7L363 181.1L366.1 174.6L369.1 168L372.2 161.4L375.2 154.9L378.3 148.3L381.3 141.7L384.3 135.1L387.4 128.6L390.4 122L393.5 120.3L396.6 119.4L399.6 118.4L402.7 117.4L405.7 116.4L408.8 115.4L411.8 114.4L414.9 113.4L417.9 112.5L420.9 111.5L424 110.5L427.1 109.5L430.1 108.5L433.2 107.5L436.2 106.5L439.3 105.6L442.3 104.6L445.4 103.6L448.4 102.6L451.4 101.6L454.5 100.6L457.6 99.6L460.6 98.7L463.7 97.7L466.7 96.7L469.8 95.7L472.8 94.7L475.9 93.7L478.9 92.7L481.9 91.8L485 90.8L488.1 89.8L491.1 88.8L494.2 87.8L497.2 86.8L500.3 85.8L503.3 84.9L506.4 83.9L509.4 82.9L512.4 81.9L515.5 80.9L518.6 79.9L521.6 78.9L524.7 78L527.7 77L530.8 76L533.8 75L536.8 74L539.9 73L542.9 72L546 71.1" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><text class="fibub-mark" x="546" y="252" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>tds() in the new regime for every ₹5,000 of salary from ₹8 lakh to ₹16 lakh, with the ₹75,000 standard deduction and no other income or deductions, spread over 12 months. Rates for FY 2026-27 as entered in the tool; check the official source.</figcaption></figure>
<!-- /fig:salary -->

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

