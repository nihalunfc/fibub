---
title: "How tax and CPP work when you are self-employed in Canada"
seoTitle: "How self-employed tax and CPP work in Canada"
summary: "Why the self-employed pay both halves of CPP, how half of it comes back as a deduction, when quarterly instalments start, and a worked BC example for 2026."
tools: [self-employed-tax-canada, canada-income-tax, freelance-rate, rrsp-tfsa]
updated: 2026-12-06
sources:
  - "Self-employed CPP rates for 2026 (11.9% on earnings from $3,500 to $74,600; 8% on the next $10,400 up to $85,000): CRA, Contributions to the Canada Pension Plan, https://www.canada.ca/en/services/benefits/publicpensions/cpp/contributions.html (checked 2026-12-05)"
  - "Federal and provincial brackets, basic personal amounts and surtaxes: the same CRA figures as the Canada tax calculator (T4127, 2026 editions), checked 2026-11-10 and used here unchanged"
  - "Instalment dates (15 March, 15 June, 15 September, 15 December) and the $3,000 rule ($1,800 in Quebec): CRA, Required tax instalments for individuals, https://www.canada.ca/en/revenue-agency/services/payments/payments-cra/individual-payments/income-tax-instalments/who-pays-instalments.html (checked 2026-12-05)"
  - "Quebec is left out because the self-employed there pay into the QPP and file a Quebec return. The CPP2 rate on the CRA page is printed under a 2025 heading; the rate used here follows the CRA payroll figures. Check the official source."
---

When you work for an employer in Canada, tax and pension contributions leave each paycheque before you see it. When you work for yourself, nothing is taken off, and the first tax return can bring a bill bigger than expected. This article explains where that bill comes from: income tax, both halves of the Canada Pension Plan, and the instalments the CRA may ask for. It is for freelancers, contractors, gig workers and small sole proprietors outside Quebec. It is general education, not tax advice; check the official source. To compare with an employee's tax, use the [[canada-income-tax|Canada tax calculator]]; to build tax into your prices, use the [[freelance-rate]] tool; and to see what an RRSP does to the bill, try the [[rrsp-tfsa|RRSP and TFSA calculator]].

## What it is

**Net self-employment income** is what your business earned minus allowable business expenses. Both income tax and CPP are worked out on it.

**CPP, both halves.** An employee pays 5.95% of earnings between $3,500 and the first ceiling, and the employer pays the same again. When you are self-employed you are both, so you pay **11.9%** on earnings from $3,500 to $74,600 in 2026. Above that, the second tier **CPP2** charges 8% (4% + 4%) on earnings from $74,600 to $85,000. Nothing more is due above $85,000, so the most a self-employed person pays in 2026 is $9,292.90.

**Half of it comes back.** The tax system treats the "employer" half like a business cost:

- the employer half of CPP, plus the employee's enhanced part (the newer 1% layer) and CPP2, are a **deduction** that lowers taxable income;
- the employee's base part (4.95%) earns a **non-refundable tax credit** at the lowest federal rate, like an employee gets.

**Income tax** is then worked out on taxable income with federal and provincial brackets, less credits such as the basic personal amount. Ontario adds its surtax and Health Premium.

**Instalments.** If what you owe for the year is above $3,000 (and was also above it in one of the two previous years), the CRA expects four payments: 15 March, 15 June, 15 September and 15 December. The balance is due 30 April of the next year, even though self-employed people may file until 15 June.

## How to use it

1. Open the [[self-employed-tax-canada|self-employed tax estimator]] and choose your **province or territory** of residence on 31 December.
2. Type your **net self-employment income** for 2026.
3. Add **other income**, such as a part-time job or pension, and any **RRSP deduction**.
4. If you know last year's total tax and CPP, type it to see the prior-year instalment.
5. Read the summary line, then the working table: CPP, CPP2, deduction, taxable income, federal and provincial tax.
6. Use **Copy result** or **Download CSV** for your records.

## A worked example

