---
title: "How public holiday pay is worked out: the 1/20 rule and the average day"
seoTitle: "How public holiday pay is worked out in Canada"
summary: "Why Ontario divides four weeks of wages by 20, how BC and Alberta use an average day, what changes if you work the holiday, and who may not qualify."
tools: [stat-holiday-pay, vacation-pay-calculator, ontario-overtime-calculator, timesheet]
updated: 2026-12-08
sources:
  - "Opened 2026-12-08: ontario.ca (Your guide to the Employment Standards Act, Public holidays); canada.ca (Annual vacations and general holidays); gov.bc.ca (Calculate statutory holiday pay); alberta.ca (General holidays); gnb.ca (Paid public holidays, vacation time and pay)."
  - "Other provinces and territories were not opened. Check the official source for yours. Not legal advice."
---

If a public holiday falls on a day you normally work, you are usually paid for it even if you stay home, and paid extra if you work. The amount depends on a formula that changes by province. This guide explains where the formulas come from, and the [[stat-holiday-pay]] tool does the arithmetic. For the wages that go into it, the [[ontario-overtime-calculator]] and [[timesheet]] help, and [[vacation-pay-calculator]] covers the other paid time off.

## What it is

Public holiday pay (also called stat or statutory holiday pay) is meant to give an ordinary day's pay for a day you do not work. Because many people do not work the same hours every day, the law needs a fair "ordinary day". There are two common ways.

**The 1/20 rule (Ontario, federal).** Add up the regular wages earned in the four weeks before the holiday and divide by 20. Four weeks of a five-day week is 20 working days, so the result is the average day. In Ontario the vacation pay payable on those wages is added first, and overtime premium is left out. Federal rules leave out overtime pay.

**The average day (BC, Alberta).** Divide the wages in a period by the days you actually worked. BC uses the 30 calendar days before the holiday, and Alberta uses four weeks. This helps part-time and irregular workers, whose average day is shorter than a full-time day.

**Regular day's pay (New Brunswick).** Your usual hours at your usual rate.

If you work the holiday, you generally get premium pay, commonly 1.5 times your rate for the hours worked, as well as the holiday pay. BC pays 2 times after 12 hours. Ontario and Alberta also let the employer give regular pay for the hours worked plus a paid day off later instead.

## How to use it

1. Choose where you work.
2. Type the wages from the period the page names.
3. Give the days worked (BC, Alberta) or your hourly rate and regular hours (New Brunswick).
4. Tick the box if you worked, with your rate and hours.
5. Read the holiday pay, the pay for working, and any alternative option.
6. Copy the result.

## A worked example

In Ontario, Dev earned $4,000 in the four weeks before the holiday's work week.

- Vacation pay at 4% is $160.00.
- Holiday pay is ($4,000 + $160) / 20 = **$208.00**.
- If he works 8 hours at $25 an hour with premium pay: 8 x $25 x 1.5 = $300.00, so the day pays **$508.00**.
- With the other option, regular pay for the hours plus holiday pay: $200.00 + $208.00 = $408.00, plus a paid day off later.

In BC, Mei's average day is $3,000 / 20 = $150.00. A 14-hour shift at $25 pays 12 x $25 x 1.5 = $450.00 plus 2 x $25 x 2 = $100.00 plus the $150.00, **$700.00** in all.

## Checked with the tools

The numbers above were run through the tool's own code (`src/lib/everyday/stat-holiday-pay.ts`) in Node: `holidayPay()` gave $208.00 for Ontario, $508.00 for 8 hours worked and $408.00 for the substitute-day option, and for BC $150.00, $450.00 for 8 hours and $700.00 for 14. The chart plots total pay for the day against hours worked for both places, so you can see the BC line bend upward after 12 hours.

