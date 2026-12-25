---
title: "How buy now, pay later works, and why a small fee can be a huge APR"
seoTitle: "How buy now, pay later works, and why small fees cost a lot"
summary: "Pay in 4, monthly plans, late fees and the effective APR explained with plain numbers, plus how a BNPL plan compares with a credit card. General information."
tools: [bnpl-calculator, credit-card-payoff, budget-calculator, loan-comparison]
updated: 2026-12-06
sources:
  - "Fibub's own arithmetic. Instalments on a plan with interest use the standard amortising formula A = F × i ÷ (1 − (1 + i)^−n) with i = APR × days between payments ÷ 365. The effective APR is the yearly rate that makes the item's price equal to the present value of every payment (an internal rate of return on actual days, 365-day year). Fees and terms differ by provider and country: check the official source for the plan you are offered."
---

Buy now, pay later (BNPL) lets you take something home today and pay for it in a few instalments. Often it is free, but a fee or one missed payment can make it one of the dearest ways to borrow. This article explains how the common plans work, how a fee becomes an annual rate, and when a card is cheaper. It is general information, not financial advice; plans differ by provider and country, so check the official source and your plan's terms. If you already carry a card balance, the [[credit-card-payoff]] tool shows how long it will take to clear; to see whether the instalments fit your month, use the [[budget-calculator]]; to weigh a real loan instead, try [[loan-comparison]].

## What it is

There are two common shapes:

- **Pay in 4**: a quarter at checkout, then three more quarters every two weeks. The whole thing is paid in six weeks. Usually no interest; the shop pays the provider.
- **Monthly plans**: 6, 12 or more monthly payments, sometimes interest-free, often with interest.

When a plan charges interest, each instalment is worked out like a small loan:

A = F × i ÷ (1 − (1 + i)^−n)

where **A** is each payment, **F** the amount financed (price minus the checkout payment), **n** the number of payments and **i** the interest per period (the yearly rate × days between payments ÷ 365).

The **effective APR** is the one yearly rate that makes all your payments, fees included, worth exactly the price today. It puts fees and interest on the same footing, so you can compare a plan with a card or loan. The catch is time: a 10 fee on a six-week plan is paid for using the money for only a few weeks, so as a yearly rate it is enormous.

## How to use it

1. Press **Pay in 4**, **6 months** or **12 months**, or type the **Price of the item**, the **Paid at checkout** percent, the number of **Instalments after checkout** and the **Gap between them**.
2. Open **Fees and interest** and add the plan's interest rate, an upfront fee, a fee on each instalment, and any **Missed payments** with the **Late fee each**.
3. Type **Your card's APR to compare**.
4. Read the extra cost, the total, the effective APR and the card line, and check the payment table.
5. Press **Copy result**, or **Download payments (CSV)** for a spreadsheet.

## A worked example

**A 480 phone on pay in 4.** You pay 120 at checkout and 120 on days 14, 28 and 42. Total 480, effective APR 0%. The same purchase on a 24.99% card, paying the same principal on the same days, would cost about **6.90** in interest, so the plan wins.

**Miss one payment** with a 10 late fee: you pay 490, which is 2.1% more, and the effective APR jumps to **42.0%**, because that 10 buys only a few weeks of borrowing. Now the card is cheaper.

**A 900 sofa over 12 months at 15%.** Each month i = 0.15 × 30 ÷ 365 = 0.01233, so A = 900 × 0.01233 ÷ (1 − 1.01233^−12) = **81.15**. Twelve payments total **973.74**, so the plan costs 73.74, an effective APR of 16.1% (slightly above 15% because the interest compounds monthly). The card at 24.99% would cost about 120.16, so here the plan is cheaper.

**The same sofa, "interest-free" but 3 a month in fees:** 12 × 78 = 936, a 36 cost, which works out to an effective APR of **7.7%**.

## Checked with the tools

The calculator's maths lives inside its page (`src/tools/bnpl-calculator/Tool.astro`), so `scripts/blog-figures/bnpl-calculator-guide.mjs` copies its payment, IRR and card-comparison code line for line and runs it in Node. It gives every number above. The chart puts a single upfront fee, as a percent of the price, through three plan lengths. A 5% fee is about a 10% APR over 12 months, about 20% over 6 months and about 147% on pay in 4.

While checking we found that the card comparison treated an upfront fee as if it paid off part of the price, and split the price evenly even when the checkout share was not one equal part. With a 25 fee on a 12-month 900 plan it showed 110.91 of card interest instead of 120.16. It now uses the real principal on each date, and a test checks it.

