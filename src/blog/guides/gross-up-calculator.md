---
title: "What is a gross-up? Paying a bonus or reimbursement so it arrives after tax"
seoTitle: "What is a gross-up? Bonuses and reimbursements"
summary: "Why paying someone 1,000 as a taxed bonus leaves them with less, and how a gross-up works backwards from the take-home to the gross amount."
tools: [gross-up-calculator, salary-breakdown, hourly-salary, timesheet]
updated: 2026-12-08
sources:
  - "Standard algebra: gross = (net wanted + fixed deductions) / (1 - tax rate - other percent deductions). You type the rates, and this guide uses example rates only, not official ones. Check the official source or a payroll professional for the rates that apply to you."
---

A company promises to cover someone's 1,000 moving costs. If it adds 1,000 to their pay, tax takes part of it, and the person is out of pocket. To make them whole, the company must pay more than 1,000. That is a gross-up. This guide shows the maths and where it is used, and the [[gross-up-calculator]] does the sum. To go the usual way from gross to take-home, use the [[salary-breakdown]]; to turn pay into other periods, the [[hourly-salary]] converter; and for hours worked, the [[timesheet]].

## What it is

A **gross-up** is the gross amount that leaves a chosen net amount after deductions. If you keep a fraction of every extra unit paid (say 70% after a 30% tax), then:

gross = net wanted / fraction kept.

For 1,000 at 30% tax, gross = 1,000 / 0.7 = 1,428.57. A common mistake is to add 30% (1,300), but tax is also due on the extra 300.

Other percent deductions, such as pension or payroll contributions, reduce the fraction kept. Fixed deductions come off after, so they are added to the net before dividing. Some employers also pay payroll cost on top of the gross, which the tool shows as the total price.

## How to use it

1. Enter the take-home amount.
2. Enter the tax rate on the extra money, the other percent deductions and any fixed deductions.
3. Read the gross and check that gross minus the deductions equals your target.
4. Check whether the rate is flat or marginal for the person; a bonus can be withheld at a flat rate but taxed at the marginal rate later.

## A worked example

You want someone to take home 1,000. Income tax on the extra is 30% and other deductions are 7.65%, so they keep 62.35% of each unit. Gross = 1,000 / 0.6235 = 1,603.85. Tax is 481.16, other deductions are 122.69, and 1,603.85 - 481.16 - 122.69 = 1,000.00. The gross-up is 603.85 above the target. If the employer also pays 7.65% on the gross, the total cost is 1,726.54.

Suppose there is also a fixed 50 benefit deduction at 30% tax and no other percent: gross = (1,000 + 50) / 0.7 = 1,500.00.

## Checked with the tools

Every figure above was run through `grossUp()` in `src/lib/everyday/gross-up-calculator.ts`, the code the tool uses: 1,603.85 gross, 481.16 tax, 122.69 other, 1,726.54 employer cost, and 1,500.00 with the fixed deduction. The chart reruns it for tax rates from 0 to 60 percent against the simple add-on.

