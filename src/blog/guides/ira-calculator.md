---
title: "Roth or traditional IRA: how the 2026 limits and income rules work"
seoTitle: "Roth or traditional IRA: 2026 limits and income rules"
summary: "The 2026 IRA limit and catch-up, how the Roth income phase-out shrinks your limit, and how to compare after-tax value of Roth and traditional."
tools: [ira-calculator, roth-vs-traditional, 401k-calculator, retirement-planner]
updated: 2026-12-08
sources:
  - "2026 limits and ranges: IRS, 401(k) limit increases to $24,500 for 2026, IRA limit increases to $7,500 (IR-2025-111), https://www.irs.gov/newsroom/401k-limit-increases-to-24500-for-2026-ira-limit-increases-to-7500 (checked 2026-12-08; the page is marked historical, see IRS Notice 2025-67)"
  - "Rounding up to the next $10 with a $200 minimum: IRS rules in Publication 590-A, not re-opened on 2026-12-08, check the official source."
  - "Tax rates and returns are assumptions you choose."
---

An IRA looks simple: put money in, let it grow, take it out later. The hard part is choosing between a Roth and a traditional account, and finding out how much your income lets you put in. This guide explains the 2026 limits, how the Roth phase-out works, and how to compare the two after tax. It is general education, not tax advice. To go deeper on the choice, use [[roth-vs-traditional]]; to add a workplace plan, the [[401k-calculator]]; and for the long view, the [[retirement-planner]].

## What it is

For 2026 you may put up to **$7,500** into IRAs, plus **$1,100** if you are 50 or older, and never more than you earned. The limit covers all your IRAs together.

- A **traditional IRA** may let you deduct the contribution now. Withdrawals in retirement are taxed as income.
- A **Roth IRA** gives no deduction, but qualified withdrawals are tax-free.

Income changes both. The Roth limit shrinks across a range of modified adjusted gross income (MAGI): **$153,000 to $168,000** for single filers and **$242,000 to $252,000** for married filing jointly. Inside the range the limit is L x (1 - (MAGI - low) / (high - low)), rounded up to the next $10, with a $200 minimum until it reaches zero. A traditional deduction shrinks the same way if you or your spouse have a plan at work, over **$81,000 to $91,000** (single) or **$129,000 to $149,000** (joint, you covered).

Which wins? If your tax rate in retirement is higher than now, Roth tends to win. If it is lower, traditional tends to win. With equal rates they are close, and the difference comes from what you do with the tax you save.

## How to use it

1. Enter your age, retirement age, filing status and MAGI.
2. Enter your yearly contribution and a return.
3. Enter your tax rate now and the one you expect in retirement.
4. Tick the workplace-plan box if it applies to you or your spouse.
5. Compare the after-tax values and read the notes about limits.

## A worked example

You are 35 and single, with MAGI of $90,000. You put in $7,500 a year until 65 at 6%, and your rate is 22% now and later. The Roth account grows to **$628,512.58**, all tax-free. The traditional account grows to the same amount before tax and pays **$138,272.77** of tax on the way out. The $1,650 of tax you save each year, invested outside the IRA with 15% tax on its gains, adds **$124,956.85**. Traditional ends at **$615,196.67**, so Roth is ahead by **$13,315.92**. At a 12% retirement rate the order flips.

At a MAGI of $160,000 as a single filer, the Roth limit is $7,500 x (1 - 7,000/15,000) = $4,000.

## Checked with the tools

The numbers above were run through the tool's own maths (`src/lib/money/ira-calculator.ts`) in Node 22: `compare()` for the 30-year example and `rothRoom()` for the $160,000 case. The chart reruns `rothRoom()` for incomes from $140,000 to $260,000 for single and joint filers: the limit is flat at $7,500, then slides to zero across each range.