<!-- fig:apr -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 308" role="img" aria-label="A fee of 5% of the price is an effective APR of 147.1% on pay in 4, 19.7% over 6 months and 10.2% over 12 months." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>One upfront fee as a yearly rate</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">One upfront fee as a yearly rate</text><line x1="58" x2="546" y1="255" y2="255" style="stroke:var(--line)"/><text x="52" y="259" text-anchor="end" style="fill:var(--muted)">1</text><line x1="58" x2="546" y1="233.3" y2="233.3" style="stroke:var(--line)"/><text x="52" y="237.3" text-anchor="end" style="fill:var(--muted)">2</text><line x1="58" x2="546" y1="204.6" y2="204.6" style="stroke:var(--line)"/><text x="52" y="208.6" text-anchor="end" style="fill:var(--muted)">5</text><line x1="58" x2="546" y1="183" y2="183" style="stroke:var(--line)"/><text x="52" y="187" text-anchor="end" style="fill:var(--muted)">10</text><line x1="58" x2="546" y1="161.3" y2="161.3" style="stroke:var(--line)"/><text x="52" y="165.3" text-anchor="end" style="fill:var(--muted)">20</text><line x1="58" x2="546" y1="132.6" y2="132.6" style="stroke:var(--line)"/><text x="52" y="136.6" text-anchor="end" style="fill:var(--muted)">50</text><line x1="58" x2="546" y1="110.9" y2="110.9" style="stroke:var(--line)"/><text x="52" y="114.9" text-anchor="end" style="fill:var(--muted)">100</text><line x1="58" x2="546" y1="89.2" y2="89.2" style="stroke:var(--line)"/><text x="52" y="93.2" text-anchor="end" style="fill:var(--muted)">200</text><line x1="58" x2="546" y1="60.5" y2="60.5" style="stroke:var(--line)"/><text x="52" y="64.5" text-anchor="end" style="fill:var(--muted)">500</text><line x1="135.1" x2="135.1" y1="262" y2="266" style="stroke:var(--muted)"/><text x="135.1" y="279" text-anchor="middle" style="fill:var(--muted)">2</text><line x1="237.8" x2="237.8" y1="262" y2="266" style="stroke:var(--muted)"/><text x="237.8" y="279" text-anchor="middle" style="fill:var(--muted)">4</text><line x1="340.5" x2="340.5" y1="262" y2="266" style="stroke:var(--muted)"/><text x="340.5" y="279" text-anchor="middle" style="fill:var(--muted)">6</text><line x1="443.3" x2="443.3" y1="262" y2="266" style="stroke:var(--muted)"/><text x="443.3" y="279" text-anchor="middle" style="fill:var(--muted)">8</text><line x1="546" x2="546" y1="262" y2="266" style="stroke:var(--muted)"/><text x="546" y="279" text-anchor="middle" style="fill:var(--muted)">10</text><line x1="58" x2="546" y1="262" y2="262" style="stroke:var(--muted)"/><text x="302" y="300" text-anchor="middle" style="fill:var(--ink)">Upfront fee (% of the price)</text><text transform="translate(14 156) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Effective APR (%, log scale)</text><path d="M58 185.9L83.7 162.6L109.4 148.4L135.1 137.8L160.7 129.2L186.4 121.8L212.1 115.3L237.8 109.4L263.5 103.9L289.2 98.8L314.8 94L340.5 89.4L366.2 85L391.9 80.7L417.6 76.5L443.3 72.5L468.9 68.5L494.6 64.6L520.3 60.7L546 56.9" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 237.3L83.7 215.3L109.4 202.2L135.1 192.8L160.7 185.5L186.4 179.4L212.1 174.2L237.8 169.6L263.5 165.5L289.2 161.8L314.8 158.4L340.5 155.3L366.2 152.4L391.9 149.7L417.6 147.1L443.3 144.6L468.9 142.3L494.6 140.1L520.3 138L546 135.9" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round;stroke-dasharray:5 4"/><path d="M58 256.8L83.7 234.9L109.4 222L135.1 212.7L160.7 205.5L186.4 199.5L212.1 194.4L237.8 190L263.5 186L289.2 182.5L314.8 179.2L340.5 176.2L366.2 173.5L391.9 170.9L417.6 168.4L443.3 166.1L468.9 164L494.6 161.9L520.3 159.9L546 158" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">Pay in 4 (6 weeks)</text><line x1="213.6" x2="225.6" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2;stroke-dasharray:5 4"/><text x="229.6" y="40" style="fill:var(--muted)">6 monthly payments</text><line x1="369.2" x2="381.2" y1="36" y2="36" style="stroke:var(--ink);stroke-width:2"/><text x="385.2" y="40" style="fill:var(--muted)">12 monthly payments</text><text class="fibub-mark" x="546" y="300" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Effective APR of an otherwise interest-free plan with one upfront fee, for fees from 0.5% to 10% of the price, on a log scale. Worked out with the calculator's own IRR code. The shorter the plan, the larger the same fee is as a yearly rate.</figcaption></figure>
<!-- /fig:apr -->

## Where it is used

- **Online checkouts** for clothes, electronics and travel, where pay in 4 is offered next to the card button.
- **Big furniture and appliance shops**, which often offer 6 to 24 month plans, some with deferred interest.
- **Comparing offers**: the effective APR lets you line up a plan, a credit card and a personal loan on one number.

## Common mistakes

- **Counting only the price.** Fees on every instalment add up; type them in and look at the total.
- **Ignoring missed payments.** On the 480 phone, one 10 late fee costs more than the 6.90 the card would have charged for the same six weeks.
- **Running several plans at once.** Each looks small, but four plans can mean four payments in the same fortnight. Add them to your budget.
- **Reading "0% interest" as "free".** A per-instalment fee is still a cost; the effective APR shows it.

## Questions people ask

**Why does the effective APR differ from the plan's own rate?** The plan's rate is quoted per year without compounding. The effective APR also counts compounding, fees and the exact days, so it is usually a little higher.

**Is a lower APR always better?** For the same amount and time, yes. But a short plan with a high APR may still cost less money in total than a long plan with a low APR. Look at both the APR and the extra cost.

**Can BNPL affect my credit?** In some countries providers now report to credit bureaus. Check the official source for where you live.