A graphic designer in British Columbia nets $55,000 in 2026, with no other income and no RRSP.

- **CPP:** ($55,000 − $3,500) × 11.9% = **$6,128.50**. No CPP2, since income is below $74,600.
- **Deduction:** employer half plus enhanced part = **$3,579.25**, so taxable income is $55,000 − $3,579.25 = **$51,420.75**.
- **Income tax:** federal **$4,538.73** and BC **$2,018.92**, so **$6,557.65**.
- **Total owed:** $6,557.65 + $6,128.50 = **$12,686.15**, about 23.1% of net income. The designer keeps about **$42,313.85**.
- **Instalments:** four payments of about **$3,171.54**.

With a $5,000 RRSP contribution the income tax falls to $5,555.44, saving about **$1,002**; CPP does not change, because it is based on business income, not taxable income. A second freelancer netting $20,000 owes $2,185.33 in all and has no instalments to pay.

## Checked with the tools

Every figure above came from the estimator's own function `seCanada()` in `src/lib/money/self-employed-canada.ts`, run in Node. The chart uses the same function for net incomes from $10,000 to $150,000.

<!-- fig:share -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 308" role="img" aria-label="Tax plus CPP rises from about 8 percent of net income at $10,000 (almost all of it CPP) to about 30 percent at $150,000; CPP alone peaks near 11 percent around $85,000 and then falls as a share." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Share of business income that goes to tax and CPP, 2026</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Share of business income that goes to tax and CPP, 2026</text><line x1="58" x2="546" y1="262" y2="262" style="stroke:var(--line)"/><text x="52" y="266" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="201.4" y2="201.4" style="stroke:var(--line)"/><text x="52" y="205.4" text-anchor="end" style="fill:var(--muted)">10</text><line x1="58" x2="546" y1="140.9" y2="140.9" style="stroke:var(--line)"/><text x="52" y="144.9" text-anchor="end" style="fill:var(--muted)">20</text><line x1="58" x2="546" y1="80.3" y2="80.3" style="stroke:var(--line)"/><text x="52" y="84.3" text-anchor="end" style="fill:var(--muted)">30</text><line x1="110.3" x2="110.3" y1="262" y2="266" style="stroke:var(--muted)"/><text x="110.3" y="279" text-anchor="middle" style="fill:var(--muted)">25</text><line x1="197.4" x2="197.4" y1="262" y2="266" style="stroke:var(--muted)"/><text x="197.4" y="279" text-anchor="middle" style="fill:var(--muted)">50</text><line x1="284.6" x2="284.6" y1="262" y2="266" style="stroke:var(--muted)"/><text x="284.6" y="279" text-anchor="middle" style="fill:var(--muted)">75</text><line x1="371.7" x2="371.7" y1="262" y2="266" style="stroke:var(--muted)"/><text x="371.7" y="279" text-anchor="middle" style="fill:var(--muted)">100</text><line x1="458.9" x2="458.9" y1="262" y2="266" style="stroke:var(--muted)"/><text x="458.9" y="279" text-anchor="middle" style="fill:var(--muted)">125</text><line x1="546" x2="546" y1="262" y2="266" style="stroke:var(--muted)"/><text x="546" y="279" text-anchor="middle" style="fill:var(--muted)">150</text><line x1="58" x2="546" y1="262" y2="262" style="stroke:var(--muted)"/><text x="302" y="300" text-anchor="middle" style="fill:var(--ink)">Net self-employment income (CAD, thousands)</text><text transform="translate(14 156) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">% of net income</text><line x1="283.2" x2="283.2" y1="50" y2="262" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="287.2" y="62" text-anchor="start" style="fill:var(--muted)">CPP2 from $74,600</text><line x1="319.4" x2="319.4" y1="50" y2="262" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="323.4" y="78" text-anchor="start" style="fill:var(--muted)">CPP stops at $85,000</text><path d="M58 215.1L75.4 206.8L92.9 195.8L110.3 179.7L127.7 165.6L145.1 151.3L162.6 140.5L180 132.1L197.4 126.3L214.9 122.3L232.3 118.2L249.7 113.4L267.1 108L284.6 103.4L302 100.4L319.4 97.8L336.9 97.4L354.3 97.1L371.7 96.8L389.1 96.6L406.6 95.8L424 94.8L441.4 94L458.9 92.3L476.3 89.9L493.7 87.7L511.1 85.6L528.6 83.7L546 81.6" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 215.1L75.4 206.8L92.9 195.8L110.3 166L127.7 148.7L145.1 140.1L162.6 132.3L180 126.6L197.4 122.7L214.9 118L232.3 114.6L249.7 109.4L267.1 103.7L284.6 98.8L302 94.5L319.4 91.7L336.9 91.2L354.3 90.8L371.7 90.3L389.1 89.7L406.6 88.9L424 87.9L441.4 86.5L458.9 83.7L476.3 80.5L493.7 77.4L511.1 74.7L528.6 72L546 69.6" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><path d="M58 215.1L75.4 206.8L92.9 202.5L110.3 200L127.7 198.3L145.1 197.1L162.6 196.2L180 195.6L197.4 194.9L214.9 194.5L232.3 194.1L249.7 193.8L267.1 193.6L284.6 193.4L302 194.6L319.4 195.8L336.9 199.4L354.3 202.8L371.7 205.7L389.1 208.4L406.6 210.8L424 213.1L441.4 215.1L458.9 217L476.3 218.7L493.7 220.3L511.1 221.8L528.6 223.2L546 224.4" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round;stroke-dasharray:4 4"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">Tax + CPP, British Columbia</text><line x1="278.4" x2="290.4" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="294.4" y="40" style="fill:var(--muted)">Tax + CPP, Ontario</text><line x1="434" x2="446" y1="36" y2="36" style="stroke:var(--ink);stroke-width:2;stroke-dasharray:4 4"/><text x="450" y="40" style="fill:var(--muted)">CPP alone</text><text class="fibub-mark" x="546" y="300" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 1. Income tax and both halves of CPP as a share of net self-employment income, worked out with the calculator's own 2026 tables for a single filer with no other income or deductions. CPP stops growing at $85,000, so above that its share shrinks while income tax keeps climbing. An estimate; check the official source.</figcaption></figure>
<!-- /fig:share -->

