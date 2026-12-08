---
title: "How US federal income tax brackets work, with 2026 numbers"
summary: "Why a higher bracket never cuts your take-home pay, how the standard deduction and credits work, and the difference between marginal and effective tax rate."
tools: [us-income-tax, us-paycheck, self-employment-tax-calculator, uk-income-tax]
updated: 2026-12-08
sources:
  - "2026 federal brackets, standard deduction (16,100 single or married filing separately, 32,200 joint, 24,150 head of household) and extra 1,650 (2,050 if single or head of household) for each person 65 or older or blind: IRS Rev. Proc. 2025-32, https://www.irs.gov/pub/irs-drop/rp-25-32.pdf (checked 2026-12-08)"
  - "Child tax credit 2,200 a child, reduced 50 for each 1,000 over 200,000 (400,000 joint): IRS, as used in the US paycheck calculator (checked 2026-11-10; not re-opened on 2026-12-08, check the official source)"
  - "The new deductions for seniors, tips and overtime from the 2025 law are not included and were not described in the page opened."
---

Every year, millions of Americans ask whether a raise could push them into a bracket where they take home less. It cannot, and this guide shows why, with the 2026 numbers behind the [[us-income-tax]] tool. For your paycheck after Social Security and Medicare, use the [[us-paycheck]] calculator; if you work for yourself, the [[self-employment-tax-calculator]] adds the extra tax; and the [[uk-income-tax]] calculator shows how the same idea works in the UK.

## What it is

US federal income tax is **progressive and marginal**. Your income is cut into slices, and each slice is taxed at its own rate. For a single filer in 2026 the slices are: the first 12,400 of taxable income at 10%, up to 50,400 at 12%, up to 105,700 at 22%, up to 201,750 at 24%, then 32%, 35% and 37% above 640,600 (the top rates apply at higher levels for other filing statuses). Only the dollars above a threshold pay the higher rate.

**Taxable income** is not your pay. You start with total income, subtract adjustments such as pre-tax 401(k) contributions to get adjusted gross income, then subtract either the **standard deduction** (16,100 for single filers, 32,200 for married couples filing jointly, 24,150 for heads of household) or your itemized deductions if they are bigger. Credits, such as the 2,200 child tax credit, come off the tax itself afterwards.

Two rates describe the result. The **marginal rate** is the rate on your next dollar. The **effective rate** is total tax divided by income, which is always lower. Compare the tax with what was **withheld**: if more was withheld, you get a refund; if less, you owe the difference.

## How to use it

1. Pick the filing status you will use on your return.
2. Enter wages and any other taxable income.
3. Subtract pre-tax contributions, and add itemized deductions only if they beat the standard one.
4. Add children and anyone 65 or blind.
5. Enter the tax withheld from your pay stubs (W-2, box 2).
6. Read the tax, the bracket table and the refund or amount owed.

## A worked example

A single worker earns 80,000. Subtract the 16,100 standard deduction: **63,900** is taxable. The first 12,400 pays 10%, which is 1,240. The next 38,000 (up to 50,400) pays 12%, which is 4,560. The last 13,500 pays 22%, which is 2,970. The total is **8,770**. The marginal rate is 22%, yet the effective rate is only 13.7% of taxable income and 11% of all wages. If the employer withheld 10,000, the refund is about 1,230. A 1,000 raise would be taxed at 22%, so 220 goes in tax and 780 stays with the worker.

## Checked with the tools

All of these numbers come from `usIncomeTax()` in `src/lib/money/us-income-tax.ts`, which reuses the bracket table in the US paycheck calculator. A single filer at 80,000 gets a tax of 8,770; a married couple at the same wages pays an effective rate of about 6.6%, because their brackets are twice as wide and the standard deduction is double. The chart plots the marginal rate (steps) and the effective rate (curves) for wages up to 400,000.

