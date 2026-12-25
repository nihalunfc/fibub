---
title: "Statutory sick pay explained: what you get and what changed in April 2026"
seoTitle: "Statutory sick pay explained (April 2026 changes)"
summary: "What Statutory Sick Pay pays per week and per day, how 80% of earnings works, and what the April 2026 changes mean for waiting days."
tools: [uk-sick-pay, uk-income-tax, salary-breakdown, uk-maternity-pay]
updated: 2026-12-08
sources:
  - "SSP is £123.25 a week or 80% of average weekly earnings if lower, for up to 28 weeks, for the full days you would normally have worked: GOV.UK, https://www.gov.uk/statutory-sick-pay and https://www.gov.uk/statutory-sick-pay/what-youll-get (checked 2026-12-08)"
  - "From 6 April 2026 SSP is paid from the first full day of sickness (waiting days removed) and the lower earnings limit requirement was removed: GOV.UK, Employment Rights Act factsheet, https://www.gov.uk/government/publications/employment-rights-bill-factsheets/statutory-sick-pay (checked 2026-12-08). Check the official source."
---

Being off sick is stressful enough without wondering how much you will be paid. Statutory Sick Pay (SSP) is the legal minimum, and the rules changed in April 2026. This guide explains the changes in pounds, based on the maths in the [[uk-sick-pay|sick pay calculator]]. To see what a week of pay looks like after tax, try the [[uk-income-tax]] tool or the [[salary-breakdown]] tool, and for family leave see [[uk-maternity-pay]].

## What it is

SSP is paid by your employer for the days you would normally have worked but cannot because you are ill. For 2026/27 the rate is **£123.25 a week**, or **80% of your average weekly earnings** if that is lower. It is paid for up to 28 weeks.

Two things changed from 6 April 2026. SSP now starts on your **first full day** off, where before the first three qualifying days were unpaid waiting days. And the old rule that you must earn at least a minimum amount a week (the lower earnings limit) was removed, so more people, especially on low or irregular pay, now qualify.

The two numbers meet at £123.25 divided by 0.8, about **£154.06 a week**. If you earn less than that, SSP is 80% of your pay; if you earn more, it is the flat weekly rate. To turn the week into days, divide by the number of days you normally work. On a five-day week that is £24.65 a day.

## How to use it

1. Find your average weekly earnings before tax, normally over the 8 weeks before you fell ill.
2. Count how many days you normally work in a week.
3. Count the days off sick that you would have worked.
4. Leave waiting days at 0 for a spell that starts after 5 April 2026.
5. Read the weekly rate, daily rate and total.

## A worked example

Tom earns £140 a week from a 4-day job. 80% of £140 is £112, which is less than £123.25, so his weekly SSP is **£112** and the daily rate is £28. He is off for 8 working days, which is two weeks, so SSP is **£224** before tax. Had he earned £400 a week the weekly rate would be £123.25, and 8 days on a four-day week would give **£246.50**.

## Checked with the tools

The sums come from `src/lib/money/uk-sick-pay.ts`, the same code the calculator runs, checked in Node. The chart shows weekly SSP for earnings from £0 to £300 a week: it rises along the 80% line and then goes flat at £123.25. Rates are for 2026/27: check the official source.

<!-- fig:weekly -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 280" role="img" aria-label="Weekly SSP is £32 at £40 a week, £80 at £100 a week and £123.25 at £300 a week, flat at £123.25 above about £154 a week." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Weekly SSP by average weekly earnings</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Weekly SSP by average weekly earnings</text><line x1="58" x2="546" y1="234" y2="234" style="stroke:var(--line)"/><text x="52" y="238" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="161.9" y2="161.9" style="stroke:var(--line)"/><text x="52" y="165.9" text-anchor="end" style="fill:var(--muted)">50</text><line x1="58" x2="546" y1="89.7" y2="89.7" style="stroke:var(--line)"/><text x="52" y="93.7" text-anchor="end" style="fill:var(--muted)">100</text><line x1="58" x2="58" y1="234" y2="238" style="stroke:var(--muted)"/><text x="58" y="251" text-anchor="middle" style="fill:var(--muted)">£0</text><line x1="139.3" x2="139.3" y1="234" y2="238" style="stroke:var(--muted)"/><text x="139.3" y="251" text-anchor="middle" style="fill:var(--muted)">£50</text><line x1="220.7" x2="220.7" y1="234" y2="238" style="stroke:var(--muted)"/><text x="220.7" y="251" text-anchor="middle" style="fill:var(--muted)">£100</text><line x1="302" x2="302" y1="234" y2="238" style="stroke:var(--muted)"/><text x="302" y="251" text-anchor="middle" style="fill:var(--muted)">£150</text><line x1="383.3" x2="383.3" y1="234" y2="238" style="stroke:var(--muted)"/><text x="383.3" y="251" text-anchor="middle" style="fill:var(--muted)">£200</text><line x1="464.7" x2="464.7" y1="234" y2="238" style="stroke:var(--muted)"/><text x="464.7" y="251" text-anchor="middle" style="fill:var(--muted)">£250</text><line x1="546" x2="546" y1="234" y2="238" style="stroke:var(--muted)"/><text x="546" y="251" text-anchor="middle" style="fill:var(--muted)">£300</text><line x1="58" x2="546" y1="234" y2="234" style="stroke:var(--muted)"/><text x="302" y="272" text-anchor="middle" style="fill:var(--ink)">Average weekly earnings (£)</text><text transform="translate(14 133) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Weekly SSP (£)</text><line x1="308.6" x2="308.6" y1="32" y2="234" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="312.6" y="44" text-anchor="start" style="fill:var(--muted)">£154.06: 80% meets £123.25</text><path d="M58 234L90.5 210.9L123.1 187.8L155.6 164.7L188.1 141.7L220.7 118.6L253.2 95.5L285.7 72.4L318.3 56.2L350.8 56.2L383.3 56.2L415.9 56.2L448.4 56.2L480.9 56.2L513.5 56.2L546 56.2" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><text class="fibub-mark" x="546" y="272" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Weekly Statutory Sick Pay for 2026/27 from ssp() in the sick pay tool. Below about £154 a week of pay, SSP is 80% of pay; above it, SSP stays at the flat £123.25.</figcaption></figure>
<!-- /fig:weekly -->

## Why it is lower than wages

SSP is meant as a safety net, not a replacement for a salary. On a £500 a week job, the weekly rate of £123.25 is only about a quarter of normal pay, so a fortnight off costs around £750 in lost wages. If your employer has an occupational sick pay scheme, it may pay full wages for some weeks first, and SSP then counts inside it. Universal Credit or other support may help if you are off for a long time, so check the official source. It is also worth knowing that SSP follows the days you would have worked, so a worker on three days a week gets the same weekly amount, spread over fewer days.

## Where it is used

- **Checking a payslip** after a spell of illness.
- **Budgeting** before taking time off.
- **Comparing with company sick pay**, which may pay full wages.
- **Employers** estimating cover costs.

## Common mistakes

- **Counting weekends** you would not have worked.
- **Using the old three waiting days** for a new spell.
- **Forgetting the 80% limit** for low earners.
- **Treating SSP as take-home.** Tax and National Insurance are taken off.

## Questions people ask

**What if I work for two employers?** You may get SSP from each one.

**Is there a limit?** SSP stops after 28 weeks. Other benefits may then help.

**Does a fit note matter?** Employers can ask for evidence after 7 days. Check the official source.
