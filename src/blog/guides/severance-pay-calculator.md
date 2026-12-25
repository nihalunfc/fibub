---
title: "Notice, termination pay and severance pay: what is the difference?"
seoTitle: "Notice vs termination pay vs severance pay in Canada"
summary: "What an employer owes when ending a job without cause in Ontario or federally: notice, termination pay and severance, and why courts may award more."
tools: [severance-pay-calculator, vacation-pay-calculator, ei-calculator, stat-holiday-pay]
updated: 2026-12-08
sources:
  - "Opened 2026-12-08: ontario.ca, Your guide to the Employment Standards Act (Termination of employment; Severance pay); canada.ca, Termination, layoff or dismissal (federal labour standards)."
  - "Legal minimums only; courts can award more. Check the official source. Not legal advice."
---

When a job ends without cause, three separate ideas get mixed up: notice, termination pay and severance pay. The [[severance-pay-calculator]] works out the legal minimums for Ontario and for federally regulated jobs. This guide explains what each one is. Once the job has ended, [[ei-calculator]] helps with benefits and [[vacation-pay-calculator]] with unpaid vacation.

## What it is

**Notice** is warning. The employer must tell you in advance, in writing, that the job will end. In Ontario the minimum is 1 week for under a year of service, 2 weeks from one year, then one week for each year from three years up to 8 weeks. Federally it is 2 weeks from three months of service, and one week per completed year from three years, again up to 8.

**Termination pay** is money in place of notice. If the employer gives less notice than required, it pays the wages for the missing weeks (plus 4% vacation pay on that in Ontario) as a lump sum.

**Severance pay** is a separate payment for long service, owed on top of notice. In Ontario it needs five or more years and an employer with a payroll of $2.5 million or more (or 50 or more people let go in six months because of a permanent closure). It equals your regular weekly wages times completed years plus completed months divided by 12, up to 26 weeks. Federally it starts after 12 months and is the greater of 2 days' wages per full year or 5 days' wages.

Employees fired for wilful misconduct, fixed-term and some other workers are excluded. These amounts are floors. A court can award "reasonable notice" that is many months long depending on age, role and the job market, and a good contract can give more.

## How to use it

1. Choose Ontario or Federal.
2. Enter your first and last day and your regular weekly pay.
3. Type any weeks of notice already worked.
4. Answer the payroll question (Ontario) or days per week (Federal).
5. Read each line and the steps beneath.
6. Copy the result for a conversation with a lawyer or your employment standards office.

## A worked example

Sam worked 7 years and 9 months at $1,000 a week in Ontario and was given no notice.

- Notice owed: 7 weeks, so termination pay is $7,000.00 and 4% vacation pay on it is $280.00.
- Severance: 7 + 9/12 = 7.75 weeks x $1,000 = **$7,750.00**.
- Total minimum: **$15,030.00**.

Under the Canada Labour Code the same service gives 7 weeks of notice ($7,000.00) and severance of 2 days x 7 years = 14 days at $200 = $2,800.00, a total of **$9,800.00**.

## Checked with the tools

The tool's own code (`src/lib/everyday/severance-pay-calculator.ts`) was run in Node: `service()` counted 7 years and 9 months from 2019-03-08 to 2026-12-08, and `severance()` returned $7,000.00, $280.00, $7,750.00 and a total of $15,030.00 for Ontario and $9,800.00 federally. The Ontario figure for severance matches the example on the Ontario government's own severance page ($1,000 a week and 7 years 9 months gives $7,750). The chart asks the code for every year of service from 0 to 30.

