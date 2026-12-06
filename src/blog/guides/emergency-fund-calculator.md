---
title: "How big should an emergency fund be? Essential costs, months of cover and where to keep it"
seoTitle: "How big should an emergency fund be?"
summary: "Why an emergency fund is sized on essential costs, not income, how steady your pay changes the months of cover, and how long reaching it really takes."
tools: [emergency-fund-calculator, budget-calculator, cash-runway, savings-goal]
updated: 2026-12-06
sources:
  - "The months guidance (3 to 6 for most employees, more for variable income) is a common personal-finance rule of thumb, not an official figure. The maths is target = essential costs x months."
---

An emergency fund is the money that turns a lost job or a broken boiler into an inconvenience instead of a debt. Most advice gives a rule like "three to six months", but three to six months of what, and why that range? This article explains the thinking for workers, freelancers and families setting a first savings goal. It is general education, not financial advice. To find your real monthly costs first, start with the [[budget-calculator]]; to see how long your savings would last with no income at all, use [[cash-runway]]; and to turn the target into a monthly transfer by a date, try [[savings-goal]].

## What it is

**Size it on essential costs, not income.** In a bad month you stop the extras: meals out, holidays, the second streaming service. What you cannot stop is rent or mortgage, utilities, food, transport to look for work, insurance and the minimum payments on loans and cards. Those are the **essential costs**, usually well below take-home pay.

**Multiply by the months you want covered.** The whole sum is

target = essential costs per month × months of cover

**Months of cover depend on how likely a gap is and how long it could last.** Two steady salaries in one home rarely both stop at once, so 3 to 4 months is often enough. One earner with children needs more room. Freelancers, commission workers and small-business owners have income that can dip for months, and a specialist role in a shrinking industry can take a long time to replace. That is why guidance runs from 3 months up to 12. These are rules of thumb, not official figures.

**Time to reach it** is simple division, rounded up:

months to goal = (target − already saved) ÷ amount saved each month

**Keep it reachable.** An emergency fund belongs where you can get it within days without a loss: a savings account, not shares that may be down just when you need them.

## How to use it

1. Open the [[emergency-fund-calculator|emergency fund planner]] and choose your currency.
2. Fill in only the essential cost boxes. Leave anything you could cancel tomorrow blank.
3. Pick the **Job type** that fits you. It moves the **Target months** slider to a typical value; drag it if your situation differs.
4. Type what you have **Saved so far** in easy-to-reach accounts, and what **You can save a month**.
5. Read the target, the gap and the time to reach it, and open **Show the working** to see each step. Try a few saving amounts to compare.

## A worked example

A freelance designer has these essential costs each month: rent 1,350, utilities and phone 180, groceries 520, transport 160 and insurance 140. There are no loans and no childcare.

- Essential costs: 1,350 + 180 + 520 + 160 + 140 = **2,350 a month**.
- Self-employed, so the job list suggests 9 months. Target: 2,350 × 9 = **21,150**.
- Already saved: 3,500, which covers 3,500 ÷ 2,350 = **1.5 months**, 17% of the way.
- Gap: 21,150 − 3,500 = **17,650**.
- Saving 600 a month: 17,650 ÷ 600 = 29.4, rounded up to **30 months (2 years 6 months)**.
- Saving 900 a month: 17,650 ÷ 900 = 19.6, so **20 months (1 year 8 months)**.

For comparison, 6 months of cover would mean a target of 14,100 and 18 months at 600; 12 months would mean 28,200 and 42 months.

## Checked with the tools

The calculator's sums live inside its page script (`src/tools/emergency-fund-calculator/Tool.astro`), so the figure script `scripts/blog-figures/emergency-fund-calculator-guide.mjs` copies those lines exactly and runs them in Node. It gave every number in the example above, and the chart below repeats the sum for monthly savings from 200 to 1,500.

