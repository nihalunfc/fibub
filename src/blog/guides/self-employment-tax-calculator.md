---
title: "How self-employment tax works: the 92.35% rule and quarterly payments"
seoTitle: "How self-employment tax works: the 92.35% rule"
summary: "Why freelancers pay 15.3%, why it is charged on 92.35% of profit, how the half you deduct lowers income tax, and how the four estimated payments for 2026 work."
tools: [self-employment-tax-calculator, freelance-rate, us-paycheck, roth-vs-traditional]
updated: 2026-12-07
sources:
  - "SE tax rate 15.3% (12.4% Social Security + 2.9% Medicare) on 92.35% of net earnings, half deductible, Additional Medicare Tax 0.9%: IRS, Self-employment tax, https://www.irs.gov/businesses/small-businesses-self-employed/self-employment-tax-social-security-and-medicare-taxes (page not re-fetched in this check; the rates are set by law and unchanged; check the official source)"
  - "Social Security wage base 2026, $184,500: SSA, Contribution and benefit base, https://www.ssa.gov/oact/cola/cbb.html (checked 2026-12-05)"
  - "Brackets and standard deduction for 2026: IRS Rev. Proc. 2025-32, as used in the US paycheck calculator (checked 2026-11-10). The Additional Medicare thresholds are $200,000 single and head of household, $250,000 joint, $125,000 separate."
  - "Estimated tax payments for 2026 are due 15 April, 15 June, 15 September 2026 and 15 January 2027 (weekend dates move to the next business day): IRS, Estimated taxes, https://www.irs.gov/businesses/small-businesses-self-employed/estimated-taxes and Form 1040-ES (page checked 2026-12-05; the page points to Publication 505 for the dates). The 110% (higher earners) safe-harbor note is from IRS guidance not re-fetched here; check the official source."
---

The first year of freelancing in the US often ends with a surprise: on top of income tax, there is a second tax of about 15% that an employer used to pay half of. This article explains how self-employment (SE) tax is worked out, why it uses the odd figure of 92.35%, and how it feeds into the four estimated payments for 2026. It is for freelancers, contractors, gig workers and sole proprietors. It is general education, not tax advice; the rules come from the IRS and SSA, so check the official source. To set a price that covers these taxes, use the [[freelance-rate]] tool; if you also have a job, see your withholding in the [[us-paycheck]] calculator; and to weigh retirement accounts that can lower the bill, try [[roth-vs-traditional]].

## What it is

**Who pays.** Employees pay 7.65% of wages for Social Security and Medicare, and the employer pays another 7.65%. A self-employed person is both, so pays **15.3%**: 12.4% for Social Security and 2.9% for Medicare. It applies once **net earnings from self-employment** reach **$400** in a year.

**Why 92.35%.** An employee's 7.65% share is worked out on wages before the employer's half is added. To match that, SE tax is charged on profit less 7.65% of it: 100% − 7.65% = **92.35%**.

**net earnings = net profit × 0.9235**

**SE tax = 12.4% × net earnings (up to the wage base) + 2.9% × net earnings**

- **Net profit** is business income minus business expenses (Schedule C).
- The **Social Security wage base** for 2026 is **$184,500**. Social Security tax stops there, and wages from a job use it up first.
- Medicare has no cap. An extra **0.9% Additional Medicare Tax** applies above $200,000 (single or head of household), $250,000 (joint) or $125,000 (separate), with the threshold lowered by any wages.

**The half you deduct.** Half of SE tax comes off your income before income tax, just as an employer's half is never taxed as your pay. Income tax then follows the normal 2026 brackets after the standard deduction ($16,100 for a single filer).

**Estimated payments.** No employer withholds tax for you, so the IRS expects four payments through the year if you will owe **$1,000 or more**. For 2026 they are due **15 April, 15 June and 15 September 2026, and 15 January 2027**. Paying at least 100% of last year's tax (110% for higher earners), or 90% of this year's, is the usual **safe harbor** against a penalty.

## How to use it

1. Type your **Net profit**.
2. Choose your **Filing status**.
3. Add any **Wages from a job** and **Other income**.
4. If you want state tax set aside too, type your **State income tax rate**.
5. Tick the **QBI** box for a simple 20% pass-through deduction estimate, and type **Last year's total tax** for the safe-harbor amount.
6. Read the working, the totals and the four payment dates, then copy or download them.

## A worked example

