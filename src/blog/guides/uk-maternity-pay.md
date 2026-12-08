---
title: "How much is statutory maternity pay, and why does it drop after six weeks?"
seoTitle: "How statutory maternity pay works in the UK"
summary: "What the 90% rate, the flat rate and the 39 weeks of Statutory Maternity Pay mean in pounds, who qualifies and when your pay falls."
tools: [uk-maternity-pay, uk-income-tax, salary-breakdown, uk-sick-pay]
updated: 2026-12-08
sources:
  - "Statutory Maternity Pay: up to 39 weeks, 90% of average weekly earnings for the first 6 weeks, then £194.32 or 90% if lower: GOV.UK, https://www.gov.uk/maternity-pay-leave/pay (checked 2026-12-08)"
  - "Eligibility: 26 weeks continuous employment into the qualifying week (the 15th week before the due week) and average earnings of at least £129 a week: GOV.UK, https://www.gov.uk/maternity-pay-leave/eligibility (checked 2026-12-08). The 28-day notice rule was not on the page and is not checked here. Check the official source."
---

Statutory Maternity Pay is the legal minimum an employer must pay while you are off to have a baby, and it falls sharply after the first weeks. This guide explains the rules in pounds, using the numbers behind the [[uk-maternity-pay|maternity pay calculator]]. To see what you keep after tax, use the [[uk-income-tax]] calculator, and to compare it with your normal pay look at the [[salary-breakdown]] tool.

## What it is

Statutory Maternity Pay, or SMP, lasts up to **39 weeks**. It has two parts:

- **Weeks 1 to 6:** 90% of your average weekly earnings, with no upper limit.
- **Weeks 7 to 39:** £194.32 a week for 2026/27, or 90% of your average weekly earnings if that is less.

So the higher your pay, the bigger the drop at week 7. The point where the two rates are equal is £194.32 divided by 0.9, which is about **£215.91 a week**. Below that, 90% of your pay is already under the flat rate and you get 90% for the whole 39 weeks.

To qualify you normally need 26 weeks with your employer by the qualifying week (the 15th week before the baby is due), and average earnings of at least £129 a week. Average weekly earnings are your pay over the 8 weeks to the end of the qualifying week, divided by 8. If you miss the tests you may be able to claim Maternity Allowance instead. SMP is taxed, and National Insurance is taken, like normal pay. Some employers pay more than the minimum, so read your contract.

## How to use it

1. Find your gross pay for the 8 weeks up to the qualifying week and divide by 8.
2. Check you have 26 weeks of service by that week.
3. Enter both figures in the calculator.
4. Leave the rates as they are, or change them if you read newer ones on gov.uk.
5. Reduce the weeks if you plan to return early.
6. Note the weekly amounts and plan your budget around the lower one.

## A worked example

Noor earns £300 a week on average and has 3 years of service. For 6 weeks she gets 90% of £300 = £270 a week, which is **£1,620**. After that 90% would still be £270, but the flat rate is lower, so she gets £194.32 a week for 33 weeks, which is **£6,412.56**. The total is **£8,032.56** before tax. Her weekly pay drops by £75.68 at week 7, and that is the figure to budget around.

## Checked with the tools

The numbers above come from the calculator's own maths in `src/lib/money/uk-maternity-pay.ts`, run in Node. The chart reruns it for weekly pay from £130 to £1,500. The total climbs steeply while 90% of pay is under the flat rate, then more slowly, because only the first 6 weeks rise with pay. Rates are for 2026/27: check the official source.

