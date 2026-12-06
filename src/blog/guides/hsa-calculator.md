---
title: "How an HSA saves tax three ways, and why payroll deposits save more"
seoTitle: "How does an HSA save on taxes? Explained with numbers"
summary: "How a health savings account cuts income tax, skips FICA through payroll and grows tax-free, with a family example, the 2026 limits and the catches."
tools: [hsa-calculator, health-insurance-tax, us-paycheck, roth-vs-traditional]
updated: 2026-12-06
sources:
  - "2026 HSA limits ($4,400 self-only, $8,750 family, plus $1,000 catch-up from age 55): IRS Revenue Procedure 2025-19, https://www.irs.gov/pub/irs-drop/rp-25-19.pdf (checked 2026-12-05)"
  - "Social Security wage base $184,500 (FICA saved through payroll): SSA, https://www.ssa.gov/oact/cola/cbb.html (checked 2026-12-05); 2026 federal brackets and standard deduction: IRS Rev. Proc. 2025-32 as used in the US paycheck calculator (checked 2026-11-10)"
  - "You need an HSA-eligible high-deductible health plan to contribute; check the plan limits at irs.gov. A few states do not follow the federal HSA tax rules; type your state rate to include it. Check the official source."
---

A health savings account (HSA) is often called the only "triple tax-free" account in the US tax code: money goes in before tax, grows without tax, and comes out without tax when it pays for medical costs. This article explains each of those three savings in plain numbers, why putting money in through your paycheck saves more than a deposit you make yourself, and what the HSA calculator is adding up. It is general information, not tax advice: rules and limits change, so check the official source (irs.gov) and your plan. Choose the health plan itself with [[health-insurance-tax]], see the deduction on your take-home pay with the [[us-paycheck]] calculator, and compare the HSA with other retirement accounts in [[roth-vs-traditional]].

## What it is

You can put money into an HSA only while you are covered by an **HSA-eligible high-deductible health plan (HDHP)**. For 2026 the IRS limit is **$4,400 for self-only cover** and **$8,750 for family cover**, plus a **$1,000 catch-up** if you are 55 or older. Money your employer puts in counts toward the same limit.

The three tax breaks:

1. **Money in is not taxed.** Every dollar you put in is taken off your taxable income, so you save your **marginal federal rate** on it (the rate on your last dollars of income), plus state income tax in most states.
2. **Payroll deposits also skip FICA.** Social Security (6.2%, up to the 2026 wage base of $184,500) and Medicare (1.45%) are not charged on HSA money taken from your pay by your employer. That is 7.65% more for most people. If you put money in yourself and claim the deduction on your tax return, you save income tax but **not** FICA.
3. **Growth and medical withdrawals are tax-free.** Invested HSA money grows with no tax on interest or gains, and nothing is taxed when it pays qualified medical costs.

The calculator works out federal tax on your pay with and without the deposit (2026 brackets and standard deduction), then adds FICA if through payroll, and your state rate.

**A bill paid from taxed pay costs more than its price.** If your next dollar of pay is taxed at a combined rate t, a bill of B dollars needs **B ÷ (1 − t)** of pay to cover it. From an HSA it costs just B.

## How to use it

1. Choose **Just me** or **Family** cover and type **Your age**.
2. Type your **Yearly pay**, **Filing status** and **State income tax rate** (0 if your state has no income tax or taxes HSA money).
3. Type what **You put in this year** and what your **Employer adds**. If the total is over your limit, the page caps it and tells you.
4. Type your yearly **Medical costs**, the **Yearly return if invested** and the **Years to grow**.
5. Keep **Money comes out of my paycheck** ticked if it does, and **Pay medical costs from other money** ticked if you want the HSA to grow untouched.
6. Read the tax saved, the real cost and the balance; open the working to see each part.

## A worked example

A married couple filing jointly, on family cover, with $120,000 of pay. The account holder is 56, so the limit is $8,750 + $1,000 = **$9,750**. The employer adds $1,000, which leaves **$8,750** of room, and they put in all of it through payroll. No state tax.

- **Federal income tax saved:** $8,750 at their 12% marginal rate = **$1,050.00**.
- **FICA saved:** $8,750 × 7.65% = **$669.38**.
- **Total saved:** **$1,719.38**, so the $8,750 really costs **$7,030.63** of take-home pay.
- **If they paid it in themselves** instead of through payroll, they would save only the $1,050.00.
- **A $2,500 medical bill** paid from taxed pay needs about **$3,111.39** of pay at their 19.65% combined rate on the next dollar; from the HSA it costs $2,500, so $611.39 less.
- **Invested at 6% for 15 years**, paying medical bills from other money: $9,750 a year grows to about **$233,116**, of which $146,250 is deposits and about $86,866 is growth. The same $7,030.63 a year of take-home pay in a normal account reaches about **$168,098**, before any tax on that account's growth.

## Checked with the tools

All of these numbers were run through `hsa()` and `hsaLimit()` from `src/lib/money/hsa.ts`, the code behind the HSA calculator, in `scripts/blog-figures/hsa-calculator-guide.mjs`. The chart runs the same example for 0 to 30 years.