<!-- fig:curve -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 308" role="img" aria-label="At 30% tax you need 1428.57 gross, not 1300; at 50% you need 2000 against 1500." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Gross needed to take home 1,000</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Gross needed to take home 1,000</text><line x1="58" x2="546" y1="238.4" y2="238.4" style="stroke:var(--line)"/><text x="52" y="242.4" text-anchor="end" style="fill:var(--muted)">1e+3</text><line x1="58" x2="546" y1="179.6" y2="179.6" style="stroke:var(--line)"/><text x="52" y="183.6" text-anchor="end" style="fill:var(--muted)">1.5e+3</text><line x1="58" x2="546" y1="120.7" y2="120.7" style="stroke:var(--line)"/><text x="52" y="124.7" text-anchor="end" style="fill:var(--muted)">2e+3</text><line x1="58" x2="546" y1="61.8" y2="61.8" style="stroke:var(--line)"/><text x="52" y="65.8" text-anchor="end" style="fill:var(--muted)">2.5e+3</text><line x1="58" x2="58" y1="262" y2="266" style="stroke:var(--muted)"/><text x="58" y="279" text-anchor="middle" style="fill:var(--muted)">0%</text><line x1="139.3" x2="139.3" y1="262" y2="266" style="stroke:var(--muted)"/><text x="139.3" y="279" text-anchor="middle" style="fill:var(--muted)">10%</text><line x1="220.7" x2="220.7" y1="262" y2="266" style="stroke:var(--muted)"/><text x="220.7" y="279" text-anchor="middle" style="fill:var(--muted)">20%</text><line x1="302" x2="302" y1="262" y2="266" style="stroke:var(--muted)"/><text x="302" y="279" text-anchor="middle" style="fill:var(--muted)">30%</text><line x1="383.3" x2="383.3" y1="262" y2="266" style="stroke:var(--muted)"/><text x="383.3" y="279" text-anchor="middle" style="fill:var(--muted)">40%</text><line x1="464.7" x2="464.7" y1="262" y2="266" style="stroke:var(--muted)"/><text x="464.7" y="279" text-anchor="middle" style="fill:var(--muted)">50%</text><line x1="546" x2="546" y1="262" y2="266" style="stroke:var(--muted)"/><text x="546" y="279" text-anchor="middle" style="fill:var(--muted)">60%</text><line x1="58" x2="546" y1="262" y2="262" style="stroke:var(--muted)"/><text x="302" y="300" text-anchor="middle" style="fill:var(--ink)">Tax rate on the extra money</text><text transform="translate(14 156) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Gross amount</text><path d="M58 238.4L139.3 225.4L220.7 209L302 188L383.3 159.9L464.7 120.7L546 61.8" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 238.4L139.3 226.7L220.7 214.9L302 203.1L383.3 191.3L464.7 179.6L546 167.8" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round;stroke-dasharray:5 4"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">Gross-up (divide by what you keep)</text><line x1="328.8" x2="340.8" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2;stroke-dasharray:5 4"/><text x="344.8" y="40" style="fill:var(--muted)">Simple add-on (1,000 + tax %)</text><text class="fibub-mark" x="546" y="300" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>From grossUp() in the gross-up calculator, tax only, no other deductions. The gross rises faster than the rate because tax is also due on the gross-up itself: 1 / (1 - rate), not 1 + rate.</figcaption></figure>
<!-- /fig:curve -->

The gap widens quickly: the higher the rate, the more the add-on method undershoots.

## Why the rate matters so much

The fraction you keep is 1 minus the rate, so the gross grows as 1 / (1 - rate). At 10% the gross-up is 11% above the target, at 30% it is 43% above, and at 50% it doubles the target. This is why employers sometimes refuse to gross up large reimbursements: the cost is far above the headline figure. It is also why a contract that says "net 1,000" and a contract that says "1,000 gross" can differ by hundreds. When you read an offer, look for the words net, gross and grossed-up, and ask which one applies.

Also remember that the rate on a bonus depends on where the extra money lands. If it pushes someone into a higher tax band, the true marginal rate is higher than their usual rate, and a quick estimate with one flat number will undershoot.

## Where it is used

- **Relocation and reimbursement benefits** that are taxable to the employee.
- **Bonuses promised as a net figure** in offers or contracts.
- **Settlements and awards** where the recipient must receive an exact sum.
- **Contractor and freelance pricing,** when you want to keep a target after tax.

## Common mistakes

- **Adding the rate instead of dividing.** 1,000 plus 30% is not enough.
- **Using the average tax rate.** Use the marginal rate on the extra money.
- **Forgetting other deductions.** Pension and payroll contributions reduce what is kept.
- **Treating the answer as exact.** A bonus may be withheld at a flat rate and settled at tax time.

## Questions people ask

**Does the gross-up itself get taxed?** Yes, which is why the formula divides.

**Which tax rate do I use?** The combined marginal rate where the person lives. Check the official source or ask a payroll or tax professional.

**Is it the same as a tax-free amount?** No. A true tax-free benefit needs no gross-up.

Not tax advice. Example rates are not official.