Marcus is a single web designer with **$68,000** of net profit in 2026 and no other income.

- Net earnings: $68,000 × 0.9235 = **$62,798.00**.
- Social Security: 12.4% × $62,798 = **$7,786.95**. Medicare: 2.9% = **$1,821.14**. SE tax: **$9,608.09**.
- Half deducted: **$4,804.05**, so adjusted gross income is **$63,195.95**.
- After the $16,100 standard deduction, taxable income is **$47,095.95**. Income tax: 10% of $12,400 plus 12% of the rest = **$5,403.51**.
- Total: **$15,011.61**, or **$3,752.90** each quarter: about 22% of his profit.

If his business qualifies for the 20% QBI deduction, it takes off a further **$9,419.19**, taxable income falls to **$37,676.76**, income tax to **$4,273.21**, and each quarterly payment to **$3,470.33**. SE tax does not change, because the QBI deduction only affects income tax.

## Checked with the tools

Every figure was run through the calculator's own code (`src/lib/money/se-tax-us.ts`, with brackets from `src/lib/money/us-paycheck.ts`) in Node using `seTax()`, with and without the QBI box. While checking, we found that the 0.9% Additional Medicare Tax was charged on wages above the threshold as well as on self-employment earnings. On Form 8959 the self-employment part covers only earnings above the threshold less wages, and wages are taxed through the employer. The tool now follows that, with a check in its tests.

The chart reruns `seTax()` for profits from $5,000 to $300,000 with the rest of Marcus's settings, to show where the self-employment share stops being flat.

