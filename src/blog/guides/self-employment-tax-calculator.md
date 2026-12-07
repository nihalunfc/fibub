---
title: "How self-employment tax works: the 92.35% rule and quarterly payments"
seoTitle: "How self-employment tax works: the 92.35% rule"
summary: "Why freelancers pay 15.3%, why it is charged on 92.35% of profit, how the half you deduct lowers income tax, and how the four estimated payments for 2026 work."
tools: [self-employment-tax-calculator, freelance-rate, us-paycheck, roth-vs-traditional]
updated: 2026-12-05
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