<!-- fig:rates -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 308" role="img" aria-label="Single at 80,000: tax 8770, marginal 22%, share of income 11%. Married jointly at the same wages: 6.6%." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Marginal and effective tax rate, 2026</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Marginal and effective tax rate, 2026</text><line x1="58" x2="546" y1="262" y2="262" style="stroke:var(--line)"/><text x="52" y="266" text-anchor="end" style="fill:var(--muted)">0%</text><line x1="58" x2="546" y1="209" y2="209" style="stroke:var(--line)"/><text x="52" y="213" text-anchor="end" style="fill:var(--muted)">10%</text><line x1="58" x2="546" y1="156" y2="156" style="stroke:var(--line)"/><text x="52" y="160" text-anchor="end" style="fill:var(--muted)">20%</text><line x1="58" x2="546" y1="103" y2="103" style="stroke:var(--line)"/><text x="52" y="107" text-anchor="end" style="fill:var(--muted)">30%</text><line x1="58" x2="546" y1="50" y2="50" style="stroke:var(--line)"/><text x="52" y="54" text-anchor="end" style="fill:var(--muted)">40%</text><line x1="58" x2="58" y1="262" y2="266" style="stroke:var(--muted)"/><text x="58" y="279" text-anchor="middle" style="fill:var(--muted)">0k</text><line x1="180" x2="180" y1="262" y2="266" style="stroke:var(--muted)"/><text x="180" y="279" text-anchor="middle" style="fill:var(--muted)">100k</text><line x1="302" x2="302" y1="262" y2="266" style="stroke:var(--muted)"/><text x="302" y="279" text-anchor="middle" style="fill:var(--muted)">200k</text><line x1="424" x2="424" y1="262" y2="266" style="stroke:var(--muted)"/><text x="424" y="279" text-anchor="middle" style="fill:var(--muted)">300k</text><line x1="546" x2="546" y1="262" y2="266" style="stroke:var(--muted)"/><text x="546" y="279" text-anchor="middle" style="fill:var(--muted)">400k</text><line x1="58" x2="546" y1="262" y2="262" style="stroke:var(--muted)"/><text x="302" y="300" text-anchor="middle" style="fill:var(--ink)">Wages for the year</text><text transform="translate(14 156) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Rate of tax</text><path d="M58 209L70.2 209L82.4 209L94.6 198.4L106.8 198.4L119 198.4L131.2 198.4L143.4 145.4L155.6 145.4L167.8 145.4L180 145.4L192.2 145.4L204.4 145.4L216.6 134.8L228.8 134.8L241 134.8L253.2 134.8L265.4 134.8L277.6 134.8L289.8 134.8L302 134.8L314.2 134.8L326.4 92.4L338.6 92.4L350.8 92.4L363 92.4L375.2 92.4L387.4 92.4L399.6 76.5L411.8 76.5L424 76.5L436.2 76.5L448.4 76.5L460.6 76.5L472.8 76.5L485 76.5L497.2 76.5L509.4 76.5L521.6 76.5L533.8 76.5L546 76.5" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 262L70.2 262L82.4 251.9L94.6 237.1L106.8 227L119 221.7L131.2 217.5L143.4 212.2L155.6 203.7L167.8 197.3L180 192L192.2 187.8L204.4 184.6L216.6 180.9L228.8 177.2L241 174.6L253.2 171.9L265.4 169.8L277.6 168.2L289.8 166.1L302 164.5L314.2 163.4L326.4 161.3L338.6 158.7L350.8 156L363 153.4L375.2 150.7L387.4 148.6L399.6 146.5L411.8 143.8L424 141.7L436.2 139.6L448.4 137.5L460.6 135.9L472.8 133.7L485 132.1L497.2 130.6L509.4 129.5L521.6 127.9L533.8 126.9L546 125.3" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><path d="M58 262L70.2 262L82.4 262L94.6 262L106.8 251.9L119 242.9L131.2 237.1L143.4 231.3L155.6 227L167.8 223.8L180 221.7L192.2 219.6L204.4 217.5L216.6 216.4L228.8 212.2L241 207.9L253.2 203.7L265.4 200.5L277.6 197.3L289.8 194.7L302 192L314.2 189.9L326.4 187.8L338.6 186.2L350.8 184.6L363 182.5L375.2 180.9L387.4 178.8L399.6 177.2L411.8 176.1L424 174.6L436.2 173.5L448.4 171.9L460.6 170.8L472.8 169.8L485 168.7L497.2 168.2L509.4 167.1L521.6 166.1L533.8 165.5L546 164.5" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">Single, marginal</text><line x1="199.2" x2="211.2" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="215.2" y="40" style="fill:var(--muted)">Single, share of all income</text><line x1="419.6" x2="431.6" y1="36" y2="36" style="stroke:var(--ink);stroke-width:2"/><text x="435.6" y="40" style="fill:var(--muted)">Married jointly, share of all income</text><text class="fibub-mark" x="546" y="300" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>From usIncomeTax() with the 2026 brackets and standard deduction, wages only, no credits. The marginal rate jumps at each bracket, but the share of all income taxed climbs slowly because lower slices keep their lower rates.</figcaption></figure>
<!-- /fig:rates -->

## Where it is used

- **Checking a W-4.** If your withholding is too low, run the numbers before April.
- **Planning a raise or side income.** You see what share of the extra pay the bracket really takes.
- **Choosing between 401(k) and take-home.** Pre-tax money saves tax at your marginal rate.
- **Comparing filing statuses.** Joint and head of household have wider brackets and bigger deductions than single.

## Common mistakes

- **Applying the top bracket to all income.** Only the slice above the threshold is taxed at that rate.
- **Forgetting the deduction.** Brackets apply to taxable income, not wages.
- **Mixing up credits and deductions.** A 2,200 credit cuts tax by 2,200; a deduction of 2,200 cuts it by far less.
- **Ignoring other taxes.** Social Security, Medicare, self-employment and state taxes are separate and not in this estimate.
- **Skipping the official source.** Rules and thresholds change; check irs.gov before you file.

## Questions people ask

**Can a raise lower my take-home pay?** No. A higher bracket affects only the extra dollars.

**What is the difference between a refund and a lower tax?** A refund means more was withheld than the tax; it is your own money back.

**Does this include state tax?** No. State income tax is separate.
