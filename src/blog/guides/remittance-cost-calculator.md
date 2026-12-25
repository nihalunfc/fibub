---
title: "The hidden cost of sending money abroad: fees and rate margins"
seoTitle: "Hidden cost of sending money abroad: rate margins explained"
summary: "Why a zero-fee transfer still costs money, what the mid-market rate is, how to turn a provider's rate into a percentage, and why small transfers cost the most."
tools: [remittance-cost-calculator, currency-converter, budget-calculator, unit-price]
updated: 2026-12-06
sources:
  - "Fibub's own arithmetic. Hidden FX margin % = (mid-market rate − offered rate) ÷ mid-market rate × 100. Real cost = what you pay − (what the recipient gets ÷ mid-market rate). You type the mid-market rate and every provider's quote; no rates are fetched. Quotes change by the minute: check the official source of each provider."
---

Millions of people send part of their pay to family in another country, and the price of each transfer is easy to misread. The fee is printed in large type; the second cost, hidden in the exchange rate, is often bigger. This article explains both, shows how to put them on the same scale, and works through a comparison with the Remittance cost calculator. It is general information, not financial advice: rules, limits and taxes differ by country and provider, so check the official source. To convert a single amount, use the [[currency-converter]]; to make room for regular transfers in your monthly plan, the [[budget-calculator]]; and for the same "price per unit" thinking in the shops, [[unit-price]].

## What it is

**The mid-market rate** is the midpoint between the prices at which banks buy and sell a currency from each other. It is the fairest yardstick, because nobody's profit is built into it. You can find it on a search engine's converter or a central bank's page, though it moves all day.

**The offered rate** is what a provider actually gives you. Almost always it is a little worse than mid-market, and the gap is the provider's **margin**:

margin % = (mid-market rate − offered rate) ÷ mid-market rate × 100

Both rates must be quoted the same way round: units of the receiving currency for one unit of yours.

**The real cost** puts fee and margin together in your own currency. Take what you pay in total, then subtract what the money received would have cost at the mid-market rate:

real cost = what you pay − (amount received ÷ mid-market rate)

That one number lets a "no fee" offer be compared fairly with a "low rate plus fee" offer.

**Fixed fees weigh most on small transfers.** A 2.50 fee is 2.5% of 100 but only 0.25% of 1,000. The margin, on the other hand, is a percentage of everything you send, so it never shrinks.

## How to use it

1. Type the **amount** to send and the two **currency codes**.
2. Type the **mid-market rate** from a source you trust, quoted as receiving currency per one of yours.
3. Choose whether the fee is **added on top** of the amount or **taken out** of it. Each provider's quote screen shows which.
4. Edit the three example providers, or press **Add a provider** for more: a **name**, the **fee** and the **rate they offer**.
5. Read the best option, the table of what you pay, what arrives, the margin and the real cost. Copy the summary or download the table as a CSV.

## A worked example

Someone in the UK sends 500 GBP to family in the Philippines. They note a mid-market rate of 72.40 PHP per pound (a made-up figure for this example) and three quotes, with the fee added on top:

- **High-street bank**: fee 25, rate 70.10. They pay **525.00 GBP**, family gets **35,050.00 PHP**. Margin (72.40 − 70.10) ÷ 72.40 = **3.18%**. Real cost 525 − 35,050 ÷ 72.40 = **40.88 GBP**, 7.79% of what is paid.
- **Transfer app**: fee 2.50, rate 71.95. Pay **502.50 GBP**, family gets **35,975.00 PHP**. Margin **0.62%**, real cost **5.61 GBP** (1.12%).
- **Zero-fee shop**: no fee, rate 70.90. Pay **500.00 GBP**, family gets **35,450.00 PHP**. Margin **2.07%**, real cost **10.36 GBP** (2.07%).

The app wins. For the same spend as the bank, the family would get **2,427.14 PHP more**. The "zero fee" shop is not free: its margin costs nearly twice the app's fee and margin together.

The order can change with the amount. Below about **170 GBP** the zero-fee shop beats the app, because the app's 2.50 fee becomes a bigger share: at 165 GBP the app costs 2.10% and the shop 2.07%; at 170 GBP the app costs 2.06%.

## Checked with the tools

The calculator's maths lives inside its page (`src/tools/remittance-cost-calculator/Tool.astro`), so `scripts/blog-figures/remittance-cost-calculator-guide.mjs` copies its formula line for line and reran the example: every figure above, including the 2,427.14 PHP gap and the 170 GBP crossover, came from that copy. The chart repeats the three quotes for amounts from 50 to 1,500 GBP. The bank's 25 fee dominates small transfers (22.5% of 125 GBP paid when sending 100 GBP); the zero-fee line is flat at its margin.

