---
title: "How fast do home prices grow, and what is it worth after inflation?"
seoTitle: "Home price growth: yearly rate and value after inflation"
summary: "How compound growth works for a home, how to turn two sale prices into a yearly rate, and why growth after inflation is the number that matters."
tools: [home-appreciation-calculator, inflation-calculator, mortgage-calculator, rent-vs-buy]
updated: 2026-12-08
sources:
  - "Standard compound-growth arithmetic. No outside rates: growth and inflation are your own inputs."
---

"My house doubled in value" sounds great until you ask over how many years, and what a dollar bought then. This article shows how to turn prices into a yearly rate and strip out inflation. Try the numbers in the [[home-appreciation-calculator]]; compare with prices in general using the [[inflation-calculator]]; and see what the purchase costs month by month in the [[mortgage-calculator]].

## What it is

Growth compounds: each year's gain is added to the base that next year grows from.

- **Future value** = value × (1 + g)^years, with g the yearly growth as a decimal.
- **Yearly growth (CAGR)** = (later ÷ earlier)^(1 ÷ years) − 1.
- **Real growth** = (1 + g) ÷ (1 + inflation) − 1, which is just under g minus inflation.
- **Doubling time** = ln 2 ÷ ln(1 + g), about 70 ÷ the rate in percent.

Real growth matters because a price that rises 4% a year while everything costs 2.5% more has only gained about 1.5% of buying power.

## How to use it

1. Choose future value or yearly growth.
2. Type the value (or the earlier price) and the years.
3. Type a growth rate, or the later price.
4. Set the inflation rate.
5. Read the result, the value in today's money and the table.

## A worked example

A 400,000 home growing 4% a year for 10 years becomes 400,000 × 1.04^10 = **592,098**. With 2.5% inflation, that is **462,546** in today's money, and real growth is 1.04 ÷ 1.025 − 1 = **1.46%** a year. At 4%, a price doubles in **17.7 years**.

Now go backwards: a home bought for 400,000 and sold for 520,000 after 10 years grew (520,000 ÷ 400,000)^0.1 − 1 = **2.66%** a year. After 2.5% inflation, that is just **0.15%** a year: 520,000 is worth **406,223** in the purchase year's money.

## Checked with the tools

All numbers come from `src/lib/everyday/home-appreciation-calculator.ts` (`futureValue`, `cagr`, `realRate`, `deflate`) run in Node: 592,098; 462,546; 1.46%; 17.67 years; 2.66%; 406,223 and 0.15%. The chart plots the 4% path in nominal and today's money.

<!-- fig:path -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 308" role="img" aria-label="After 10 years the price is 592098 but worth 462546 in today's money." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>400,000 home growing 4% a year</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">400,000 home growing 4% a year</text><line x1="58" x2="546" y1="222.7" y2="222.7" style="stroke:var(--line)"/><text x="52" y="226.7" text-anchor="end" style="fill:var(--muted)">400k</text><line x1="58" x2="546" y1="144.2" y2="144.2" style="stroke:var(--line)"/><text x="52" y="148.2" text-anchor="end" style="fill:var(--muted)">500k</text><line x1="58" x2="546" y1="65.7" y2="65.7" style="stroke:var(--line)"/><text x="52" y="69.7" text-anchor="end" style="fill:var(--muted)">600k</text><line x1="58" x2="58" y1="262" y2="266" style="stroke:var(--muted)"/><text x="58" y="279" text-anchor="middle" style="fill:var(--muted)">0</text><line x1="155.6" x2="155.6" y1="262" y2="266" style="stroke:var(--muted)"/><text x="155.6" y="279" text-anchor="middle" style="fill:var(--muted)">2</text><line x1="253.2" x2="253.2" y1="262" y2="266" style="stroke:var(--muted)"/><text x="253.2" y="279" text-anchor="middle" style="fill:var(--muted)">4</text><line x1="350.8" x2="350.8" y1="262" y2="266" style="stroke:var(--muted)"/><text x="350.8" y="279" text-anchor="middle" style="fill:var(--muted)">6</text><line x1="448.4" x2="448.4" y1="262" y2="266" style="stroke:var(--muted)"/><text x="448.4" y="279" text-anchor="middle" style="fill:var(--muted)">8</text><line x1="546" x2="546" y1="262" y2="266" style="stroke:var(--muted)"/><text x="546" y="279" text-anchor="middle" style="fill:var(--muted)">10</text><line x1="58" x2="546" y1="262" y2="262" style="stroke:var(--muted)"/><text x="302" y="300" text-anchor="middle" style="fill:var(--ink)">Years</text><text transform="translate(14 156) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Value</text><path d="M58 222.7L106.8 210.2L155.6 197.1L204.4 183.5L253.2 169.4L302 154.7L350.8 139.4L399.6 123.5L448.4 107L497.2 89.8L546 71.9" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 222.7L106.8 218.1L155.6 213.5L204.4 208.7L253.2 203.9L302 199.1L350.8 194.1L399.6 189.1L448.4 184L497.2 178.9L546 173.6" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">Price then</text><line x1="156" x2="168" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="172" y="40" style="fill:var(--muted)">In today's money (2.5% inflation)</text><text class="fibub-mark" x="546" y="300" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>From path() in the home appreciation calculator. The gap between the lines is inflation: 592,098 after ten years is 462,546 in the money of year 0.</figcaption></figure>
<!-- /fig:path -->

Why is the real figure so different? Because inflation compounds too. Over ten years at 2.5%, prices in general rise by a factor of 1.025^10 = 1.28, so a home must grow by more than 28% just to keep up. Anything above that is real gain, and anything below it is a quiet loss of buying power even though the price went up.

It also helps to separate two questions that are easy to blur. The first is how the *price* behaved, which is what the yearly-growth mode answers from two sale prices. The second is how the *owner* did, which depends on the mortgage interest paid, the property tax, repairs, insurance and the cost of selling. A home that grew 3% a year can still leave the owner behind if those costs run higher, and a home that grew 2% can leave the owner well ahead if it replaced rent they would otherwise have paid. This tool answers only the first question; the [[rent-vs-buy]] tool takes up the second.

## Where it is used

- **Sellers** judge what they gained after years of ownership.
- **Buyers** test a purchase under slow, average and fast growth.
- **Planners** compare home equity growth with savings or investments.

## Common mistakes

- **Using one big rise as the rate.** A 30% jump in two years does not continue.
- **Forgetting inflation.** Nominal gains can be flat in real terms.
- **Counting only the price.** Interest, taxes, upkeep and selling costs reduce the real return.
- **Mixing up average and compound.** Averaging yearly changes overstates growth; use CAGR.

## Questions people ask

**What growth rate should I use?** Look up your area's long-run record and run a low and a high case.

**Does it work for a part year?** Yes; type 7.5 years.

**Can growth be negative?** Yes; if the later price is lower, the yearly rate is negative.
