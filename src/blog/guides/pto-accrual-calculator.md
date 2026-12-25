---
title: "How paid time off accrues: pay periods, caps and carry-over explained"
seoTitle: "How PTO accrual works: rates, caps and year-end carry-over"
summary: "How employers build up paid time off by pay period or by hours worked, what a balance cap and a carry-over limit do, and how to project your balance on a date."
tools: [pto-accrual-calculator, timesheet, vacation-pay-calculator, hourly-salary]
updated: 2026-12-08
sources:
  - "Standard arithmetic on the policy you type in. Employers set their own rules and some places regulate carry-over and payout: check your handbook and the official source for your state or province. Pay periods are counted every 365.25 divided by periods-a-year days: an approximation. Not confirmed against any official page 2026-12-08."
---

Most people know how much paid time off they have today and have no idea what they will have by the time of the trip they are planning. This guide explains how accrual works, so you can forecast it. It covers the two common ways of earning PTO, caps and carry-over. To run your own numbers use the [[pto-accrual-calculator]]; to turn hours worked into pay, the [[timesheet]]; and to see what the time off is worth, the [[vacation-pay-calculator]].

## What it is

**Accrual** means PTO is earned gradually. There are two common methods:

- **Per pay period.** You earn a fixed number of hours each time you are paid. 4 hours every two weeks gives 26 x 4 = 104 hours a year, which is 13 eight-hour days.
- **Per hours worked.** You earn, say, 1 hour for every 30 worked. At 40 hours a week that is 52 x 40 / 30, about 69 hours a year.

Two limits matter. A **cap** (also called a maximum balance) stops accrual when your balance reaches it, so any pay periods spent at the cap earn nothing. A **carry-over limit** trims your balance at the year end; hours above the limit are lost unless the employer pays them out. Rules vary by employer and by state or province, so check your handbook. Some employers also front-load the year's hours on 1 January, add a waiting period before you can use any PTO, or raise the rate after several years of service. This tool handles a single rate; if yours changes on an anniversary, run it once for each stretch and carry the balance from one to the next.

## How to use it

1. Find your accrual rate and pay frequency on your offer letter, handbook or payslip.
2. Enter your balance and the date it was correct.
3. Pick the date you want a forecast for.
4. Add the cap, carry-over limit and any time you plan to take before then.

## A worked example

You have 20 hours, earn 4 hours every two weeks and are paid biweekly. From 8 December 2026 to 30 June 2027 there are 14 pay periods, so 20 + 14 x 4 = 76 hours, which is 9.5 eight-hour days. With a cap of 50 hours the balance stops at 50 and 26 hours of accrual is lost. If you start with 100 hours and your employer allows 40 to carry over, the first pay date of 2027 trims the balance to 40, and the end balance is 92. Taking 16 hours before 30 June leaves 60 hours, or 7.5 days.

## Checked with the tools

The worked example was run through the calculator's own code (`src/lib/everyday/pto-accrual-calculator.ts`) in Node: `accrue()` gave 76 hours (14 periods), 50 with the cap and 92 with the carry-over. The chart follows one starting balance of 60 hours and a 4-hour biweekly accrual from 1 December 2026 under three policies, over a year.

