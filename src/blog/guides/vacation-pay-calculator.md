---
title: "How vacation pay works in Canada, and why 4% becomes 6%"
seoTitle: "How vacation pay works in Canada: 4% vs 6% explained"
summary: "Why Canadian vacation pay is 4% or 6% of wages, when the rate steps up in each province, what counts as wages and how the weeks off differ from the money."
tools: [vacation-pay-calculator, stat-holiday-pay, ontario-overtime-calculator, timesheet]
updated: 2026-12-08
sources:
  - "Opened 2026-12-08: ontario.ca (Your guide to the Employment Standards Act, Vacation); canada.ca (Annual vacations and general holidays); gov.bc.ca (ESA Part 7 section 58); alberta.ca (vacation pay); manitoba.ca (Vacations fact sheet); gnb.ca (vacation time and pay); gov.nl.ca (Your Rights at Work); yukon.ca (annual vacation); ece.gov.nt.ca (Employment Standards fact sheet)."
  - "Not confirmed on an official page: Saskatchewan percentages, the Quebec year step, Nova Scotia, Prince Edward Island and Nunavut. Rules change and have exceptions: check the official source for your province. Not legal advice."
---

Two weeks off and "4% vacation pay" are written into almost every Canadian pay stub, yet many people are unsure what the 4% is a percent of, or when it turns into 6%. This guide explains the idea so you can check your own numbers with the [[vacation-pay-calculator]]. If you are also working out wages, the [[ontario-overtime-calculator]] and [[timesheet]] feed it, and [[stat-holiday-pay]] covers the public holidays that sit alongside vacation.

## What it is

Vacation **time** is the number of weeks you may take off. Vacation **pay** is the money you must receive for that time. They are linked but not the same: time is counted in weeks, pay is a percent of the wages you earned.

The usual minimum is two weeks of time and **4% of gross wages**. After a number of years with the same employer it rises to three weeks and **6%**. The arithmetic behind it is simple: three weeks is about 6% of a 52-week year (3 / 52 = 5.8%), and two weeks about 4% (2 / 52 = 3.8%), so the percent is a rounded way to pay for the weeks you are off.

Where the step happens differs. Ontario, British Columbia, Alberta, Manitoba and the Northwest Territories step at five years; New Brunswick at eight; Newfoundland and Labrador at fifteen. Federally regulated jobs under the Canada Labour Code have a third step: four weeks and 8% after ten years. The calculator shows the rule it used and the page it came from, and marks any place whose rule could not be confirmed.

"Gross wages" means pay before tax and other deductions, leaving out vacation pay already counted. Commission and overtime generally count; check your province for tips, bonuses and benefits.

## How to use it

1. Choose your province or territory, or Federal.
2. Type your years with the same employer.
3. Type the gross wages for the period.
4. Add any vacation pay already paid to see what is left.
5. Type your own percent if your contract gives more than the minimum.
6. Copy the result for your records or a message to payroll.

## A worked example

Priya works in Ontario and earned $52,000 in her vacation year.

- At 3 years of service the rate is 4%: $52,000 x 0.04 = **$2,080.00**, for two weeks off, or $1,040.00 for each week.
- In her sixth year the rate is 6%: $52,000 x 0.06 = **$3,120.00** for three weeks, still $1,040.00 a week.
- If her employer already paid $1,000 on her cheques, $3,120.00 - $1,000.00 = **$2,120.00** is still to come.

The weekly figure does not change when the rate steps up, which is the point: a third week is paid at the same weekly value.

## Checked with the tools

Every number above was run through the calculator's own code (`src/lib/everyday/vacation-pay-calculator.ts`) in Node: `vacation()` gave $2,080.00 at 3 years, $3,120.00 and $1,040.00 a week at 6 years, and $2,120.00 left after $1,000 paid. The chart asks the same function for $52,000 of wages at every year of service from 0 to 30, for four places that step at different points.

