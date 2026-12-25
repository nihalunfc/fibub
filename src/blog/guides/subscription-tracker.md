---
title: "Why small subscriptions add up: weekly, monthly and yearly charges in one number"
seoTitle: "Why small subscriptions add up, and how to compare them"
summary: "How to turn weekly, monthly and yearly charges into one fair monthly figure, why a weekly price is not four times a month, and how to judge which subscriptions to cut."
tools: [subscription-tracker, bill-calendar, budget-calculator, statement-analyser]
updated: 2026-12-06
sources:
  - "Fibub's own arithmetic: a weekly charge counts as 52 a year, a monthly charge as 12, a yearly charge as 1; a month is a year ÷ 12. Renewal dates roll forward by the billing cycle from the date you enter (a month-end date uses the last day of shorter months)."
---

Subscriptions are designed to feel small: a few dollars a week here, one payment a year there. The trouble is that each is priced on a different clock, so it is hard to see the total. This guide explains how to put every charge on the same footing, how to spot the ones that cost more than they look, and how to decide what to cancel. It is general education, not financial advice. To find forgotten charges, run your bank export through the [[statement-analyser]]; to see when each one hits, lay them out in the [[bill-calendar]]; and to fit the total into your month, use the [[budget-calculator]].

## What it is

A fair comparison needs one unit of time. The tracker turns every charge into a **cost per year** first, then divides by 12 for an **average month**:

- **Weekly**: cost × 52 a year, so cost × 52 ÷ 12 a month (about 4.33 weeks).
- **Monthly**: cost × 12 a year, cost a month.
- **Yearly**: cost a year, cost ÷ 12 a month.

The weekly rule surprises people. A month is not four weeks: 52 weeks ÷ 12 months = 4.33, so a weekly charge costs about 8% more a month than "four times the weekly price".

The yearly rule surprises people the other way. A yearly plan is often cheaper per month, but the money leaves in one go, usually on a date nobody remembers. That is why the tracker also rolls each renewal date forward by its cycle and lists what renews in the next 7, 30 or 90 days. A plan that started on the 31st renews on the last day of shorter months.

Finally, the **saving from cutting** is just the sum of the charges you mark Cut. Seeing that number per year rather than per month makes the choice clearer.

## How to use it

1. Press **Empty the list** to clear the five examples, or simply add your first item.
2. For each subscription, type the name, the cost and how often it is charged, then a renewal date and a category.
3. Mark each one **Keep** or **Cut** and press **Add it**.
4. Read the monthly and yearly totals at the top and the saving from the ones marked Cut.
5. Open **Totals by category** to see where the money goes, and **Renewing soon** to see the next charges.
6. Download the list as CSV, or tick **Remember my list on this device** to keep it in this browser only.

## A worked example

A made-up household list:

| Subscription | Charged | A month | A year |
|---|---|---|---|
| Streaming A | 17.99 monthly | 17.99 | 215.88 |
| Streaming B | 7.99 monthly | 7.99 | 95.88 |
| Phone storage | 2.99 monthly | 2.99 | 35.88 |
| Photo editor | 119.00 yearly | 9.92 | 119.00 |
| Coffee club | 6.50 weekly | 28.17 | 338.00 |
| Gym | 29.99 monthly | 29.99 | 359.88 |

The total is **97.04 a month**, or **1,164.52 a year**. The coffee club looks like the cheapest line at 6.50, yet it is the second most expensive: 6.50 × 52 = 338 a year, or 28.17 a month, not the 26.00 you get from "four weeks".

Marking Streaming B and the coffee club as Cut saves **36.16 a month, 433.88 a year**, and leaves 60.89 a month for the four that stay.

## Checked with the tools

The tracker's sums live inside its page (`src/tools/subscription-tracker/Tool.astro`), so the script `scripts/blog-figures/subscription-tracker-guide.mjs` copies its `perMonth` and `perYear` lines exactly and formats the money with the tool's own `fmt()`. Every figure in the table came from that script. The chart adds the two monthly totals up over five years.