<!-- fig:growth -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 288" role="img" aria-label="Family cover, $9,750 a year in at 6 %: after 15 years the HSA holds about $233,116 and the normal account about $168,098." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>HSA against the same take-home money in a normal account</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">HSA against the same take-home money in a normal account</text><line x1="58" x2="546" y1="242" y2="242" style="stroke:var(--line)"/><text x="52" y="246" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="194" y2="194" style="stroke:var(--line)"/><text x="52" y="198" text-anchor="end" style="fill:var(--muted)">200</text><line x1="58" x2="546" y1="146" y2="146" style="stroke:var(--line)"/><text x="52" y="150" text-anchor="end" style="fill:var(--muted)">400</text><line x1="58" x2="546" y1="98" y2="98" style="stroke:var(--line)"/><text x="52" y="102" text-anchor="end" style="fill:var(--muted)">600</text><line x1="58" x2="546" y1="50" y2="50" style="stroke:var(--line)"/><text x="52" y="54" text-anchor="end" style="fill:var(--muted)">800</text><line x1="58" x2="58" y1="242" y2="246" style="stroke:var(--muted)"/><text x="58" y="259" text-anchor="middle" style="fill:var(--muted)">0</text><line x1="139.3" x2="139.3" y1="242" y2="246" style="stroke:var(--muted)"/><text x="139.3" y="259" text-anchor="middle" style="fill:var(--muted)">5</text><line x1="220.7" x2="220.7" y1="242" y2="246" style="stroke:var(--muted)"/><text x="220.7" y="259" text-anchor="middle" style="fill:var(--muted)">10</text><line x1="302" x2="302" y1="242" y2="246" style="stroke:var(--muted)"/><text x="302" y="259" text-anchor="middle" style="fill:var(--muted)">15</text><line x1="383.3" x2="383.3" y1="242" y2="246" style="stroke:var(--muted)"/><text x="383.3" y="259" text-anchor="middle" style="fill:var(--muted)">20</text><line x1="464.7" x2="464.7" y1="242" y2="246" style="stroke:var(--muted)"/><text x="464.7" y="259" text-anchor="middle" style="fill:var(--muted)">25</text><line x1="546" x2="546" y1="242" y2="246" style="stroke:var(--muted)"/><text x="546" y="259" text-anchor="middle" style="fill:var(--muted)">30</text><line x1="58" x2="546" y1="242" y2="242" style="stroke:var(--muted)"/><text x="302" y="280" text-anchor="middle" style="fill:var(--ink)">Years</text><text transform="translate(14 146) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Balance ($ thousands)</text><path d="M58 242L74.3 239.6L90.5 237.1L106.8 234.3L123.1 231.5L139.3 228.4L155.6 225.2L171.9 221.8L188.1 218.2L204.4 214.4L220.7 210.3L236.9 206L253.2 201.4L269.5 196.6L285.7 191.5L302 186.1L318.3 180.3L334.5 174.2L350.8 167.7L367.1 160.9L383.3 153.6L399.6 145.9L415.9 137.7L432.1 129L448.4 119.9L464.7 110.1L480.9 99.8L497.2 88.9L513.5 77.3L529.7 65L546 52" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 242L74.3 240.3L90.5 238.4L106.8 236.5L123.1 234.4L139.3 232.2L155.6 229.9L171.9 227.5L188.1 224.8L204.4 222.1L220.7 219.2L236.9 216.1L253.2 212.8L269.5 209.3L285.7 205.6L302 201.7L318.3 197.5L334.5 193.1L350.8 188.4L367.1 183.5L383.3 178.2L399.6 172.7L415.9 166.8L432.1 160.5L448.4 153.9L464.7 146.9L480.9 139.5L497.2 131.6L513.5 123.2L529.7 114.4L546 105" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round;stroke-dasharray:5 4"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">HSA (pre-tax money in)</text><line x1="242.4" x2="254.4" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2;stroke-dasharray:5 4"/><text x="258.4" y="40" style="fill:var(--muted)">Normal account (after-tax money)</text><text class="fibub-mark" x="546" y="280" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>The worked example (family cover, $8,750 from pay plus $1,000 from the employer, 6 % a year, nothing spent) run through hsa() from the HSA calculator for 0 to 30 years. The normal account starts with the take-home pay the HSA deposit really cost and ignores tax on its growth, so the true gap is wider.</figcaption></figure>
<!-- /fig:growth -->

## Where it is used

- **Paying this year's medical bills** with pre-tax money, which works like a discount equal to your tax rate.
- **A second retirement account.** After 65, withdrawals for non-medical costs are taxed like a traditional retirement account but carry no penalty.
- **Saving receipts.** Some people pay medical costs from other money now, keep the receipts and reimburse themselves later. Check the IRS rules first.

## Common mistakes

- **Going over the limit.** Employer money counts too. Extra contributions are taxed and can be penalised.
- **Contributing without an eligible plan.** Only months covered by an HSA-eligible plan count. Check with your plan and irs.gov.
- **Assuming every state agrees.** A few states, such as California and New Jersey, tax HSA money, so there is no state saving: type 0 as the state rate there. In states that follow the federal rules, type your state rate to count its saving.
- **Leaving the money in cash for decades.** Growth only happens if the account is invested, and investments can fall.
- **Spending on non-medical costs before 65.** That is taxed plus a 20% penalty.

## Questions people ask

**Does a married couple get two catch-ups?** Each spouse who is 55 or older can add a catch-up, but only into their own HSA. The calculator adds one catch-up for the age you type.

**Is an HSA better than a 401(k)?** They do different jobs. The HSA's payroll FICA saving and tax-free medical withdrawals make it unusually efficient; a common order is to take any employer 401(k) match first and then fund the HSA, but the right order depends on your situation. Check the official source and your plan.