<!-- fig:vacation-steps -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 318" role="img" aria-label="Vacation pay on $52,000 steps from $2,080.00 to $3,120.00 at 5 years in Ontario; the federal line reaches $4,160.00 at 10 years; New Brunswick steps at 8 years and Newfoundland and Labrador at 15." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Vacation pay on $52,000 by years of service</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Vacation pay on $52,000 by years of service</text><line x1="58" x2="546" y1="235" y2="235" style="stroke:var(--line)"/><text x="52" y="239" text-anchor="end" style="fill:var(--muted)">2e+3</text><line x1="58" x2="546" y1="161" y2="161" style="stroke:var(--line)"/><text x="52" y="165" text-anchor="end" style="fill:var(--muted)">3e+3</text><line x1="58" x2="546" y1="87" y2="87" style="stroke:var(--line)"/><text x="52" y="91" text-anchor="end" style="fill:var(--muted)">4e+3</text><line x1="58" x2="58" y1="272" y2="276" style="stroke:var(--muted)"/><text x="58" y="289" text-anchor="middle" style="fill:var(--muted)">0</text><line x1="139.3" x2="139.3" y1="272" y2="276" style="stroke:var(--muted)"/><text x="139.3" y="289" text-anchor="middle" style="fill:var(--muted)">5</text><line x1="220.7" x2="220.7" y1="272" y2="276" style="stroke:var(--muted)"/><text x="220.7" y="289" text-anchor="middle" style="fill:var(--muted)">10</text><line x1="302" x2="302" y1="272" y2="276" style="stroke:var(--muted)"/><text x="302" y="289" text-anchor="middle" style="fill:var(--muted)">15</text><line x1="383.3" x2="383.3" y1="272" y2="276" style="stroke:var(--muted)"/><text x="383.3" y="289" text-anchor="middle" style="fill:var(--muted)">20</text><line x1="464.7" x2="464.7" y1="272" y2="276" style="stroke:var(--muted)"/><text x="464.7" y="289" text-anchor="middle" style="fill:var(--muted)">25</text><line x1="546" x2="546" y1="272" y2="276" style="stroke:var(--muted)"/><text x="546" y="289" text-anchor="middle" style="fill:var(--muted)">30</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--muted)"/><text x="302" y="310" text-anchor="middle" style="fill:var(--ink)">Years with the same employer</text><text transform="translate(14 161) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Vacation pay ($)</text><path d="M58 229.1L74.3 229.1L90.5 229.1L106.8 229.1L123.1 229.1L139.3 152.1L155.6 152.1L171.9 152.1L188.1 152.1L204.4 152.1L220.7 152.1L236.9 152.1L253.2 152.1L269.5 152.1L285.7 152.1L302 152.1L318.3 152.1L334.5 152.1L350.8 152.1L367.1 152.1L383.3 152.1L399.6 152.1L415.9 152.1L432.1 152.1L448.4 152.1L464.7 152.1L480.9 152.1L497.2 152.1L513.5 152.1L529.7 152.1L546 152.1" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 229.1L74.3 229.1L90.5 229.1L106.8 229.1L123.1 229.1L139.3 152.1L155.6 152.1L171.9 152.1L188.1 152.1L204.4 152.1L220.7 75.2L236.9 75.2L253.2 75.2L269.5 75.2L285.7 75.2L302 75.2L318.3 75.2L334.5 75.2L350.8 75.2L367.1 75.2L383.3 75.2L399.6 75.2L415.9 75.2L432.1 75.2L448.4 75.2L464.7 75.2L480.9 75.2L497.2 75.2L513.5 75.2L529.7 75.2L546 75.2" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round;stroke-dasharray:6 3"/><path d="M58 229.1L74.3 229.1L90.5 229.1L106.8 229.1L123.1 229.1L139.3 229.1L155.6 229.1L171.9 229.1L188.1 152.1L204.4 152.1L220.7 152.1L236.9 152.1L253.2 152.1L269.5 152.1L285.7 152.1L302 152.1L318.3 152.1L334.5 152.1L350.8 152.1L367.1 152.1L383.3 152.1L399.6 152.1L415.9 152.1L432.1 152.1L448.4 152.1L464.7 152.1L480.9 152.1L497.2 152.1L513.5 152.1L529.7 152.1L546 152.1" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round;stroke-dasharray:2 3"/><path d="M58 229.1L74.3 229.1L90.5 229.1L106.8 229.1L123.1 229.1L139.3 229.1L155.6 229.1L171.9 229.1L188.1 229.1L204.4 229.1L220.7 229.1L236.9 229.1L253.2 229.1L269.5 229.1L285.7 229.1L302 152.1L318.3 152.1L334.5 152.1L350.8 152.1L367.1 152.1L383.3 152.1L399.6 152.1L415.9 152.1L432.1 152.1L448.4 152.1L464.7 152.1L480.9 152.1L497.2 152.1L513.5 152.1L529.7 152.1L546 152.1" style="fill:none;stroke:var(--muted);stroke-width:2;stroke-linejoin:round;stroke-dasharray:10 3 2 3"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">Ontario</text><line x1="134.4" x2="146.4" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2;stroke-dasharray:6 3"/><text x="150.4" y="40" style="fill:var(--muted)">Federal</text><line x1="210.8" x2="222.8" y1="36" y2="36" style="stroke:var(--ink);stroke-width:2;stroke-dasharray:2 3"/><text x="226.8" y="40" style="fill:var(--muted)">New Brunswick</text><line x1="330.4" x2="342.4" y1="36" y2="36" style="stroke:var(--muted);stroke-width:2;stroke-dasharray:10 3 2 3"/><text x="346.4" y="40" style="fill:var(--muted)">Newfoundland and Labrador</text><text class="fibub-mark" x="546" y="310" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Vacation pay on $52,000 of gross wages, from the calculator's own vacation() function, for years of service 0 to 30. Each line steps up where that place's rule does: 5 years in Ontario, 5 and 10 federally, 8 in New Brunswick and 15 in Newfoundland and Labrador. Rates as read from the official pages on 2026-12-08; check the official source.</figcaption></figure>
<!-- /fig:vacation-steps -->

## Where it is used

- **Payroll and bookkeeping.** Setting aside the right accrual each pay period.
- **Leaving a job.** Unpaid vacation pay is owed at the end; see the [[severance-pay-calculator]] for notice and severance.
- **Changing provinces.** Comparing offers where the step-up year is different.
- **Casual and part-time work.** Weeks off may be small, but the percent still applies to every dollar earned.

## Common mistakes

- **Applying the percent to net pay.** It is a percent of gross wages.
- **Counting vacation pay twice.** Leave it out of the wages if it is already in them, or the answer is too high.
- **Forgetting the step-up year.** The higher rate starts on the anniversary, not at the start of the next calendar year.
- **Assuming every province is 4% and 6%.** Saskatchewan, Quebec and the federal rules differ.
- **Treating it as a maximum.** Contracts and union agreements often give more.

## Questions people ask

**Is vacation pay the same as a bonus?** No. It is wages you already earned, paid out for time off.

**Can I be paid it with every cheque?** In some provinces, if you agree in writing. Check the official source.

**Does the percent change if I work part time?** No, but the amount does, because wages are lower.