<!-- fig:total -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 298" role="img" aria-label="At 97.04 a month the list costs 5,822.60 over five years; cutting two subscriptions brings it to 3,653.20." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Running total paid over five years</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Running total paid over five years</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--line)"/><text x="52" y="256" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="184.7" y2="184.7" style="stroke:var(--line)"/><text x="52" y="188.7" text-anchor="end" style="fill:var(--muted)">2e+3</text><line x1="58" x2="546" y1="117.3" y2="117.3" style="stroke:var(--line)"/><text x="52" y="121.3" text-anchor="end" style="fill:var(--muted)">4e+3</text><line x1="58" x2="546" y1="50" y2="50" style="stroke:var(--line)"/><text x="52" y="54" text-anchor="end" style="fill:var(--muted)">6e+3</text><line x1="58" x2="58" y1="252" y2="256" style="stroke:var(--muted)"/><text x="58" y="269" text-anchor="middle" style="fill:var(--muted)">0</text><line x1="155.6" x2="155.6" y1="252" y2="256" style="stroke:var(--muted)"/><text x="155.6" y="269" text-anchor="middle" style="fill:var(--muted)">12</text><line x1="253.2" x2="253.2" y1="252" y2="256" style="stroke:var(--muted)"/><text x="253.2" y="269" text-anchor="middle" style="fill:var(--muted)">24</text><line x1="350.8" x2="350.8" y1="252" y2="256" style="stroke:var(--muted)"/><text x="350.8" y="269" text-anchor="middle" style="fill:var(--muted)">36</text><line x1="448.4" x2="448.4" y1="252" y2="256" style="stroke:var(--muted)"/><text x="448.4" y="269" text-anchor="middle" style="fill:var(--muted)">48</text><line x1="546" x2="546" y1="252" y2="256" style="stroke:var(--muted)"/><text x="546" y="269" text-anchor="middle" style="fill:var(--muted)">60</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--muted)"/><text x="302" y="290" text-anchor="middle" style="fill:var(--ink)">Months from today</text><text transform="translate(14 151) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Total paid</text><path d="M58 252L66.1 248.7L74.3 245.5L82.4 242.2L90.5 238.9L98.7 235.7L106.8 232.4L114.9 229.1L123.1 225.9L131.2 222.6L139.3 219.3L147.5 216.1L155.6 212.8L163.7 209.5L171.9 206.3L180 203L188.1 199.7L196.3 196.5L204.4 193.2L212.5 189.9L220.7 186.7L228.8 183.4L236.9 180.1L245.1 176.9L253.2 173.6L261.3 170.3L269.5 167.1L277.6 163.8L285.7 160.5L293.9 157.3L302 154L310.1 150.7L318.3 147.5L326.4 144.2L334.5 140.9L342.7 137.7L350.8 134.4L358.9 131.1L367.1 127.8L375.2 124.6L383.3 121.3L391.5 118L399.6 114.8L407.7 111.5L415.9 108.2L424 105L432.1 101.7L440.3 98.4L448.4 95.2L456.5 91.9L464.7 88.6L472.8 85.4L480.9 82.1L489.1 78.8L497.2 75.6L505.3 72.3L513.5 69L521.6 65.8L529.7 62.5L537.9 59.2L546 56" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 252L66.1 250L74.3 247.9L82.4 245.9L90.5 243.8L98.7 241.8L106.8 239.7L114.9 237.7L123.1 235.6L131.2 233.6L139.3 231.5L147.5 229.5L155.6 227.4L163.7 225.4L171.9 223.3L180 221.3L188.1 219.2L196.3 217.2L204.4 215.1L212.5 213.1L220.7 211L228.8 209L236.9 206.9L245.1 204.9L253.2 202.8L261.3 200.8L269.5 198.7L277.6 196.7L285.7 194.6L293.9 192.6L302 190.5L310.1 188.5L318.3 186.4L326.4 184.4L334.5 182.3L342.7 180.3L350.8 178.2L358.9 176.2L367.1 174.1L375.2 172.1L383.3 170L391.5 168L399.6 165.9L407.7 163.9L415.9 161.8L424 159.8L432.1 157.7L440.3 155.7L448.4 153.6L456.5 151.6L464.7 149.5L472.8 147.5L480.9 145.4L489.1 143.4L497.2 141.3L505.3 139.3L513.5 137.2L521.6 135.2L529.7 133.1L537.9 131.1L546 129" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">Keep all six</text><line x1="170.4" x2="182.4" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="186.4" y="40" style="fill:var(--muted)">After cutting two</text><text class="fibub-mark" x="546" y="290" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>The example list as an average monthly cost (weekly x 52 / 12, yearly / 12, as the tracker counts it), added up month by month. Real charges land on renewal days, so the true line has small steps.</figcaption></figure>
<!-- /fig:total -->

Over five years the full list costs 5,822.60. After the two cuts it costs 3,653.20, a difference of more than two thousand for two subscriptions that each looked small.

## Where it is used

- **Household budgets.** One monthly figure for all subscriptions slots straight into a budget line.
- **Small businesses.** Software seats, domains and cloud services renew on different cycles; one list shows what the business is committed to.
- **Students and shared homes.** Splitting streaming and music plans fairly needs the monthly cost of each.
- **Before a big purchase.** Cutting two unused services can free the monthly amount for a savings goal.

## Common mistakes

- **Multiplying weekly prices by 4.** Use 52 ÷ 12 = 4.33, or the monthly figure will be about 8% too low.
- **Forgetting yearly plans.** They do not show on most monthly statements. Look back 12 months of statements, not one.
- **Counting free trials as free.** Add them with the date the trial ends and the price after, so they appear under Renewing soon.
- **Cancelling the wrong way.** Deleting an app does not stop the charge. Cancel through the account or app store, and keep the confirmation. Cancellation and refund rules differ by country and provider, so check the official source.

## Questions people ask

**Is a yearly plan always better value?** Per month it usually is, but only if you would have kept the service for the whole year. If you might cancel after a few months, monthly can cost less.

**Should taxes go into the cost?** Use the amount that actually leaves your account, including any sales tax or VAT, so the total matches your statement.

**How often should I review the list?** A quick look every three months catches price rises and services you have stopped using.