<!-- fig:severance-years -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 318" role="img" aria-label="At 7 years Ontario owes $14,280.00 and the Canada Labour Code $9,800.00; Ontario's jump at 5 years is severance pay starting." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Minimum owed on $1,000 a week, by years of service</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Minimum owed on $1,000 a week, by years of service</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--line)"/><text x="52" y="276" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="216.5" y2="216.5" style="stroke:var(--line)"/><text x="52" y="220.5" text-anchor="end" style="fill:var(--muted)">1e+4</text><line x1="58" x2="546" y1="161" y2="161" style="stroke:var(--line)"/><text x="52" y="165" text-anchor="end" style="fill:var(--muted)">2e+4</text><line x1="58" x2="546" y1="105.5" y2="105.5" style="stroke:var(--line)"/><text x="52" y="109.5" text-anchor="end" style="fill:var(--muted)">3e+4</text><line x1="58" x2="546" y1="50" y2="50" style="stroke:var(--line)"/><text x="52" y="54" text-anchor="end" style="fill:var(--muted)">4e+4</text><line x1="58" x2="58" y1="272" y2="276" style="stroke:var(--muted)"/><text x="58" y="289" text-anchor="middle" style="fill:var(--muted)">0</text><line x1="139.3" x2="139.3" y1="272" y2="276" style="stroke:var(--muted)"/><text x="139.3" y="289" text-anchor="middle" style="fill:var(--muted)">5</text><line x1="220.7" x2="220.7" y1="272" y2="276" style="stroke:var(--muted)"/><text x="220.7" y="289" text-anchor="middle" style="fill:var(--muted)">10</text><line x1="302" x2="302" y1="272" y2="276" style="stroke:var(--muted)"/><text x="302" y="289" text-anchor="middle" style="fill:var(--muted)">15</text><line x1="383.3" x2="383.3" y1="272" y2="276" style="stroke:var(--muted)"/><text x="383.3" y="289" text-anchor="middle" style="fill:var(--muted)">20</text><line x1="464.7" x2="464.7" y1="272" y2="276" style="stroke:var(--muted)"/><text x="464.7" y="289" text-anchor="middle" style="fill:var(--muted)">25</text><line x1="546" x2="546" y1="272" y2="276" style="stroke:var(--muted)"/><text x="546" y="289" text-anchor="middle" style="fill:var(--muted)">30</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--muted)"/><text x="302" y="310" text-anchor="middle" style="fill:var(--ink)">Years of service</text><text transform="translate(14 161) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Minimum owed ($)</text><path d="M58 272L74.3 260.5L90.5 260.5L106.8 254.7L123.1 248.9L139.3 215.4L155.6 204.1L171.9 192.7L188.1 181.4L204.4 175.9L220.7 170.3L236.9 164.8L253.2 159.2L269.5 153.7L285.7 148.1L302 142.6L318.3 137L334.5 131.5L350.8 125.9L367.1 120.4L383.3 114.8L399.6 109.3L415.9 103.7L432.1 98.2L448.4 92.6L464.7 87.1L480.9 81.5L497.2 81.5L513.5 81.5L529.7 81.5L546 81.5" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 272L74.3 260.5L90.5 260.5L106.8 254.7L123.1 248.9L139.3 243.1L155.6 237.4L171.9 231.6L188.1 225.8L204.4 225.8L220.7 225.8L236.9 225.8L253.2 225.8L269.5 225.8L285.7 225.8L302 225.8L318.3 225.8L334.5 225.8L350.8 225.8L367.1 225.8L383.3 225.8L399.6 225.8L415.9 225.8L432.1 225.8L448.4 225.8L464.7 225.8L480.9 225.8L497.2 225.8L513.5 225.8L529.7 225.8L546 225.8" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round;stroke-dasharray:6 3"/><path d="M58 272L74.3 255.4L90.5 255.4L106.8 248.7L123.1 240.9L139.3 233.2L155.6 225.4L171.9 217.6L188.1 209.8L204.4 207.6L220.7 205.4L236.9 203.2L253.2 201L269.5 198.7L285.7 196.5L302 194.3L318.3 192.1L334.5 189.9L350.8 187.6L367.1 185.4L383.3 183.2L399.6 181L415.9 178.8L432.1 176.5L448.4 174.3L464.7 172.1L480.9 169.9L497.2 167.7L513.5 165.4L529.7 163.2L546 161" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round;stroke-dasharray:2 3"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">Ontario: notice + 4% + severance</text><line x1="314.4" x2="326.4" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2;stroke-dasharray:6 3"/><text x="330.4" y="40" style="fill:var(--muted)">Ontario: notice and vacation pay only</text><line x1="606.8" x2="618.8" y1="36" y2="36" style="stroke:var(--ink);stroke-width:2;stroke-dasharray:2 3"/><text x="622.8" y="40" style="fill:var(--muted)">Federal: notice + severance</text><text class="fibub-mark" x="546" y="310" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Legal minimums for an employee on $1,000 a week fired without cause, from the calculator's severance() function with no notice given and an Ontario employer with a payroll of $2.5 million or more. Ontario notice stops at 8 weeks, but severance keeps growing to 26 weeks; the federal line adds 2 days of pay for each year. These are minimums, not what a court may award. Check the official source.</figcaption></figure>
<!-- /fig:severance-years -->

## Where it is used

- **Before signing a package.** Checking an offer against the legal floor.
- **Employer planning.** Estimating the cost of a restructure.
- **Union and HR work.** Explaining the three parts clearly.
- **Talking to a lawyer.** Arriving with dates and weekly pay worked out.

## Common mistakes

- **Treating severance as the same as notice.** They stack when both apply.
- **Using the wrong weekly pay.** Use regular wages for a regular week, not an unusual week.
- **Forgetting the payroll test in Ontario.** Without it there is no ESA severance.
- **Counting months wrongly.** Only completed months count.
- **Thinking the minimum is the final answer.** A court may award much more.

## Questions people ask

**Do I get severance if I quit?** No. These payments apply when the employer ends the job without cause.

**Does notice pay count as service?** Ontario treats the notice period as part of employment for benefits, but the calculation here uses the last day worked.

**Where can I check the rule?** The Ontario and federal pages listed in the sources.
