---
title: "What a sinking fund is, and how to work out the monthly amount"
seoTitle: "What is a sinking fund? The monthly amount explained"
summary: "How a sinking fund turns a big known bill into small monthly amounts, why months left matter more than the total, and how to catch up when you started late."
tools: [sinking-funds-planner, savings-goal, budget-calculator, bill-calendar]
updated: 2026-12-06
sources:
 - "Fibub's own arithmetic: monthly amount = (amount needed − saved) ÷ months left, where a part month counts as a whole one. Behind = amount needed × share of the time passed (start date to due date) − saved. Interest on the savings is ignored."
---

Some bills are no surprise at all: the yearly car insurance, the December gifts, the summer holiday, the boiler service. They still hurt because they arrive all at once. A sinking fund is the habit of paying for them a little each month before they are due, so the bill is already covered when it lands. This article explains the idea, the sum behind the monthly amount and why starting late costs more each month. It is general education about budgeting, not personal financial advice. For a single big target with interest added, the [[savings-goal]] calculator fits better; to see whether the monthly total fits your pay, use the [[budget-calculator]]; and to lay due dates out on a calendar, open the [[bill-calendar]].

## What it is

The term comes from company and government finance, where a "sinking fund" is money set aside on a schedule to repay a bond when it falls due. At home it means one pot per known cost, filled bit by bit.

For each goal:

**monthly amount = (amount needed − saved so far) ÷ months left**

*Months left* counts from today to the due date, and a part month counts as a whole one, so a bill due in 3 months and 1 day counts as 4 months.

Add up the monthly amounts of every goal and you get one figure to set aside each payday.

**Behind or on track?** If you tell the planner when you started saving, it compares your pot with an even build-up. If a third of the time has passed, a third of the money should be there.

**behind = amount needed × (time passed ÷ whole time) − saved so far**

When you are behind, the monthly amount from now on is higher than your original plan. The original plan was simply the amount needed ÷ the whole number of months from start to due.

Interest is left out on purpose. A fund that earns a little interest reaches the target slightly early, which is a safe direction to be wrong in.

## How to use it

1. Open the Sinking funds planner. It starts with three examples; press **Empty the list** to remove them, or just add your first goal.
2. For each goal, type what it is for, the **amount needed**, the amount **saved so far** and the **due date**. Add the date you **started saving** if you want the on-track check.
3. Press **Add the goal**. The total monthly amount appears at the top, and each goal shows its own line and progress bar.
4. When you put money in, change that goal's **Saved so far** box; the monthly amounts update.
5. Press **Download goals (CSV)** or **Copy summary**. Tick **Remember my goals** only if you want them kept in this browser; **Clear saved goals** removes them.

## A worked example

Say today is 6 December 2026 and there are three goals.

- **Summer holiday:** 1,800 needed by 6 August 2027, 400 saved, saving started on 6 August 2026. Months left: 8. Monthly amount: (1,800 − 400) ÷ 8 = **175**. The original plan was 1,800 ÷ 12 months = **150** a month. By days, 122 of the 365 between start and due have passed, about a third, so the pot "should" hold 1,800 × 122 ÷ 365 = 601.64. With 400 saved you are **201.64 behind**, and catching up adds 175 − 150 = **25** a month.
- **Gifts:** 600 by 6 March 2027, nothing saved: 600 ÷ 3 months = **200**. A due date of 7 March would count as 4 months, dropping it to **150**.
- **Car tax:** 240 due on 20 December 2026. Less than a month left counts as 1, so all **240** is needed now.

Total to set aside this month: 175 + 200 + 240 = **615**.

## Checked with the tools

The planner's maths lives inside its page (`src/tools/sinking-funds-planner/Tool.astro`), so the chart script copies the `monthsBetween()` and `calc()` functions line for line and runs them with a fixed "today" of 6 December 2026. They gave every number above. The chart shows the same holiday goal with the due date moved: how the monthly amount falls as you give it more months, from nothing saved and from the 400 already saved.