<!-- fig:amount -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 288" role="img" aria-label="With a fixed fee the cost share falls as the amount rises, towards the rate margin alone." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Real cost of a transfer, by amount</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Real cost of a transfer, by amount</text><line x1="58" x2="546" y1="242" y2="242" style="stroke:var(--line)"/><text x="52" y="246" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="203.6" y2="203.6" style="stroke:var(--line)"/><text x="52" y="207.6" text-anchor="end" style="fill:var(--muted)">5</text><line x1="58" x2="546" y1="165.2" y2="165.2" style="stroke:var(--line)"/><text x="52" y="169.2" text-anchor="end" style="fill:var(--muted)">10</text><line x1="58" x2="546" y1="126.8" y2="126.8" style="stroke:var(--line)"/><text x="52" y="130.8" text-anchor="end" style="fill:var(--muted)">15</text><line x1="58" x2="546" y1="88.4" y2="88.4" style="stroke:var(--line)"/><text x="52" y="92.4" text-anchor="end" style="fill:var(--muted)">20</text><line x1="58" x2="546" y1="50" y2="50" style="stroke:var(--line)"/><text x="52" y="54" text-anchor="end" style="fill:var(--muted)">25</text><line x1="125.3" x2="125.3" y1="242" y2="246" style="stroke:var(--muted)"/><text x="125.3" y="259" text-anchor="middle" style="fill:var(--muted)">250</text><line x1="209.4" x2="209.4" y1="242" y2="246" style="stroke:var(--muted)"/><text x="209.4" y="259" text-anchor="middle" style="fill:var(--muted)">500</text><line x1="293.6" x2="293.6" y1="242" y2="246" style="stroke:var(--muted)"/><text x="293.6" y="259" text-anchor="middle" style="fill:var(--muted)">750</text><line x1="377.7" x2="377.7" y1="242" y2="246" style="stroke:var(--muted)"/><text x="377.7" y="259" text-anchor="middle" style="fill:var(--muted)">1e+3</text><line x1="461.9" x2="461.9" y1="242" y2="246" style="stroke:var(--muted)"/><text x="461.9" y="259" text-anchor="middle" style="fill:var(--muted)">1.25e+3</text><line x1="546" x2="546" y1="242" y2="246" style="stroke:var(--muted)"/><text x="546" y="259" text-anchor="middle" style="fill:var(--muted)">1.5e+3</text><line x1="58" x2="546" y1="242" y2="242" style="stroke:var(--muted)"/><text x="302" y="280" text-anchor="middle" style="fill:var(--ink)">Amount sent (GBP), fee added on top</text><text transform="translate(14 146) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Real cost (% of what you pay)</text><path d="M58 -30.3L74.8 68.9L91.7 111.4L108.5 135L125.3 150L142.1 160.4L159 168L175.8 173.9L192.6 178.5L209.4 182.2L226.3 185.3L243.1 187.9L259.9 190.1L276.8 192L293.6 193.6L310.4 195.1L327.2 196.4L344.1 197.5L360.9 198.5L377.7 199.5L394.6 200.3L411.4 201.1L428.2 201.8L445 202.4L461.9 203L478.7 203.6L495.5 204.1L512.3 204.6L529.2 205L546 205.4" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 200.9L74.8 218.6L91.7 224.7L108.5 227.8L125.3 229.7L142.1 230.9L159 231.8L175.8 232.5L192.6 233L209.4 233.4L226.3 233.8L243.1 234.1L259.9 234.3L276.8 234.5L293.6 234.7L310.4 234.8L327.2 235L344.1 235.1L360.9 235.2L377.7 235.3L394.6 235.4L411.4 235.5L428.2 235.6L445 235.6L461.9 235.7L478.7 235.8L495.5 235.8L512.3 235.9L529.2 235.9L546 236" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><path d="M58 226.1L74.8 226.1L91.7 226.1L108.5 226.1L125.3 226.1L142.1 226.1L159 226.1L175.8 226.1L192.6 226.1L209.4 226.1L226.3 226.1L243.1 226.1L259.9 226.1L276.8 226.1L293.6 226.1L310.4 226.1L327.2 226.1L344.1 226.1L360.9 226.1L377.7 226.1L394.6 226.1L411.4 226.1L428.2 226.1L445 226.1L461.9 226.1L478.7 226.1L495.5 226.1L512.3 226.1L529.2 226.1L546 226.1" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">High-street bank</text><line x1="199.2" x2="211.2" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="215.2" y="40" style="fill:var(--muted)">Transfer app</text><line x1="311.6" x2="323.6" y1="36" y2="36" style="stroke:var(--ink);stroke-width:2"/><text x="327.6" y="40" style="fill:var(--muted)">Zero-fee shop</text><text class="fibub-mark" x="546" y="280" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Real cost as a share of what you pay, for the three made-up providers in the example (mid-market 72.40), worked out with the calculator's own formula. Fixed fees matter most on small transfers; the rate margin is a floor that never goes away.</figcaption></figure>
<!-- /fig:amount -->

## Where it is used

- **Family support.** Regular monthly transfers add up: a 2% difference on 300 a month is 72 a year.
- **Students abroad.** Parents paying fees or rent can compare a bank wire with a specialist service.
- **Small businesses.** Paying an overseas supplier uses the same arithmetic, with bigger sums and bigger savings.
- **Travel money.** A card or a currency kiosk can be judged against mid-market the same way.

## Common mistakes

- **Comparing fees only.** The margin is often the larger cost. Always compare what arrives.
- **Rates the wrong way round.** 72.40 PHP per GBP and 0.0138 GBP per PHP are the same rate. Mixing them gives nonsense, often a negative margin.
- **An old mid-market rate.** Rates move; note the time and compare quotes taken close together.
- **Ignoring how the money arrives.** Cash pickup, bank deposit and mobile wallet can have different prices from the same provider. Compare like with like.
- **Forgetting the receiving end.** Some banks charge to receive a transfer. Ask the recipient.

## Questions people ask

**Why do providers advertise "no fee"?** Because a fee is easy to compare and a margin is not. The money is made in the rate instead.

**Is splitting a big transfer into small ones cheaper?** Usually not with a fixed fee, as each transfer pays it again. Check the official source for any limits per transfer.

**Is the mid-market rate available to me?** Rarely exactly, but some services come close. It is a yardstick, not a promise.