<!-- fig:policy -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 298" role="img" aria-label="Starting at 60 hours and earning 4 hours every two weeks, the balance reaches about 160 hours with no limits; it flattens at 80 with a cap; and a carry-over limit of 40 cuts it at the start of 2027." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>PTO balance over a year under three policies</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">PTO balance over a year under three policies</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--line)"/><text x="52" y="256" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="195.9" y2="195.9" style="stroke:var(--line)"/><text x="52" y="199.9" text-anchor="end" style="fill:var(--muted)">50</text><line x1="58" x2="546" y1="139.8" y2="139.8" style="stroke:var(--line)"/><text x="52" y="143.8" text-anchor="end" style="fill:var(--muted)">100</text><line x1="58" x2="546" y1="83.7" y2="83.7" style="stroke:var(--line)"/><text x="52" y="87.7" text-anchor="end" style="fill:var(--muted)">150</text><line x1="58" x2="58" y1="252" y2="256" style="stroke:var(--muted)"/><text x="58" y="269" text-anchor="middle" style="fill:var(--muted)">0</text><line x1="139.3" x2="139.3" y1="252" y2="256" style="stroke:var(--muted)"/><text x="139.3" y="269" text-anchor="middle" style="fill:var(--muted)">2</text><line x1="220.7" x2="220.7" y1="252" y2="256" style="stroke:var(--muted)"/><text x="220.7" y="269" text-anchor="middle" style="fill:var(--muted)">4</text><line x1="302" x2="302" y1="252" y2="256" style="stroke:var(--muted)"/><text x="302" y="269" text-anchor="middle" style="fill:var(--muted)">6</text><line x1="383.3" x2="383.3" y1="252" y2="256" style="stroke:var(--muted)"/><text x="383.3" y="269" text-anchor="middle" style="fill:var(--muted)">8</text><line x1="464.7" x2="464.7" y1="252" y2="256" style="stroke:var(--muted)"/><text x="464.7" y="269" text-anchor="middle" style="fill:var(--muted)">10</text><line x1="546" x2="546" y1="252" y2="256" style="stroke:var(--muted)"/><text x="546" y="269" text-anchor="middle" style="fill:var(--muted)">12</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--muted)"/><text x="302" y="290" text-anchor="middle" style="fill:var(--ink)">Months from 1 December 2026</text><text transform="translate(14 151) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Hours</text><path d="M58 184.7L76.7 180.2L95.4 175.7L114.1 171.2L132.8 166.7L151.5 162.2L170.2 157.7L188.9 153.2L207.6 148.8L226.3 144.3L245 139.8L263.7 135.3L282.4 130.8L301.1 126.3L319.8 121.8L338.6 117.3L357.3 112.8L376 108.4L394.7 103.9L413.4 99.4L432.1 94.9L452.1 90.4L470.8 85.9L489.5 81.4L508.2 76.9L526.9 72.4" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 184.7L76.7 180.2L95.4 175.7L114.1 171.2L132.8 166.7L151.5 162.2L170.2 162.2L188.9 162.2L207.6 162.2L226.3 162.2L245 162.2L263.7 162.2L282.4 162.2L301.1 162.2L319.8 162.2L338.6 162.2L357.3 162.2L376 162.2L394.7 162.2L413.4 162.2L432.1 162.2L452.1 162.2L470.8 162.2L489.5 162.2L508.2 162.2L526.9 162.2" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round;stroke-dasharray:5 4"/><path d="M58 184.7L76.7 180.2L95.4 175.7L114.1 175.7L114.1 202.6L132.8 198.1L151.5 193.6L170.2 189.2L188.9 184.7L207.6 180.2L226.3 175.7L245 171.2L263.7 166.7L282.4 162.2L301.1 157.7L319.8 153.2L338.6 148.8L357.3 144.3L376 139.8L394.7 135.3L413.4 130.8L432.1 126.3L452.1 121.8L470.8 117.3L489.5 112.8L508.2 108.4L526.9 103.9" style="fill:none;stroke:var(--muted);stroke-width:2;stroke-linejoin:round"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">No limits</text><line x1="148.8" x2="160.8" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2;stroke-dasharray:5 4"/><text x="164.8" y="40" style="fill:var(--muted)">Cap of 80 hours</text><line x1="282.8" x2="294.8" y1="36" y2="36" style="stroke:var(--muted);stroke-width:2"/><text x="298.8" y="40" style="fill:var(--muted)">Carry over 40</text><text class="fibub-mark" x="546" y="290" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Balance after each biweekly pay date from accrue(), starting at 60 hours with 4 hours earned per period. With no limits it keeps rising; a cap of 80 hours stops it; a carry-over limit of 40 hours cuts it on 1 January 2027, then it rises again.</figcaption></figure>
<!-- /fig:policy -->

With no limits the balance climbs steadily. A cap flattens it at 80 hours. A carry-over limit of 40 drops it at the start of 2027 and it climbs again from there.

## Where it is used

- Planning a holiday or parental leave with enough hours.
- Deciding whether to take time off before a cap or a year-end reset.
- Comparing two job offers with different accrual rates.
- Estimating a payout balance if you leave.

## Common mistakes

- Forgetting that accrual may stop at the cap.
- Assuming a carry-over limit, then losing hours at the year end.
- Mixing up weekly and biweekly pay: biweekly is 26 periods a year, not 24.
- Using calendar days, when the policy counts pay dates.
- Ignoring that new employees often wait before they can use PTO.

## Questions people ask

**Is it exact?** No, payroll dates may differ by a day or two; it is a forecast. **Does it count public holidays?** No. **What if I am part time?** Use hours worked mode with your weekly hours. **Can PTO be paid out?** In some places the law requires it; check the official source for your area.