<!-- fig:share -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 298" role="img" aria-label="For a single filer with only self-employment profit: at $68k the SE tax is 14.13 % of profit and the federal total 21.93 %; at $150k 14.13 % and 28.92 %; at $300k 10.54 % and 31.44 %. The SE share falls after about $200k, where the Social Security part stops." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Federal tax as a share of profit, single, 2026</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Federal tax as a share of profit, single, 2026</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--line)"/><text x="52" y="256" text-anchor="end" style="fill:var(--muted)">0 %</text><line x1="58" x2="546" y1="201.5" y2="201.5" style="stroke:var(--line)"/><text x="52" y="205.5" text-anchor="end" style="fill:var(--muted)">10 %</text><line x1="58" x2="546" y1="151" y2="151" style="stroke:var(--line)"/><text x="52" y="155" text-anchor="end" style="fill:var(--muted)">20 %</text><line x1="58" x2="546" y1="100.5" y2="100.5" style="stroke:var(--line)"/><text x="52" y="104.5" text-anchor="end" style="fill:var(--muted)">30 %</text><line x1="58" x2="546" y1="50" y2="50" style="stroke:var(--line)"/><text x="52" y="54" text-anchor="end" style="fill:var(--muted)">40 %</text><line x1="58" x2="58" y1="252" y2="256" style="stroke:var(--muted)"/><text x="58" y="269" text-anchor="middle" style="fill:var(--muted)">0</text><line x1="139.3" x2="139.3" y1="252" y2="256" style="stroke:var(--muted)"/><text x="139.3" y="269" text-anchor="middle" style="fill:var(--muted)">50</text><line x1="220.7" x2="220.7" y1="252" y2="256" style="stroke:var(--muted)"/><text x="220.7" y="269" text-anchor="middle" style="fill:var(--muted)">100</text><line x1="302" x2="302" y1="252" y2="256" style="stroke:var(--muted)"/><text x="302" y="269" text-anchor="middle" style="fill:var(--muted)">150</text><line x1="383.3" x2="383.3" y1="252" y2="256" style="stroke:var(--muted)"/><text x="383.3" y="269" text-anchor="middle" style="fill:var(--muted)">200</text><line x1="464.7" x2="464.7" y1="252" y2="256" style="stroke:var(--muted)"/><text x="464.7" y="269" text-anchor="middle" style="fill:var(--muted)">250</text><line x1="546" x2="546" y1="252" y2="256" style="stroke:var(--muted)"/><text x="546" y="269" text-anchor="middle" style="fill:var(--muted)">300</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--muted)"/><text x="302" y="290" text-anchor="middle" style="fill:var(--ink)">Net profit ($ thousands)</text><text transform="translate(14 151) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">% of profit</text><line x1="383" x2="383" y1="50" y2="252" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="379" y="62" text-anchor="end" style="fill:var(--muted)">Social Security base reached</text><line x1="168.6" x2="168.6" y1="50" y2="252" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="172.6" y="78" text-anchor="start" style="fill:var(--muted)">Marcus</text><path d="M66.1 180.6L74.3 180.6L82.4 180.6L90.5 180.6L98.7 180.6L106.8 180.6L114.9 180.6L123.1 180.6L131.2 180.6L139.3 180.6L147.5 180.6L155.6 180.6L163.7 180.6L171.9 180.6L180 180.6L188.1 180.6L196.3 180.6L204.4 180.6L212.5 180.6L220.7 180.6L228.8 180.6L236.9 180.6L245.1 180.6L253.2 180.6L261.3 180.6L269.5 180.6L277.6 180.6L285.7 180.6L293.9 180.6L302 180.6L310.1 180.6L318.3 180.6L326.4 180.6L334.5 180.6L342.7 180.6L350.8 180.6L358.9 180.6L367.1 180.6L375.2 180.6L383.3 180.7L391.5 182.1L399.6 183.5L407.7 184.7L415.9 185.9L424 187L432.1 188L440.3 189L448.4 189.9L456.5 190.8L464.7 191.7L472.8 192.5L480.9 193.3L489.1 194.1L497.2 194.8L505.3 195.6L513.5 196.2L521.6 196.9L529.7 197.6L537.9 198.2L546 198.8" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M66.1 180.6L74.3 180.6L82.4 180.6L90.5 174.4L98.7 166.3L106.8 160.8L114.9 155.8L123.1 151.9L131.2 148.8L139.3 146.4L147.5 144.3L155.6 142.7L163.7 141.3L171.9 140L180 136.9L188.1 133.1L196.3 129.8L204.4 127L212.5 124.3L220.7 122L228.8 119.8L236.9 117.9L245.1 116.2L253.2 114.5L261.3 113.1L269.5 111.7L277.6 110.1L285.7 108.6L293.9 107.3L302 106L310.1 104.7L318.3 103.6L326.4 102.5L334.5 101.5L342.7 100.5L350.8 99.6L358.9 98.8L367.1 98L375.2 97.2L383.3 96.5L391.5 97.1L399.6 97.6L407.7 98.1L415.9 98.5L424 98.8L432.1 99.2L440.3 99.1L448.4 98.6L456.5 98.1L464.7 97.6L472.8 97.2L480.9 96.8L489.1 96.4L497.2 96L505.3 95.6L513.5 95.2L521.6 94.8L529.7 94.3L537.9 93.8L546 93.2" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round;stroke-dasharray:5 4"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">SE tax (incl. extra Medicare)</text><line x1="292.8" x2="304.8" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2;stroke-dasharray:5 4"/><text x="308.8" y="40" style="fill:var(--muted)">SE tax + income tax</text><text class="fibub-mark" x="546" y="290" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Self-employment tax and the whole federal bill as a share of net profit, from seTax() for a single filer with no wages, no QBI deduction and no state tax. The SE share is flat at about 14 % until 92.35 % of profit reaches the $184,500 Social Security wage base (about $200k of profit), then falls; income tax keeps rising with the brackets. Check the official source (irs.gov) for your own case.</figcaption></figure>
<!-- /fig:share -->

## Where it is used

- **Freelancers and contractors** setting aside the right amount from each invoice.
- **Gig and delivery workers** whose platforms send a 1099 with no tax taken out.
- **People with a side business** checking how much a job's wages reduce Social Security tax.
- **Pricing.** Knowing that roughly a fifth to a third of profit goes in tax shows what to charge.

## Common mistakes

- **Using revenue instead of profit.** SE tax is on net profit after business expenses. Keep receipts.
- **Paying only at tax time.** Missing quarterly payments can bring an underpayment penalty. Use the dates above.
- **Double-counting job tax.** If you also have wages, the calculator's income tax covers all your income, and part of it is already withheld from your pay. Subtract that withholding before setting your quarterly payment.
- **Assuming QBI always applies.** Some service businesses and high incomes get less or none. Check the official source or a tax professional.

## Questions people ask

**Is SE tax the same as income tax?** No. SE tax funds Social Security and Medicare; income tax is separate, and you owe both.

**Do I owe SE tax if I made a loss?** No. With net earnings under $400 there is no SE tax; other filing rules may still apply, so check the official source.

**Can I lower SE tax?** Only by lowering net profit, mainly through genuine business expenses. Retirement contributions such as a SEP-IRA lower income tax, not SE tax.