<!-- fig:phaseout -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 298" role="img" aria-label="The Roth limit is $7,500 up to $153,000 (single) or $242,000 (joint) and falls to zero at $168,000 or $252,000; at $160,000 a single filer has $4000." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Roth IRA limit by income (under age 50)</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Roth IRA limit by income (under age 50)</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--line)"/><text x="52" y="256" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="201.5" y2="201.5" style="stroke:var(--line)"/><text x="52" y="205.5" text-anchor="end" style="fill:var(--muted)">2e+3</text><line x1="58" x2="546" y1="151" y2="151" style="stroke:var(--line)"/><text x="52" y="155" text-anchor="end" style="fill:var(--muted)">4e+3</text><line x1="58" x2="546" y1="100.5" y2="100.5" style="stroke:var(--line)"/><text x="52" y="104.5" text-anchor="end" style="fill:var(--muted)">6e+3</text><line x1="58" x2="546" y1="50" y2="50" style="stroke:var(--line)"/><text x="52" y="54" text-anchor="end" style="fill:var(--muted)">8e+3</text><line x1="58" x2="58" y1="252" y2="256" style="stroke:var(--muted)"/><text x="58" y="269" text-anchor="middle" style="fill:var(--muted)">$140k</text><line x1="139.3" x2="139.3" y1="252" y2="256" style="stroke:var(--muted)"/><text x="139.3" y="269" text-anchor="middle" style="fill:var(--muted)">$160k</text><line x1="220.7" x2="220.7" y1="252" y2="256" style="stroke:var(--muted)"/><text x="220.7" y="269" text-anchor="middle" style="fill:var(--muted)">$180k</text><line x1="302" x2="302" y1="252" y2="256" style="stroke:var(--muted)"/><text x="302" y="269" text-anchor="middle" style="fill:var(--muted)">$200k</text><line x1="383.3" x2="383.3" y1="252" y2="256" style="stroke:var(--muted)"/><text x="383.3" y="269" text-anchor="middle" style="fill:var(--muted)">$220k</text><line x1="464.7" x2="464.7" y1="252" y2="256" style="stroke:var(--muted)"/><text x="464.7" y="269" text-anchor="middle" style="fill:var(--muted)">$240k</text><line x1="546" x2="546" y1="252" y2="256" style="stroke:var(--muted)"/><text x="546" y="269" text-anchor="middle" style="fill:var(--muted)">$260k</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--muted)"/><text x="302" y="290" text-anchor="middle" style="fill:var(--ink)">Modified AGI</text><text transform="translate(14 151) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Roth limit ($)</text><path d="M58 62.6L70.2 62.6L82.4 62.6L94.6 62.6L106.8 62.6L119 87.9L131.2 125.5L143.4 163.6L155.6 201.2L167.8 239.4L180 252L192.2 252L204.4 252L216.6 252L228.8 252L241 252L253.2 252L265.4 252L277.6 252L289.8 252L302 252L314.2 252L326.4 252L338.6 252L350.8 252L363 252L375.2 252L387.4 252L399.6 252L411.8 252L424 252L436.2 252L448.4 252L460.6 252L472.8 252L485 252L497.2 252L509.4 252L521.6 252L533.8 252L546 252" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 62.6L70.2 62.6L82.4 62.6L94.6 62.6L106.8 62.6L119 62.6L131.2 62.6L143.4 62.6L155.6 62.6L167.8 62.6L180 62.6L192.2 62.6L204.4 62.6L216.6 62.6L228.8 62.6L241 62.6L253.2 62.6L265.4 62.6L277.6 62.6L289.8 62.6L302 62.6L314.2 62.6L326.4 62.6L338.6 62.6L350.8 62.6L363 62.6L375.2 62.6L387.4 62.6L399.6 62.6L411.8 62.6L424 62.6L436.2 62.6L448.4 62.6L460.6 62.6L472.8 62.6L485 119.4L497.2 176.3L509.4 233.1L521.6 252L533.8 252L546 252" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round;stroke-dasharray:5 4"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">Single</text><line x1="127.2" x2="139.2" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2;stroke-dasharray:5 4"/><text x="143.2" y="40" style="fill:var(--muted)">Married filing jointly</text><text class="fibub-mark" x="546" y="290" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>The 2026 Roth IRA limit for someone under 50 across the IRS phase-out ranges, from rothRoom() in the IRA calculator. The limit falls in steps of $10 (with a $200 minimum) once income passes the bottom of each range. Check the official source for the current ranges.</figcaption></figure>
<!-- /fig:phaseout -->

## Where it is used

- **Early career.** Lower income now often favours Roth.
- **Peak earning years.** A high bracket today makes the traditional deduction more valuable, if you can take it.
- **Near the phase-out.** A little income can cut your Roth limit, so people check before they contribute.
- **Mixing both.** Splitting contributions spreads the tax risk.

## Common mistakes

- **Using this year's income by habit.** The test uses MAGI, which can differ from your salary.
- **Forgetting the earned-income rule.** You cannot contribute more than you earned in the year.
- **Ignoring a plan at work.** It limits the traditional deduction at higher incomes.
- **Assuming the tax saved is spent.** The comparison is fair only if it is invested too.
- **Treating tax rates as certain.** Run the comparison with a few rates.

## Questions people ask

**What if my income is too high for a Roth?** Ask a tax professional what other routes exist. Rules change, so check the official source.

**Can I contribute to both?** Yes, but the combined limit is the same.

**Do the limits change each year?** The IRS reviews them yearly.