<!-- fig:total -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 298" role="img" aria-label="Total SMP is £4563 at £130 a week, £8518.56 at £390 a week and £14836.56 at £1,560 a week; paying 90% for all 39 weeks would be £54756." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Total SMP over 39 weeks by average weekly pay</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Total SMP over 39 weeks by average weekly pay</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--line)"/><text x="52" y="256" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="178.5" y2="178.5" style="stroke:var(--line)"/><text x="52" y="182.5" text-anchor="end" style="fill:var(--muted)">20</text><line x1="58" x2="546" y1="105.1" y2="105.1" style="stroke:var(--line)"/><text x="52" y="109.1" text-anchor="end" style="fill:var(--muted)">40</text><line x1="99" x2="99" y1="252" y2="256" style="stroke:var(--muted)"/><text x="99" y="269" text-anchor="middle" style="fill:var(--muted)">£250</text><line x1="184.3" x2="184.3" y1="252" y2="256" style="stroke:var(--muted)"/><text x="184.3" y="269" text-anchor="middle" style="fill:var(--muted)">£500</text><line x1="269.6" x2="269.6" y1="252" y2="256" style="stroke:var(--muted)"/><text x="269.6" y="269" text-anchor="middle" style="fill:var(--muted)">£750</text><line x1="354.9" x2="354.9" y1="252" y2="256" style="stroke:var(--muted)"/><text x="354.9" y="269" text-anchor="middle" style="fill:var(--muted)">£1000</text><line x1="440.2" x2="440.2" y1="252" y2="256" style="stroke:var(--muted)"/><text x="440.2" y="269" text-anchor="middle" style="fill:var(--muted)">£1250</text><line x1="525.5" x2="525.5" y1="252" y2="256" style="stroke:var(--muted)"/><text x="525.5" y="269" text-anchor="middle" style="fill:var(--muted)">£1500</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--muted)"/><text x="302" y="290" text-anchor="middle" style="fill:var(--ink)">Average weekly earnings (£)</text><text transform="translate(14 151) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Total before tax (£ thousands)</text><path d="M58 235.1L102.4 223.4L146.7 220.8L191.1 218.2L235.5 215.6L279.8 213.1L324.2 210.5L368.5 207.9L412.9 205.4L457.3 202.8L501.6 200.2L546 197.6" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 235.1L102.4 218.6L146.7 201.7L191.1 184.8L235.5 168.3L279.8 151.4L324.2 134.8L368.5 117.9L412.9 101.1L457.3 84.5L501.6 67.6L546 50.7" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round;stroke-dasharray:5 4"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">SMP (6 weeks at 90%, then lower of £194.32 or 90%)</text><line x1="444" x2="456" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2;stroke-dasharray:5 4"/><text x="460" y="40" style="fill:var(--muted)">90% for all 39 weeks</text><text class="fibub-mark" x="546" y="290" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Total Statutory Maternity Pay for 2026/27 from smp() in the maternity pay tool, for weekly pay from £130 to £1,560. The solid line is the real rule; the dashed line is what 90% for all 39 weeks would give. The gap grows with pay because only the first 6 weeks rise with it.</figcaption></figure>
<!-- /fig:total -->

## Why the drop matters

Many people plan their year as if the first six weeks' pay will carry on. It will not, unless you earn less than about £216 a week. A person on £700 a week gets £630 a week for six weeks, then £194.32, a fall of more than two thirds. Saving a little from the high weeks, or asking whether your employer pays an enhanced rate, makes the gap easier to manage. Statutory Shared Parental Pay uses the same flat rate and the same 90% rule, so if you share leave with a partner the lower weekly figure is the one to plan around. Always confirm the figures with your payroll team and the official source, because they are reviewed each April.

## Where it is used

- **Planning a budget** before leave starts, so you know the lowest weekly figure.
- **Deciding when to return**, by comparing the weeks you want against the weekly rate.
- **Talking to your employer** about enhanced maternity pay, using SMP as the baseline.
- **Partners and advisers** checking a payslip.

## Common mistakes

- **Using your take-home pay** instead of gross pay: SMP is based on pay before tax.
- **Expecting 90% for all 39 weeks.** After week 6 the flat rate usually applies.
- **Counting the wrong weeks.** The qualifying week is fixed by the due date, not by when you stop work.
- **Forgetting tax.** The figures here are before tax and National Insurance.

## Questions people ask

**Does the flat rate change?** Yes, it is reviewed every April, so use the editable rate box and check the official source.

**Can I get SMP if I am self-employed?** No. You may qualify for Maternity Allowance, so check gov.uk.

**Does my employer have to pay more?** Not by law, but many do. Your contract or staff handbook says.
