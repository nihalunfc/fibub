---
title: "How much to save each month for college, and how 529 plans work"
seoTitle: "How much to save a month for college with a 529"
summary: "How college costs rise, how a 529 plan taxes growth and withdrawals, and how to turn a future cost into a monthly amount to save."
tools: [college-savings-529, compound-interest, student-loan-calculator, resp-calculator]
updated: 2026-12-08
sources:
  - "529 tax rules: Investor.gov (SEC), An Introduction to 529 Plans, https://www.investor.gov/introduction-investing/general-resources/news-alerts/alerts-bulletins/investor-bulletins/introduction-529-plans-investor-bulletin (checked 2026-12-08)"
  - "College costs, cost rise and return are assumptions. State limits and deductions differ: check your state plan and the official source."
---

Saving for college feels hard because the bill is far away and keeps growing. A simple plan turns that bill into a monthly amount you can act on. This guide explains how 529 plans are taxed, how a future cost is worked out, and why starting early matters so much. It is general education, not tax advice. The same sums for other goals work in the [[compound-interest]] tool; if you may still borrow, try the [[student-loan-calculator]]; and for a Canadian plan, see the [[resp-calculator]].

## What it is

A **529 plan** is a US education savings account run by a state. Money goes in after tax. Growth is free of federal tax, and withdrawals are tax-free when they pay for qualified costs: college tuition and fees, up to $20,000 a year of K-12 tuition, apprenticeships, and up to $10,000 of student loans. Other withdrawals pay income tax and a 10% federal penalty on the earnings. Up to $35,000 can move to a Roth IRA for the beneficiary after the account is 15 years old. Many states allow a deduction for contributions, sometimes only for their own plan.

To plan, you need a target. If one year costs C today, it rises g a year, and college starts in n years, then year j of college costs C x (1 + g)^(n + j). Withdrawals happen at the start of each year, and money left in the account keeps earning the return r, so the amount needed on day one is the sum of each year's cost divided by (1 + r)^j. Your starting balance grows for n years. The gap is spread over the months you have, using the monthly return (1 + r)^(1/12) - 1.

## How to use it

1. Enter the child's age, the age college starts and the number of years.
2. Enter one year's cost today and a cost rise.
3. Enter the return and what is already saved.
4. Read the monthly amount, and the total cost of college.
5. Enter what you can afford to see the share it covers.

## A worked example

A 3-year-old will start 4 years of college at 18. One year costs $30,000 today, costs rise 4% a year, the account earns 6%, and $5,000 is saved. Year one costs **$54,028.31** and the four years total **$229,429.25**. Because money left in keeps growing, you need **$210,073.38** in the account on the first day. Your $5,000 grows to **$11,982.79**, so the rest takes about **$690.42** a month for 15 years. Saving $300 a month covers about **47%**.

## Checked with the tools

All numbers here come from the tool's own maths (`src/lib/money/college-savings-529.ts`) run in Node 22: `plan()` for the example. The chart reruns `plan()` for 2 to 18 years until college, from $0 and from $5,000. Saving from nothing takes $620 a month with 18 years to go but $4,969 with only 2 years to go.

<!-- fig:years -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 298" role="img" aria-label="For a $30,000-a-year college rising 4 % a year and a 6 % return, saving from nothing takes $620 a month with 18 years to go and $4969 a month with 2 years to go." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Monthly saving needed by years until college</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Monthly saving needed by years until college</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--line)"/><text x="52" y="256" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="184.7" y2="184.7" style="stroke:var(--line)"/><text x="52" y="188.7" text-anchor="end" style="fill:var(--muted)">1e+3</text><line x1="58" x2="546" y1="117.3" y2="117.3" style="stroke:var(--line)"/><text x="52" y="121.3" text-anchor="end" style="fill:var(--muted)">2e+3</text><line x1="58" x2="546" y1="50" y2="50" style="stroke:var(--line)"/><text x="52" y="54" text-anchor="end" style="fill:var(--muted)">3e+3</text><line x1="149.5" x2="149.5" y1="252" y2="256" style="stroke:var(--muted)"/><text x="149.5" y="269" text-anchor="middle" style="fill:var(--muted)">5</text><line x1="302" x2="302" y1="252" y2="256" style="stroke:var(--muted)"/><text x="302" y="269" text-anchor="middle" style="fill:var(--muted)">10</text><line x1="454.5" x2="454.5" y1="252" y2="256" style="stroke:var(--muted)"/><text x="454.5" y="269" text-anchor="middle" style="fill:var(--muted)">15</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--muted)"/><text x="302" y="290" text-anchor="middle" style="fill:var(--ink)">Years until college starts</text><text transform="translate(14 151) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Saving needed ($ a month)</text><path d="M58 -82.6L88.5 26.8L119 81.6L149.5 114.5L180 136.4L210.5 152.1L241 163.9L271.5 173.1L302 180.4L332.5 186.5L363 191.5L393.5 195.8L424 199.5L454.5 202.7L485 205.5L515.5 208L546 210.3" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 -67.6L88.5 37.1L119 89.5L149.5 121L180 142L210.5 157L241 168.3L271.5 177.1L302 184.1L332.5 189.9L363 194.8L393.5 198.9L424 202.4L454.5 205.5L485 208.2L515.5 210.6L546 212.7" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round;stroke-dasharray:5 4"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">Starting with $0</text><line x1="199.2" x2="211.2" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2;stroke-dasharray:5 4"/><text x="215.2" y="40" style="fill:var(--muted)">Starting with $5,000</text><text class="fibub-mark" x="546" y="290" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Monthly saving needed to pay four years of college that cost $30,000 a year today, with costs rising 4 % a year and a 6 % return, by years until college starts, from plan() in the 529 tool. Each year of waiting raises the monthly amount a lot, because there is less time for growth. Returns are an assumption, not a forecast.</figcaption></figure>
<!-- /fig:years -->

A useful way to see the effect of time: with 18 years to go, the monthly amount is about an eighth of what it would be with 2 years to go, because most of the final balance is growth rather than deposits. In the example, the $690.42 a month adds up to about $124,000 of deposits over 15 years, and the rest of the $210,073.38 comes from the return. That is also why a lower return than you hoped raises the monthly amount quickly: try 4% instead of 6% and watch it climb.

## Where it is used

- **New parents.** A first target helps decide what to set up automatically each month.
- **Grandparents.** Gifts into a 529 can be planned around a target.
- **Comparing colleges.** Change the cost to see what a cheaper or dearer school means per month.
- **Mid-way checks.** Recheck each year with the real balance.

## Common mistakes

- **Using today's price.** Costs rise, so the target is larger.
- **Counting on a high return.** Run a lower return too.
- **Ignoring the child's other options.** Money not used for college has other uses but may cost tax.
- **Waiting.** Each year of delay raises the monthly amount a lot.
- **Missing state rules.** Contribution limits and deductions differ by state.

## Questions people ask

**Do I need to cover 100%?** No. Many families aim for a share and use grants, work or loans for the rest.

**What if the child does not go?** You can change the beneficiary, or use the Roth rollover under its rules. Check the official source.

**Is the return guaranteed?** No.
