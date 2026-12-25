---
title: "How many days of paid holiday do UK workers get by law?"
seoTitle: "How many days of paid holiday you get in the UK"
summary: "The legal minimum paid holiday in the UK explained: 5.6 weeks, the 28-day cap, part-time days, part-year starters and irregular hours."
tools: [uk-holiday-entitlement, vacation-pay-calculator, notice-period-calculator, uk-sick-pay]
updated: 2026-12-08
sources:
  - "Almost all workers get 5.6 weeks' paid holiday, capped at 28 days; regular part-time workers get 5.6 weeks pro rata (3 days a week = 16.8 days); irregular-hours workers build up leave from hours worked: GOV.UK, https://www.gov.uk/holiday-entitlement-rights (checked 2026-12-08)"
  - "The 12.07% accrual rate and a twelfth of the year per month worked for starters and leavers are standard practice and were not on the GOV.UK pages opened (https://www.gov.uk/calculate-your-holiday-entitlement and https://www.gov.uk/holiday-entitlement-rights/holiday-pay-the-basics, checked 2026-12-08). Check the official source."
---

Most UK workers are entitled to 5.6 weeks of paid holiday a year, but what that means in days depends on how you work. This guide explains the rule with examples, using the maths behind the [[uk-holiday-entitlement|holiday entitlement calculator]]. To put a pound value on your days use the [[vacation-pay-calculator]], and to plan an exit see the [[notice-period-calculator]]. If you are ill during leave, the [[uk-sick-pay]] guide covers that.

## What it is

The legal minimum is **5.6 weeks** of paid leave a year, which is your normal working week multiplied by 5.6. For someone on five days a week that is 28 days. The law caps the minimum at **28 days**, so a six-day-week worker also gets 28, not 33.6. Part-time workers get the same 5.6 weeks pro rata: 3 days a week gives 16.8 days and 2 days gives 11.2.

If you start or leave part-way through the leave year, employers usually give a twelfth of the year's entitlement for each month worked. If your hours are irregular, the usual method is to build up **12.07%** of the hours you work as leave. That figure is 5.6 divided by the 46.4 weeks that are not leave. Many employers round up to the nearest half day. Bank holidays may be counted inside the 5.6 weeks or given on top, depending on the contract, and a contract can always give more than the law.

## How to use it

1. Decide whether your week is regular or irregular.
2. For a regular week, enter the days you work each week.
3. If you started or leave mid-year, enter the months worked.
4. For irregular hours, enter the hours worked and keep 12.07%.
5. Read the days or hours and note the half-day rounding.

## A worked example

Ella works 4 days a week for the whole year: 5.6 x 4 = **22.4 days**, or 22.5 rounded up. Ravi works 5 days a week and leaves after 7 months: 28 x 7 / 12 = **16.33 days**, or 16.5 rounded up. Chen works 1,500 hours across the year on zero-hours terms: 1,500 x 12.07% = **181.05 hours** of paid holiday.

## Checked with the tools

The numbers come from `src/lib/money/uk-holiday-entitlement.ts`, the same code the calculator runs, checked in Node. The chart shows the days of holiday for one to seven working days a week: a straight rise of 5.6 days for each extra day until the 28-day cap is reached at five days. The rule is for guidance; check the official source.