<!-- fig:months -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 298" role="img" aria-label="For essential costs of 2,350 a month and 3,500 already saved, the months needed fall steeply as the monthly saving rises from 200 to about 800, then flatten." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Saving more each month shortens the wait, but less each time</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Saving more each month shortens the wait, but less each time</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--line)"/><text x="52" y="256" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="174.3" y2="174.3" style="stroke:var(--line)"/><text x="52" y="178.3" text-anchor="end" style="fill:var(--muted)">50</text><line x1="58" x2="546" y1="96.6" y2="96.6" style="stroke:var(--line)"/><text x="52" y="100.6" text-anchor="end" style="fill:var(--muted)">100</text><line x1="76.8" x2="76.8" y1="252" y2="256" style="stroke:var(--muted)"/><text x="76.8" y="269" text-anchor="middle" style="fill:var(--muted)">250</text><line x1="170.6" x2="170.6" y1="252" y2="256" style="stroke:var(--muted)"/><text x="170.6" y="269" text-anchor="middle" style="fill:var(--muted)">500</text><line x1="264.5" x2="264.5" y1="252" y2="256" style="stroke:var(--muted)"/><text x="264.5" y="269" text-anchor="middle" style="fill:var(--muted)">750</text><line x1="358.3" x2="358.3" y1="252" y2="256" style="stroke:var(--muted)"/><text x="358.3" y="269" text-anchor="middle" style="fill:var(--muted)">1,000</text><line x1="452.2" x2="452.2" y1="252" y2="256" style="stroke:var(--muted)"/><text x="452.2" y="269" text-anchor="middle" style="fill:var(--muted)">1,250</text><line x1="546" x2="546" y1="252" y2="256" style="stroke:var(--muted)"/><text x="546" y="269" text-anchor="middle" style="fill:var(--muted)">1,500</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--muted)"/><text x="302" y="290" text-anchor="middle" style="fill:var(--ink)">Saved each month</text><text transform="translate(14 151) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Months to reach the target</text><line x1="58" x2="546" y1="214.7" y2="214.7" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="542" y="209.7" text-anchor="end" style="fill:var(--muted)">2 years</text><path d="M58 169.6L76.8 185.2L95.5 196.1L114.3 203.8L133.1 210L151.8 214.7L170.6 217.8L189.4 220.9L208.2 224L226.9 225.6L245.7 227.1L264.5 228.7L283.2 230.2L302 231.8L320.8 233.4L339.5 233.4L358.3 234.9L377.1 234.9L395.8 236.5L414.6 236.5L433.4 238L452.2 238L470.9 238L489.7 239.6L508.5 239.6L527.2 239.6L546 239.6" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 113.7L76.8 141.7L95.5 160.3L114.3 172.8L133.1 182.1L151.8 189.8L170.6 196.1L189.4 200.7L208.2 205.4L226.9 208.5L245.7 211.6L264.5 214.7L283.2 216.3L302 219.4L320.8 220.9L339.5 222.5L358.3 224L377.1 225.6L395.8 225.6L414.6 227.1L433.4 228.7L452.2 228.7L470.9 230.2L489.7 230.2L508.5 231.8L527.2 231.8L546 233.4" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><path d="M58 59.3L76.8 98.2L95.5 123L114.3 141.7L133.1 155.7L151.8 166.5L170.6 174.3L189.4 182.1L208.2 186.7L226.9 193L245.7 196.1L264.5 200.7L283.2 203.8L302 205.4L320.8 208.5L339.5 211.6L358.3 213.2L377.1 214.7L395.8 216.3L414.6 217.8L433.4 219.4L452.2 220.9L470.9 222.5L489.7 222.5L508.5 224L527.2 224L546 225.6" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">6 months of cover</text><line x1="206.4" x2="218.4" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="222.4" y="40" style="fill:var(--muted)">9 months of cover</text><line x1="354.8" x2="366.8" y1="36" y2="36" style="stroke:var(--ink);stroke-width:2"/><text x="370.8" y="40" style="fill:var(--muted)">12 months of cover</text><text class="fibub-mark" x="546" y="290" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 1. Months to reach the target for the example (essential costs 2,350 a month, 3,500 already saved), using the calculator's own steps: target = costs x months, gap = target - saved, months = gap / saving, rounded up. Any currency.</figcaption></figure>
<!-- /fig:months -->

The curve is steep on the left: going from 300 to 600 a month halves the wait, while going from 1,200 to 1,500 saves only a few months. A first step up in saving matters most.

## Where it is used

- **New jobs and moves:** sizing a buffer before switching career, moving city or starting a probation period.
- **Going freelance:** deciding how many months of costs to hold before leaving a salaried job.
- **Household planning:** couples deciding whether one income could carry the home for a while.
- **Debt plans:** many planners keep a small starter fund before paying down high-interest cards, so a surprise bill does not go straight back on the card.

## Common mistakes

- **Using income instead of costs.** A target of six months of salary can be far bigger than needed and put people off starting. Count essentials only.
- **Forgetting yearly bills.** Car insurance, licence fees and annual subscriptions you must keep belong in the monthly figure, divided by 12.
- **Counting money you cannot reach.** Pension pots, locked deposits and shares are not emergency money.
- **Never updating it.** Rent rises, a new child or a new loan all raise essential costs. Re-run the sums once a year.
- **Spending it on non-emergencies.** A sale or a holiday is not an emergency. Some people keep the fund in a separate account to make that line clear.

## Questions people ask

**Should the fund earn interest?** Yes, if it can without being locked away. An easy-access savings account helps it keep up with prices; the point is safety and speed, not growth.

**What if I have high-interest debt?** A common approach is a small cushion first, then the debt, then the full fund. Check the official source or a regulated adviser for your own case.

**Does a credit card limit count?** Not really. Borrowing in an emergency is the problem the fund is meant to avoid, and limits can be cut when times are hard.
