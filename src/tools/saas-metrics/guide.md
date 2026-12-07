---
name: SaaS metrics
num: 3507
shelf: money
code: T1407
section: small-business
title: "SaaS Metrics: MRR, ARR, churn, LTV, CAC and payback calculator"
summary: "Type one month of customers, recurring revenue and spend, and get MRR, ARR, ARPU, churn, net revenue retention, LTV, CAC, LTV:CAC and CAC payback with a plain meaning for each."
status: live
ads: false
order: 3507
icon: chart
works: offline
updated: 2026-12-07
related: [kpi-dashboard, cash-runway, break-even]
sources:
  - "Standard subscription-business definitions (MRR, ARR, churn, net revenue retention, LTV = ARPU x gross margin / churn, CAC payback = CAC / monthly gross profit per customer), worked by fibub. Benchmarks vary by market. Checked 2026-12-07."
flow:
  - { icon: pencil, label: "Type month" }
  - { icon: calculator, label: "Work out" }
  - { icon: chart, label: "Read" }
  - { icon: copy, label: "Copy" }
---

## What it does

If you sell a subscription, a handful of numbers tell you whether the business is healthy: how much recurring revenue you have, how fast customers leave, and whether winning a customer costs less than that customer is worth. This tool works them all out from one month of numbers you type. Nothing is looked up and nothing is saved.

It shows each result with a one-line meaning, so you can use it to learn the terms as well as to get the answer. Track the results over time with [[kpi-dashboard]], see how long your money lasts with [[cash-runway]], and find the sales you need to cover costs with [[break-even]].

## How to use it

1. Type the customers you had at the start of the month, how many joined and how many cancelled.
2. Type the monthly recurring revenue (MRR) at the start, then the part from new customers, upgrades (expansion), downgrades (contraction) and cancellations.
3. Type your sales and marketing spend and your gross margin.
4. Read the table. Change a number and every result updates.

## What each setting does

- **Expansion MRR**: extra monthly revenue from existing customers, such as upgrades and more seats.
- **Contraction MRR**: monthly revenue lost when customers downgrade but stay.
- **Gross margin %**: the share of revenue left after the direct cost of serving customers (hosting, support, payment fees). LTV and payback use gross profit, not revenue.
- **Sales and marketing spend**: everything spent in the month to win new customers. CAC divides it by the new customers.

## Worked example

You start with 100 customers and 10,000 MRR. Ten join (1,000 new MRR), five cancel (500 churned), upgrades add 500 and downgrades take 200. Spend is 5,000 and gross margin 80%.

MRR ends at 10,800 and ARR is 129,600. There are 105 customers, so ARPU is 102.86. Customer churn is 5%, gross revenue churn 7% and net revenue retention 98%. LTV = 102.86 x 0.8 / 0.05 = 1,645.71. CAC = 5,000 / 10 = 500. LTV:CAC is 3.29 and payback is 6.1 months.

## FAQs

**What is a good LTV:CAC?** Many investors quote 3 or more, but it depends on your market and growth stage. Treat it as a rough guide.

**Why does LTV show a dash?** With no cancellations in the month, churn is 0 and the formula would give an infinite lifetime. Use a longer period or a typical churn.

**Is ARR money I have collected?** No. ARR is MRR x 12, a yearly run rate.

**Can net revenue retention be above 100%?** Yes, when upgrades from existing customers are larger than the revenue lost.

**Does it use one month only?** Yes. For quarterly or yearly views, use average figures and compare with care.