<!-- fig:days -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 298" role="img" aria-label="Statutory holiday is 5.6 day at 1 day a week, 16.8 at 3, 28 at 5 and still 28 at 7 days, because of the 28-day cap." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Statutory holiday days by days worked a week</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Statutory holiday days by days worked a week</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--line)"/><text x="52" y="256" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="201.5" y2="201.5" style="stroke:var(--line)"/><text x="52" y="205.5" text-anchor="end" style="fill:var(--muted)">10</text><line x1="58" x2="546" y1="151" y2="151" style="stroke:var(--line)"/><text x="52" y="155" text-anchor="end" style="fill:var(--muted)">20</text><line x1="58" x2="546" y1="100.5" y2="100.5" style="stroke:var(--line)"/><text x="52" y="104.5" text-anchor="end" style="fill:var(--muted)">30</text><line x1="58" x2="546" y1="50" y2="50" style="stroke:var(--line)"/><text x="52" y="54" text-anchor="end" style="fill:var(--muted)">40</text><line x1="58" x2="58" y1="252" y2="256" style="stroke:var(--muted)"/><text x="58" y="269" text-anchor="middle" style="fill:var(--muted)">1</text><line x1="139.3" x2="139.3" y1="252" y2="256" style="stroke:var(--muted)"/><text x="139.3" y="269" text-anchor="middle" style="fill:var(--muted)">2</text><line x1="220.7" x2="220.7" y1="252" y2="256" style="stroke:var(--muted)"/><text x="220.7" y="269" text-anchor="middle" style="fill:var(--muted)">3</text><line x1="302" x2="302" y1="252" y2="256" style="stroke:var(--muted)"/><text x="302" y="269" text-anchor="middle" style="fill:var(--muted)">4</text><line x1="383.3" x2="383.3" y1="252" y2="256" style="stroke:var(--muted)"/><text x="383.3" y="269" text-anchor="middle" style="fill:var(--muted)">5</text><line x1="464.7" x2="464.7" y1="252" y2="256" style="stroke:var(--muted)"/><text x="464.7" y="269" text-anchor="middle" style="fill:var(--muted)">6</text><line x1="546" x2="546" y1="252" y2="256" style="stroke:var(--muted)"/><text x="546" y="269" text-anchor="middle" style="fill:var(--muted)">7</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--muted)"/><text x="302" y="290" text-anchor="middle" style="fill:var(--ink)">Days worked a week</text><text transform="translate(14 151) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Days of holiday</text><path d="M58 223.7L139.3 195.4L220.7 167.2L302 138.9L383.3 110.6L464.7 110.6L546 110.6" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 223.7L139.3 195.4L220.7 167.2L302 138.9L383.3 110.6L464.7 82.3L546 54" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round;stroke-dasharray:5 4"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">Statutory holiday (capped at 28)</text><line x1="314.4" x2="326.4" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2;stroke-dasharray:5 4"/><text x="330.4" y="40" style="fill:var(--muted)">5.6 x days, no cap</text><text class="fibub-mark" x="546" y="290" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Days of statutory holiday from regular() in the holiday tool, for one to seven days a week. The line rises 5.6 days per extra working day and flattens at the 28-day cap; the dashed line shows 5.6 x days without the cap.</figcaption></figure>
<!-- /fig:days -->

## Part-year and irregular workers

Starters and leavers are where mistakes happen. A person who starts in July does not get the full 28 days, only the share for the months left, and a leaver is usually paid for what they have built up but not taken. Irregular-hours workers build up leave as they work, so a quiet month adds little and a busy one adds more. Some employers pay the leave as a rolled-up amount with each wage, though that is only allowed in limited cases, so check with the official source. If you take more leave than you have earned, the employer may only recover it if your contract says so. Keep a note of the days you have taken to check your final payslip.

## Where it is used

- **Starting a new job**, to check your contract is not below the minimum.
- **Part-time and shift work**, where days are not obvious.
- **Zero-hours work**, to see how leave builds up.
- **Handing in notice**, to check unused leave pay.

## Common mistakes

- **Assuming 28 days for everyone.** It is for a five-day week.
- **Counting bank holidays twice** if your contract counts them within the 5.6 weeks.
- **Forgetting the cap** for six-day weeks.
- **Rounding down.** Rounding up is the common safe practice.

## Questions people ask

**Can I carry leave over?** Some leave can in certain cases; check the official source.

**Do I get paid for unused leave on leaving?** Normally yes for statutory leave accrued.

**Is 12.07% fixed?** It is the standard rate for irregular hours; change the rate box if told otherwise.