<!-- fig:months -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 298" role="img" aria-label="From 1800 (1 month) to 100 (18 months) with nothing saved; with 400 saved, 175 at 8 months." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Monthly amount for a 1,800 holiday, by months left</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Monthly amount for a 1,800 holiday, by months left</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--line)"/><text x="52" y="256" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="201.5" y2="201.5" style="stroke:var(--line)"/><text x="52" y="205.5" text-anchor="end" style="fill:var(--muted)">500</text><line x1="58" x2="546" y1="151" y2="151" style="stroke:var(--line)"/><text x="52" y="155" text-anchor="end" style="fill:var(--muted)">1e+3</text><line x1="58" x2="546" y1="100.5" y2="100.5" style="stroke:var(--line)"/><text x="52" y="104.5" text-anchor="end" style="fill:var(--muted)">1.5e+3</text><line x1="58" x2="546" y1="50" y2="50" style="stroke:var(--line)"/><text x="52" y="54" text-anchor="end" style="fill:var(--muted)">2e+3</text><line x1="172.8" x2="172.8" y1="252" y2="256" style="stroke:var(--muted)"/><text x="172.8" y="269" text-anchor="middle" style="fill:var(--muted)">5</text><line x1="316.4" x2="316.4" y1="252" y2="256" style="stroke:var(--muted)"/><text x="316.4" y="269" text-anchor="middle" style="fill:var(--muted)">10</text><line x1="459.9" x2="459.9" y1="252" y2="256" style="stroke:var(--muted)"/><text x="459.9" y="269" text-anchor="middle" style="fill:var(--muted)">15</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--muted)"/><text x="302" y="290" text-anchor="middle" style="fill:var(--ink)">Months until the due date</text><text transform="translate(14 151) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Set aside each month</text><line x1="258.9" x2="258.9" y1="50" y2="252" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="262.9" y="62" text-anchor="start" style="fill:var(--muted)">8 months: 175</text><path d="M58 70.2L86.7 161.1L115.4 191.4L144.1 206.6L172.8 215.6L201.5 221.7L230.2 226L258.9 229.3L287.6 231.8L316.4 233.8L345.1 235.5L373.8 236.9L402.5 238L431.2 239L459.9 239.9L488.6 240.6L517.3 241.3L546 241.9" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 110.6L86.7 181.3L115.4 204.9L144.1 216.7L172.8 223.7L201.5 228.4L230.2 231.8L258.9 234.3L287.6 236.3L316.4 237.9L345.1 239.1L373.8 240.2L402.5 241.1L431.2 241.9L459.9 242.6L488.6 243.2L517.3 243.7L546 244.1" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">Nothing saved yet</text><line x1="206.4" x2="218.4" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="222.4" y="40" style="fill:var(--muted)">400 already saved</text><text class="fibub-mark" x="546" y="290" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>The holiday goal (1,800) with the due date moved from 1 to 18 months after 6 December 2026, worked out with the planner's own calc() copied from its page.</figcaption></figure>
<!-- /fig:months -->

The curve is steep on the left: moving a goal from 2 months away to 4 halves the monthly amount, while 12 to 14 changes little.

## Where it is used

- **Yearly insurance and licences.** Car, home and pet insurance, a TV licence or road tax paid once a year.

- **Upkeep.** Car servicing, tyres, a new phone when the old one dies.
- **Self-employed tax.** Putting aside for a tax bill that comes once or twice a year. Check the official source for your own amounts and dates.

## Common mistakes

- **Saving the total instead of the gap.** Always subtract what is already saved, or you will save too much each month.
- **Forgetting the part month.** A bill on 7 March, seen on 6 December, has only three paydays before it if you are paid at month end. If your pay dates are tight, set the due date a little earlier.
- **One pot for everything.** Mixing all goals makes it hard to see which one is short.

- **Guessing the bill too low.** Prices rise. Use last year's bill plus a margin.

## Questions people ask

**Is a sinking fund the same as an emergency fund?** No. An emergency fund is for costs you cannot predict, such as a job loss. A sinking fund is for costs you know are coming.

**What if I miss a month?** Update the saved amount and the planner spreads the gap over the months left.

**Should the money earn interest?** Many people keep it in a separate savings account. Rates and access rules vary by bank and country, so check the official source for any account you use.