<!-- fig:holiday-premium -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 318" role="img" aria-label="At $25 an hour, Ontario pays $508.00 for 8 hours and BC $450.00; BC's line steepens after 12 hours ($700.00 at 14 hours)." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Pay for working a public holiday, by hours worked</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Pay for working a public holiday, by hours worked</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--line)"/><text x="52" y="276" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="216.5" y2="216.5" style="stroke:var(--line)"/><text x="52" y="220.5" text-anchor="end" style="fill:var(--muted)">200</text><line x1="58" x2="546" y1="161" y2="161" style="stroke:var(--line)"/><text x="52" y="165" text-anchor="end" style="fill:var(--muted)">400</text><line x1="58" x2="546" y1="105.5" y2="105.5" style="stroke:var(--line)"/><text x="52" y="109.5" text-anchor="end" style="fill:var(--muted)">600</text><line x1="58" x2="546" y1="50" y2="50" style="stroke:var(--line)"/><text x="52" y="54" text-anchor="end" style="fill:var(--muted)">800</text><line x1="58" x2="58" y1="272" y2="276" style="stroke:var(--muted)"/><text x="58" y="289" text-anchor="middle" style="fill:var(--muted)">0</text><line x1="210.5" x2="210.5" y1="272" y2="276" style="stroke:var(--muted)"/><text x="210.5" y="289" text-anchor="middle" style="fill:var(--muted)">5</text><line x1="363" x2="363" y1="272" y2="276" style="stroke:var(--muted)"/><text x="363" y="289" text-anchor="middle" style="fill:var(--muted)">10</text><line x1="515.5" x2="515.5" y1="272" y2="276" style="stroke:var(--muted)"/><text x="515.5" y="289" text-anchor="middle" style="fill:var(--muted)">15</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--muted)"/><text x="302" y="310" text-anchor="middle" style="fill:var(--ink)">Hours worked on the holiday</text><text transform="translate(14 161) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Pay for the day ($)</text><path d="M73.3 209.1L88.5 203.9L103.8 198.7L119 193.5L134.3 188.3L149.5 183.1L164.8 177.9L180 172.7L195.3 167.5L210.5 162.2L225.8 157L241 151.8L256.3 146.6L271.5 141.4L286.8 136.2L302 131L317.3 125.8L332.5 120.6L347.8 115.4L363 110.2L378.3 105L393.5 99.8L408.8 94.6L424 89.4L439.3 84.2L454.5 79L469.8 73.8L485 68.6L500.3 63.4L515.5 58.2L530.8 53L546 47.8" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M73.3 225.2L88.5 220L103.8 214.8L119 209.6L134.3 204.4L149.5 199.2L164.8 194L180 188.8L195.3 183.5L210.5 178.3L225.8 173.1L241 167.9L256.3 162.7L271.5 157.5L286.8 152.3L302 147.1L317.3 141.9L332.5 136.7L347.8 131.5L363 126.3L378.3 121.1L393.5 115.9L408.8 110.7L424 105.5L439.3 98.6L454.5 91.6L469.8 84.7L485 77.8L500.3 70.8L515.5 63.9L530.8 56.9L546 50" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round;stroke-dasharray:6 3"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">Ontario (holiday pay $208 + 1.5 x $25)</text><line x1="357.6" x2="369.6" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2;stroke-dasharray:6 3"/><text x="373.6" y="40" style="fill:var(--muted)">BC (average day $150, 2 x after 12 h)</text><text class="fibub-mark" x="546" y="310" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Total pay for the day for an employee on $25 an hour who works the holiday, from the calculator's holidayPay() function. Ontario: ($4,000 + 4% vacation pay) / 20 = $208 plus 1.5 times for each hour. BC: $3,000 over 20 days = $150 plus 1.5 times, and 2 times after 12 hours. Examples only; check the official source for your province.</figcaption></figure>
<!-- /fig:holiday-premium -->

## Where it is used

- **Shift work and retail.** Deciding whether working the holiday beats a day off.
- **Payroll checks.** Comparing a pay stub with the expected figure.
- **Part-time jobs.** Seeing why an average day is smaller than a full day.
- **Budgeting.** Planning for a short pay in a month with many holidays.

## Common mistakes

- **Using the wrong period.** Ontario counts four work weeks before the holiday's week; BC counts 30 calendar days.
- **Including overtime in the wages.** BC, Alberta and federal formulas leave it out.
- **Forgetting vacation pay in Ontario.** It is part of the Ontario formula.
- **Assuming you always qualify.** Missing the shift before or after without good reason, or being too new, can cost you the pay.
- **Mixing up premium pay and holiday pay.** Premium is for the hours worked; holiday pay is on top.

## Questions people ask

**Why divide by 20 and not by days I worked?** The 1/20 rule treats four weeks as 20 average days regardless of how many you worked.

**Is a substitute day better?** Not always: it moves the day off, and premium pay can be worth more.

**What if my province is missing?** Type your average day from its official page into the tool's own-day box.