At low incomes CPP is most of the bill, because the 11.9% starts at $3,500 while income tax starts only above the basic personal amount. Note one point the chart cannot settle: the estimator counts CPP when it tests the $3,000 instalment line, while the CRA's own instalment pages work out "net tax owing" and mention adding CPP separately. Near $3,000, check the official source.

## Where it is used

- **Pricing work:** knowing that roughly a quarter of a mid-range income goes to tax and CPP sets a sensible hourly rate.
- **Monthly set-asides:** moving a fixed share of every invoice into a separate savings account.
- **Leaving a job:** comparing a salary with contract income on the same take-home basis.
- **Year-end planning:** testing how an RRSP contribution changes the bill before the deadline.

## Common mistakes

- **Forgetting the employer half.** New freelancers often budget 5.95% for CPP. It is 11.9%.
- **Using revenue instead of net income.** Tax and CPP are on income after allowable expenses.
- **Treating GST/HST as income.** Sales tax you collect belongs to the government and is paid separately.
- **Missing instalments.** Interest can be charged on late or missing instalments even if the full balance is paid in April.
- **Expecting RRSP to cut CPP.** It lowers income tax only.

## Questions people ask

**Can I choose not to pay CPP?** Generally no. Self-employed people aged 18 to 70 pay it on net earnings above $3,500, with limited exceptions such as some people already receiving a CPP pension after 65 who elect to stop.

**Why does my tax bill look bigger than an employee's?** It usually is not much bigger; the employee's employer half is simply hidden from the paystub.

**Are the 2026 figures final?** The estimator uses CRA figures checked on the dates in the sources. Rates and brackets change each year; check the official source.
